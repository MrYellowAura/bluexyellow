/**
 * The brand's own drawings as text. Used by the page and by tools/brand.js, which writes docs/brand/.
 * Rules for using them: BRAND.md. Everything here was drawn for this project.
 */
export const PALETTE = { blue: "#4A9FE0", lightBlue: "#DCEFFC", deepBlue: "#1F3F66", yellow: "#FFC93C", lightYellow: "#FFF5D6", brown: "#6B4A1E", cream: "#FFFCF3" };
const { blue, lightBlue, deepBlue, yellow, brown } = PALETTE;
const n = (v) => String(Math.round(v * 100) / 100);

/** A sunflower around 0,0. @param {number} r outer radius @param {{petals?:number, line?:number, seeds?:boolean, face?:boolean, one?:string}} [o] one: a single colour */
export function sunflower(r, { petals = 12, line = r * 0.09, seeds = true, face = false, one = "" } = {}) {
  const w = (r * 3.1) / petals, c = r * 0.43;
  const petal = `M0 ${n(-c * 0.7)}C${n(-w)} ${n(-r * 0.62)} ${n(-w * 0.75)} ${n(-r * 0.86)} 0 ${n(-r)}C${n(w * 0.75)} ${n(-r * 0.86)} ${n(w)} ${n(-r * 0.62)} 0 ${n(-c * 0.7)}Z`;
  const ring = (turn, fill, stroke) => Array.from({ length: petals }, (_, i) => `<path transform="rotate(${n(((i + turn) * 360) / petals)})" d="${petal}" fill="${fill}"${stroke}/>`).join("");
  if (one) return `${ring(0, one, "")}<circle r="${n(c * 1.2)}" fill="#000"/>`;
  const edge = line ? ` stroke="${brown}" stroke-width="${n(line)}" stroke-linejoin="round"` : "";
  const dots = seeds ? [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.047) * c * 0.5, Math.sin(i * 1.047) * c * 0.5])].map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(c * 0.11)}" fill="${yellow}"/>`).join("") : "";
  const smile = face ? `<g fill="none" stroke="#FFF5D6" stroke-width="${n(c * 0.15)}" stroke-linecap="round"><path d="M${n(-c * 0.38)} ${n(-c * 0.2)}v.1M${n(c * 0.38)} ${n(-c * 0.2)}v.1" stroke-width="${n(c * 0.24)}"/><path d="M${n(-c * 0.34)} ${n(c * 0.22)}q${n(c * 0.34)} ${n(c * 0.36)} ${n(c * 0.68)} 0"/></g>` : "";
  return `${ring(0.5, "#F2A81D", edge)}${ring(0, yellow, edge)}<circle r="${n(c)}" fill="${brown}"/>${face ? smile : dots}`;
}

/** The dolphin that jumps in a curve, in a space of 100 x 100. Its open side holds the flower. */
const CURVE = {
  body: "M13 73C8 46 22 18 50 11C66 7 80 12 87 24C89 28 93 32 97 38C99 42 96 45 92 44C86 43 82 41 77 38C66 30 50 29 38 39C28 47 23 60 21 73Z",
  back: "M33 19C32 11 27 5 19 3C31 -1 45 3 52 11Z",
  flipper: "M66 32C66 41 60 48 51 50C51 42 52 36 55 31Z",
  tail: "M17 69C15 77 9 82 1 83C5 88 13 88 18 84C22 89 30 91 36 88C29 84 24 78 21 70Z",
  belly: "M92 44C86 43 82 41 77 38C66 30 50 29 38 39C33 43 29 49 26 55C30 38 46 25 63 26C75 27 82 37 92 44Z"
};
/** The dolphin alone, a compact jump for small signs. */
const JUMP = {
  body: "M15 74C16 50 28 26 54 21C69 18 80 25 85 36C88 40 94 43 98 48C100 52 97 55 92 54C87 54 83 54 78 53C64 50 48 55 36 64C30 69 26 73 23 78Z",
  back: "M37 30C38 20 35 12 28 6C41 6 54 12 59 22Z",
  flipper: "M66 51C68 61 64 70 55 75C52 67 51 60 53 53Z",
  tail: "M18 72C14 77 8 79 1 77C3 84 9 88 16 87C17 92 22 97 29 97C28 90 27 83 25 75Z",
  belly: "M92 54C87 54 83 54 78 53C64 50 48 55 36 64C42 52 54 44 67 44C78 44 83 51 92 54Z"
};
const EYE = { curve: [80, 27], jump: [77, 37] };

