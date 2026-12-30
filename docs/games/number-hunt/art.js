/** Original drawings for Number Hunt: a garden at sunrise, a mole (host) and a rabbit (guest). */

const flower = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v20" stroke="#5f9f78" stroke-width="3"/><g fill="${c}"><circle cx="0" cy="-7" r="5.500"/><circle cx="7" cy="-2" r="5.500"/><circle cx="4" cy="6" r="5.500"/><circle cx="-4" cy="6" r="5.500"/><circle cx="-7" cy="-2" r="5.500"/></g><circle r="4.500" fill="#fff3b8"/></g>`;
const cloud = (x, y, s) => `<g class="nh-cloud" transform="translate(${x} ${y}) scale(${s})"><path d="M0 0a17 17 0 0 1 31-10 21 21 0 0 1 38 4 14 14 0 0 1 3 27H4A12 12 0 0 1 0 0z" fill="#fffaf5"/></g>`;

const face = `<g class="nh-eyes"><ellipse cx="-14" cy="-58" rx="5" ry="6.500" fill="#4b3a4f"/><ellipse cx="14" cy="-58" rx="5" ry="6.500" fill="#4b3a4f"/><circle cx="-12.500" cy="-60.500" r="1.800" fill="#fff"/><circle cx="15.500" cy="-60.500" r="1.800" fill="#fff"/></g>
  <ellipse cx="-25" cy="-46" rx="6.500" ry="4" fill="#ff9fa8" opacity=".75"/><ellipse cx="25" cy="-46" rx="6.500" ry="4" fill="#ff9fa8" opacity=".75"/>`;

const BODY = {
  host: `<path d="M-40 0C-46-52-32-88 0-88S46-52 40 0Q0 16-40 0z" fill="#c79fb8"/><path d="M-23 0c-3-28 8-39 23-39S26-28 23 0Q0 13-23 0z" fill="#efd6e2"/>
    <ellipse cy="-45" rx="13" ry="9" fill="#efd6e2"/><ellipse cy="-50" rx="6.500" ry="4.500" fill="#f27a8a"/><path d="M-5-41q5 4 10 0" fill="none" stroke="#4b3a4f" stroke-width="2.200" stroke-linecap="round"/>${face}
    <path d="M-46-78q46 17 92 0l-3-7q-43 12-86 0z" fill="#e6b54e"/><path d="M-26-86q2-27 26-27t26 27q-26 8-52 0z" fill="#f6cd6b"/><path d="M-26.500-88q26.500 8 53 0l-.6-7q-26 7-52 0z" fill="#e8695b"/>`,
  guest: `<g fill="#f7efe2"><g class="nh-ear"><path d="M-22-78c-16-34-10-58-2-58s16 24 14 54z"/><path d="M-20-86c-8-20-7-36-3-37s8 16 7 36z" fill="#ffc0bd"/></g><path d="M22-78c16-34 10-58 2-58s-16 24-14 54z"/><path d="M20-86c8-20 7-36 3-37s-8 16-7 36z" fill="#ffc0bd"/></g>
    <path d="M-39 0C-46-50-32-86 0-86S46-50 39 0Q0 16-39 0z" fill="#f7efe2"/><path d="M-26 0c-2-15 6-24 26-24S28-15 26 0Q0 13-26 0z" fill="#7fc4b0"/><path d="M-19-20l-5-14M19-20l5-14" stroke="#7fc4b0" stroke-width="7" stroke-linecap="round"/>
    <path d="M-5-50h10l-5 6z" fill="#f27a8a"/><path d="M0-44v4m0 0q-5 4-9 0m9 0q5 4 9 0" fill="none" stroke="#4b3a4f" stroke-width="2.200" stroke-linecap="round"/>${face}`
};
const PAW = { host: "#b58aa5", guest: "#eadfcd" };

/** A creature stands at 0,0. CSS classes move the paws: nh-up, nh-down, nh-dig, nh-happy, nh-sad, nh-excited. */
const creature = (who) => `<ellipse cy="3" rx="52" ry="10" fill="#5d9c78"/><g class="nh-creature nh-${who}"><g class="nh-body">${BODY[who]}
  <g class="nh-paw nh-left"><path d="M-35-32q-14 8-15 20" fill="none" stroke="${PAW[who]}" stroke-width="15" stroke-linecap="round"/></g>
  <g class="nh-paw nh-right"><path d="M35-32q14 8 15 20" fill="none" stroke="${PAW[who]}" stroke-width="15" stroke-linecap="round"/></g></g></g>
  <path d="M-54 14Q-52-2-46-4-42 2-40 8-36-2-29-3-26 4-24 10-14 0-8 3-5 8-4 12 4 2 11 2 13 8 14 11 21-1 28-3 30 4 31 9 38-3 46-5 52 0 54 14z" fill="#6fb18a"/>`;

const mound = (cls) => `<g class="${cls}"><path d="M-62 6q10-34 34-36 12-15 30-12 20-4 30 13 24 5 30 35z" fill="#a98274"/><path d="M-36-10q8-13 20-13M4-27q14-3 20 8" fill="none" stroke="#c6a092" stroke-width="5" stroke-linecap="round"/><g class="nh-dirt" fill="#8c6759"><circle cx="-12" cy="-34" r="5"/><circle cx="8" cy="-38" r="4"/><circle cx="24" cy="-30" r="5"/></g></g>`;

/** @param {"host"|"guest"} me always on the left side */
export function scene(me) {
  const friend = me === "host" ? "guest" : "host";
  return `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" class="nh-scene">
    <defs><linearGradient id="nh-sky" x2="0" y2="1"><stop stop-color="#bfe3ee"/><stop offset=".62" stop-color="#ffe2d3"/><stop offset="1" stop-color="#ffd3cf"/></linearGradient></defs>
    <path d="M-400-300h1600v700H-400z" fill="url(#nh-sky)"/>
    <circle cx="400" cy="176" r="46" fill="#fff1bf"/>${cloud(80, 70, 1)}${cloud(610, 48, 1.200)}${cloud(340, 40, .7)}
    <path d="M-400 200Q-100 120 170 188T560 168T1200 190v210H-400z" fill="#b9dfc0"/>
    <path d="M-400 226Q60 176 400 214T1200 210v190H-400z" fill="#9bd0ac"/>
    <g fill="#fffaf5">${[330, 366, 402, 438, 474].map((x) => `<path d="M${x - 9} 226v-34l9-11 9 11v34z"/>`).join("")}<path d="M316 198h172v7H316zM316 213h172v7H316z"/></g>
    <path d="M-400 252Q100 226 400 246T1200 240v160H-400z" fill="#7dbd95"/>
    ${flower(46, 252, "#ffb3c7")}${flower(330, 262, "#fff", .8)}${flower(470, 258, "#c9b4f2", .9)}${flower(752, 250, "#ffb3c7")}${flower(400, 274, "#ffcf8f", .8)}
    <g transform="translate(190 272)">${creature(me)}</g><g transform="translate(300 280) scale(.8)">${mound("nh-mound nh-mine")}</g>
    <g transform="translate(610 272)">${creature(friend)}</g><g transform="translate(500 280) scale(.8)">${mound("nh-mound nh-theirs")}</g>
  </svg>`;
}
