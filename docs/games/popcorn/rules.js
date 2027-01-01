/**
 * Popcorn rules. Pure functions: no page, no network.
 *
 * For every turn each device locks a secret random number. Only after the player has confirmed the amount, both numbers
 * are revealed, and together they decide each piece. So nobody knows early whether a piece is safe, also not the host.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{n:number, by:Player, from:number, amount:number, fell:number, over:boolean, late:boolean}} Drop   from: pieces before it. fell: pieces that really fell, the last one made it overflow when `over`
 * @typedef {{loser:Player, pieces:number, points:Record<Player,number>}} Round   points: what became safe
 * @typedef {{phase:"start"|"rps"|"land"|"turn"|"fall"|"burst"|"end"|"over", settings:{time:number}, round:number, number:number, player:Player|null, openAt:number, turn:object|null,
 *   bowl:number, now:Record<Player,number>, safe:Record<Player,number>, amount:number|null, late:boolean, must:boolean, gives:boolean, trick:Record<Player,boolean>,
 *   locked:object, numbers:object, last:Drop|null, next:object, rounds:Round[], biggest:Record<Player,number>, honest:boolean}} State
 * `number` counts the turns and names the secrets. "land": the pieces are falling on the page; the next player's page says "go" when it is ready.
 */
import { applyShared, both, nobody, nothing, starting } from "../../js/shared/text-game.js";
import { isExpired, extendTurn, other, PLAYERS } from "../../js/shared/turns.js";
import { randomId } from "../../js/shared/random.js";
import { sha256 } from "../../js/shared/sha256.js";
import { riskOf } from "./risk.js";

export const GOAL = 30, POINTS = [0, 1, 2, 4];
export const label = (state) => "drop-" + state.number;

/** @returns {State} */
export const newState = (settings) => ({
  ...starting(settings), round: 0, number: 0, player: null, openAt: 0, bowl: 0, now: { host: 0, guest: 0 }, safe: { host: 0, guest: 0 }, amount: null, late: false,
  must: false, gives: false, trick: { host: true, guest: true }, locked: nobody(), numbers: nothing(), last: null, next: nobody(), rounds: [], biggest: { host: 0, guest: 0 }, honest: true
});
const toLand = (state, player, more) => ({ ...state, phase: "land", player, number: state.number + 1, turn: null, amount: null, late: false, locked: nobody(), numbers: nothing(), gives: false, ...more });
const newRound = (state, player, openAt = 0) => toLand(state, player, { round: state.round + 1, bowl: 0, now: { host: 0, guest: 0 }, must: false, last: null, next: nobody(), openAt });

/** A number from 0 to 1 for one piece, made from both secret numbers. */
export const chanceOf = (numbers, turn, piece) => parseInt(sha256(JSON.stringify([turn, piece, numbers.host, numbers.guest])).slice(0, 12), 16) / 2 ** 48;
export const winnerOf = ({ safe }) => PLAYERS.find((p) => safe[p] >= GOAL) ?? null;

/** Both numbers are known: the pieces fall one by one. */
function drop(state) {
  const { player, amount, numbers } = state;
  let fell = 0, over = false;
  while (fell < amount && !over) { fell++; over = chanceOf(numbers, state.number, fell) < riskOf(state.bowl + fell); }
  const s = { ...state, bowl: state.bowl + fell, last: { n: state.number, by: player, from: state.bowl, amount, fell, over, late: state.late } };
  if (!over) return toLand({ ...s, now: { ...s.now, [player]: s.now[player] + POINTS[amount] }, biggest: { ...s.biggest, [player]: Math.max(s.biggest[player], s.now[player] + POINTS[amount]) } }, other(player), { must: state.gives });
  const points = { ...s.now, [player]: 0 }, safe = { host: s.safe.host + points.host, guest: s.safe.guest + points.guest };
  const done = { ...s, now: points, safe, turn: null, next: nobody(), rounds: [...s.rounds, { loser: player, pieces: s.bowl, points }],
    // "You have some" had no effect, so the player keeps it.
    trick: state.gives ? { ...s.trick, [player]: true } : s.trick, gives: false, must: false };
  return { ...done, phase: winnerOf(done) ? "end" : "burst" };
}
const confirm = (state, amount, late) => ({ ...state, phase: "fall", turn: null, amount, late });

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, (s) => ({ ...s, phase: "rps" }));
  if (shared) return shared;
  const { phase } = state, d = m.data, p = m.from;
  switch (m.type) {
    case "$rps":
      return phase === "rps" ? newRound(state, d.winner, m.at + d.delay) : state;
    case "$lock":
      if (!["land", "turn", "fall"].includes(phase) || d.label !== label(state) || state.locked[p]) return state;
      return { ...state, locked: { ...state.locked, [p]: true } };
    case "go": { // the next player's page has shown everything, so the clock may start
      if (phase !== "land" || p !== state.player || d?.n !== state.number) return state;
      const seconds = state.settings.time;
      return { ...state, phase: "turn", turn: { player: p, number: state.number, seconds, deadline: seconds ? Math.max(m.at, state.openAt) + seconds * 1000 : null } };
    }
    case "add":
      if (phase !== "turn" || p !== state.player || d?.n !== state.number || !(d.k === 1 || d.k === 2 || d.k === 3) || (state.must && d.k !== 2)) return state;
      return confirm(state, d.k, false);
    case "some": // the next turn of the other player will be exactly 2
      if (phase !== "turn" || p !== state.player || d?.n !== state.number || !state.trick[p]) return state;
      return { ...state, gives: true, trick: { ...state.trick, [p]: false } };
    case "$timeout":
      return phase === "turn" && isExpired(state.turn, d.turn, m.at) ? confirm(state, state.must ? 2 : 1, true) : state;
    case "$resume":
      return state.turn ? { ...state, turn: extendTurn(state.turn, d.ms) } : state;
    case "$reveal": {
      if (!canReveal(state) || d.label !== label(state) || state.numbers[p] !== null) return state;
      const ok = d.valid === true && /^[a-f0-9]{32}$/.test(d.secret);
      const s = { ...state, honest: state.honest && ok, numbers: { ...state.numbers, [p]: ok ? d.secret : "" } };
      return s.numbers.host !== null && s.numbers.guest !== null ? drop(s) : s;
    }
    case "next": {
      if (phase !== "burst" || d?.round !== state.round || state.next[p]) return state;
      const next = { ...state.next, [p]: true };
      return both(next) ? newRound(state, state.rounds.at(-1).loser) : { ...state, next };
    }
    default: return state;
  }
}
/** The amount is confirmed and both numbers are locked. */
export const canReveal = (state) => state.phase === "fall" && both(state.locked);

/** Steps that a device does by itself. */
export function auto({ state, me, api, once }) {
  if (state.phase === "rps") once("rps", () => api.rps());
  if (["land", "turn", "fall"].includes(state.phase) && !state.locked[me]) once(label(state), () => api.secret.lock(api.secret.of(label(state)) ?? randomId(16), label(state)));
  if (canReveal(state)) api.secret.reveal(label(state));
}
