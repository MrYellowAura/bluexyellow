/**
 * What things weigh. Pure functions, and only + - * / with numbers from `seeded`, so every browser gets exactly the same result.
 * Nothing here may use Math.log, Math.exp or Math.sin: browsers round those differently.
 */
import { THINGS, GROUPS, groupOf, thing, thingsIn, LEVELS, ROOMS } from "./data.js";
import { seeded } from "../../js/shared/random.js";

/** @typedef {Record<string, 0|1|2>} Levels how full each thing is in this match */

const pick = (random, list) => list[Math.floor(random() * list.length)];
export function shuffled(random, list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; }
  return a;
}
/** Chosen openly when the match starts. @returns {Levels} */
export function chooseLevels(seed) {
  const random = seeded(seed + " levels");
  return Object.fromEntries(THINGS.filter((t) => t.levels).map((t) => [t.id, Math.floor(random() * 3)]));
}
/** [typical, min, max] at the fill level that everybody sees. */
export const usual = (t, levels) => (t.levels ? t.levels[levels[t.id]] : [t.typical, t.min, t.max]);
export const typicalOf = (t, levels) => usual(t, levels)[0];
/** "Kettle, half full" */
export const fullName = (t, levels) => (t.levels ? `${t.name}, ${LEVELS[levels[t.id]]}` : t.name);

/** The smallest step that is shown, for this weight. Counting uses exactly the number that the players see. */
const stepOf = (g) => (g < 10 ? 0.01 : g < 100 ? 0.1 : g < 1000 ? 1 : g < 10000 ? 10 : 100);
export const tidy = (g) => Math.round(g * 100) / 100;
/**
 * The real weight. `seed` comes from the secret numbers of both players, after both choices are locked.
 * The middle of four random numbers is nearly always close to the typical weight, and never outside min and max.
 */
export function realWeight(t, levels, seed) {
  const [typical, min, max] = usual(t, levels), random = seeded(`${seed} ${t.id}`);
  const off = (random() + random() + random() + random()) / 2 - 1; // -1 to 1
  const exact = typical + off * (off < 0 ? typical - min : max - typical), step = stepOf(exact);
  return tidy(Math.max(min, Math.min(max, Math.round(exact / step) * step)));
}

/** "187 g", "1.24 kg" */
export function show(g) {
  const big = g >= 1000, n = big ? g / 1000 : g;
  return `${Number(n.toFixed(2))} ${big ? "kg" : "g"}`;
}
/** "140 to 230 g" */
export function showRange(min, max) {
  const a = show(min), b = show(max);
  return a.split(" ")[1] === b.split(" ")[1] ? `${a.split(" ")[0]} to ${b}` : `${a} to ${b}`;
}

// ---- targets ----
export const NEAR = 0.25, CHOICES = 4;
/** Unused things within 25% of a target. */
export const nearby = (list, levels, target) => list.filter((t) => Math.abs(typicalOf(t, levels) - target) <= target * NEAR);
const roundStep = (g) => (g < 100 ? 1 : g < 1000 ? 10 : g < 10000 ? 50 : 500);
const round = (g) => { const step = roundStep(g); return Math.round(g / step) * step; };
/** The groups of the rounds: every four rounds have all four groups, in a new order. */
export const groupOfRound = (seed, round) => shuffled(seeded(`${seed} groups ${Math.floor((round - 1) / 4)}`), [0, 1, 2, 3])[(round - 1) % 4];

export const roomsOf = (settings) => (settings.rooms === "all" ? ROOMS : [settings.rooms]);
export const unusedThings = (settings, used) => { const gone = new Set(used); return thingsIn(roomsOf(settings)).filter((t) => !gone.has(t.id)); };

/** How close can one, two or three of these things come? As a part of the target. */
function bestSingle(list, levels, target) { return Math.min(...list.map((t) => Math.abs(typicalOf(t, levels) - target))) / target; }

/** How many different choices of one to three things are within 25%? Stops at `enough`. */
export function waysTo(list, levels, target, enough = CHOICES) {
  const w = list.map((t) => typicalOf(t, levels)).filter((g) => g <= target * (1 + NEAR));
  let ways = 0;
  const near = (sum) => Math.abs(sum - target) <= target * NEAR;
  for (let a = 0; a < w.length; a++) {
    if (near(w[a])) ways++;
    for (let b = a + 1; b < w.length; b++) {
      if (near(w[a] + w[b])) ways++;
      for (let c = b + 1; c < w.length && ways < enough; c++) if (near(w[a] + w[b] + w[c])) ways++;
      if (ways >= enough) return ways;
    }
  }
  return ways;
}

/**
 * @param {{settings:object, levels:Levels, used:string[], seed:string, round:number}} o
 * @returns {{grams:number, group:number, several:boolean}}  several: one thing alone is never close, two or three together are
 */
export function chooseTarget({ settings, levels, used, seed, round: number }) {
  const list = unusedThings(settings, used), all = thingsIn(roomsOf(settings)), exact = new Set(all.map((t) => typicalOf(t, levels)));
  const random = seeded(`${seed} target ${number}`), first = groupOfRound(seed, number);
  const good = (g, group) => g > 0 && groupOf(g) === group && !exact.has(g) && nearby(list, levels, g).length >= CHOICES;
  const order = [first, ...shuffled(random, [0, 1, 2, 3].filter((g) => g !== first))];
  const wantsSeveral = settings.mode === "combo" && random() < 0.5;
  for (const group of order) {
    const here = list.filter((t) => groupOf(typicalOf(t, levels)) === group);
    if (!here.length) continue;
    if (wantsSeveral) for (let i = 0; i < 400; i++) {
      const parts = shuffled(random, list.filter((t) => groupOf(typicalOf(t, levels)) <= group)).slice(0, random() < 0.5 ? 2 : 3);
      const grams = round(parts.reduce((sum, t) => sum + typicalOf(t, levels), 0)), sum = parts.reduce((s, t) => s + typicalOf(t, levels), 0);
      if (good(grams, group) && Math.abs(sum - grams) <= grams * 0.01 && bestSingle(list, levels, grams) > 0.03) return { grams, group, several: true };
    }
    for (let i = 0; i < 200; i++) {
      const grams = round(typicalOf(pick(random, here), levels) * (0.78 + random() * 0.44));
      if (good(grams, group)) return { grams, group, several: false };
    }
  }
  // Combo in one room can use nearly everything. Then at least four different choices of one to three things are within 25%.
  if (settings.mode === "combo") for (let i = 0; i < 400; i++) {
    const grams = round(shuffled(random, list).slice(0, 1 + Math.floor(random() * 3)).reduce((sum, t) => sum + typicalOf(t, levels), 0) * (0.85 + random() * 0.3));
    if (grams > 0 && grams <= 100000 && !exact.has(grams) && waysTo(list, levels, grams) >= CHOICES) return { grams, group: groupOf(grams), several: true };
  }
  // Cannot be reached in a normal match: the place with the most choices that are left.
  let best = null;
  for (const t of list) for (const k of [0.8, 0.9, 1.1, 1.2]) {
    const grams = round(typicalOf(t, levels) * k), count = nearby(list, levels, grams).length;
    if (grams > 0 && !exact.has(grams) && (!best || count > best.count)) best = { grams, count };
  }
  const grams = best?.grams ?? 740;
  return { grams, group: groupOf(grams), several: false };
}
export { GROUPS, thing };
