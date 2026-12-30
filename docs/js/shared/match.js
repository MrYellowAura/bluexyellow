/**
 * One match, shared by all games. No page and no network code, so it can be tested.
 *
 * HOW BOTH DEVICES STAY EQUAL
 * Every action becomes one numbered message. The host gives out the numbers and the
 * time; both devices then process the same messages in the same order. The host only
 * orders messages. Each device checks every move itself with the game's rules.
 *
 * @typedef {{id:string, gameId:string, settings:object, seed:string, first:"host"|"guest"|null, startedAt:number}} MatchMeta
 * @typedef {{n:number, from:"host"|"guest", type:string, data:any, at:number, a?:number}} Ordered
 *
 * Types beginning with "$" belong to this file. A game receives these of them:
 *   $lock {label?}              a player locked a secret
 *   $reveal {secret, valid, label?}  a player revealed it; `valid` says whether it matches the lock
 *                               A game with one secret uses no label. A game with many (one per round) names each one.
 *   $rps {winner, delay}        Rock Paper Scissors is decided
 *   $timeout {turn}             the turn's time is over (sent by the host)
 *   $resume {ms}                play continues after a pause of `ms`
 */
import { lockHash, newSalt, isHash, isSalt } from "./secrets.js";
import { startRps, lockRps, showRps, resumeRps, chooseUntil, CHOICES, SHOW_MS } from "./rps.js";
import { PLAYERS } from "./turns.js";
import { randomInt } from "./random.js";

const GUEST_SYSTEM_TYPES = new Set(["$lock", "$reveal", "$rps-lock", "$rps-show", "$finish"]);
const GAME_TYPE = /^[a-z][a-z0-9-]{0,30}$/;
const LABEL = /^[a-z][a-z0-9-]{0,20}$/, MAX_LABELS = 3000;
const MAX_DATA = 12000;
/** Extra time before a turn is ended, so a slow connection does not steal it. */
export const GRACE_MS = 1500;
const SAVE_MS = 2000;

const copy = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

export class Match {
  /**
   * @param {object} o
   * @param {MatchMeta} o.meta
   * @param {"host"|"guest"} o.me
   * @param {(type:string, data:any)=>void} o.send  sends to the other device
   * @param {()=>number} o.now                      shared time
   * @param {{get:(k:string)=>any, set:(k:string,v:any)=>void}} o.vault  this tab's private storage
   * @param {(snapshot:object)=>void} [o.save]      called on the host after every message
   * @param {()=>number} [o.friendHeardAt]          when the other device was last heard
   */
  constructor({ meta, me, send, now, vault, save = () => {}, friendHeardAt = now }) {
    Object.assign(this, { meta, me, send, now, vault, save, friendHeardAt });
    this.isHost = me === "host";
    this.n = 0;
    this.lastAt = 0;
    this.core = { lastAct: 0, locks: {}, reveals: {}, more: {}, rps: null, finish: {} };
    this.game = null;
    this.waitingGame = null;   // saved game state, until the game is loaded
    this.paused = false;
    this.pausedAt = null;
    this.done = false;
    this.turn = null;
    this.queue = [];      // host: waiting for a number. guest: received before the game was ready
    this.pending = [];    // guest: sent, but not yet numbered by the host
    this.actions = 0;
    this.working = false;
    this.timedOut = null;
    this.savedAt = 0;     // for games that save less often, see #store()
    this.unsaved = false;
    /** Set by the owner of this object. */
    this.onChange = () => {};
    this.onFinished = () => {};
    this.onError = (error) => { throw error; };
    this.onGap = () => {};
  }

  // ---- used by the lobby -------------------------------------------------

  /** Connects the loaded game, and gives it everything that already happened. */
  attach(game) {
    this.game = game;
    this.#continue();
  }

  snapshot() {
    return copy({ n: this.n, lastAt: this.lastAt, core: this.core, turn: this.turn, pausedAt: this.pausedAt,
      game: this.game && this.waitingGame === null ? this.game.getState() : this.waitingGame });
  }

