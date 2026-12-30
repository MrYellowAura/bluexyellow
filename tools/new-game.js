/** Creates the folder for a new game. Run: node tools/new-game.js <game-id>   (see ADD_A_GAME.md) */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const id = process.argv[2] ?? "";
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id) || id.length > 40) {
  console.error("Use small letters, numbers and dashes. Example: node tools/new-game.js word-race");
  process.exit(1);
}
const root = fileURLToPath(new URL("../", import.meta.url));
const folder = path.join(root, "docs/games", id);
if (fs.existsSync(folder)) { console.error(`docs/games/${id} already exists.`); process.exit(1); }
const name = id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

const files = {
  "manifest.js": `export default {
  id: "${id}",
  name: "${name}",
  description: "One short sentence about the game.",
  version: "0.1.0",
  players: 2,
  type: "turns",            // "turns", "live" or "creative"
  minutes: [2, 5],
  result: "winner",         // "winner" or "team"
  card: "./assets/card.svg",
  howTo: ["Press the button when it is your turn. The first to 3 wins."],
  settings: [
    { id: "turnTime", label: "Time for each turn", type: "choice", default: 30,
      options: [{ value: 30, label: "30 s" }, { value: 0, label: "Unlimited" }] }
  ]
};
`,
  "rules.js": `/** ${name} rules. Pure functions: no page, no network. */
import { firstTurn, nextTurn, isExpired, extendTurn } from "../../js/shared/turns.js";

export const newState = (settings) => ({ phase: "rps", settings, turn: null, points: { host: 0, guest: 0 }, winner: null });

/** A message that breaks the rules must return the same state. */
export function apply(state, m) {
  const { phase, turn, settings } = state;
  if (m.type === "$rps" && phase === "rps") return { ...state, phase: "play", turn: firstTurn(m.data.winner, settings.turnTime, m.at + m.data.delay) };
  if (phase !== "play") return state;
  if (m.type === "$resume") return { ...state, turn: extendTurn(turn, m.data.ms) };
  if (m.type === "$timeout") return isExpired(turn, m.data.turn, m.at) ? { ...state, turn: nextTurn(turn, m.at) } : state;
  if (m.type === "press" && m.from === turn.player && m.data?.turn === turn.number) {
    const points = { ...state.points, [m.from]: state.points[m.from] + 1 };
    if (points[m.from] >= 3) return { ...state, points, phase: "over", winner: m.from };
    return { ...state, points, turn: nextTurn(turn, m.at) };
  }
  return state;
}
`,
  "view.js": `/** The page of ${name}. */
import { h } from "../../js/shared/dom.js";

export function createView(api, { press }) {
  const points = h("p");
  const button = h("button", { type: "button", onclick: press }, "Press");
  const el = h("div", {}, points, button);
  return {
    el,
    draw(state) {
      points.textContent = \`You \${state.points[api.me.id]} : \${state.points[api.friend.id]} friend\`;
      button.disabled = state.phase !== "play" || state.turn.player !== api.me.id;
      api.hint(button.disabled ? "" : "Press the button.");
    }
  };
}
`,
  "index.js": `/** Connects ${name} to the lobby. */
import { newState, apply } from "./rules.js";
import { createView } from "./view.js";

export function createGame(api) {
  let state = newState(api.settings);
  const view = createView(api, { press: () => api.send("press", { turn: state.turn.number }) });
  function changed() {
    api.turns.show(state.phase === "play" ? state.turn : null);
    view.draw(state);
    if (state.phase === "rps") api.rps();
    if (state.phase === "over") api.finish({ winner: state.winner, verified: true, lines: [] });
  }
  return {
    mount(element) { element.append(view.el); changed(); },
    onMessage(message) { state = apply(state, message); changed(); },
    onPause() {}, onResume() {},
    getState: () => state,
    restore(saved) { state = saved; changed(); },
    destroy() { view.el.remove(); }
  };
}
`,
  "style.css": `/* Every rule starts with .game-${id} */
.game-${id} { display: grid; place-items: center; text-align: center; }
.game-${id} button { min-height: 48px; padding: 10px 24px; }
`,
  "assets/card.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><path fill="#9fb4bf" d="M0 0h400v260H0z"/></svg>
`,
  "README.md": `# ${name}

## Rules
- **[LOCKED]**

## Art style

## Messages
| Type | Data | Sent by |
|---|---|---|
| \`press\` | \`{ turn }\` | the player whose turn it is |

## Design questions
- What will make two friends laugh, talk or surprise each other?
- What is the other player doing while waiting?
- Can the player who goes first win too easily?
- Can a match become endless?
- How is this art style different from the existing games?
- What happens on a phone, or when someone disconnects?
`
};
for (const [file, text] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
  fs.writeFileSync(path.join(folder, file), text);
}
fs.writeFileSync(path.join(root, "tests/games", id + ".test.js"), `import test from "node:test";
import assert from "node:assert/strict";
import { newState, apply } from "../../docs/games/${id}/rules.js";

test("${name}: the first to 3 wins", () => {
  let s = apply(newState({ turnTime: 0 }), { type: "$rps", data: { winner: "host", delay: 0 }, at: 0 });
  while (s.phase === "play") s = apply(s, { type: "press", from: s.turn.player, data: { turn: s.turn.number }, at: 0 });
  assert.equal(s.winner, "host");
});
`);
console.log(`Created docs/games/${id} and tests/games/${id}.test.js
Next: write the rules, then add "${id}" to docs/games/registry.js`);
