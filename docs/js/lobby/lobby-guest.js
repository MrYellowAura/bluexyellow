/** The guest's side of the lobby. It shows what the host decides, and comes back after every lost connection. */
import { LobbyBase } from "./lobby-base.js";
import { areColors } from "./colors.js";
import { manifests } from "./game-list.js";
import { joinRoom } from "../net/peer.js";
import { Channel } from "../net/channel.js";
import { randomId } from "../shared/random.js";
import { isValidName } from "../shared/names.js";
import { areValidSettings } from "../shared/settings.js";
import { recordAgainst } from "../shared/stats.js";
import { compareVersions } from "../net/protocol.js";
import { tabMemory } from "../storage/tab-memory.js";
import { config } from "../config.js";

const SCREENS = ["menu", "setup", "match", "results"];
const isCount = (x) => Number.isSafeInteger(x) && x >= 0;
const isPlayer = (x) => x === "host" || x === "guest";

/** Checks the state from the host before anything is shown. @returns {boolean} */
export function isLobbyState(s) {
  if (!s || typeof s !== "object" || !SCREENS.includes(s.screen)) return false;
  if (!isValidName(s.names?.host) || !isValidName(s.names?.guest)) return false;
  if (!["host", "guest", "draws", "team"].every((k) => isCount(s.score?.[k]))) return false;
  if (s.suggestion !== null && !manifests.has(s.suggestion)) return false;
  if (typeof s.ready?.host !== "boolean" || typeof s.ready?.guest !== "boolean") return false;
  if (!areColors(s.colors) || !(s.swap === null || isPlayer(s.swap))) return false;
  if (typeof s.saving?.label !== "string" || s.saving.label.length > 40) return false;
  if (s.gameId !== null && !(manifests.has(s.gameId) && areValidSettings(manifests.get(s.gameId), s.settings))) return false;
  if (s.screen === "setup" && !s.gameId) return false;
  if (s.screen === "match") {
    const m = s.meta;
    if (!m || !/^[a-f0-9]{32}$/.test(m.id) || !manifests.has(m.gameId) || !areValidSettings(manifests.get(m.gameId), m.settings)) return false;
    if (typeof m.seed !== "string" || !(m.first === null || isPlayer(m.first))) return false;
  }
  if (s.screen === "results") {
    const r = s.result;
    if (!r || !manifests.has(r.gameId) || typeof r.verified !== "boolean" || !(r.winner === null || isPlayer(r.winner))) return false;
    if (!Array.isArray(r.lines) || r.lines.length > 8 || !r.lines.every((l) => typeof l?.label === "string" && typeof l?.value === "string" && l.value.length <= 300)) return false;
  }
  return true;
}

function isProfile(p) {
  return p === null || (typeof p === "object" && ["matches", "wins", "losses", "draws", "team", "bestStreak", "firstVisit", "lastVisit"].every((k) => isCount(p[k]))
    && !!p.games && typeof p.games === "object" && !!p.opponents && typeof p.opponents === "object");
}

export class GuestLobby extends LobbyBase {
  constructor(name, code, saved = null) {
    super("guest", saved?.name ?? name);
    this.code = saved?.code ?? code;
    this.seat = saved?.seat ?? randomId(16);
    this.restored = !!saved;
    this.joined = !!saved;       // after the first success we keep trying to return
    this.profile = null;
    this.tries = 0;
    this.problem = null;
    this.#connect();
  }

  // ---- actions of the guest ----------------------------------------------

  suggest(id) { this.send("suggest", this.state.suggestion === id ? null : id); }
  /** @param {"ask"|"cancel"|"yes"|"no"} what */
  swap(what) { this.send("swap", what); }
  setReady(value) { this.send("ready", value); }
  askToStop() { return this.send("ask-stop"); }
  gameBroke() { this.send("game-broke"); }
  leave() {
    this.send("leave");
    this.#close("left");
  }

  // ---- connection --------------------------------------------------------

