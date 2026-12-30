/**
 * What host and guest have in common: the shared lobby state and the current match.
 *
 * @typedef {{
 *   screen:"waiting"|"menu"|"setup"|"match"|"results",
 *   names:{host:string, guest:string|null}, score:{host:number,guest:number,draws:number,team:number},
 *   suggestion:string|null, gameId:string|null, settings:object|null, ready:{host:boolean,guest:boolean},
 *   meta:import("../shared/match.js").MatchMeta|null,
 *   result:{gameId:string,kind:"winner"|"team",winner:"host"|"guest"|null,verified:boolean,lines:{label:string,value:string}[]}|null,
 *   colors:{host:import("./colors.js").Color,guest:import("./colors.js").Color}, swap:"host"|"guest"|null,
 *   saving:{label:string, on:boolean}
 * }} LobbyState   `swap`: who asks to swap colours, see colors.js. Only the host changes the state. The guest receives a copy after every change.
 *
 * Events: "change", "connection", "match" (Match|null), "chat" (type, data), "notice" (text),
 *         "new-guest", "ask-stop", "closed" (reason)
 */
import { Emitter } from "../shared/emitter.js";
import { colorsFor } from "./colors.js";
import { Match } from "../shared/match.js";
import { tabMemory } from "../storage/tab-memory.js";

/** @returns {LobbyState} */
export const newLobbyState = (hostName, saving, hostColor = "blue") => ({
  screen: "waiting", names: { host: hostName, guest: null }, score: { host: 0, guest: 0, draws: 0, team: 0 },
  suggestion: null, gameId: null, settings: null, ready: { host: false, guest: false },
  meta: null, result: null, colors: colorsFor(hostColor), swap: null, saving
});

export class LobbyBase extends Emitter {
  constructor(role, name) {
    super();
    this.role = role;
    this.friendRole = role === "host" ? "guest" : "host";
    this.name = name;
    this.id = null;
    this.code = null;
    /** @type {LobbyState|null} */
    this.state = null;
    this.channel = null;
    this.match = null;
    this.offset = 0;
    this.lastHeard = 0;
    this.closed = false;
    this.restored = false;
    this.ticker = setInterval(() => this.match?.tick(), 250);
  }
  get online() { return !!this.channel && !this.channel.closed; }
  get friendName() { return this.state?.names[this.friendRole] ?? null; }
  /** @param {"host"|"guest"} role @returns {import("./colors.js").Color} */
  color(role) { return this.state.colors[role]; }
  get ping() { return this.online ? this.channel.ping : null; }
  now() { return Date.now() + this.offset; }

  context() {
    return { lobby: this.id, game: this.match?.meta.gameId ?? null, match: this.match?.meta.id ?? null };
  }
  send(type, data) { return this.online && this.channel.send(type, data); }

  /** @param {(snapshot:object) => void} [save] @param {object|null} [snapshot] continues a saved match */
  makeMatch(meta, save, snapshot = null) {
    this.dropMatch();
    const key = `match-secret.${meta.id}.`;
    const match = new Match({
      meta, me: this.role, save,
      send: (type, data) => this.send(type, data),
      now: () => this.now(),
      vault: { get: (k) => tabMemory.get(key + k), set: (k, v) => tabMemory.set(key + k, v) },
      friendHeardAt: () => (this.channel?.heardAt ?? this.lastHeard) + this.offset
    });
    this.match = match;
    if (snapshot) match.restore(snapshot);
    if (!this.online) match.pause("lost");
    return match;
  }
  dropMatch() {
    if (!this.match) return;
    /** Pictures from the last match, for the results screen. They are never sent or saved. */
    this.pictures = { game: this.match.meta.gameId, list: this.match.pictures ?? [] };
    this.match.done = true;
    this.match = null;
    tabMemory.clear("match-secret.");
    this.emit("match", null);
  }

  destroy() {
    this.closed = true;
    clearInterval(this.ticker);
    this.dropMatch();
  }
}
