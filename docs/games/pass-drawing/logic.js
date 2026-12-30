/** Connects the rules to a match. No page code. */
import { newState, apply } from "./rules.js";
import { pickThemes } from "./themes.js";

/** @param {object} api see js/shared/game-api.js @param {(before:object, after:object, message:object|null) => void} onState */
export function createLogic(api, onState) {
  const asked = { here: false, themes: false };
  function changed(before, message) {
    const s = logic.state;
    api.turns.show(s.phase === "draw" ? s.turn : null);
    onState(before, s, message);
    if (s.phase !== "start") return;
    // The first round begins when both pages are loaded and the host has chosen two new themes.
    if (api.isHost && !s.themes && !asked.themes) {
      asked.themes = true;
      const next = pickThemes(api.memory.get() ?? [], api.random);
      api.memory.set(next.used);
      api.send("themes", next.themes);
    }
    if (!s.here[api.me.id] && !asked.here) { asked.here = true; api.send("here"); }
  }
  const logic = {
    state: newState(api.settings),
    /** Tells the game that the page is ready. */
    ready() { changed(logic.state, null); },
    draw(data) { api.send("draw", { ...data, round: logic.state.round }); },
    done(value) { api.send("done", { round: logic.state.round, value }); },
    stamp(page, kind, x, y) { api.send("stamp", { page, kind, x, y }); },
    unstamp(page) { api.send("unstamp", { page }); },
    finish() { api.send("finish"); },
    onMessage(message) {
      const before = logic.state;
      logic.state = apply(before, message);
      changed(before, message);
    },
    getState: () => logic.state,
    restore(state) {
      const before = logic.state;
      logic.state = state;
      asked.here = asked.themes = false;
      changed(before, null);
    },
    onPause() {}, onResume() {}
  };
  return logic;
}
