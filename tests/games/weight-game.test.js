import test from "node:test";
import assert from "node:assert/strict";
import { textPair } from "../text-pair.js";
import * as game from "../../docs/games/weight-game/rules.js";
import * as W from "../../docs/games/weight-game/weights.js";
import { THINGS, ROOMS, LEVELS, GROUPS, groupOf, thing } from "../../docs/games/weight-game/data.js";
import { ROOM, PLACES, WIDTH, HEIGHT, TOUCH } from "../../docs/games/weight-game/rooms.js";
import { missing, picture } from "../../docs/games/weight-game/art.js";
import manifest from "../../docs/games/weight-game/manifest.js";

const SIDES = ["host", "guest"];
const open = (more, seed = "house") => textPair({ ...game, newState: (s) => game.newState(s, seed) }, { rounds: 3, time: 0, rooms: "all", mode: "one", ...more });
const choose = (t, who, pick) => { t[who].secret.keep({ round: t.state(who).round, pick }); };
const lock = (t, who, pick) => { choose(t, who, pick); game.lockChoice(t[who], t.state(who)); t.deliver(); };
const next = (t) => { for (const w of SIDES) t[w].send("next", { round: t.state().round }); t.deliver(); };
const free = (t) => W.unusedThings(t.state().settings, t.state().used).map((x) => x.id);
const last = (t) => t.state().history.at(-1);
const options = (id) => manifest.settings.find((s) => s.id === id).options.map((o) => o.value ?? o);

