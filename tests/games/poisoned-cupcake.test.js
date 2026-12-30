import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/poisoned-cupcake/rules.js";
import manifest from "../../docs/games/poisoned-cupcake/manifest.js";
import { other } from "../../docs/js/shared/turns.js";

const open = (more) => textPair(game, { count: 9, rounds: 1, time: 0, tricks: false, ...more });
const poison = (t, a, b) => { t.host.secret.lock(a, game.label(t.state())); t.guest.secret.lock(b, game.label(t.state())); t.deliver(); };
const rps = (t) => { t.sides.host.match.chooseRps("rock"); t.sides.guest.match.chooseRps("scissors"); t.deliver(); };
const bite = (t, i) => { const { player, number } = t.state().turn; t[player].send("bite", { i, turn: number }); t.deliver(); };
const next = (t) => { for (const w of ["host", "guest"]) t[w].send("next"); t.deliver(); };

test("LOCKED: every number of cupcakes is odd, so the first player has no disadvantage", () => {
  const counts = manifest.settings.find((s) => s.id === "count").options.map((o) => o.value);
  assert.deepEqual(counts, [9, 13, 21]); assert.ok(counts.every((n) => n % 2 === 1));
  // Random but careful players: nobody eats their own poison, except when nothing else is left.
  let lost = 0, total = 0;
  for (let k = 0; k < 40000; k++) {
    let a = Math.floor(Math.random() * 13), b = Math.floor(Math.random() * 13); if (a === b) continue;
    const left = new Set(Array.from({ length: 13 }, (_, i) => i));
    for (let turn = 0; ; turn = 1 - turn) { const own = turn ? b : a, theirs = turn ? a : b, can = [...left].filter((i) => i !== own), i = can[Math.floor(Math.random() * can.length)]; if (i === theirs) { total++; if (!turn) lost++; break; } left.delete(i); }
  }
  assert.ok(Math.abs(lost / total - 0.5) < 0.012, String(lost / total));
});

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`LOCKED: whoever eats the other's poison loses the round (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const t = open({ rounds: 3 }), rest = () => t.rest(who);
    rest(); t.host.secret.lock(2, "poison-1"); t.deliver(); rest(); t.guest.secret.lock(7, "poison-1"); t.deliver(); rest(); rps(t); rest();
    assert.equal(t.state().turn.player, "host");
    bite(t, 0); rest(); assert.equal(t.state("guest").turn.player, "guest"); bite(t, 1); bite(t, 7); rest();
    assert.deepEqual([t.state("guest").loser, t.state().points, t.state().poisons, t.state().honest], ["host", { host: 0, guest: 1 }, { host: 2, guest: 7 }, true]);
    next(t); rest(); poison(t, 3, 3); assert.equal(t.state().turn.player, "guest", "the starter changes every round");
    bite(t, 3); assert.equal(t.state().loser, "guest"); next(t); poison(t, 4, 5); bite(t, 4); rest();
    assert.equal(t.state().loser, "host", "eating your own poison also loses");
    next(t); assert.equal(t.state().phase, "end"); assert.equal(game.winnerOf(t.state()), "guest"); rest();
    for (const w of ["host", "guest"]) t[w].send("finish"); t.deliver(); assert.equal(t.state().phase, "over");
  });
}

test("both poisoned the same cupcake: nobody must eat it, and the round is a draw", () => {
  const t = open(); poison(t, 4, 4); rps(t);
  for (const i of [0, 1, 2, 3, 5, 6, 7, 8]) { assert.equal(t.state().phase, "eat"); bite(t, i); }
  assert.deepEqual([t.state("guest").phase, t.state().loser, t.state().left, t.state().honest, t.state().points], ["round", null, [4], true, { host: 0, guest: 0 }]);
  next(t); assert.equal(game.winnerOf(t.state()), null);
});
test("two different poisons are left: the next player must choose one", () => {
  const t = open(); poison(t, 0, 1); rps(t);
  for (const i of [2, 3, 4, 5, 6, 7, 8]) bite(t, i);
  assert.deepEqual([t.state().left, t.state().turn.player], [[0, 1], "guest"]); bite(t, 0); assert.equal(t.state().loser, "guest");
});

test("no device receives a poison early", () => {
  const t = open(); poison(t, 4, 6); rps(t); bite(t, 0); bite(t, 1);
  assert.ok(!t.wire.some((m) => m.data?.type === "$reveal")); assert.ok(!/"secret"/.test(JSON.stringify(t.sides.host.match.snapshot())));
  assert.deepEqual(t.wire.filter((m) => m.type === "act" && m.data.type === "taste").map((m) => m.data.data), [{ i: 0, mine: false }, { i: 1, mine: false }]);
  assert.ok(!t.wire.some((m) => m.data?.type === "$lock" && ("secret" in m.data.data || "i" in m.data.data)));
});
test("a lie about the own poison is found at the end", () => {
  const t = open(); poison(t, 0, 7); rps(t);
  t.sides.guest.game.onMessage = ((old) => (m) => { if (m.type === "bite" && m.data.i === 7) { t.sides.guest.match.act("taste", { i: 7, mine: false }); } old(m); })(t.sides.guest.game.onMessage);
  bite(t, 7); assert.equal(t.state().phase, "eat"); bite(t, 0); assert.equal(t.state().phase, "round"); assert.equal(t.state().honest, false);
});

test("whispers, faces and tricks: one each, and only from the right player", () => {
  const t = open({ count: 13, tricks: true }); poison(t, 4, 6); rps(t);
  const n = () => t.state().turn.number, send = (w, type, data) => { const s = t.state(); t[w].send(type, { turn: n(), ...data }); t.deliver(); return t.state() !== s; };
  assert.ok(!send("host", "whisper", { kind: "say", k: 0 })); assert.ok(!send("guest", "whisper", { kind: "text", text: "x".repeat(81) }));
  assert.ok(send("guest", "whisper", { kind: "text", text: "ئەوە مەخۆ <b>" })); assert.ok(!send("guest", "whisper", { kind: "say", k: 1 }));
  assert.ok(send("host", "consider", { i: 3 })); assert.ok(!send("guest", "consider", { i: 3 })); assert.ok(send("guest", "face", { k: 2 })); assert.ok(!send("guest", "face", { k: 1 }));
  assert.ok(!send("host", "sniff", { group: [1, 1, 2, 3] })); assert.ok(send("host", "sniff", { group: [6, 1, 2, 3] })); assert.equal(t.state().sniff.yes, true); assert.ok(!send("host", "sniff", { group: [0, 1, 2, 3] }));
  assert.ok(send("host", "swap", { a: 0, b: 12 })); assert.deepEqual([t.state().table[0], t.state().table[12]], [12, 0]);
  assert.ok(!send("host", "dare", { group: [0, 1, 2] })); assert.ok(send("guest", "dare", { group: [0, 1, 2] })); bite(t, 5); assert.equal(t.state().left.length, 13, "not dared"); bite(t, 1);
  assert.equal(t.state().left.length, 12); assert.ok(!send("host", "whisper", { kind: "point", i: 1 }), "already eaten"); assert.ok(send("host", "whisper", { kind: "point", i: 2 }));
  t.disconnect(); t.reconnect(["host", "guest"]); bite(t, 4); assert.equal(t.state().loser, "guest"); assert.equal(t.state().honest, true);
  next(t); t.host.send("best", { n: 1 }); t.host.send("best", { n: 0 }); t.deliver(); assert.equal(t.state().best.host, 0);
});
test("when the time is over the bakery chooses, but never your own poison", () => {
  for (let k = 0; k < 12; k++) {
    const t = open({ time: 30 }); poison(t, 0, 1); rps(t);
    for (let i = 0; i < 9 && t.state().phase === "eat"; i++) { const p = t.state().turn.player; t.tick(35000); if (t.state().phase === "round") { assert.equal(t.state().loser, p); assert.equal(t.state().tastes.at(-1)[p], false); assert.equal(t.state().tastes.at(-1)[other(p)], true); } }
    assert.equal(t.state().phase, "round"); assert.equal(t.state().honest, true);
  }
});
test("the closest escape", () => {
  const t = open(); poison(t, 4, 6); rps(t); bite(t, 0); bite(t, 1); bite(t, 6); assert.deepEqual(game.closestEscape(t.state()), { by: "guest", i: 1, of: 8, round: 1 });
});
