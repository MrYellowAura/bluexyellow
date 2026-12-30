/** Eight stamps for the finished drawings. Each is drawn in one ink colour, around 0,0, about 120 wide. */
const ring = (inside) => `<circle r="54" fill="none" stroke-width="7"/><circle r="44" fill="none" stroke-width="2.500"/>${inside}`;
export const STAMP_ART = [
  ["Star", "#d9480f", '<path stroke-width="7" d="M0-52L15-17 53-15 23 9 33 46 0 25-33 46-23 9-53-15-15-17z" fill="none"/><path d="M-13-4v7M13-4v7M-11 14q11 9 22 0" stroke-width="6" fill="none"/>'],
  ["Heart", "#c2255c", '<path stroke="none" d="M0 48C-74 2-46-56 0-20 46-56 74 2 0 48z" fill="#c2255c"/><path d="M-30-22q-8 10-3 22" stroke="#fff" stroke-width="7" fill="none"/>'],
  ["Paw", "#5f3dc4", '<g stroke="none" fill="#5f3dc4"><ellipse cy="22" rx="30" ry="25"/><ellipse cx="-36" cy="-8" rx="12" ry="17"/><ellipse cx="36" cy="-8" rx="12" ry="17"/><ellipse cx="-14" cy="-34" rx="12" ry="17"/><ellipse cx="14" cy="-34" rx="12" ry="17"/></g>'],
  ["Wow", "#0b7285", ring('<path d="M-34-12l7 26 8-18 8 18 7-26M22-12a13 13 0 1 0 .1 0M-24 28h50" stroke-width="7" fill="none"/>')],
  ["Laugh", "#e67700", ring('<path d="M-26-10q8-12 16 0M10-10q8-12 16 0" stroke-width="6" fill="none"/><path d="M-26 8h52q-4 28-26 28T-26 8z" fill="#e67700" stroke-width="3"/>')],
  ["Crown", "#a61e4d", '<path d="M-48 32l-8-58 30 26L0-40l26 40 30-26-8 58z" fill="none" stroke-width="7"/><path d="M-46 46h92" stroke-width="7"/><circle cy="12" r="7" fill="#a61e4d" stroke="none"/>'],
  ["Flower", "#2b8a3e", `<g fill="none" stroke-width="6">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-33" rx="16" ry="20" transform="rotate(${a})"/>`).join("")}</g><circle r="11" fill="#2b8a3e" stroke="none"/>`],
  ["Approved", "#c92a2a", ring('<path d="M-26 2l18 19 34-38" stroke-width="11" fill="none"/>')]
];
export const stampSvg = (kind, size = 120) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-62 -62 124 124" width="${size}" height="${size}" stroke="${STAMP_ART[kind][1]}" stroke-linecap="round" stroke-linejoin="round">${STAMP_ART[kind][2]}</svg>`;
/** A small turn, so stamps look hand made. The same on both devices. */
export const stampTurn = (s) => (((s.x * 7 + s.y * 13) % 41) - 20);
