/**
 * Same Brain rules. Pure functions: no page, no network.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{words:{host:string,guest:string}, almost:{host:string|null,guest:string|null}, joined:boolean}} Round   an empty word means that the time was over
 * @typedef {{
 *   phase:"start"|"deal"|"write"|"show"|"end"|"over", settings:{start:string,mood:string,language:string,time:number}, here:object, finished:object,
 *   round:number, locks:number, seed:string|null, hint:string|null, hints:string[], turn:object|null, extended:boolean, locked:object, empty:object, words:object,
 *   rounds:Round[], turns:number, verdict:"same"|"close"|"different"|null, same:object, next:object, fresh:object, warmth:number, felt:object, honest:boolean
 * }} State
 * `locks` numbers the secrets, also after a fresh start. `seed` is the surprise word. `same`: does this player say that both words mean the same?
 */
import { compare, isText, normalize, hasLetters } from "../../js/shared/text.js";
import { applyShared, both, nobody, nothing, starting } from "../../js/shared/text-game.js";
import { isExpired, extendTurn } from "../../js/shared/turns.js";
import { wordsFor } from "./words.js";

export const MAX = 30, HELP_AFTER = 10;
export const label = (state) => "word-" + state.locks;

/** @returns {State} */
export const newState = (settings) => ({
  ...starting(settings), round: 0, locks: 0, turns: 0, hints: [], seed: null, hint: null, extended: false, locked: nobody(), empty: nobody(), words: nothing(),
  rounds: [], verdict: null, same: nothing(), next: nobody(), fresh: nobody(), warmth: 0, felt: nothing(), honest: true
});

/** Every word that was already used, also the surprise and hint words. */
export const usedWords = (state) => [state.seed, ...state.hints, ...state.rounds.flatMap((r) => [r.words.host, r.words.guest])].filter(Boolean).map(normalize);

/** What is wrong with this word? Null when it can be used. @returns {string|null} */
export function problemWith(word, state) {
  if (!isText(word, MAX) || !hasLetters(word)) return "Write a word first.";
  if (word.split(" ").length > 3) return "Use one, two or three words.";
  if (usedWords(state).includes(normalize(word))) return "You two already used that one. A new word brings you closer!";
  return null;
}
/** The two words that must be connected now. A player whose time was over keeps the word from before. @returns {{host:string|null, guest:string|null}} */
export function clueOf(state) {
  const last = (p) => state.rounds.findLast((r) => r.words[p])?.words[p] ?? null;
  return { host: last("host"), guest: last("guest") };
}
export const titleFor = (rounds) => (rounds <= 3 ? "One brain, two bodies" : rounds <= 7 ? "Telepathy loading" : "Took the scenic route");

const timer = (state, at) => ({ player: "both", number: state.turns + 1, seconds: state.settings.time, deadline: state.settings.time ? at + state.settings.time * 1000 : null });
const write = (state, at) => ({ ...state, phase: "write", round: state.round + 1, locks: state.locks + 1, turn: timer(state, at), turns: state.turns + 1, extended: false,
  locked: nobody(), empty: nobody(), words: nothing(), verdict: null, same: nothing(), next: nobody(), fresh: nobody(), felt: nothing() });

