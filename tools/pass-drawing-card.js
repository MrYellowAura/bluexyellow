/** Draws the menu card of Pass the Drawing. Run: node tools/pass-drawing-card.js */
import fs from "node:fs";
let dots = "";
for (let y = 12; y < 260; y += 24) for (let x = 12; x < 400; x += 24) dots += `<circle cx="${x}" cy="${y}" r="3"/>`;
const page = (x, y, turn, tape, inside) => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-88" y="-66" width="176" height="138" rx="5" fill="#b87a90" opacity=".45"/><rect x="-88" y="-70" width="176" height="138" rx="5" fill="#fffdf8"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${inside}</g><path d="M-30-82h60l-4 7 4 7h-60l4-7z" fill="${tape}"/></g>`;
const cat = `<g stroke="#3b3355" stroke-width="4"><path fill="#ffb35c" d="M-38 50q-6-44 18-48l-4-26 16 12h18l16-12-4 26q24 4 18 48z"/><path d="M-12 0v5M10 0v5M-5 12q4 5 8 0M38 46q26 2 22-28"/></g>
<g stroke="#e5383b" stroke-width="5"><path d="M-22-30q22-34 44 0" /><path d="M-26-29h52"/></g><g stroke="#2f8fe0" stroke-width="5"><path d="M-70 30q8-10 16 0t16 0M-74-20l8-12 8 12z"/></g><path stroke="#ffcb3b" stroke-width="6" d="M62-40v.1M46-50l-4-6M78-50l4-6M62-58v-7"/>`;
const boat = `<g stroke="#2946b8" stroke-width="5"><path fill="#7fd8f2" d="M-80 34q13-12 27 0t27 0 27 0 27 0 27 0 25 0v28h-160z"/></g><g stroke="#3b3355" stroke-width="4"><path fill="#a86be0" d="M-40 16h78l-14 20h-50z"/><path fill="#ffe14d" d="M0-46v56h34z"/><path fill="#ff9fc3" d="M-6-34v44h-26z"/><path d="M-3-48v62"/></g><g stroke="#4caf50" stroke-width="5"><path d="M52-34q8-10 16 0M42-22q6-8 12 0"/></g>`;
const arrow = (d, head) => `<path d="${d}" fill="none" stroke="#6c4bd1" stroke-width="11" stroke-linecap="round"/><path d="${head}" fill="none" stroke="#6c4bd1" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`;
const crayon = (x, y, turn, c, dark) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path fill="${c}" d="M-9-26l5-16h8l5 16v52H-9z"/><path fill="${dark}" d="M-9-18H9v6H-9zM-9 12H9v6H-9z"/></g>`;
fs.writeFileSync(new URL("../docs/games/pass-drawing/assets/card.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260"><path fill="#fbe0e4" d="M0 0h400v260H0z"/><g fill="#f8cfd8">${dots}</g>
${page(108, 112, -6, "#ffcb3b", cat)}${page(294, 146, 5, "#7fd8c4", boat)}
${arrow("M150 34Q210 8 262 44", "M262 22v22h-22")}${arrow("M252 238Q196 258 142 220", "M142 242v-22h22")}${crayon(40, 226, 62, "#e5383b", "#a81e32")}${crayon(84, 238, 78, "#4caf50", "#1b7340")}</svg>\n`);
