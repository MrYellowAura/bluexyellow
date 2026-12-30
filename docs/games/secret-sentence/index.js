/** Secret Sentence: connects rules, page and lobby. */
import { createLogic } from "./logic.js";
import { createView } from "./view.js";
import { inText } from "../../js/shared/dom.js";

export function createGame(api) {
  let ending = false;
  const view = createView(api, { write: (t) => logic.write(t), change: () => logic.change(), ready: () => logic.ready(), letter: (l) => logic.letter(l), solve: (t) => logic.solve(t) });
  const logic = createLogic(api, (before, after, message) => {
    view.update(before, after, message);
    if (after.phase !== "over" || ending) return;
    ending = true;
    const result = {
      winner: after.winner, verified: after.honest,
      lines: [
        ...["host", "guest"].map((p) => ({ label: `${inText(api.names[p])} wrote`, value: after.secrets[p] || "?" })),
        { label: `Tries by ${inText(api.names[after.winner])}`, value: String(after.tries[after.winner].length) }
      ]
    };
    view.ending(() => api.finish(result));
  });
  return {
    mount(element) {
      element.append(view.el);
      view.update(logic.state, logic.state, null);
    },
    onMessage: logic.onMessage,
    onPause() { view.setPaused(true); },
    onResume() { view.setPaused(false); },
    getState: logic.getState,
    restore: logic.restore,
    destroy() { view.destroy(); }
  };
}
