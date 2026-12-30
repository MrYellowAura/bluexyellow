/** The two jellyfish minds, drawn for this game. */
const TENTACLES = ["M34 74q-9 16 0 30t-3 30", "M47 80q8 18 0 34t4 34", "M60 82q-8 20 1 38t-3 36", "M73 80q9 18 1 34t4 32", "M86 74q-7 16 1 30t3 28"];
/** @param {"host"|"guest"} who host is warm coral, guest is cool mint. Their faces are different too. */
export const jelly = (who) => {
  const [light, mid, deep] = who === "host" ? ["#ffe3d0", "#ff9f8a", "#d9577f"] : ["#dcfff4", "#74e6d0", "#3f8fd0"];
  const face = who === "host"
    ? '<circle cx="46" cy="52" r="4.6"/><circle cx="74" cy="52" r="4.6"/><path d="M53 60q7 7 14 0" fill="none" stroke-width="3"/>'
    : '<path d="M40 53q6-7 12 0M68 53q6-7 12 0" fill="none" stroke-width="3.4"/><path d="M54 60q6 6 12 0" fill="none" stroke-width="3"/>';
  return `<svg viewBox="0 0 120 165" class="sb-jelly sb-${who}"><defs><radialGradient id="sb-g-${who}" cx=".42" cy=".28" r=".85"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></radialGradient></defs>
  <g class="sb-arms" fill="none" stroke="${mid}" stroke-width="4.5" stroke-linecap="round" opacity=".85">${TENTACLES.map((d) => `<path d="${d}"/>`).join("")}</g>
  <path class="sb-bell" fill="url(#sb-g-${who})" d="M10 70C6 28 32 8 60 8s54 20 50 62c-5 9-12 4-17 0-5 9-13 10-17 2-5 9-27 9-32 0-4 8-12 7-17-2-5 4-12 9-17 0z"/>
  <path d="M27 40q6-18 24-22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><g fill="#1b1440" stroke="#1b1440" stroke-linecap="round">${face}</g>
  <g fill="${deep}" opacity=".55"><circle cx="35" cy="61" r="4.5"/><circle cx="85" cy="61" r="4.5"/></g></svg>`;
};
