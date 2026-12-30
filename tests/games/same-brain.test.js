import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/same-brain/rules.js";
import { WORDS, wordsFor } from "../../docs/games/same-brain/words.js";
import { normalize } from "../../docs/js/shared/text.js";

const settings = { start: "free", mood: "any", language: "mixed", time: 60 };
const open = (more) => textPair(game, { ...settings, ...more });
/** Both lock a word for this round. */
const round = (t, a, b) => { t.host.secret.lock(a, game.label(t.state())); t.guest.secret.lock(b, game.label(t.state())); t.deliver(); };
const next = (t) => { t.host.send("next"); t.guest.send("next"); t.deliver(); };

test("200 start words in each language, 40 for each mood, and none twice", () => {
  for (const language of ["en", "ckb"]) {
    const all = wordsFor("any", language);
    assert.equal(all.length, 200);
    assert.equal(new Set(all.map(normalize)).size, 200);
    for (const mood in WORDS) assert.equal(WORDS[mood][language].length, 40);
    for (const w of all) assert.equal(game.problemWith(w, game.newState(settings)), null, w);
  }
  assert.ok(wordsFor("any", "ckb").every((w) => /^[\u0600-\u06ff ]+$/.test(w) && normalize(w) === w));
});

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`LOCKED: it continues until both write the same word (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const t = open(), rest = () => t.rest(who);
    rest();
    const words = [["Sea", "Coffee"], ["Cup", "بەیانی"], ["Breakfast", "چا"], ["چایخانە", "چايخانه\u200c"]];
    words.forEach(([a, b], i) => {
      t.host.secret.lock(a, game.label(t.state())); t.deliver();
      assert.equal(t.state("guest").phase, "write"); assert.equal(t.state("guest").words.host, null); rest();
      t.guest.secret.lock(b, game.label(t.state())); t.deliver();
      assert.deepEqual(t.state().rounds[i].words, { host: a, guest: b });
      rest();
      if (i < 3) { assert.equal(t.state().phase, "show"); t.host.send("next"); t.deliver(); rest(); t.guest.send("next"); t.deliver(); assert.deepEqual(game.clueOf(t.state()), { host: a, guest: b }); }
    });
    assert.equal(t.state("guest").phase, "end");
    t.host.send("finish"); t.deliver(); rest(); t.guest.send("finish"); t.deliver();
    assert.equal(t.state("guest").phase, "over");
  });
}

test("a word leaves its device only after both are locked", () => {
  const t = open();
  t.host.secret.lock("Sunflower", "word-1"); t.deliver();
  t.host.secret.reveal("word-1"); // even a wrong step of the page
  assert.ok(!JSON.stringify(t.log.filter((m) => m.type !== "$reveal")).includes("Sunflower"));
  const u = open();
  u.host.secret.lock("Sunflower", "word-1"); u.deliver();
  assert.ok(!JSON.stringify(u.wire).includes("Sunflower")); assert.ok(!JSON.stringify(u.sides.host.match.snapshot()).includes("Sunflower"));
  u.guest.secret.lock("Dolphin", "word-1"); u.deliver();
  const at = (w) => u.wire.findIndex((x) => JSON.stringify(x).includes(w)), lock = u.wire.findLastIndex((x) => x.data.type === "$lock" && x.type === "ord");
  assert.ok(at("Sunflower") > lock - 1 && at("Dolphin") > 0);
});

test("LOCKED: used words are refused, in every spelling", () => {
  const t = open();
  round(t, "Tea house", "دەریا"); next(t);
  for (const w of ["tea  house!", "TEA HOUSE", "ده\u200cریا"]) assert.match(game.problemWith(w.trim().replace(/\s+/g, " "), t.state()), /already used/);
  assert.match(game.problemWith("one two three four", t.state()), /three words/); assert.match(game.problemWith("😂", t.state()), /Write a word/);
  round(t, "tea house", "Sand"); // a changed page sends it anyway
  assert.deepEqual(t.state().rounds[1].words, { host: "", guest: "Sand" }); assert.deepEqual(game.clueOf(t.state()), { host: "Tea house", guest: "Sand" });
});

test("close words and other languages count only if both agree", () => {
  const t = open();
  round(t, "دەریا", "Sea"); assert.equal(t.state().verdict, "different");
  t.host.send("same", { yes: true }); t.deliver(); assert.equal(t.state().phase, "show");
  t.guest.send("same", { yes: false }); next(t); assert.equal(t.state().phase, "write");
  round(t, "Cat", "Cats"); assert.equal(t.state().verdict, "close");
  for (const w of ["host", "guest"]) t[w].send("same", { yes: true }); t.deliver();
  assert.equal(t.state().phase, "end"); assert.equal(t.state().rounds.at(-1).joined, true);
});

test("time: extended once, then an empty round; never while somebody is away", () => {
  const t = open({ time: 30 });
  t.disconnect(); t.clock.t += 600000; t.reconnect(["guest"]); t.tick(100); assert.equal(t.state().extended, false);
  t.tick(32000); assert.equal(t.state().extended, true); assert.equal(t.state().phase, "write");
  t.host.secret.lock("Moon", "word-1"); t.deliver(); t.tick(32000);
  assert.equal(t.state().phase, "show"); assert.deepEqual(t.state().rounds[0].words, { host: "Moon", guest: "" }); assert.equal(t.state("guest").phase, "show");
});
test("both without a word: the game goes on", () => {
  const t = open({ time: 30 }); t.tick(32000); t.tick(32000);
  assert.deepEqual(t.state().rounds, [{ words: { host: "", guest: "" }, almost: { host: null, guest: null }, joined: false }]);
  next(t); assert.equal(t.state().phase, "write"); round(t, "Moon", "moon"); assert.equal(t.state().phase, "end");
});

test("surprise word, hint after ten rounds, fresh start, and it never ends by itself", () => {
  const t = open({ start: "surprise", mood: "food", language: "ckb" });
  assert.ok(WORDS.food.ckb.includes(t.state().seed)); assert.match(game.problemWith(t.state().seed, t.state()), /already/);
  for (let i = 0; i < 12; i++) { round(t, "a" + i + "x", "b" + i + "y"); next(t); assert.equal(game.canHelp(t.state()), i >= 9); }
  t.guest.send("hint", { word: "Bread" }); t.deliver(); assert.equal(t.state().hint, null, "not from this list");
  t.guest.send("hint", { word: WORDS.food.ckb.find((w) => w !== t.state().seed) }); t.deliver(); assert.ok(t.state().hint);
  t.host.send("fresh", { yes: true }); t.deliver(); assert.equal(t.state().rounds.length, 12); t.guest.send("fresh", { yes: true }); t.deliver();
  assert.deepEqual([t.state().rounds.length, t.state().round, t.state().phase], [0, 1, "write"]); round(t, "Moon", "moon"); assert.equal(t.state().phase, "end");
});

test("wrong messages change nothing", () => {
  const t = open(); round(t, "Sea", "Tea"); const s = t.state();
  for (const [type, data] of [["same", { yes: 1 }], ["feel", { k: 5 }], ["almost", { text: "x".repeat(31) }], ["almost", { text: " a" }], ["hint", { word: "Bread" }], ["fresh", { yes: true }], ["deal", { word: "Bread" }], ["finish"], ["here"], ["next2"]])
    assert.equal(game.apply(s, { from: "guest", type, data, at: 0 }), s, type);
  t.host.send("feel", { k: 1 }); t.guest.send("feel", { k: 1 }); t.guest.send("feel", { k: -1 }); t.host.send("almost", { text: "دەریاچە" }); t.deliver();
  assert.equal(t.state().warmth, 0); assert.equal(t.state().rounds[0].almost.host, "دەریاچە");
  assert.deepEqual([1, 3, 4, 7, 8].map(game.titleFor), ["One brain, two bodies", "One brain, two bodies", "Telepathy loading", "Telepathy loading", "Took the scenic route"]);
});
