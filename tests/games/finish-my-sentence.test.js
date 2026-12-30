import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/finish-my-sentence/rules.js";
import { SENTENCES, CATEGORIES } from "../../docs/games/finish-my-sentence/sentences.js";

const open = (more) => textPair(game, { mode: "side", count: 5, time: 0, pages: "surprise", ...more });
const all = (t, type, data) => { for (const w of ["host", "guest"]) t[w].send(type, data); t.deliver(); };
const write = (t, a, b) => { const l = game.label(t.state()); t.host.secret.lock(a, l); t.guest.secret.lock(b, l); t.deliver(); };

test("LOCKED: exactly the 256 sentences of the owner, with their numbers", () => {
  const wanted = [...fs.readFileSync(new URL("../../NEW_GAMES.md", import.meta.url), "utf8").split("# 7. The 256 sentences")[1].split("\n---")[0].matchAll(/^(\d+)\. (.+)$/gm)].map((m) => [Number(m[1]), m[2].trim()]);
  assert.equal(SENTENCES.length, 256); assert.deepEqual(SENTENCES.map((s) => [s.id, s.en]), wanted); assert.deepEqual(SENTENCES.map((s) => s.id), Array.from({ length: 256 }, (_, i) => i + 1));
  assert.equal(CATEGORIES.length, 16); for (const c of CATEGORIES) assert.equal(SENTENCES.filter((s) => s.category === c.id && s.mood === c.mood).length, 16);
  assert.ok(SENTENCES.every((s) => s.ckb === null), "Kurdish is hidden until the owner has checked it");
  for (const mood of ["light", "deep", "silly"]) assert.ok(game.poolOf({ settings: { pages: mood }, categories: [] }).length >= 80);
});
test("the ending can stand at the end or in the middle", () => {
  assert.equal(game.joined("We are...", "tired"), "We are tired"); assert.equal(game.joined("من {answer} خۆش دەوێت", "چا"), "من چا خۆش دەوێت"); assert.equal(game.joined("We are...", ""), "We are …");
});

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`Side by Side from the first to the last page (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const t = open(), rest = () => t.rest(who);
    rest(); assert.equal(t.state().phase, "prepare"); t.guest.send("own", { text: "تۆ هەمیشە..." }); t.deliver(); rest(); t.host.send("ready"); t.deliver(); rest(); t.guest.send("ready"); t.deliver(); rest();
    for (let i = 0; i < 5; i++) {
      assert.equal(t.state("guest").phase, "write"); t.host.secret.lock("chai " + i, game.label(t.state())); t.deliver(); rest(); assert.ok(!JSON.stringify(t.wire).includes("chai " + i));
      t.guest.secret.lock(i === 2 ? "Chai  2!".replace("  ", " ") : "خەو", game.label(t.state())); t.deliver(); rest(); assert.equal(t.state().phase, "show"); assert.equal(t.state().pages.at(-1).gold, i === 2);
      t.guest.send("talk", { more: true }); t.host.send("talk", { text: "Because." }); t.host.send("fav", { yes: i === 1 }); t.deliver(); rest(); all(t, "next"); rest();
    }
    assert.equal(t.state().phase, "end"); assert.equal(new Set(t.state().pages.map((p) => p.id)).size, 5); assert.deepEqual(game.bookOf(t.state("guest")).pages.map((p) => p.endings.host), ["chai 1"]);
    all(t, "finish"); assert.equal(t.state().phase, "over");
  });
}
test("skip and swap: one player is enough, and nothing is sent about it except a new page", () => {
  const t = open(); all(t, "ready"); const first = t.state().card; t.host.secret.lock("secret ending", "page-1"); t.guest.send("swap", { page: 1 }); t.deliver();
  assert.equal(t.state().page, 1); assert.notEqual(t.state().card, first); assert.ok(!JSON.stringify(t.wire).includes("secret ending"));
  t.host.send("skip", { page: 1 }); t.deliver(); assert.equal(t.state().page, 1, "an old button does nothing"); for (let i = 0; i < 5; i++) { t.host.send("skip", { page: t.state().locks }); t.deliver(); }
  assert.equal(t.state().phase, "end"); assert.equal(t.state().pages.length, 0);
});
test("no sentence comes twice until all chosen ones were used, also in the next match", () => {
  const t = open({ count: 0, pages: "choose" }); for (const id of ["only-us", "silly-truths"]) t.guest.send("category", { id, on: true }); t.guest.send("category", { id: "only-us", on: false }); t.deliver(); assert.equal(game.poolOf(t.state()).length, 16); t.host.numbers;
  t.numbers.host.used = [65, 66, 67, 1]; all(t, "ready"); const seen = [t.state().card]; for (let i = 0; i < 12; i++) { t.host.send("swap", { page: t.state().locks }); t.deliver(); seen.push(t.state().card); }
  assert.equal(new Set(seen).size, 13); assert.ok(!seen.some((id) => [65, 66, 67].includes(id))); assert.ok(seen.every((id) => id >= 65 && id <= 80));
  for (let i = 0; i < 3; i++) { t.host.send("swap", { page: t.state().locks }); t.deliver(); seen.push(t.state().card); } assert.equal(new Set(seen).size, 16); t.host.send("swap", { page: t.state().locks }); t.deliver(); assert.equal(t.state().phase, "write");
  assert.ok(t.numbers.guest.used.every(Number.isInteger)); assert.ok(t.numbers.host.used.includes(1), "other categories are not forgotten");
});
test("Read My Mind: roles change, the writer gives the hearts, and they belong to both", () => {
  const t = open({ mode: "mind" }); all(t, "ready"); assert.equal(t.state().writer, "host"); write(t, "tea", "coffee");
  t.guest.send("hearts", { n: 3 }); t.host.send("next"); t.deliver(); assert.deepEqual([t.state().pages[0].hearts, t.state().next.host], [null, false]);
  t.host.send("hearts", { n: 2 }); all(t, "next"); assert.equal(t.state().writer, "guest"); write(t, "a", "A"); t.guest.send("hearts", { n: 3 }); t.deliver(); assert.equal(game.heartsOf(t.state()), 5);
  all(t, "close", { yes: true }); assert.equal(t.state().phase, "end");
});
test("Runaway Story: turns, 8 to 12 parts, and the clock stops when both are away", () => {
  const t = open({ mode: "story", time: 90 }); all(t, "ready"); const add = (text) => { const { player, number } = t.state().turn; t[player].send("add", { text, turn: number }); t.deliver(); };
  t.guest.send("add", { text: "not my turn", turn: 1 }); t.deliver(); assert.equal(t.state().lines.length, 0); add("x".repeat(121)); assert.equal(t.state().lines.length, 0);
  t.tick(95000); assert.equal(t.state().turn.player, "guest"); t.tick(95000); assert.equal(t.state().turn.deadline, null);
  for (let i = 0; i < 7; i++) add("part " + i); all(t, "theend", { yes: true }); assert.equal(t.state().phase, "story"); add("part 7"); t.host.send("theend", { yes: true }); t.deliver(); t.rest(["guest"]); add("part 8"); assert.equal(t.state().wantEnd.host, false); all(t, "theend", { yes: true });
  assert.equal(t.state().phase, "show"); assert.equal(t.state().pages[0].lines.length, 9); all(t, "next"); for (let i = 0; i < 12; i++) add("p" + i); assert.equal(t.state().phase, "show"); all(t, "close", { yes: true }); assert.equal(t.state().phase, "end");
});
test("time over: the page opens with one ending; own sentences live in the lobby only", () => {
  const t = open({ time: 90 }); t.host.send("own", { text: "Our cat..." }); t.guest.send("own", { text: "our cat" }); t.deliver(); assert.equal(t.state().own.length, 1); all(t, "ready"); t.host.secret.lock("tea", "page-1"); t.deliver(); t.tick(95000); assert.deepEqual(t.state().pages[0].endings, { host: "tea", guest: "" });
  assert.ok(!JSON.stringify(t.numbers).includes("cat"));
});
test("wrong messages change nothing", () => {
  const t = open(); const s = t.state(); for (const [type, data] of [["category", { id: "only-us", on: true }], ["own", { text: "ab" }], ["own", { text: "x".repeat(101) }], ["card", { id: 1 }], ["next"], ["skip", { page: 0 }], ["$lock", { label: "page-0" }], ["theend", { yes: true }], ["hearts", { n: 1 }], ["talk", { text: "x" }], ["finish"]]) assert.equal(game.apply(s, { from: "host", type, data, at: 0 }), s, type);
});
