import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/dont-say-it/rules.js";
import { CARDS, CATEGORIES } from "../../docs/games/dont-say-it/cards.js";
import { squawk, emojisIn } from "../../docs/games/dont-say-it/parrot.js";
import { normalize } from "../../docs/js/shared/text.js";

const open = (more) => textPair(game, { time: 120, turns: 2, mode: "together", emojis: true, ...more });
const start = (t) => { for (const w of ["host", "guest"]) t[w].send("ready", { own: 0 }); t.deliver(); go(t); };
const go = (t) => { for (const w of ["host", "guest"]) t[w].send("ready"); t.deliver(); };
const secret = (t) => t[game.describer(t.state())].secret.of(game.label(t.state().cards.length));
const say = (t, who, type, data) => { t[who].send(type, { n: t.state().cards.length, ...data }); t.deliver(); };
const next = (t) => { for (const w of ["host", "guest"]) t[w].send("next"); t.deliver(); };

test("LOCKED: at least 256 cards, 32 in each category, each with 5 different forbidden words", () => {
  assert.ok(CARDS.length >= 256); for (const c in CATEGORIES) assert.equal(CARDS.filter((x) => x.category === c).length, 32);
  assert.equal(new Set(CARDS.map((c) => normalize(c.word))).size, CARDS.length);
  for (const c of CARDS) { assert.ok(game.isCard(c), c.word); assert.equal(new Set(c.no.map(normalize)).size, 5); assert.match(c.level, /^[emh]$/); assert.ok(!c.no.some((w) => squawk(w, { word: c.word, no: [] })), c.word); }
  for (const l of "emh") assert.ok(CARDS.some((c) => c.level === l));
});
test("the parrot stops forbidden words, their endings and tricks", () => {
  const pizza = CARDS.find((c) => c.word === "Pizza"), own = { word: "کتێب", no: ["خوێندنەوە", "پەڕە", "نووسەر", "New Year", "art"] };
  for (const clue of ["pizza", "PIZZAS!", "it is cheesy", "two slices", "slicing it", "from Italy", "c h e e s e", "c.h.e.e.s.e", "ch-eese", "p1zza", "ch33se", "cheeeeese", "a delivery man", "it has 5 letters", "five letters", "starts with p", "cheesecake", "p i z z a please", "😀😀😀"]) assert.ok(squawk(clue, pizza), clue);
  for (const clue of ["کتێبەکە", "کتێبێک", "کتێبەکان", "کتێبم", "كتێب", "ک ت ێ ب", "کتیب", "پەڕەکان", "happy new year", "newyear", "art", "arts", "٤ پیت"]) assert.ok(squawk(clue, own), clue);
  for (const clue of ["party", "start", "a new day this year", "smart cartoon", "شتێک لە قوتابخانە", "😀 📚"]) assert.equal(squawk(clue, own), null, clue);
  for (const clue of ["you eat it with friends", "a flat bread with tomato 🍅", "3 people share it", "around the world", "I order it on Friday", "a love letter in a box"]) assert.equal(squawk(clue, pizza), null, clue);
  assert.ok(squawk("the wedding", { word: "A penguin at a wedding", no: [] })); assert.equal(squawk("at a party", { word: "A penguin at a wedding", no: [] }), null);
  assert.deepEqual(squawk("😀", pizza, false), { why: "emoji" }); assert.equal(emojisIn("👨‍👩‍👧 🏳️‍🌈 a"), 2);
  // No card makes the parrot scream at a completely normal clue.
  for (const c of CARDS) assert.ok(!squawk("hmm, please guess", c), c.word);
});

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`one player describes, the other guesses, then they change (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const t = open(), rest = () => t.rest(who);
    rest(); start(t); rest(); assert.equal(t.state().open, true); const { word } = secret(t); rest(); assert.equal(secret(t).word, word, "the same card after a refresh");
    say(t, "host", "clue", { text: "بیر بکەرەوە 🐬" }); say(t, "guest", "guess", { text: "no idea" }); say(t, "host", "mark", { i: 1, k: 2 }); rest(); assert.equal(t.state("guest").cards[0].lines[1].mark, 2);
    assert.ok(!t.wire.some((m) => JSON.stringify(m).includes('"no"'))); assert.equal(t.guest.secret.of("card-1"), null);
    say(t, "guest", "guess", { text: word.toUpperCase() + "!" }); rest(); assert.equal(t.state().cards[0].how, "got"); assert.equal(t.state("guest").cards[0].card.word, word); assert.equal(t.state().open, true); assert.equal(t.state().cards.length, 2); assert.notEqual(secret(t).word, word);
    say(t, "host", "skip"); say(t, "host", "skip"); assert.equal(game.scoreOf(t.state()).both, 1); say(t, "host", "skip"); assert.equal(game.scoreOf(t.state()).both, 0);
    say(t, "guest", "guess", { text: "same meaning" }); say(t, "host", "got", { i: 0 }); rest(); assert.equal(game.scoreOf(t.state()).both, 1);
    t.tick(200000); rest(); assert.equal(t.state().phase, "recap"); assert.ok(t.state("guest").cards.every((c) => c.card)); next(t); rest(); assert.equal(game.describer(t.state()), "guest"); go(t); say(t, "host", "guess", { text: secret(t).word }); t.tick(200000); next(t);
    assert.equal(t.state().phase, "end"); assert.equal(t.state().honest, true); assert.equal(t.numbers.guest["best-2-120"], 2); assert.equal(game.winnerOf(t.state()), null);
    t.host.send("funny", { n: 1, i: 0 }); t.guest.send("wild", { n: 1, i: 1 }); t.guest.send("funny", { n: 1, i: 1 }); t.deliver(); rest(); assert.deepEqual([t.state().funny.host, t.state().wild.guest, t.state().funny.guest], [{ n: 1, i: 0 }, { n: 1, i: 1 }, null]);
    for (const w of ["host", "guest"]) t[w].send("finish"); t.deliver(); assert.equal(t.state().phase, "over");
  });
}
test("a stopped clue costs 3 seconds, and the other device learns only that the parrot screamed", () => {
  const t = open(); start(t); const before = t.state().turn.deadline; say(t, "host", "squawk"); assert.equal(t.state().turn.deadline, before - 3000); assert.equal(t.state("guest").squawks, 1);
  assert.deepEqual(Object.keys(t.wire.findLast((m) => m.data?.type === "squawk").data.data), ["n"]); say(t, "guest", "squawk"); assert.equal(t.state().squawks, 1);
});
test("unlimited time: five cards for each turn; against each other the points go to the describer", () => {
  const t = open({ time: 0, mode: "against" }); start(t); for (let i = 0; i < 5; i++) say(t, "guest", "guess", { text: secret(t).word }); assert.equal(t.state().phase, "recap"); t.guest.send("cheeky", { n: 2 }); t.host.send("cheeky", { n: 3 }); t.deliver(); assert.deepEqual(t.state().cards.map((c) => c.cheeky), [false, true, false, false, false]);
  next(t); assert.equal(t.state().phase, "recap", "first judge the cheeky card"); t.host.send("judge", { n: 2, ok: true }); t.guest.send("judge", { n: 2, ok: false }); t.deliver(); assert.equal(game.scoreOf(t.state()).host, 5); t.host.send("judge", { n: 2, ok: false }); t.deliver(); assert.equal(game.scoreOf(t.state()).host, 4);
  next(t); go(t); for (let i = 0; i < 5; i++) say(t, "guest", "skip"); next(t); assert.deepEqual(game.scoreOf(t.state()), { host: 4, guest: -3, both: 1 }); assert.equal(game.winnerOf(t.state()), "host"); assert.deepEqual(Object.keys(t.numbers.host), ["used"]);
});
test("own cards stay on the device of their writer until they were played", () => {
  const t = open({ time: 0 }); t.memory.host = { cards: [{ word: "پشیلەکەمان", no: ["cat", "fur", "Mimi", "sofa", "loud"] }] }; start(t); let found = false;
  for (let i = 0; i < 5; i++) { const mine = secret(t).id === 0; if (mine) found = true; assert.ok(found && !mine ? true : !JSON.stringify(t.wire).includes("Mimi")); say(t, "host", "skip"); }
  assert.equal(t.state().honest, true); assert.ok(!JSON.stringify(t.numbers).includes("Mimi")); assert.equal(t.state().cards.filter((c) => c.card.id === 0).length, found ? 1 : 0);
});
test("a changed card is noticed, and wrong messages change nothing", () => {
  const t = open(); start(t); const s = t.state();
  for (const [from, type, data] of [["guest", "clue", { n: 1, text: "x" }], ["host", "guess", { n: 1, text: "x" }], ["host", "clue", { n: 2, text: "x" }], ["host", "clue", { n: 1, text: "x".repeat(61) }], ["guest", "got", { n: 1, i: 0 }], ["host", "got", { n: 1, i: 0 }], ["guest", "skip", { n: 1 }], ["host", "mark", { n: 1, i: 0, k: 0 }], ["host", "cheeky", { n: 1 }], ["guest", "$lock", { label: "card-2" }], ["host", "next"], ["host", "judge", { n: 1, ok: true }], ["host", "funny", { n: 1, i: 0 }], ["host", "$reveal", { label: "card-1", secret: {}, valid: true }]]) assert.equal(game.apply(s, { from, type, data, at: 0 }), s, type);
  const done = game.apply(s, { from: "host", type: "skip", data: { n: 1 }, at: 0 }); assert.equal(game.apply(done, { from: "host", type: "$reveal", data: { label: "card-1", secret: { id: 1, word: "Pasta", no: CARDS[0].no }, valid: true }, at: 0 }).honest, false);
  assert.ok(!game.isCard({ word: "Cat", no: ["cats", "a", "b", "c", "d"] })); assert.ok(!game.isCard({ word: "Cat", no: ["dog", "dog", "b", "c", "d"] })); assert.ok(!game.isCard({ word: "Cat", no: ["dog"] }));
});
