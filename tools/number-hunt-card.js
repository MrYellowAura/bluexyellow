/** Draws the menu card of Number Hunt from the art of the game. Run: node tools/number-hunt-card.js */
import fs from "node:fs";
import { scene } from "../docs/games/number-hunt/art.js";
let s = scene("host").replace('viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" class="nh-scene"', 'xmlns="http://www.w3.org/2000/svg" viewBox="172 34 458 298" width="400" height="260"');
s = s.replaceAll(/ class="[^"]*"/g, "");
const sign = (x, y, t, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-37" y="-27" width="74" height="54" rx="17" fill="#fffaf5"/><text text-anchor="middle" y="14" font-family="ui-rounded,'Nunito','Segoe UI',system-ui,sans-serif" font-weight="800" font-size="40" fill="#a93a5b">${t}</text></g>`;
s = s.replace("translate(190 272)", "translate(262 292) scale(1.25)").replace("translate(610 272)", "translate(540 292) scale(1.25)")
  .replace("translate(300 280) scale(.8)", "translate(345 306) scale(.7)").replace("translate(500 280) scale(.8)", "translate(458 306) scale(.7)")
  .replace("</svg>", sign(402, 120, "42", -7) + sign(402, 192, "?", 6) + "</svg>");
fs.writeFileSync(new URL("../docs/games/number-hunt/assets/card.svg", import.meta.url), s.replace(/\n\s*/g, "\n") + "\n");
