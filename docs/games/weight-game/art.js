/** Soft clay pictures: the objects, and the big brass scale. Everything here is this project's own drawing. */
import LINES from "./pictures.js";
import { THINGS } from "./data.js";

export const COLORS = {
  w: "#fbf4e8", c: "#f5e2b8", t: "#e3bd8b", n: "#b37c52", N: "#80543a", u: "#d98d55", o: "#f39a59", y: "#f7cb58", r: "#e5695c", R: "#b84a43", p: "#f3a7b8",
  v: "#a88fd2", b: "#73abde", B: "#4a6ca3", i: "#d3e8f0", g: "#86bd80", G: "#528f60", s: "#bcc4ce", S: "#828c9b", k: "#4b4653", m: "#d3a548"
};
const f = (n) => Math.round(n * 100) / 100;

/** Where a shape is: [left, top, right, bottom]. Curves are followed step by step. */
function boxOf(kind, v) {
  if (kind === "c") return [v[0] - v[2], v[1] - v[2], v[0] + v[2], v[1] + v[2]];
  if (kind === "e") return [v[0] - v[2], v[1] - v[3], v[0] + v[2], v[1] + v[3]];
  if (kind === "r" || kind === "f") return [v[0], v[1], v[0] + v[2], v[1] + v[3]];
  const half = kind === "l" ? Number(v[0]) / 2 : 0, words = (kind === "l" ? v.slice(1) : v), points = [];
  let at = [0, 0], k = 0;
  const pair = () => [Number(words[k++]), Number(words[k++])];
  while (k < words.length) {
    const command = words[k++];
    if (command === "Z") continue;
    const ps = [at, ...Array.from({ length: { M: 1, L: 1, Q: 2, C: 3 }[command] }, pair)];
    if (ps.length > 2) for (let t = 0; t <= 1; t += 0.1) {
      let q = ps;
      while (q.length > 1) q = q.slice(1).map((p, j) => [q[j][0] + (p[0] - q[j][0]) * t, q[j][1] + (p[1] - q[j][1]) * t]);
      points.push(q[0]);
    }
    at = ps.at(-1); points.push(at);
  }
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  return [Math.min(...xs) - half, Math.min(...ys) - half, Math.max(...xs) + half, Math.max(...ys) + half];
}

/** id -> { shapes, box }. `box` is the exact frame of the picture, so things really stand on their shelf. */
const pictures = new Map(LINES.trim().split("\n").map((line) => {
  const [id, all] = line.split("|");
  const shapes = all.split(";").map((part) => {
    const wet = part[0] === "*", text = wet ? part.slice(1) : part, v = text.slice(2).trim().split(/\s+/), kind = text[1];
    return { color: text[0], kind, wet, v: kind === "p" || kind === "l" ? v : v.map(Number) };
  });
  const box = [99, 99, -99, -99];
  for (const s of shapes) boxOf(s.kind, s.v).forEach((n, i) => { box[i] = i < 2 ? Math.min(box[i], n) : Math.max(box[i], n); });
  return [id, { shapes, box: [box[0] - 2, box[1] - 2, box[2] - box[0] + 4, box[3] - box[1] + 4] }];
}));
export const hasPicture = (id) => pictures.has(id);
/** Width divided by height. */
export const shapeOf = (id) => { const [, , w, h] = pictures.get(id).box; return w / h; };

/** The soft light of the clay. It must be on the page once. */
export const CLAY = `<defs><linearGradient id="wg-clay" x1="0.15" y1="0" x2="0.75" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".38" stop-color="#fff" stop-opacity=".06"/><stop offset=".62" stop-color="#5b2c4a" stop-opacity="0"/><stop offset="1" stop-color="#5b2c4a" stop-opacity=".3"/></linearGradient></defs>`;

/** One clay form: thick rounded edges, light from the top left, a soft dark side. */
function form({ color, kind, v }) {
  const c = COLORS[color];
  if (kind === "l") {
    const d = v.slice(1).join(" "), w = Number(v[0]);
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>` + (w >= 5 ? `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="${f(w * 0.3)}" transform="translate(${f(-w * 0.14)} ${f(-w * 0.16)})"/>` : "");
  }
  const tag = kind === "c" ? `circle cx="${v[0]}" cy="${v[1]}" r="${v[2]}"` : kind === "e" ? `ellipse cx="${v[0]}" cy="${v[1]}" rx="${v[2]}" ry="${v[3]}"`
    : kind === "r" ? `rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" rx="${v[4] ?? 2}"` : `path d="${v.join(" ")}"`;
  const [l, t, r, b] = boxOf(kind, v), small = Math.min(r - l, b - t) < 7;
  return `<${tag} fill="${c}"${kind === "p" ? ` stroke="${c}" stroke-width="2.5"` : ""}/>` + (small ? "" : `<${tag} fill="url(#wg-clay)"/>`);
}
/** The window of a thing that can be filled. Level 0 is empty, 1 half full, 2 full. */
function windowOf({ color, v: [x, y, w, h, r = 4] }, level) {
  const room = h - 5, high = [0, room * 0.5, room * 0.96][level], top = y + h - 2.5 - high, wave = Math.min(2.5, w * 0.08);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fffdf7" stroke="#6b5364" stroke-width="2.4"/>`
    + (high ? `<path d="M${f(x + 2.5)} ${f(top)}q${f((w - 5) / 4)} ${f(-wave)} ${f((w - 5) / 2)} 0t${f((w - 5) / 2)} 0V${f(y + h - 2.5 - Math.min(3, r))}q0 ${Math.min(3, r)} -${Math.min(3, r)} ${Math.min(3, r)}H${f(x + 2.5 + Math.min(3, r))}q-${Math.min(3, r)} 0 -${Math.min(3, r)} -${Math.min(3, r)}z" fill="${COLORS[color]}"/>` : "")
    + [0.25, 0.5, 0.75].map((k) => `<path d="M${f(x + w - 1.5)} ${f(y + h * k)}h${f(-Math.min(6, w * 0.22))}" stroke="#6b5364" stroke-width="1.6"/>`).join("")
    + `<path d="M${f(x + w * 0.2)} ${f(y + 5)}v${f(h * 0.3)}" stroke="#fff" stroke-opacity=".8" stroke-width="2.4"/>`;
}
/** The shapes of one thing, without the svg element. @param {number} [level] only for things that can be filled */
export const shapesOf = (id, level = 1) => `<g stroke-linecap="round" stroke-linejoin="round">${pictures.get(id).shapes.filter((s) => !s.wet || level > 0).map((s) => (s.kind === "f" ? windowOf(s, level) : form(s))).join("")}</g>`;
export const frameOf = (id) => pictures.get(id).box;
/** One thing as an svg. Its frame fits exactly. */
export const picture = (id, level) => `<svg viewBox="${frameOf(id).map(f).join(" ")}">${shapesOf(id, level)}</svg>`;
/** The same inside another drawing: the middle of its bottom edge stands at (x, y), its longest side is `size`. */
export function standing(id, level, x, y, size) {
  const [l, t, w, h] = frameOf(id), k = size / Math.max(w, h);
  return `<g transform="translate(${f(x - (l + w / 2) * k)} ${f(y - (t + h) * k)}) scale(${f(k * 1000) / 1000})">${shapesOf(id, level)}</g>`;
}
/** Things without a picture, for the tests. */
export const missing = () => THINGS.filter((t) => !pictures.has(t.id)).map((t) => t.id);
