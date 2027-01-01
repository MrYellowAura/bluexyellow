/** The editor cat and small collages, drawn for this game like a badly printed magazine: the colours never quite meet the lines. */
/** @param {"proud"|"shocked"|"laughing"} mood */
export function cat(mood = "proud") {
  const eyes = { proud: '<path d="M88 104q12-9 24 0M148 104q12-9 24 0" /><path d="M92 110h16M152 110h16"/>', shocked: '<circle cx="100" cy="108" r="11"/><circle cx="160" cy="108" r="11"/>', laughing: '<path d="M88 112l12-10 12 10M148 112l12-10 12 10"/>' }[mood];
  const mouth = { proud: '<path d="M112 140q9 10 18 0 9 10 20-2"/>', shocked: '<ellipse cx="130" cy="148" rx="8" ry="11" fill="#2a2320"/>', laughing: '<path d="M108 138h44q-4 24-22 24t-22-24z" fill="#a4392a"/>' }[mood];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" width="520" height="520" class="wa-cat"><g transform="translate(6 5)"><path d="M42 260q-6-70 46-84h84q52 14 46 84z" fill="#2f8f88"/><path d="M62 96L54 26l48 30q28-9 56 0l48-30-8 70q10 56-36 76-32 12-64 0-46-20-36-76z" fill="#f08a3c"/><path d="M98 150q32-26 64 0 2 24-32 26-34-2-32-26z" fill="#fff0cf"/><path d="M110 178l20 14 20-14 6 30-26 12-26-12z" fill="#c8402f"/></g>
  <g fill="none" stroke="#2a2320" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M42 260q-6-70 46-84M172 176q52 14 46 84M62 96L54 26l48 30q28-9 56 0l48-30-8 70q10 56-36 76-32 12-64 0-46-20-36-76z"/><path d="M66 46l8 28M194 46l-8 28M120 62v16M130 58v22M140 62v16"/><path d="M110 178l20 14 20-14 6 30-26 12-26-12zM122 190l-10 70M138 190l12 70"/><path d="M62 134l-38-8M62 146l-36 6M198 134l38-8M198 146l36 6"/>${mouth}<path d="M122 128h16l-8 9z" fill="#2a2320"/></g>
  <g stroke="#2a2320" stroke-width="5" fill="#fff8e6" fill-opacity=".75" stroke-linecap="round"><circle cx="100" cy="108" r="25"/><circle cx="160" cy="108" r="25"/><path d="M125 106q5-5 10 0" fill="none"/></g><g fill="none" stroke="#2a2320" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round">${eyes}</g></svg>`;
}
/** One odd collage for each round: things that have nothing to do with each other. */
const PARTS = {
  phone: ['<path d="M18 62q-8-34 42-36 50 2 42 36l-22 2-4-16H44l-4 16z" fill="#c8402f"/><path d="M34 100l8-38h36l8 38z" fill="#c8402f"/>', '<path d="M18 62q-8-34 42-36 50 2 42 36l-22 2-4-16H44l-4 16zM34 100l8-38h36l8 38z"/><circle cx="60" cy="80" r="11"/>'],
  fish: ['<path d="M14 64q34-40 70 0l22-18v40L84 68q-36 36-70-4z" fill="#2f8f88"/>', '<path d="M14 64q34-40 70 0l22-18v40L84 68q-36 36-70-4zM52 50q10 14 0 30"/><circle cx="32" cy="60" r="3"/>'],
  shoe: ['<path d="M20 30h26l6 32 44 14q12 6 8 20H20z" fill="#e3aa2c"/>', '<path d="M20 30h26l6 32 44 14q12 6 8 20H20zM20 86h84M50 54l14-6M54 66l14-7"/>'],
  hand: ['<path d="M40 104V58L28 40q-2-10 8-10l16 20V18q7-9 14 0v26l8-3 2 8 10-1v12l8 4q4 24-16 40z" fill="#f3b995"/>', '<path d="M40 104V58L28 40q-2-10 8-10l16 20V18q7-9 14 0v26l8-3 2 8 10-1v12l8 4q4 24-16 40z"/>'],
  lamp: ['<path d="M36 20h48l16 42H20z" fill="#f08a3c"/><path d="M56 62h8v36h-8z" fill="#2f8f88"/>', '<path d="M36 20h48l16 42H20zM56 62v36M64 62v36M36 100h48"/>'],
  melon: ['<path d="M10 46h100q-6 56-50 56T10 46z" fill="#c8402f"/>', '<path d="M10 46h100q-6 56-50 56T10 46zM22 46q6 42 38 44 34-2 38-44M46 60v6M62 66v6M76 58v6"/>']
};
export function collage(k) {
  const names = Object.keys(PARTS), a = PARTS[names[k % 6]], b = PARTS[names[(k * 2 + 3) % 6 === k % 6 ? (k + 1) % 6 : (k * 2 + 3) % 6]], one = ([color, line], x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g transform="translate(5 4)">${color}</g><g fill="none" stroke="#2a2320" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${line}</g></g>`;
  return `<svg viewBox="0 0 210 130" class="wa-collage"><circle cx="105" cy="64" r="58" fill="#e3aa2c" opacity=".5"/>${one(a, 0, 14, 0.95, -7)}${one(b, 104, 4, 0.85, 9)}</svg>`;
}
