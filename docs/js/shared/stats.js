/**
 * Player history as pure functions. Both storage versions use these.
 *
 * @typedef {{matches:number,wins:number,losses:number,draws:number,team:number}} Counts
 * @typedef {Counts & {
 *   version:number, name:string, firstVisit:number, lastVisit:number,
 *   streak:number, bestStreak:number,
 *   games:Object<string,Counts>, opponents:Object<string,Counts & {name:string}>
 * }} Profile
 * @typedef {{
 *   id:string, game:string, gameVersion:string, startedAt:number, finishedAt:number,
 *   players:[string,string], kind:"winner"|"team", winner:0|1|null
 * }} MatchRecord  winner is the position in `players`; null means a draw or a team game
 */
import { isValidName, nameKey, cleanName } from "./names.js";

export const PROFILE_VERSION = 1;
const counts = () => ({ matches: 0, wins: 0, losses: 0, draws: 0, team: 0 });

/** @returns {Profile} */
export function newProfile(name, now) {
  return {
    version: PROFILE_VERSION, name: cleanName(name), firstVisit: now, lastVisit: now,
    ...counts(), streak: 0, bestStreak: 0, games: {}, opponents: {}
  };
}

/** @returns {Profile} */
export function visit(profile, name, now) {
  return profile ? { ...profile, name: cleanName(name), lastVisit: now } : newProfile(name, now);
}

function count(old, outcome) {
  const next = { ...counts(), ...old };
  next.matches++;
  next[outcome]++;
  return next;
}
const own = (object, key) => (Object.hasOwn(object, key) ? object[key] : undefined);

/** @param {Profile} profile @param {MatchRecord} match @param {0|1} index which player this profile is */
export function applyMatch(profile, match, index) {
  const outcome = match.kind === "team" ? "team"
    : match.winner === null ? "draws"
    : match.winner === index ? "wins" : "losses";
  const rival = cleanName(match.players[1 - index]);
  const key = nameKey(rival);
  // A team game neither continues nor breaks a win streak.
  const streak = outcome === "wins" ? profile.streak + 1 : outcome === "team" ? profile.streak : 0;
  return {
    ...profile,
    ...count(profile, outcome),
    lastVisit: Math.max(profile.lastVisit, match.finishedAt),
    streak,
    bestStreak: Math.max(profile.bestStreak, streak),
    games: { ...profile.games, [match.game]: count(own(profile.games, match.game), outcome) },
    opponents: { ...profile.opponents, [key]: { ...count(own(profile.opponents, key), outcome), name: rival } }
  };
}

/** Shared record of one player against another, seen from the first player. */
export function recordAgainst(profile, rivalName) {
  return { ...counts(), ...(profile ? own(profile.opponents, nameKey(rivalName)) : null) };
}

/** @returns {match is MatchRecord} */
export function isValidMatch(m) {
  const time = (t) => Number.isSafeInteger(t) && t > 0;
  return !!m && typeof m === "object"
    && typeof m.id === "string" && /^[a-f0-9]{16,64}$/.test(m.id)
    && typeof m.game === "string" && /^[a-z][a-z0-9-]{0,39}$/.test(m.game)
    && typeof m.gameVersion === "string" && /^\d+\.\d+\.\d+$/.test(m.gameVersion)
    && time(m.startedAt) && time(m.finishedAt) && m.finishedAt >= m.startedAt
    && Array.isArray(m.players) && m.players.length === 2 && m.players.every(isValidName)
    && nameKey(m.players[0]) !== nameKey(m.players[1])
    && (m.kind === "team" ? m.winner === null : m.kind === "winner" && [0, 1, null].includes(m.winner));
}
