/**
 * The shape of every network message, and the checks for incoming ones.
 *
 * @typedef {{
 *   v:number,            protocol version
 *   lobby:string|null,   lobby ID (null only while saying hello)
 *   game:string|null, match:string|null,
 *   from:"host"|"guest", n:number (counts up on each connection), type:string, data:any
 * }} Envelope
 */
export const PROTOCOL = 1;
const MAX_PART = 15000;       // safe size for one WebRTC message
const MAX_PARTS = 300;
const SHORT_ID = (x) => x === null || (typeof x === "string" && x.length > 0 && x.length <= 64);

/** @returns {x is Envelope} */
export function isEnvelope(x, expectedFrom) {
  return !!x && typeof x === "object" && !Array.isArray(x)
    && Number.isSafeInteger(x.v) && x.from === expectedFrom
    && Number.isSafeInteger(x.n) && x.n > 0
    && typeof x.type === "string" && x.type.length <= 40
    && SHORT_ID(x.lobby) && SHORT_ID(x.game) && SHORT_ID(x.match);
}

/** Splits long text into parts that every browser can send. */
export function split(text, id) {
  if (text.length <= MAX_PART) return [text];
  const total = Math.ceil(text.length / MAX_PART);
  return Array.from({ length: total }, (_, i) => `~${id}|${i}|${total}|${text.slice(i * MAX_PART, (i + 1) * MAX_PART)}`);
}

/** Puts the parts together again. Returns null until the text is complete. */
export class Joiner {
  #id = null; #parts = [];
  add(text) {
    if (typeof text !== "string" || text.length > MAX_PART + 60) return null;
    if (text[0] !== "~") return text;
    const found = /^~(\d+)\|(\d+)\|(\d+)\|/.exec(text);
    if (!found) return null;
    const [head, id, i, total] = [found[0], found[1], +found[2], +found[3]];
    if (total > MAX_PARTS) return null;
    if (i === 0) { this.#id = id; this.#parts = []; }
    if (id !== this.#id || i !== this.#parts.length) return null;
    this.#parts.push(text.slice(head.length));
    if (this.#parts.length < total) return null;
    const whole = this.#parts.join("");
    this.#id = null; this.#parts = [];
    return whole;
  }
}

/** @returns {number} negative when a is older than b */
export function compareVersions(a, b) {
  const [x, y] = [a, b].map((v) => String(v).split(".").map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
}
