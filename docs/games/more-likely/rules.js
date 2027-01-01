/**
 * Who's More Likely rules. Pure functions: no page, no network. Kept as simple as the real game.
 *
 * A vote is the secret "host" or "guest": the person, not the word "me". It travels only when both votes are locked.
 *
 * @typedef {"host"|"guest"} Player
 * @typedef {{id:number, votes:Record<Player,Player>}} Answer   votes.host is the person whom the host chose
 * @typedef {{phase:"start"|"deal"|"vote"|"show"|"end"|"over", settings:{count:number}, no:number, id:number|null, asked:number[], locked:object, votes:object, answers:Answer[], honest:boolean}} State
 * `no` counts all statements, also skipped ones, and names the secrets.
 */
import { applyShared, both, nobody, nothing, starting } from "../../js/shared/text-game.js";
import { PLAYERS } from "../../js/shared/turns.js";
import { randomInt } from "../../js/shared/random.js";
import { STATEMENTS } from "./statements.js";

export const label = (state) => "vote-" + state.no;
/** @returns {State} */
export const newState = (settings) => ({ ...starting(settings), no: 0, id: null, asked: [], locked: nobody(), votes: nothing(), answers: [], honest: true });
/** The next statement, or the end when enough were answered or all 128 were seen. */
const more = (state) => ({ ...state, phase: (state.settings.count && state.answers.length >= state.settings.count) || state.asked.length >= STATEMENTS.length ? "end" : "deal", locked: nobody(), votes: nothing() });

/** Who was chosen by both? Null when the votes are different. @param {Answer} a @returns {Player|null} */
export const agreed = (a) => (a.votes.host === a.votes.guest ? a.votes.host : null);
export const crowns = (state) => Object.fromEntries(PLAYERS.map((p) => [p, state.answers.filter((a) => agreed(a) === p).length]));
export const agreements = (state) => state.answers.filter(agreed).length;

/** @param {State} state @param {{from:Player,type:string,data:any,at:number}} m @returns {State} */
export function apply(state, m) {
  const shared = applyShared(state, m, more);
  if (shared) return shared;
  const { phase } = state, d = m.data, p = m.from;
  switch (m.type) {
    case "deal": // the host's device takes a statement that was not used yet
      if (phase !== "deal" || p !== "host" || !Number.isInteger(d?.id) || !STATEMENTS[d.id] || state.asked.includes(d.id)) return state;
      return { ...state, phase: "vote", no: state.no + 1, id: d.id, asked: [...state.asked, d.id] };
    case "$lock":
      return phase === "vote" && d.label === label(state) && !state.locked[p] ? { ...state, locked: { ...state.locked, [p]: true } } : state;
    case "$reveal": {
      if (phase !== "vote" || d.label !== label(state) || !both(state.locked) || state.votes[p]) return state;
      // A changed vote cannot count: the statement is left out.
      if (d.valid !== true || !PLAYERS.includes(d.secret)) return more({ ...state, honest: false });
      const votes = { ...state.votes, [p]: d.secret };
      return both(votes) ? { ...state, votes, phase: "show", answers: [...state.answers, { id: state.id, votes }] } : { ...state, votes };
    }
    case "skip": // always allowed, and nobody is told who it was
      return phase === "vote" && d?.no === state.no && !both(state.locked) ? more(state) : state;
    case "next": // one player is enough
      return phase === "show" && d?.no === state.no ? more(state) : state;
    case "stop": // only endless shows need this
      return !state.settings.count && (phase === "show" || (phase === "vote" && !both(state.locked))) && state.answers.length ? { ...state, phase: "end" } : state;
    default: return state;
  }
}

/** Steps that a device does by itself. */
export function auto({ state, api, once }) {
  if (state.phase === "deal" && api.isHost) once("deal" + state.no, () => {
    const used = new Set(api.device.get("used") ?? []), left = STATEMENTS.map((_, i) => i).filter((i) => !state.asked.includes(i)), fresh = left.filter((i) => !used.has(i));
    // All were seen on this device: begin again, without those of this show.
    if (!fresh.length) { used.clear(); for (const i of state.asked) used.add(i); }
    const list = fresh.length ? fresh : left, id = list[randomInt(list.length)];
    api.device.set("used", [...used, id]);
    api.send("deal", { id });
  });
  if (state.phase === "vote" && both(state.locked)) api.secret.reveal(label(state));
}
