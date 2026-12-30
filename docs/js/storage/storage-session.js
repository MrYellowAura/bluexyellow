/** Player history for the current lobby only. Used when there is no Node.js server. */
import { visit, applyMatch } from "../shared/stats.js";
import { nameKey } from "../shared/names.js";
import { tabMemory } from "./tab-memory.js";

export function createSessionStorage() {
  const data = tabMemory.get("history") ?? { players: {}, matches: [] };
  const keep = () => tabMemory.set("history", data);
  return {
    label: "This session only",
    saves: false,
    async visit(name) {
      const key = nameKey(name);
      data.players[key] = visit(data.players[key], name, Date.now());
      keep();
      return data.players[key];
    },
    async profile(name) { return data.players[nameKey(name)] ?? null; },
    async saveMatch(match) {
      if (data.matches.includes(match.id)) return;
      data.matches.push(match.id);
      match.players.forEach((name, i) => {
        const key = nameKey(name);
        data.players[key] = applyMatch(data.players[key] ?? visit(null, name, match.startedAt), match, i);
      });
      keep();
    },
    /** A new lobby starts with empty history. */
    startLobby() { data.players = {}; data.matches = []; keep(); }
  };
}
