/**
 * Tools for the scenes. A scene is { name, stars, count, unit, back, props, zones, designs, light? }.
 *   unit    size of an ordinary object in pixels; `size` of a design multiplies it
 *   back    the background, as shapes in picture coordinates (2400 x 1600). A colour with a mark at the end ("#aabbcc!") has no outline and no light
 *   props   fixed things that stand between the objects: { depth, shapes }
 *   zones   where objects stand: { kind, x:[from,to], y:[from,to], share, size:[far,near], depth?, air? }. `kind` is a letter; a design lists its letters
 *   light   an effect over the finished picture, such as lamps at night
 * @typedef {{depth:number, parts:import("../shapes.js").Part[], before?:number}} Prop
 */
import { seeded } from "../../../js/shared/random.js";
import { part } from "../shapes.js";
import { person, animal, mini, ANIMALS } from "./cast.js";
import toys from "../objects/toys.js";
import picnic from "../objects/picnic.js";
import sea from "../objects/sea.js";
import kitchen from "../objects/kitchen.js";
import market from "../objects/market.js";
import wizard from "../objects/wizard.js";
import city from "../objects/city.js";
import things from "./things.js";

const LISTS = { toys, picnic, sea, kitchen, market, wizard, city, things };
const named = new Map();
for (const list of ["city", "wizard", "market", "sea", "kitchen", "toys", "picnic", "things"]) for (const line of LISTS[list].trim().split("\n")) if (line.includes("|")) { named.set(line.split("|")[0].trim(), line); named.set(`${list}:${line.split("|")[0].trim()}`, line); }
/** The drawing of an object, by its name. */
export function thing(name) { const line = named.get(name); if (!line) throw new Error("Unknown object: " + name); return line; }

/** Objects by name: "apple, cake 1.2". A number changes the size. */
export const use = (place, size, names) => names.split(",").map((text) => {
  const [, name, k = 1] = text.trim().match(/^(.*?)(?:\s+([\d.]+))?$/), [n, tags, shapes] = thing(name).split("|");
  return `${n.trim()}|${tags}|${shapes}|${size * k}|${place}`;
});
/** People: { "girl with a balloon": {…} }. `hand` is the name of an object. */
export const people = (place, size, list) => Object.entries(list).map(([name, o]) => `${name}|a|${person({ ...o, hand: o.hand ? thing(o.hand) : "" })}|${size * (o.tall ?? 1)}|${place}`);
export const animals = (place, size, names) => names.split(",").map((n) => `${animal(n.trim())}|${size * ANIMALS[n.trim()][2]}|${place}`);

/** @param {object} scene */
export function readStage(scene) {
  const parts = (shapes) => [shapes].flat(9).filter(Boolean).join(";").split(";").map(part);
  return { back: parts(scene.back()), props: scene.props().map((p) => ({ depth: p.depth, parts: parts(p.shapes) })), zones: scene.zones, light: scene.light };
}

