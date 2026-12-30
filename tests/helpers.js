import { Match } from "../docs/js/shared/match.js";

/** Two Match objects joined by a simulated connection, with a clock the test controls. */
export function pair({ settings = {}, first = null, makeGame, id = "a1b2c3d4e5f60718" }) {
  const clock = { t: 1_000_000 };
  const meta = { id, gameId: "test", settings, seed: "s", first, startedAt: clock.t };
  const line = { up: true, wire: [] };
  const sides = {};
  const vaults = { host: {}, guest: {} };
  const saved = { host: null };

  function build(me) {
    const match = new Match({
      meta, me, now: () => clock.t,
      send: (type, data) => { if (line.up) line.wire.push({ to: me === "host" ? "guest" : "host", type, data: structuredClone(data) }); },
      vault: { get: (k) => vaults[me][k] ?? null, set: (k, v) => { vaults[me][k] = structuredClone(v); } },
      save: (s) => { saved[me] = structuredClone(s); }
    });
    match.onFinished = (r) => { sides[me].result = r; };
    match.onGap = () => { throw new Error("a message was lost"); };
    const side = (sides[me] = { match, result: null });
    side.game = makeGame(match, side);
    return side;
  }
  const deliver = () => {
    while (line.wire.length) {
      const { to, type, data } = line.wire.shift();
      if (type === "act") sides.host.match.receiveAct(data);
      else sides[to].match.receiveOrdered(data);
    }
  };
  build("host"); build("guest");
  sides.host.match.attach(sides.host.game);
  sides.guest.match.attach(sides.guest.game);
  deliver();

  return {
    clock, line, sides, vaults, saved, deliver, build,
    disconnect() {
      line.up = false; line.wire.length = 0;
      sides.host.match.pause("lost"); sides.guest.match.pause("lost");
    },
    /** @param {("host"|"guest")[]} refreshed these pages start again from nothing but their tab storage */
    reconnect(refreshed = []) {
      if (refreshed.includes("host")) {
        const { match, game } = build("host");
        match.restore(saved.host);
        match.attach(game);
        match.pause("refresh");
      }
      if (refreshed.includes("guest")) { const { match, game } = build("guest"); match.attach(game); match.pause("refresh"); }
      line.up = true;
      sides.guest.match.restore(sides.host.match.snapshot());
      sides.guest.match.resume();
      sides.host.match.resume();
      deliver();
    },
    tick(ms) {
      clock.t += ms;
      sides.host.match.tick(); sides.guest.match.tick();
      deliver();
    }
  };
}
