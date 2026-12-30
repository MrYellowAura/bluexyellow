import assert from "node:assert/strict";
import { pair } from "./helpers.js";
import { createGameApi } from "../docs/js/shared/game-api.js";
import { createTextLogic } from "../docs/js/shared/text-game.js";

/** Two devices with a text game, without pages. `wire` holds every message that really travelled, `log` what the games received. */
export function textPair(game, settings) {
  const wire = [], log = [], social = [], apis = {};
  const memory = { host: null, guest: null }, numbers = { host: {}, guest: {} };
  const p = pair({ settings, makeGame: (match) => {
    const me = match.me;
    const api = createGameApi(match, { memory: { get: () => memory[me], set: (v) => { memory[me] = structuredClone(v); } }, device: { get: (k) => numbers[me][k] ?? null, set: (k, v) => { numbers[me][k] = v; } } });
    apis[me] = api;
    const logic = createTextLogic(api, game, (a, b, m) => { if (m) log.push({ on: me, ...m }); }, (m) => social.push(m));
    return logic;
  } });
  p.line.wire.push = function (...x) { wire.push(...structuredClone(x)); return Array.prototype.push.apply(this, x); };
  for (const side of ["host", "guest"]) p.sides[side].game.ready();
  p.deliver();
  // Read again each time: a refreshed page has a new one.
  for (const side of ["host", "guest"]) Object.defineProperty(p, side, { get: () => apis[side] });
  return Object.assign(p, {
    wire, log, social, memory, numbers,
    state: (who = "host") => p.sides[who].game.state,
    /** Both are disconnected for five seconds; these pages are also refreshed. Then both must know the same. */
    rest(refreshed = []) { p.disconnect(); p.clock.t += 5000; p.reconnect(refreshed); p.deliver(); assert.deepEqual(p.sides.host.game.state, p.sides.guest.game.state); }
  });
}
