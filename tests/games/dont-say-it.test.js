import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/dont-say-it/rules.js";
import { CARDS, CATEGORIES } from "../../docs/games/dont-say-it/cards.js";
import { squawk, emojisIn } from "../../docs/games/dont-say-it/parrot.js";
import { normalize } from "../../docs/js/shared/text.js";

const open = (more) => textPair(game, { time: 120, rounds: 4, words: 3, mode: "together", emojis: true, ...more });
const both = (t, type, data) => { for (const w of ["host", "guest"]) t[w].send(type, data); t.deliver(); };
/** Rock Paper Scissors: the host wins. */
const duel = (t) => { for (const [w, c] of [["host", "rock"], ["guest", "scissors"]]) t.sides[w].match.chooseRps(c); t.deliver(); t.tick(4000); };
const start = (t, describe = true) => { both(t, "ready", { own: 0 }); duel(t); t.host.send("role", { describe }); t.deliver(); };
/** The describer takes the first word of the list. */
const pick = (t, k = 0) => { const s = t.state(), api = t[game.describer(s)], list = game.offer(s, api); api.secret.lock(list[k], game.label(s.round)); t.deliver(); return list; };
const secret = (t) => t[game.describer(t.state())].secret.of(game.label(t.state().round));
const say = (t, who, type, data) => { t[who].send(type, { n: t.state().round, ...data }); t.deliver(); };
const next = (t) => both(t, "next");

