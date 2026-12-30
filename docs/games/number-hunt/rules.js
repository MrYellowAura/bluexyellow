/**
 * Number Hunt rules. Pure functions: no page, no network.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{value:number, answer:"higher"|"lower"|"correct", close:boolean}} Guess
 * @typedef {{
 *   phase:"choose"|"rps"|"play"|"reveal"|"over",
 *   settings:{max:number,turnTime:number,numberLine:boolean,closeReactions:boolean},
 *   locked:{host:boolean,guest:boolean}, turn:object|null, waiting:number|null,
 *   guesses:{host:Guess[],guest:Guess[]}, winner:Player|null,
 *   secrets:{host:number|null,guest:number|null}, honest:boolean
 * }} State   `waiting` is a guess that still needs an answer from the other player's device
 */
import { firstTurn, nextTurn, isExpired, extendTurn, other } from "../../js/shared/turns.js";

export const MIN = 1;

/** @returns {State} */
export function newState(settings) {
  return {
    phase: "choose", settings, locked: { host: false, guest: false }, turn: null, waiting: null,
    guesses: { host: [], guest: [] }, winner: null, secrets: { host: null, guest: null }, honest: true
  };
}

export const isInRange = (value, max) => Number.isSafeInteger(value) && value >= MIN && value <= max;

/** "Close" means within 5% of the range, and at least 2 away. */
export const isClose = (value, secret, max) => Math.abs(value - secret) <= Math.max(2, Math.floor(max * 0.05));

/** The answer the secret's owner must give. */
export function answerFor(value, secret, settings) {
  return {
    answer: value === secret ? "correct" : secret > value ? "higher" : "lower",
    close: settings.closeReactions && value !== secret && isClose(value, secret, settings.max)
  };
}

/** Numbers that are still possible after these guesses. */
export function possible(guesses, max) {
  let low = MIN, high = max;
  for (const g of guesses) {
    if (g.answer === "higher") low = Math.max(low, g.value + 1);
    if (g.answer === "lower") high = Math.min(high, g.value - 1);
    if (g.answer === "correct") low = high = g.value;
  }
  return { low, high };
}

/** Checks one player's secret against the range and every answer given about it. */
export function wasHonest(state, owner) {
  const secret = state.secrets[owner];
  return isInRange(secret, state.settings.max) && state.guesses[other(owner)].every((g) => {
    const right = answerFor(g.value, secret, state.settings);
    return right.answer === g.answer && right.close === g.close;
  });
}

/**
 * Applies one ordered message. A message that breaks the rules changes nothing.
 * @param {State} state
 * @param {{from:Player, type:string, data:any, at:number}} m
 * @returns {State}
 */
export function apply(state, m) {
  const { phase, turn, settings } = state;
  switch (m.type) {
    case "$lock": {
      if (phase !== "choose") return state;
      const locked = { ...state.locked, [m.from]: true };
      return { ...state, locked, phase: locked.host && locked.guest ? "rps" : "choose" };
    }
    case "$rps":
      if (phase !== "rps") return state;
      return { ...state, phase: "play", turn: firstTurn(m.data.winner, settings.turnTime, m.at + m.data.delay) };

    case "guess": {
      const value = m.data?.value;
      if (phase !== "play" || state.waiting !== null || m.from !== turn.player) return state;
      if (m.data?.turn !== turn.number || !isInRange(value, settings.max)) return state;
      return { ...state, waiting: value, turn: { ...turn, deadline: null } };
    }
    case "answer": {
      const d = m.data;
      if (phase !== "play" || state.waiting === null || m.from !== other(turn.player) || d?.turn !== turn.number) return state;
      if (!["higher", "lower", "correct"].includes(d.answer) || typeof d.close !== "boolean") return state;
      const guess = { value: state.waiting, answer: d.answer, close: d.close };
      const guesses = { ...state.guesses, [turn.player]: [...state.guesses[turn.player], guess] };
      if (d.answer === "correct") return { ...state, guesses, waiting: null, phase: "reveal", winner: turn.player };
      return { ...state, guesses, waiting: null, turn: nextTurn(turn, m.at) };
    }
    case "$timeout":
      if (phase !== "play" || state.waiting !== null || !isExpired(turn, m.data.turn, m.at)) return state;
      return { ...state, turn: nextTurn(turn, m.at) };

    case "$resume":
      return phase === "play" ? { ...state, turn: extendTurn(turn, m.data.ms) } : state;

    case "$reveal": {
      if (phase !== "reveal" || state.secrets[m.from] !== null) return state;
      const secret = Number.isSafeInteger(m.data.secret) ? m.data.secret : -1;
      const next = { ...state, secrets: { ...state.secrets, [m.from]: secret }, honest: state.honest && m.data.valid === true };
      next.honest = next.honest && wasHonest(next, m.from);
      return next.secrets.host !== null && next.secrets.guest !== null ? { ...next, phase: "over" } : next;
    }
    default:
      return state;
  }
}
