import test from "node:test";
import assert from "node:assert/strict";
import { encode, decode, newLog, draw, finishAll, isStyle, undoGroup, redoGroup } from "../docs/js/shared/drawing/marks.js";

const style = { t: "pencil", c: "#112233", s: 10, a: 1, f: 0, l: "solid", m: "none" };
const P = encode([[10, 20]]), P2 = encode([[30, 40], [50, 60]]);
const play = (log, ...steps) => steps.reduce((l, [by, d]) => draw(l, by, d), log);
const line = (by, id, extra = {}) => [[by, { op: "mark", id, g: id, style: { ...style, ...extra }, p: P }], [by, { op: "end", id, p: P2 }]];
const visible = (log) => log.marks.filter((m) => !m.gone).map((m) => m.id);

test("points survive the short form", () => {
  const points = [[0, 0], [1200, 900], [-50, 1000], [333.3, 77.7]];
  decode(encode(points)).forEach((p, i) => p.forEach((v, k) => assert.ok(Math.abs(v - points[i][k]) <= 0.21)));
  assert.equal(encode([[1, 2]]).length, 4);
});

test("lines of both players get one order, by their end", () => {
  const log = play(newLog(), ["host", { op: "mark", id: "h1", g: "h1", style, p: P }], ...line("guest", "g1"), ["host", { op: "more", id: "h1", p: P2 }], ["host", { op: "end", id: "h1", p: "" }]);
  assert.deepEqual(visible(log), ["g1", "h1"]);
  assert.equal(log.marks[1].p, P + P2);
  assert.deepEqual(log.open, {});
});

test("undo and redo change only the player's own last mark", () => {
  let log = play(newLog(), ...line("host", "h1"), ...line("guest", "g1"), ...line("host", "h2"));
  log = play(log, ["guest", { op: "undo" }]); assert.deepEqual(visible(log), ["h1", "h2"]);
  log = play(log, ["host", { op: "undo" }], ["host", { op: "undo" }], ["host", { op: "undo" }]); assert.deepEqual(visible(log), []);
  log = play(log, ["host", { op: "redo" }]); assert.deepEqual(visible(log), ["h1"]);
  assert.equal(undoGroup(log, "host", 0), "h1"); assert.equal(redoGroup(log, "host", 0), "h2");
  log = play(log, ...line("host", "h3")); assert.deepEqual(visible(log), ["h1", "h3"]);
  assert.equal(redoGroup(log, "host", 0), null, "nothing comes back after a new mark");
  log = play(log, ["guest", { op: "redo" }]); assert.deepEqual(visible(log), ["h1", "g1", "h3"]);
});

test("a long line of several marks is undone together", () => {
  let log = play(newLog(), ...line("host", "h1"));
  log = play(log, ["host", { op: "mark", id: "h2", g: "h1", style, p: P }], ["host", { op: "end", id: "h2", p: P2 }], ["host", { op: "undo" }]);
  assert.deepEqual(visible(log), []);
});

test("an unfinished line can be dropped, or is finished when the round ends", () => {
  let log = play(newLog(), ["host", { op: "mark", id: "h1", g: "h1", style, p: P }], ["guest", { op: "mark", id: "g1", g: "g1", style, p: P }], ["guest", { op: "drop", id: "h1" }], ["guest", { op: "drop", id: "g1" }]);
  assert.deepEqual(Object.keys(log.open), ["h1"]);
  log = finishAll(log);
  assert.deepEqual([visible(log), log.open], [["h1"], {}]);
  assert.equal(play(log, ["host", { op: "more", id: "h1", p: P }]), log, "late points change nothing");
});

test("wrong drawing messages change nothing", () => {
  const log = play(newLog(), ...line("host", "h5"));
  const bad = [null, 5, {}, { op: "mark" }, { op: "mark", id: "g6", g: "g6", style, p: P }, { op: "mark", id: "h5", g: "h5", style, p: P }, { op: "mark", id: "h4", g: "h4", style, p: P },
    { op: "mark", id: "h6", g: "h6", style: { ...style, c: "red" }, p: P }, { op: "mark", id: "h6", g: "h6", style: { ...style, s: 9999 }, p: P }, { op: "mark", id: "h6", g: "h6", style, p: "<b>" }, { op: "mark", id: "h6", g: "h6", style, p: "" },
    { op: "mark", id: "h6", g: "h6", style, p: "A".repeat(4000) }, { op: "more", id: "h5", p: P }, { op: "more", id: "constructor", p: P }, { op: "redo" }];
  for (const d of bad) assert.equal(draw(log, "host", d), log, JSON.stringify(d)?.slice(0, 80));
  assert.ok(isStyle(style) && !isStyle({ ...style, t: "laser" }) && !isStyle({ ...style, a: NaN }));
});
