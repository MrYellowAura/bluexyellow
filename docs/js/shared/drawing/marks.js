/**
 * A shared drawing as data. Pure functions: no page, no network.
 *
 * Every line has a unique ID. Both devices apply the same messages in the same order, and a finished line
 * gets its place in `marks` when its "end" arrives. So both pictures become identical.
 *
 * @typedef {{t:string, c:string, s:number, a:number, f:number, l:"solid"|"dash"|"dots", m:"none"|"x"|"y"|"xy"}} Style
 *   tool, colour, size, opacity, softness, line type, symmetry
 * @typedef {Style & {id:string, g:string, by:"host"|"guest", layer:number, p:string, gone?:0|1|2}} Mark
 *   g: marks with the same g are undone together. p: points, see encode(). gone: 1 can come back, 2 is gone for ever
 * @typedef {{marks:Mark[], open:Object<string,Mark>, last:{host:number,guest:number}, size:number}} Log
 *
 * Messages (data of the game's "draw" message):
 *   {op:"mark", id, g, style, p}  a new line, or a fill    {op:"more", id, p}   {op:"end", id, p}
 *   {op:"drop", id}  forget an unfinished line             {op:"undo"}          {op:"redo"}
 */
export const PAGE = { width: 1200, height: 900 };
export const TOOLS = ["pencil", "crayon", "marker", "chalk", "ink", "water", "oil", "spray", "eraser", "fill"];
/** One message stays small; a long line becomes several marks. */
export const MAX_POINTS = 420;
const MAX_CHUNK = 4 * 200, MAX_SIZE = 2_000_000;

const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
const VALUE = Object.fromEntries([...CHARS].map((c, i) => [c, i]));
const SHIFT = 100, SCALE = 2.5;        // from -100 to 1538, in steps of 0.4

/** Four letters for each point. @param {[number,number][]} points */
export function encode(points) {
  return points.map((p) => p.map((v) => {
    const n = Math.max(0, Math.min(4095, Math.round((v + SHIFT) * SCALE)));
    return CHARS[n >> 6] + CHARS[n & 63];
  }).join("")).join("");
}
/** @returns {[number,number][]} */
export function decode(text) {
  const out = [];
  const n = (i) => ((VALUE[text[i]] << 6) | VALUE[text[i + 1]]) / SCALE - SHIFT;
  for (let i = 0; i + 3 < text.length; i += 4) out.push([n(i), n(i + 2)]);
  return out;
}
const isPoints = (p, min = 0) => typeof p === "string" && p.length >= min && p.length <= MAX_CHUNK && p.length % 4 === 0 && /^[\w-]*$/.test(p);
const between = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
/** @returns {s is Style} */
export const isStyle = (s) => !!s && TOOLS.includes(s.t) && /^#[0-9a-f]{6}$/.test(s.c) && between(s.s, 1, 160) && between(s.a, 0.05, 1) && between(s.f, 0, 1)
  && ["solid", "dash", "dots"].includes(s.l) && ["none", "x", "y", "xy"].includes(s.m);

/** @returns {Log} */
export const newLog = () => ({ marks: [], open: {}, last: { host: 0, guest: 0 }, size: 0 });
export const isFull = (log) => log.size > MAX_SIZE;
/** The number in the next ID of this player. */
export const nextNumber = (log, by) => log.last[by] + 1;
export const makeId = (by, n) => by[0] + n;

function commit(log, mark) {
  // After something new, an undone mark cannot come back. Its points are no longer needed.
  const marks = log.marks.some((m) => m.by === mark.by && m.gone === 1) ? log.marks.map((m) => (m.by === mark.by && m.gone === 1 ? { ...m, gone: 2, p: "" } : m)) : log.marks;
  const open = { ...log.open };
  delete open[mark.id];
  return { ...log, open, marks: [...marks, mark] };
}
/** Finishes every open line, for example when the round ends or a player was away. */
export const finishAll = (log) => Object.keys(log.open).sort().reduce((l, id) => commit(l, l.open[id]), log);

/** The group that undo or redo would change. */
export function undoGroup(log, by, layer) {
  return log.marks.findLast((m) => m.by === by && m.layer === layer && !m.gone)?.g ?? null;
}
export function redoGroup(log, by, layer) {
  return log.marks.find((m) => m.by === by && m.layer === layer && m.gone === 1)?.g ?? null;
}

/**
 * Applies one drawing message. A wrong message changes nothing.
 * @param {Log} log @param {"host"|"guest"} by @param {any} d @param {number} layer @returns {Log}
 */
export function draw(log, by, d, layer = 0) {
  if (!d || typeof d !== "object") return log;
  if (d.op === "undo" || d.op === "redo") {
    const g = d.op === "undo" ? undoGroup(log, by, layer) : redoGroup(log, by, layer);
    return g === null ? log : { ...log, marks: log.marks.map((m) => (m.g === g && m.gone !== 2 ? { ...m, gone: d.op === "undo" ? 1 : 0 } : m)) };
  }
  if (d.op === "mark") {
    const n = Number(/^[hg](\d{1,7})$/.exec(d.id)?.[1]);
    if (!n || d.id[0] !== by[0] || n <= log.last[by] || !isStyle(d.style) || !isPoints(d.p, 4) || isFull(log)) return log;
    // A group begins with its own first mark, or continues the newest one.
    const g = d.g === d.id || log.marks.concat(Object.values(log.open)).some((m) => m.g === d.g && m.by === by && m.layer === layer) ? d.g : d.id;
    const { t, c, s, a, f, l, m } = d.style;
    const mark = { id: d.id, g, by, layer, t, c, s, a, f, l, m, p: t === "fill" ? d.p.slice(0, 4) : d.p };
    const next = { ...log, last: { ...log.last, [by]: n }, size: log.size + d.p.length };
    return t === "fill" ? commit(next, mark) : { ...next, open: { ...log.open, [d.id]: mark } };
  }
  const mark = Object.hasOwn(log.open, d.id) ? log.open[d.id] : null;
  if (!mark || mark.by !== by) return log;
  if (d.op === "drop") { const open = { ...log.open }; delete open[d.id]; return { ...log, open }; }
  if ((d.op !== "more" && d.op !== "end") || !isPoints(d.p) || mark.p.length + d.p.length > MAX_POINTS * 5) return log;
  const longer = { ...mark, p: mark.p + d.p }, size = log.size + d.p.length;
  return d.op === "end" ? commit({ ...log, size }, longer) : { ...log, size, open: { ...log.open, [d.id]: longer } };
}
