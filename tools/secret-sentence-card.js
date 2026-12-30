/** Draws the menu card of Secret Sentence. Run: node tools/secret-sentence-card.js */
import fs from "node:fs";
// Letters are drawn as lines, so the card looks the same on every device.
const LETTER = { I: "M-9-15H9M-9 15H9M0-15V15", L: "M-9-15V15H11", O: "M0-16C-15-16-15 16 0 16S15-16 0-16Z", V: "M-12-15L0 15L12-15", E: "M10-15H-9V15H10M-9 0H6", Y: "M-12-15L0 1L12-15M0 1V15", U: "M-11-15V4Q-11 16 0 16T11 4V-15" };
const tile = (x, y, letter, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-23" y="-25" width="46" height="54" rx="8" fill="#0e3325" opacity=".5"/>` + (letter
  ? `<rect x="-23" y="-27" width="46" height="52" rx="8" fill="#b98548"/><rect x="-23" y="-27" width="46" height="47" rx="8" fill="#f3d199"/><path d="${LETTER[letter]}" transform="translate(0 -4)" fill="none" stroke="#3a2213" stroke-width="6.500"/>`
  : `<rect x="-23" y="-27" width="46" height="52" rx="8" fill="#6d4021"/><rect x="-23" y="-27" width="46" height="48" rx="8" fill="#9a6337"/>`) + "</g>";
const row = (y, text, from) => [...text].map((c, i) => (c === " " ? "" : tile(from + i * 51, y, c === "_" ? "" : c, ((i * 37) % 7) - 3))).join("");
let planks = "";
for (let i = 0; i < 6; i++) planks += `<path fill="${["#8a5530", "#93602f", "#7f4c29"][i % 3]}" d="M0 ${i * 44}h400v44H0z"/><path stroke="#5f3719" stroke-width="2" d="M0 ${i * 44}h400"/>`;
let dots = "";
for (let y = 34; y < 226; y += 12) for (let x = 34 + ((y / 12) % 2) * 6; x < 370; x += 12) dots += `<circle cx="${x}" cy="${Math.round(y)}" r="1"/>`;
fs.writeFileSync(new URL("../docs/games/secret-sentence/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260" stroke-linecap="round" stroke-linejoin="round">${planks}
<rect x="18" y="18" width="364" height="224" rx="22" fill="#5a3218"/><rect x="28" y="26" width="344" height="206" rx="15" fill="#1f5b46"/><g fill="#2d6f57">${dots}</g>
${row(80, "I", 98)}${row(80, "_O_E", 184)}${row(172, "YO_", 149)}
<g transform="translate(322 196) rotate(16)"><rect x="-23" y="-22" width="46" height="54" rx="8" fill="#0e3325" opacity=".5"/><rect x="-23" y="-27" width="46" height="52" rx="8" fill="#a5371f"/><rect x="-23" y="-27" width="46" height="47" rx="8" fill="#d2553a"/><path d="M-9-12Q-8-20 0-20T9-11Q9-5 0-1V3M0 11v.1" fill="none" stroke="#fff" stroke-width="6"/></g></svg>\n`);
