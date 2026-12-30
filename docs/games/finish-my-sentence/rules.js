/**
 * Finish My Sentence rules. Pure functions: no page, no network.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{by:Player, text?:string, more?:boolean}} Talk
 * @typedef {{
 *   id:number|string, writer:Player|null, endings:{host:string,guest:string}|null, lines:{by:Player,text:string}[]|null,
 *   gold:boolean, hearts:number|null, favs:{host:boolean,guest:boolean}, talk:Talk[]
 * }} Page   id: number of a sentence, or "own-3". writer: only in Read My Mind. lines: only in Runaway Story
 * @typedef {{
 *   phase:"start"|"prepare"|"pick"|"write"|"story"|"show"|"end"|"over", settings:{mode:"side"|"mind"|"story",count:number,time:number,pages:string},
 *   categories:string[], own:{by:Player,text:string}[], ready:object, locks:number, turns:number, page:number, used:(number|string)[], card:number|string|null,
 *   writer:Player|null, turn:object|null, passes:number, locked:object, empty:object, words:object, lines:object[], wantEnd:object,
 *   pages:Page[], next:object, close:object, honest:boolean
 * }} State
 */
import { compare, isText, hasLetters, normalize } from "../../js/shared/text.js";
import { applyShared, both, nobody, nothing, starting } from "../../js/shared/text-game.js";
import { isExpired, extendTurn, other } from "../../js/shared/turns.js";
import { randomInt } from "../../js/shared/random.js";
import { CATEGORIES, SENTENCES } from "./sentences.js";

export const MAX = 200, STORY_MAX = 120, STORY_FROM = 8, STORY_TO = 12, OWN_MAX = 100, OWN_COUNT = 10, TALK_MAX = 40, PAGES_MAX = 150;
export const label = (state) => "page-" + state.locks;

/** @returns {State} */
export const newState = (settings) => ({ ...starting(settings), categories: [], own: [], ready: nobody(), locks: 0, turns: 0, page: 0, used: [], card: null, writer: null, passes: 0,
  locked: nobody(), empty: nobody(), words: nothing(), lines: [], wantEnd: nobody(), pages: [], next: nobody(), close: nobody(), honest: true });

/** The numbers of all sentences that fit the settings. */
export function poolOf({ settings, categories }) {
  const { pages } = settings;
  return SENTENCES.filter((s) => (pages === "surprise" ? true : pages === "choose" ? !categories.length || categories.includes(s.category) : s.mood === pages)).map((s) => s.id);
}
export const ownIds = (state) => state.own.map((_, i) => "own-" + i);
/** What may come next: nothing repeats until everything was used. */
export function openIds(state) {
  const all = [...poolOf(state), ...ownIds(state)], open = all.filter((id) => !state.used.includes(id));
  return open.length ? open : all.filter((id) => id !== state.card);
}
/** One sentence with its page. @returns {{id:number|string, text:string, category:string, by?:Player}} */
export function sentenceOf(state, id, language = "en") {
  if (typeof id === "string") { const own = state.own[Number(id.slice(4))]; return { id, text: own.text, category: "own", by: own.by }; }
  const s = SENTENCES[id - 1];
  return { id, text: s[language] ?? s.en, category: s.category };
}
/** The text before and after the ending: Kurdish may need it in the middle. @returns {[string, string]} */
export function partsOf(text) {
  if (text.includes("{answer}")) { const i = text.indexOf("{answer}"); return [text.slice(0, i), text.slice(i + 8)]; }
  return [text.replace(/\s*(\.{2,}|…)$/, "") + " ", ""];
}
export const joined = (text, ending) => { const [a, b] = partsOf(text); return a + (ending || "…") + b; };

const pick = (state) => ({ ...state, phase: "pick", locks: state.locks + 1, turn: null, locked: nobody(), empty: nobody(), words: nothing(), lines: [], wantEnd: nobody(), next: nobody(), close: nobody() });
const newPage = (state) => pick({ ...state, page: state.page + 1 });
const timer = (state, player, at) => ({ player, number: state.turns + 1, seconds: state.settings.time, deadline: state.settings.time ? at + state.settings.time * 1000 : null });
const toStory = (state, player, at) => ({ ...state, phase: "story", turn: timer(state, player, at), turns: state.turns + 1 });
const isLast = (state) => state.settings.mode !== "story" && state.settings.count > 0 && state.page >= state.settings.count;
const end = (state) => ({ ...state, phase: "end", turn: null });
const page = (state, more) => ({ id: state.card, writer: null, endings: null, lines: null, gold: false, hearts: null, favs: nobody(), talk: [], ...more });
const change = (state, work) => ({ ...state, pages: state.pages.map((p, i) => (i === state.pages.length - 1 ? { ...p, ...work(p) } : p)) });
export const canReveal = (state) => ["host", "guest"].every((p) => state.locked[p] || state.empty[p]);

