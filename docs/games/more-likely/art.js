/** Two little thrones, a tiny crown and the studio, drawn for this game: glossy, like plastic under many lamps. */
import { SYMBOL } from "../../js/brand/art.js";
const COLORS = { blue: ["#dff1ff", "#4A9FE0", "#1f5f9c", "#123a66"], yellow: ["#fff6d2", "#FFC93C", "#c98a10", "#7a4b0a"] };
/** @param {"blue"|"yellow"} color */
export function throne(color) {
  const [light, main, dark, deep] = COLORS[color], id = "ml-" + color, back = color === "blue" ? "M44 150V62Q44 20 100 14q56 6 56 48v88z" : "M44 150V54l20 14 14-34 22-20 22 20 14 34 20-14v96z";
  return `<svg viewBox="0 0 200 230" class="ml-throne"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".35" stop-color="${main}"/><stop offset="1" stop-color="${dark}"/></linearGradient><linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".5" stop-color="#e0a92e"/><stop offset="1" stop-color="#8d5b0e"/></linearGradient></defs>
  <ellipse cx="100" cy="216" rx="82" ry="12" fill="#000" opacity=".35"/><path d="${back}" fill="url(#${id}-g)" stroke="${deep}" stroke-width="4" stroke-linejoin="round"/><path d="M58 150V68q2-34 42-38 40 4 42 38v82z" fill="url(#${id})"/>
  <g fill="${deep}" opacity=".35"><circle cx="76" cy="124" r="3"/><circle cx="100" cy="128" r="3"/><circle cx="124" cy="124" r="3"/></g>${SYMBOL[color].replace("<svg ", '<svg x="70" y="48" width="60" height="60" ')}
  <path d="M38 158q0-14 14-14h96q14 0 14 14v20H38z" fill="url(#${id})" stroke="${deep}" stroke-width="4"/><path d="M34 176h132l8 30H26z" fill="url(#${id}-g)" stroke="${deep}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M22 122q0-12 12-12t12 12v62H24zM154 122q0-12 12-12t12 12l-2 62h-22z" fill="url(#${id})" stroke="${deep}" stroke-width="4"/><path d="M64 74q4-26 26-34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/><path d="M30 120q2-4 6-4M162 120q2-4 6-4M52 154h34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>`;
}
export const crown = () => '<svg viewBox="0 0 80 60" class="ml-crown"><path d="M8 52L4 16l18 14L40 6l18 24 18-14-4 36z" fill="#ffd54a" stroke="#8d5b0e" stroke-width="4" stroke-linejoin="round"/><path d="M12 44h56" stroke="#fff3b8" stroke-width="5"/><g stroke="#8d5b0e" stroke-width="2.500"><circle cx="40" cy="8" r="6" fill="#ff5d8f"/><circle cx="6" cy="16" r="5" fill="#6fe0d0"/><circle cx="74" cy="16" r="5" fill="#6fe0d0"/></g></svg>';
