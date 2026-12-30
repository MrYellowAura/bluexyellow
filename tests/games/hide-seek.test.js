import fs from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { pair } from "../helpers.js";
import { MAPS, designsOf } from "../../docs/games/hide-seek/maps.js";
import { makeScene, footprint, propCells, WIDTH, HEIGHT, STEP } from "../../docs/games/hide-seek/layout.js";
import { answerFor, factsAbout, apply, newState } from "../../docs/games/hide-seek/rules.js";
import { createLogic } from "../../docs/games/hide-seek/logic.js";
import { createGameApi } from "../../docs/js/shared/game-api.js";
import manifest from "../../docs/games/hide-seek/manifest.js";

const settings = { map: "toys", clues: "heat", turnTime: 40 };
const EXPECTED = { toys: [1, 60], picnic: [1, 70], sea: [2, 90], kitchen: [2, 100], market: [3, 130], wizard: [3, 140], city: [4, 170], socks: [4, 180], ink: [5, 230], white: [5, 250],
  garden: [1, 62], beach: [1, 66], bakery: [2, 96], camp: [2, 98], farm: [3, 132], fair: [3, 138], winter: [4, 172], home: [4, 178], forest: [5, 212], cats: [5, 216],
  "garden-pencil": [1, 62], "bakery-pencil": [2, 96], "farm-pencil": [3, 132], "winter-pencil": [4, 172], "cats-pencil": [5, 216] };

test("LOCKED: ten piles, ten scenes and a black and white scene for each number of stars, with at least 40 different designs in each", () => {
  assert.deepEqual(Object.fromEntries(Object.entries(MAPS).map(([id, m]) => [id, [m.stars, m.count]])), EXPECTED);
  assert.deepEqual(manifest.settings[0].options.map((o) => o.value).sort(), Object.keys(MAPS).sort());
  for (const o of manifest.settings[0].options) {
    assert.equal(o.label, `${MAPS[o.value].name} ${"★".repeat(MAPS[o.value].stars)}`);
    assert.ok(fs.existsSync(new URL("../../docs/games/hide-seek/" + o.picture, import.meta.url)), o.picture);
  }
  assert.deepEqual(Object.values(MAPS).filter((m) => m.style === "pencil").map((m) => m.stars).sort(), [1, 2, 3, 4, 5]);
  for (const id in MAPS) {
    const text = typeof MAPS[id].designs === "function" ? MAPS[id].designs() : MAPS[id].designs;
    const shapes = new Set(text.trim().split("\n").map((l) => l.split("|")[2]));
    assert.ok(shapes.size >= 40 && designsOf(id).length >= 40, id);
    assert.ok(new Set(makeScene(id, 3).items.map((i) => i.design)).size >= 40, id);
  }
});

test("the same seed gives the same picture, another seed another one, and enough of every object is visible", () => {
  const places = (s) => s.items.map((i) => [i.x, i.y, i.size, i.turn, i.flip, i.design.name, i.colors]);
  for (const id in MAPS) for (const seed of [1, 2, 3]) {
    const scene = makeScene(id, seed);
    assert.deepEqual(places(scene), places(makeScene(id, seed)));
    assert.notDeepEqual(places(scene), places(makeScene(id, seed + 10)));
    const top = new Map(), total = [];
    // What stands in front is painted later. A prop takes away what it hides.
    const hide = (id) => { for (const p of scene.props ?? []) if (p.before === id) for (const at of propCells(p)) top.delete(`${at % (WIDTH / STEP)} ${Math.floor(at / (WIDTH / STEP))}`); };
    for (const item of scene.items) {
      hide(item.id);
      const cells = footprint(item);
      total.push(0);
      for (let i = 0; i < cells.length; i += 2) {
        const x = Math.floor(item.x / STEP) + cells[i], y = Math.floor(item.y / STEP) + cells[i + 1];
        if (x >= 0 && y >= 0 && x < WIDTH / STEP && y < HEIGHT / STEP) { top.set(`${x} ${y}`, item.id); total[item.id]++; }
      }
      assert.ok(item.size > 100, "large enough to select");
    }
    hide(scene.items.length);
    const seen = total.map(() => 0);
    for (const item of top.values()) seen[item]++;
    seen.forEach((n, i) => assert.ok(n / total[i] >= 0.4, `${id} ${scene.items[i].design.name}: ${n / total[i]}`));
  }
});

