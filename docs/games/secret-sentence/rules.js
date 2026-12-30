/**
 * Secret Sentence rules. Pure functions: no page, no network.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{letter:string, places:number[]} | {text:string, correct:boolean}} Try   a letter, or a complete solution
 * @typedef {{
 *   phase:"write"|"compare"|"lock"|"rps"|"play"|"reveal"|"over",
 *   settings:{mode:"word"|"sentence", limit:number}, shapes:{host:string|null,guest:string|null},
 *   ready:{host:boolean,guest:boolean}, locked:{host:boolean,guest:boolean}, turn:object|null, waiting:object|null,
 *   tries:{host:Try[],guest:Try[]}, winner:Player|null, secrets:{host:string|null,guest:string|null}, honest:boolean
 * }} State
 * A shape is the text with "_" for every letter. `tries.host` are the host's tries to find the guest's text.
 */
import { firstTurn, nextTurn, other, extendTurn } from "../../js/shared/turns.js";
import { ALPHABET } from "./alphabet.js";

export const WORD = { min: 3, max: 20 };
export const SENTENCE = { words: 2, letters: 5 };
const both = (x) => x.host && x.guest;
const isLetter = (c) => ALPHABET.letters.includes(c);

/** @returns {State} */
export const newState = (settings) => ({
  phase: "write", settings, shapes: { host: null, guest: null }, ready: { host: false, guest: false }, locked: { host: false, guest: false },
  turn: null, waiting: null, tries: { host: [], guest: [] }, winner: null, secrets: { host: null, guest: null }, honest: true
});

export const countLetters = (text) => [...ALPHABET.upper(text)].filter(isLetter).length;
/** The most letters a text may have. Spaces, numbers and signs do not count. */
export const maxLetters = (settings) => (settings.mode === "word" ? WORD.max : settings.limit);
/** The most characters of any kind, so that signs cannot make a text endless. */
export const maxLength = (settings) => (settings.mode === "word" ? WORD.max : settings.limit * 2 + 10);

/** What is wrong with this text? Null when it can be used. @returns {string|null} */
export function problemWith(text, settings) {
  if (typeof text !== "string") return "Write something.";
  if (text !== ALPHABET.clean(text)) return "Remove extra spaces.";
  const strange = [...ALPHABET.upper(text)].find((c) => !isLetter(c) && !ALPHABET.open.test(c));
  if (strange) return `Only the letters A to Z, numbers and simple signs can be used. Remove "${strange}".`;
  if (countLetters(text) > maxLetters(settings)) return `Use at most ${maxLetters(settings)} letters.`;
  if (text.length > maxLength(settings)) return "Use fewer numbers and signs.";
  if (settings.mode === "word") {
    if (!/^[A-Za-z]*$/.test(text)) return "Write one word, with letters only.";
    return text.length < WORD.min ? `Use at least ${WORD.min} letters.` : null;
  }
  const words = text.split(" ").filter((w) => countLetters(w)).length;
  if (words < SENTENCE.words) return `Use at least ${SENTENCE.words} words.`;
  return countLetters(text) < SENTENCE.letters ? `Use at least ${SENTENCE.letters} letters.` : null;
}

/** "I love you" becomes "_ ____ ___". */
export const shapeOf = (text) => [...ALPHABET.upper(text)].map((c) => (isLetter(c) ? "_" : c)).join("");
export function isShape(shape, settings) {
  return typeof shape === "string" && shape.length <= maxLength(settings) && [...shape].every((c) => c === "_" || ALPHABET.open.test(c))
    && problemWith(shape.replaceAll("_", "A"), settings) === null;
}
/** True when one text is more than twice as long as the other. */
export function isUneven({ host, guest }) {
  const count = (s) => s.split("_").length - 1;
  const [a, b] = [count(host), count(guest)];
  return Math.max(a, b) > 2 * Math.min(a, b);
}

/** The text as far as it is known. @param {Try[]} tries */
export function known(shape, tries) {
  const out = [...shape];
  for (const t of tries) if (t.letter) for (const i of t.places) out[i] = t.letter;
  return out.join("");
}
export const placesOf = (letter, text) => [...ALPHABET.upper(text)].flatMap((c, i) => (c === letter ? [i] : []));
/** Capital letters, spaces and signs do not matter in a solution. */
const core = (text) => ALPHABET.upper(ALPHABET.clean(text)).replace(/[^A-Z0-9]/g, "");
export const isSolution = (guess, text) => core(guess) === core(text);

