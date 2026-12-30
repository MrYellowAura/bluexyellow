/** Draws the menu card of Hide & Seek Mess from the objects of the game. Run: node tools/hide-seek-card.js */
import fs from "node:fs";
import { makeScene } from "../docs/games/hide-seek/layout.js";
import { MAPS } from "../docs/games/hide-seek/maps.js";
const scene = makeScene("toys", 77), { colors } = MAPS.toys, f = (n) => String(Math.round(n * 100) / 100);
let out = "";
for (const it of scene.items.filter((i) => i.x < 1500 && i.y < 1040)) {
  const lines = (extra, paint) => it.design.parts.map((p) => { const c = paint ?? colors[it.colors[p.color] ?? p.color];
    return p.width ? `<path d="${p.path}" fill="none" stroke="${c}" stroke-width="${p.width + extra}"/>` : `<path d="${p.path}" fill="${c}"${extra ? ` stroke="${c}" stroke-width="${extra}"` : ' stroke="#4a3550" stroke-width="1.300"'}/>`; }).join("");
  out += `<g transform="translate(${f(it.x)} ${f(it.y)})${it.flip ? " scale(-1 1)" : ""} rotate(${f(((it.flip ? -it.turn : it.turn) * 180) / Math.PI)}) scale(${f(it.size / 100)})">${lines(5, "#4a3550")}${lines(0)}</g>\n`;
}
// Two eyes look out of the mess, below a magnifying glass.
out += `<g transform="translate(715 470)"><path d="M120 128L262 276" stroke="#4a3550" stroke-width="66" stroke-linecap="round"/><path d="M128 136L258 272" stroke="#e8493f" stroke-width="40" stroke-linecap="round"/><circle r="186" fill="#4a3550"/><circle r="168" fill="#ffcb3d"/><circle r="138" fill="#4a3550"/>
<ellipse cx="-54" cy="-6" rx="46" ry="58" fill="#fff"/><ellipse cx="54" cy="-6" rx="46" ry="58" fill="#fff"/><circle cx="-38" cy="6" r="24" fill="#38304a"/><circle cx="70" cy="6" r="24" fill="#38304a"/><circle cx="-30" cy="-4" r="8" fill="#fff"/><circle cx="78" cy="-4" r="8" fill="#fff"/></g>`;
fs.writeFileSync(new URL("../docs/games/hide-seek/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 936" width="400" height="260" stroke-linecap="round" stroke-linejoin="round"><path fill="#f3d9a4" d="M0 0h1440v936H0z"/>\n${out}</svg>\n`);
