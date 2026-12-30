/**
 * Paint Together rules. Pure functions: no page, no network.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{
 *   phase:"pick"|"paint"|"look"|"over", settings:{level:string}, liked:string|null, painting:string|null, step:number,
 *   flip:boolean, from:number,
 *   wants:{host:""|"next"|"back",guest:""|"next"|"back"}, log:import("../../js/shared/drawing/marks.js").Log,
 *   title:string, agreed:{host:boolean,guest:boolean}
 * }} State   `step` counts from 0. `wants`: both must want the same before the step changes.
 *   `flip`: the players changed parts in a painting for two. `from`: number of lines when this step began
 */
import { newLog, draw, finishAll } from "../../js/shared/drawing/marks.js";
import { paintingOf, paintingsFor } from "./paintings/index.js";

export const TITLE_MAX = 40;
const nobody = () => ({ host: "", guest: "" }), none = () => ({ host: false, guest: false });

/** @returns {State} */
export const newState = (settings) => ({ phase: "pick", settings, liked: null, painting: null, step: 0, flip: false, from: 0, wants: nobody(), log: newLog(), title: "", agreed: none() });

/** @returns {string} without control characters and outer spaces */
export const cleanTitle = (text) => [...(typeof text === "string" ? text.slice(0, 400) : "").normalize("NFC").replace(/[\p{Cc}\p{Co}\p{Cs}\u202a-\u202e\u2066-\u2069]/gu, " ").replace(/\s+/g, " ").trim()].slice(0, TITLE_MAX).join("").trim();

/** The task of a player: [what to draw, shapes]. The players change places in every step, so both get large areas and details. In a painting for two everybody keeps one part. */
export const taskOf = (painting, step, player, flip = false) => painting.steps[step][((player === "host" ? 0 : 1) + (painting.duo ? Number(flip) : step)) % 2];
/** Parts can change only before the first line. */
export const canFlip = (state) => state.phase === "paint" && !!paintingOf(state.painting).duo && state.step === 0 && !state.log.marks.length && !Object.keys(state.log.open).length;

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const { phase } = state, d = m.data;
  switch (m.type) {
    case "like": {
      const ok = phase === "pick" && m.from === "guest" && state.liked !== d?.id && fits(state, d?.id);
      return ok ? { ...state, liked: d.id } : state;
    }
    case "pick": {
      if (phase !== "pick" || m.from !== "host" || !fits(state, d?.id)) return state;
      return { ...state, phase: "paint", painting: d.id, title: paintingOf(d.id).title };
    }
    case "flip": return canFlip(state) && d?.flip === !state.flip ? { ...state, flip: d.flip } : state;
    case "draw": {
      if (phase !== "paint") return state;
      const log = draw(state.log, m.from, d);
      return log === state.log ? state : { ...state, log };
    }
    case "want": {
      // The step in the message must be the visible one, so a late press never skips a step.
      if (phase !== "paint" || d?.step !== state.step || !["", "next", "back"].includes(d.want) || state.wants[m.from] === d.want || (d.want === "back" && state.step === 0)) return state;
      const wants = { ...state.wants, [m.from]: d.want };
      if (!d.want || wants.host !== wants.guest) return { ...state, wants };
      const step = state.step + (d.want === "next" ? 1 : -1);
      if (step < paintingOf(state.painting).steps.length) return { ...state, step, wants: nobody(), from: state.log.marks.length };
      return { ...state, wants: nobody(), phase: "look", log: finishAll(state.log) };
    }
    case "$resume":
      return phase === "paint" ? { ...state, log: finishAll(state.log) } : state;
    case "title": {
      const title = cleanTitle(d?.title);
      // A new title needs the approval of both again.
      return phase === "look" && title && title !== state.title ? { ...state, title, agreed: none() } : state;
    }
    case "agree": {
      if (phase !== "look" || d?.title !== state.title || state.agreed[m.from]) return state;
      const agreed = { ...state.agreed, [m.from]: true };
      return { ...state, agreed, phase: agreed.host && agreed.guest ? "over" : "look" };
    }
    default: return state;
  }
}
const fits = (state, id) => paintingsFor(state.settings.level).some((p) => p.id === id);