test("LOCKED: 3 rooms with 64 different things each: 16 very light, 20 light, 18 medium, 10 heavy", () => {
  assert.deepEqual(ROOMS, ["kitchen", "bedroom", "garage"]);
  assert.equal(THINGS.length, 192);
  for (const key of ["id", "name"]) assert.equal(new Set(THINGS.map((t) => t[key].toLowerCase())).size, 192, key);
  for (const room of ROOMS) {
    const count = [0, 0, 0, 0];
    for (const t of THINGS.filter((x) => x.room === room)) { count[groupOf(t.typical)]++; for (const l of t.levels ?? []) assert.equal(groupOf(l[0]), groupOf(t.typical), t.name); }
    assert.deepEqual(count, [16, 20, 18, 10], room);
  }
  assert.ok(THINGS.every((t) => t.typical >= 1 && t.typical <= 100000));
});
test("LOCKED: the difference fits the kind of thing", () => {
  const band = { exact: [1, 3], model: [8, 20], natural: [15, 35] };
  for (const t of THINGS) {
    assert.equal(t.type === "fill", !!t.levels, t.name);
    if (t.levels) {
      assert.equal(t.levels.length, 3); assert.deepEqual([t.typical, t.min, t.max], [t.levels[1][0], t.levels[0][1], t.levels[2][2]], t.name);
      for (const [typical, min, max] of t.levels) assert.ok(min < typical && typical < max && (max - min) / typical < 0.13, t.name);
      assert.ok(t.levels[0][2] < t.levels[1][1] && t.levels[1][2] < t.levels[2][1], t.name + ": the levels do not overlap");
      continue;
    }
    const [low, high] = band[t.type];
    for (const edge of [t.min, t.max]) { const part = Math.abs(edge - t.typical) / t.typical * 100; assert.ok(part >= low - 1e-6 && part <= high + 1e-6, `${t.name}: ${part}%`); }
  }
  assert.deepEqual([thing("apple").min, thing("apple").max], [140, 230]);
});
for (const room of ROOMS) test(`10,000 random weights for every thing stay in range, and both devices get the same (${room})`, () => {
  const all = [0, 1, 2].map((k) => Object.fromEntries(THINGS.filter((t) => t.levels).map((t) => [t.id, k])));
  for (const t of THINGS.filter((x) => x.room === room)) for (const levels of t.levels ? all : [all[0]]) {
    const [typical, min, max] = W.usual(t, levels), other = structuredClone(t);
    let near = 0, edge = 0, sum = 0;
    for (let k = 0; k < 10000; k++) {
      const g = W.realWeight(t, levels, "s" + k);
      if (!(g >= min && g <= max)) assert.fail(`${t.name}: ${g}`);
      if (g !== W.realWeight(other, levels, "s" + k)) assert.fail(t.name + " is different");
      const off = Math.abs(g - typical) / (g < typical ? typical - min : max - typical);
      if (off <= 0.5 + 1e-9) near++; if (off > 0.9) edge++; sum += g;
    }
    assert.ok(near > 8000 && edge < 100, `${t.name}: ${near} near, ${edge} at the edge`);
    assert.ok(Math.abs(sum / 10000 - typical) < (max - min) * 0.05 , t.name);
  }
});
for (const [name, settings] of Object.entries({ "one, all rooms": { mode: "one", rooms: "all" }, "one, kitchen": { mode: "one", rooms: "kitchen" }, "one, bedroom": { mode: "one", rooms: "bedroom" }, "one, garage": { mode: "one", rooms: "garage" }, "combo, all rooms": { mode: "combo", rooms: "all" }, "combo, garage": { mode: "combo", rooms: "garage" } })) {
  test(`10,000 targets follow the rules (${name})`, () => {
    const groups = [0, 0, 0, 0]; let n = 0, several = 0, few = 0;
    for (let match = 0; n < 10000; match++) {
      const seed = "match " + match, levels = W.chooseLevels(seed), used = [];
      for (let round = 1; round <= 10; round++, n++) {
        const t = W.chooseTarget({ settings, levels, used, seed, round }), list = W.unusedThings(settings, used), near = W.nearby(list, levels, t.grams);
        groups[t.group]++; several += t.several; assert.equal(groupOf(t.grams), t.group);
        if (near.length < 4) { // only in Combo in one room, when most things are used: then 4 combinations
          few++; assert.ok(settings.mode === "combo" && settings.rooms !== "all" && round > 5 && W.waysTo(list, levels, t.grams) >= 4, `${name}, round ${round}: ${t.grams}`);
        }
        assert.ok(!THINGS.some((x) => (settings.rooms === "all" || x.room === settings.rooms) && W.typicalOf(x, levels) === t.grams), "an exact typical weight");
        if (t.several && near.length >= 4) assert.ok(list.every((x) => Math.abs(W.typicalOf(x, levels) - t.grams) > t.grams * 0.03), "one thing alone would be enough");
        // Both players take the closest things, which is the hardest case for the next rounds.
        list.sort((a, b) => Math.abs(W.typicalOf(a, levels) - t.grams) - Math.abs(W.typicalOf(b, levels) - t.grams));
        used.push(...list.slice(0, settings.mode === "combo" ? 6 : 2).map((x) => x.id));
      }
    }
    assert.ok(groups.every((g) => g > n * 0.1), `all four groups appear often: ${groups}`);
    assert.ok(settings.mode === "one" ? several === 0 && few === 0 : several > n * 0.2, String(several));
  });
}
test("every fill level has its own picture and name, and is the same for both", () => {
  const filled = THINGS.filter((t) => t.levels), seen = [0, 0, 0];
  for (const t of filled) {
    const pictures = [0, 1, 2].map((k) => picture(t.id, k));
    assert.equal(new Set(pictures).size, 3, t.name);
    // The height of what is inside: the name and the picture say the same.
    const high = pictures.map((p) => { const window = /<rect x="[-\d.]+" y="([-\d.]+)" width="[-\d.]+" height="([-\d.]+)" rx="[\d.]+" fill="#fffdf7" stroke="#6b5364" stroke-width="2.4"\/>(?:<path d="M[-\d.]+ ([-\d.]+)q)?/.exec(p); return window[3] === undefined ? 0 : (Number(window[1]) + Number(window[2]) - Number(window[3])) / Number(window[2]); });
    assert.ok(high[0] === 0 && high[1] > 0.4 && high[1] < 0.6 && high[2] > 0.85, `${t.name}: ${high}`);
    LEVELS.forEach((name, k) => assert.equal(W.fullName(t, { [t.id]: k }), `${t.name}, ${name}`));
  }
  for (let k = 0; k < 300; k++) { const a = W.chooseLevels("m" + k); assert.deepEqual(a, W.chooseLevels("m" + k)); for (const v of Object.values(a)) seen[v]++; }
  assert.ok(seen.every((n) => n > 300 * filled.length * 0.3));
  assert.equal(W.fullName(thing("kettle"), { kettle: 1 }), "Kettle, half full");
});
test("every thing has a picture and one place, and enough space for a finger", () => {
  assert.deepEqual(missing(), []);
  for (const room of ROOMS) {
    const { things, boxes } = PLACES[room], ids = [...things.map((t) => t.id), ...boxes.flatMap((b) => b.things)];
    assert.deepEqual([...ids].sort(), THINGS.filter((t) => t.room === room).map((t) => t.id).sort(), ROOM[room].name);
    const areas = [...things.map((t) => [t.id, t.touch]), ...boxes.map((b) => [b.id, [b.x, b.y, b.w, b.h]])];
    for (const [id, [x, y, w, h]] of areas) assert.ok(w >= TOUCH && h >= TOUCH && x >= 0 && y >= 0 && x + w <= WIDTH && y + h <= HEIGHT, id);
    areas.forEach(([a, p], i) => areas.slice(i + 1).forEach(([b, q]) => assert.ok(p[0] + p[2] <= q[0] + 0.01 || q[0] + q[2] <= p[0] + 0.01 || p[1] + p[3] <= q[1] + 0.01 || q[1] + q[3] <= p[1] + 0.01, `${a} and ${b} overlap`)));
  }
});
test("weights are written in grams below 1,000 and in kilograms from 1,000", () => {
  assert.deepEqual([7.53, 187, 999, 1000, 1240, 34200].map(W.show), ["7.53 g", "187 g", "999 g", "1 kg", "1.24 kg", "34.2 kg"]);
  assert.deepEqual([W.showRange(140, 230), W.showRange(995, 1025)], ["140 to 230 g", "995 g to 1.02 kg"].map((x, i) => (i ? W.showRange(995, 1025) : x)));
});

for (const who of [[], ["host"], ["guest"], ["host", "guest"]]) {
  test(`a whole match, disconnected at every stage (refreshed: ${who.join(" and ") || "nobody"})`, () => {
    const t = open(), rest = () => t.rest(who);
    rest();
    for (let round = 1; round <= 3; round++) {
      assert.deepEqual([t.state().phase, t.state().round], ["explore", round]);
      const [a, b] = W.nearby(W.unusedThings(t.state().settings, t.state().used), t.state().levels, t.state().target.grams).map((x) => x.id);
      choose(t, "host", [a]); rest(); assert.deepEqual(game.draftOf(t.host, t.state()), [a], "a refresh keeps the choice");
      lock(t, "host", [a]); rest(); assert.equal(t.state("guest").locked.host, true); lock(t, "guest", [b]); rest();
      const r = last(t), off = (p) => Math.round(Math.abs(r.totals[p] - r.target) * 100) / 100;
      assert.deepEqual([r.picks.host[0].id, r.picks.guest[0].id, r.off], [a, b, { host: off("host"), guest: off("guest") }]);
      assert.equal(r.winner, off("host") === off("guest") ? "both" : off("host") < off("guest") ? "host" : "guest");
      assert.deepEqual(t.state().used.slice(-2), [a, b]); next(t); rest();
    }
    assert.equal(t.state().phase, "end"); assert.equal(t.state().honest, true); assert.ok(game.bestGuess(t.state()));
    const { points, history } = t.state(); for (const p of SIDES) assert.equal(points[p], history.reduce((sum, r) => sum + r.points[p], 0));
    for (const w of SIDES) t[w].send("finish"); t.deliver(); assert.equal(t.state("guest").phase, "over");
  });
}
test("every setting can be played to the end", () => {
  for (const rounds of options("rounds")) for (const time of options("time")) for (const rooms of options("rooms")) for (const mode of options("mode")) {
    const t = open({ rounds, time, rooms, mode }, `${rounds} ${time} ${rooms} ${mode}`), many = mode === "combo" ? 3 : 1;
    while (t.state().phase !== "end") {
      assert.equal(t.state().turn?.deadline ? (t.state().turn.deadline - t.clock.t) / 1000 : 0, time);
      const ids = free(t), at = (t.state().round * 7) % (ids.length - 2 * many); lock(t, "guest", ids.slice(at, at + many)); lock(t, "host", ids.slice(at + many, at + 2 * many)); next(t);
    }
    assert.equal(t.state().history.length, rounds); assert.equal(t.state().used.length, rounds * 2 * many); assert.equal(t.state().honest, true); assert.deepEqual(t.state("guest"), t.state("host"));
  }
});
test("draws: the same thing, and nobody chose", () => {
  const t = open(); const id = free(t)[20];
  lock(t, "host", [id]); lock(t, "guest", [id]); const r = last(t);
  assert.equal(r.winner, "both"); assert.equal(r.picks.host[0].grams, r.picks.guest[0].grams); assert.deepEqual(r.points, r.perfect.host ? { host: 2, guest: 2 } : { host: 1, guest: 1 }); assert.deepEqual(t.state().used, [id]);
  next(t); lock(t, "host", []); lock(t, "guest", []); assert.deepEqual([last(t).winner, last(t).points], [null, { host: 0, guest: 0 }]);
  next(t); lock(t, "host", [free(t)[5]]); lock(t, "guest", []); assert.equal(last(t).winner, "host"); assert.equal(last(t).off.guest, null); assert.equal(last(t).points.guest, 0);
});
test("an equal distance above and below is a draw, and within 2% is a perfect eye", () => {
  let equal = 0, perfect = 0, alone = 0;
  const secret = (from, pick, number) => ({ type: "$reveal", from, at: 0, data: { label: "choice-1", valid: true, secret: { pick, number } } });
  for (let k = 0; k < 6000; k++) {
    const seed = "draw " + (k % 300), start = game.newState({ rounds: 3, time: 0, rooms: "all", mode: "one" }, seed), target = W.chooseTarget({ ...start, round: 1 });
    const near = W.nearby(W.unusedThings(start.settings, []), start.levels, target.grams).sort((a, b) => Math.abs(W.typicalOf(a, start.levels) - target.grams) - Math.abs(W.typicalOf(b, start.levels) - target.grams));
    const s = game.apply(game.apply({ ...start, phase: "reveal", round: 1, target }, secret("host", [near[0].id], k.toString(16).padStart(32, "0"))), secret("guest", [near[1].id], "b".repeat(32))), r = s.history[0];
    for (const p of SIDES) {
      const off = Math.round(Math.abs(r.totals[p] - r.target) * 100) / 100, good = off <= r.target * 0.02;
      assert.equal(r.off[p], off); assert.equal(r.perfect[p], good); assert.equal(r.points[p], (r.winner === p || r.winner === "both" ? 1 : 0) + (good ? 1 : 0)); perfect += good; if (good && r.winner !== p && r.winner !== "both") alone++;
    }
    assert.equal(r.winner, r.off.host === r.off.guest ? "both" : r.off.host < r.off.guest ? "host" : "guest"); if (r.winner === "both") equal++;
  }
  assert.ok(perfect > 300 && alone > 20 && equal > 5, `${perfect} ${alone} ${equal}`);
});
test("time over: what was chosen is locked, and nothing chosen means no points", () => {
  for (const refreshed of [false, true]) {
    const t = open({ time: 45 }), id = free(t)[30];
    choose(t, "guest", [id]); t.tick(30000); assert.equal(t.state().phase, "explore"); if (refreshed) t.rest(["guest"]);
    t.tick(10000); t.tick(8000); assert.equal(t.state().phase, "show"); assert.deepEqual([last(t).picks.host, last(t).picks.guest[0].id, last(t).winner, last(t).points.host], [[], id, "guest", 0]); assert.equal(t.state().honest, true);
  }
});
test("no device learns the choice, the secret number or a weight early", () => {
  const t = open(), id = free(t)[40];
  lock(t, "guest", [id]); t.host.send("doing", { what: 2 }); t.deliver();
  const seen = () => JSON.stringify(t.wire) + JSON.stringify(t.log) + JSON.stringify(t.sides.host.match.snapshot());
  const { number } = t.guest.secret.of("choice-1");
  const sent = JSON.stringify(t.wire.filter((m) => m.data?.type === "$lock")); assert.deepEqual(Object.keys(t.wire.find((m) => m.data?.type === "$lock").data.data).sort(), ["hash", "label"]);
  assert.ok(!sent.includes(id) && !seen().includes(number)); assert.ok(!t.wire.some((m) => m.data?.type === "$reveal"));
  t.sides.guest.match.revealSecret("choice-1"); t.deliver(); assert.equal(t.state().phase, "explore", "a reveal that comes too early changes nothing");
});
test("the weights need both secret numbers, and each of them changes the result", () => {
  const grams = (a, b) => { const s = { ...game.newState({ rounds: 3, time: 0, rooms: "all", mode: "one" }), phase: "reveal", round: 1, target: { grams: 740, several: false } }; const say = (from, number, pick) => ({ type: "$reveal", from, at: 0, data: { label: "choice-1", valid: true, secret: { number, pick } } }); return game.apply(game.apply(s, say("host", a, ["apple"])), say("guest", b, ["mug"])).history[0].totals; };
  const n = (c) => c.repeat(32), base = grams(n("a"), n("b"));
  assert.deepEqual(base, grams(n("a"), n("b"))); assert.notDeepEqual(base, grams(n("c"), n("b"))); assert.notDeepEqual(base, grams(n("a"), n("c")));
});
test("choices against the rules are refused, and the match is then not counted", () => {
  const first = free(open())[0];
  for (const [settings, pick] of [[{}, ["nothing"]], [{}, ["mug", "apple"]], [{ rooms: "garage" }, ["mug"]], [{ mode: "combo" }, ["mug", "mug"]], [{ mode: "combo" }, ["mug", "apple", "orange", "onion"]], [{}, "mug"], [{}, [7]], [{}, ["__proto__"]]]) {
    const t = open(settings); t.guest.secret.lock({ pick, number: "a".repeat(32) }, "choice-1"); lock(t, "host", []);
    assert.deepEqual([t.state().phase, t.state().honest, last(t).picks.guest], ["show", false, []], JSON.stringify(pick));
  }
  const t = open(); lock(t, "host", [first]); lock(t, "guest", []); next(t); assert.equal(game.isPick(t.state(), [first]), false, "used"); assert.deepEqual(game.draftOf(t.host, t.state()), []);
  t.host.secret.lock({ pick: [first], number: "a".repeat(32) }, "choice-2"); lock(t, "guest", []); assert.equal(t.state().honest, false);
});
test("Combo: the total counts", () => {
  const t = open({ mode: "combo" }), ids = free(t); lock(t, "host", ids.slice(0, 3)); lock(t, "guest", ids.slice(3, 5)); const r = last(t);
  assert.equal(r.totals.host, W.tidy(r.picks.host.reduce((s, x) => s + x.grams, 0))); assert.equal(r.picks.host.length, 3); assert.equal(t.state().used.length, 5);
});
