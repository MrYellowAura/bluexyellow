/** Connects the rules to a match: keeps the state and does the automatic steps. No page code. */
import { newState, apply, answerFor } from "./rules.js";
import { makeScene } from "./layout.js";

/** @param {object} api see js/shared/game-api.js @param {(before:object, after:object, message:object|null) => void} onState */
export function createLogic(api, onState) {
  const scene = makeScene(api.settings.map, Math.floor(api.random() * 2 ** 32));
  let answered = 0;
  function changed(before, message) {
    const s = logic.state;
    api.turns.show(s.phase === "search" ? s.turn : null);
    onState(before, s, message);
    // The next automatic step, if there is one. Safe to repeat.
    if (s.phase === "rps") api.rps();
    if (s.phase === "reveal") api.secret.reveal();
    if (s.phase === "search" && s.waiting !== null && s.turn.player !== api.me.id && answered !== s.turn.number) {
      answered = s.turn.number;
      api.send("answer", { turn: s.turn.number, ...answerFor(s.waiting, s.turn.player, api.secret.mine, s.looks, s.settings, scene) });
    }
  }
  const logic = {
    scene,
    state: newState(api.settings),
    hide(item) { api.secret.lock(item); },
    look(item) { api.send("look", { item, turn: logic.state.turn.number }); },
    onMessage(message) {
      const before = logic.state;
      logic.state = apply(before, message, scene);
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
