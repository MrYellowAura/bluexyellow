/** Draws the menu card of Paint Together: a painting for two on a light easel. Run: node tools/paint-together-card.js */
import fs from "node:fs";
import { paintingOf } from "../docs/games/paint-together/paintings/index.js";

const painting = paintingOf("dolphin-meets-sunflower");
const shapes = painting.steps.flat().map(([, s]) => s).join("");
const brush = (x, y, turn, c) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path fill="${c}" d="M-11 0Q-16-22 0-44 16-22 11 0z"/><path fill="#fff4e0" d="M-11 0H11L9 24H-9z"/><path fill="#dba670" d="M-9 24H9L5 104Q0 112-5 104z"/></g>`;
let dots = "";
for (let y = 0; y < 13; y++) for (let x = 0; x < 19; x++) dots += `<circle cx="${x * 22 + (y % 2) * 11}" cy="${y * 22}" r="3"/>`;
fs.writeFileSync(new URL("../docs/games/paint-together/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260"><path fill="#ffd9d6" d="M0 0h400v260H0z"/><g fill="#fff0e8">${dots}</g>
<g fill="#dba670"><path d="M193 4h14v30h-14zM112 214h16l-18 46H90zM272 214h16l22 46h-20z"/></g><rect x="70" y="22" width="260" height="194" rx="16" fill="#fff"/><clipPath id="card-page"><rect x="78" y="30" width="244" height="178" rx="10"/></clipPath>
<g clip-path="url(#card-page)"><g transform="translate(78 27) scale(.2035)"><path fill="${painting.paper}" d="M0 0h1200v900H0z"/>${shapes}</g></g><rect x="60" y="212" width="280" height="14" rx="7" fill="#dba670"/><rect x="60" y="212" width="280" height="5" rx="2.5" fill="#f6dcb8"/>${brush(52, 150, -24, "#4a9fe0")}${brush(350, 150, 24, "#ffc93c")}</svg>\n`);
