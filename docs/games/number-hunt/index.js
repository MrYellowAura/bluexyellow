/** Number Hunt: connects rules, page and lobby. */
import { createLogic } from "./logic.js";
import { createView } from "./view.js";
import { inText } from "../../js/shared/dom.js";

export function createGame(api) {
  let ending = false;
  const view = createView(api, { choose: (n) => logic.choose(n), guess: (n) => logic.guess(n) });
  const logic = createLogic(api, (before, after, message) => {
    view.update(before, after, message);
    if (after.phase !== "over" || ending) return;
    ending = true;
    const text = (n) => (n >= 1 ? n.toLocaleString("en-US") : "?");
    const result = {
      winner: after.winner, verified: after.honest,
      lines: [
        ...["host", "guest"].map((p) => ({ label: `${inText(api.names[p])} hid`, value: text(after.secrets[p]) })),
        { label: `Guesses by ${inText(api.names[after.winner])}`, value: String(after.guesses[after.winner].length) }
      ]
    };
    view.celebrate(() => api.finish(result));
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
