/**
 * Poisoned Cupcake rules. Pure functions: no page, no network.
 *
 * A cupcake is a number from 0 to count - 1. Nobody's device knows the other poison: after every bite both devices
 * answer "was this mine?", and at the end of the round both poisons are revealed and every answer is checked.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{by:Player, round:number, kind:"say"|"text"|"point", k?:number, text?:string, i?:number}} Whisper
 * @typedef {{
 *   phase:"start"|"poison"|"rps"|"eat"|"reveal"|"round"|"end"|"over", settings:{count:number,rounds:number,time:number,tricks:boolean},
 *   round:number, starter:Player|null, turns:number, turn:object|null, table:number[], left:number[], locked:object, consider:number|null,
 *   bite:{i:number,by:Player}|null, answers:object, slow:boolean, tastes:object[], sniffs:object[], sniff:object|null, dare:number[]|null, tricks:object,
 *   whispered:number, faced:number, whispers:Whisper[], loser:Player|null, poisons:object, points:object, history:object[], next:object, best:object, honest:boolean
 * }} State   `table` is the order on the table, `left` are the cupcakes that nobody ate
 */
import { isText } from "../../js/shared/text.js";
import { applyShared, both, nobody, nothing, starting } from "../../js/shared/text-game.js";
import { other, isExpired, extendTurn, PLAYERS } from "../../js/shared/turns.js";
import { randomInt } from "../../js/shared/random.js";

export const WHISPERS = ["Not that one…", "Go on, it's delicious.", "I would never hurt you.", "The pink one misses you.", "Trust me. Have I ever lied?", "I'd eat that one myself.", "You look hungry…", "Careful, darling.", "Interesting choice."];
export const FACES = ["😇", "😏", "😬", "🥺", "😈", "😴"];
export const TEXT_MAX = 80, SNIFF = 4, DARE = 3, TRICKS_FROM = 6;
export const label = (state) => "poison-" + state.round;
const freshTricks = () => ({ sniff: false, swap: false, dare: false });

/** @returns {State} */
export const newState = (settings) => ({
  ...starting(settings), round: 0, starter: null, turns: 0, table: [], left: [], locked: nobody(), consider: null, bite: null, answers: nothing(), slow: false,
  tastes: [], sniffs: [], sniff: null, dare: null, tricks: { host: freshTricks(), guest: freshTricks() }, whispered: 0, faced: 0, face: null, whispers: [],
  loser: null, poisons: nothing(), points: { host: 0, guest: 0 }, history: [], next: nobody(), best: nothing(), honest: true
});
const newRound = (state) => {
  const all = Array.from({ length: state.settings.count }, (_, i) => i);
  return { ...state, phase: "poison", round: state.round + 1, table: all, left: all, locked: nobody(), consider: null, bite: null, answers: nothing(), slow: false,
    tastes: [], sniffs: [], sniff: null, dare: null, turn: null, loser: null, poisons: nothing(), next: nobody(), face: null };
};
const takeTurn = (state, player, at) => {
  const seconds = state.settings.time;
  return { ...state, phase: "eat", turns: state.turns + 1, turn: { player, number: state.turns + 1, seconds, deadline: seconds ? at + seconds * 1000 : null },
    consider: null, bite: null, answers: nothing(), slow: false, dare: null, sniff: null, face: null };
};
const frozen = (turn) => ({ ...turn, deadline: null });
const isGroup = (state, group, size) => Array.isArray(group) && group.length === size && new Set(group).size === size && group.every((i) => state.left.includes(i));
/** May this player use this trick now? Sniff and Swap belong to the player who eats, Dare to the other. */
export const canTrick = (state, player, trick) => state.settings.tricks && state.phase === "eat" && !state.bite && !state.slow && !state.sniff?.waiting && !state.tricks[player][trick]
  && state.left.length >= TRICKS_FROM && !(trick === "dare" && state.dare) && (trick === "dare") === (player !== state.turn.player);
