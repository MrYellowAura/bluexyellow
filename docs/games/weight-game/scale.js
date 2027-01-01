/** The big old brass scale of the reveal: two pans, one dial with two needles. */
import { h, drawing } from "../../js/shared/dom.js";
import { standing } from "./art.js";

const brass = (shape) => `${shape.replace("/>", ' fill="#cf9f45"/>')}${shape.replace("/>", ' fill="url(#wg-clay)"/>')}`;
/** From far too light (-1) over perfect (0) to twice as heavy or more (1). The middle is shown larger, because small differences matter there. */
export function angleOf(part) { const x = Math.max(-1, Math.min(1, part)); return Math.sign(x) * Math.sqrt(Math.abs(x)) * 112; }
const on = (deg, far) => { const a = (deg - 90) * Math.PI / 180; return `${(300 + Math.cos(a) * far).toFixed(1)} ${(150 + Math.sin(a) * far).toFixed(1)}`; };
const arc = (from, to, far, color, width) => `<path d="M${on(from, far)}A${far} ${far} 0 ${to - from > 180 ? 1 : 0} 1 ${on(to, far)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="butt"/>`;
const needle = (who, color) => `<g class="wg-needle wg-${who}"><path d="M293 156L300 ${who === "me" ? 62 : 78}l7 ${who === "me" ? 94 : 78}z" fill="${color}" stroke="#3d2431" stroke-width="2.500" stroke-linejoin="round"/>${who === "me" ? "" : `<circle cx="300" cy="96" r="7" fill="#fff8ea" stroke="#3d2431" stroke-width="2.500"/>`}</g>`;

/** @param {{id:string, level?:number}[][]} loads what lies on the left (mine) and on the right (the friend's) pan */
export function createScale(loads) {
  const good = angleOf(0.02);
  const pan = (x, load, who) => `<g class="wg-pan wg-pan-${who}"><g class="wg-load">${load.map((t, i) => standing(t.id, t.level, x + (load.length > 2 ? (who === "me" ? -14 : 14) : 0) + (i - (load.length - 1) / 2) * (load.length > 2 ? 56 : 80), 266, load.length > 2 ? 56 : load.length > 1 ? 78 : 116)).join("")}</g>
    ${brass(`<path d="M${x - 104} 262h208q-14 40-70 42h-68q-56-2-70-42z"/>`)}${brass(`<rect x="${x - 110}" y="254" width="220" height="14" rx="7"/>`)}${brass(`<rect x="${x - 13}" y="300" width="26" height="36" rx="6"/>`)}</g>`;
  const ticks = Array.from({ length: 15 }, (_, i) => { const a = -112 + i * 16; return `<path d="M${on(a, 88)}L${on(a, i % 7 ? 80 : 74)}" stroke="#6b4a36" stroke-width="${i % 7 ? 2.5 : 4}"/>`; }).join("");
  const el = h("div.wg-scale", { role: "img", "aria-label": "A big brass scale" }, drawing(`<svg viewBox="0 0 600 420">
    ${brass('<path d="M84 334h432q16 0 16 14t-16 14H84q-16 0-16-14t16-14z"/>')}${brass('<path d="M236 250h128l34 130H202z"/>')}
    <rect x="150" y="376" width="300" height="34" rx="14" fill="#80543a"/><rect x="150" y="376" width="300" height="34" rx="14" fill="url(#wg-clay)"/>
    ${pan(112, loads[0], "me")}${pan(488, loads[1], "them")}
    ${brass('<circle cx="300" cy="150" r="128"/>')}<circle cx="300" cy="150" r="106" fill="#fff8ea" stroke="#9a7230" stroke-width="5"/>
    ${arc(-112, -good, 95, "#bcd8ea", 13)}${arc(good, 112, 95, "#f3b9a6", 13)}${arc(-good, good, 95, "#6fb06b", 17)}${ticks}
    <g font-family="system-ui,sans-serif" font-weight="700" font-size="16" fill="#5a3a2a" text-anchor="middle"><text x="238" y="206">light</text><text x="362" y="206">heavy</text></g>
    ${needle("them", "#a88fd2")}${needle("me", "#e5695c")}<circle cx="300" cy="150" r="15" fill="#cf9f45" stroke="#7a5a22" stroke-width="3"/><circle cx="296" cy="146" r="5" fill="#fff" opacity=".6"/>
    ${brass('<path d="M278 24q0-20 22-20t22 20z"/>')}</svg>`));
  const needles = { me: el.querySelector(".wg-needle.wg-me"), them: el.querySelector(".wg-needle.wg-them") };
  return { el, turn(who, degrees) { needles[who].setAttribute("transform", `rotate(${degrees.toFixed(2)} 300 150)`); } };
}
