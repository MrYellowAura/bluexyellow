/**
 * Fair Rock Paper Scissors as pure functions.
 * Each round: 3-2-1, 5 seconds to choose, both lock, then both show.
 */
import { lockHash, isHash, isSalt } from "./secrets.js";
import { PLAYERS, other } from "./turns.js";

export const CHOICES = ["rock", "paper", "scissors"];
export const COUNTDOWN_MS = 3000;
export const CHOOSE_MS = 5000;
export const SHOW_MS = 2600;

/** @returns {"host"|"guest"|null} null is a draw */
export function rpsWinner(host, guest) {
  if (host === guest) return null;
  return (CHOICES.indexOf(host) - CHOICES.indexOf(guest) + 3) % 3 === 1 ? "host" : "guest";
}

/** @param {number} at shared time  @param {"host"|"guest"|null} preset this player starts without a round */
export function startRps(at, preset = null) {
  return { round: 1, startAt: at, locks: {}, shows: {}, history: [], winner: preset, preset: !!preset, broken: false };
}
export const chooseFrom = (rps) => rps.startAt + COUNTDOWN_MS;
export const chooseUntil = (rps) => rps.startAt + COUNTDOWN_MS + CHOOSE_MS;

export function lockRps(rps, from, data) {
  if (rps.winner || data?.round !== rps.round || rps.locks[from] || !isHash(data.hash)) return rps;
  return { ...rps, locks: { ...rps.locks, [from]: data.hash } };
}

export function showRps(rps, from, data, at, matchId) {
  if (rps.winner || data?.round !== rps.round || rps.shows[from]) return rps;
  if (!PLAYERS.every((p) => rps.locks[p])) return rps;
  const honest = CHOICES.includes(data.choice) && isSalt(data.salt)
    && lockHash(matchId, from, "rps" + rps.round, data.choice, data.salt) === rps.locks[from];
  // A changed choice loses the round, and the match cannot be verified.
  if (!honest) return { ...rps, winner: other(from), broken: true };
  const shows = { ...rps.shows, [from]: data.choice };
  if (!PLAYERS.every((p) => shows[p])) return { ...rps, shows };
  const winner = rpsWinner(shows.host, shows.guest);
  const history = [...rps.history, { ...shows, winner }].slice(-20);
  if (winner) return { ...rps, shows, history, winner };
  return { ...rps, round: rps.round + 1, startAt: at + SHOW_MS, locks: {}, shows: {}, history };
}

/** After a pause the countdown runs again, unless both have already chosen. */
export function resumeRps(rps, at) {
  return rps.winner || PLAYERS.every((p) => rps.locks[p]) ? rps : { ...rps, startAt: at };
}