/** What the owner's device must answer. @param {{letter?:string,text?:string}} attempt */
export const answerFor = (attempt, secret) => attempt.letter ? { places: placesOf(attempt.letter, secret) } : { correct: isSolution(attempt.text, secret) };

export function wasHonest(state, owner) {
  const secret = state.secrets[owner];
  if (problemWith(secret, state.settings) !== null || shapeOf(secret) !== state.shapes[owner]) return false;
  return state.tries[other(owner)].every((t) => t.letter ? placesOf(t.letter, secret).join() === t.places.join() : isSolution(t.text, secret) === t.correct);
}

/**
 * Applies one ordered message. A message that breaks the rules changes nothing.
 * @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State}
 */
export function apply(state, m) {
  const { phase, turn, settings } = state, d = m.data;
  switch (m.type) {
    case "text": // only the shape is sent, never the text
      if (phase !== "write" || state.shapes[m.from] !== null || !isShape(d?.shape, settings)) return state;
      return next({ ...state, shapes: { ...state.shapes, [m.from]: d.shape } });
    case "change": // back to writing, before anything is locked
      if (!["write", "compare"].includes(phase) || state.shapes[m.from] === null) return state;
      return { ...state, phase: "write", shapes: { ...state.shapes, [m.from]: null }, ready: { host: false, guest: false } };
    case "ready":
      if (phase !== "compare" || state.ready[m.from]) return state;
      return next({ ...state, ready: { ...state.ready, [m.from]: true } });
    case "$lock":
      if (phase !== "lock" || state.locked[m.from]) return state;
      return next({ ...state, locked: { ...state.locked, [m.from]: true } });
    case "$rps":
      return phase === "rps" ? { ...state, phase: "play", turn: firstTurn(m.data.winner, 0, m.at + m.data.delay) } : state;
    case "letter": {
      if (phase !== "play" || state.waiting || m.from !== turn.player || d?.turn !== turn.number || !isLetter(d.letter)) return state;
      if (state.tries[m.from].some((t) => t.letter === d.letter)) return state;
      return { ...state, waiting: { letter: d.letter } };
    }
    case "solve": {
      if (phase !== "play" || state.waiting || m.from !== turn.player || d?.turn !== turn.number) return state;
      if (typeof d.text !== "string" || !core(d.text) || d.text.length > maxLength(settings) + 20) return state;
      return { ...state, waiting: { text: d.text } };
    }
    case "answer": {
      if (phase !== "play" || !state.waiting || m.from !== other(turn.player) || d?.turn !== turn.number) return state;
      const by = turn.player, shape = state.shapes[m.from];
      let entry;
      if (state.waiting.letter) {
        const open = known(shape, state.tries[by]);
        const ok = Array.isArray(d.places) && d.places.length <= shape.length && d.places.every((p, i) => Number.isSafeInteger(p) && open[p] === "_" && (i === 0 || p > d.places[i - 1]));
        if (!ok) return state;
        entry = { letter: state.waiting.letter, places: [...d.places] };
      } else {
        if (typeof d.correct !== "boolean") return state;
        entry = { text: state.waiting.text, correct: d.correct };
      }
      const tries = { ...state.tries, [by]: [...state.tries[by], entry] };
      const won = entry.correct || !known(shape, tries[by]).includes("_");
      return won ? { ...state, tries, waiting: null, phase: "reveal", winner: by } : { ...state, tries, waiting: null, turn: nextTurn(turn, m.at) };
    }
    case "$resume":
      return phase === "play" ? { ...state, turn: extendTurn(turn, d.ms) } : state;
    case "$reveal": {
      if (phase !== "reveal" || state.secrets[m.from] !== null) return state;
      const after = { ...state, secrets: { ...state.secrets, [m.from]: typeof d.secret === "string" ? d.secret.slice(0, 300) : "" } };
      after.honest = state.honest && d.valid === true && wasHonest(after, m.from);
      return after.secrets.host !== null && after.secrets.guest !== null ? { ...after, phase: "over" } : after;
    }
    default: return state;
  }
}
/** Goes on when both players have done their part. */
function next(s) {
  if (s.phase === "write" && s.shapes.host !== null && s.shapes.guest !== null) return { ...s, phase: "compare" };
  if (s.phase === "compare" && both(s.ready)) return { ...s, phase: "lock" };
  if (s.phase === "lock" && both(s.locked)) return { ...s, phase: "rps" };
  return s;
}
