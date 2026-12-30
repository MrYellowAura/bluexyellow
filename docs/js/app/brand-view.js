/** The logo on the page, the picture for waiting, and the short meeting of the dolphin and the sunflower. */
import { h, drawing } from "../shared/dom.js";
import { mark, svg, wordmark, dolphin, sunflower, SYMBOL } from "../brand/art.js";
import { config } from "../config.js";

export const markPicture = () => drawing(svg(mark()), "mark");

/** Mark and name for the first screen. The heading keeps real text for screen readers. */
export function bigLogo() {
  const w = wordmark({ first: "var(--logo-first)", last: "var(--logo-last)", heart: "var(--logo-and)" });
  return h("h1.logo", { tabIndex: -1 }, markPicture(), drawing(svg(w.art, `0 0 ${Math.ceil(w.width)} ${w.height}`), "wordmark"), h("span.unseen", {}, config.name));
}
/** The dolphin swims around the sunflower. */
export const loader = () => drawing(svg(`<g transform="translate(50 50)"><g class="turn-slow">${sunflower(22)}</g></g><g class="swim"><g transform="translate(24 -8) scale(.52)">${dolphin("curve", { line: 5 })}</g></g>`, "-12 -12 124 124"), "loader");

const HEART = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 35C-6 17 8-1 20 11 32-1 46 17 20 35Z" fill="#EE7F98" stroke="#fff" stroke-width="2"/></svg>';
const MEETING_MS = 3000;
/** Plays once when both players are connected. It covers no control: clicks go through it. */
export function playMeeting() {
  document.querySelector(".meet")?.remove();
  const el = h("div.meet", { role: "status" }, h("div.meet-card", {},
    h("div.meet-stage", { "aria-hidden": "true" }, h("span.meet-flower", {}, drawing(SYMBOL.yellow)), h("span.meet-dolphin", {}, drawing(SYMBOL.blue)), [1, 2, 3, 4, 5].map(() => h("i.meet-heart", {}, drawing(HEART)))),
    h("p.meet-text", {}, config.tagline)));
  document.body.append(el);
  setTimeout(() => el.classList.add("leaving"), MEETING_MS - 350);
  setTimeout(() => el.remove(), MEETING_MS);
}
/** Waves, petals and bubbles behind the website. CSS hides and stops them during a game. */
export function scenery() {
  return h("div", { id: "scene", "aria-hidden": "true" }, [1, 2, 3, 4].map(() => h("i.petal")), [1, 2, 3, 4, 5].map(() => h("i.foam")), h("i.wave.far"), h("i.wave.near"));
}
