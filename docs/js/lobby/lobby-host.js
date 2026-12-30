/** The host's side of the lobby. It decides everything about the lobby; see LobbyState. */
import { LobbyBase, newLobbyState } from "./lobby-base.js";
import { colorsFor, areColors, swapStep } from "./colors.js";
import { manifests } from "./game-list.js";
import { HostLink } from "../net/peer.js";
import { Channel } from "../net/channel.js";
import { PROTOCOL, compareVersions } from "../net/protocol.js";
import { randomCode, randomId } from "../shared/random.js";
import { cleanName, isValidName, nameKey } from "../shared/names.js";
import { defaultSettings, isValidSetting, resultKind } from "../shared/settings.js";
import { other } from "../shared/turns.js";
import { recordAgainst } from "../shared/stats.js";
import { tabMemory } from "../storage/tab-memory.js";
import { config } from "../config.js";

export class HostLobby extends LobbyBase {
  /** @param {import("./colors.js").Color} color the host's own colour @param {object|null} saved the session from before a refresh */
  constructor(name, storage, color, saved = null) {
    super("host", saved?.name ?? name);
    this.storage = storage;
    this.brokerOnline = null;
    this.everReady = false;
    this.profiles = { host: null, guest: null };
    this.restored = !!saved;
    this.code = saved?.code ?? randomCode();
    this.id = saved?.id ?? randomId(12);
    this.token = saved?.token ?? randomId(12);
    this.seat = saved?.seat ?? null;       // proves that a returning guest is the same browser tab
    this.guestLeft = saved?.guestLeft ?? false;
    this.loser = saved?.loser ?? null;
    this.state = saved?.state ?? newLobbyState(this.name, null, color);
    // A session from an older version has no colours yet.
    if (!areColors(this.state.colors)) Object.assign(this.state, { colors: colorsFor("blue"), swap: null });
    this.state.saving = { label: storage.label, on: storage.saves };
    if (!saved) storage.startLobby();
    if (this.state.gameId && !manifests.has(this.state.gameId)) this.#showMenu();
    if (this.state.screen === "match") {
      const snapshot = tabMemory.get("match");
      if (snapshot?.id === this.state.meta.id) this.#createMatch(snapshot.snapshot);
      else this.#showMenu();
    }
    this.#openLink();
    this.#save();
    this.#loadProfiles(true);
  }