  async #connect() {
    clearTimeout(this.retry);
    this.retry = null;
    if (this.closed || this.online || this.attempt) return;
    const attempt = (this.attempt = joinRoom(this.code));
    try {
      const { conn, close } = await attempt.promise;
      if (this.closed) return close();
      this.#hello(conn, close);
    } catch (error) {
      if (this.closed) return;
      this.attempt = null;
      if (!this.joined) return this.#close(error.message);
      this.problem = error.message;
      this.#later();
    }
  }
  #later() {
    if (this.closed || this.retry) return;
    this.retry = setTimeout(() => this.#connect(), Math.min(500 + this.tries++ * 700, 4000));
    this.emit("connection");
  }
  /** The network is back, or the page is visible again. */
  tryNow() { if (this.retry) this.#connect(); }

  #hello(conn, closePeer) {
    const channel = new Channel(conn, "guest", () => this.context());
    // The first answer decides if we are in.
    const timeout = setTimeout(() => channel.close("lost"), 10000);
    let accepted = false;
    channel.on("message", (m) => {
      if (accepted) return this.#receive(m, channel);
      if (m.type === "refused") {
        clearTimeout(timeout);
        const reason = m.data?.reason;
        const older = compareVersions(config.version, m.data?.version ?? "0.0.0") < 0;
        // Close the lobby first, so the closed connection is not reported as a network problem.
        this.#close(reason === "version" ? (older ? "version-me" : "version-host") : ["full", "name"].includes(reason) ? reason : "bad");
        return channel.close();
      }
      if (m.type !== "welcome") return;
      const d = m.data;
      if (typeof d?.lobby !== "string" || !isLobbyState(d.state)) return channel.close("lost");
      clearTimeout(timeout);
      accepted = true;
      this.#welcomed(channel, d);
    });
    channel.on("ping", () => { if (channel === this.channel) this.offset = channel.offset; this.emit("connection"); });
    channel.on("close", () => {
      clearTimeout(timeout);
      closePeer();
      this.attempt = null;
      if (this.closed) return;
      if (channel === this.channel) this.channel = null;
      if (!this.joined) return this.#close("blocked");
      this.match?.pause("lost");
      this.emit("change");
      this.#later();
    });
    channel.send("hello", { version: config.version, name: this.name, seat: this.seat });
  }

  #welcomed(channel, d) {
    this.id = d.lobby;
    this.channel = channel;
    this.joined = true;
    this.tries = 0;
    this.problem = null;
    if (channel.bestPing === Infinity && Number.isFinite(d.now)) channel.offset = d.now - Date.now();
    this.offset = channel.offset;
    const { name, code, seat } = this;
    tabMemory.set("session", { role: "guest", name, code, seat });
    if (isProfile(d.profile)) this.profile = d.profile;
    this.#apply(d.state, d.match);
    this.emit("connection");
    this.emit("connected");
  }

  /** @param {object|null} snapshot the complete game state, after a reconnect */
  #apply(state, snapshot = null) {
    this.state = state;
    if (state.screen === "match") {
      const isNew = this.match?.meta.id !== state.meta.id;
      if (isNew) {
        const match = this.makeMatch(state.meta);
        match.onGap = () => this.send("resync");
      }
      if (snapshot) this.match.restore(snapshot);
      this.match.resume();
      if (isNew) this.emit("match", this.match);
    } else this.dropMatch();
    this.emit("change");
  }

  #receive(m, channel) {
    if (channel !== this.channel) return;
    const d = m.data;
    switch (m.type) {
      case "state":
        if (isLobbyState(d)) this.#apply(d);
        return;
      case "ord":
        if (this.match && m.match === this.match.meta.id) this.match.receiveOrdered(d);
        return;
      case "snapshot":
        if (this.match && m.match === this.match.meta.id && d) this.match.restore(d);
        return;
      case "profile":
        if (isProfile(d)) { this.profile = d; this.emit("change"); }
        return;
      case "notice":
        if (d === "game-broke") this.emit("notice", "The game had a problem and was stopped. You are still connected.");
        if (d === "swap-no") this.emit("notice", "swap-no");
        return;
      case "end": return this.#close("ended");
      case "replaced": return this.#close("replaced");
      case "away": return channel.close("lost");
      default:
        if (m.type.startsWith("chat")) this.emit("chat", m.type, d);
    }
  }

  get myProfile() { return this.profile; }
  /** The guest never receives the host's complete history. */
  get friendProfile() { return null; }
  get against() { return this.friendName ? recordAgainst(this.profile, this.friendName) : null; }

  leavePage() { this.send("away"); }

  #close(reason) {
    if (this.closed) return;
    this.attempt?.cancel();
    clearTimeout(this.retry);
    this.channel?.close();
    this.destroy();
    // After a version problem, a refresh brings the player back.
    if (!(reason.startsWith("version") && this.joined)) tabMemory.remove("session");
    this.emit("closed", reason);
  }
}
