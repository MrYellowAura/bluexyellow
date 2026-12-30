/** All pictures: ten piles of objects and the scenes. Number of objects, drawing style and colours. */
import toys from "./objects/toys.js";
import picnic from "./objects/picnic.js";
import sea from "./objects/sea.js";
import kitchen from "./objects/kitchen.js";
import market from "./objects/market.js";
import wizard from "./objects/wizard.js";
import city from "./objects/city.js";
import socks from "./objects/socks.js";
import { readDesigns } from "./shapes.js";
import { SCENES } from "./scenes/index.js";
import { readStage } from "./scenes/build.js";
import { COLORS } from "./scenes/colors.js";

const bright = { r: "#e8493f", o: "#f58a2c", y: "#ffcb3d", g: "#53b365", b: "#3f8fe0", v: "#8a5fd0", p: "#f58fb4", n: "#9a6240", w: "#fffaf0", k: "#38304a", s: "#aab4c4", t: "#f3cfa0" };
const all = [toys, picnic, sea, kitchen, market, wizard, city].join("\n");
/** Lines that stay recognisable without colours. */
const without = (text, names) => text.trim().split("\n").filter((l) => l && !names.test(l)).join("\n");

/**
 * @typedef {{name:string, stars:number, count:number, style:string, size:number, turn:number, hues:string, colors:Object<string,string>, colorless?:boolean, designs:string}} GameMap
 * size: larger numbers make more overlap. turn: largest rotation in degrees. hues: colours used for A, B and C.
 * @type {Object<string, GameMap>}
 */
export const MAPS = {
  toys: { name: "Toy Box Explosion", stars: 1, count: 60, style: "toy", size: 1.2, turn: 28, hues: "roygbvp", colors: bright, designs: toys },
  picnic: { name: "Picnic Disaster", stars: 1, count: 70, style: "paper", size: 1.22, turn: 30, hues: "roygbv", designs: picnic,
    colors: { r: "#d8432f", o: "#ec7d26", y: "#f6bf26", g: "#5b9a3c", b: "#2f7fb5", v: "#7d4fa0", p: "#f09aa8", n: "#8b5630", w: "#fffdf6", k: "#2d2926", s: "#a9aeb0", t: "#eec58b" } },
  sea: { name: "Underwater Junk", stars: 2, count: 90, style: "sea", size: 1.26, turn: 40, hues: "roygbvp", designs: sea,
    colors: { r: "#ff6b6b", o: "#ff9d4d", y: "#f5dd6b", g: "#3fd6a0", b: "#46aef0", v: "#8b7cf0", p: "#ff9ed0", n: "#a0745a", w: "#e8fbff", k: "#0b2a3c", s: "#8fb7c4", t: "#e5cfa0" } },
  kitchen: { name: "Grandma's Kitchen", stars: 2, count: 100, style: "water", size: 1.26, turn: 25, hues: "roygbvp", designs: kitchen,
    colors: { r: "#c9503f", o: "#dd8a45", y: "#e3b84a", g: "#7d9b57", b: "#6a93b5", v: "#94709f", p: "#dd9a9c", n: "#96653f", w: "#fffdf7", k: "#4b4048", s: "#a8adb0", t: "#e5c497" } },
  market: { name: "Pixel Market", stars: 3, count: 130, style: "pixel", size: 1.26, turn: 0, hues: "robgvp", designs: market,
    colors: { r: "#d94a3a", o: "#e88a34", y: "#f7cf4f", g: "#4f9d4a", b: "#3b7dd8", v: "#7a4fb5", p: "#ee86b0", n: "#7c4a2d", w: "#f7f3e3", k: "#241f33", s: "#9aa3b5", t: "#dfb37c" } },
  wizard: { name: "Wizard's Desk", stars: 3, count: 140, style: "candle", size: 1.34, turn: 38, hues: "rgbvy", designs: wizard,
    colors: { r: "#b23a30", o: "#c9762f", y: "#d9a83c", g: "#58874a", b: "#46719f", v: "#75508f", p: "#b8707f", n: "#7c5234", w: "#ede0c4", k: "#3a3139", s: "#938f8c", t: "#d1aa75" } },
  city: { name: "Neon Night City", stars: 4, count: 170, style: "neon", size: 1.26, turn: 26, hues: "roygbvp", designs: city,
    colors: { r: "#ff4757", o: "#ff9f43", y: "#ffe34d", g: "#4dff9a", b: "#4db8ff", v: "#b56bff", p: "#ff6bd6", n: "#d98a4d", w: "#f4f7ff", k: "#7f8bb0", s: "#a9bbdd", t: "#ffd0a0" } },
  socks: { name: "Only Socks", stars: 4, count: 180, style: "knit", size: 1.3, turn: 180, hues: "robgv", designs: socks,
    colors: { r: "#c85a4e", o: "#dc9350", y: "#e6c25a", g: "#6f9f74", b: "#5f8fb8", v: "#8d76ad", p: "#e2a0ad", n: "#8f6b52", w: "#f6f1e6", k: "#4a4552", s: "#a8adb8", t: "#f0c9a0" } },
  ink: { name: "Ink Chaos", stars: 5, count: 230, style: "ink", size: 1.26, turn: 45, hues: "rogbv", colorless: true, designs: without(all, /^(marbles|napkin|frisbee|gold coins|broken egg|carpet|star block|blanket)\|/), colors: bright },
  white: { name: "White on White", stars: 5, count: 250, style: "white", size: 1.28, turn: 60, hues: "rogbv", colorless: true, designs: without(all, /^(marbles|napkin|frisbee|sunken plate|plate|blanket|vinyl record|gold coin|dice)\|/), colors: bright }
};
/** The scenes. `ink: true` is the black and white version of another scene. */
for (const [id, s] of Object.entries(SCENES))
  MAPS[id] = { name: s.name, stars: s.stars, count: s.count, unit: s.unit, style: s.ink ? "pencil" : "soft", size: 1, turn: 4, hues: "roygbvp", colorless: !!s.ink, colors: COLORS, designs: s.designs, stage: s };
const read = new Map();
/** Read only when the map is used. @returns {import("./shapes.js").Design[]} */
export function designsOf(id) {
  if (!read.has(id)) read.set(id, readDesigns(typeof MAPS[id].designs === "function" ? MAPS[id].designs() : MAPS[id].designs));
  return read.get(id);
}
const stages = new Map();
/** The fixed parts of a scene: background, props and zones. Read only when it is used. */
export function stageOf(id) {
  if (!stages.has(id)) stages.set(id, readStage(MAPS[id].stage));
  return stages.get(id);
}
