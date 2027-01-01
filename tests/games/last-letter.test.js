import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/last-letter/rules.js";
import { other } from "../../docs/js/shared/turns.js";

const open = (more) => { const t = textPair(game, { mode: "against", time: 15, theme: "any", ...more }); t.sides.host.match.chooseRps("rock"); t.sides.guest.match.chooseRps("scissors"); t.deliver(); return t; };
const send = (t, p, type, data = {}) => { t[p].send(type, { n: t.state().number, ...data }); t.deliver(); return t.state(); };
const go = (t) => send(t, t.state().player, "go");
const word = (t, text) => send(t, t.state().player, "word", { text });
const late = (t) => { go(t); t.tick(t.state().turn.deadline - t.clock.t + 1600); return t.state(); };

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) test(`LOCKED: every word starts with the last letter of the word before (refreshed: ${who.join(" and ") || "nobody"})`, () => {
  const t = open(); ["TRAIN", "NIGHT", "TIGER", "RED"].forEach((w, i) => { assert.equal(t.state().player, i % 2 ? "guest" : "host"); t.rest(who); go(t); t.rest(who); word(t, w); assert.equal(t.state("guest").words.at(-1).text, w); assert.equal(game.needed(t.state()), w.at(-1)); });
  const s = t.state(); for (const [w, why] of [["APPLE", /start with D/], ["RED", /start with D/], ["D", /At least 2/], ["DÉJÀ", /A to Z/], ["DON'T", /A to Z/], ["DOG2", /A to Z/], ["DOG HOUSE", /one word/], ["D" + "O".repeat(24), /At most/], ["سڵاو", /A to Z/], ["", /Write/]]) { assert.match(game.problemWith(w, s), why, w); assert.equal(word(t, w), s, w); }
  assert.equal(game.problemWith(" dog ", s), null, "capital letters do not matter"); assert.equal(word(t, "dog"), s, "but they are sent as capitals"); assert.equal(send(t, "guest", "word", { text: "DOG" }), s, "not your turn");
  word(t, "DART"); word(t, "TRAIN"); assert.equal(t.state().words.length, 5, "used before"); assert.match(game.problemWith("TRAIN", { ...t.state() }), /already/);
});

test("LOCKED: 10, 15 or 20 seconds; the clock waits for the page, and a pause gives the time back", () => {
  for (const time of [10, 15, 20]) { const t = open({ time }); t.tick(99000); assert.equal(t.state().hearts.host, 3); go(t); assert.ok(Math.abs(t.state().turn.deadline - t.clock.t - time * 1000) < 1); t.disconnect(); t.clock.t += 900000; t.reconnect(["host"]); t.tick(100); assert.equal(t.state().hearts.host, 3); t.tick(time * 1000 - 2000); assert.equal(t.state().hearts.host, 3); t.tick(4000); assert.equal(t.state().hearts.host, 2); }
  const t = open(); t.sides.guest.match.act("go", { n: 1 }); t.deliver(); assert.equal(t.state().turn.deadline, null, "only the page of the player counts");
});

test("three hearts: after each one the other continues with any word", () => {
  const t = open(); word(t, "TRAIN"); late(t); assert.deepEqual([t.state().hearts.guest, t.state().player, game.needed(t.state())], [2, "host", null]); word(t, "APPLE"); assert.equal(game.needed(t.state()), "E");
  late(t); word(t, "ZOO"); late(t); const s = t.state(); assert.equal(s.phase, "end"); assert.equal(game.winnerOf(s), "host"); assert.equal(s.hearts.guest, 0);
  for (const p of ["host", "guest"]) t[p].send("finish"); t.deliver(); assert.equal(t.state("guest").phase, "over");
});

test("joker: the second-last letter, once in a game", () => {
  const t = open(); assert.equal(send(t, "host", "joker").jokerOn, false, "not for the first word"); word(t, "BOX"); send(t, "guest", "joker"); assert.equal(game.needed(t.state()), "O"); assert.match(game.problemWith("XRAY", t.state()), /with O/); word(t, "ORANGE"); assert.equal(t.state().words.at(-1).joker, true); word(t, "EGG"); assert.equal(send(t, "guest", "joker").jokerOn, false);
});