/** Both words are here: show them together. */
function show(state) {
  const { host, guest } = state.words;
  if (host === null || guest === null) return state;
  const verdict = compare(host, guest), joined = verdict === "same";
  return { ...state, phase: joined ? "end" : "show", turn: null, verdict, rounds: [...state.rounds, { words: { host, guest }, almost: nothing(), joined }] };
}
const lastRound = (state, change) => ({ ...state, rounds: state.rounds.map((r, i) => (i === state.rounds.length - 1 ? { ...r, ...change(r) } : r)) });

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, (s, at) => (s.settings.start === "surprise" ? { ...s, phase: "deal" } : write(s, at)));
  if (shared) return shared;
  const { phase } = state, d = m.data, p = m.from;
  switch (m.type) {
    case "deal": // the host's device chose the surprise word
      if (phase !== "deal" || p !== "host" || !wordsFor(state.settings.mood, state.settings.language).includes(d?.word)) return state;
      return write({ ...state, seed: d.word }, m.at);
    case "$lock":
      if (phase !== "write" || d.label !== label(state) || state.locked[p] || state.empty[p]) return state;
      return { ...state, locked: { ...state.locked, [p]: true }, turn: canReveal({ ...state, locked: { ...state.locked, [p]: true } }) ? null : state.turn };
    case "$timeout": {
      if (phase !== "write" || !isExpired(state.turn, d.turn, m.at)) return state;
      if (!state.extended) return { ...state, extended: true, turn: timer(state, m.at), turns: state.turns + 1 };
      const empty = { host: !state.locked.host, guest: !state.locked.guest };
      return show({ ...state, empty, turn: null, words: { host: empty.host ? "" : state.words.host, guest: empty.guest ? "" : state.words.guest } });
    }
    case "$resume":
      return state.turn ? { ...state, turn: extendTurn(state.turn, d.ms) } : state;
    case "$reveal": {
      if (phase !== "write" || d.label !== label(state) || !canReveal(state) || state.words[p] !== null) return state;
      // A changed or repeated word cannot count. The round goes on without it.
      const ok = d.valid === true && problemWith(d.secret, state) === null;
      return show({ ...state, honest: state.honest && d.valid === true, words: { ...state.words, [p]: ok ? d.secret : "" } });
    }
    case "same": {
      if (phase !== "show" || typeof d?.yes !== "boolean" || state.same[p] === d.yes || !both(state.rounds.at(-1).words)) return state;
      const same = { ...state.same, [p]: d.yes };
      if (same.host && same.guest) return { ...lastRound(state, () => ({ joined: true })), same, phase: "end" };
      return { ...state, same };
    }
    case "almost":
      if (phase !== "show" || state.rounds.at(-1).almost[p] !== null || !isText(d?.text, MAX)) return state;
      return lastRound(state, (r) => ({ almost: { ...r.almost, [p]: d.text } }));
    case "feel": {
      if (phase !== "show" || (d?.k !== 1 && d?.k !== -1) || state.felt[p] === d.k) return state;
      return { ...state, felt: { ...state.felt, [p]: d.k }, warmth: Math.max(-3, Math.min(6, state.warmth + d.k - (state.felt[p] ?? 0))) };
    }
    case "next": {
      if (phase !== "show" || state.next[p]) return state;
      const next = { ...state.next, [p]: true };
      return both(next) ? write({ ...state, hint: null }, m.at) : { ...state, next };
    }
    case "hint": { // a third word that may help, after many rounds
      if (!canHelp(state) || state.hint || !wordsFor(state.settings.mood, state.settings.language).includes(d?.word) || usedWords(state).includes(normalize(d.word))) return state;
      return { ...state, hint: d.word, hints: [...state.hints, d.word] };
    }
    case "fresh": {
      if (!canHelp(state) || typeof d?.yes !== "boolean" || state.fresh[p] === d.yes) return state;
      const fresh = { ...state.fresh, [p]: d.yes };
      if (!both(fresh)) return { ...state, fresh };
      const again = { ...newState(state.settings), phase: "deal", here: state.here, locks: state.locks, turns: state.turns };
      return state.settings.start === "surprise" ? again : write(again, m.at);
    }
    default: return state;
  }
}
/** Both words are safely locked, or the time of the other player was over. */
export const canReveal = (state) => ["host", "guest"].every((p) => state.locked[p] || state.empty[p]);
export const canHelp = (state) => state.phase === "write" && state.rounds.length >= HELP_AFTER && !state.locked.host && !state.locked.guest;

/** Steps that a device does by itself. */
export function auto({ state, me, api, once }) {
  if (state.phase === "deal" && api.isHost) once("deal" + state.locks, () => {
    const list = wordsFor(state.settings.mood, state.settings.language);
    api.send("deal", { word: list[Math.floor(Math.random() * list.length)] });
  });
  if (state.phase === "write" && state.locked[me] && canReveal(state)) api.secret.reveal(label(state));
}
