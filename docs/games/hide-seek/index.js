/** Hide & Seek Mess: connects rules, page and lobby. */
import { createLogic } from "./logic.js";
import { createView } from "./view.js";
import { inText } from "../../js/shared/dom.js";

export function createGame(api) {
  let view = null, ending = false;
  const logic = createLogic(api, (before, after, message) => {
    view.update(before, after, message);
    if (after.phase !== "over" || ending) return;
    ending = true;
    const place = (p) => logic.scene.items[after.secrets[p]]?.design.name ?? "?";
    const result = {
      winner: after.winner, verified: after.honest,
      lines: [
        ...["host", "guest"].map((p) => ({ label: `${inText(api.names[p])} was in the`, value: place(p) })),
        { label: `Looks by ${inText(api.names[after.winner])}`, value: String(after.looks.filter((l) => l.by === after.winner).length) }
      ]
    };
    view.ending(() => api.finish(result));
  });
  view = createView(api, logic.scene, { hide: logic.hide, look: logic.look });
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
