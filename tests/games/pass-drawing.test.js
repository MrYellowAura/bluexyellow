import test from "node:test";
import assert from "node:assert/strict";
import { pair } from "../helpers.js";
import { THEMES, GROUPS, pickThemes } from "../../docs/games/pass-drawing/themes.js";
import { apply, newState, pageOf, artistOf, erases, START_MS, SWAP_MS } from "../../docs/games/pass-drawing/rules.js";
import { createLogic } from "../../docs/games/pass-drawing/logic.js";
import { createGameApi } from "../../docs/js/shared/game-api.js";
import { encode } from "../../docs/js/shared/drawing/marks.js";
import { GRACE_MS } from "../../docs/js/shared/match.js";
import manifest from "../../docs/games/pass-drawing/manifest.js";
import { STAMP_ART } from "../../docs/games/pass-drawing/stamps.js";
import { STAMPS } from "../../docs/games/pass-drawing/rules.js";

const settings = { time: 60, rounds: 3, mystery: false };
const style = { t: "crayon", c: "#112233", s: 10, a: 1, f: 0, l: "solid", m: "none" };
const P = encode([[10, 20]]);

test("LOCKED: 100 different themes, one minute or unlimited, 3 to 5 rounds", () => {
  assert.equal(new Set(THEMES.map((t) => t.name.toLowerCase())).size, 100);
  assert.ok(Object.values(GROUPS).every((g) => g.length === 10));
  const values = (i) => manifest.settings[i].options.map((o) => o.value ?? o);
  assert.ok(values(0).includes(60) && values(0).includes(0));
  assert.deepEqual(values(1), [3, 4, 5]);
  assert.equal(STAMP_ART.length, STAMPS);
});

test("themes come from different groups and do not repeat until most were used", () => {
  let used = [], n = 0;
  const seen = [];
  const random = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 40; i++) { const next = pickThemes(used, random); assert.notEqual(THEMES[next.themes[0]].group, THEMES[next.themes[1]].group); seen.push(...next.themes); used = next.used; }
  assert.equal(new Set(seen).size, 80);
  for (let i = 0; i < 60; i++) used = pickThemes(used, random).used;
});

test("LOCKED: pages are swapped after each round, and an eraser touches only own rounds", () => {
  assert.deepEqual([0, 1, 2].map((r) => [pageOf("host", r), pageOf("guest", r)]), [[0, 1], [1, 0], [0, 1]]);
  for (const r of [0, 1, 2, 3, 4]) for (const p of ["host", "guest"]) assert.equal(artistOf(pageOf(p, r), r), p);
  assert.ok(erases({ layer: 2 }, 0) && erases({ layer: 2 }, 2) && !erases({ layer: 2 }, 1) && !erases({ layer: 1 }, 3));
});

const start = (extra = {}) => { const p = pair({ settings: { ...settings, ...extra }, makeGame: (match) => Object.assign(createLogic(createGameApi(match), () => {}), { lazySave: true }) }); for (const s of Object.values(p.sides)) s.game.ready(); p.deliver(); return p; };
const state = (p, who) => p.sides[who].game.state;
const line = (game, id) => { game.draw({ op: "mark", id, g: id, style, p: P }); game.draw({ op: "end", id, p: P }); };

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`a complete match with swaps, a pause at every stage (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const p = start();
    const stage = () => { p.disconnect(); p.clock.t += 7000; p.reconnect(who); assert.deepEqual(state(p, "host"), state(p, "guest")); };
    assert.equal(state(p, "guest").phase, "draw");
    stage();
    for (let round = 0; round < 3; round++) {
      p.tick(round ? SWAP_MS : START_MS);
      line(p.sides.host.game, "h" + (round * 2 + 1)); line(p.sides.guest.game, "g" + (round * 2 + 1));
      p.sides.guest.game.draw({ op: "mark", id: "g" + (round * 2 + 2), g: "g" + (round * 2 + 2), style, p: P }); p.deliver();
      stage();
      assert.equal(state(p, "host").round, round);
      p.tick(60000 + GRACE_MS - 500);
      assert.equal(state(p, "host").round, round, "the lost time came back");
      p.tick(600);
    }
    for (const w of ["host", "guest"]) assert.equal(state(p, w).phase, "look");
    assert.deepEqual(state(p, "host").pages.map((l) => l.marks.map((m) => m.by[0] + m.layer)), [["h0", "g1", "g1", "h2"], ["g0", "g0", "h1", "g2", "g2"]]);
    p.sides.guest.game.stamp(1, 3, 100.4, 200); p.deliver(); stage();
    assert.deepEqual(state(p, "host").stamps, [{ page: 1, kind: 3, x: 100, y: 200, by: "guest" }]);
    p.sides.host.game.unstamp(1); p.deliver(); assert.equal(state(p, "host").stamps.length, 1);
    p.sides.host.game.finish(); p.deliver(); stage(); assert.equal(state(p, "guest").phase, "look");
    p.sides.guest.game.finish(); p.deliver(); assert.equal(state(p, "host").phase, "over");
  });
}

test("LOCKED: with unlimited time the swap happens when both press Done", () => {
  const p = start({ time: 0 });
  p.tick(START_MS); p.tick(3_600_000);
  assert.equal(state(p, "host").round, 0);
  p.sides.host.game.done(true); p.sides.host.game.done(false); p.sides.guest.game.done(true); p.deliver();
  assert.equal(state(p, "host").round, 0);
  p.sides.host.game.done(true); p.deliver();
  assert.deepEqual([state(p, "host").round, state(p, "guest").round], [1, 1]);
});

test("late or wrong messages change nothing", () => {
  let s = newState(settings);
  const send = (from, type, data, at = 0) => apply(s, { from, type, data, at });
  for (const d of [[1, 2], [1], [1, 500], ["1", 20], null]) assert.equal(send("host", "themes", d), s);
  assert.equal(send("guest", "themes", [1, 20]), s);
  s = send("host", "themes", [1, 20]); s = send("host", "here"); s = send("guest", "here", null, 0);
  assert.equal(send("host", "draw", { op: "mark", id: "h1", g: "h1", style, p: P, round: 0 }, 100), s, "before the start");
  assert.equal(send("host", "draw", { op: "mark", id: "h1", g: "h1", style, p: P, round: 1 }, 9000), s, "for another round");
  assert.equal(send("host", "stamp", { page: 0, kind: 1, x: 1, y: 1 }), s);
  assert.equal(send("host", "finish"), s);
  assert.equal(send("host", "done", { round: 0, value: 1 }), s);
  s = { ...s, phase: "look" };
  for (const d of [{ page: 2, kind: 1, x: 1, y: 1 }, { page: 0, kind: 8, x: 1, y: 1 }, { page: 0, kind: 1, x: NaN, y: 1 }, { page: 0, kind: 1, x: 1, y: 9999 }]) assert.equal(send("host", "stamp", d), s);
});

test("a drawing game is saved every two seconds, and always when it pauses", () => {
  const p = start();
  p.tick(START_MS);
  const before = structuredClone(p.saved.host);
  line(p.sides.host.game, "h1"); p.deliver();
  assert.deepEqual(p.saved.host, before);
  p.disconnect();
  assert.equal(p.saved.host.game.pages[0].marks.length, 1);
});
