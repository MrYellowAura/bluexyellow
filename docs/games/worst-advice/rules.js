/**
 * Worst Advice rules. Pure functions: no page, no network.
 *
 * A round has steps, and in each step both players lock one secret at the same time:
 *   Same Problem    advice -> laughs
 *   Make It Worse   advice (each for another reader) -> after (what happened with the other's advice) -> laughs
 *   Dear Us         problem -> advice (for the other's problem) -> laughs
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {"problem"|"advice"|"after"|"laughs"} Step
 * @typedef {{ids:number[], problem:object|null, advice:object|null, after:object|null, laughs:object|null}} Page
 *   One round. Each part is {host, guest}, written by that player; an empty text means that nothing was written.
 *   laughs.host is what the host GAVE, 0 when there was nothing to read. ids: the readers' problems for host and guest.
 * @typedef {{phase:"start"|"deal"|"step"|"show"|"end"|"over", settings:{mode:"same"|"worse"|"dear",rounds:number,time:number}, step:Step|null, count:number, turn:object|null, late:boolean,
 *   locked:object, got:object, next:object, pages:Page[], honest:boolean}} State
 * `count` numbers the steps and names the secrets.
 */
import { isText, cleanText } from "../../js/shared/text.js";
import { applyShared, both, nobody, nothing, starting } from "../../js/shared/text-game.js";
import { isExpired, extendTurn, other, waitingTurn, startClock, PLAYERS } from "../../js/shared/turns.js";
import { randomInt } from "../../js/shared/random.js";
import { PROBLEMS } from "./problems.js";

export const MAX = { problem: 120, advice: 160, after: 160 };
export const STEPS = { same: ["advice", "laughs"], worse: ["advice", "after", "laughs"], dear: ["problem", "advice", "laughs"] };
export const label = (state) => `${state.step}-${state.count}`;

/** @returns {State} */
export const newState = (settings) => ({ ...starting(settings), step: null, count: 0, late: false, locked: nobody(), got: nothing(), next: nobody(), pages: [], honest: true });
export const page = (state) => state.pages.at(-1);
/** The problem that this player answers in this round. @returns {string} */
export function problemFor(state, p, at = page(state)) {
  if (state.settings.mode === "dear") return at.problem?.[other(p)] || PROBLEMS[at.ids[p === "host" ? 1 : 0]];
  return PROBLEMS[at.ids[state.settings.mode === "worse" && p === "guest" ? 1 : 0]];
}
/** Is there something from the other player to laugh about? */
export const hasText = (at, p) => !!(at.advice?.[p] || at.after?.[p]);

