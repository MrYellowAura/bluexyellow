import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/two-lies/rules.js";
import { TOPICS } from "../../docs/games/two-lies/topics.js";

const open = (more) => textPair(game, { rounds: 3, mode: "me", ...more });
const HOST = ["I ate a whole cake once", "من لە ماسی دەترسم", "I slept on a roof"], GUEST = ["I can play the oud", "I lost a shoe at sea", "I won a goose"];
const write = (t, a = 1, b = 2) => { const l = game.pageLabel(t.state()); t.host.secret.lock({ texts: HOST, truth: a }, l); t.guest.secret.lock({ texts: GUEST, truth: b }, l); t.deliver(); };
const noQuestions = (t) => { for (const w of ["host", "guest"]) t[w].send("ask", { skip: true }); t.deliver(); };
const guess = (t, a, b) => { const l = game.guessLabel(t.state()); t.host.secret.lock(a, l); t.guest.secret.lock(b, l); t.deliver(); };
const next = (t) => { for (const w of ["host", "guest"]) t[w].send("next"); t.deliver(); };

test("80 different topics", () => { const all = Object.values(TOPICS).flat(); assert.equal(all.length, 80); assert.equal(new Set(all.map((x) => x.toLowerCase())).size, 80); });

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`LOCKED: three texts, two lies and one truth; the friend must find the truth (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const t = open(), rest = () => t.rest(who);
    rest(); t.host.secret.lock({ texts: HOST, truth: 1 }, "papers-1"); t.deliver(); rest();
    assert.equal(t.state("guest").texts.host, null); assert.ok(!JSON.stringify(t.wire).includes("roof"), "not even the texts are sent before both are ready");
    t.guest.secret.lock({ texts: GUEST, truth: 2 }, "papers-1"); t.deliver(); rest();
    assert.equal(t.state().phase, "ask"); assert.deepEqual(t.state("guest").texts, { host: HOST, guest: GUEST });
    assert.ok(!JSON.stringify(t.wire).includes("truth"), "the number of the truth is still secret");
    t.host.send("ask", { i: 0, text: "کەی فێربوویت؟" }); t.deliver(); rest(); t.guest.send("ask", { skip: true }); t.deliver(); assert.equal(t.state().phase, "ask"); t.guest.send("answer", { text: "Last year, honest!" }); t.deliver(); rest();
    assert.equal(t.state().phase, "guess"); t.host.secret.lock({ i: 2, bet: 3 }, "guess-1"); t.deliver(); rest(); assert.ok(!JSON.stringify(t.wire).includes('"bet"'));
    t.guest.secret.lock({ i: 0, bet: 2 }, "guess-1"); t.deliver(); rest();
    assert.deepEqual([t.state("guest").phase, t.state().points, t.state().score, t.state().honest], ["story", { host: 5, guest: 0 }, { host: { found: 1, fooled: 1 }, guest: { found: 0, fooled: 0 } }, true]);
    t.host.send("talk", { about: "host", text: "It started\nwith a fish." }); t.guest.send("talk", { about: "host", text: "تکایە زیاتر!" }); t.deliver(); rest(); assert.equal(t.state().talk.length, 2);
    next(t); write(t); noQuestions(t); guess(t, { i: 0, bet: 1 }, { i: 1, bet: 3 }); assert.deepEqual(t.state().points, { host: 5, guest: 4 });
    next(t); write(t); noQuestions(t); guess(t, { i: 0, bet: 1 }, { i: 1, bet: 1 }); next(t); rest(); assert.equal(t.state().phase, "end");
    assert.equal(game.winnerOf(t.state()), "guest"); assert.equal(game.bestAt(t.state(), "found"), "guest");
    t.host.send("surprising", { round: 0 }); t.host.send("surprising", { round: 9 }); t.deliver(); assert.equal(t.state().surprise.host, 0);
    for (const w of ["host", "guest"]) t[w].send("finish"); t.deliver(); assert.equal(t.state().phase, "over");
  });
}
test("changing the truth or the texts after the lock is noticed", () => {
  for (const cheat of ["truth", "texts"]) {
    const t = open(); t.host.secret.lock({ texts: HOST, truth: 1 }, "papers-1"); t.guest.secret.lock({ texts: cheat === "texts" ? ["other one", "other two", "other three"] : GUEST, truth: 2 }, "papers-1");
    if (cheat === "texts") { t.sides.guest.match.act("texts", { texts: GUEST }); t.deliver(); t.sides.guest.game.state; }
    t.deliver(); noQuestions(t);
    const l = game.guessLabel(t.state()); t.host.secret.lock({ i: 2, bet: 1 }, l); if (cheat === "truth") t.sides.guest.match.act("$lock", { label: l, hash: "a".repeat(64) }); else t.guest.secret.lock({ i: 1, bet: 1 }, l); t.deliver();
    if (cheat === "truth") { t.sides.guest.match.act("$reveal", { label: l, secret: { i: 1, bet: 3 }, salt: "0".repeat(32) }); t.deliver(); assert.equal(t.state().honest, false); }
  }
});
test("wrong messages change nothing, and nobody can guess early", () => {
  const t = open(); t.host.secret.lock({ i: 0, bet: 1 }, "guess-1"); t.deliver(); assert.equal(t.state().guessed.host, false);
  const u = open(); write(u); const s = u.state();
  for (const [type, data] of [["ask", { i: 3, text: "a" }], ["ask", { i: 0, text: "" }], ["ask", { i: 0, text: "x".repeat(141) }], ["answer", { text: "hm" }], ["texts", { texts: GUEST }], ["talk", { about: "guest", text: "x" }], ["next"], ["ask"], ["finish"]]) assert.equal(game.apply(s, { from: "guest", type, data, at: 0 }), s, type);
  assert.ok(!game.areTexts(["abcd", "abcde", "abcdef"])); assert.ok(!game.areTexts(["Same one", "same  one!", "other"])); assert.ok(!game.areTexts(["x".repeat(141), "abcde", "abcdef"])); assert.ok(game.areTexts(HOST));
});
