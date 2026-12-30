import test from "node:test";
import assert from "node:assert/strict";
import { pair } from "../helpers.js";
import { PAINTINGS, LEVELS, paintingsFor, exampleSvg } from "../../docs/games/paint-together/paintings/index.js";
import { apply, newState, cleanTitle, taskOf, canFlip, TITLE_MAX } from "../../docs/games/paint-together/rules.js";
import { createLogic } from "../../docs/games/paint-together/logic.js";
import { createGameApi } from "../../docs/js/shared/game-api.js";
import { encode } from "../../docs/js/shared/drawing/marks.js";

const style = { t: "oil", c: "#112233", s: 20, a: 0.8, f: 0.2, l: "dash", m: "x" };
const P = encode([[10, 20]]);
const start = (level = "easy") => { const cursors = { host: [], guest: [] }; const p = pair({ settings: { level }, makeGame: (match) => { const api = createGameApi(match); return Object.assign(createLogic(api, () => {}, (...c) => cursors[api.me.id].push(c)), { lazySave: true, onPause() {}, onResume() {} }); } }); p.deliver(); return { p, cursors, game: (w) => p.sides[w].game, state: (w) => p.sides[w].game.state }; };
const line = (game, id) => { game.draw({ op: "mark", id, g: id, style, p: P }); game.draw({ op: "end", id, p: P }); };

