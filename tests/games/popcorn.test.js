import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/popcorn/rules.js";
import { RISK, MOST, riskOf, chanceAfter, FIRST, LAST } from "../../docs/games/popcorn/risk.js";
import { duel } from "../../tools/popcorn-simulation.js";
import { other } from "../../docs/js/shared/turns.js";

const rps = (t, a = "rock", b = "scissors") => { t.sides.host.match.chooseRps(a); t.sides.guest.match.chooseRps(b); t.deliver(); };
const open = (time = 0) => { const t = textPair(game, { time }); rps(t); return t; };
const go = (t) => { const s = t.state(); t[s.player].send("go", { n: s.number }); t.deliver(); };
/** One whole turn: the page is ready, and the player adds k pieces. */
const add = (t, k) => { if (t.state().phase === "land") go(t); const s = t.state(); t[s.player].send("add", { n: s.number, k }); t.deliver(); return t.state(); };
const next = (t) => { for (const p of ["host", "guest"]) t[p].send("next", { round: t.state().round }); t.deliver(); };
const burst = (t, k = 3) => { while (["land", "turn"].includes(t.state().phase)) add(t, t.state().must ? 2 : k); return t.state(); };

test("the risk of each piece is the same as with a hidden moment after 4 to 16 pieces", () => {
  for (let n = 1; n <= FIRST; n++) assert.equal(RISK[n], 0);
  for (let n = FIRST + 2; n < MOST; n++) assert.ok(RISK[n] > RISK[n - 1], "it only grows"); assert.equal(riskOf(MOST), 1); assert.equal(riskOf(99), 1);
  assert.ok(Math.abs(chanceAfter(10, 11) - 0.1) < 1e-9 && Math.abs(chanceAfter(10, 12) - 0.14) < 1e-9 && chanceAfter(10, 10) === 0);
  const N = 200000, hidden = Array(50).fill(0), ours = Array(50).fill(0);
  for (let i = 0; i < N; i++) {
    const moment = FIRST + Math.floor(Math.random() * (LAST - FIRST + 1));
    let a = 1, b = 1; while (Math.random() >= chanceAfter(moment, a)) a++; while (Math.random() >= riskOf(b)) b++; hidden[a]++; ours[b]++;
  }
  const mean = (x) => x.reduce((s, c, i) => s + c * i, 0) / N; assert.ok(Math.abs(mean(hidden) - mean(ours)) < 0.08, `${mean(hidden)} ${mean(ours)}`);
  for (let i = 0; i < 50; i++) assert.ok(Math.abs(hidden[i] - ours[i]) / N < 0.006, `${i}: ${hidden[i]} ${ours[i]}`);
});

test("both secret numbers decide, and the chances are even", () => {
  let sum = 0, low = 0; const hex = (i) => i.toString(16).padStart(32, "0");
  for (let i = 0; i < 20000; i++) { const x = game.chanceOf({ host: hex(i), guest: hex(7) }, 3, 1); assert.ok(x >= 0 && x < 1); sum += x; low += x < 0.1; }
  assert.ok(Math.abs(sum / 20000 - 0.5) < 0.01 && Math.abs(low / 20000 - 0.1) < 0.01);
  assert.notEqual(game.chanceOf({ host: hex(1), guest: hex(2) }, 1, 1), game.chanceOf({ host: hex(1), guest: hex(3) }, 1, 1)); assert.notEqual(game.chanceOf({ host: hex(1), guest: hex(2) }, 1, 1), game.chanceOf({ host: hex(4), guest: hex(2) }, 1, 1));
});

test("balance: always 1 and always 3 lose clearly to players who start bold and slow down", () => {
  for (const good of ["3 until 8 pieces, then 1", "3 until 10 pieces, then 1", "3 until 12 pieces, then 1"]) for (const bad of ["always 1", "always 3"]) {
    const { wins } = duel(good, bad, 4000, "end"); assert.ok(wins > 0.66, `${good} against ${bad}: ${wins}`);
  }
});

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) test(`LOCKED: turns of 1, 2 or 3; whoever overflows loses the round (refreshed: ${who.join(" and ") || "nobody"})`, () => {
  const t = open(30); t.rest(who); assert.equal(t.state().player, "host"); let before = t.state(), k = 0;
  while (t.state().phase !== "end") {
    t.rest(who); before = t.state(); const s = add(t, (k++ % 3) + 1), by = before.player; assert.deepEqual(s, t.state("guest"));
    if (s.phase === "land") { assert.equal(s.player, other(by)); assert.equal(s.now[by], before.now[by] + [0, 1, 2, 4][s.last.amount]); assert.equal(s.bowl, before.bowl + s.last.amount); } else {
      const r = s.rounds.at(-1); assert.equal(r.loser, by); assert.equal(r.points[by], 0); assert.equal(s.safe[by], before.safe[by]); assert.equal(s.safe[other(by)], before.safe[other(by)] + before.now[other(by)]);
      if (s.phase === "burst") { t.rest(who); next(t); assert.equal(t.state().player, by, "the loser starts"); assert.equal(t.state().bowl, 0); }
    }
  }
  const s = t.state(), winner = game.winnerOf(s); assert.ok(s.safe[winner] >= 30 && s.safe[other(winner)] < 30 && s.honest);
  for (const p of ["host", "guest"]) t[p].send("finish"); t.deliver(); assert.equal(t.state("guest").phase, "over");
});

