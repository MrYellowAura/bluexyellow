import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/more-likely/rules.js";
import { STATEMENTS, GROUPS } from "../../docs/games/more-likely/statements.js";
import { normalize } from "../../docs/js/shared/text.js";

const open = (count = 5) => textPair(game, { count });
const vote = (t, a, b) => { t.host.secret.lock(a, game.label(t.state())); t.deliver(); t.guest.secret.lock(b, game.label(t.state())); t.deliver(); return t.state(); };
const next = (t, who = "host") => { t[who].send("next", { no: t.state().no }); t.deliver(); return t.state(); };

test("128 different statements, 32 in each of the 4 groups", () => {
  assert.equal(STATEMENTS.length, 128); assert.deepEqual(Object.entries(GROUPS).map(([g, l]) => [g, l.length]), [["everyday", 32], ["silly", 32], ["romantic", 32], ["future", 32]]);
  assert.equal(new Set(STATEMENTS.map((s) => normalize(s.text))).size, 128); for (const { text } of STATEMENTS) { assert.ok(text.length >= 12 && text.length <= 80 && text === text.trim(), text); assert.ok(!/[?.!]$/.test(text.replace(/["”]$/, "")) || /\?"/.test(text), text); }
  assert.ok(!/\b(ex|fat|ugly|stupid|debt|broke|cancer|ill|sick)\b/i.test(STATEMENTS.map((s) => s.text).join(" ")));
});

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) test(`LOCKED: statement, two secret votes, both revealed together, next (refreshed: ${who.join(" and ") || "nobody"})`, () => {
  const t = open(); const plan = [["host", "host"], ["guest", "guest"], ["host", "guest"], ["guest", "host"], ["guest", "guest"]];
  plan.forEach(([a, b], i) => {
    t.rest(who); assert.equal(t.state().phase, "vote"); t.host.secret.lock(a, game.label(t.state())); t.deliver(); t.rest(who); assert.deepEqual(t.state("guest").votes, { host: null, guest: null });
    t.guest.secret.lock(b, game.label(t.state())); t.deliver(); t.rest(who); assert.equal(t.state().phase, "show"); assert.deepEqual(t.state("guest").answers[i].votes, { host: a, guest: b }); next(t, i % 2 ? "guest" : "host");
  });
  const s = t.state(); assert.equal(s.phase, "end"); assert.deepEqual(game.crowns(s), { host: 1, guest: 2 }); assert.equal(game.agreements(s), 3); assert.equal(new Set(s.asked).size, 5);
  for (const p of ["host", "guest"]) t[p].send("finish"); t.deliver(); assert.equal(t.state("guest").phase, "over");
});

test("a vote leaves its device only when both are locked", () => {
  const t = open(); t.host.secret.lock("guest", "vote-1"); t.deliver(); t.sides.host.match.revealSecret("vote-1"); assert.ok(t.log.every((m) => m.type !== "$reveal" || m.from !== "host" || t.state().votes.host === null)); assert.equal(t.state("guest").votes.host, null);
  const u = open(); u.host.secret.lock("guest", "vote-1"); u.deliver(); u.tick(9000); assert.ok(u.wire.every((x) => x.data.type !== "$reveal")); u.guest.secret.lock("host", "vote-1"); u.deliver(); const types = u.wire.filter((x) => x.type === "ord").map((x) => x.data.type); assert.ok(types.indexOf("$reveal") > types.lastIndexOf("$lock"));
});

test("skip is always allowed before the votes appear, does not count, and a double tap skips only one", () => {
  const t = open(); const first = t.state().id; t.host.secret.lock("host", "vote-1"); t.deliver(); t.guest.send("skip", { no: 1 }); t.host.send("skip", { no: 1 }); t.deliver(); let s = t.state(); assert.equal(s.no, 2); assert.notEqual(s.id, first); assert.equal(s.answers.length, 0); assert.deepEqual(s.locked, { host: false, guest: false });
  vote(t, "host", "host"); t.guest.send("next", { no: 2 }); t.host.send("next", { no: 2 }); t.deliver(); s = t.state(); assert.equal(s.no, 3); assert.equal(s.answers.length, 1);
});

test("endless: until somebody ends it, and at most 128 without repeating", () => {
  const t = open(0); t.host.send("stop"); t.deliver(); assert.equal(t.state().phase, "vote", "not before the first answer"); for (let i = 0; i < 30; i++) { vote(t, "host", i % 2 ? "host" : "guest"); next(t); } t.guest.send("stop"); t.deliver(); assert.equal(t.state().phase, "end"); assert.equal(new Set(t.state().asked).size, 31);
  const u = open(0); for (let i = 0; i < 128; i++) { assert.equal(u.state().phase, "vote"); vote(u, "host", "host"); next(u); } assert.equal(u.state().phase, "end"); assert.equal(new Set(u.state().asked).size, 128);
  const v = open(5); vote(v, "host", "host"); v.host.send("stop"); v.deliver(); assert.equal(v.state().phase, "show");
});

test("wrong messages change nothing", () => {
  const t = open(); const s = t.state(); for (const [from, type, data] of [["guest", "deal", { id: 3 }], ["host", "deal", { id: 3 }], ["host", "next", { no: 1 }], ["host", "skip", { no: 9 }], ["host", "skip", null], ["host", "$reveal", { label: "vote-1", secret: "host", valid: true }], ["host", "$lock", { label: "vote-2" }], ["guest", "finish"]]) assert.equal(game.apply(s, { from, type, data, at: 0 }), s, type);
  const bad = game.apply({ ...s, locked: { host: true, guest: true } }, { from: "guest", type: "$reveal", data: { label: "vote-1", secret: "both", valid: true }, at: 0 }); assert.equal(bad.honest, false); assert.equal(bad.phase, "deal");
});