// ---- pieces of a background ----
const f = Math.round;
export const at = (line, x, y, scale) => mini(line, x, y, scale);
export const rect = (c, x, y, w, h, r = 0) => `${c} r ${f(x)} ${f(y)} ${f(w)} ${f(h)} ${r}`;
export const dot = (c, x, y, r, r2 = r) => `${c} e ${f(x)} ${f(y)} ${f(r)} ${f(r2)}`;
export const line = (c, w, ...p) => `${c} l ${w} ${p.join(" ")}`;
export const scatter = (seed, n, [x0, x1], [y0, y1], draw) => { const r = seeded("scatter " + seed); return Array.from({ length: n }, (_, i) => draw(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), r, i)); };
export const cloud = (x, y, s, c = "#ffffff!") => [dot(c, x, y, 70 * s, 40 * s), dot(c, x - 62 * s, y + 14 * s, 48 * s, 28 * s), dot(c, x + 64 * s, y + 12 * s, 54 * s, 30 * s), dot(c, x + 18 * s, y - 26 * s, 42 * s, 34 * s)];
/** Wide ground with a waving upper edge. */
export const hill = (c, y, wave = 40, seed = 1) => { const r = seeded("hill" + seed), p = [0, 1, 2, 3, 4].map((i) => [i * 600, y + (r() - 0.5) * 2 * wave]); return `${c} p -20 1620 L -20 ${f(p[0][1])} ${p.slice(1).map(([x, v], i) => `C ${x - 400} ${f(p[i][1])} ${x - 200} ${f(v)} ${x} ${f(v)}`).join(" ")} L 2420 1620 Z`; };
export const tuft = (x, y, s, c) => line(c, 5, f(x - 10 * s), f(y - 16 * s), "Q", f(x - 4 * s), f(y - 6 * s), f(x), f(y), "Q", f(x + 1 * s), f(y - 14 * s), f(x + 3 * s), f(y - 24 * s)) + ";" + line(c, 5, f(x), f(y), "Q", f(x + 6 * s), f(y - 8 * s), f(x + 14 * s), f(y - 15 * s));
export const bloom = (x, y, s, c, mid = "#ffd152") => [...[0, 1, 2, 3, 4].map((i) => dot(c, x + Math.cos(i * 1.257 - 1.57) * 9 * s, y + Math.sin(i * 1.257 - 1.57) * 9 * s, 7 * s)), dot(mid, x, y, 6 * s)];
export function tree(x, y, s, { leaf = "#7cc566", dark = "#5dab55", trunk = "#a9744d", fruit = "" } = {}) {
  const L = [[-95, -330, 88], [95, -330, 88], [-60, -430, 92], [64, -430, 92], [0, -380, 110], [0, -500, 82]];
  return [`${trunk} p ${f(x - 34 * s)} ${f(y)} Q ${f(x - 18 * s)} ${f(y - 120 * s)} ${f(x - 26 * s)} ${f(y - 300 * s)} L ${f(x + 26 * s)} ${f(y - 300 * s)} Q ${f(x + 18 * s)} ${f(y - 120 * s)} ${f(x + 40 * s)} ${f(y)} Z`, line(mixDark(trunk), 5 * s, f(x - 6 * s), f(y - 60 * s), "Q", f(x + 4 * s), f(y - 120 * s), f(x - 4 * s), f(y - 190 * s)),
    ...L.slice(0, 2).map(([a, b, r]) => dot(dark, x + a * s, y + b * s, r * s)), ...L.slice(2).map(([a, b, r]) => dot(leaf, x + a * s, y + b * s, r * s)),
    ...(fruit ? [[-120, -330], [-50, -400], [30, -350], [110, -360], [-20, -480], [60, -470]].map(([a, b]) => dot(fruit, x + a * s, y + b * s, 15 * s)) : [])];
}
const mixDark = (c) => "#" + [1, 3, 5].map((i) => f(parseInt(c.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, "0")).join("");
export const dark = mixDark;
export const bush = (x, y, s, c = "#6dbb5e", flower = "") => [dot(c, x - 70 * s, y - 40 * s, 62 * s, 54 * s), dot(c, x + 70 * s, y - 40 * s, 62 * s, 54 * s), dot(c, x, y - 66 * s, 80 * s, 74 * s), ...(flower ? [[-80, -50], [-30, -100], [24, -60], [70, -70], [-10, -30], [96, -26]].flatMap(([a, b]) => bloom(x + a * s, y + b * s, 1.1 * s, flower)) : [])];
export const pine = (x, y, s, c = "#4f9b72", snow = "") => [rect("#94633f", x - 16 * s, y - 50 * s, 32 * s, 50 * s), ...[[0, 130, 150], [-90, 105, 130], [-170, 78, 120]].flatMap(([dy, w, h]) => [`${c} p ${f(x)} ${f(y + (dy - 40 - h) * s)} Q ${f(x + w * 0.35 * s)} ${f(y + (dy - 90) * s)} ${f(x + w * s)} ${f(y + (dy - 40) * s)} Q ${f(x)} ${f(y + (dy - 14) * s)} ${f(x - w * s)} ${f(y + (dy - 40) * s)} Q ${f(x - w * 0.35 * s)} ${f(y + (dy - 90) * s)} ${f(x)} ${f(y + (dy - 40 - h) * s)} Z`, snow && `${snow} p ${f(x)} ${f(y + (dy - 40 - h) * s)} Q ${f(x + w * 0.24 * s)} ${f(y + (dy - h * 0.8) * s)} ${f(x + w * 0.42 * s)} ${f(y + (dy - 84) * s)} Q ${f(x + w * 0.16 * s)} ${f(y + (dy - 104) * s)} ${f(x)} ${f(y + (dy - 80) * s)} Q ${f(x - w * 0.2 * s)} ${f(y + (dy - 106) * s)} ${f(x - w * 0.42 * s)} ${f(y + (dy - 84) * s)} Q ${f(x - w * 0.24 * s)} ${f(y + (dy - h * 0.8) * s)} ${f(x)} ${f(y + (dy - 40 - h) * s)} Z`])];
export const fence = (x0, x1, y, h = 110, c = "#fffaf0") => [rect(c, x0, y - h * 0.72, x1 - x0, 16, 4), rect(c, x0, y - h * 0.34, x1 - x0, 16, 4), ...Array.from({ length: Math.ceil((x1 - x0) / 62) }, (_, i) => { const x = x0 + 12 + i * 62; return `${c} p ${x} ${y} L ${x} ${f(y - h * 0.86)} L ${x + 17} ${y - h} L ${x + 34} ${f(y - h * 0.86)} L ${x + 34} ${y} Z`; })];
export const house = (x, y, w, h, wall, roof, door = "#8a5636") => [rect(wall, x, y - h, w, h, 6), `${roof} p ${f(x - w * 0.1)} ${y - h + 8} L ${f(x + w * 0.16)} ${f(y - h - w * 0.36)} L ${f(x + w * 0.84)} ${f(y - h - w * 0.36)} L ${f(x + w * 1.1)} ${y - h + 8} Z`, rect(door, x + w * 0.4, y - h * 0.5, w * 0.2, h * 0.5, 12), ...[0.12, 0.68].flatMap((k) => [rect("#fffaf0", x + w * k - 5, y - h * 0.72 - 5, w * 0.2 + 10, h * 0.3 + 10, 6), rect("#bfe6f6", x + w * k, y - h * 0.72, w * 0.2, h * 0.3, 3), line("#fffaf0", 6, f(x + w * (k + 0.1)), f(y - h * 0.72), "L", f(x + w * (k + 0.1)), f(y - h * 0.42))])];
/** Small flags or lamps on a hanging line. */
export function garland(x0, y0, x1, y1, n, { sag = 70, lamps = false, colors = ["#ec5a52", "#ffd152", "#4f9fe6", "#6cbf5f", "#f79bbd"], cord = "#8a6a5a" } = {}) {
  const p = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)];
  return [line(cord, 5, x0, y0, "Q", f((x0 + x1) / 2), f((y0 + y1) / 2 + 2 * sag), x1, y1), ...Array.from({ length: n }, (_, i) => { const [x, y] = p((i + 0.5) / n), c = colors[i % colors.length]; return lamps ? [rect("#6a5148", x - 6, y, 12, 10, 2), dot(c, x, y + 22, 14, 17)] : `${c} p ${f(x - 24)} ${f(y - 1)} L ${f(x + 24)} ${f(y - 1)} L ${f(x)} ${f(y + 50)} Z`; })];
}
export const planks = (c, y0, y1, h = 90, seed = 1) => { const r = seeded("planks" + seed), out = [rect(c + "!", 0, y0, 2400, y1 - y0)]; for (let y = y0; y < y1; y += h) { out.push(line(dark(c) + "!", 3, 0, y, "L", 2400, y)); for (let i = 0; i < 4; i++) { const x = f(r() * 2400); out.push(line(dark(c) + "!", 3, x, y, "L", x, Math.min(y1, y + h))); } } return out; };
/** A table seen from the front, with its top surface between y and y + deep. */
export const table = (x, y, w, h, { top = "#c98d5b", cloth = "", deep = 90 } = {}) => cloth
  ? [rect("#94633f", x + 30, y + deep, 24, h - deep), rect("#94633f", x + w - 54, y + deep, 24, h - deep), rect(cloth, x, y, w, deep + 20, 18), `${cloth} p ${x} ${y + deep - 10} L ${x + w} ${y + deep - 10} L ${x + w + 8} ${y + deep + 90} ${Array.from({ length: 10 }, (_, i) => { const a = x + w + 8 - ((i + 1) * (w + 16)) / 10; return `Q ${f(a + (w + 16) / 20)} ${y + deep + 126} ${f(a)} ${y + deep + 90}`; }).join(" ")} Z`]
  : [rect(dark(top), x + 24, y + deep, 32, h - deep, 4), rect(dark(top), x + w - 56, y + deep, 32, h - deep, 4), rect(top, x, y, w, deep, 14), rect(dark(top), x, y + deep - 6, w, 30, 8)];
