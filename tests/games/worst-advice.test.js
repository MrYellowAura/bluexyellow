import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/worst-advice/rules.js";
import { PROBLEMS } from "../../docs/games/worst-advice/problems.js";
import { normalize, isText } from "../../docs/js/shared/text.js";

const open = (more) => textPair(game, { mode: "same", rounds: 3, time: 0, ...more });
const lock = (t, p, value) => { t[p].secret.lock(value, game.label(t.state())); t.deliver(); return t.state(); };
const step = (t, a, b) => { lock(t, "host", a); return lock(t, "guest", b); };
const next = (t) => { for (const p of ["host", "guest"]) t[p].send("next", { round: t.state().pages.length }); t.deliver(); return t.state(); };
const go = (t) => { for (const p of ["host", "guest"]) t[p].send("go", { n: t.state().count }); t.deliver(); };

test("128 different problems, none about danger, illness, violence or abuse", () => {
  assert.equal(PROBLEMS.length, 128); assert.equal(new Set(PROBLEMS.map(normalize)).size, 128);
  for (const p of PROBLEMS) { assert.ok(isText(p, game.MAX.problem, 15), p); assert.match(p, /[.?]$/, p); assert.ok(!/\b(kill|dead body|blood|gun|knife|hit me|hurt|cancer|hospital|drunk|drug|suicide|abus|die|dying|sick|ill)\b/i.test(p), p); }
});

for (const mode of ["same", "worse", "dear"]) for (const who of [[], ["host", "guest"]]) test(`LOCKED: both write the worst advice: ${mode} (refreshed: ${who.join(" and ") || "nobody"})`, () => {
  const t = open({ mode }); 
  for (let r = 1; r <= 3; r++) {
    for (const s of game.STEPS[mode]) {
      t.rest(who); assert.equal(t.state().step, s); const a = s === "laughs" ? 3 : `${s} host ${r}`, b = s === "laughs" ? 1 : `ئامۆژگاری ${s} ${r}`;
      lock(t, "host", a); assert.equal(t.state("guest").got.host, null, "nothing early"); t.rest(who); lock(t, "guest", b); assert.deepEqual(t.state("guest").pages[r - 1][s], { host: a, guest: b });
    }
    const s = t.state(); assert.equal(s.phase, "show"); const h = game.problemFor(s, "host"), g = game.problemFor(s, "guest");
    if (mode === "same") assert.equal(h, g); else assert.notEqual(h, g); if (mode === "dear") assert.deepEqual([h, g], [`ئامۆژگاری problem ${r}`, `problem host ${r}`]); t.rest(who); next(t);
  }
  const s = t.state(); assert.equal(s.phase, "end"); assert.deepEqual(game.laughsOf(s), { host: 3, guest: 9, all: 12 }); const top = game.ranking(s); assert.equal(top.length, 6); assert.deepEqual([top[0].by, top[0].laughs, top[0].round], ["guest", 3, 1]); if (mode === "worse") assert.equal(top[0].after, "after host 1");
  assert.equal(new Set(s.pages.flatMap((x) => x.ids)).size, 6); for (const p of ["host", "guest"]) t[p].send("finish"); t.deliver(); assert.equal(t.state("guest").phase, "over");
});

test("no text and no laugh leaves its device before both are locked", () => {
  const t = open(); lock(t, "host", "Blame the goose"); t.tick(5000); assert.ok(!JSON.stringify(t.wire).includes("goose")); assert.ok(!JSON.stringify(t.sides.host.match.snapshot()).includes("goose")); lock(t, "guest", "Move to sea"); assert.ok(JSON.stringify(t.wire).includes("goose"));
  const at = t.wire.length; lock(t, "guest", 2); assert.ok(t.wire.slice(at).every((x) => x.data.type !== "$reveal")); lock(t, "host", 3); assert.deepEqual(t.state().pages[0].laughs, { host: 3, guest: 2 });
});

test("time: the clock waits for both pages, a pause gives time back, and the unfinished text is used", () => {
  const t = open({ time: 60 }); t.tick(200000); assert.equal(t.state().late, false); t.host.send("go", { n: 1 }); t.deliver(); t.tick(200000); assert.equal(t.state().late, false, "only one page is ready"); t.guest.send("go", { n: 1 }); t.deliver(); t.disconnect(); t.clock.t += 999000; t.reconnect(["guest"]); t.tick(58000); assert.equal(t.state().step, "advice");
  t.host.secret.keep({ drafts: { "advice-1": "  Buy a bigger  hat " } }); t.tick(5000); assert.deepEqual(t.state().pages[0].advice, { host: "Buy a bigger hat", guest: "" }); assert.equal(t.state().step, "laughs"); assert.equal(t.state().locked.host, true, "nothing to laugh about"); lock(t, "guest", 2); assert.equal(t.state().phase, "show"); assert.deepEqual(t.state().pages[0].laughs, { host: 0, guest: 2 });
  next(t); go(t); t.tick(62000); assert.equal(t.state().phase, "show", "both wrote nothing, and the game goes on"); assert.deepEqual(t.state().pages[1].laughs, { host: 0, guest: 0 });
  const d = open({ mode: "dear" }); step(d, "", "My hat is shy"); assert.equal(game.problemFor(d.state(), "guest"), PROBLEMS[d.state().pages[0].ids[0]]); assert.equal(game.problemFor(d.state(), "host"), "My hat is shy");
});

test("wrong messages and wrong secrets change nothing or count as empty", () => {
  const t = open(); const s = t.state(); for (const [from, type, data] of [["guest", "deal", { ids: [1, 2] }], ["host", "deal", { ids: [1, 2] }], ["host", "next", { round: 1 }], ["host", "$reveal", { label: "advice-1", secret: "x", valid: true }], ["host", "$lock", { label: "laughs-1" }], ["guest", "finish"]]) assert.equal(game.apply(s, { from, type, data, at: 0 }), s, type);
  step(t, "x".repeat(161), "Fine"); assert.deepEqual(t.state().pages[0].advice, { host: "", guest: "Fine" }); assert.equal(t.state().honest, false); lock(t, "host", 9); assert.equal(t.state().pages[0].laughs.host, 0);
});