  #openLink() {
    this.link = new HostLink(this.code, this.token);
    this.link.on("ready", () => { this.everReady = true; });
    this.link.on("broker", (online) => { this.brokerOnline = online; this.emit("connection"); });
    this.link.on("unsupported", () => this.#close("unsupported"));
    this.link.on("code-taken", () => {
      // Someone else has this new code: choose another. After a refresh we wait for our own code instead.
      if (this.restored || this.everReady) return;
      this.link.close();
      this.code = randomCode();
      this.#openLink();
      this.#changed();
    });
    this.link.on("guest", (conn) => this.#knock(conn));
  }

  // ---- actions of the host ----------------------------------------------

  selectGame(id) {
    if (!manifests.has(id) || !["menu", "results"].includes(this.state.screen) || !this.online) return;
    const same = this.state.gameId === id && this.state.settings;
    Object.assign(this.state, { screen: "setup", gameId: id, settings: same ? this.state.settings : defaultSettings(manifests.get(id)),
      ready: { host: false, guest: false }, suggestion: null, result: null, swap: null });
    if (!same) this.loser = null;
    this.#changed();
  }
  changeSetting(id, value) {
    const setting = manifests.get(this.state.gameId)?.settings.find((s) => s.id === id);
    if (this.state.screen !== "setup" || !setting || !isValidSetting(setting, value) || this.state.settings[id] === value) return;
    this.state.settings = { ...this.state.settings, [id]: value };
    this.state.ready = { host: false, guest: false };
    this.#changed();
  }
  /** @param {"ask"|"cancel"|"yes"|"no"} what */
  swap(what) { this.#swap("host", what); }
  #swap(who, what) {
    const next = this.online && swapStep(this.state, who, what);
    if (!next) return;
    Object.assign(this.state, next);
    if (what === "no") {
      if (who === "host") this.send("notice", "swap-no"); else this.emit("notice", "swap-no");
    }
    this.#changed();
  }
  setReady(value) { this.#ready("host", value); }
  playAgain() { if (this.state.screen === "results" && this.online) this.#start(); }
  changeSettings() { if (this.state.screen === "results") this.selectGame(this.state.gameId); }
  backToMenu() { this.#showMenu(); this.#changed(); }
  /** Stops a game that is being played. It is not counted. */
  stopGame() { if (this.state.screen === "match") this.backToMenu(); }
  gameBroke() {
    if (this.state.screen !== "match") return;
    this.emit("notice", "The game had a problem and was stopped. You are still connected.");
    this.send("notice", "game-broke");
    this.stopGame();
  }
  end() {
    this.send("end");
    this.#close("ended-by-me");
  }

  // ---- the guest arrives, returns and leaves -----------------------------

  #knock(conn) {
    const channel = new Channel(conn, "host", () => this.context());
    const timeout = setTimeout(() => channel.close(), 10000);
    channel.on("close", () => clearTimeout(timeout));
    channel.on("message", (m) => {
      if (channel === this.channel) return this.#receive(m);
      if (m.type !== "hello") return;
      clearTimeout(timeout);
      const reason = this.#reasonToRefuse(m);
      if (reason) {
        channel.send("refused", { reason, version: config.version });
        channel.close();
      } else this.#welcome(channel, m.data);
    });
  }

  #reasonToRefuse(m) {
    const d = m.data;
    if (!d || typeof d !== "object" || !/^\d+\.\d+\.\d+$/.test(d.version)) return "bad";
    const age = compareVersions(d.version, config.version);
    if (m.v !== PROTOCOL || age !== 0) {
      this.emit("notice", age > 0
        ? "Your partner has a newer version of this website. Please refresh this page; your lobby will stay."
        : "Your partner has an older version of this website. They were asked to refresh.");
      return "version";
    }
    if (!isValidName(d.name) || typeof d.seat !== "string" || !/^[a-f0-9]{16,64}$/.test(d.seat)) return "bad";
    if (d.seat === this.seat) return null;
    if (this.online) return "full";
    if (nameKey(d.name) === nameKey(this.name)) return "name";
    const samePerson = nameKey(d.name) === nameKey(this.state.names.guest ?? "");
    return this.state.screen === "match" && !samePerson ? "full" : null;
  }

  #welcome(channel, hello) {
    const { state } = this;
    const name = cleanName(hello.name);
    const newTab = hello.seat !== this.seat;
    const newPerson = nameKey(name) !== nameKey(state.names.guest ?? "");
    if (this.online) {
      const old = this.channel;
      this.channel = null;
      old.send("replaced");
      old.close();
    }
    if (newPerson) {
      state.score = { host: 0, guest: 0, draws: 0, team: 0 };
      state.suggestion = null;
      state.swap = null;
      this.loser = null;
      this.profiles.guest = null;
      this.emit("new-guest");
    }
    this.seat = hello.seat;
    this.guestLeft = false;
    state.names.guest = name;
    // A new tab does not know its secret of the running game.
    if (newTab && state.screen === "match") {
      this.#showMenu();
      this.emit("notice", "The game was stopped, because your partner joined from a new window.");
    }
    if (state.screen === "waiting") state.screen = "menu";
    this.channel = channel;
    channel.on("close", () => this.#lost(channel));
    channel.on("ping", () => this.emit("connection"));
    channel.send("welcome", {
      lobby: this.id, version: config.version, now: Date.now(), state, profile: this.profiles.guest,
      match: this.match?.snapshot() ?? null
    });
    this.#save();
    this.match?.resume();
    this.emit("connection");
    this.emit("connected");
    this.emit("change");
    this.#loadProfiles(newTab);
  }

  #lost(channel) {
    if (channel !== this.channel) return;
    this.lastHeard = channel.heardAt;
    this.channel = null;
    this.state.ready = { host: false, guest: false };
    this.state.swap = null;
    this.match?.pause("lost");
    this.#changed();
    this.emit("connection");
  }

  #receive(m) {
    const d = m.data;
    switch (m.type) {
      case "act":
        if (this.match && m.match === this.match.meta.id) this.match.receiveAct(d);
        return;
      case "resync":
        if (this.match && m.match === this.match.meta.id) this.send("snapshot", this.match.snapshot());
        return;
      case "ready": return this.#ready("guest", d === true);
      case "suggest":
        if (this.state.screen !== "menu" || (d !== null && !manifests.has(d))) return;
        this.state.suggestion = d;
        return this.#changed();
      case "swap":
        if (["ask", "cancel", "yes", "no"].includes(d)) this.#swap("guest", d);
        return;
      case "ask-stop":
        if (this.state.screen === "match") this.emit("ask-stop");
        return;
      case "game-broke": return this.gameBroke();
      case "leave": {
        this.guestLeft = true;
        this.seat = null;
        if (this.state.screen !== "menu") this.#showMenu();
        const channel = this.channel;
        this.emit("notice", "left");
        return channel.close();
      }
      case "away": return this.channel.close();
      default:
        if (m.type.startsWith("chat")) this.emit("chat", m.type, d);
    }
  }

