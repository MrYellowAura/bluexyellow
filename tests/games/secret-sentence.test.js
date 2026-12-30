import test from "node:test";
import assert from "node:assert/strict";
import { pair } from "../helpers.js";
import { shapeOf, problemWith, isShape, isUneven, known, isSolution, placesOf, apply, newState } from "../../docs/games/secret-sentence/rules.js";
import { createLogic } from "../../docs/games/secret-sentence/logic.js";
import { createGameApi } from "../../docs/js/shared/game-api.js";
import manifest from "../../docs/games/secret-sentence/manifest.js";

const sentence = { mode: "sentence", limit: 18 }, word = { mode: "word", limit: 18 };

test("LOCKED: an empty square for each letter, spaces stay, numbers and signs are shown", () => {
  assert.equal(shapeOf("I love you"), "_ ____ ___");
  assert.equal(shapeOf("It's 7 o'clock!"), "__'_ 7 _'_____!");
  assert.deepEqual(placesOf("O", "I love you"), [3, 8]);
  assert.equal(known("_ ____ ___", [{ letter: "O", places: [3, 8] }]), "_ _O__ _O_");
});

test("LOCKED: One Word, or Sentence with 9, 18, 27 or 36 letters", () => {
  assert.deepEqual(manifest.settings[1].options, [9, 18, 27, 36]);
  for (const limit of [9, 18, 27, 36]) {
    const s = { mode: "sentence", limit }, most = "a ".repeat(limit).trim();
    assert.equal(problemWith(most, s), null, "spaces do not count");
    assert.equal(problemWith(`${most}!! 7`, s), null, "numbers and signs do not count");
    assert.equal(problemWith(`${most}b`, s), `Use at most ${limit} letters.`);
    assert.ok(isShape(shapeOf(most), s) && !isShape(shapeOf(`${most}b`), s), "a friend's device refuses a longer text too");
    assert.ok(problemWith(`ab cde${"!".repeat(200)}`, s));
  }
  for (const ok of ["cat", "abcdefghijklmnopqrst"]) assert.equal(problemWith(ok, word), null);
  for (const bad of ["ab", "abcdefghijklmnopqrstu", "two words", "a1b", "", null]) assert.ok(problemWith(bad, word), String(bad));
  for (const bad of ["onelongwordonly", "I do", "سڵاو چۆنی باشی", "a  double space here", "1234 5678 9012"]) assert.ok(problemWith(bad, sentence), bad);
  assert.ok(isShape("_ ____", sentence) && !isShape("_ ___", sentence) && !isShape("A ____ ______", sentence) && !isShape(7, sentence));
});

test("solutions ignore capital letters, spaces, accents and signs; uneven texts are noticed", () => {
  assert.ok(isSolution("ILOVE you", "I love you!") && isSolution("Café time", "cafe time") && !isSolution("I love yo", "I love you"));
  assert.ok(isUneven({ host: "___", guest: "_______" }) && !isUneven({ host: "___", guest: "______" }));
});

const start = (settings = sentence, first = "host") => pair({ settings, first, makeGame: (match) => createLogic(createGameApi(match), () => {}) });
const state = (p, who) => p.sides[who].game.state;
const prepare = (p, a, b) => { p.sides.host.game.write(a); p.sides.guest.game.write(b); p.deliver(); p.sides.host.game.ready(); p.sides.guest.game.ready(); p.deliver(); };

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`LOCKED: a complete match with letters, the first to find it wins (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const p = start();
    const stage = () => { p.disconnect(); p.clock.t += 9000; p.reconnect(who); assert.deepEqual(state(p, "host"), state(p, "guest")); };
    p.sides.host.game.write("Banana bananas"); p.deliver(); stage();
    p.sides.guest.game.write("See the trees"); p.deliver(); stage();
    assert.equal(state(p, "host").phase, "compare");
    p.sides.host.game.change(); p.deliver(); stage();
    assert.equal(p.sides.host.game.state.shapes.host, null);
    p.sides.host.game.write("Banana ananas"); p.deliver(); stage();
    p.sides.host.game.ready(); p.deliver(); stage(); p.sides.guest.game.ready(); p.deliver(); stage();
    assert.equal(state(p, "host").phase, "play");
    assert.ok(!/anana/i.test(JSON.stringify([p.vaults.guest, p.sides.guest.match.snapshot()])), "the text must not be on the friend's device");
    const turns = { host: [..."SETHR"], guest: [..."BZAN"] };
    for (let i = 0; i < 8; i++) {
      const by = i % 2 ? "guest" : "host";
      assert.equal(state(p, "host").turn.player, by);
      p.sides[by].game.letter(turns[by].shift()); p.deliver(); stage();
    }
    assert.deepEqual(state(p, "host").tries.guest.map((t) => t.places.length), [1, 0, 6, 4]);
    p.sides.host.game.letter("S"); p.deliver();
    assert.equal(state(p, "host").turn.player, "host", "a used letter is disabled");
    p.sides.host.game.letter("R"); p.deliver(); stage();
    for (const w of ["host", "guest"]) assert.deepEqual([state(p, w).phase, state(p, w).winner, state(p, w).honest, state(p, w).secrets.host], ["over", "host", true, "Banana ananas"]);
  });
}

test("solving: a wrong answer ends the turn, a right one wins", () => {
  const p = start(word, "guest");
  prepare(p, "planet", "guitar");
  p.sides.guest.game.solve("plants"); p.deliver();
  assert.deepEqual([state(p, "host").turn.player, state(p, "host").tries.guest], ["host", [{ text: "plants", correct: false }]]);
  p.sides.host.game.solve("GUITAR"); p.deliver();
  assert.deepEqual([state(p, "guest").phase, state(p, "guest").winner, state(p, "guest").honest], ["over", "host", true]);
});

test("moves that break the rules change nothing, and lies are found", () => {
  const p = start(word);
  prepare(p, "planet", "guitar");
  const s = state(p, "host");
  const same = (m, st = s) => assert.equal(apply(st, { at: 1, ...m }), st, JSON.stringify(m));
  same({ from: "guest", type: "letter", data: { letter: "A", turn: 1 } });
  for (const data of [null, { letter: "a", turn: 1 }, { letter: "AB", turn: 1 }, { letter: "A", turn: 2 }]) same({ from: "host", type: "letter", data });
  for (const data of [{ text: "", turn: 1 }, { text: "x".repeat(99), turn: 1 }, { text: 5, turn: 1 }]) same({ from: "host", type: "solve", data });
  same({ from: "host", type: "change" });
  const w = apply(s, { from: "host", type: "letter", data: { letter: "A", turn: 1 }, at: 1 });
  for (const places of [[9], [1, 1], [4, 2], "4", [1.5]]) same({ from: "guest", type: "answer", data: { turn: 1, places } }, w);
  let end = apply(w, { from: "guest", type: "answer", data: { turn: 1, places: [] }, at: 1 });
  end = { ...end, phase: "reveal", winner: "guest" };
  end = apply(end, { from: "host", type: "$reveal", data: { secret: "planet", valid: true } });
  assert.equal(apply(end, { from: "guest", type: "$reveal", data: { secret: "guitar", valid: true } }).honest, false);
  assert.equal(newState(word).phase, "write");
});
