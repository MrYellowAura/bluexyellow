/**
 * Don't Say It rules. Pure functions: no page, no network.
 *
 * Every round has one word. Rock Paper Scissors decides who chooses the first role, and then the roles change every round.
 * The describer's device offers 3, 5 or 7 words privately. The chosen one is locked as { id, word, no } with the label "card-3":
 * that starts the round. The word travels only after the round is finished, and the words that were not chosen never travel. Guesses are judged by the describer's device, because only that one knows the word.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{clue:boolean, text:string, mark:number|null}} Line   a clue of the describer or a guess of the other. mark: see MARKS
 * @typedef {{n:number, turn:number, by:Player, lines:Line[], cheeky:boolean, how:"got"|"giveup"|"time"|null, hit:number|null, value:number, card:{id:number,word:string,no:string[]}|null, votes:object, off:boolean}} Played
 * @typedef {{
 *   phase:"start"|"prepare"|"rps"|"role"|"pick"|"play"|"recap"|"end"|"over", settings:{time:number,rounds:number,words:3|5|7,mode:"together"|"against",emojis:boolean},
 *   ready:object, own:{host:number,guest:number}, chooser:Player|null, drawn:boolean, first:Player|null, round:number, turn:object|null, cards:Played[], open:boolean, squawks:number,
 *   next:object, funny:object, wild:object, honest:boolean
 * }} State   the last card is the current one while `open`. chooser: who chooses the first role. drawn: Rock Paper Scissors was really played. first: who describes in round 1
 */
import { isText, compare, hasLetters, normalize, sameRoot } from "../../js/shared/text.js";
import { applyShared, both, nobody, nothing, starting } from "../../js/shared/text-game.js";
import { isExpired, extendTurn, other } from "../../js/shared/turns.js";
import { randomInt } from "../../js/shared/random.js";
import { CARDS } from "./cards.js";

export const CLUE_MAX = 60, GUESS_MAX = 40, WORD_MAX = 40, NO_MAX = 24, OWN_COUNT = 10, LINES_MAX = 100, PENALTY = 3000;
export const MARKS = ["🔥 Hot", "❄️ Cold", "Almost!", "Other direction"];
export const label = (n) => "card-" + n;

/** @returns {State} */
export const newState = (settings) => ({ ...starting(settings), ready: nobody(), own: { host: 0, guest: 0 }, chooser: null, drawn: false, first: null, round: 0, cards: [], open: false, squawks: 0,
  next: nobody(), funny: nothing(), wild: nothing(), honest: true });
/** The describer changes every round, so both describe equally often. */
export const describer = (state) => (state.round % 2 ? state.first : state.first && other(state.first));
export const current = (state) => (state.open ? state.cards.at(-1) : null);
export const ofTurn = (state, round = state.round) => state.cards.filter((c) => c.turn === round);

/** Is this a card with a word and five different forbidden words? */
export function isCard(c) {
  if (!c || !isText(c.word, WORD_MAX) || !hasLetters(c.word) || !Array.isArray(c.no) || c.no.length !== 5) return false;
  if (!c.no.every((w) => isText(w, NO_MAX) && hasLetters(w))) return false;
  const all = [c.word, ...c.no].map(normalize);
  return all.every((a, i) => all.every((b, k) => k <= i || (a !== b && !sameRoot(a, b))));
}
/** Own cards have the number 0. All others must be exactly in the list. */
const isTrueCard = (c) => isCard(c) && (c.id === 0 || (CARDS[c.id - 1]?.word === c.word && CARDS[c.id - 1].no.join() === c.no.join()));

