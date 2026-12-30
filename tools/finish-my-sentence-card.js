/** Draws the menu card of Finish My Sentence. Run: node tools/finish-my-sentence-card.js */
import fs from "node:fs";
import { pressed } from "../docs/games/finish-my-sentence/art.js";
const put = (id, x, y, s, turn) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${pressed(id).replace(/<\/?svg[^>]*>/g, "")}</g>`;
let checks = "", rows = "", rings = "";
for (let i = -7; i < 18; i++) checks += `M${i * 44} 0l260 260M${i * 44 + 260} 0l-260 260`;
for (let y = 74; y < 226; y += 26) rows += `M62 ${y}h126M212 ${y}h126`;
for (let y = 48; y < 226; y += 26) rings += `<path d="M190 ${y}q10-10 20 0" fill="none" stroke="#7b4d3d" stroke-width="5" stroke-linecap="round"/>`;
fs.writeFileSync(new URL("../docs/games/finish-my-sentence/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260"><path fill="#a9bca0" d="M0 0h400v260H0z"/><path d="${checks}" stroke="#fff" stroke-width="16" opacity=".16"/><rect x="34" y="28" width="332" height="212" rx="14" fill="#7b4d3d"/><path fill="#e6d3b0" d="M44 34h312v198H44z"/><path fill="#fdf6e6" d="M50 30h150v196H50z"/><path fill="#fff9ea" d="M200 30h150v196H200z"/><path fill="#5a3a20" opacity=".12" d="M186 30h28v196h-28z"/><path d="${rows}" stroke="#cbd9df" stroke-width="2"/>${rings}
<path d="M66 68q6-20 12 0t12 0 12 0 14-2M66 95q8-14 14 0t14 0 12-2 14 2 12-2" fill="none" stroke="#3f2f3b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g fill="#3f2f3b"><circle cx="146" cy="93" r="3.6"/><circle cx="158" cy="93" r="3.6"/><circle cx="170" cy="93" r="3.6"/></g>
<path d="M220 68q6-18 12 0t12 0 14-2 12 0" fill="none" stroke="#24507a" stroke-width="5" stroke-linecap="round"/><path d="M226 95q10-16 18 0t16 0 12-4 16 2 14-2" fill="none" stroke="#c2703a" stroke-width="5" stroke-linecap="round"/>${put("soft-and-honest", 62, 112, 0.92, -10)}${put("only-us", 224, 108, 1, 4)}<g transform="translate(286 196) rotate(-38)"><path d="M0-7h92l16 7-16 7H0z" fill="#2f5a7a"/><path d="M92-7l16 7-16 7z" fill="#f2cf73"/><path d="M12-7h8V7h-8z" fill="#f2cf73"/></g></svg>\n`);