export const shelf = (x, y, w, c = "#b97a4d") => [rect(c, x, y, w, 24, 6), `${dark(c)} p ${x + 40} ${y + 24} L ${x + 72} ${y + 24} L ${x + 40} ${y + 62} Z`, `${dark(c)} p ${x + w - 72} ${y + 24} L ${x + w - 40} ${y + 24} L ${x + w - 40} ${y + 62} Z`];
export const windowPane = (x, y, w, h, sky = "#bfe6f6", frame = "#fffaf0") => [rect(frame, x - 18, y - 18, w + 36, h + 36, 12), rect(sky, x, y, w, h, 4), rect(frame, x + w / 2 - 6, y, 12, h), rect(frame, x, y + h / 2 - 6, w, 12)];
export const stones = (seed, xs, ys, n, colors = ["#cfc6bd", "#bdb5b4", "#ddd3c4"]) => scatter(seed, n, xs, ys, (x, y, r) => dot(colors[f(r() * 100) % colors.length], x, y, 22 + r() * 26, 13 + r() * 12));
/** A table with things on it: a prop and the zone on its top. */
export function stall(x, y, w, h, share, o = {}) {
  const deep = o.deep ?? 90;
  return { prop: { depth: y + h, shapes: [table(x, y, w, h, o), ...(o.more ?? [])] }, zone: { kind: "t", x: [x + 6, x + w - 6], y: [y + deep * 0.4, y + deep * 0.95], depth: y + h + 0.5, share, size: [o.size ?? 0.8, o.size ?? 0.8] } };
}
/** Things in one row on a shelf. */
export const row = (x, y, w, share, size = 0.75) => ({ kind: "t", x: [x + 4, x + w - 4], y: [y, y + 2], depth: y / 100, share, size: [size, size] });