const useTrick = (state, player, trick) => ({ ...state.tricks, [player]: { ...state.tricks[player], [trick]: true } });
/** What may be eaten now? */
export const choices = (state) => state.dare ?? state.left;
export const winnerOf = ({ points }) => (points.host === points.guest ? null : points.host > points.guest ? "host" : "guest");

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, newRound);
  if (shared) return shared;
  const { phase, turn } = state, d = m.data, p = m.from, eating = phase === "eat" && !state.bite;
  switch (m.type) {
    case "$lock": {
      if (phase !== "poison" || d.label !== label(state) || state.locked[p]) return state;
      const s = { ...state, locked: { ...state.locked, [p]: true } };
      if (!both(s.locked)) return s;
      return s.starter ? takeTurn({ ...s, starter: other(s.starter) }, other(s.starter), m.at) : { ...s, phase: "rps" };
    }
    case "$rps":
      return phase === "rps" ? takeTurn({ ...state, starter: d.winner }, d.winner, m.at + d.delay) : state;
    case "consider":
      return eating && p === turn.player && d?.turn === turn.number && (d.i === null || choices(state).includes(d.i)) && state.consider !== d.i ? { ...state, consider: d.i } : state;
    case "bite":
      if (!eating || state.sniff?.waiting || p !== turn.player || d?.turn !== turn.number || !choices(state).includes(d.i)) return state;
      return { ...state, bite: { i: d.i, by: p }, consider: d.i, answers: nothing(), turn: frozen(turn) };
    case "taste": {
      if (phase !== "eat" || !state.bite || d?.i !== state.bite.i || typeof d.mine !== "boolean" || state.answers[p] !== null) return state;
      const answers = { ...state.answers, [p]: d.mine };
      return answers.host === null || answers.guest === null ? { ...state, answers } : swallow({ ...state, answers }, m.at);
    }
    case "$timeout":
      return eating && isExpired(turn, d.turn, m.at) ? { ...state, slow: true, turn: frozen(turn) } : state;
    case "$resume":
      return turn ? { ...state, turn: extendTurn(turn, d.ms) } : state;
    case "$reveal": {
      if (phase !== "reveal" || d.label !== label(state) || state.poisons[p] !== null) return state;
      const good = d.valid === true && Number.isInteger(d.secret) && d.secret >= 0 && d.secret < state.settings.count;
      const s = { ...state, honest: state.honest && good, poisons: { ...state.poisons, [p]: good ? d.secret : -1 } };
      return s.poisons.host === null || s.poisons.guest === null ? s : close(s);
    }
    case "whisper": {
      if (!eating || state.slow || p === turn.player || d?.turn !== turn.number || state.whispered === turn.number) return state;
      const entry = d.kind === "say" && WHISPERS[d.k] !== undefined && Number.isInteger(d.k) ? { k: d.k } : d.kind === "text" && isText(d.text, TEXT_MAX) ? { text: d.text } : d.kind === "point" && state.left.includes(d.i) ? { i: d.i } : null;
      return entry ? { ...state, whispered: turn.number, whispers: [...state.whispers, { by: p, round: state.round, kind: d.kind, ...entry }] } : state;
    }
    case "face":
      if (!eating || p === turn.player || d?.turn !== turn.number || state.faced === turn.number || !Number.isInteger(d.k) || !FACES[d.k]) return state;
      return { ...state, faced: turn.number, face: d.k };
    case "sniff":
      if (!canTrick(state, p, "sniff") || !isGroup(state, d?.group, SNIFF)) return state;
      return { ...state, tricks: useTrick(state, p, "sniff"), sniff: { group: [...d.group], by: p, waiting: true, yes: null } };
    case "sniffed": {
      if (!eating || !state.sniff?.waiting || p === state.sniff.by || typeof d?.yes !== "boolean") return state;
      const sniff = { ...state.sniff, waiting: false, yes: d.yes };
      return { ...state, sniff, sniffs: [...state.sniffs, sniff] };
    }
    case "swap": {
      if (!canTrick(state, p, "swap") || !isGroup(state, [d?.a, d?.b], 2)) return state;
      return { ...state, tricks: useTrick(state, p, "swap"), table: state.table.map((i) => (i === d.a ? d.b : i === d.b ? d.a : i)) };
    }
    case "dare":
      if (!canTrick(state, p, "dare") || !isGroup(state, d?.group, DARE)) return state;
      return { ...state, tricks: useTrick(state, p, "dare"), dare: [...d.group], consider: null };
    case "next": {
      if (phase !== "round" || state.next[p]) return state;
      const next = { ...state.next, [p]: true };
      if (!both(next)) return { ...state, next };
      return state.round < state.settings.rounds ? newRound(state) : { ...state, next, phase: "end", turn: null };
    }
    case "best": // the funniest lie of the other player
      return phase === "end" && state.whispers[d?.n]?.by === other(p) && state.best[p] !== d.n ? { ...state, best: { ...state.best, [p]: d.n } } : state;
    default: return state;
  }
}
/** Both devices said whether the eaten cupcake was theirs. */
function swallow(state, at) {
  const { i, by } = state.bite, s = { ...state, tastes: [...state.tastes, { i, by, ...state.answers }] };
  if (state.answers.host || state.answers.guest) return { ...s, phase: "reveal", loser: by, turn: null };
  const left = s.left.filter((x) => x !== i);
  // Everybody avoided the last one: both chose the same cupcake.
  if (left.length === 1) return { ...s, left, phase: "reveal", loser: null, turn: null };
  return takeTurn({ ...s, left }, other(by), at);
}
/** Both poisons are known. Were all answers true? */
function close(state) {
  const { poisons } = state;
  const honest = state.honest && state.tastes.every((t) => PLAYERS.every((p) => t[p] === (poisons[p] === t.i)))
    && state.sniffs.every((n) => n.yes === n.group.includes(poisons[other(n.by)]))
    && (state.loser !== null || (poisons.host === poisons.guest && poisons.host === state.left[0]));
  const points = state.loser ? { ...state.points, [other(state.loser)]: state.points[other(state.loser)] + 1 } : state.points;
  return { ...state, honest, points, phase: "round", history: [...state.history, { poisons, eaten: state.tastes.map(({ i, by }) => ({ i, by })), loser: state.loser, left: state.left.length }] };
}
/** The safe bite with the fewest cupcakes left. @returns {{by:Player, i:number, of:number, round:number}|null} */
export function closestEscape(state) {
  let best = null;
  state.history.forEach((h, r) => h.eaten.forEach((e, n) => {
    const safe = !(n === h.eaten.length - 1 && h.loser), of = state.settings.count - n;
    if (safe && (!best || of < best.of)) best = { by: e.by, i: e.i, of, round: r + 1 };
  }));
  return best;
}

/** Steps that a device does by itself: it answers for its own poison. */
export function auto({ state, me, api, once }) {
  const mine = state.round ? api.secret.of(label(state)) : null, key = state.round + "-" + state.turns;
  if (state.phase === "rps") api.rps();
  if (state.phase === "eat" && state.bite && state.answers[me] === null) once("taste" + key, () => api.send("taste", { i: state.bite.i, mine: mine === state.bite.i }));
  if (state.phase === "eat" && state.sniff?.waiting && state.sniff.by !== me) once("sniffed" + key, () => api.send("sniffed", { yes: state.sniff.group.includes(mine) }));
  // Too slow: the bakery chooses. It never chooses your own poison for you.
  if (state.phase === "eat" && state.slow && !state.bite && state.turn.player === me) once("slow" + key, () => {
    const open = choices(state).filter((i) => i !== mine);
    api.send("bite", { i: open[randomInt(open.length)], turn: state.turn.number });
  });
  if (state.phase === "reveal") api.secret.reveal(label(state));
}