/** @param {"curve"|"jump"} kind @param {{line?:number, one?:string, simple?:boolean}} [o] */
export function dolphin(kind, { line = 3.4, one = "", simple = false } = {}) {
  const p = kind === "curve" ? CURVE : JUMP, [ex, ey] = EYE[kind];
  if (one) return `<path d="${p.tail}${p.back}" fill="${one}"/><path d="${p.body}" fill="${one}"/><path d="${p.flipper}" fill="${one}"/><circle cx="${ex}" cy="${ey}" r="3.2" fill="#000"/>`;
  const edge = `stroke="${deepBlue}" stroke-width="${line}" stroke-linejoin="round"`;
  return `<g fill="${blue}" ${edge}><path d="${p.tail}"/><path d="${p.back}"/><path d="${p.body}"/></g>${simple ? "" : `<path d="${p.belly}" fill="${lightBlue}"/>`}<path d="${p.flipper}" fill="${blue}" ${edge}/><circle cx="${ex}" cy="${ey}" r="${simple ? 4 : 3}" fill="${deepBlue}"/>${simple ? "" : `<path d="M${ex + 4} ${ey + 9}q4 3 8 3" fill="none" stroke="${deepBlue}" stroke-width="2.200" stroke-linecap="round"/><ellipse cx="${ex - 2}" cy="${ey + 8}" rx="3.600" ry="2.200" fill="#F7A8B8"/>`}`;
}

/** The mark: the dolphin jumps around the sunflower. */
export const mark = ({ small = false } = {}) => `<g transform="translate(58 65)">${small ? sunflower(27, { petals: 8, line: 0, seeds: false }) : sunflower(27, { line: 1.9 })}</g>${dolphin("curve", { line: small ? 3 : 3.4, simple: small })}`;
/** One colour. The dark parts are cut out with a mask, so it works on every background. */
export const oneColor = (id = "cut") => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-6" y="-6" width="112" height="112"><g transform="translate(58 65)">${sunflower(26, { petals: 10, one: "#fff" })}<circle r="9" fill="#fff"/></g><g stroke="#000" stroke-width="5">${dolphin("curve", { one: "#fff" })}</g>${dolphin("curve", { one: "#fff" })}</mask><path d="M-6-6H106V106H-6Z" fill="currentColor" mask="url(#${id})"/>`;

export const VIEW = "-4 -4 108 108";
export const svg = (inside, view = VIEW, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}"${extra}>${inside}</svg>`;
/** The sign of a player. */
export const SYMBOL = {
  blue: svg(dolphin("jump")),
  yellow: svg(`<g transform="translate(50 50)">${sunflower(48, { petals: 11, line: 2.6, face: true })}</g>`)
};

// ---- the name in our own round letters --------------------------------
// Every letter is one round line. Small letters are 40 high, with the base line at 0. [width, path]
const round = (x) => `M${x + 36}-20a18 18 0 1 0-36 0 18 18 0 1 0 36 0`;
const LETTERS = {
  S: [44, "M38-50C34-60 8-62 7-46 6-30 40-36 40-17 40 1 10 3 4-10"], D: [50, "M6-58V-2H20C52-2 52-58 20-58Z"],
  u: [38, "M3-38V-18C3 4 35 4 35-18M35-38V-2"], n: [38, "M3-2V-38M3-22C3-44 35-44 35-22V-2"], f: [28, "M26-60C14-64 11-56 11-48V-2M1-37H23"], l: [10, "M5-62V-2"],
  o: [40, round(2)], w: [54, "M3-38L15-2 27-34 39-2 51-38"], e: [40, "M3-20H38C38-44 3-46 3-20 3 3 28 4 36-8"], r: [26, "M3-2V-38M3-20C4-34 13-39 24-37"],
  s: [30, "M27-31C22-41 4-40 5-29 6-19 28-22 27-10 26 2 6 1 3-8"], a: [40, `${round(1)}M37-38V-2`], d: [40, `${round(1)}M37-62V-2`],
  p: [42, `${round(4)}M4-38V18`], h: [38, "M3-62V-2M3-22C3-44 35-44 35-22V-2"], i: [10, "M5-38V-2M5-55v.1"], " ": [16, ""]
};
/** @returns {{width:number, art:string}} */
export function word(text, gap = 11) {
  let x = 0, art = "";
  for (const c of text) { const [w, d] = LETTERS[c]; if (d) art += `<path transform="translate(${x} 0)" d="${d}"/>`; x += w + gap; }
  return { width: x - gap, art };
}
/** "Sunflowers and Dolphins" in one or two lines. @returns {{width:number, height:number, art:string}} */
export function wordmark({ lines = 2, first = brown, last = deepBlue, heart = "#D9607C" } = {}) {
  const a = word("Sunflowers"), b = word("Dolphins"), and = word("and", 9);
  const g = (w, x, y, color, scale = 1, stroke = 9) => `<g transform="translate(${n(x)} ${n(y)}) scale(${scale})" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${w.art}</g>`;
  if (lines === 1) return { width: a.width + b.width + and.width * 0.7 + 60, height: 92, art: g(a, 5, 68, first) + g(and, a.width + 33, 68, heart, 0.7, 10) + g(b, a.width + and.width * 0.7 + 58, 68, last) };
  const second = and.width * 0.62 + 24 + b.width, wide = Math.max(a.width, second);
  return { width: wide + 12, height: 172, art: g(a, 6 + (wide - a.width) / 2, 68, first) + g(and, 6 + (wide - second) / 2, 148, heart, 0.62, 11) + g(b, 6 + (wide - second) / 2 + and.width * 0.62 + 24, 148, last) };
}
