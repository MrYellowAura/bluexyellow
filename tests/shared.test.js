import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { sha256 } from "../docs/js/shared/sha256.js";
import { cleanName, isValidName, nameKey } from "../docs/js/shared/names.js";
import { randomCode, cleanCode, seeded, CODE_LETTERS } from "../docs/js/shared/random.js";
import { newProfile, applyMatch, recordAgainst, isValidMatch } from "../docs/js/shared/stats.js";
import { rpsWinner } from "../docs/js/shared/rps.js";
import { split, Joiner, isEnvelope, compareVersions } from "../docs/js/net/protocol.js";
import { areValidSettings, defaultSettings } from "../docs/js/shared/settings.js";
import { config } from "../docs/js/config.js";
import { games } from "../docs/games/registry.js";

test("sha256 equals the Node.js version for many lengths and languages", () => {
  for (const text of ["", "abc", "سڵاو", "😀", ...Array.from({ length: 140 }, (_, i) => "x".repeat(i))])
    assert.equal(sha256(text), createHash("sha256").update(text).digest("hex"));
});

test("the same person is recognised in different spellings", () => {
  assert.equal(nameKey("Miss Blue"), nameKey("  miss   blue "));
  assert.equal(cleanName("a\u202eb\n c"), "a b c");
  assert.ok(isValidName("ئامێر"));
  assert.ok(isValidName("二人"));
  for (const bad of ["a", " a ", "x".repeat(21), "\u200b\u200b\u200b", "!!!", null, 5]) assert.ok(!isValidName(bad), String(bad));
});

test("room codes have 6 clear characters", () => {
  assert.ok(!/[01OI]/.test(CODE_LETTERS));
  for (let i = 0; i < 200; i++) assert.equal(cleanCode(randomCode())?.length, 6);
  assert.equal(cleanCode(" abc-234 "), "ABC234");
  assert.equal(cleanCode("ABC10O"), null);
  assert.equal(cleanCode("ABC23"), null);
});

test("shared random numbers are equal for the same seed", () => {
  const a = seeded("m1"), b = seeded("m1"), c = seeded("m2");
  const first = [a(), a(), a()];
  assert.deepEqual(first, [b(), b(), b()]);
  assert.notDeepEqual(first, [c(), c(), c()]);
});

const match = (winner, id = "ab".repeat(8), kind = "winner") => ({
  id, game: "number-hunt", gameVersion: "1.0.0", startedAt: 100, finishedAt: 200, players: ["Ann", "Ben"], kind, winner });

test("stats count wins, losses, draws, team games and streaks", () => {
  let p = newProfile("Ann", 1);
  for (const m of [match(0), match(0), match(null, undefined, "team"), match(0), match(1), match(null), match(0)]) p = applyMatch(p, m, 0);
  assert.deepEqual([p.matches, p.wins, p.losses, p.draws, p.team, p.streak, p.bestStreak], [7, 4, 1, 1, 1, 1, 3]);
  assert.equal(p.games["number-hunt"].wins, 4);
  assert.equal(recordAgainst(p, " BEN ").wins, 4);
  assert.equal(recordAgainst(p, "nobody").matches, 0);
  assert.equal(applyMatch(newProfile("Ann", 1), { ...match(0), players: ["Ann", "constructor"] }, 0).opponents.constructor.wins, 1);
});

test("damaged match records are refused", () => {
  assert.ok(isValidMatch(match(0)));
  for (const change of [{ id: "../x" }, { game: "A" }, { players: ["Ann", " ann "] }, { players: ["Ann"] }, { winner: 2 }, { kind: "team" }, { finishedAt: 1 }])
    assert.ok(!isValidMatch({ ...match(0), ...change }), JSON.stringify(change));
});

test("rock paper scissors", () => {
  assert.equal(rpsWinner("rock", "scissors"), "host");
  assert.equal(rpsWinner("paper", "rock"), "host");
  assert.equal(rpsWinner("scissors", "paper"), "host");
  assert.equal(rpsWinner("scissors", "rock"), "guest");
  assert.equal(rpsWinner("rock", "rock"), null);
});

test("long messages are split and joined, and damaged parts are ignored", () => {
  const text = "ژ".repeat(50000), joiner = new Joiner();
  const results = split(text, 7).map((part) => joiner.add(part));
  assert.equal(results.pop(), text);
  assert.ok(results.every((r) => r === null));
  assert.equal(joiner.add('{"a":1}'), '{"a":1}');
  assert.equal(joiner.add("~8|1|3|x"), null);
  assert.equal(joiner.add("~8|0|999999|x"), null);
  assert.equal(joiner.add("x".repeat(20000)), null);
});

test("envelopes are checked", () => {
  const good = { v: 1, lobby: "a", game: null, match: null, from: "guest", n: 1, type: "x", data: 1 };
  assert.ok(isEnvelope(good, "guest"));
  assert.ok(!isEnvelope(good, "host"));
  for (const change of [{ n: 0 }, { type: 5 }, { v: "1" }, { lobby: {} }]) assert.ok(!isEnvelope({ ...good, ...change }, "guest"));
  assert.ok(!isEnvelope(null, "guest"));
});

test("versions", () => {
  assert.ok(compareVersions("0.9.0", "0.10.0") < 0);
  assert.equal(compareVersions("1.2.3", "1.2.3"), 0);
  assert.equal(config.version, JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url))).version);
});

test("every game in the menu has a complete manifest, and its files exist", async () => {
  for (const id of games) {
    const folder = new URL(`../docs/games/${id}/`, import.meta.url);
    const { default: m } = await import(new URL("manifest.js", folder));
    assert.equal(m.id, id);
    assert.ok(areValidSettings(m, defaultSettings(m)));
    assert.ok(!areValidSettings(m, {}));
    for (const file of [m.card, "index.js", "rules.js", "view.js", "style.css", "README.md"]) assert.ok(fs.existsSync(new URL(file, folder)), id + " " + file);
    const css = fs.readFileSync(new URL("style.css", folder), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, selector] of css.matchAll(/(?:^|[{}])\s*([^@{}]+)\{/g)) {
      if (/^(from|to|[\d.%,\s]+)$/.test(selector.trim())) continue;
      for (const one of selector.split(/,(?![^(]*\))/)) assert.ok(one.trim().startsWith(".game-" + id), `${id}: "${one.trim()}" must start with .game-${id}`);
    }
  }
});

test("the website uses only relative paths and no innerHTML for outside text", () => {
  const files = fs.readdirSync(new URL("../docs/", import.meta.url), { recursive: true }).filter((f) => /\.(js|html|css)$/.test(f) && !f.startsWith("vendor"));
  for (const f of files) {
    const text = fs.readFileSync(new URL("../docs/" + f, import.meta.url), "utf8");
    assert.ok(!/(?:src|href)="\/|url\(["']?\/|from "\/|fetch\(["'`]\//.test(text), f + " has an absolute path");
    if (f.startsWith("js/") && f !== "js/shared/dom.js") assert.ok(!/innerHTML|insertAdjacentHTML|outerHTML/.test(text), f + " uses innerHTML");
  }
});

test("a game can have a winner or be a team game, depending on its settings", async () => {
  const { resultKind } = await import("../docs/js/shared/settings.js"), { default: m } = await import("../docs/games/dont-say-it/manifest.js");
  assert.equal(resultKind({ result: "team" }, {}), "team"); assert.equal(resultKind(m, { mode: "against" }), "winner"); assert.equal(resultKind(m, { mode: "together" }), "team");
});
