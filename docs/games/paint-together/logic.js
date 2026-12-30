/** Connects the rules to a match. No page code. */
import { newState, apply } from "./rules.js";
import { PAGE } from "../../js/shared/drawing/marks.js";

const CURSOR_MS = 100;

/**
 * @param {object} api see js/shared/game-api.js
 * @param {(before:object, after:object, message:object|null) => void} onState
 * @param {(x:number, y:number) => void} [onCursor] the friend's pen moved; not part of the game state
 */
export function createLogic(api, onState, onCursor = () => {}) {
  let cursorAt = -Infinity;
  function changed(before, message) {
    const s = logic.state;
    api.turns.show(s.phase === "paint" ? { player: "both", number: s.step + 1, seconds: 0, deadline: null } : null);
    onState(before, s, message);
  }
  const logic = {
    state: newState(api.settings),
    like(id) { api.send("like", { id }); },
    pick(id) { api.send("pick", { id }); },
    flip() { api.send("flip", { flip: !logic.state.flip }); },
    draw(data) { api.send("draw", data); },
    want(want) { api.send("want", { step: logic.state.step, want }); },
    title(title) { api.send("title", { title }); },
    agree() { api.send("agree", { title: logic.state.title }); },
    /** At most ten times per second. */
    cursor(x, y) {
      if (api.now() - cursorAt < CURSOR_MS) return;
      cursorAt = api.now();
      api.send("cursor", { x: Math.round(x), y: Math.round(y) });
    },
    onMessage(message) {
      if (message.type === "cursor") {
        const { x, y } = message.data ?? {};
        if (message.from !== api.me.id && x >= -200 && x <= PAGE.width + 200 && y >= -200 && y <= PAGE.height + 200) onCursor(x, y);
        return;
      }
      const before = logic.state;
      logic.state = apply(before, message);
      if (logic.state !== before || message.type.startsWith("$")) changed(before, message);
    },
    getState: () => logic.state,
    restore(state) {
      const before = logic.state;
      logic.state = state;
      changed(before, null);
    }
  };
  return logic;
}
