import test from "node:test";
import assert from "node:assert/strict";
import { pair } from "../helpers.js";
import { newState, apply, answerFor, possible, isInRange } from "../../docs/games/number-hunt/rules.js";
import manifest from "../../docs/games/number-hunt/manifest.js";
import { isValidSetting } from "../../docs/js/shared/settings.js";
import { createLogic } from "../../docs/games/number-hunt/logic.js";
import { createGameApi } from "../../docs/js/shared/game-api.js";
import { GRACE_MS } from "../../docs/js/shared/match.js";

const settings = { max: 100, turnTime: 30, numberLine: true, closeReactions: false };
const play = (extra = {}) => {
  let s = newState({ ...settings, ...extra });
  s = apply(s, { from: "host", type: "$lock", at: 0 });
  assert.equal(s.phase, "choose");
  s = apply(s, { from: "guest", type: "$lock", at: 0 });
  assert.equal(s.phase, "rps");
  return apply(s, { type: "$rps", data: { winner: "guest", delay: 1000 }, at: 1000 });
};
const guess = (s, from, value, secret) => {
  s = apply(s, { from, type: "guess", data: { value, turn: s.turn.number }, at: 3000 });
  return apply(s, { from: from === "host" ? "guest" : "host", type: "answer", data: { turn: s.turn.number, ...answerFor(value, secret, s.settings) }, at: 3000 });
};

test("LOCKED: ranges 100, 1,000, 1,000,000 and custom", () => {
  const max = manifest.settings[0];
  for (const ok of [100, 1000, 1000000, 10, 77, 1e9]) assert.ok(isValidSetting(max, ok));
  for (const bad of [9, 1e9 + 1, 50.5, "100", null]) assert.ok(!isValidSetting(max, bad));
  assert.ok(isInRange(1, 100) && isInRange(100, 100) && !isInRange(0, 100) && !isInRange(101, 100) && !isInRange(1.5, 100));
});

test("LOCKED: turns alternate, answers say higher or lower, the first to find it wins", () => {
  let s = play();
  assert.deepEqual([s.turn.player, s.turn.deadline], ["guest", 32000]);
  s = guess(s, "guest", 50, 70);
  assert.equal(s.guesses.guest[0].answer, "higher");
  assert.equal(s.turn.player, "host");
  s = guess(s, "host", 50, 20);
  assert.equal(s.guesses.host[0].answer, "lower");
  s = guess(s, "guest", 70, 70);
  assert.deepEqual([s.phase, s.winner], ["reveal", "guest"]);
});

test("moves that break the rules change nothing", () => {
  const s = play();
  const same = (m, state = s) => assert.equal(apply(state, { at: 2000, ...m }), state, JSON.stringify(m));
  same({ from: "host", type: "guess", data: { value: 5, turn: 1 } });
  same({ from: "guest", type: "guess", data: { value: 101, turn: 1 } });
  same({ from: "guest", type: "guess", data: { value: "5", turn: 1 } });
  same({ from: "guest", type: "guess", data: { value: 5, turn: 2 } });
  same({ from: "guest", type: "guess", data: null });
  same({ from: "host", type: "answer", data: { turn: 1, answer: "correct", close: false } });
  same({ from: "host", type: "$timeout", data: { turn: 1 } });
  same({ from: "host", type: "$reveal", data: { secret: 5, valid: true } });
  same({ from: "host", type: "$lock" });
  const waiting = apply(s, { from: "guest", type: "guess", data: { value: 5, turn: 1 }, at: 2000 });
  same({ from: "guest", type: "guess", data: { value: 6, turn: 1 } }, waiting);
  same({ from: "guest", type: "answer", data: { turn: 1, answer: "correct", close: false } }, waiting);
  same({ from: "host", type: "$timeout", data: { turn: 1 }, at: 1e9 }, waiting);
});

test("time over passes the turn, unlimited never does, and a pause gives time back", () => {
  let s = apply(play(), { from: "host", type: "$resume", data: { ms: 5000 }, at: 2000 });
  assert.equal(s.turn.deadline, 37000);
  s = apply(s, { from: "host", type: "$timeout", data: { turn: 1 }, at: 37000 });
  assert.equal(s.turn.player, "host");
  assert.equal(play({ turnTime: 0 }).turn.deadline, null);
});