test("no number leaves its device before the amount is confirmed", () => {
  const t = open(); go(t); const mine = t.host.secret.of("drop-1"), theirs = t.guest.secret.of("drop-1"); assert.match(mine, /^[a-f0-9]{32}$/);
  for (const p of ["host", "guest"]) t[p].secret.reveal("drop-1"); // even a wrong step of the page is ignored by the rules
  const u = open(); go(u); u.tick(5000); const all = JSON.stringify(u.wire) + JSON.stringify(u.sides.host.match.snapshot()); for (const p of ["host", "guest"]) assert.ok(!all.includes(u[p].secret.of("drop-1")));
  const at = u.wire.length; add(u, 2); assert.ok(u.wire.slice(0, at).every((x) => x.data.type !== "$reveal")); const later = u.wire.slice(at).map((x) => x.data.type); assert.ok(later.indexOf("add") >= 0 && later.indexOf("add") < later.indexOf("$reveal"));
  assert.ok(theirs !== mine);
});

test("You have some: exactly 2 on the next turn, once in a game, and it comes back when it had no effect", () => {
  const t = open(); go(t); t.host.send("some", { n: 1 }); t.deliver(); assert.equal(t.state().trick.host, false); add(t, 1);
  assert.equal(t.state().must, true); go(t); t.guest.send("add", { n: 2, k: 3 }); t.guest.send("add", { n: 2, k: 1 }); t.deliver(); assert.equal(t.state().phase, "turn"); add(t, 2); assert.equal(t.state().must, false); assert.equal(t.state().now.guest, 2);
  go(t); t.host.send("some", { n: 3 }); t.deliver(); assert.equal(t.state().gives, false);
  let back = 0; for (let i = 0; i < 40 && !back; i++) { const u = open(); while (u.state().phase === "land") { go(u); const s = u.state(); if (s.bowl > 9 && s.trick[s.player]) { u[s.player].send("some", { n: s.number }); u.deliver(); } add(u, s.must ? 2 : 3); const e = u.state(); if (e.phase !== "land") { assert.equal(e.must, false); if (s.bowl > 9 && s.trick[s.player]) { assert.equal(e.trick[s.player], true); back++; } } } } assert.ok(back);
});

test("time: one piece falls by itself, or two after You have some; a pause gives the time back", () => {
  const t = open(15); t.tick(60000); assert.equal(t.state().phase, "land", "the clock waits for the page"); go(t); t.disconnect(); t.clock.t += 600000; t.reconnect(["guest"]); t.tick(100); assert.equal(t.state().phase, "turn");
  t.host.send("some", { n: 1 }); t.deliver(); t.tick(17000); assert.equal(t.state().last.late, true); assert.equal(t.state().last.amount, 1); go(t); t.tick(17000); assert.equal(t.state().last.amount, 2); assert.equal(t.state().now.guest, 2);
  const u = open(0); go(u); u.tick(9e6); assert.equal(u.state().phase, "turn");
});

test("wrong messages change nothing", () => {
  const t = open(); go(t); const s = t.state(); for (const [from, type, data] of [["guest", "add", { n: 1, k: 1 }], ["host", "add", { n: 2, k: 1 }], ["host", "add", { n: 1, k: 4 }], ["host", "add", { n: 1, k: "2" }], ["host", "add", null], ["guest", "some", { n: 1 }], ["host", "go", { n: 1 }], ["host", "next", { round: 1 }], ["host", "finish"], ["guest", "$reveal", { label: "drop-1", secret: "a".repeat(32), valid: true }]]) assert.equal(game.apply(s, { from, type, data, at: 0 }), s, type);
  burst(t); assert.equal(t.state().rounds.length, 1);
});
