/**
 * Hide & Seek Mess rules. Pure functions: no page, no network.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{found:boolean, heat:number|null, fact:string|null}} Answer
 * @typedef {{by:Player, item:number} & Answer} Look
 * @typedef {{
 *   phase:"hide"|"rps"|"search"|"reveal"|"over", settings:{map:string,clues:"heat"|"hints"|"none",turnTime:number},
 *   locked:{host:boolean,guest:boolean}, turn:object|null, waiting:number|null, looks:Look[], winner:Player|null,
 *   secrets:{host:number|null,guest:number|null}, honest:boolean
 * }} State   `waiting` is an object that still needs an answer from the other player's device
 */
import { firstTurn, nextTurn, isExpired, extendTurn, other } from "../../js/shared/turns.js";
import { WIDTH, HEIGHT } from "./layout.js";
import { MAPS } from "./maps.js";

export const HEAT = ["Freezing", "Cold", "Warm", "Hot", "Burning"];
const LIMITS = [0.5, 0.32, 0.19, 0.09];          // parts of the picture's diagonal
/** With "Secret hints" a player gets one after every third wrong look. */
export const HINT_EVERY = 3;
const COLOR = { r: "red", o: "orange", y: "yellow", g: "green", b: "blue", v: "purple", p: "pink", n: "brown", w: "white", k: "black", s: "grey", t: "sand-coloured" };
const TAG = { e: "You can eat or drink it.", a: "It is alive, or looks like it.", v: "It can travel.", w: "You can wear it.", m: "It makes music or noise.", t: "It is something to play with.", n: "It comes from nature.", u: "It is useful for a job." };

/** @returns {State} */
export const newState = (settings) => ({
  phase: "hide", settings, locked: { host: false, guest: false }, turn: null, waiting: null, looks: [], winner: null,
  secrets: { host: null, guest: null }, honest: true
});
export const isItem = (id, scene) => Number.isSafeInteger(id) && id >= 0 && id < scene.items.length;

/** 0 is freezing, 4 is burning. */
export function heatOf(a, b) {
  const distance = Math.hypot(a.x - b.x, a.y - b.y) / Math.hypot(WIDTH, HEIGHT);
  return LIMITS.filter((limit) => distance < limit).length;
}

/** True sentences about an object, in the order in which they are told. */
export function factsAbout(item, map) {
  const colors = MAPS[map].colorless ? [] : [...new Set(item.design.colors.map((c) => item.colors[c] ?? c))].filter((c) => COLOR[c]).map((c) => `It has something ${COLOR[c]}.`);
  const tags = map === "socks" ? [] : [...item.design.tags.replaceAll(" ", "")].map((t) => TAG[t]);
  const side = `It is in the ${item.x < WIDTH / 2 ? "left" : "right"} half of the picture.`;
  const level = `It is in the ${item.y < HEIGHT / 2 ? "upper" : "lower"} half of the picture.`;
  const name = map === "socks" ? `It is a ${item.design.name.replace(/ and .*/, "")}.` : `Its name begins with ${item.design.name[0].toUpperCase()}.`;
  return [colors[0], tags[0], side, colors[1], level, tags[1], name, colors[2]].filter(Boolean);
}

/** What the owner's device must answer. @param {Look[]} looks all looks before this one @returns {Answer} */
export function answerFor(item, by, secret, looks, settings, scene) {
  if (item === secret) return { found: true, heat: null, fact: null };
  const count = looks.filter((l) => l.by === by).length + 1;
  return {
    found: false,
    heat: settings.clues === "heat" ? heatOf(scene.items[item], scene.items[secret]) : null,
    fact: settings.clues === "hints" && count % HINT_EVERY === 0 ? factsAbout(scene.items[secret], settings.map)[count / HINT_EVERY - 1] ?? null : null
  };
}
const isAnswer = (d) => typeof d?.found === "boolean" && (d.heat === null || HEAT[d.heat] !== undefined && Number.isInteger(d.heat)) && (d.fact === null || (typeof d.fact === "string" && d.fact.length <= 120));

/** Checks one player's hiding place against every answer given about it. */
export function wasHonest(state, owner, scene) {
  const secret = state.secrets[owner];
  return isItem(secret, scene) && state.looks.every((l, i) => {
    if (l.by === owner) return true;
    const right = answerFor(l.item, l.by, secret, state.looks.slice(0, i), state.settings, scene);
    return right.found === l.found && right.heat === l.heat && right.fact === l.fact;
  });
}

/**
 * Applies one ordered message. A message that breaks the rules changes nothing.
 * @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @param {import("./layout.js").Scene} scene
 * @returns {State}
 */
export function apply(state, m, scene) {
  const { phase, turn, settings } = state;
  switch (m.type) {
    case "$lock": {
      if (phase !== "hide") return state;
      const locked = { ...state.locked, [m.from]: true };
      return { ...state, locked, phase: locked.host && locked.guest ? "rps" : "hide" };
    }
    case "$rps":
      return phase === "rps" ? { ...state, phase: "search", turn: firstTurn(m.data.winner, settings.turnTime, m.at + m.data.delay) } : state;
    case "look": {
      const item = m.data?.item;
      if (phase !== "search" || state.waiting !== null || m.from !== turn.player || m.data?.turn !== turn.number || !isItem(item, scene)) return state;
      // A place that was already searched would waste the turn.
      if (state.looks.some((l) => l.by === m.from && l.item === item)) return state;
      return { ...state, waiting: item, turn: { ...turn, deadline: null } };
    }
    case "answer": {
      const d = m.data;
      if (phase !== "search" || state.waiting === null || m.from !== other(turn.player) || d?.turn !== turn.number || !isAnswer(d)) return state;
      const looks = [...state.looks, { by: turn.player, item: state.waiting, found: d.found, heat: d.heat, fact: d.fact }];
      return d.found ? { ...state, looks, waiting: null, phase: "reveal", winner: turn.player } : { ...state, looks, waiting: null, turn: nextTurn(turn, m.at) };
    }
    case "$timeout":
      return phase === "search" && state.waiting === null && isExpired(turn, m.data.turn, m.at) ? { ...state, turn: nextTurn(turn, m.at) } : state;
    case "$resume":
      return phase === "search" ? { ...state, turn: extendTurn(turn, m.data.ms) } : state;
    case "$reveal": {
      if (phase !== "reveal" || state.secrets[m.from] !== null) return state;
      const next = { ...state, secrets: { ...state.secrets, [m.from]: isItem(m.data.secret, scene) ? m.data.secret : -1 } };
      next.honest = state.honest && m.data.valid === true && wasHonest(next, m.from, scene);
      return next.secrets.host !== null && next.secrets.guest !== null ? { ...next, phase: "over" } : next;
    }
    default: return state;
  }
}