test("clues: heat follows the distance, hints come after every third wrong look, no clues tell nothing", () => {
  const scene = makeScene("toys", 1), secret = 7;
  const far = [...scene.items].sort((a, b) => Math.hypot(a.x - scene.items[7].x, a.y - scene.items[7].y) - Math.hypot(b.x - scene.items[7].x, b.y - scene.items[7].y)).map((i) => i.id);
  const heat = (id) => answerFor(id, "host", secret, [], settings, scene).heat;
  assert.ok(heat(far[1]) >= 3 && heat(far.at(-1)) <= 1);
  assert.deepEqual(answerFor(secret, "host", secret, [], settings, scene), { found: true, heat: null, fact: null });
  const looks = [], hints = { ...settings, clues: "hints" };
  for (const id of far.slice(1, 8)) looks.push({ by: "host", item: id, ...answerFor(id, "host", secret, looks, hints, scene) });
  assert.deepEqual(looks.map((l) => l.fact), [null, null, factsAbout(scene.items[7], "toys")[0], null, null, factsAbout(scene.items[7], "toys")[1], null]);
  assert.deepEqual(answerFor(far[3], "host", secret, looks, { ...settings, clues: "none" }, scene), { found: false, heat: null, fact: null });
  for (const id in MAPS) for (const item of makeScene(id, 1).items) assert.ok(factsAbout(item, id).length >= 3 && !factsAbout(item, id).join().includes("undefined"), id);
});

test("moves that break the rules change nothing", () => {
  const scene = makeScene("toys", 1);
  let s = newState(settings);
  for (const from of ["host", "guest"]) s = apply(s, { from, type: "$lock", at: 0 }, scene);
  s = apply(s, { type: "$rps", data: { winner: "guest", delay: 0 }, at: 0 }, scene);
  const same = (m, state = s) => assert.equal(apply(state, { at: 1, ...m }, scene), state, JSON.stringify(m));
  same({ from: "host", type: "look", data: { item: 3, turn: 1 } });
  for (const data of [null, { item: 60, turn: 1 }, { item: -1, turn: 1 }, { item: "3", turn: 1 }, { item: 3, turn: 2 }]) same({ from: "guest", type: "look", data });
  same({ from: "host", type: "answer", data: { turn: 1, found: true, heat: null, fact: null } });
  const waiting = apply(s, { from: "guest", type: "look", data: { item: 3, turn: 1 }, at: 1 }, scene);
  same({ from: "guest", type: "answer", data: { turn: 1, found: true, heat: null, fact: null } }, waiting);
  same({ from: "host", type: "answer", data: { turn: 1, found: false, heat: 9, fact: null } }, waiting);
  const next = apply(waiting, { from: "host", type: "answer", data: { turn: 1, found: false, heat: 1, fact: null }, at: 1 }, scene);
  assert.equal(next.turn.player, "host");
  const later = { ...next, turn: { ...next.turn, player: "guest" } };
  same({ from: "guest", type: "look", data: { item: 3, turn: 2 } }, later);
  assert.equal(apply(next, { from: "host", type: "$timeout", data: { turn: 2 }, at: 41000 }, scene).turn.player, "guest");
});

const start = (extra = {}) => pair({ settings: { ...settings, ...extra }, first: "host", makeGame: (match) => createLogic(createGameApi(match), () => {}) });
const state = (p, who) => p.sides[who].game.state;
for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`LOCKED: a complete match, the first to find the other wins (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const p = start({ clues: "hints" });
    const stage = () => { p.disconnect(); p.clock.t += 9000; p.reconnect(who); assert.deepEqual(state(p, "host"), state(p, "guest")); };
    stage();
    p.sides.host.game.hide(11); p.deliver(); stage();
    p.sides.guest.game.hide(22); p.deliver(); stage();
    for (const [by, item] of [["host", 1], ["guest", 2], ["host", 3], ["guest", 4], ["host", 5]]) {
      assert.equal(state(p, "guest").turn.player, by, "turns alternate");
      p.sides[by].game.look(item); p.deliver(); stage();
    }
    assert.ok(state(p, "host").looks.at(-1).fact);
    assert.ok(!JSON.stringify(p.sides.guest.match.snapshot().core).includes("11,"));
    p.sides.guest.game.look(11); p.deliver(); stage();
    for (const w of ["host", "guest"]) assert.deepEqual([state(p, w).phase, state(p, w).winner, state(p, w).honest, state(p, w).secrets], ["over", "guest", true, { host: 11, guest: 22 }]);
  });
}

test("a lie about the heat is found at the end", () => {
  const p = start();
  p.sides.host.game.hide(11); p.sides.guest.game.hide(22); p.deliver();
  p.sides.host.match.act("look", { item: 1, turn: 1 });
  const right = answerFor(1, "host", 22, [], settings, p.sides.host.game.scene).heat;
  p.sides.guest.game.state = { ...state(p, "guest") };
  // The guest's device answers wrongly, before the honest answer can be given.
  const cheat = { ...state(p, "host"), looks: [{ by: "host", item: 1, found: false, heat: (right + 1) % 5, fact: null }], phase: "reveal", winner: "guest", waiting: null };
  const end = apply(apply(cheat, { from: "host", type: "$reveal", data: { secret: 11, valid: true }, at: 0 }, p.sides.host.game.scene), { from: "guest", type: "$reveal", data: { secret: 22, valid: true }, at: 0 }, p.sides.host.game.scene);
  assert.deepEqual([end.phase, end.honest], ["over", false]);
});
