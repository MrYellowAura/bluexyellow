/** Draws the menu card of Paint Together. Run: node tools/paint-together-card.js */
import fs from "node:fs";
const brush = (x, y, turn, c, dark) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path fill="${c}" d="M-9 0Q-14-20 0-40 14-20 9 0z"/><path fill="#c9d0cb" d="M-9 0H9L7 24H-7z"/><path fill="${dark}" d="M-7 24H7L4 112H-4z"/></g>`;
fs.writeFileSync(new URL("../docs/games/paint-together/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260"><path fill="#c3cec3" d="M0 0h400v260H0z"/><path fill="#d6ded4" d="M60 0h280l60 260H0z"/><path fill="#a5b3a6" d="M0 226h400v34H0z"/>
<g fill="#8d6238"><path d="M194 6h12v30h-12zM112 200h14l-22 60H88zM274 200h14l24 60h-16z"/></g><path fill="#4d5d52" opacity=".3" d="M88 38h232v172H88z"/><path fill="#fffefa" d="M84 30h232v172H84z"/>
<path fill="#f6c9a8" d="M92 38h216v96H92z"/><circle cx="226" cy="88" r="25" fill="#fff0c4"/><path fill="#7d9fb6" d="M92 134l44-58 30 34 24-22 40 46z"/><path fill="#93d6ea" d="M92 134h216v60H92z"/><path d="M206 146h42M198 158h58M212 170h30" stroke="#fff0c4" stroke-width="6" stroke-linecap="round"/>
<path fill="#c8432a" d="M120 152h62q-5 18-20 18h-22q-15 0-20-18z"/><path fill="#fffefa" d="M150 104v44h30z"/><path d="M149 100v52" stroke="#5b3524" stroke-width="4"/>
<path d="M246 134l22-46 14 22 12-20 14 44" fill="none" stroke="#0f766f" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/><path d="M96 182q50-18 104 0" fill="none" stroke="#c8432a" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>
<path fill="#a97c50" d="M70 202h260v13H70z"/><path fill="#d9b98f" d="M70 202h260v4H70z"/>${brush(88, 150, -118, "#c8432a", "#5b3524")}${brush(302, 128, 104, "#0f766f", "#5b3524")}</svg>\n`);