test("Is that a word? pauses the clock; accepted, refused, taken back; three refusals", () => {
  const t = open(); go(t); word(t, "BLORP"); go(t); t.tick(3000); const left = t.state().turn.deadline - t.clock.t; send(t, "host", "ask"); assert.equal(t.state().phase, "play", "not your own word"); send(t, "guest", "ask"); assert.equal(t.state().phase, "ask"); t.rest(["host", "guest"]); t.tick(500000); assert.equal(t.state().phase, "ask");
  send(t, "guest", "why", { text: "no" }); assert.equal(t.state().ask.why, null); send(t, "host", "why", { text: "A tired frog" }); assert.equal(t.state().ask.why, "A tired frog"); send(t, "guest", "answer", { ok: true }); assert.ok(Math.abs(t.state().turn.deadline - t.clock.t - left) < 10); assert.equal(t.state().words[0].ok, true); send(t, "guest", "ask"); assert.equal(t.state().phase, "play", "only once for each word");
  word(t, "PLUMB"); send(t, "host", "ask"); send(t, "host", "answer", { ok: false }); let s = t.state(); assert.deepEqual([s.player, s.words.length, s.refusals.host, game.needed(s), s.hearts.guest], ["guest", 1, 2, "P", 3]); assert.match(game.problemWith("PLUMB", s), /refused/);
  word(t, "PLUMM"); send(t, "host", "ask"); send(t, "guest", "back"); assert.equal(t.state().refusals.host, 2); for (const w of ["PAA", "PBB"]) { word(t, w); send(t, "host", "ask"); send(t, "host", "answer", { ok: false }); } assert.equal(t.state().refusals.host, 0); word(t, "PCC"); assert.equal(send(t, "host", "ask").phase, "play");
  const u = open(); word(u, "HELLO"); go(u); u.tick(7000); assert.equal(send(u, "guest", "ask").phase, "play", "later than 5 seconds"); word(u, "OVEN"); send(u, "host", "ask"); send(u, "host", "answer", { ok: false }); assert.equal(u.state().player, "guest");
  const j = open(); word(j, "BOX"); send(j, "guest", "joker"); word(j, "OOF"); send(j, "host", "ask"); send(j, "host", "answer", { ok: false }); assert.equal(game.needed(j.state()), "O", "the joker still counts for the next try"); assert.equal(j.state().joker.guest, false);
});

test("together: three minutes, no hearts, a record; asking stops the journey", () => {
  const t = open({ mode: "together", time: 20 }), start = t.clock.t; go(t); const end = t.state().journeyEnd; assert.ok(end >= start + 180000 && end < start + 186000); word(t, "SUN"); go(t); send(t, "guest", "ask"); t.tick(60000); send(t, "host", "why", { text: "The big lamp" }); send(t, "guest", "answer", { ok: true }); assert.ok(Math.abs(t.state().journeyEnd - end - 60000) < 20);
  word(t, "NUT"); send(t, "host", "ask"); t.tick(9000); send(t, "host", "answer", { ok: false }); go(t); assert.ok(Math.abs(t.state().journeyEnd - end - 69000) < 20); word(t, "NET"); late(t); assert.deepEqual(t.state().hearts, { host: 3, guest: 3 }); assert.equal(game.needed(t.state()), null); word(t, "TAP");
  for (let i = 0; i < 30 && t.state().phase !== "end"; i++) late(t); const s = t.state(); assert.equal(s.phase, "end"); assert.equal(game.winnerOf(s), null); assert.ok(t.clock.t >= s.journeyEnd && t.clock.t < s.journeyEnd + 3000); assert.equal(t.numbers.guest["train-20-any"], 3); assert.equal(t.numbers.host["train-20-any"], 3);
});

test("wrong messages change nothing", () => {
  const t = open(); word(t, "TRAIN"); const s = t.state(); for (const [from, type, data] of [["guest", "word", { n: 1, text: "NIGHT" }], ["guest", "word", { n: 2, text: 5 }], ["guest", "word", null], ["guest", "answer", { ok: true }], ["host", "back"], ["host", "why", { text: "x" }], ["host", "ask", { n: 2 }], ["host", "finish"], ["host", "go", { n: 2 }]]) assert.equal(game.apply(s, { from, type, data, at: 0 }), s, type); assert.equal(other("host"), "guest");
});