function show(state) {
  const { host, guest } = state.words;
  if (host === null || guest === null) return state;
  return { ...state, phase: "show", turn: null, pages: [...state.pages, page(state, { writer: state.settings.mode === "mind" ? state.writer : null, endings: { host, guest }, gold: compare(host, guest) === "same" })] };
}
const closeStory = (state) => ({ ...state, phase: "show", turn: null, pages: [...state.pages, page(state, { lines: state.lines })] });
/** Can the friend's hearts still be missing? */
export const needsHearts = (p) => p.writer !== null && p.hearts === null && p.endings.host !== "" && p.endings.guest !== "";

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, (s) => ({ ...s, phase: "prepare" }));
  if (shared) return shared;
  const { phase } = state, d = m.data, p = m.from, last = state.pages.at(-1);
  switch (m.type) {
    // ---- before the first page ----
    case "category": {
      if (phase !== "prepare" || state.settings.pages !== "choose" || !CATEGORIES.some((c) => c.id === d?.id) || typeof d.on !== "boolean" || state.categories.includes(d.id) === d.on) return state;
      return { ...state, categories: d.on ? [...state.categories, d.id] : state.categories.filter((c) => c !== d.id) };
    }
    case "own": {
      const mine = state.own.filter((o) => o.by === p);
      if (phase !== "prepare" || mine.length >= OWN_COUNT || !isText(d?.text, OWN_MAX, 3) || !hasLetters(d.text) || state.own.some((o) => normalize(o.text) === normalize(d.text))) return state;
      return { ...state, own: [...state.own, { by: p, text: d.text }] };
    }
    case "unown":
      return phase === "prepare" && state.own.some((o) => o.by === p && o.text === d?.text) ? { ...state, own: state.own.filter((o) => o.by !== p || o.text !== d.text) } : state;
    case "ready": {
      if (phase !== "prepare" || state.ready[p]) return state;
      const s = { ...state, ready: { ...state.ready, [p]: true } };
      return both(s.ready) ? newPage(s) : s;
    }
    // ---- one page ----
    case "card": {
      if (phase !== "pick" || p !== "host" || !openIds(state).includes(d?.id)) return state;
      const again = openIds(state).some((id) => state.used.includes(id)), used = again ? [d.id] : [...state.used, d.id];
      const s = { ...state, card: d.id, used, passes: 0 };
      if (state.settings.mode === "story") return toStory(s, state.pages.length % 2 ? "guest" : "host", m.at);
      return { ...s, phase: "write", writer: state.page % 2 ? "host" : "guest", turn: timer(s, "both", m.at), turns: s.turns + 1 };
    }
    case "swap": // another sentence for the same page
      return (phase === "write" || (phase === "story" && !state.lines.length)) && d?.page === state.locks ? pick(state) : state;
    case "skip": // this page stays empty
      return phase === "write" && d?.page === state.locks ? (isLast(state) ? end(state) : newPage(state)) : state;
    case "$lock":
      if (phase !== "write" || d.label !== label(state) || state.locked[p] || state.empty[p]) return state;
      return { ...state, locked: { ...state.locked, [p]: true }, turn: both({ ...state.locked, [p]: true }) ? null : state.turn };
    case "$timeout": {
      if (!isExpired(state.turn, d.turn, m.at)) return state;
      if (phase === "write") {
        const empty = { host: !state.locked.host, guest: !state.locked.guest };
        return show({ ...state, empty, turn: null, words: { host: empty.host ? "" : state.words.host, guest: empty.guest ? "" : state.words.guest } });
      }
      if (phase !== "story") return state;
      // The story goes on with the other player. When both are away, the clock stops.
      const s = toStory({ ...state, passes: state.passes + 1 }, other(state.turn.player), m.at);
      return s.passes >= 2 ? { ...s, turn: { ...s.turn, deadline: null } } : s;
    }
    case "$resume":
      return state.turn ? { ...state, turn: extendTurn(state.turn, d.ms) } : state;
    case "$reveal": {
      if (phase !== "write" || d.label !== label(state) || !canReveal(state) || state.words[p] !== null || !state.locked[p]) return state;
      const ok = d.valid === true && isText(d.secret, MAX);
      return show({ ...state, honest: state.honest && ok, words: { ...state.words, [p]: ok ? d.secret : "" } });
    }
    case "add": {
      if (phase !== "story" || state.turn.player !== p || d?.turn !== state.turn.number || !isText(d.text, STORY_MAX)) return state;
      const s = { ...state, passes: 0, lines: [...state.lines, { by: p, text: d.text }], wantEnd: nobody() };
      return s.lines.length >= STORY_TO ? closeStory(s) : toStory(s, other(p), m.at);
    }
    case "theend": { // from the eighth part on, both can close the story
      if (phase !== "story" || state.lines.length < STORY_FROM || typeof d?.yes !== "boolean" || state.wantEnd[p] === d.yes) return state;
      const s = { ...state, wantEnd: { ...state.wantEnd, [p]: d.yes } };
      return both(s.wantEnd) ? closeStory(s) : s;
    }
    // ---- both endings are visible ----
    case "hearts":
      return phase === "show" && last.writer === p && last.endings[p] && last.endings[other(p)] && [0, 1, 2, 3].includes(d?.n) && last.hearts !== d.n ? change(state, () => ({ hearts: d.n })) : state;
    case "fav":
      return phase === "show" && typeof d?.yes === "boolean" && last.favs[p] !== d.yes ? change(state, (x) => ({ favs: { ...x.favs, [p]: d.yes } })) : state;
    case "talk": {
      const entry = d?.more === true ? { by: p, more: true } : isText(d?.text, MAX) ? { by: p, text: d.text } : null;
      return phase === "show" && entry && last.talk.length < TALK_MAX ? change(state, (x) => ({ talk: [...x.talk, entry] })) : state;
    }
    case "next": {
      if (phase !== "show" || state.next[p] || (needsHearts(last) && last.writer === p)) return state;
      const next = { ...state.next, [p]: true };
      if (!both(next)) return { ...state, next };
      return isLast(state) || state.pages.length >= PAGES_MAX ? end({ ...state, next }) : newPage(state);
    }
    case "close": { // both want to stop earlier
      if (phase !== "show" || typeof d?.yes !== "boolean" || state.close[p] === d.yes) return state;
      const close = { ...state.close, [p]: d.yes };
      return both(close) ? end({ ...state, close }) : { ...state, close };
    }
    default: return state;
  }
}
/** All hearts of Read My Mind, as one shared number. */
export const heartsOf = (state) => state.pages.reduce((n, p) => n + (p.hearts ?? 0), 0);
/** Tonight's favourites; without any, all pages. */
export const bookOf = (state) => { const fav = state.pages.filter((p) => p.favs.host || p.favs.guest); return { favourites: fav.length > 0, pages: fav.length ? fav : state.pages }; };

