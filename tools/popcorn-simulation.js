/** Plays thousands of games of Popcorn with careful, greedy and mixed players. Run: node tools/popcorn-simulation.js [games] */
import { riskOf, RISK, MOST } from "../docs/games/popcorn/risk.js";
export const POINTS = [0, 1, 2, 4], GOAL = 30;

/** A player is a function: pieces in the bowl, own points of this round, safe points of both -> 1, 2 or 3 */
export const PLAYERS = {
  "always 1": () => 1,
  "always 2": () => 2,
  "always 3": () => 3,
  random: () => 1 + Math.floor(Math.random() * 3),
  ...Object.fromEntries([4, 6, 8, 10, 12, 15].map((n) => [`3 until ${n} pieces, then 1`, (bowl) => (bowl < n ? 3 : 1)])),
  "3 until 6, 2 until 10, then 1": (bowl) => (bowl < 6 ? 3 : bowl < 10 ? 2 : 1)
};
/** @param {"end"|"now"} when are points safe: only when the round ends, or does reaching the goal win at once? */
export function playGame(a, b, when = "end", random = Math.random) {
  const safe = [0, 0], players = [a, b];
  let turn = random() < 0.5 ? 0 : 1, rounds = 0, turns = 0;
  for (;;) {
    rounds++;
    const now = [0, 0];
    for (let bowl = 0, over = false; !over;) {
      const add = players[turn](bowl, now[turn], safe[turn], safe[1 - turn]);
      turns++;
      for (let k = 0; k < add && !over; k++) over = random() < riskOf(++bowl);
      if (over) { now[turn] = 0; break; }
      now[turn] += POINTS[add];
      if (when === "now" && safe[turn] + now[turn] >= GOAL) return { winner: turn, rounds, turns };
      turn = 1 - turn;
    }
    safe[0] += now[0]; safe[1] += now[1];
    const best = safe[0] >= GOAL ? 0 : safe[1] >= GOAL ? 1 : -1;
    if (best >= 0) return { winner: best, rounds, turns };
    // `turn` is the loser of this round, who starts the next one.
  }
}
export function duel(a, b, games, when) {
  let wins = 0, rounds = 0, turns = 0;
  for (let i = 0; i < games; i++) { const g = playGame(PLAYERS[a], PLAYERS[b], when); wins += g.winner === 0; rounds += g.rounds; turns += g.turns; }
  return { wins: wins / games, rounds: rounds / games, turns: turns / games };
}
if (import.meta.url === new URL(process.argv[1], "file://").href) {
  const games = Number(process.argv[2] ?? 20000), names = Object.keys(PLAYERS);
  console.log(`Risk of each piece in %: ${RISK.slice(1, MOST + 1).map((r) => Math.round(r * 100)).join(" ")}`);
  for (const when of ["end", "now"]) {
    console.log(`\nPoints are ${when === "end" ? "safe when the round ends" : "enough as soon as they reach the goal"}. Wins in % of the row against the column (${games} games each)`);
    console.log("| |" + names.map((_, i) => ` ${i + 1} |`).join("") + " average | rounds | turns |");
    names.forEach((a, i) => {
      const all = names.map((b) => duel(a, b, games, when)), mean = (k) => all.reduce((s, x) => s + x[k], 0) / all.length;
      console.log(`| ${i + 1}. ${a} |` + all.map((x) => ` ${Math.round(x.wins * 100)} |`).join("") + ` **${Math.round(mean("wins") * 100)}** | ${mean("rounds").toFixed(1)} | ${mean("turns").toFixed(0)} |`);
    });
  }
}
