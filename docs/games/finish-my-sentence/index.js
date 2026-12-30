/** Finish My Sentence: connects rules, page and lobby. */
import * as rules from "./rules.js";
import { createView } from "./view.js";
import { createTextGame } from "../../js/shared/text-game.js";

export const createGame = (api) => createTextGame(api, rules, createView);
