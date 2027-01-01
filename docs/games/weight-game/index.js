/** Weight Game: connects rules, page and lobby. */
import * as rules from "./rules.js";
import { createView } from "./view.js";
import { createTextGame } from "../../js/shared/text-game.js";

export function createGame(api) {
  // Fill levels and targets are public, so they may come from the shared numbers. The weights never do.
  const seed = String(Math.floor(api.random() * 2 ** 32));
  return createTextGame(api, { ...rules, newState: (settings) => rules.newState(settings, seed) }, createView);
}
