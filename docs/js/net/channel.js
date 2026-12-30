/**
 * One open connection to the other player. Adds numbering, checks, ping and shared time.
 * Events: "message" (Envelope), "close" (reason)
 */
import { Emitter } from "../shared/emitter.js";
import { PROTOCOL, isEnvelope, split, Joiner } from "./protocol.js";

const PING_MS = 1000;
const DEAD_MS = 8000;
const MAX_MESSAGES_PER_SECOND = 250;

export class Channel extends Emitter {
  /**
   * @param {object} conn PeerJS connection that is already open
   * @param {"host"|"guest"} me
   * @param {() => {lobby:string|null, game:string|null, match:string|null}} context
   */
  constructor(conn, me, context) {
    super();
    Object.assign(this, { conn, me, context });
    this.friend = me === "host" ? "guest" : "host";
    this.sent = 0; this.parts = 0; this.received = 0;
    this.closed = false;
    this.heardAt = Date.now();
    this.ping = null;
    this.offset = 0;          // add this to Date.now() to get the host's time
    this.bestPing = Infinity;
    this.joiner = new Joiner();
    this.budget = { second: 0, used: 0 };
    conn.on("data", (text) => this.#receive(text));
    conn.on("close", () => this.close("lost"));
    conn.on("error", () => this.close("lost"));
    this.timer = setInterval(() => this.#beat(), PING_MS);
    this.#beat();
  }

  send(type, data = null) {
    if (this.closed) return false;
    /** @type {Envelope} */
    const envelope = { v: PROTOCOL, ...this.context(), from: this.me, n: ++this.sent, type, data };
    try {
      for (const part of split(JSON.stringify(envelope), ++this.parts)) this.conn.send(part);
      return true;
    } catch { this.close("lost"); return false; }
  }

  close(reason = "closed") {
    if (this.closed) return;
    this.closed = true;
    clearInterval(this.timer);
    // Give the last message a moment to leave.
    setTimeout(() => { try { this.conn.close(); } catch { /* already closed */ } }, 400);
    this.emit("close", reason);
  }

  #beat() {
    if (Date.now() - this.heardAt > DEAD_MS) return this.close("lost");
    this.send("ping", { t: Date.now() });
  }

  #receive(text) {
    if (this.closed) return;
    const second = Math.floor(Date.now() / 1000);
    if (this.budget.second !== second) this.budget = { second, used: 0 };
    if (++this.budget.used > MAX_MESSAGES_PER_SECOND) return this.close("flood");
    const whole = this.joiner.add(text);
    if (whole === null) return;
    let m;
    try { m = JSON.parse(whole); } catch { return; }
    if (!isEnvelope(m, this.friend) || m.n <= this.received) return;
    const lobby = this.context().lobby;
    if (lobby && m.lobby && m.lobby !== lobby) return;
    this.received = m.n;
    this.heardAt = Date.now();
    if (m.type === "ping") return void this.send("pong", { t: m.data?.t, now: Date.now() });
    if (m.type === "pong") return this.#pong(m.data);
    this.emit("message", m);
  }

  #pong(d) {
    if (!Number.isFinite(d?.t) || !Number.isFinite(d?.now)) return;
    const ping = Date.now() - d.t;
    if (ping < 0 || ping > 60000) return;
    this.ping = this.ping === null ? ping : Math.round(this.ping * 0.7 + ping * 0.3);
    // The fastest answer gives the most exact time difference.
    if (this.me === "guest" && ping <= this.bestPing) {
      this.bestPing = ping;
      this.offset = Math.round(d.now + ping / 2 - Date.now());
    }
    this.emit("ping", this.ping);
  }
}