test("LOCKED: every painting has 3 to 6 steps that fit its level, and complete tasks", () => {
  assert.equal(new Set(PAINTINGS.map((p) => p.id)).size, PAINTINGS.length);
  assert.equal(new Set(PAINTINGS.map((p) => p.title)).size, PAINTINGS.length);
  const texts = new Set();
  for (const p of PAINTINGS) {
    const [low, high] = LEVELS[p.level].steps;
    assert.ok(p.steps.length >= low && p.steps.length <= high && low >= 3 && high <= 6, p.id);
    assert.ok(p.title && p.style && p.colors.length >= 4 && p.colors.every((c) => /^#[0-9a-f]{6}$/.test(c)), p.id);
    for (const step of p.steps) {
      assert.equal(step.length, 2);
      for (const [text, shapes] of step) {
        assert.match(text, /^[A-Z].{8,60}$/); assert.ok(!texts.has(text), text); texts.add(text);
        assert.match(shapes.replace(/<(\w+)[^>]*class="x"[^>]*\/>/g, ""), /<(path|circle|ellipse|g)/, "a guide needs visible shapes: " + text);
        assert.doesNotMatch(shapes, /NaN|undefined|style=|<script|href/);
      }
    }
    const svg = exampleSvg(p);
    for (const [, id] of svg.matchAll(/url\(#([\w-]+)\)/g)) assert.ok(svg.includes(`id="${id}"`), id);
  }
  for (const level of Object.keys(LEVELS)) assert.ok(PAINTINGS.some((p) => p.level === level));
});

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`a complete painting with a pause at every stage (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const { p, game, state } = start("medium");
    const stage = () => { p.disconnect(); p.clock.t += 5000; p.reconnect(who); assert.deepEqual(state("host"), state("guest")); };
    game("guest").like("midnight-noodles"); p.deliver(); assert.equal(state("host").liked, "midnight-noodles"); stage();
    game("host").pick("midnight-noodles"); p.deliver(); assert.equal(state("guest").phase, "paint");
    for (let step = 0; step < 5; step++) {
      line(game("host"), "h" + (step + 1)); line(game("guest"), "g" + (step + 1)); p.deliver();
      game("guest").want("next"); p.deliver(); assert.equal(state("host").step, step); stage();
      game("host").want("next"); p.deliver(); assert.equal(state("guest").phase, step < 4 ? "paint" : "look");
      stage();
    }
    assert.equal(state("guest").log.marks.length, 10);
    game("host").agree(); game("guest").title("  Our   deer "); p.deliver();
    assert.deepEqual([state("host").title, state("host").agreed], ["Our deer", { host: false, guest: false }]); stage();
    game("host").agree(); p.deliver(); stage(); game("guest").agree(); p.deliver();
    for (const w of ["host", "guest"]) assert.equal(state(w).phase, "over");
  });
}

test("LOCKED: both must agree on a step, and going back keeps the picture", () => {
  const { p, game, state } = start();
  game("host").pick("snail-post"); p.deliver();
  game("host").want("next"); game("host").want(""); game("guest").want("next"); p.deliver(); assert.equal(state("host").step, 0);
  game("host").want("next"); p.deliver(); assert.equal(state("host").step, 1);
  line(game("host"), "h1"); game("host").want("next"); game("guest").want("back"); p.deliver(); assert.equal(state("host").step, 1, "they do not agree");
  game("host").want("back"); p.deliver(); assert.deepEqual([state("guest").step, state("guest").log.marks.length], [0, 1]);
  game("host").want("back"); p.deliver(); assert.equal(state("host").wants.host, "", "nothing before the first step");
});

test("cursors reach only the friend, at most ten times per second, and change nothing", () => {
  const { p, cursors, game, state } = start();
  game("host").pick("snail-post"); p.deliver();
  const before = state("guest");
  for (let i = 0; i < 10; i++) game("host").cursor(i, 5);
  p.deliver(); assert.deepEqual([cursors.guest, cursors.host], [[[0, 5]], []]);
  p.clock.t += 101; game("host").cursor(1e9, 5); p.deliver(); assert.equal(cursors.guest.length, 1);
  assert.equal(state("guest"), before);
});

test("wrong messages change nothing", () => {
  let s = newState({ level: "easy" });
  const send = (from, type, data) => apply(s, { from, type, data, at: 0 });
  for (const [from, type, data] of [["guest", "pick", { id: "snail-post" }], ["host", "pick", { id: "paper-deer" }], ["host", "pick", { id: "constructor" }], ["host", "pick"], ["host", "like", { id: "snail-post" }], ["host", "draw", {}], ["host", "want", { step: 0, want: "next" }], ["host", "title", { title: "x" }], ["host", "agree", { title: "" }]]) assert.equal(send(from, type, data), s, type);
  s = send("host", "pick", { id: "snail-post" });
  for (const d of [null, { step: 1, want: "next" }, { step: 0, want: "jump" }, { step: 0, want: "back" }]) assert.equal(send("host", "want", d), s);
  s = { ...s, phase: "look" };
  for (const title of ["", "   ", 5, null, {}, s.title]) assert.equal(send("host", "title", { title }), s);
  assert.equal(send("host", "agree", { title: "Another title" }), s, "nobody agrees to a title that was not visible");
  assert.equal(cleanTitle("\u202eabc\n<b>" + "x".repeat(99)).length, TITLE_MAX);
  assert.deepEqual([0, 1].map((step) => ["host", "guest"].map((p) => PAINTINGS[0].steps[step].indexOf(taskOf(PAINTINGS[0], step, p)))), [[0, 1], [1, 0]], "the kinds of tasks are swapped");
});

test("LOCKED: ten paintings for two, and everybody keeps one part in all steps", () => {
  const duo = paintingsFor("duo"), { p, game, state } = start("duo");
  assert.ok(duo.length >= 10 && duo.every((x) => x.duo && paintingsFor(x.level).includes(x)));
  for (const x of duo) for (let step = 0; step < x.steps.length; step++) for (const flip of [false, true]) {
    assert.equal(taskOf(x, step, "host", flip), x.steps[step][Number(flip)]); assert.equal(taskOf(x, step, "guest", flip), x.steps[step][1 - Number(flip)]);
  }
  game("host").pick("snail-post"); p.deliver(); assert.equal(state("host").phase, "pick", "not a painting for two");
  game("host").pick(duo[0].id); p.deliver();
  game("guest").flip(); p.deliver(); assert.deepEqual([state("host").flip, state("guest").flip], [true, true]);
  game("host").flip(); game("guest").flip(); p.deliver(); assert.deepEqual(state("host"), state("guest")); assert.equal(state("host").flip, false, "two presses at once count once");
  line(game("host"), "h1"); p.deliver(); assert.equal(canFlip(state("host")), false);
  const before = state("host"); game("guest").flip(); p.deliver(); assert.equal(state("host"), before, "not after the first line");
  for (const w of ["host", "guest"]) game(w).want("next"); p.deliver(); assert.deepEqual([state("guest").step, state("guest").from], [1, 1]);
});