function toStep(state, step) {
  const count = state.count + 1, seconds = step === "laughs" ? 0 : state.settings.time;
  return { ...state, phase: "step", step, count, late: false, locked: nobody(), got: nothing(), turn: waitingTurn("both", count, seconds) };
}
const isGood = (state, p, value) => (state.step === "laughs" ? (hasText(page(state), other(p)) ? [1, 2, 3].includes(value) : value === 0) : value === "" || isText(value, MAX[state.step]));

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, (s) => ({ ...s, phase: "deal" }));
  if (shared) return shared;
  const { phase } = state, d = m.data, p = m.from;
  switch (m.type) {
    case "deal": { // the host's device takes two readers who did not write before
      const used = state.pages.flatMap((x) => x.ids);
      if (phase !== "deal" || p !== "host" || !Array.isArray(d?.ids) || d.ids.length !== 2 || d.ids[0] === d.ids[1] || !d.ids.every((i) => Number.isInteger(i) && PROBLEMS[i] && !used.includes(i))) return state;
      return toStep({ ...state, next: nobody(), pages: [...state.pages, { ids: [...d.ids], problem: null, advice: null, after: null, laughs: null }] }, STEPS[state.settings.mode][0]);
    }
    case "go":
      return phase === "step" ? { ...state, turn: startClock(state.turn, p, d?.n, m.at) } : state;
    case "$lock":
      if (phase !== "step" || d.label !== label(state) || state.locked[p]) return state;
      return { ...state, locked: { ...state.locked, [p]: true }, turn: state.locked[other(p)] ? null : state.turn };
    case "$timeout": // each device now locks what its player has written. See auto()
      return phase === "step" && !state.late && isExpired(state.turn, d.turn, m.at) ? { ...state, late: true, turn: null } : state;
    case "$resume":
      return state.turn ? { ...state, turn: extendTurn(state.turn, d.ms) } : state;
    case "$reveal": {
      if (phase !== "step" || d.label !== label(state) || !both(state.locked) || state.got[p] !== null) return state;
      const ok = d.valid === true && isGood(state, p, d.secret), nothingIn = state.step === "laughs" ? 0 : "";
      const s = { ...state, honest: state.honest && ok, got: { ...state.got, [p]: ok ? d.secret : nothingIn } };
      if (s.got.host === null || s.got.guest === null) return s;
      const steps = STEPS[s.settings.mode], done = { ...s, pages: s.pages.map((x, i) => (i === s.pages.length - 1 ? { ...x, [s.step]: s.got } : x)) }, after = steps[steps.indexOf(s.step) + 1];
      return after ? toStep(done, after) : { ...done, phase: "show", step: null, turn: null };
    }
    case "next": {
      if (phase !== "show" || d?.round !== state.pages.length || state.next[p]) return state;
      const next = { ...state.next, [p]: true };
      return both(next) ? { ...state, next, phase: state.pages.length < state.settings.rounds ? "deal" : "end" } : { ...state, next };
    }
    default: return state;
  }
}
/** All laughs together, and how many each player got. */
export function laughsOf(state) {
  const got = { host: 0, guest: 0 };
  for (const x of state.pages) for (const p of PLAYERS) got[p] += x.laughs?.[other(p)] ?? 0;
  return { ...got, all: got.host + got.guest };
}
/** Every advice with its laughs, the funniest first. Equal ones keep their order. @returns {{by:Player, round:number, problem:string, text:string, after:string, laughs:number}[]} */
export function ranking(state) {
  return state.pages.flatMap((x, k) => PLAYERS.map((by) => ({ by, round: k + 1, problem: problemFor(state, by, x), text: x.advice?.[by] ?? "", after: x.after?.[other(by)] ?? "", laughs: x.laughs?.[other(by)] ?? 0 })))
    .filter((a) => a.text).sort((a, b) => b.laughs - a.laughs);
}
/** What stands in the field of this device, made ready to send. */
export const draftOf = (api, state) => cleanText(api.secret.kept?.drafts?.[label(state)] ?? "").slice(0, MAX[state.step]).trim();

/** Steps that a device does by itself. */
export function auto({ state, me, api, once }) {
  if (state.phase === "deal" && api.isHost) once("deal" + state.pages.length, () => {
    const used = new Set(api.device.get("used") ?? []), now = state.pages.flatMap((x) => x.ids), ids = [];
    while (ids.length < 2) {
      const left = PROBLEMS.map((_, i) => i).filter((i) => !now.includes(i) && !ids.includes(i)), fresh = left.filter((i) => !used.has(i)), list = fresh.length ? fresh : left;
      // All were seen on this device: begin again, without those of this match.
      if (!fresh.length) { used.clear(); for (const i of [...now, ...ids]) used.add(i); }
      ids.push(list[randomInt(list.length)]);
    }
    // In Same Problem nobody sees the second one, so it is still new.
    api.device.set("used", [...used, ...(state.settings.mode === "same" ? ids.slice(0, 1) : ids)]);
    api.send("deal", { ids });
  });
  if (state.phase !== "step") return;
  if (!state.locked[me]) {
    if (state.step === "laughs" && !hasText(page(state), other(me))) once(label(state), () => api.secret.lock(0, label(state)));
    if (state.late) once("late" + state.count, () => api.secret.lock(draftOf(api, state), label(state)));
  }
  if (both(state.locked)) api.secret.reveal(label(state));
}