test("1000 different words, each with 5 different forbidden words; 32 of the first 256 in each category", () => {
  assert.equal(CARDS.length, 1000); for (const c of Object.keys(CATEGORIES).slice(0, 8)) assert.equal(CARDS.filter((x) => x.category === c).length, 32);
  assert.equal(new Set(CARDS.map((c) => normalize(c.word))).size, CARDS.length);
  for (const c of CARDS) { assert.ok(CATEGORIES[c.category], c.category); assert.ok(game.isCard(c), c.word); assert.equal(new Set(c.no.map(normalize)).size, 5); assert.match(c.level, /^[emh]$/); assert.ok(!c.no.some((w) => squawk(w, { word: c.word, no: [] })), c.word); }
  for (const l of "emh") assert.ok(CARDS.filter((c) => c.level === l).length > 40);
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
  test(`one word for each round, then they change roles (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const t = open(), rest = () => t.rest(who);
    rest(); both(t, "ready", { own: 0 }); rest(); assert.equal(t.state().phase, "rps"); duel(t); rest(); assert.equal(t.state().phase, "role"); assert.equal(t.state().chooser, "host");
    t.guest.send("role", { describe: true }); t.deliver(); assert.equal(t.state().phase, "role", "only the winner chooses"); t.host.send("role", { describe: false }); t.deliver(); rest();
    assert.equal(t.state().phase, "pick"); assert.equal(game.describer(t.state()), "guest"); assert.equal(t.state().turn.deadline, null);
    pick(t, 1); rest(); assert.equal(t.state().phase, "play"); const { word } = secret(t); assert.equal(t.host.secret.of("card-1"), null);
    say(t, "guest", "clue", { text: "بیر بکەرەوە 🐬" }); say(t, "host", "guess", { text: "no idea" }); say(t, "guest", "mark", { i: 1, k: 2 }); rest(); assert.equal(t.state().cards[0].lines[1].mark, 2); assert.ok(!t.wire.some((m) => JSON.stringify(m).includes('"no"')));
    say(t, "host", "guess", { text: word.toUpperCase() + "!" }); rest(); assert.equal(t.state().phase, "recap"); assert.equal(t.state().cards[0].how, "got"); assert.equal(t.state("host").cards[0].card.word, word); next(t); rest();
    assert.equal(game.describer(t.state()), "host"); pick(t); assert.notEqual(secret(t).word, word); say(t, "guest", "guess", { text: "same meaning" }); say(t, "host", "got", { i: 0 }); rest(); assert.equal(game.scoreOf(t.state()).both, 2); next(t);
    assert.equal(game.describer(t.state()), "guest"); pick(t); t.tick(200000); rest(); assert.equal(t.state().cards[2].how, "time"); next(t);
    pick(t); say(t, "guest", "giveup"); rest(); assert.equal(t.state().cards[3].how, "giveup"); next(t);
    assert.equal(t.state().phase, "end"); assert.equal(t.state().honest, true); assert.equal(t.numbers.guest["rounds-4-120"], 2); assert.equal(game.winnerOf(t.state()), null); assert.equal(t.numbers.host.used.length, 4);
    t.host.send("funny", { n: 1, i: 0 }); t.guest.send("wild", { n: 1, i: 1 }); t.guest.send("funny", { n: 1, i: 1 }); t.deliver(); rest(); assert.deepEqual([t.state().funny.host, t.state().wild.guest, t.state().funny.guest], [{ n: 1, i: 0 }, { n: 1, i: 1 }, null]);
    both(t, "finish"); assert.equal(t.state().phase, "over");
  });
}
test("the list has 3, 5 or 7 different words of every level, and nobody else hears about it", () => {
  for (const words of [3, 5, 7]) {
    const t = open({ words }); start(t); const before = t.wire.length, list = game.offer(t.state(), t.host); assert.equal(list.length, words); assert.equal(new Set(list.map((c) => c.word)).size, words); assert.equal(t.wire.length, before);
    for (const l of "emh") assert.ok(list.some((c) => CARDS[c.id - 1].level === l));
    // Nearly all words were used on this device: the list still works.
    t.numbers.host.used = CARDS.slice(3).map((c) => c.id); assert.equal(new Set(game.offer(t.state(), t.host).map((c) => c.word)).size, words); assert.deepEqual(t.numbers.host.used, []);
    t.numbers.host.used = CARDS.slice(0, 500).map((c) => c.id); assert.ok(game.offer(t.state(), t.host).every((c) => c.id > 500));
  }
});
test("a stopped clue costs 3 seconds, and the other device learns only that the parrot screamed", () => {
  const t = open(); start(t); pick(t); const before = t.state().turn.deadline; say(t, "host", "squawk"); assert.equal(t.state().turn.deadline, before - 3000); assert.equal(t.state("guest").squawks, 1);
  assert.deepEqual(Object.keys(t.wire.findLast((m) => m.data?.type === "squawk").data.data), ["n"]); say(t, "guest", "squawk"); assert.equal(t.state().squawks, 1);
});
test("unlimited time, against each other: points go to the describer, and a cheeky word is judged first", () => {
  const t = open({ time: 0, mode: "against" }); start(t); pick(t); assert.equal(t.state().turn.deadline, null); say(t, "host", "cheeky"); assert.equal(t.state().cards[0].cheeky, false); say(t, "guest", "cheeky"); say(t, "guest", "guess", { text: secret(t).word }); next(t); assert.equal(t.state().phase, "recap", "first judge");
  say(t, "host", "judge", { ok: true }); say(t, "guest", "judge", { ok: false }); assert.equal(game.scoreOf(t.state()).host, 1); say(t, "host", "judge", { ok: false }); assert.equal(game.scoreOf(t.state()).host, 0); next(t);
  pick(t); say(t, "host", "guess", { text: secret(t).word }); next(t); pick(t); say(t, "host", "giveup"); next(t); pick(t); say(t, "host", "giveup"); next(t);
  assert.deepEqual(game.scoreOf(t.state()), { host: 0, guest: 1, both: 1 }); assert.equal(game.winnerOf(t.state()), "guest"); assert.deepEqual(Object.keys(t.numbers.host), ["used"]);
});
test("own words are only in the list of their writer, until they were played", () => {
  const t = open({ time: 0 }); t.memory.host = { cards: [{ word: "پشیلەکەمان", no: ["cat", "fur", "Mimi", "sofa", "loud"] }] }; start(t); assert.ok(!game.offer(t.state(), t.guest).some((c) => c.id === 0));
  const list = pick(t); assert.equal(list[0].id, 0); assert.ok(!JSON.stringify(t.wire).includes("Mimi")); say(t, "host", "giveup"); assert.equal(t.state("guest").cards[0].card.word, "پشیلەکەمان"); next(t); pick(t); say(t, "guest", "giveup"); next(t);
  assert.ok(!game.offer(t.state(), t.host).some((c) => c.id === 0)); assert.equal(t.state().honest, true); assert.ok(!JSON.stringify(t.numbers).includes("Mimi"));
});
test("a changed card is noticed, and wrong messages change nothing", () => {
  const t = open(); start(t); const before = t.state();
  for (const [from, type, data] of [["guest", "$lock", { label: "card-1" }], ["host", "$lock", { label: "card-2" }], ["host", "clue", { n: 1, text: "x" }], ["host", "role", { describe: false }], ["host", "giveup", { n: 1 }]]) assert.equal(game.apply(before, { from, type, data, at: 0 }), before, type);
  pick(t); const s = t.state();
  for (const [from, type, data] of [["guest", "clue", { n: 1, text: "x" }], ["host", "guess", { n: 1, text: "x" }], ["host", "clue", { n: 2, text: "x" }], ["host", "clue", { n: 1, text: "x".repeat(61) }], ["guest", "got", { n: 1, i: 0 }], ["host", "got", { n: 1, i: 0 }], ["guest", "giveup", { n: 2 }], ["host", "mark", { n: 1, i: 0, k: 0 }], ["host", "cheeky", { n: 1 }], ["host", "$lock", { label: "card-1" }], ["host", "next"], ["host", "judge", { n: 1, ok: true }], ["host", "funny", { n: 1, i: 0 }], ["host", "$reveal", { label: "card-1", secret: {}, valid: true }]]) assert.equal(game.apply(s, { from, type, data, at: 0 }), s, type);
  const done = game.apply(s, { from: "host", type: "giveup", data: { n: 1 }, at: 0 }); assert.equal(game.apply(done, { from: "host", type: "$reveal", data: { label: "card-1", secret: { id: 1, word: "Pasta", no: CARDS[0].no }, valid: true }, at: 0 }).honest, false);
  assert.ok(!game.isCard({ word: "Cat", no: ["cats", "a", "b", "c", "d"] })); assert.ok(!game.isCard({ word: "Cat", no: ["dog", "dog", "b", "c", "d"] })); assert.ok(!game.isCard({ word: "Cat", no: ["dog"] }));
});
