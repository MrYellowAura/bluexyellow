/** Draws the menu card of Popcorn. Run: node tools/popcorn-card.js */
import fs from "node:fs";
import { bowl, puff, PLACES } from "../docs/games/popcorn/art.js";
const pieces = PLACES.slice(0, 29).map(([x, y, turn, kind]) => `<g transform="translate(${x} ${y}) rotate(${turn})">${puff(kind)}</g>`).join("");
const inside = bowl().replace('<g class="pp-pieces"></g>', `<g>${pieces}</g>`).replace("<svg ", '<svg x="82" y="22" width="236" height="232" ');
const loose = [[62, 226, 20, 1, 0.5], [338, 232, 80, 2, 0.5], [92, 70, 50, 0, 0.42], [318, 92, 10, 3, 0.42], [352, 190, 130, 1, 0.36]].map(([x, y, r, k, s]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${puff(k)}</g>`).join("");
const curtain = (x) => Array.from({ length: 4 }, (_, i) => `<path fill="${i % 2 ? "#a91a2e" : "#7d1020"}" d="M${x + i * 11} 0h11v260h-11z"/>`).join("");
fs.writeFileSync(new URL("../docs/games/popcorn/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260"><defs><radialGradient id="hall" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#8f2230"/><stop offset=".6" stop-color="#4a0c18"/><stop offset="1" stop-color="#1d040a"/></radialGradient></defs><path fill="url(#hall)" d="M0 0h400v260H0z"/>${curtain(0)}${curtain(356)}<path fill="#d99a2b" d="M44 0h4v260h-4zM352 0h4v260h-4z"/><path fill="#ffdf9a" opacity=".16" d="M180 0h40l90 260H90z"/>${inside}${loose}</svg>\n`);
