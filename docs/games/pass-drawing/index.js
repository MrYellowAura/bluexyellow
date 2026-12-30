/** Pass the Drawing: connects rules, page and lobby. */
import { createLogic } from "./logic.js";
import { createView } from "./view.js";

export function createGame(api) {
  let view = null, ending = false;
  const logic = createLogic(api, (before, after, message) => {
    view.update(before, after, message);
    if (after.phase !== "over" || ending) return;
    ending = true;
    api.finish(view.result());
  });
  view = createView(api, logic);
  return {
    /** Many small messages: the host saves the match every two seconds. */
    lazySave: true,
    mount(element) {
      element.append(view.el);
      view.update(logic.state, logic.state, null);
      // A saved match is restored right after this. Only a new one needs a start.
      queueMicrotask(() => logic.ready());
    },
    onMessage: logic.onMessage,
    onPause() { view.setPaused(true); },
    onResume() { view.setPaused(false); logic.ready(); },
    getState: logic.getState,
    restore: logic.restore,
    destroy() { view.destroy(); }
  };
}
