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

/**
 * A turn whose clock starts only when the page of every player who must act has shown it and said so ("go").
 * So the time that a message needs to travel is never taken from a player.
 * @param {number} [from] not before this moment
 * @returns {Turn}
 */
export const waitingTurn = (player, number, seconds, from = 0) => ({ player, number, seconds, deadline: null, ready: {}, from });
/** A page says that it shows this turn. Returns the same turn when that changes nothing. @returns {Turn} */
export function startClock(turn, who, number, at) {
  if (!turn?.ready || !turn.seconds || turn.number !== number || turn.deadline !== null || turn.ready[who] || (turn.player !== "both" && turn.player !== who)) return turn;
  const ready = { ...turn.ready, [who]: true };
  return { ...turn, ready, deadline: turn.player !== "both" || (ready.host && ready.guest) ? Math.max(at, turn.from) + turn.seconds * 1000 : null };
}
/** Must the page of this player still say "go"? */
export const needsGo = (turn, me) => !!turn?.ready && !!turn.seconds && turn.deadline === null && !turn.ready[me] && (turn.player === "both" || turn.player === me);
