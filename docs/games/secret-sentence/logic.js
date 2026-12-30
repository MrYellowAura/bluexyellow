/** Connects the rules to a match: keeps the state and does the automatic steps. No page code. */
import { newState, apply, answerFor, shapeOf } from "./rules.js";

/** @param {object} api see js/shared/game-api.js @param {(before:object, after:object, message:object|null) => void} onState */
export function createLogic(api, onState) {
  let answered = 0;
  function changed(before, message) {
    const s = logic.state;
    api.turns.show(s.phase === "play" ? s.turn : null);
    onState(before, s, message);
    // The next automatic step, if there is one. Safe to repeat.
    if (s.phase === "lock" && !s.locked[api.me.id]) api.secret.lock(api.secret.kept);
    if (s.phase === "rps") api.rps();
    if (s.phase === "reveal") api.secret.reveal();
    if (s.phase === "play" && s.waiting && s.turn.player !== api.me.id && answered !== s.turn.number) {
      answered = s.turn.number;
      api.send("answer", { turn: s.turn.number, ...answerFor(s.waiting, api.secret.mine) });
    }
  }
  const logic = {
    state: newState(api.settings),
    /** The text stays in this tab. Only its shape is sent. */
    write(text) { api.secret.keep(text); api.send("text", { shape: shapeOf(text) }); },
    change() { api.send("change"); },
    ready() { api.send("ready"); },
    letter(letter) { api.send("letter", { letter, turn: logic.state.turn.number }); },
    solve(text) { api.send("solve", { text, turn: logic.state.turn.number }); },
    onMessage(message) {
      const before = logic.state;
      logic.state = apply(before, message);
      changed(before, message);
    },
    getState: () => logic.state,
    restore(state) {
      const before = logic.state;
      logic.state = state;
      answered = 0;
      changed(before, null);
    },
    onPause() {}, onResume() {}
  };
  return logic;
}
