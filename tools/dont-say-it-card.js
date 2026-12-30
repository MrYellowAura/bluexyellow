/** Draws the menu card of Don't Say It. Run: node tools/dont-say-it-card.js */
import fs from "node:fs";
import { parrot, puppet } from "../docs/games/dont-say-it/art.js";
const put = (svg, x, y, w, hh) => svg.replace("<svg", `<svg x="${x}" y="${y}" width="${w}" height="${hh}"`);
let rays = "";
for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, b = a + Math.PI / 16, p = (t) => `${Math.round(200 + Math.cos(t) * 340)} ${Math.round(120 + Math.sin(t) * 340)}`; rays += `M200 120L${p(a)}L${p(b)}z`; }
const curtain = (x) => Array.from({ length: 3 }, (_, i) => `<path fill="${i % 2 ? "#b51a40" : "#d8264f"}" d="M${x + i * 14} 0h14v260h-14z"/>`).join("");
fs.writeFileSync(new URL("../docs/games/dont-say-it/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260"><path fill="#18b5ac" d="M0 0h400v260H0z"/><path fill="#ffd95c" d="${rays}"/><circle cx="200" cy="120" r="120" fill="#fff" opacity=".35"/>${curtain(0)}${curtain(358)}<path d="M44 0v260M356 0v260" stroke="#ffc83d" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 11"/>
${put(puppet("talk"), 44, 72, 112, 158)}${put(puppet("think"), 258, 82, 106, 150)}${put(parrot(3), 122, 10, 160, 202)}<path fill="#241a44" d="M0 222h400v38H0z"/><g transform="rotate(-3 200 224)"><rect x="112" y="198" width="176" height="48" rx="10" fill="#fffdf6" stroke="#241a44" stroke-width="6"/><path d="M134 214h30v16h-30zM172 214h52v16h-52zM232 214h34v16h-34z" fill="#d8264f"/><path d="M130 222h140" stroke="#fffdf6" stroke-width="4"/></g></svg>\n`);
