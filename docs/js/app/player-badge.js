/** The sign of a player: the symbol together with the colour, so colour is never the only difference. */
import { h, drawing, nameOf } from "../shared/dom.js";
import { SYMBOL } from "../brand/art.js";
import { ROLES } from "../lobby/colors.js";

/** @param {import("../lobby/colors.js").Color} color */
export function badge(color, { online = true } = {}) {
  return h("span.badge." + color, { class: online ? "" : "offline", title: `${ROLES[color].name}, ${ROLES[color].symbol}`, "aria-hidden": "true" }, drawing(SYMBOL[color]));
}
/** A name with its sign, inside a sentence. */
export const who = (color, name) => h("span.who." + color, {}, badge(color), nameOf(name));
/** The water between two players: a wave when connected, broken when not. */
export function string(connected) {
  return h("span.string", { class: connected ? "tight" : "loose", role: "img", "aria-label": connected ? "Connected" : "Not connected" });
}
