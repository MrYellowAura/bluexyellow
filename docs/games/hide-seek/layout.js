/**
 * Places the objects of one picture. The same seed gives the same picture on both devices.
 * No page code, so a test can prove that enough of every object stays visible.
 *
 * @typedef {{id:number, design:import("./shapes.js").Design, x:number, y:number, size:number, turn:number, flip:boolean, colors:{A:string,B:string,C:string}}} Item
 * @typedef {{map:string, items:Item[]}} Scene
 */
import { seeded } from "../../js/shared/random.js";
import { GRID } from "./shapes.js";
import { MAPS, designsOf } from "./maps.js";

export const WIDTH = 2400, HEIGHT = 1600;
export const STEP = 10;                 // objects are measured in squares of 10 pixels
const COLUMNS = WIDTH / STEP, ROWS = HEIGHT / STEP;
/** At least 40% must be visible (GAMES.md). The rest is a reserve for soft edges. */
const VISIBLE = 0.55;

/** The squares that an object covers, relative to its middle. */
export function footprint({ design, size, turn, flip }) {
  const reach = Math.ceil((size * 0.72) / STEP), cos = Math.cos(turn), sin = Math.sin(turn), out = [];
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) {
    const px = (i * STEP * 100) / size, py = (j * STEP * 100) / size;
    const x = (px * cos + py * sin) * (flip ? -1 : 1), y = -px * sin + py * cos;
    const cx = Math.floor(((x + 50) / 100) * GRID), cy = Math.floor(((y + 50) / 100) * GRID);
    if (cx >= 0 && cy >= 0 && cx < GRID && cy < GRID && design.mask[cy * GRID + cx]) out.push(i, j);
  }
  return out;
}

/** @returns {Scene} */
export function makeScene(map, seed) {
  const random = seeded(`hide-seek ${map} ${seed}`);
  const pick = (n) => Math.floor(random() * n);
  const { count, size: scale, turn, hues } = MAPS[map];
  const designs = designsOf(map);
  const owner = new Int16Array(COLUMNS * ROWS).fill(-1);
  const total = [], seen = [];
  /** @type {Item[]} */
  const items = [];
  const base = Math.sqrt((WIDTH * HEIGHT) / count) * scale;
  let bag = [];
  for (let id = 0; id < count; id++) {
    // Every design appears before one appears again.
    if (!bag.length) { bag = designs.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
    const design = designs[bag.pop()];
    const free = [...hues];
    const hue = () => free.splice(pick(free.length), 1)[0];
    const item = { id, design, x: 0, y: 0, size: base * (0.9 + random() * 0.22), turn: ((random() * 2 - 1) * turn * Math.PI) / 180, flip: random() < 0.5 && !/letter|sign|book|card|clock|scale/.test(design.name), colors: { A: hue(), B: hue(), C: hue() } };
    let best = null;
    for (let tries = 0; !best; tries++) {
      const cells = footprint(item);
      for (let k = 0; k < 14; k++) {
        const edge = Math.ceil((item.size * 0.46) / STEP);
        const cx = edge + pick(COLUMNS - 2 * edge), cy = edge + pick(ROWS - 2 * edge);
        const covered = new Map();
        let n = 0, hidden = 0;
        for (let i = 0; i < cells.length; i += 2) {
          const x = cx + cells[i], y = cy + cells[i + 1];
          if (x < 0 || y < 0 || x >= COLUMNS || y >= ROWS) continue;
          n++;
          const under = owner[y * COLUMNS + x];
          if (under >= 0) { hidden++; covered.set(under, (covered.get(under) ?? 0) + 1); }
        }
        if ([...covered].some(([under, c]) => seen[under] - c < total[under] * VISIBLE)) continue;
        if (!best || hidden < best.hidden) best = { cx, cy, n, hidden, covered, cells };
      }
      if (tries > 6) item.size *= 0.95;
    }
    for (const [under, c] of best.covered) seen[under] -= c;
    for (let i = 0; i < best.cells.length; i += 2) {
      const x = best.cx + best.cells[i], y = best.cy + best.cells[i + 1];
      if (x >= 0 && y >= 0 && x < COLUMNS && y < ROWS) owner[y * COLUMNS + x] = id;
    }
    total.push(best.n); seen.push(best.n);
    items.push(Object.assign(item, { x: best.cx * STEP + STEP / 2, y: best.cy * STEP + STEP / 2 }));
  }
  return { map, items };
}
