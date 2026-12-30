/**
 * Pass the Drawing rules. Pure functions: no page, no network.
 *
 * Page 0 begins with the host, page 1 with the guest. After every round the pages are swapped.
 * A mark's layer is its round (0, 1, 2 …), so it is always known who drew what, and when.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{page:0|1, x:number, y:number, kind:number, by:Player}} Stamp
 * @typedef {{
 *   phase:"start"|"draw"|"look"|"over", settings:{time:number,rounds:number,mystery:boolean}, here:{host:boolean,guest:boolean},
 *   themes:[number,number]|null, round:number, opens:number, turn:object|null, done:{host:boolean,guest:boolean},
 *   pages:[import("../../js/shared/drawing/marks.js").Log, import("../../js/shared/drawing/marks.js").Log],
 *   stamps:Stamp[], finished:{host:boolean,guest:boolean}
 * }} State   `opens` is the time when drawing begins, after the theme or the swap was shown
 */
import { isExpired, extendTurn } from "../../js/shared/turns.js";
import { newLog, draw, finishAll, PAGE } from "../../js/shared/drawing/marks.js";
import { THEMES } from "./themes.js";

export const START_MS = 4200, SWAP_MS = 2800;
export const STAMPS = 8;
const MAX_STAMPS = 60;

/** @returns {State} */
export const newState = (settings) => ({
  phase: "start", settings, here: { host: false, guest: false }, themes: null, round: 0, opens: 0, turn: null,
  done: { host: false, guest: false }, pages: [newLog(), newLog()], stamps: [], finished: { host: false, guest: false }
});
/** The page that lies in front of a player. @returns {0|1} */
export const pageOf = (player, round) => /** @type {0|1} */ (((player === "host" ? 0 : 1) + round) % 2);
/** Who drew this layer of this page? */
export const artistOf = (page, layer) => ((page + layer) % 2 === 0 ? "host" : "guest");
/** An eraser removes only marks of the same player. */
export const erases = (mark, layer) => layer <= mark.layer && (mark.layer - layer) % 2 === 0;

function open(state, round, at, wait) {
  const { time } = state.settings, opens = at + wait;
  return { ...state, phase: "draw", round, opens, done: { host: false, guest: false },
    turn: { player: "both", number: round + 1, seconds: time, deadline: time ? opens + time * 1000 : null } };
}
/** The round is over: finish lines, then swap or look. */
function close(state, at) {
  const pages = state.pages.map(finishAll);
  if (state.round + 1 < state.settings.rounds) return open({ ...state, pages }, state.round + 1, at, SWAP_MS);
  return { ...state, pages, phase: "look", turn: null };
}

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const { phase } = state, d = m.data;
  switch (m.type) {
    case "here": {
      if (phase !== "start" || state.here[m.from]) return state;
      return begin({ ...state, here: { ...state.here, [m.from]: true } }, m.at);
    }
    case "themes": {
      const ok = m.from === "host" && phase === "start" && !state.themes && Array.isArray(d) && d.length === 2 && d.every((i) => THEMES[i] !== undefined && Number.isInteger(i)) && THEMES[d[0]].group !== THEMES[d[1]].group;
      return ok ? begin({ ...state, themes: [d[0], d[1]] }, m.at) : state;
    }
    case "draw": {
      // A line that was sent just before the swap must not land on the other page.
      if (phase !== "draw" || d?.round !== state.round || m.at < state.opens - 300) return state;
      const page = pageOf(m.from, state.round), log = draw(state.pages[page], m.from, d, state.round);
      if (log === state.pages[page]) return state;
      return { ...state, pages: state.pages.map((p, i) => (i === page ? log : p)) };
    }
    case "done": {
      if (phase !== "draw" || d?.round !== state.round || typeof d.value !== "boolean" || state.done[m.from] === d.value) return state;
      const done = { ...state.done, [m.from]: d.value };
      return done.host && done.guest ? close({ ...state, done }, m.at) : { ...state, done };
    }
    case "$timeout":
      return phase === "draw" && isExpired(state.turn, d.turn, m.at) ? close(state, m.at) : state;
    case "$resume":
      // Lines from before the pause are complete. The lost time comes back.
      return phase === "draw" ? { ...state, pages: state.pages.map(finishAll), opens: state.opens + d.ms, turn: extendTurn(state.turn, d.ms) } : state;
    case "stamp": {
      const ok = phase === "look" && state.stamps.length < MAX_STAMPS && (d?.page === 0 || d?.page === 1) && Number.isInteger(d.kind) && d.kind >= 0 && d.kind < STAMPS
        && d.x >= 0 && d.x <= PAGE.width && d.y >= 0 && d.y <= PAGE.height;
      return ok ? { ...state, stamps: [...state.stamps, { page: d.page, kind: d.kind, x: Math.round(d.x), y: Math.round(d.y), by: m.from }] } : state;
    }
    case "unstamp": {
      const last = state.stamps.findLastIndex((s) => s.by === m.from && s.page === d?.page);
      return phase === "look" && last >= 0 ? { ...state, stamps: state.stamps.filter((_, i) => i !== last) } : state;
    }
    case "finish": {
      if (phase !== "look" || state.finished[m.from]) return state;
      const finished = { ...state.finished, [m.from]: true };
      return { ...state, finished, phase: finished.host && finished.guest ? "over" : "look" };
    }
    default: return state;
  }
}
const begin = (s, at) => (s.here.host && s.here.guest && s.themes ? open(s, 0, at, START_MS) : s);
