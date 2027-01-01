/** The bowl, the popcorn and the cinema, drawn for this game. */
import { seeded } from "../../js/shared/random.js";
import { MOST } from "./risk.js";

const PUFFS = [
  [[-15, -7, 17], [13, -11, 18], [-5, 13, 17], [18, 10, 14]],
  [[-17, 4, 16], [0, -15, 18], [17, 2, 17], [1, 14, 14]],
  [[-12, -12, 15], [12, -9, 19], [-15, 9, 16], [9, 14, 16]],
  [[0, -14, 16], [-17, -2, 15], [16, -3, 16], [-8, 14, 16], [11, 13, 14]]
];
/** One piece of popcorn around 0,0. */
export const puff = (k) => {
  const c = PUFFS[k % PUFFS.length], all = (grow, x, y, fill) => `<g fill="${fill}">${c.map(([a, b, r]) => `<circle cx="${a + x}" cy="${b + y}" r="${r + grow}"/>`).join("")}</g>`;
  return `${all(3, 0, 0, "#9a5a1c")}${all(0, 0, 0, "#ffd98a")}${all(-3.500, -2, -3, "#fff8e2")}<path d="M-7 1q6-7 13 0-2 8-8 7-6-1-5-7z" fill="#c8761f"/><path d="M${c[1][0] - 6} ${c[1][1] - 7}q5-4 9 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
};

/** Where every piece lies: first inside the glass, then a heap that becomes alarmingly high. Same places on both devices. */
const ROWS = [[448, 4, 64], [404, 5, 64], [358, 5, 70], [312, 6, 68], [268, 5, 66], [226, 4, 64], [186, 3, 62], [148, 3, 50], [112, 2, 48], [78, 1, 0]];
export const PLACES = (() => {
  const random = seeded("one bowl of popcorn"), list = [];
  for (const [y, count, gap] of ROWS) {
    const row = Array.from({ length: count }, (_, i) => [300 + (i - (count - 1) / 2) * gap + (random() - 0.5) * 12, y + (random() - 0.5) * 12, Math.round(random() * 360), Math.floor(random() * 4)]);
    while (row.length) list.push(row.splice(Math.floor(random() * row.length), 1)[0]);
  }
  return list.slice(0, MOST);
})();

const GOLD = '<linearGradient id="pp-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a86a16"/><stop offset=".25" stop-color="#ffe08a"/><stop offset=".55" stop-color="#d99a2b"/><stop offset=".8" stop-color="#ffdf8e"/><stop offset="1" stop-color="#8f5410"/></linearGradient>';
/** The glass bowl. The pieces go into .pp-pieces, between the back and the front of the glass. */
export const bowl = () => `<svg viewBox="0 0 600 560" class="pp-svg" role="img" aria-label="A glass bowl of popcorn"><defs>${GOLD}
  <linearGradient id="pp-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".16" stop-color="#ffd9c0" stop-opacity=".1"/><stop offset=".8" stop-color="#ffd9c0" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".34"/></linearGradient>
  <radialGradient id="pp-light"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".55"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="300" cy="300" rx="300" ry="250" fill="url(#pp-light)"/><ellipse cx="300" cy="530" rx="190" ry="20" fill="#000" opacity=".4"/>
  <g class="pp-bowl"><path d="M98 322Q104 470 186 494H414Q496 470 502 322Z" fill="#4a0d16" opacity=".72"/><ellipse cx="300" cy="322" rx="202" ry="20" fill="#2b060c" opacity=".7"/>
  <g class="pp-pieces"></g>
  <path d="M98 322Q104 470 186 494H414Q496 470 502 322Q300 352 98 322Z" fill="url(#pp-glass)"/><path d="M122 350q8 80 52 118" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/><path d="M472 352q-4 42-20 72" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/>
  <path d="M94 318Q300 356 506 318L504 336Q300 374 96 336Z" fill="url(#pp-gold)" stroke="#6b3a08" stroke-width="2"/>
  <path d="M176 488H424L440 528Q300 544 160 528Z" fill="url(#pp-gold)" stroke="#6b3a08" stroke-width="3"/><g fill="#a3142b"><path d="M206 491h26l-5 42-32-3zM262 491h28v44h-32zM316 491h28l6 42-32 2zM372 491h26l13 36-31 5z"/></g></g>
  <g class="pp-air"></g></svg>`;

const SVG = "http://www.w3.org/2000/svg";
/** A piece at its place. The outer group is the place, the inner one is moved by the animations. */
export function pieceAt(index) {
  const [x, y, turn, kind] = PLACES[Math.min(index, PLACES.length - 1)], place = document.createElementNS(SVG, "g"), body = document.createElementNS(SVG, "g");
  place.setAttribute("transform", `translate(${x} ${y}) rotate(${turn})`);
  body.innerHTML = puff(kind);
  const move = document.createElementNS(SVG, "g");
  // The animation moves straight down, so it must be outside the turned group.
  move.append(place); place.append(body); move.setAttribute("class", "pp-piece");
  return move;
}
/** Where a piece flies when the bowl overflows: to the floor, left and right. */
export const flight = (index) => { const random = seeded("flight " + index), side = index % 2 ? 1 : -1, [x, y] = PLACES[Math.min(index, PLACES.length - 1)]; return { x: Math.round(300 + side * (60 + random() * 250) - x), y: Math.round(500 + random() * 44 - y), up: Math.round(60 + random() * 170), turn: Math.round((random() - 0.5) * 900), wait: Math.round(random() * 260) }; };