/** Steps that a device does by itself. */
export function auto({ state, me, api, once }) {
  if (state.phase === "prepare") {
    // Own sentences from an earlier match in this lobby.
    const mine = state.own.filter((o) => o.by === me).map((o) => o.text);
    once("own", () => { for (const text of api.memory.get()?.own ?? []) if (!mine.includes(text)) api.send("own", { text }); });
  }
  if (state.phase === "pick" && api.isHost) once("card" + state.locks, () => {
    const open = openIds(state), own = open.filter((id) => typeof id === "string"), listed = open.filter((id) => typeof id === "number");
    const before = api.device.get("used") ?? [], fresh = listed.filter((id) => !before.includes(id));
    if (listed.length && !fresh.length) { const pool = poolOf(state); api.device.set("used", before.filter((id) => !pool.includes(id))); }
    const list = own.length && (randomInt(2) === 0 || !listed.length) ? own : fresh.length ? fresh : listed;
    api.send("card", { id: list[randomInt(list.length)] });
  });
  if (typeof state.card === "number" && ["write", "story"].includes(state.phase)) once("used" + state.locks, () => {
    const before = api.device.get("used") ?? [];
    if (!before.includes(state.card)) api.device.set("used", [...before, state.card]);
  });
  if (state.phase === "write" && state.locked[me] && canReveal(state)) api.secret.reveal(label(state));
}