test("lies are found at the end", () => {
  const end = (secret, valid = true, extra = {}) => {
    let s = guess(play(extra), "guest", 50, 70);
    s = guess(s, "host", 20, 20);
    s = apply(s, { from: "host", type: "$reveal", data: { secret, valid }, at: 0 });
    return apply(s, { from: "guest", type: "$reveal", data: { secret: 20, valid: true }, at: 0 });
  };
  assert.deepEqual([end(70).phase, end(70).honest], ["over", true]);
  assert.equal(end(30).honest, false);
  assert.equal(end(70, false).honest, false);
  assert.equal(end(700).honest, false);
  assert.equal(end("70").honest, false);
  assert.equal(end(52, true, { closeReactions: true }).honest, false);
});

test("possible numbers and close reactions", () => {
  assert.deepEqual(possible([{ value: 50, answer: "higher" }, { value: 80, answer: "lower" }, { value: 10, answer: "higher" }], 100), { low: 51, high: 79 });
  assert.equal(answerFor(50, 53, settings).close, false);
  assert.equal(answerFor(50, 53, { ...settings, closeReactions: true }).close, true);
  assert.equal(answerFor(50, 60, { ...settings, closeReactions: true }).close, false);
});

// ---- complete matches with two devices ----
const start = (options = {}) => pair({ settings, makeGame: (match) => createLogic(createGameApi(match), () => {}), ...options });
const state = (p, who) => p.sides[who].game.state;

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`a complete match, with a reconnect at every stage (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const p = start();
    const stage = () => { p.disconnect(); p.clock.t += 20000; p.reconnect(who); assert.deepEqual(state(p, "host"), state(p, "guest")); };
    stage();
    p.sides.host.game.choose(37); p.deliver(); stage();
    p.sides.guest.game.choose(60); p.deliver(); stage();
    assert.equal(state(p, "host").phase, "rps");
    p.tick(3100);
    p.sides.host.match.chooseRps("rock"); p.deliver(); stage();
    p.sides.guest.match.chooseRps("paper"); p.deliver(); stage();
    assert.equal(state(p, "host").turn.player, "guest");
    p.sides.guest.game.guess(50); p.deliver(); stage();
    assert.equal(state(p, "guest").guesses.guest[0].answer, "lower");
    assert.ok(!JSON.stringify(p.sides.guest.match.snapshot()).match(/\b37\b/), "the host's number must not be on the guest's device");
    p.sides.host.game.guess(60); p.deliver(); stage();
    for (const w of ["host", "guest"]) {
      assert.deepEqual([state(p, w).phase, state(p, w).winner, state(p, w).honest], ["over", "host", true]);
      p.sides[w].match.finish({ winner: state(p, w).winner, verified: state(p, w).honest });
    }
    p.deliver();
    assert.deepEqual(p.sides.host.result, { winner: "host", verified: true });
    assert.deepEqual(p.sides.guest.result, { winner: "host", verified: true });
  });
}

test("an answer lost between guess and answer is given again after a reconnect", () => {
  const p = start({ first: "host" });
  p.sides.host.game.choose(30); p.sides.guest.game.choose(60); p.deliver();
  p.line.up = false;
  p.sides.host.game.guess(10);
  p.disconnect(); p.reconnect(["guest"]);
  assert.equal(state(p, "host").guesses.host[0].answer, "higher");
  assert.deepEqual(state(p, "host"), state(p, "guest"));
});

test("the host ends a turn only after the extra time", () => {
  const p = start({ first: "guest" });
  p.sides.host.game.choose(30); p.sides.guest.game.choose(60); p.deliver();
  p.tick(30000 + GRACE_MS - 100);
  assert.equal(state(p, "guest").turn.player, "guest");
  p.sides.guest.game.guess(5); p.deliver();
  assert.equal(state(p, "host").guesses.guest.length, 1);
  p.tick(30000 + GRACE_MS + 100);
  assert.equal(state(p, "guest").turn.player, "guest");
  assert.equal(state(p, "guest").turn.number, 3);
});
