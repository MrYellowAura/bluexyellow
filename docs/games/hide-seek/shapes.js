/**
 * Reads the object drawings (format: objects/toys.js). No page code: the same shapes are used
 * for painting, for selecting, and for measuring how much of an object is visible.
 *
 * @typedef {{color:string, path:string, width:number, inside:(x:number,y:number)=>boolean}} Part   width 0 = filled
 * @typedef {{name:string, tags:string, parts:Part[], mask:Uint8Array, colors:string[], size:number, place:string, foot:number, stand:[number,number]}} Design
 *   Only for scenes: size compared with other objects, places where it may stand, its lowest point, and the left and right end of that point
 */
export const GRID = 25;                 // the mask has 25 x 25 cells of 4 units
const CELL = 100 / GRID;

/** Turns an absolute path into points, to test if a place is inside. */
function points(tokens) {
  const out = [];
  let i = 0, x = 0, y = 0, command = "L";
  const n = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[MLQCZ]/.test(tokens[i])) command = tokens[i++];
    if (command === "Z") break;
    if (command === "L" || command === "M") { x = n(); y = n(); out.push([x, y]); continue; }
    const p = [x, y];
    for (let k = 0; k < (command === "Q" ? 4 : 6); k++) p.push(n());
    for (let s = 1; s <= 10; s++) {
      const t = s / 10, u = 1 - t;
      out.push([0, 1].map((a) => command === "Q" ? u * u * p[a] + 2 * u * t * p[2 + a] + t * t * p[4 + a]
        : u ** 3 * p[a] + 3 * u * u * t * p[2 + a] + 3 * u * t * t * p[4 + a] + t ** 3 * p[6 + a]));
    }
    [x, y] = p.slice(-2);
  }
  return out;
}
function insidePolygon(p, x, y) {
  let odd = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) odd = !odd;
  return odd;
}
function nearLine(p, x, y, distance) {
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], dx = p[i][0] - ax, dy = p[i][1] - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    if ((x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= distance * distance) return true;
  }
  return false;
}

/** @returns {Part} */
export function part(text) {
  const [color, kind, ...rest] = text.trim().split(/\s+/);
  const v = rest.map(Number);
  if (kind === "c" || kind === "e") {
    const [x, y, a, b = a] = v;
    return { color, width: 0, path: `M${x - a} ${y}A${a} ${b} 0 1 0 ${x + a} ${y}A${a} ${b} 0 1 0 ${x - a} ${y}Z`, inside: (px, py) => ((px - x) / a) ** 2 + ((py - y) / b) ** 2 <= 1 };
  }
  if (kind === "r") {
    const [x, y, w, height, round = 0] = v, r = Math.min(round, w / 2, height / 2);
    return { color, width: 0, inside: (px, py) => px >= x && px <= x + w && py >= y && py <= y + height,
      path: `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + height - r}Q${x + w} ${y + height} ${x + w - r} ${y + height}H${x + r}Q${x} ${y + height} ${x} ${y + height - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z` };
  }
  const width = kind === "l" ? Number(rest.shift()) : 0;
  const line = points(rest);
  if ((kind !== "p" && kind !== "l") || line.length < 2 || line.flat().some(Number.isNaN)) throw new Error("Bad shape: " + text);
  return { color, width, path: "M" + rest.join(" "), inside: width ? (x, y) => nearLine(line, x, y, Math.max(width, CELL) / 2) : (x, y) => insidePolygon(line, x, y) };
}

/** @returns {Design} */
export function design(text) {
  const [name, tags, shapes, size = 1, place = ""] = text.split("|");
  const parts = shapes.split(";").map(part);
  const mask = new Uint8Array(GRID * GRID), top = {};
  let count = 0;
  for (let i = 0; i < mask.length; i++) {
    const x = ((i % GRID) + 0.5) * CELL - 50, y = (Math.floor(i / GRID) + 0.5) * CELL - 50;
    for (const p of parts) if (p.inside(x, y)) mask[i] = parts.indexOf(p) + 1;
    if (mask[i]) { count++; const { color } = parts[mask[i] - 1]; top[color] = (top[color] ?? 0) + 1; }
  }
  // Colours that cover at least a tenth of the object, the largest first.
  const colors = Object.keys(top).filter((c) => top[c] >= count / 10).sort((a, b) => top[b] - top[a]);
  let foot = GRID - 1;
  while (foot > 0 && !mask.subarray(foot * GRID, (foot + 1) * GRID).some(Boolean)) foot--;
  const low = Array.from({ length: GRID }, (_, x) => x).filter((x) => [0, 1, 2, 3].some((up) => mask[Math.max(0, foot - up) * GRID + x]));
  return { name: name.trim(), tags, parts, mask, colors, size: Number(size), place: place.trim(), foot: (foot + 1) * CELL - 50, stand: [low[0] * CELL - 50, (low.at(-1) + 1) * CELL - 50] };
}
export const readDesigns = (text) => text.trim().split("\n").map(design);
