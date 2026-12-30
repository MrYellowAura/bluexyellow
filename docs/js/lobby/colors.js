/**
 * The two roles of this website [LOCKED]: the girl is blue with the dolphin, the boy is yellow with the sunflower.
 * Pure rules, used by the host. Stats never depend on the colour, only on the username.
 *
 * @typedef {"blue"|"yellow"} Color
 * @typedef {"host"|"guest"} Role
 */
export const ROLES = {
  blue: { name: "Blue", who: "girl", symbol: "dolphin" },
  yellow: { name: "Yellow", who: "boy", symbol: "sunflower" }
};
/** @returns {c is Color} */
export const isColor = (c) => c === "blue" || c === "yellow";
/** @param {Color} c @returns {Color} */
export const otherColor = (c) => (c === "blue" ? "yellow" : "blue");
/** The guest always gets the other colour. @param {Color} host */
export const colorsFor = (host) => ({ host, guest: otherColor(host) });
export const areColors = (c) => isColor(c?.host) && c.guest === otherColor(c.host);

/**
 * One step of a swap. The asking player cannot answer their own request.
 * @param {{screen:string, colors:{host:Color,guest:Color}, swap:Role|null}} state
 * @param {Role} who @param {"ask"|"cancel"|"yes"|"no"} what
 * @returns {{colors:object, swap:Role|null}|null} null when nothing changes
 */
export function swapStep({ screen, colors, swap }, who, what) {
  if (screen !== "menu") return null;
  const swapped = { colors: { host: colors.guest, guest: colors.host }, swap: null };
  const waiting = swap !== null && swap !== who;
  // Both asked at the same moment: both want it.
  if (what === "ask") return waiting ? swapped : swap === who ? null : { colors, swap: who };
  if (what === "cancel") return swap === who ? { colors, swap: null } : null;
  if (what === "yes" && waiting) return swapped;
  if (what === "no" && waiting) return { colors, swap: null };
  return null;
}
