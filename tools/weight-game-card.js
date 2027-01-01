/** Draws the menu card of the Weight Game: the open dollhouse with the brass scale. Run: node tools/weight-game-card.js */
import fs from "node:fs";
import { standing, CLAY } from "../docs/games/weight-game/art.js";
const clay = (shape) => shape("") + shape(' fill="url(#wg-clay)"');
const box = (x, y, w, h, rx, fill) => clay((over) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"${over || ` fill="${fill}"`}/>`);
const brass = (d) => clay((over) => `<path d="${d}"${over || ' fill="#cf9f45"'}/>`);
fs.writeFileSync(new URL("../docs/games/weight-game/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260">${CLAY}<path fill="#f6c9a4" d="M0 0h400v260H0z"/><circle cx="346" cy="44" r="24" fill="#fff0c9"/>
${clay((over) => `<path d="M200 6L376 78H24z" stroke-linejoin="round"${over || ' fill="#c9584c" stroke="#c9584c" stroke-width="12"'}/>`)}${box(30, 74, 340, 178, 12, "#94604a")}
<rect x="42" y="84" width="102" height="156" rx="6" fill="#f3cfa6"/><rect x="150" y="84" width="100" height="156" rx="6" fill="#c9b7e0"/><rect x="256" y="84" width="102" height="156" rx="6" fill="#a9c9cf"/>
<path d="M42 214h102v26H42z" fill="#c98b6b"/><path d="M256 214h102v26H256z" fill="#a7a3a5"/><path d="M150 214h100v26H150z" fill="#b98a78"/>
${box(48, 142, 90, 8, 4, "#a8704c")}${box(262, 142, 90, 8, 4, "#8b6a55")}${standing("kettle", 1, 72, 143, 46)}${standing("apple", 1, 117, 143, 34)}${standing("fridge", 1, 66, 232, 74)}${standing("pumpkin", 1, 112, 234, 44)}
${standing("football", 1, 283, 143, 36)}${standing("paint-tin", 1, 329, 143, 44)}${standing("bicycle", 1, 306, 234, 84)}
<g>${brass("M138 206h124v9H138z")}${brass("M180 180h40l12 56h-64z")}${brass("M112 176h60q-4 16-20 17h-20q-16-1-20-17z")}${brass("M228 176h60q-4 16-20 17h-20q-16-1-20-17z")}${brass("M139 190h7v18h-7zM254 190h7v18h-7z")}${standing("teddy-bear", 1, 142, 178, 52)}${standing("watermelon", 1, 258, 178, 46)}
${clay((over) => `<circle cx="200" cy="144" r="42"${over || ' fill="#cf9f45"'}/>`)}<circle cx="200" cy="144" r="33" fill="#fff8ea"/><path d="M196 115h8" stroke="#6fb06b" stroke-width="8"/><path d="M176 138l4 2M224 138l-4 2M183 123l4 4M217 123l-4 4" stroke="#6b4a36" stroke-width="2.500"/><path d="M196 146l11-30 1 32z" fill="#e5695c" stroke="#3d2431" stroke-width="1.500"/><circle cx="200" cy="146" r="6" fill="#cf9f45" stroke="#7a5a22" stroke-width="2"/><path d="M188 155q12 10 24 0" fill="none" stroke="#3d2431" stroke-width="3" stroke-linecap="round"/>${box(160, 232, 80, 13, 6, "#80543a")}</g></svg>\n`);