const change = (state, n, work) => ({ ...state, cards: state.cards.map((c) => (c.n === n ? { ...c, ...work(c) } : c)) });
/** The next round begins: the describer chooses a word, without a clock. */
function toPick(state) {
  const s = { ...state, phase: "pick", round: state.round + 1, next: nobody(), open: false };
  return { ...s, turn: { player: describer(s), number: s.round, seconds: 0, deadline: null } };
}
/** The round is over. */
const toRecap = (state, how, value = 0, hit = null) => ({ ...change(state, state.cards.at(-1).n, () => ({ how, value, hit })), phase: "recap", turn: null, open: false, next: nobody() });
/** Points: together there is one shared number, against each other they belong to the describer. */
export function scoreOf(state) {
  const points = { host: 0, guest: 0 };
  for (const c of state.cards) if (!c.off) points[c.by] += c.value;
  return { ...points, both: points.host + points.guest };
}
export const winnerOf = (state) => { const s = scoreOf(state); return state.settings.mode === "together" || s.host === s.guest ? null : s.host > s.guest ? "host" : "guest"; };
/** The card of this round is open, and both have judged it when it was cheeky. */
export const recapDone = (state) => ofTurn(state).every((c) => c.card && (!c.cheeky || (c.votes.host !== null && c.votes.guest !== null)));

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, (s) => ({ ...s, phase: "prepare" }));
  if (shared) return shared;
  const { phase } = state, d = m.data, p = m.from, by = describer(state), card = current(state), mine = card && d?.n === card.n;
  switch (m.type) {
    case "ready": {
      if (phase !== "prepare" || state.ready[p] || !(Number.isInteger(d?.own) && d.own >= 0 && d.own <= OWN_COUNT)) return state;
      const s = { ...state, ready: { ...state.ready, [p]: true }, own: { ...state.own, [p]: d.own } };
      return both(s.ready) ? { ...s, phase: "rps" } : s;
    }
    case "$rps": // without a delay nobody played: after "Play again" the loser begins
      return phase === "rps" ? { ...state, phase: "role", chooser: d.winner, drawn: d.delay > 0, turn: { player: d.winner, number: 0, seconds: 0, deadline: null } } : state;
    case "role":
      if (phase !== "role" || p !== state.chooser || typeof d?.describe !== "boolean") return state;
      return toPick({ ...state, first: d.describe ? p : other(p) });
    case "$lock": { // the word is chosen, so the clock starts
      if (phase !== "pick" || p !== by || d.label !== label(state.round)) return state;
      const { time } = state.settings;
      return { ...state, phase: "play", open: true, turn: { player: "both", number: state.round, seconds: time, deadline: time ? m.at + time * 1000 : null },
        cards: [...state.cards, { n: state.round, turn: state.round, by, lines: [], cheeky: false, how: null, hit: null, value: 0, card: null, votes: nothing(), off: false }] };
    }
    case "clue": case "guess": {
      const clue = m.type === "clue";
      if (phase !== "play" || !mine || (p === by) !== clue || card.lines.length >= LINES_MAX || !isText(d.text, clue ? CLUE_MAX : GUESS_MAX)) return state;
      return change(state, card.n, (c) => ({ lines: [...c.lines, { clue, text: d.text, mark: null }] }));
    }
    case "mark":
      if (phase !== "play" || !mine || p !== by || !MARKS[d.k] || !card.lines[d.i] || card.lines[d.i].clue || card.lines[d.i].mark === d.k) return state;
      return change(state, card.n, (c) => ({ lines: c.lines.map((l, i) => (i === d.i ? { ...l, mark: d.k } : l)) }));
    case "got": // the describer's device, or the describer when the meaning is the same
      return phase === "play" && mine && p === by && card.lines[d.i]?.clue === false ? toRecap(state, "got", 1, d.i) : state;
    case "giveup": // both may end a round that does not work
      return phase === "play" && mine ? toRecap(state, "giveup") : state;
    case "squawk": { // a clue was stopped. Nobody learns which word it was
      if (phase !== "play" || !mine || p !== by) return state;
      const { turn } = state;
      return { ...state, squawks: state.squawks + 1, turn: turn.deadline ? { ...turn, deadline: Math.max(m.at, turn.deadline - PENALTY) } : turn };
    }
    case "cheeky": {
      const c = state.cards.find((x) => x.n === d?.n);
      return ["play", "recap"].includes(phase) && c && c.turn === state.round && p !== c.by && !c.cheeky ? change(state, c.n, () => ({ cheeky: true })) : state;
    }
    case "$timeout":
      return phase === "play" && isExpired(state.turn, d.turn, m.at) ? toRecap(state, "time") : state;
    case "$resume":
      return state.turn ? { ...state, turn: extendTurn(state.turn, d.ms) } : state;
    case "$reveal": {
      const c = state.cards.find((x) => label(x.n) === d.label);
      if (!c || !c.how || c.card || p !== c.by) return state;
      const ok = d.valid === true && isTrueCard(d.secret);
      return { ...change(state, c.n, () => ({ card: ok ? { id: d.secret.id, word: d.secret.word, no: [...d.secret.no] } : { id: 0, word: "?", no: [] } })), honest: state.honest && ok };
    }
    case "judge": { // a cheeky card loses its point only when both say so
      const c = state.cards.find((x) => x.n === d?.n);
      if (phase !== "recap" || !c?.cheeky || c.turn !== state.round || typeof d.ok !== "boolean" || c.votes[p] === d.ok) return state;
      const votes = { ...c.votes, [p]: d.ok };
      return change(state, c.n, () => ({ votes, off: votes.host === false && votes.guest === false }));
    }
    case "next": {
      if (phase !== "recap" || state.next[p] || !recapDone(state)) return state;
      const next = { ...state.next, [p]: true };
      if (!both(next)) return { ...state, next };
      return state.round < state.settings.rounds ? toPick(state) : { ...state, next, phase: "end" };
    }
    case "funny": case "wild": { // votes at the end
      const line = state.cards.find((x) => x.n === d?.n)?.lines[d?.i], old = state[m.type][p];
      if (phase !== "end" || !line || line.clue !== (m.type === "funny") || (old && old.n === d.n && old.i === d.i)) return state;
      return { ...state, [m.type]: { ...state[m.type], [p]: { n: d.n, i: d.i } } };
    }
    default: return state;
  }
}
/** The key of the record: only games with the same time and number of rounds are compared. */
export const recordKey = ({ settings }) => `rounds-${settings.rounds}-${settings.time}`;

