/** Loads one game, shows it with the shared bar and Rock Paper Scissors, and removes everything afterwards. */
import { h, fill, iconButton, nameOf, inText } from "../shared/dom.js";
import { createGameApi } from "../shared/game-api.js";
import { createRpsView } from "./rps-view.js";
import { loader } from "./brand-view.js";
import { badge } from "./player-badge.js";
import { manifests, gameFile } from "../lobby/game-list.js";
import { openRules } from "./dialogs.js";
import { toast, ask } from "./notices.js";
import { sound } from "../shared/sound.js";
import { preferences } from "../storage/preferences.js";
import { tabMemory } from "../storage/tab-memory.js";

/** Numbers that a game keeps on this device. Anything else is refused, so written answers can never be stored here. */
function numbersFor(id) {
  const key = "duo-arcade.numbers." + id;
  const isNumbers = (v) => Number.isFinite(v) || (Array.isArray(v) && v.length <= 5000 && v.every(Number.isFinite));
  const all = () => { try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === "object" ? v : {}; } catch { return {}; } };
  return {
    get: (name) => { const v = all()[name]; return isNumbers(v) ? v : null; },
    set: (name, value) => { if (isNumbers(value)) try { localStorage.setItem(key, JSON.stringify({ ...all(), [name]: value })); } catch { /* storage is blocked */ } }
  };
}

export class GameRunner {
  /** @param {HTMLElement} bar the middle part of the top bar */
  constructor(lobby, match, bar) {
    Object.assign(this, { lobby, match, bar });
    this.manifest = manifests.get(match.meta.gameId);
    this.names = { ...lobby.state.names };
    this.colors = { ...lobby.state.colors };
    this.stopped = false;
    this.stage = h("div.game.game-" + this.manifest.id);
    this.rps = createRpsView(match, this.names);
    this.loading = h("div.loading", { role: "status" }, loader(), "Preparing the game…");
    this.el = h("section.play", {}, this.stage, this.rps.el, this.loading);
    this.#buildBar();
    match.onChange = () => this.update();
    match.onError = (error) => {
      if (this.stopped) return;
      console.error(`The game "${this.manifest.id}" had a problem`, error);
      // Leave the current message first, then stop.
      queueMicrotask(() => { if (!this.stopped) lobby.gameBroke(); });
    };
    this.timer = setInterval(() => this.update(), 100);
    this.#load();
  }

  async #load() {
    const { id } = this.manifest;
    try {
      const style = (this.style = h("link", { rel: "stylesheet", href: gameFile(id, "style.css") }));
      const styled = new Promise((done, fail) => { style.onload = done; style.onerror = () => fail(new Error("style.css is missing")); });
      document.head.append(style);
      const [module] = await Promise.all([import(gameFile(id, "index.js")), styled]);
      if (this.stopped) return;
      this.loading.remove();
      const api = createGameApi(this.match, {
        names: this.names, colors: this.colors, sound, toast, memory: this.#memory(), device: numbersFor(id), hint: (text) => { this.hint.textContent = text; },
        // The game's area begins below the bar, and shrinks when the chat opens. Nothing covers it.
        safeArea: () => ({ top: 0, right: 0, bottom: 0, left: 0 })
      });
      this.game = module.createGame(api);
      this.game.mount(this.stage);
      if (this.match.paused) this.game.onPause("lost");
      this.match.attach(this.game);
    } catch (error) { this.match.onError(error); }
    this.update();
  }

  /** What a game may remember from match to match, until the lobby ends. */
  #memory() {
    const key = `game-memory.${this.lobby.id}.${this.manifest.id}`;
    return { get: () => tabMemory.get(key), set: (value) => tabMemory.set(key, value) };
  }

  #buildBar() {
    const { lobby } = this;
    const player = (role) => h("span.bar-player." + this.colors[role], {}, badge(this.colors[role]), nameOf(this.names[role]));
    this.players = { [lobby.role]: player(lobby.role), [lobby.friendRole]: player(lobby.friendRole) };
    this.clock = h("span.clock", { hidden: true, role: "timer" });
    this.turnText = h("strong.turn-text", { role: "status" });
    this.hint = h("span.hint", { role: "status" });
    const drawMute = () => {
      const on = preferences.get("sound");
      const next = iconButton(on ? "sound" : "mute", on ? "Turn sound off" : "Turn sound on", () => { preferences.set("sound", !on); drawMute(); this.mute.focus(); });
      this.mute.replaceWith(next);
      this.mute = next;
    };
    this.mute = h("span");
    fill(this.bar,
      h("div.bar-tools", {}, iconButton("exit", "Leave the game", () => this.#exit()), iconButton("rules", "How to play", () => openRules(this.manifest)), this.mute),
      h("div.bar-players", {}, this.players[lobby.role], this.clock, this.players[lobby.friendRole]),
      h("div.bar-turn", {}, this.turnText, this.hint));
    drawMute();
  }

  async #exit() {
    const { lobby } = this;
    const friend = lobby.friendName;
    if (lobby.role === "host") {
      if (await ask("Stop this game?", "You both go back to the games and stay connected. This match will not count.", "Stop game", "Keep playing")) if (!this.stopped) lobby.stopGame();
    } else if (await ask("Stop this game?", `Only ${inText(friend)} can stop the game. Do you want to ask?`, "Ask to stop", "Keep playing") && !this.stopped) {
      toast(lobby.askToStop() ? "Your partner was asked to stop the game." : "You are not connected right now.");
    }
  }

  update() {
    if (this.stopped) return;
    this.rps.update();
    const { turn } = this.match;
    const mine = turn?.player === this.match.me;
    for (const [role, el] of Object.entries(this.players)) el.classList.toggle("active", turn?.player === role || turn?.player === "both");
    const text = !turn ? "" : turn.player === "both" ? "Both play" : mine ? "Your turn" : `${inText(this.names[turn.player])}'s turn`;
    if (this.turnText.textContent !== text) {
      const signs = !turn ? [] : turn.player === "both" ? [this.match.me, this.lobby.friendRole] : [turn.player];
      this.turnText.className = "turn-text " + (signs.length === 1 ? this.colors[signs[0]] : "");
      fill(this.turnText, signs.map((role) => badge(this.colors[role])), text);
      if (mine) sound.play("turn");
    }
    this.clock.hidden = !turn?.deadline;
    if (turn?.deadline) {
      const now = this.match.paused ? (this.pausedShown ??= this.match.now()) : this.match.now();
      if (!this.match.paused) this.pausedShown = null;
      const left = Math.min(turn.seconds, Math.max(0, Math.ceil((turn.deadline - now) / 1000)));
      if (this.clock.textContent !== String(left)) {
        this.clock.textContent = String(left);
        this.clock.classList.toggle("hurry", left <= 5);
        if ((mine || turn.player === "both") && left <= 5 && left > 0) sound.play("hurry");
      }
    }
  }

  destroy() {
    this.stopped = true;
    clearInterval(this.timer);
    this.match.onChange = () => {};
    try { this.game?.destroy(); } catch (error) { console.error("The game could not clean up", error); }
    this.style?.remove();
    this.bar.replaceChildren();
    this.el.remove();
  }
}
