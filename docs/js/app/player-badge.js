/** The small sign for a player. The host is a circle and the guest is a square, so colour is not the only difference. */
import { h } from "../shared/dom.js";

export function badge(role, name, { online = true } = {}) {
  const first = [...(name ?? "?")][0]?.toUpperCase() ?? "?";
  return h("span.badge." + role, { class: online ? "" : "offline", "aria-hidden": "true" }, h("span", {}, first));
}
/** The string between two players: straight when connected, loose when not. */
export function string(connected) {
  return h("span.string", { class: connected ? "tight" : "loose", role: "img", "aria-label": connected ? "Connected" : "Not connected" });
}