/**
 * The words to choose from, made on the describer's device only. Nothing about them is sent.
 * There is always an easy, a medium and a hard one, and one own word when there is one left.
 */
export function offer(state, api) {
  const seen = new Set(state.cards.map((c) => c.card?.word).filter(Boolean).map(normalize)), count = state.settings.words;
  const take = (list) => list.splice(randomInt(list.length), 1)[0], list = [];
  const own = (api.memory.get()?.cards ?? []).filter((c) => isCard(c) && !seen.has(normalize(c.word))).map((c) => ({ id: 0, word: c.word, no: c.no }));
  if (own.length) { list.push(take(own)); seen.add(normalize(list[0].word)); }
  const before = new Set(api.device.get("used") ?? []), left = CARDS.filter((c) => !seen.has(normalize(c.word)));
  let fresh = left.filter((c) => !before.has(c.id));
  // Nearly every word of one level was played: begin again.
  if (["e", "m", "h"].some((l) => fresh.filter((c) => c.level === l).length < count)) { api.device.set("used", []); fresh = left; }
  for (const level of ["e", "m", "h"]) if (list.length < count) { const c = take(fresh.filter((x) => x.level === level)); list.push(c); fresh.splice(fresh.indexOf(c), 1); }
  while (list.length < count) list.push(take(fresh));
  return list.map(({ id, word, no }) => ({ id, word, no }));
}
/** Steps that a device does by itself. */
export function auto({ state, me, api, once }) {
  const am = state.round > 0 && describer(state) === me, card = current(state);
  // Finished cards become visible.
  for (const c of state.cards) if (c.how && !c.card && c.by === me) api.secret.reveal(label(c.n));
  for (const c of state.cards) if (c.card?.id) once("used" + c.n, () => { const used = api.device.get("used") ?? []; if (!used.includes(c.card.id)) api.device.set("used", [...used, c.card.id]); });
  if (state.phase === "rps") once("rps", () => api.rps());
  // Refreshed just after choosing: the same word is used again.
  const chosen = state.phase === "pick" && am && api.secret.of(label(state.round));
  if (chosen) once(label(state.round), () => api.secret.lock(chosen, label(state.round)));
  if (state.phase === "play" && am && card) {
    const { word } = api.secret.of(label(card.n)) ?? {};
    const i = card.lines.findIndex((l) => !l.clue && word && compare(l.text, word) === "same");
    if (i >= 0) once("got" + card.n, () => api.send("got", { n: card.n, i }));
  }
  if (state.phase === "end" && state.settings.mode === "together") once("record", () => {
    const best = api.device.get(recordKey(state)), now = scoreOf(state).both;
    if (best === null || now > best) api.device.set(recordKey(state), now);
  });
}
