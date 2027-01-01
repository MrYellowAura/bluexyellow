/**
 * Last Letter rules. Pure functions: no page, no network.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{by:Player, text:string, free:boolean, joker:boolean, ok:boolean}} Word   free: it could start with any letter. joker: it used the second-last letter. ok: the other player asked about it and accepted
 * @typedef {{by:Player, why:string|null, left:number, journeyLeft:number|null}} Ask   by: who asks. left: the time that the asking player still has
 * @typedef {{phase:"start"|"rps"|"play"|"ask"|"end"|"over", settings:{mode:"against"|"together",time:number,theme:string}, number:number, player:Player|null, turn:object|null,
 *   hearts:Record<Player,number>, words:Word[], refused:string[], refusals:Record<Player,number>, joker:Record<Player,boolean>, jokerOn:boolean, free:boolean, askUntil:number,
 *   ask:Ask|null, journeyEnd:number|null, late:number, lastLate:Player|null}} State
 * `number` counts the turns. `journeyEnd`: together, the moment when the train is ready.
 */
import { isText } from "../../js/shared/text.js";
import { applyShared, starting } from "../../js/shared/text-game.js";
import { isExpired, extendTurn, other, waitingTurn, startClock } from "../../js/shared/turns.js";

export const HEARTS = 3, REFUSALS = 3, MIN = 2, MAX = 24, WHY_MAX = 80, ASK_MS = 5000, JOURNEY = 180;
/** An honest "within 5 seconds" on the other device can arrive a little later. */
const ASK_GRACE = 1500;
export const THEMES = { any: "", animals: "Animals", food: "Food", places: "Places", names: "Names" };

/** @returns {State} */
export const newState = (settings) => ({
  ...starting(settings), number: 0, player: null, hearts: { host: HEARTS, guest: HEARTS }, words: [], refused: [], refusals: { host: REFUSALS, guest: REFUSALS },
  joker: { host: true, guest: true }, jokerOn: false, free: true, askUntil: 0, ask: null, journeyEnd: null, late: 0, lastLate: null
});
/** The letter that the next word needs, or null when every word is welcome. */
export const needed = (state) => { const w = state.words.at(-1)?.text; return state.free || !w ? null : w.at(state.jokerOn ? -2 : -1); };
/** Capital letters do not matter. */
export const tidy = (text) => String(text ?? "").trim().toUpperCase();
/** What is wrong with this word? Null when it fits. Nobody checks whether it is really a word. @returns {string|null} */
export function problemWith(text, state) {
  const word = tidy(text), need = needed(state);
  if (!word) return "Write a word.";
  if (/\s/.test(word)) return "Only one word, please.";
  if (!/^[A-Z]+$/.test(word)) return "Only the English letters A to Z.";
  if (need && word[0] !== need) return `It must start with ${need}.`;
  if (word.length < MIN) return "At least 2 letters.";
  if (word.length > MAX) return `At most ${MAX} letters.`;
  if (state.words.some((w) => w.text === word)) return "This word is already in the train.";
  if (state.refused.includes(word)) return "This word was refused before.";
  return null;
}
const turnFor = (state, player, from = 0) => ({ ...state, phase: "play", player, number: state.number + 1, turn: waitingTurn(player, state.number + 1, state.settings.time, from), jokerOn: false, askUntil: 0, ask: null });
/** Together, a turn never lasts longer than the journey. */
const withJourney = (state) => (state.turn?.deadline && state.journeyEnd ? { ...state, turn: { ...state.turn, deadline: Math.min(state.turn.deadline, state.journeyEnd) } } : state);
export const together = (state) => state.settings.mode === "together";
export const winnerOf = (state) => (together(state) ? null : state.hearts.host ? "host" : "guest");
/** May this player ask about the last word now? */
export const canAsk = (state, p) => state.phase === "play" && state.player === p && state.refusals[p] > 0 && state.askUntil > 0 && !state.words.at(-1)?.ok;

