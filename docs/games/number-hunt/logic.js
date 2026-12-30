/**
 * Connects the rules to a match: keeps the state, and does the automatic steps
 * (answering guesses, revealing at the end). No page code, so complete matches can be tested.
 */
import { newState, apply, answerFor } from "./rules.js";

/**
 * @param {object} api see js/shared/game-api.js
 * @param {(before:object, after:object, message:object|null) => void} onState
 */
export function createLogic(api, onState) {
  let answered = 0;

  function changed(before, message) {
    const s = logic.state;
    api.turns.show(s.phase === "play" ? s.turn : null);
    onState(before, s, message);
    // The next automatic step, if there is one. Safe to repeat.
    if (s.phase === "rps") api.rps();
    if (s.phase === "reveal") api.secret.reveal();
    if (s.phase === "play" && s.waiting !== null && s.turn.player !== api.me.id && answered !== s.turn.number) {
      answered = s.turn.number;
      api.send("answer", { turn: s.turn.number, ...answerFor(s.waiting, api.secret.mine, s.settings) });
    }
  }

  const logic = {
    state: newState(api.settings),
    choose(value) { api.secret.lock(value); },
    guess(value) { api.send("guess", { value, turn: logic.state.turn.number }); },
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
