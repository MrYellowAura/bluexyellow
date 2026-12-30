/**
 * Turn order and turn timer as pure functions, so rules can be tested.
 * @typedef {{player:"host"|"guest"|"both", number:number, seconds:number, deadline:number|null}} Turn
 * "both": a shared timer for games where both play at the same time.
 */
export const PLAYERS = ["host", "guest"];
export const other = (player) => (player === "host" ? "guest" : "host");

/** @param {number} seconds 0 means unlimited @returns {Turn} */
export function firstTurn(player, seconds, at) {
  return { player, number: 1, seconds, deadline: seconds ? at + seconds * 1000 : null };
}
/** @param {Turn} turn */
export function nextTurn(turn, at) {
  return { ...turn, player: other(turn.player), number: turn.number + 1, deadline: turn.seconds ? at + turn.seconds * 1000 : null };
}
/** True when the host may end this turn because the time is over. */
export function isExpired(turn, number, at) {
  return !!turn && turn.number === number && turn.deadline !== null && at >= turn.deadline;
}
/** After a pause the player gets the lost time back. */
export function extendTurn(turn, ms) {
  return turn && turn.deadline !== null ? { ...turn, deadline: turn.deadline + ms } : turn;
}
