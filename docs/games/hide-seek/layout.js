/**
 * Places the objects of one picture. The same seed gives the same picture on both devices.
 * No page code, so a test can prove that enough of every object stays visible.
 *
 * @typedef {{id:number, design:import("./shapes.js").Design, x:number, y:number, size:number, turn:number, flip:boolean, colors:{A:string,B:string,C:string}}} Item
 * @typedef {{map:string, items:Item[], props?:import("./scenes/build.js").Prop[]}} Scene   items are in the order of painting; `before` of a prop is the first item in front of it
 */
import { seeded } from "../../js/shared/random.js";
import { GRID } from "./shapes.js";
import { MAPS, designsOf, stageOf } from "./maps.js";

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
  if (MAPS[map].stage) return makeStage(map, seed);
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

/** The squares that a prop covers: a list of numbers y * COLUMNS + x. */
export function propCells(prop) {
  if (prop.cells) return prop.cells;
  const cells = new Set();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLUMNS; x++) if (prop.parts.some((p) => p.inside((x + 0.5) * STEP, (y + 0.5) * STEP))) cells.add(y * COLUMNS + x);
  return (prop.cells = cells);
}

/**
 * A scene: objects stand in zones (grass, table, sky). What is lower in the picture stands in front.
 * Props are fixed things such as a table. They can hide a part of what is behind them.
 * @returns {Scene}
 */
function makeStage(map, seed) {
  const random = seeded(`hide-seek ${map} ${seed}`);
  const pick = (n) => Math.floor(random() * n), between = ([a, b]) => a + random() * (b - a);
  const mix = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = pick(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const { count, turn, hues, unit } = MAPS[map], { zones, props } = stageOf(map);
  const designs = designsOf(map);
  // How many objects each zone gets.
  const all = zones.reduce((sum, z) => sum + z.share, 0), wanted = zones.map((z) => Math.floor((z.share / all) * count));
  for (let i = 0; wanted.reduce((a, b) => a + b) < count; i++) wanted[i % zones.length]++;
  // Each design is used once before one is used again.
  const used = new Map(designs.map((d) => [d, 0])), plan = [];
  const kinds = zones.map((z) => designs.filter((d) => d.place.includes(z.kind)));
  // Zones with little choice choose first.
  for (const i of zones.map((_, n) => n).sort((a, b) => kinds[a].length - kinds[b].length)) for (let n = 0; n < wanted[i]; n++) {
    const least = Math.min(...kinds[i].map((d) => used.get(d))), choice = kinds[i].filter((d) => used.get(d) === least), design = choice[pick(choice.length)], z = zones[i];
    used.set(design, least + 1);
    const y = between(z.y), deep = (y - z.y[0]) / (z.y[1] - z.y[0] || 1);
    const size = Math.max(106, unit * design.size * (z.size[0] + (z.size[1] - z.size[0]) * deep) * (0.94 + random() * 0.12));
    plan.push({ zone: z, design, y, size, depth: z.depth !== undefined ? z.depth + deep : y });
  }
  plan.sort((a, b) => a.depth - b.depth);
  const owner = new Int16Array(COLUMNS * ROWS).fill(-1), total = [], seen = [], behind = props.map(() => 0);
  /** @type {Item[]} */
  const items = [];
  for (const [id, { zone: first, design, y, depth, size }] of plan.entries()) {
    let zone = first;
    props.forEach((p, i) => { if (p.depth >= depth) behind[i] = id + 1; });
    const front = props.filter((p) => p.depth >= depth).map(propCells);
    const free = [...hues], hue = () => free.splice(pick(free.length), 1)[0];
    const item = { id, design, x: 0, y: 0, size, turn: ((random() * 2 - 1) * turn * Math.PI) / 180, flip: random() < 0.5 && !/letter|sign|book|card|clock|scale|calendar|number/.test(design.name), colors: { A: hue(), B: hue(), C: hue() } };
    let best = null;
    for (let tries = 0; !best; tries++) {
      const cells = footprint(item);
      for (let k = 0; k < 16; k++) {
        // After some tries, any height of the zone is allowed.
        const foot = zone.air ? 0 : (design.foot * item.size) / 100, half = item.size * 0.34;
        const px = between([zone.x[0] + half, zone.x[1] - half]), py = (tries < 4 ? y + (random() - 0.3) * tries * 12 : between(zone.y)) - foot;
        const cx = Math.round((px - STEP / 2) / STEP), cy = Math.max(Math.ceil((item.size * 0.42) / STEP), Math.min(ROWS - Math.ceil((item.size * 0.46) / STEP), Math.round((py - STEP / 2) / STEP)));
        const covered = new Map();
        let n = 0, hidden = 0, lost = 0;
        for (let i = 0; i < cells.length; i += 2) {
          const x = cx + cells[i], yy = cy + cells[i + 1];
          if (x < 0 || yy < 0 || x >= COLUMNS || yy >= ROWS) continue;
          n++;
          const at = yy * COLUMNS + x;
          if (front.some((c) => c.has(at))) { lost++; continue; }
          if (owner[at] >= 0) { hidden++; covered.set(owner[at], (covered.get(owner[at]) ?? 0) + 1); }
        }
        if (n < cells.length / 2 || n - lost < n * (VISIBLE + 0.03)) continue;
        if ([...covered].some(([under, c]) => seen[under] - c < total[under] * VISIBLE)) continue;
        if (!best || hidden < best.hidden) best = { cx, cy, n, lost, hidden, covered, cells };
      }
      if (tries > 7 && item.size > 106) item.size = Math.max(106, item.size * 0.93);
      // A full table or shelf: the object stands on the ground in front instead.
      if (tries > 14) { const other = zones.filter((z) => z.kind === "g"); zone = other[pick(other.length)]; }
      if (tries > 90) throw new Error(`No room in ${map} for ${design.name}`);
    }
    for (const [under, c] of best.covered) seen[under] -= c;
    for (let i = 0; i < best.cells.length; i += 2) {
      const x = best.cx + best.cells[i], yy = best.cy + best.cells[i + 1], at = yy * COLUMNS + x;
      if (x >= 0 && yy >= 0 && x < COLUMNS && yy < ROWS && !front.some((c) => c.has(at))) owner[at] = id;
    }
    total.push(best.n); seen.push(best.n - best.lost);
    items.push(Object.assign(item, { x: best.cx * STEP + STEP / 2, y: best.cy * STEP + STEP / 2, air: !!zone.air }));
  }
  return { map, items, props: props.map((p, i) => ({ ...p, before: behind[i] })) };
}
