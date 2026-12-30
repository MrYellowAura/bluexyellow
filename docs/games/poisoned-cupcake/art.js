/** The bakery and its cupcakes, drawn for this game. Every cupcake has its own colour, icing and topping. */
const ICING = [["pink", "#ffb3cf", "#f283ab"], ["mint", "#b9ecd6", "#7fcfb0"], ["lemon", "#ffeb9c", "#f2c95a"], ["lilac", "#d9c4f7", "#b192e3"], ["blue", "#b8dcf8", "#7db4e2"], ["peach", "#ffcfad", "#f3a173"], ["chocolate", "#b9835f", "#8a583a"]];
const TOPS = {
  cherry: '<path d="M61 27q3-12 14-15" fill="none" stroke="#6c8f4b" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="31" r="9" fill="#e2445c"/><circle cx="57" cy="28" r="2.6" fill="#ffd4da"/>',
  strawberry: '<path d="M48 25q12-7 24 0-1 15-12 20-11-5-12-20z" fill="#ef5367"/><path d="M50 24l10-8 10 8-10 5z" fill="#77b65e"/><g fill="#ffe7a8"><circle cx="55" cy="33" r="1.4"/><circle cx="64" cy="32" r="1.4"/><circle cx="60" cy="38" r="1.4"/></g>',
  heart: '<path d="M60 43C38 29 48 12 60 23c12-11 22 6 0 20z" fill="#ff5f8c"/><path d="M51 24q3-4 6-1" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  star: '<path d="M60 11l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd24d" stroke="#e0a526" stroke-width="2" stroke-linejoin="round"/>',
  candle: '<path d="M55 18h10v26H55z" fill="#8fd0f2"/><path d="M55 25l10-5v6l-10 5zM55 36l10-5v6l-10 5z" fill="#fff"/><path d="M60 3q8 9 0 14-8-5 0-14z" fill="#ffb03b"/>',
  sprinkles: '<g stroke-width="4" stroke-linecap="round"><path d="M46 34l6-3" stroke="#5ab0ea"/><path d="M58 23l5 4" stroke="#ffd24d"/><path d="M70 33l5 4" stroke="#7bc96f"/><path d="M57 37l6-2" stroke="#ff6f91"/><path d="M37 47l5 3" stroke="#a884e6"/><path d="M80 47l-6 3" stroke="#ff9f5a"/></g>',
  flower: '<g fill="#fff"><circle cx="60" cy="20" r="7"/><circle cx="70" cy="28" r="7"/><circle cx="66" cy="39" r="7"/><circle cx="54" cy="39" r="7"/><circle cx="50" cy="28" r="7"/></g><circle cx="60" cy="30" r="6.5" fill="#ffc94d"/>'
};
const TOP_NAMES = Object.keys(TOPS);
const MARKS = ["", '<g fill="#fff" opacity=".85"><circle cx="38" cy="98" r="3"/><circle cx="60" cy="104" r="3"/><circle cx="82" cy="98" r="3"/></g>', '<path d="M32 92l9 6 9-6 10 6 10-6 9 6 9-6" fill="none" stroke="#fff" stroke-width="3.4" opacity=".85" stroke-linejoin="round"/>'];
const icing = (i) => ICING[i % ICING.length], topping = (i) => TOP_NAMES[(i * 3 + Math.floor(i / 7) * 2) % TOP_NAMES.length];
/** For screen readers and the end screen: "the pink cupcake with a cherry". */
export const nameOfCupcake = (i) => { const t = topping(i); return `the ${icing(i)[0]} cupcake with ${t === "sprinkles" ? t : (/^[aeiou]/.test(t) ? "an " : "a ") + t}`; };

