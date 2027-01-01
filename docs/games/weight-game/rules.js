/**
 * Weight Game rules. Pure functions: no page, no network.
 *
 * In every round each device locks one secret: { pick, number }. `number` is a random number that nobody else knows.
 * Only when both are locked, both are revealed, and the real weights are made from BOTH numbers. So nobody can know or
 * choose a weight early, also not the host. A player cannot change their number later, because it is a part of the lock.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{id:string, grams:number}} Weighed
 * @typedef {{target:number, several:boolean, picks:Record<Player, Weighed[]>, totals:Record<Player, number|null>, off:Record<Player, number|null>,
 *   winner:Player|"both"|null, perfect:Record<Player, boolean>, points:Record<Player, number>}} Round
 * @typedef {{phase:"start"|"explore"|"reveal"|"show"|"end"|"over", settings:{rounds:number,time:number,rooms:string,mode:"one"|"combo"}, seed:string,
 *   levels:Record<string,number>, round:number, target:{grams:number,group:number,several:boolean}|null, turn:object|null, late:boolean, used:string[],
 *   locked:object, secrets:object, next:object, points:Record<Player,number>, history:Round[], honest:boolean}} State
 */
import { applyShared, both, nobody, nothing, starting } from "../../js/shared/text-game.js";
import { isExpired, extendTurn, PLAYERS } from "../../js/shared/turns.js";
import { randomId } from "../../js/shared/random.js";
import { sha256 } from "../../js/shared/sha256.js";
import { chooseLevels, chooseTarget, realWeight, roomsOf, tidy, thing } from "./weights.js";

export const COMBO = 3, PERFECT = 0.02;
export const label = (state) => "choice-" + state.round;
export const most = (settings) => (settings.mode === "combo" ? COMBO : 1);

/** @param {object} settings @param {string} [seed] the same on both devices; it is not secret @returns {State} */
export const newState = (settings, seed = "house") => ({
  ...starting(settings), seed, levels: chooseLevels(seed), round: 0, target: null, late: false, used: [], locked: nobody(), secrets: nothing(), next: nobody(),
  points: { host: 0, guest: 0 }, history: [], honest: true
});
function newRound(state, at) {
  const round = state.round + 1, seconds = state.settings.time;
  return { ...state, phase: "explore", round, target: chooseTarget({ ...state, round }), late: false, locked: nobody(), secrets: nothing(), next: nobody(),
    turn: { player: "both", number: round, seconds, deadline: seconds ? at + seconds * 1000 : null } };
}
/** May this player choose these things now? An empty list is allowed: then the player gets no points. */
export function isPick(state, pick) {
  return Array.isArray(pick) && pick.length <= most(state.settings) && new Set(pick).size === pick.length
    && pick.every((id) => typeof id === "string" && roomsOf(state.settings).includes(thing(id)?.room) && !state.used.includes(id));
}
export const winnerOf = ({ points }) => (points.host === points.guest ? null : points.host > points.guest ? "host" : "guest");

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, newRound);
  if (shared) return shared;
  const { phase, turn } = state, d = m.data, p = m.from;
  switch (m.type) {
    case "$lock": {
      if (phase !== "explore" || d.label !== label(state) || state.locked[p]) return state;
      const locked = { ...state.locked, [p]: true };
      return both(locked) ? { ...state, locked, phase: "reveal", turn: null } : { ...state, locked };
    }
    case "$timeout":
      // Each device now locks what its player had chosen. See auto().
      return phase === "explore" && !state.late && isExpired(turn, d.turn, m.at) ? { ...state, late: true, turn: null } : state;
    case "$resume":
      return turn ? { ...state, turn: extendTurn(turn, d.ms) } : state;
    case "$reveal": {
      if (phase !== "reveal" || d.label !== label(state) || state.secrets[p]) return state;
      const good = d.valid === true && /^[a-f0-9]{32}$/.test(d.secret?.number) && isPick(state, d.secret?.pick);
      const s = { ...state, honest: state.honest && good, secrets: { ...state.secrets, [p]: good ? { pick: [...d.secret.pick], number: d.secret.number } : { pick: [], number: "" } } };
      return s.secrets.host && s.secrets.guest ? weigh(s) : s;
    }
    case "next": {
      if (phase !== "show" || d?.round !== state.round || state.next[p]) return state;
      const next = { ...state.next, [p]: true };
      if (!both(next)) return { ...state, next };
      return state.round < state.settings.rounds ? newRound(state, m.at) : { ...state, next, phase: "end" };
    }
    default: return state;
  }
}
/** Both choices are known: now the weights are decided. */
function weigh(state) {
  const { secrets, levels, target } = state;
  const seed = sha256(JSON.stringify([state.round, secrets.host.number, secrets.guest.number]));
  const picks = {}, totals = {}, off = {}, perfect = {}, points = { host: 0, guest: 0 };
  for (const p of PLAYERS) {
    picks[p] = secrets[p].pick.map((id) => ({ id, grams: realWeight(thing(id), levels, seed) }));
    totals[p] = picks[p].length ? tidy(picks[p].reduce((sum, x) => sum + x.grams, 0)) : null;
    off[p] = totals[p] === null ? null : tidy(Math.abs(totals[p] - target.grams));
    perfect[p] = off[p] !== null && off[p] <= target.grams * PERFECT;
  }
  const winner = off.host === null && off.guest === null ? null : off.guest === null ? "host" : off.host === null ? "guest" : off.host === off.guest ? "both" : off.host < off.guest ? "host" : "guest";
  for (const p of PLAYERS) points[p] = (winner === p || winner === "both" ? 1 : 0) + (perfect[p] ? 1 : 0);
  return { ...state, phase: "show", used: [...new Set([...state.used, ...secrets.host.pick, ...secrets.guest.pick])], secrets: nothing(),
    points: { host: state.points.host + points.host, guest: state.points.guest + points.guest },
    history: [...state.history, { target: target.grams, several: target.several, picks, totals, off, winner, perfect, points }] };
}

/** The guess that was closest, compared with its target. @returns {{by:Player, round:number, part:number}|null} */
export const bestGuess = (state) => edge(state, (r, p) => -r.off[p] / r.target);
/** The guess that was the most times too heavy or too light. Nothing, when every guess was good. */
export function funniestMiss(state) {
  const miss = edge(state, (r, p) => Math.max(r.totals[p] / r.target, r.target / r.totals[p]));
  return miss && miss.score >= 1.3 ? miss : null;
}
function edge(state, score) {
  let best = null;
  state.history.forEach((r, k) => PLAYERS.forEach((p) => {
    if (r.totals[p] === null) return;
    const s = score(r, p);
    if (!best || s > best.score) best = { by: p, round: k + 1, score: s };
  }));
  return best;
}

/** What this player has chosen, kept only in this tab until it is locked. */
export function draftOf(api, state) {
  const kept = api.secret.kept;
  return kept?.round === state.round && isPick(state, kept.pick) ? kept.pick : [];
}
/** Locks the choice of this device. Called by the button, and by itself when the time is over. */
export const lockChoice = (api, state) => api.secret.lock({ pick: draftOf(api, state), number: randomId(16) }, label(state));

/** Steps that a device does by itself. */
export function auto({ state, me, api, once }) {
  if (state.phase === "explore" && state.late && !state.locked[me]) once("late" + state.round, () => lockChoice(api, state));
  if (state.phase === "reveal") api.secret.reveal(label(state));
}
