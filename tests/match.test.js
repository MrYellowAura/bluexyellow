import test from "node:test";
import assert from "node:assert/strict";
import { pair } from "./helpers.js";
import { COUNTDOWN_MS, CHOOSE_MS } from "../docs/js/shared/rps.js";

/** A tiny game that only writes down its messages. */
const recorder = (match) => ({
  log: [],
  onMessage(m) { this.log.push([m.n, m.from, m.type, m.data]); if (m.type === "boom") throw new Error("broken"); },
  getState() { return this.log; }, restore(s) { this.log = s; }, onPause() {}, onResume() {}
});
const logs = (p) => [p.sides.host.game.log, p.sides.guest.game.log];

test("both devices process the same messages in the same order", () => {
  const p = pair({ makeGame: recorder });
  p.sides.guest.match.act("move", 1);
  p.sides.host.match.act("move", 2);
  p.sides.guest.match.act("move", 3);
  p.deliver();
  const [a, b] = logs(p);
  assert.equal(a.length, 3);
  assert.deepEqual(a, b);
});

test("repeated and system messages from the guest are ignored", () => {
  const p = pair({ makeGame: recorder });
  const host = p.sides.host.match;
  host.receiveAct({ a: 1, type: "move", data: 1 });
  host.receiveAct({ a: 1, type: "move", data: 1 });
  host.receiveAct({ a: 2, type: "$timeout", data: { turn: 1 } });
  host.receiveAct({ a: 3, type: "$resume", data: { ms: 1e9 } });
  host.receiveAct({ a: 4, type: "move", data: "x".repeat(20000) });
  host.receiveAct({ a: 9, type: "move", data: 1 });
  host.receiveAct(null);
  p.deliver();
  assert.deepEqual(logs(p)[0].map((m) => m[2]), ["move"]);
  assert.deepEqual(...logs(p));
});

test("a move sent while disconnected arrives exactly once", () => {
  const p = pair({ makeGame: recorder });
  p.line.up = false;
  p.sides.guest.match.act("move", "lost on the way");
  p.disconnect();
  p.sides.guest.match.act("move", "during the pause");
  p.reconnect();
  assert.deepEqual(logs(p)[0].filter((m) => m[2] === "move").map((m) => m[3]), ["lost on the way", "during the pause"]);
  assert.deepEqual(...logs(p));
});

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`rock paper scissors survives a refresh of: ${who.join(" and ") || "nobody"}`, () => {
    const p = pair({ makeGame: recorder });
    p.sides.host.match.startRps(); p.deliver();
    p.disconnect(); p.clock.t += 60000; p.reconnect(who);
    p.tick(COUNTDOWN_MS + 100);
    p.sides.host.match.chooseRps("rock"); p.deliver();
    assert.equal(p.sides.guest.match.core.rps.shows.host, undefined, "a choice must stay hidden");
    assert.ok(!JSON.stringify(p.sides.guest.match.snapshot()).includes('"rock"'));
    p.disconnect(); p.reconnect(who);
    assert.equal(p.sides.host.match.myRpsChoice, "rock");
    p.sides.guest.match.chooseRps("scissors"); p.deliver();
    p.disconnect(); p.reconnect(who);
    for (const side of Object.values(p.sides)) assert.equal(side.match.core.rps.winner, "host");
  });
}

test("a draw repeats, and a missing choice is random", () => {
  const p = pair({ makeGame: recorder });
  p.sides.host.match.startRps(); p.deliver();
  p.tick(COUNTDOWN_MS);
  p.sides.host.match.chooseRps("paper"); p.sides.guest.match.chooseRps("paper"); p.deliver();
  assert.equal(p.sides.guest.match.core.rps.round, 2);
  assert.equal(p.sides.guest.match.core.rps.winner, null);
  for (let i = 0; i < 60 && !p.sides.host.match.core.rps.winner; i++) p.tick(CHOOSE_MS);
  assert.ok(p.sides.host.match.core.rps.winner);
  assert.deepEqual(p.sides.host.match.core.rps, p.sides.guest.match.core.rps);
});

test("changing a choice after locking loses and cannot be verified", () => {
  const p = pair({ makeGame: recorder });
  p.sides.host.match.startRps(); p.deliver(); p.tick(COUNTDOWN_MS);
  p.sides.guest.match.chooseRps("rock"); p.deliver();
  p.vaults.guest.rps.choice = "paper";
  p.sides.host.match.chooseRps("rock"); p.deliver();
  assert.equal(p.sides.host.match.core.rps.winner, "host");
  p.sides.host.match.finish({ winner: "host", verified: true }); p.sides.guest.match.finish({ winner: "host", verified: true }); p.deliver();
  assert.deepEqual(p.sides.host.result, { winner: null, verified: false });
});

test("the loser starts the next match without a round", () => {
  const p = pair({ makeGame: recorder, first: "guest" });
  p.sides.host.match.startRps(); p.deliver();
  assert.deepEqual(logs(p)[1].at(-1).slice(2), ["$rps", { winner: "guest", delay: 0 }]);
});

test("a match ends only when both devices agree", () => {
  const p = pair({ makeGame: recorder });
  p.sides.host.match.finish({ winner: "host", verified: true }); p.deliver();
  assert.equal(p.sides.host.result, null);
  p.disconnect(); p.reconnect(["guest"]);
  p.sides.guest.match.finish({ winner: "guest", verified: true }); p.deliver();
  assert.deepEqual(p.sides.host.result, { winner: null, verified: false });
  assert.deepEqual(p.sides.guest.result, p.sides.host.result);
});

test("an error inside a game is reported, not thrown into the lobby", () => {
  const p = pair({ makeGame: recorder });
  const errors = [];
  for (const s of Object.values(p.sides)) s.match.onError = (e) => errors.push(e.message);
  p.sides.guest.match.act("boom"); p.deliver();
  assert.deepEqual(errors, ["broken", "broken"]);
});

test("refreshing again before the game has loaded loses nothing", () => {
  const p = pair({ makeGame: recorder });
  p.sides.guest.match.act("move", 1); p.deliver();
  p.disconnect(); p.clock.t += 9000;
  const before = p.sides.host.match.snapshot();
  const waiting = p.build("host").match;           // refreshed, but attach() has not been called
  waiting.restore(p.saved.host);
  waiting.pause("refresh");
  assert.deepEqual(p.saved.host, before);
  p.line.up = true;
  p.sides.guest.match.restore(waiting.snapshot()); p.sides.guest.match.resume();
  waiting.resume();
  p.sides.guest.match.act("move", 2); p.deliver();
  waiting.attach(p.sides.host.game); p.deliver();
  assert.deepEqual(logs(p)[0].map((m) => [m[2], m[3]]), [["move", 1], ["$resume", { ms: 9000 }], ["move", 2]]);
  assert.deepEqual(...logs(p));
});

test("locking twice before the first lock has arrived keeps the first secret", () => {
  const p = pair({ makeGame: recorder });
  for (const side of Object.values(p.sides)) { side.match.lockSecret("first"); side.match.lockSecret("second"); }
  p.deliver();
  for (const side of Object.values(p.sides)) side.match.revealSecret();
  p.deliver();
  assert.deepEqual(logs(p)[0].filter((m) => m[2] === "$reveal").map((m) => m[3]), [{ secret: "first", valid: true }, { secret: "first", valid: true }]);
});
