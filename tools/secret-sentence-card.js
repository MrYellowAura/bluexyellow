/** Draws the menu card of Secret Sentence. Run: node tools/secret-sentence-card.js */
import fs from "node:fs";
// Letters are drawn as lines, so the card looks the same on every device.
const LETTER = { I: "M-9-15H9M-9 15H9M0-15V15", L: "M-9-15V15H11", O: "M0-16C-15-16-15 16 0 16S15-16 0-16Z", V: "M-12-15L0 15L12-15", E: "M10-15H-9V15H10M-9 0H6", Y: "M-12-15L0 1L12-15M0 1V15", U: "M-11-15V4Q-11 16 0 16T11 4V-15" };
const HEART = "M0 11C-16 1-9-11 0-5 9-11 16 1 0 11Z";
const box = (dark, light, inner) => `<rect x="-23" y="-25" width="46" height="54" rx="13" fill="#d98495" opacity=".6"/><rect x="-23" y="-27" width="46" height="52" rx="13" fill="${dark}"/><rect x="-23" y="-27" width="46" height="47" rx="13" fill="${light}"/>${inner}`;
const tile = (x, y, letter, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})">` + (letter
  ? box("#ecc48e", "#fff1d8", `<path d="${LETTER[letter]}" transform="translate(0 -4) scale(.92)" fill="none" stroke="#4a2a1f" stroke-width="7"/>`)
  : box("#56301f", "#84503a", `<path d="${HEART}" transform="translate(0 -4)" fill="#a56a4c"/>`)) + "</g>";
const row = (y, text, from) => [...text].map((c, i) => (c === " " ? "" : tile(from + i * 51, y, c === "_" ? "" : c, ((i * 37) % 7) - 3))).join("");
let cloth = "", dots = "";
for (let i = 0; i < 8; i++) cloth += `<path d="M${i * 56} 0h28v260h-28z"/><path d="M0 ${i * 56}h400v28H0z"/>`;
for (let y = 36; y < 230; y += 22) for (let x = 40 + ((y / 22) % 2 > 1 ? 11 : 0); x < 366; x += 22) dots += `<circle cx="${x}" cy="${y}" r="3"/>`;
fs.writeFileSync(new URL("../docs/games/secret-sentence/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260" stroke-linecap="round" stroke-linejoin="round"><path fill="#bfe3d6" d="M0 0h400v260H0z"/><g fill="#fff" opacity=".55">${cloth}</g>
<rect x="16" y="16" width="368" height="228" rx="38" fill="#e58fa0"/><rect x="20" y="20" width="360" height="220" rx="34" fill="#fffaf2"/><rect x="30" y="30" width="340" height="200" rx="26" fill="#f9c3cb"/><g fill="#fbd3d9">${dots}</g>
${row(82, "I", 98)}${row(82, "_O_E", 184)}${row(170, "YO_", 149)}
<g transform="translate(322 178) rotate(14)"><path d="${HEART}" transform="scale(3)" fill="#d6486a" stroke="#fffaf2" stroke-width="2"/><path d="M-9-11Q-8-19 0-19T9-10Q9-4 0 0V4M0 13v.1" fill="none" stroke="#fff" stroke-width="6"/></g></svg>\n`);
