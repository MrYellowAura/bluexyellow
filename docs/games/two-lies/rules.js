/**
 * Two Lies, One Us rules. Pure functions: no page, no network.
 *
 * Each player locks { texts, order, truth } on their own device. When both locked, only the texts are sent; the number of the
 * true one stays on the writer's device until both have guessed. Guesses with hearts are locked in the same way.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{
 *   phase:"start"|"write"|"ask"|"guess"|"story"|"end"|"over", settings:{rounds:number,mode:"me"|"you"|"us"}, round:number,
 *   locked:object, texts:{host:string[]|null,guest:string[]|null}, asked:object, answered:object, guessed:object, guesses:object, truths:object,
 *   talk:{by:Player,about:Player,text:string}[], next:object, points:object, score:object, history:object[], surprise:object, honest:boolean
 * }} State   everything with { host, guest } belongs to that player: texts.host were written by the host, guesses.host was made by the host
 */
import { isText, normalize } from "../../js/shared/text.js";
import { applyShared, both, nobody, nothing, starting } from "../../js/shared/text-game.js";
import { other, PLAYERS } from "../../js/shared/turns.js";

export const MIN = 5, MAX = 140, STORY_MAX = 600, REPLY_MAX = 200, TALK_MAX = 60;
export const pageLabel = (state) => "papers-" + state.round;
export const guessLabel = (state) => "guess-" + state.round;

const blank = () => ({ locked: nobody(), texts: nothing(), asked: nothing(), answered: nothing(), guessed: nobody(), guesses: nothing(), truths: nothing(), talk: [], next: nobody() });
/** @returns {State} */
export const newState = (settings) => ({ ...starting(settings), round: 0, ...blank(), points: { host: 0, guest: 0 }, score: { host: { found: 0, fooled: 0 }, guest: { found: 0, fooled: 0 } }, history: [], surprise: nothing(), honest: true });
const newRound = (state) => ({ ...state, ...blank(), phase: "write", round: state.round + 1 });

/** Three different sentences of 5 to 140 characters. */
export const areTexts = (texts) => Array.isArray(texts) && texts.length === 3 && texts.every((t) => isText(t, MAX, MIN) && normalize(t)) && new Set(texts.map(normalize)).size === 3;
const isIndex = (n) => Number.isInteger(n) && n >= 0 && n < 3;
const isGuess = (g) => g !== null && typeof g === "object" && isIndex(g.i) && [1, 2, 3].includes(g.bet);
/** Did the player finish the question part? A question is asked or left out, and the friend's question has an answer. */
const settled = (state) => PLAYERS.every((p) => state.asked[p] && (state.asked[p].skip || state.answered[other(p)]));

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, newRound);
  if (shared) return shared;
  const { phase } = state, d = m.data, p = m.from;
  switch (m.type) {
    case "$lock":
      if (phase === "write" && d.label === pageLabel(state) && !state.locked[p]) return { ...state, locked: { ...state.locked, [p]: true } };
      if (phase === "guess" && d.label === guessLabel(state) && !state.guessed[p]) return { ...state, guessed: { ...state.guessed, [p]: true } };
      return state;
    case "texts": {
      if (phase !== "write" || !both(state.locked) || state.texts[p] || !areTexts(d?.texts)) return state;
      const texts = { ...state.texts, [p]: [...d.texts] };
      return { ...state, texts, phase: both(texts) ? "ask" : phase };
    }
    case "ask": {
      if (phase !== "ask" || state.asked[p]) return state;
      const question = d?.skip === true ? { skip: true } : isIndex(d?.i) && isText(d.text, MAX) ? { i: d.i, text: d.text } : null;
      return question ? toGuess({ ...state, asked: { ...state.asked, [p]: question } }) : state;
    }
    case "answer": {
      const question = state.asked[other(p)];
      if (phase !== "ask" || !question || question.skip || state.answered[p] || (d?.open !== true && !isText(d?.text, MAX))) return state;
      return toGuess({ ...state, answered: { ...state.answered, [p]: d.open === true ? { open: true } : { text: d.text } } });
    }
    case "$reveal": {
      if (phase !== "guess" || !both(state.guessed)) return state;
      if (d.label === guessLabel(state) && !state.guesses[p]) {
        const ok = d.valid === true && isGuess(d.secret);
        return score({ ...state, honest: state.honest && ok, guesses: { ...state.guesses, [p]: ok ? { i: d.secret.i, bet: d.secret.bet } : { i: -1, bet: 1 } } });
      }
      if (d.label === pageLabel(state) && state.truths[p] === null) {
        // The locked papers must be the ones that were shown.
        const ok = d.valid === true && isIndex(d.secret?.truth) && JSON.stringify(d.secret.texts) === JSON.stringify(state.texts[p]);
        return score({ ...state, honest: state.honest && ok, truths: { ...state.truths, [p]: ok ? d.secret.truth : -1 } });
      }
      return state;
    }
    case "talk":
      if (phase !== "story" || state.talk.length >= TALK_MAX || !PLAYERS.includes(d?.about) || !isText(d.text, d.about === p ? STORY_MAX : REPLY_MAX, 1, true)) return state;
      return { ...state, talk: [...state.talk, { by: p, about: d.about, text: d.text }] };
    case "next": {
      if (phase !== "story" || state.next[p]) return state;
      const next = { ...state.next, [p]: true };
      if (!both(next)) return { ...state, next };
      const { texts, truths, guesses, talk } = state;
      const s = { ...state, history: [...state.history, { texts, truths, guesses, talk }] };
      return state.round < state.settings.rounds ? newRound(s) : { ...s, next, phase: "end" };
    }
    case "surprising": // the most surprising truth of the friend
      return phase === "end" && Number.isInteger(d?.round) && state.history[d.round]?.truths[other(p)] >= 0 && state.surprise[p] !== d.round ? { ...state, surprise: { ...state.surprise, [p]: d.round } } : state;
    default: return state;
  }
}
const toGuess = (state) => (settled(state) ? { ...state, phase: "guess" } : state);
/** Everything is revealed: move the hearts. A correct guess wins the bet, a wrong one gives it to the writer. */
function score(state) {
  if (!PLAYERS.every((p) => state.guesses[p] && state.truths[p] !== null)) return state;
  const points = { ...state.points }, score = { host: { ...state.score.host }, guest: { ...state.score.guest } };
  for (const p of PLAYERS) {
    const writer = other(p), right = isRight(state, p);
    points[right ? p : writer] += state.guesses[p].bet;
    if (right) score[p].found++; else score[writer].fooled++;
  }
  return { ...state, points, score, phase: "story" };
}
/** Did this player find the true one? */
export const isRight = ({ guesses, truths }, player) => guesses[player].i >= 0 && guesses[player].i === truths[other(player)];
export const winnerOf = ({ points }) => (points.host === points.guest ? null : points.host > points.guest ? "host" : "guest");
/** Who has more? Null when it is equal. @param {"found"|"fooled"} what */
export const bestAt = ({ score }, what) => (score.host[what] === score.guest[what] ? null : score.host[what] > score.guest[what] ? "host" : "guest");

/** Steps that a device does by itself. */
export function auto({ state, me, api, once }) {
  if (state.phase === "write" && both(state.locked) && !state.texts[me]) once("texts" + state.round, () => {
    const mine = api.secret.of(pageLabel(state));
    if (mine) api.send("texts", { texts: mine.texts });
  });
  if (state.phase === "guess" && both(state.guessed)) { api.secret.reveal(guessLabel(state)); api.secret.reveal(pageLabel(state)); }
}