  /** Continues from a saved or received state. */
  restore(snapshot) {
    const s = copy(snapshot);
    this.n = s.n;
    this.lastAt = s.lastAt;
    this.core = { more: {}, ...s.core };
    this.pausedAt = this.isHost ? s.pausedAt : null;
    if (!this.isHost) {
      this.queue = this.queue.filter((m) => m.n > this.n);
      this.actions = Math.max(this.actions, this.core.lastAct);
      this.pending = this.pending.filter((p) => p.a > this.core.lastAct);
    }
    // The game itself may still be loading.
    this.waitingGame = s.game;
    if (!this.paused) this.#sendPending();
    if (this.game) this.#continue();
  }
  /** Sends again what the host may not have received. The host ignores repeats. */
  #sendPending() { for (const p of this.pending) this.send("act", p); }
  #continue() {
    if (this.waitingGame !== null) {
      const state = this.waitingGame;
      this.waitingGame = null;
      this.#safely(() => this.game.restore(state));
    }
    this.#work();
    this.react();
    this.onChange();
    this.#checkFinished();
  }

  pause(reason) {
    if (this.paused || this.done) return;
    this.paused = true;
    if (this.isHost) {
      this.pausedAt ??= Math.min(this.now(), Math.max(this.lastAt, this.friendHeardAt()));
      this.#store(true);
    }
    if (this.game) this.#safely(() => this.game.onPause(reason));
    this.onChange();
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    if (this.isHost) {
      const ms = Math.max(0, Math.round(this.now() - (this.pausedAt ?? this.lastAt)));
      this.pausedAt = null;
      this.#order("host", "$resume", { ms });
    } else this.#sendPending();
    if (this.game) this.#safely(() => this.game.onResume());
    this.onChange();
  }

  /** Call about four times per second. */
  tick() {
    if (this.paused || this.done || !this.game) return;
    const now = this.now();
    if (this.unsaved && now - this.savedAt > SAVE_MS) this.#store(true);
    const rps = this.core.rps;
    if (rps && !rps.winner && !rps.locks[this.me] && now >= chooseUntil(rps)) this.chooseRps(CHOICES[randomInt(3)], true);
    if (this.isHost && this.turn?.deadline && this.timedOut !== this.turn.number
      && now > this.turn.deadline + GRACE_MS
      // If the friend's connection is slow right now, their move may be on its way.
      && (this.turn.player === "host" || now - this.friendHeardAt() < 2500)) {
      this.timedOut = this.turn.number;
      this.#order("host", "$timeout", { turn: this.turn.number });
    }
  }

  /** Host: an action arrived from the guest. */
  receiveAct(act) {
    if (!this.isHost || this.done || !act || !Number.isSafeInteger(act.a)) return;
    if (act.a !== this.core.lastAct + 1 + this.queue.filter((m) => m.a).length) return; // repeat
    if (!this.#allowed(act.type, act.data)) act = { a: act.a, type: "$ignored", data: null };
    this.#order("guest", act.type, act.data, act.a);
  }

  /** Guest: a numbered message arrived from the host. */
  receiveOrdered(m) {
    if (this.isHost || !m || !Number.isSafeInteger(m.n) || !PLAYERS.includes(m.from)
      || typeof m.type !== "string" || !Number.isFinite(m.at)) return;
    const last = this.queue.at(-1)?.n ?? this.n;
    if (m.n <= last) return;
    if (m.n !== last + 1) { this.onGap(); return; }
    this.queue.push(m);
    this.#work();
  }

  // ---- used by the game API ----------------------------------------------

  /** Sends one action. It comes back to both games as a numbered message. */
  act(type, data = null) {
    if (this.done) return;
    data = copy(data) ?? null;
    if (this.isHost) return this.#order("host", type, data);
    const action = { a: ++this.actions, type, data };
    this.pending.push(action);
    if (!this.paused) this.send("act", action);
  }

  /** Tells the shared bar whose turn it is, and the host when to end it. @param {import("./turns.js").Turn|null} turn */
  setTurn(turn) { this.turn = turn; }

  /** @param {any} value @param {string} [label] only for games with more than one secret in a match */
  lockSecret(value, label) {
    if (label !== undefined) {
      if (this.core.more[label]?.[this.me] || this.#onItsWay("$lock", label)) return;
      const entry = { value, salt: newSalt() };
      this.vault.set("secret:" + label, entry);
      return this.act("$lock", { label, hash: lockHash(this.meta.id, this.me, "secret:" + label, value, entry.salt) });
    }
    // A second lock would replace the salt of the first one, which is still travelling.
    if (this.core.locks[this.me] || this.#onItsWay("$lock")) return;
    const entry = { value, salt: newSalt() };
    this.vault.set("secret", entry);
    this.act("$lock", { hash: lockHash(this.meta.id, this.me, "secret", value, entry.salt) });
  }
  get mySecret() { return this.vault.get("secret")?.value ?? null; }
  secretOf(label) { return this.vault.get("secret:" + label)?.value ?? null; }

  /** A named secret can be revealed at any time after its lock. The rules of the game decide when. */
  revealSecret(label) {
    if (label !== undefined) {
      const entry = this.vault.get("secret:" + label), lock = this.core.more[label]?.[this.me];
      if (entry && lock && lock !== 1 && !this.#onItsWay("$reveal", label)) this.act("$reveal", { label, secret: entry.value, salt: entry.salt });
      return;
    }
    const entry = this.vault.get("secret");
    if (!entry || this.core.reveals[this.me] || this.#onItsWay("$reveal")) return;
    this.act("$reveal", { secret: entry.value, salt: entry.salt });
  }

  startRps() {
    if (this.isHost && !this.core.rps && !this.#onItsWay("$rps-start")) this.#order("host", "$rps-start", {});
  }

  chooseRps(choice) {
    const rps = this.core.rps;
    if (!rps || rps.winner || rps.locks[this.me] || this.myRpsChoice || !CHOICES.includes(choice)) return;
    const entry = { round: rps.round, choice, salt: newSalt() };
    this.vault.set("rps", entry);
    this.act("$rps-lock", { round: rps.round, hash: lockHash(this.meta.id, this.me, "rps" + rps.round, choice, entry.salt) });
    this.onChange();
  }
  /** What this player chose in the current round. */
  get myRpsChoice() {
    const entry = this.vault.get("rps");
    if (!entry || entry.round !== this.core.rps?.round) return null;
    // Chosen just before a refresh, but the lock was lost: choose again.
    if (!this.core.rps.locks[this.me] && !this.#onItsWay("$rps-lock")) return null;
    return entry.choice;
  }

  /** @param {{winner:"host"|"guest"|null, verified:boolean, lines?:Array<{label:string,value:string}>, pictures?:Array<{src:string,label:string}>}} result  pictures stay on this device */
  finish(result) {
    this.lines = result.lines;
    this.pictures = result.pictures;
    if (this.core.finish[this.me] || this.#onItsWay("$finish")) return;
    this.act("$finish", { winner: result.winner ?? null, verified: !!result.verified && !this.core.rps?.broken });
  }

  // ---- inside ------------------------------------------------------------

  /**
   * Host: saves a snapshot. A drawing game sends many small messages and has `lazySave: true`; it is saved
   * every two seconds, and always when the match pauses or the page closes.
   */
  #store(now = false) {
    this.unsaved = !now && !!this.game?.lazySave && !this.paused;
    if (this.unsaved) return;
    this.savedAt = this.now();
    this.save(this.snapshot());
  }

  #allowed(type, data) {
    if (typeof type !== "string" || !(GAME_TYPE.test(type) || GUEST_SYSTEM_TYPES.has(type))) return false;
    try { return (JSON.stringify(data) ?? "null").length <= MAX_DATA; } catch { return false; }
  }
  #onItsWay(type, label) {
    return (this.isHost ? this.queue : this.pending).some((m) => m.type === type && m.data?.label === label);
  }

  #order(from, type, data, a) {
    this.queue.push({ from, type, data, ...(a ? { a } : null) });
    this.#work();
  }

  /** Processes the queue one by one, also when a game answers from inside a message. */
  #work() {
    if (this.working || !this.game) return;
    this.working = true;
    try {
      while (this.queue.length && !this.done) {
        const m = this.queue[0];
        if (this.isHost) {
          m.n = this.n + 1;
          m.at = Math.max(Math.round(this.now()), this.lastAt);
        }
        this.#process(m);
        this.queue.shift();
        if (this.isHost) {
          this.#store();
          if (!this.paused) this.send("ord", m);
        }
        this.react();
        this.onChange();
        this.#checkFinished();
      }
    } finally { this.working = false; }
  }

  /** @param {Ordered} m */
  #process(m) {
    const { core } = this;
    this.n = m.n;
    this.lastAt = m.at;
    if (m.a) {
      core.lastAct = m.a;
      this.pending = this.pending.filter((p) => p.a > m.a);
    }
    const d = m.data ?? {};
    const tell = (type, data) => this.#tell({ ...m, type, data });
    switch (m.type) {
      case "$lock":
        if (d.label !== undefined) {
          if (!LABEL.test(d.label) || !isHash(d.hash) || core.more[d.label]?.[m.from] || Object.keys(core.more).length >= MAX_LABELS) return;
          core.more[d.label] = { ...core.more[d.label], [m.from]: d.hash };
          return tell("$lock", { label: d.label });
        }
        if (core.locks[m.from] || !isHash(d.hash)) return;
        core.locks[m.from] = d.hash;
        return tell("$lock", {});
      case "$reveal": {
        if (d.label !== undefined) {
          const lock = LABEL.test(d.label) && Object.hasOwn(core.more, d.label) ? core.more[d.label][m.from] : null;
          if (!lock || lock === 1) return;
          const valid = isSalt(d.salt) && lockHash(this.meta.id, m.from, "secret:" + d.label, d.secret, d.salt) === lock;
          core.more[d.label][m.from] = 1; // revealed: the lock is not needed any more
          return tell("$reveal", { label: d.label, secret: d.secret ?? null, valid });
        }
        if (!core.locks[m.from] || core.reveals[m.from] || !PLAYERS.every((p) => core.locks[p])) return;
        const valid = isSalt(d.salt) && lockHash(this.meta.id, m.from, "secret", d.secret, d.salt) === core.locks[m.from];
        core.reveals[m.from] = true;
        return tell("$reveal", { secret: d.secret ?? null, valid });
      }
      case "$rps-start":
        if (m.from !== "host" || core.rps) return;
        core.rps = startRps(m.at, this.meta.first);
        if (core.rps.winner) tell("$rps", { winner: core.rps.winner, delay: 0 });
        return;
      case "$rps-lock":
        if (core.rps) core.rps = lockRps(core.rps, m.from, d);
        return;
      case "$rps-show": {
        if (!core.rps || core.rps.winner) return;
        core.rps = showRps(core.rps, m.from, d, m.at, this.meta.id);
        if (core.rps.winner) {
          core.rps.decidedAt = m.at;
          tell("$rps", { winner: core.rps.winner, delay: SHOW_MS });
        }
        return;
      }
      case "$resume":
        if (m.from !== "host" || !(d.ms >= 0)) return;
        if (core.rps) core.rps = resumeRps(core.rps, m.at);
        this.timedOut = null;
        return tell("$resume", { ms: d.ms });
      case "$timeout":
        return m.from === "host" ? tell("$timeout", { turn: d.turn }) : undefined;
      case "$finish":
        if (!core.finish[m.from] && (d.winner === null || PLAYERS.includes(d.winner)))
          core.finish[m.from] = { winner: d.winner, verified: d.verified === true };
        return;
      case "$ignored":
        return;
      default:
        if (GAME_TYPE.test(m.type)) tell(m.type, m.data);
    }
  }

  #tell(message) { this.#safely(() => this.game.onMessage(message)); }

  /** Steps that happen by themselves. Safe to repeat. */
  react() {
    const rps = this.core.rps;
    if (!rps || rps.winner || this.done || !PLAYERS.every((p) => rps.locks[p]) || rps.shows[this.me]) return;
    const entry = this.vault.get("rps");
    if (entry?.round === rps.round && !this.#onItsWay("$rps-show"))
      this.act("$rps-show", { round: rps.round, choice: entry.choice, salt: entry.salt });
  }

  #checkFinished() {
    const { host, guest } = this.core.finish;
    if (this.done || !host || !guest) return;
    this.done = true;
    const verified = host.verified && guest.verified && host.winner === guest.winner;
    this.onFinished({ winner: verified ? host.winner : null, verified });
  }

  /** A broken game must never break the lobby. */
  #safely(work) {
    try { work(); } catch (error) { this.onError(error); }
  }
}