/** The last word leaves the train, and its writer may write another one with new time. */
function uncouple(state) {
  const word = state.words.at(-1), s = turnFor({ ...state, words: state.words.slice(0, -1), refused: [...state.refused, word.text] }, word.by);
  return { ...s, free: word.free, jokerOn: word.joker, journeyEnd: null, journeyLeft: state.ask.journeyLeft };
}

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, (s) => ({ ...s, phase: "rps" }));
  if (shared) return shared;
  const { phase, ask } = state, d = m.data, p = m.from, mine = phase === "play" && p === state.player && d?.n === state.number;
  switch (m.type) {
    case "$rps":
      return phase === "rps" ? turnFor(state, d.winner, m.at + d.delay) : state;
    case "go": { // the page shows this turn: now its clock starts, and together also the clock of the journey
      const turn = phase === "play" ? startClock(state.turn, p, d?.n, m.at) : state.turn;
      if (turn === state.turn) return state;
      const s = { ...state, turn };
      if (together(s) && !s.journeyEnd) { s.journeyEnd = Math.max(m.at, turn.from) + (s.journeyLeft ?? JOURNEY * 1000); s.journeyLeft = null; }
      return withJourney(s);
    }
    case "word": {
      if (!mine || typeof d.text !== "string" || d.text !== tidy(d.text) || problemWith(d.text, state)) return state;
      const word = { by: p, text: d.text, free: needed(state) === null, joker: state.jokerOn, ok: false };
      return { ...turnFor({ ...state, words: [...state.words, word], free: false, lastLate: null }, other(p)), askUntil: m.at + ASK_MS + ASK_GRACE };
    }
    case "joker":
      if (!mine || !state.joker[p] || state.jokerOn || needed(state) === null) return state;
      return { ...state, jokerOn: true, joker: { ...state.joker, [p]: false } };
    case "$timeout": {
      if (phase !== "play" || !isExpired(state.turn, d.turn, m.at)) return state;
      const s = { ...state, late: state.late + 1, lastLate: state.player };
      if (together(s)) return m.at >= s.journeyEnd ? { ...s, phase: "end", turn: null, late: state.late, lastLate: null } : turnFor({ ...s, free: true }, other(s.player));
      s.hearts = { ...s.hearts, [s.player]: s.hearts[s.player] - 1 };
      return s.hearts[s.player] ? turnFor({ ...s, free: true }, other(s.player)) : { ...s, phase: "end", turn: null };
    }
    case "$resume":
      return { ...state, turn: extendTurn(state.turn, d.ms), askUntil: state.askUntil && state.askUntil + d.ms, journeyEnd: state.journeyEnd && state.journeyEnd + d.ms };
    // ---- "Is that a word?" ----
    case "ask":
      if (!mine || !canAsk(state, p) || m.at > state.askUntil) return state;
      return { ...state, phase: "ask", turn: null, askUntil: 0, journeyEnd: null, ask: { by: p, why: null, left: state.turn.deadline ? Math.max(1000, state.turn.deadline - m.at) : state.settings.time * 1000, journeyLeft: state.journeyEnd ? Math.max(0, state.journeyEnd - m.at) : state.journeyLeft ?? null } };
    case "why":
      return phase === "ask" && p !== ask.by && ask.why === null && isText(d?.text, WHY_MAX) ? { ...state, ask: { ...ask, why: d.text } } : state;
    case "back": // the writer takes the word back. This costs the other player no refusal
      return phase === "ask" && p !== ask.by ? uncouple(state) : state;
    case "answer": {
      if (phase !== "ask" || p !== ask.by || typeof d?.ok !== "boolean") return state;
      if (!d.ok) return uncouple({ ...state, refusals: { ...state.refusals, [p]: state.refusals[p] - 1 } });
      const words = state.words.map((w, i) => (i === state.words.length - 1 ? { ...w, ok: true } : w));
      return { ...state, phase: "play", ask: null, words, journeyEnd: ask.journeyLeft === null ? null : m.at + ask.journeyLeft, turn: { player: p, number: state.number, seconds: state.settings.time, deadline: m.at + ask.left } };
    }
    default: return state;
  }
}
/** Only trains with the same time and theme are compared. */
export const recordKey = ({ settings }) => `train-${settings.time}-${settings.theme}`;

/** Steps that a device does by itself. */
export function auto({ state, api, once }) {
  if (state.phase === "rps") once("rps", () => api.rps());
  if (state.phase === "end" && together(state)) once("record", () => { const best = api.device.get(recordKey(state)); if (best === null || state.words.length > best) api.device.set(recordKey(state), state.words.length); });
}
