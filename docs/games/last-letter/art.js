/** The little steam train and the land behind it, drawn for this game: flat shapes like an old travel poster. */
const wheel = (x, y, r) => `<g class="ll-wheel"><circle cx="${x}" cy="${y}" r="${r}" fill="#22313f"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#f2b84b"/><path d="M${x - r * 0.7} ${y}h${r * 1.4}M${x} ${y - r * 0.7}v${r * 1.4}" stroke="#22313f" stroke-width="${r * 0.2}"/><circle cx="${x}" cy="${y}" r="${r * 0.22}" fill="#22313f"/></g>`;
/** The engine looks to the left: the train travels that way, so its words can be read from left to right. */
export const engine = () => `<svg viewBox="0 0 190 130" class="ll-engine"><g class="ll-puffs" fill="#fff7e6"><circle cx="46" cy="14" r="9"/><circle cx="62" cy="2" r="12"/><circle cx="84" cy="-8" r="15"/></g>
  <path fill="#22313f" d="M4 104l20-18v24H4zM20 98h166v12H20z"/><path fill="#c8402f" d="M28 52h86v48H28z"/><path fill="#a42f22" d="M28 82h86v18H28z"/><ellipse cx="28" cy="76" rx="9" ry="25" fill="#f2b84b"/><ellipse cx="26" cy="76" rx="5" ry="17" fill="#22313f"/>
  <path fill="#22313f" d="M38 54l-5-32h26l-5 32z"/><path fill="#f2b84b" d="M30 16h32v9H30zM72 40h20v14H72zM106 50h6v50h-6z"/><path fill="#1f6f78" d="M112 24h66v76h-66z"/><path fill="#22313f" d="M104 14h82v11h-82z"/><path fill="#ffe9ae" d="M122 36h20v26h-20zM149 36h20v26h-20z"/>
  <g class="ll-driver"><circle cx="133" cy="52" r="8" fill="#e8b98c"/><path fill="#c8402f" d="M123 47q10-12 20 0z"/></g>${wheel(50, 108, 13)}${wheel(84, 108, 13)}${wheel(144, 102, 21)}<path d="M50 108h96" stroke="#dfe7e4" stroke-width="5" stroke-linecap="round"/></svg>`;
export const wheels = () => `<svg viewBox="0 0 100 26" class="ll-wheels">${wheel(22, 13, 12)}${wheel(78, 13, 12)}</svg>`;

const svg = (w, hh, inside) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}">${inside}</svg>\n`;
const tree = (x, y, s, c) => `<path fill="#6b4630" d="M${x - 3 * s} ${y - 12 * s}h${6 * s}v${14 * s}h${-6 * s}z"/><path fill="${c}" d="M${x} ${y - 62 * s}l${20 * s} ${30 * s}h${-9 * s}l${13 * s} ${22 * s}h${-48 * s}l${13 * s} ${-22 * s}h${-9 * s}z"/>`;
const house = (x, y, c, roof) => `<path fill="${c}" d="M${x} ${y - 30}h44v32h-44z"/><path fill="${roof}" d="M${x - 7} ${y - 28}l29-24 29 24z"/><path fill="#ffe9ae" d="M${x + 7} ${y - 20}h11v12H${x + 7}zM${x + 26} ${y - 20}h11v12h-11z"/>`;
/** Three strips that repeat, so the land can pass by for ever. Written to assets/ by tools/last-letter-card.js. */
export const LAND = {
  far: [900, 170, '<path fill="#9cc3bd" d="M0 170V96q75-62 150-20 50-76 130-20 60 42 110 6 80-66 170 0 60 40 120-8 70-44 130 18 50 30 90 24v74z"/><path fill="#fff7e6" d="M214 47q24-22 50-2-14 10-24 5-12 10-26-3zM476 38q22-14 44 0-14 11-24 4-9 8-20-4z"/>'],
  middle: [700, 130, `<path fill="#5f9a6a" d="M0 130V74q90-46 190-8 120 40 240-4 130-44 270 12v56z"/>${tree(70, 72, 0.9, "#2f6b55")}${tree(104, 70, 0.7, "#3c7d60")}${house(210, 78, "#f6e3bd", "#c8402f")}${tree(290, 86, 1, "#2f6b55")}${house(420, 74, "#e9c9a0", "#1f6f78")}${tree(500, 62, 0.8, "#3c7d60")}${tree(530, 64, 1, "#2f6b55")}${tree(640, 70, 0.75, "#3c7d60")}`],
  near: [300, 60, '<path fill="#d9a648" d="M0 20q75-12 150 0t150 0v40H0z"/><path fill="#8a5a33" d="M6 30h18v9H6zM46 30h18v9H46zM86 30h18v9H86zM126 30h18v9h-18zM166 30h18v9h-18zM206 30h18v9h-18zM246 30h18v9h-18zM286 30h14v9h-14zM0 30h4v9H0z"/><path fill="#44525c" d="M0 25h300v6H0z"/><g stroke="#8f6a22" stroke-width="3" stroke-linecap="round"><path d="M30 54l-3-8M36 54l2-9M180 52l-3-7M186 52l3-9"/></g><g fill="#c8402f"><circle cx="100" cy="50" r="4"/><circle cx="242" cy="52" r="4"/></g>']
};
export const landFile = (name) => svg(...LAND[name]);