  // ---- matches -----------------------------------------------------------

  #ready(who, value) {
    if (this.state.screen !== "setup" || !this.online) return;
    this.state.ready = { ...this.state.ready, [who]: value };
    if (this.state.ready.host && this.state.ready.guest) this.#start();
    else this.#changed();
  }

  #start() {
    const { gameId, settings } = this.state;
    this.state.meta = { id: randomId(16), gameId, settings: { ...settings }, seed: randomId(8), first: this.loser, startedAt: Date.now() };
    Object.assign(this.state, { screen: "match", result: null, ready: { host: false, guest: false } });
    this.#createMatch(null);
    // The guest must know about the match before its first message.
    this.#changed();
  }

  #createMatch(snapshot) {
    const { meta } = this.state;
    const match = this.makeMatch(meta, (s) => tabMemory.set("match", { id: meta.id, snapshot: s }), snapshot);
    match.onFinished = (result) => this.#finished(match, result);
    this.emit("match", match);
  }

  #finished(match, { winner, verified }) {
    const { meta } = match;
    const manifest = manifests.get(meta.gameId);
    const kind = resultKind(manifest, meta.settings);
    const names = this.state.names;
    this.state.result = {
      gameId: meta.gameId, kind, winner, verified,
      lines: (match.lines ?? []).slice(0, 8).map((l) => ({ label: String(l.label).slice(0, 80), value: String(l.value).slice(0, 300) }))
    };
    this.state.screen = "results";
    this.state.meta = null;
    if (verified) {
      this.state.score[kind === "team" ? "team" : winner ?? "draws"]++;
      this.loser = kind === "winner" && winner ? other(winner) : null;
      this.storage.saveMatch({
        id: meta.id, game: meta.gameId, gameVersion: manifest.version, startedAt: meta.startedAt,
        finishedAt: Math.max(Date.now(), meta.startedAt), players: [names.host, names.guest], kind,
        winner: kind === "team" || !winner ? null : winner === "host" ? 0 : 1
      }).then(() => this.#loadProfiles(false), () => this.emit("notice", "The result could not be saved yet. It will be tried again later."));
    } else this.loser = null;
    this.dropMatch();
    tabMemory.remove("match");
    this.#changed();
  }

  #showMenu() {
    Object.assign(this.state, { screen: this.state.names.guest ? "menu" : "waiting", meta: null, result: null, suggestion: null, ready: { host: false, guest: false } });
    // Only "Play again" lets the loser start. A game from the menu begins with Rock Paper Scissors.
    this.loser = null;
    this.dropMatch();
    tabMemory.remove("match");
  }

  // ---- history -----------------------------------------------------------

  async #loadProfiles(arrived) {
    const { guest } = this.state.names;
    const read = (name) => (arrived ? this.storage.visit(name) : this.storage.profile(name));
    try {
      this.profiles.host = await read(this.name);
      const profile = guest ? await read(guest) : null;
      if (this.closed || guest !== this.state.names.guest) return;
      this.profiles.guest = profile;
      // The guest receives only their own history. It includes their record against the host.
      this.send("profile", profile);
    } catch { this.emit("notice", "Player history could not be read from the local server."); }
    if (!this.closed) this.emit("change");
  }
  get myProfile() { return this.profiles.host; }
  get friendProfile() { return this.profiles.guest; }
  /** The shared record, seen from this player. */
  get against() { return this.friendName ? recordAgainst(this.profiles.host, this.friendName) : null; }

  // ---- state -------------------------------------------------------------

  #changed() {
    this.#save();
    this.send("state", this.state);
    if (!this.closed) this.emit("change");
  }
  #save() {
    if (this.closed) return;
    const { name, code, id, token, seat, guestLeft, loser, state } = this;
    tabMemory.set("session", { role: "host", name, code, id, token, seat, guestLeft, loser, state });
  }

  /** The page closes or refreshes: tell the friend now, so they do not have to wait. */
  leavePage() {
    this.match?.pause("lost");
    this.send("away");
  }
  tryNow() { /* the guest is the one who reconnects */ }

  #close(reason) {
    if (this.closed) return;
    this.channel?.close();
    this.link.close();
    this.destroy();
    tabMemory.remove("session");
    tabMemory.remove("match");
    this.emit("closed", reason);
  }
}