/** The inside of one cupcake, in a box of 120 × 124. */
export function cupcakeShapes(i) {
  const [, light, dark] = icing(i), cup = ["#f7efe4", "#ffd9e4", "#d6eefc"][Math.floor(i / 7) % 3], fold = ["#d9c8b1", "#eea9bf", "#9ccbe8"][Math.floor(i / 7) % 3];
  return `<path d="M25 72h70l-10 42q-25 8-50 0z" fill="${cup}"/><path d="M37 76l6 39M49 77l3 41M60 77v41M71 77l-3 41M83 76l-6 39" stroke="${fold}" stroke-width="3" stroke-linecap="round"/>${MARKS[Math.floor(i / 7) % 3]}
  <path d="M18 72c-5-13 6-20 14-18-3-12 8-17 15-14 1-10 25-10 26 0 8-3 18 3 15 14 8-2 19 5 14 18-6 11-20 5-23 2-6 9-16 7-19 1-4 7-15 7-19-1-5 5-18 8-23-2z" fill="${light}"/>
  <path d="M33 55q26 14 54 0M22 69q10 6 18-1 10 11 20 1 11 10 20-1 9 7 18 1" fill="none" stroke="${dark}" stroke-width="3.4" stroke-linecap="round" opacity=".75"/><path d="M30 61q2-5 7-5M49 45q3-4 8-4" stroke="#fff" stroke-width="3.6" stroke-linecap="round" fill="none" opacity=".9"/>${TOPS[topping(i)]}`;
}
export const cupcake = (i) => `<svg viewBox="0 0 120 124">${cupcakeShapes(i)}</svg>`;
/** The tiny mark that only you see on your own poison: a bottle, not only a colour. */
export const POISON = '<svg viewBox="0 0 40 48"><path d="M15 3h10v5h-2v8q12 5 12 17 0 12-15 12T5 33q0-12 12-17V8h-2z" fill="#7a4fb5" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/><circle cx="14.500" cy="30" r="3.400" fill="#fff"/><circle cx="25.500" cy="30" r="3.400" fill="#fff"/><path d="M15 38h10" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></svg>'.replace(/00"/g, '"');
/** The window, the moon and the shelves behind the counter. */
export const SHOP = `<svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMin slice"><path fill="#fbe3e6" d="M0 0h800v260H0z"/><g fill="#f7d2d9">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 80} 0h40v260h-40z"/>`).join("")}</g>
<path fill="#2c3b73" d="M270 26q0-14 14-14h232q14 0 14 14v160H270z"/><circle cx="468" cy="62" r="26" fill="#ffeeb8"/><circle cx="478" cy="55" r="22" fill="#2c3b73"/><g fill="#ffeeb8"><circle cx="310" cy="44" r="3"/><circle cx="358" cy="80" r="2.400"/><circle cx="404" cy="40" r="2.600"/><circle cx="330" cy="116" r="2"/><circle cx="506" cy="112" r="2.600"/></g><path fill="#1f2b5a" d="M270 186v-42l26-14 24 14v-26h34v30l30-18 34 22v-36h40v40l26-16 46 24v22z"/><g fill="#ffcf70"><path d="M328 130h8v10h-8zM428 128h9v11h-9zM440 128h9v11h-9zM290 150h8v10h-8z"/></g><path d="M400 12v174M270 100h260" stroke="#fff8ef" stroke-width="7"/><path d="M270 26q0-14 14-14h232q14 0 14 14v160H270z" fill="none" stroke="#fff8ef" stroke-width="12"/>
<g><path fill="#c98d6b" d="M40 96h180v12H40zM580 96h180v12H580zM40 186h180v12H40zM580 186h180v12H580z"/><path fill="#e8a9bb" d="M60 58h34v38H60z"/><path fill="#fff8ef" d="M56 50h42v12H56z"/><path fill="#b9dcd0" d="M112 48h40v48h-40z"/><path fill="#fff8ef" d="M108 40h48v12h-48z"/><path d="M172 96q-6-34 18-34t18 34z" fill="#f2c95a"/><path d="M600 96q0-30 28-30t28 30z" fill="#d99a63"/><path d="M612 80l8 8M626 74l8 10M640 78l5 8" stroke="#b87542" stroke-width="4" stroke-linecap="round"/><path fill="#c7b2ec" d="M680 52h28v44h-28zM716 62h28v34h-28z"/><path fill="#f3a173" d="M58 150h52v36H58z"/><path fill="#fff" opacity=".6" d="M58 160h52v8H58z"/><path d="M130 186q-8-36 24-36t24 36z" fill="#9ec7ea"/><path fill="#b9835f" d="M602 160h64v26h-64z"/><path fill="#ffb3cf" d="M598 148h72v14q-8 10-14 0-8 12-16 0-8 10-14 0-8 10-14 0-8 8-14 0z"/><path d="M694 186v-28h40v28z" fill="#b9dcd0"/></g></svg>`;
