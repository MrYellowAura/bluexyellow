/** One browser test for each game. The host is a laptop with the Node.js version, the guest a phone with the static version. */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const savedMatches = (data) => JSON.parse(fs.readFileSync(path.join(data, "players.json"), "utf8")).matches;
const playing = "document.querySelector('#overlay').hidden";

/** Both pages refresh, one after the other. The match must continue. */
async function refreshBoth({ host, guest, sleep }, ready) {
  for (const [page, other] of [[guest, host], [host, guest]]) {
    await sleep(300);
    await page.refresh();
    await page.until(ready, 25000);
    for (const p of [page, other]) await p.until(playing, 25000);
  }
}
/** Taps a visible place of one object. */
async function tapObject(page, id) {
  await page.until("document.querySelector('.hs-world canvas') && !document.querySelector('.hs-loading')", 20000);
  const spot = await page.run(`(async () => {
    const [layout, paint] = await Promise.all([import(document.querySelector('link[href*="hide-seek"]').href.replace("style.css", "layout.js")), import(document.querySelector('link[href*="hide-seek"]').href.replace("style.css", "paint.js"))]);
    const scene = window.__scene ??= layout.makeScene(window.__map, window.__seed), finder = window.__finder ??= paint.createFinder(scene);
    const it = scene.items[${id}], m = new DOMMatrix(getComputedStyle(document.querySelector(".hs-world")).transform), b = document.querySelector(".zoom-stage").getBoundingClientRect();
    for (let r = 0; r < it.size * .6; r += 6) for (let a = 0; a < 6.28; a += .5) {
      const x = it.x + Math.cos(a) * r, y = it.y + Math.sin(a) * r;
      if ([[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7]].every(([i, j]) => finder.at(x + i, y + j) === ${id})) return { x: b.x + m.e + x * m.a, y: b.y + m.f + y * m.a };
    }
  })()`);
  await page.tap(spot.x, spot.y);
}
/** The seed of the picture, which both pages know. */
async function readSeed(page, map) {
  await page.run(`(async () => { const r = await import(new URL("../../js/shared/random.js", document.querySelector('link[href*="hide-seek"]').href).href);
    window.__map = ${JSON.stringify(map)}; const s = window.__duoSeed; window.__seed = Math.floor(r.seeded(s)() * 2 ** 32); delete window.__scene; delete window.__finder; })()`);
}

export const gameParts = {
  async "hide-seek"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, hostStarts, data } = t;
    const seed = () => host.run("JSON.parse(sessionStorage.getItem('duo-arcade.session')).state.meta.seed");
    const prepare = async (map) => { const s = await seed(); for (const p of both) { await p.run(`window.__duoSeed = ${JSON.stringify(s)}`); await p.until("document.querySelector('link[href*=\"hide-seek\"]')"); await readSeed(p, map); } };
    const look = async (page, id) => { await page.until("document.querySelector('.turn-text').textContent === 'Your turn' && document.querySelector('.rps').hidden"); await tapObject(page, id); await page.click(".hs-go"); };
    await step("hide, with a second tap to confirm, and refresh", async () => {
      await startMatch("Hide & Seek Mess");
      await prepare("toys");
      await tapObject(host, 5); await host.sees("Hide in the"); await sleep(600); await shot(host, "30-hide-seek-hide-laptop");
      await tapObject(guest, 9); await guest.sees("Hide in the"); await sleep(600); await shot(guest, "30-hide-seek-hide-phone");
      assert.equal(await host.run("document.querySelectorAll('.rps:not([hidden])').length"), 0, "one tap must not hide");
      await host.click(".hs-go"); await host.sees("You are hidden");
      await tapObject(guest, 9); await hostStarts();
    });
    await step("wrong looks give clues, both see them, and both refresh", async () => {
      await look(host, 20); await guest.sees("looked in the"); await host.sees("The "); await sleep(500);
      await shot(host, "31-hide-seek-clue-laptop"); await shot(guest, "31-hide-seek-clue-phone");
      await look(guest, 30);
      await guest.click("button", "Zoom in"); await guest.click("button", "Zoom in"); await sleep(300); await shot(guest, "32-hide-seek-zoom-phone");
      await guest.click(".chat-button"); await sleep(300); await shot(guest, "33-hide-seek-chat-phone"); await guest.click(".chat-button");
      await guest.click("button", "Show everything");
      const everything = "JSON.stringify({ ...sessionStorage })";
      assert.ok(!(await host.run(everything)).includes('"secret":9') && !(await guest.run(everything)).includes('"secret":5'));
      await refreshBoth(t, "document.querySelectorAll('.hs-look').length === 1");
      await prepare("toys");
    });
    await step("the friend is found, the camera flies, the result is saved once", async () => {
      await look(host, 9); await host.sees("was hiding in the", 6000); await sleep(1500); await shot(host, "34-hide-seek-found-laptop");
      await host.click("button", "Show the result"); await guest.click("button", "Show the result");
      await host.sees("You win!"); await guest.sees("wins!"); await shot(guest, "35-hide-seek-result-phone");
      assert.equal(savedMatches(data).length, 1);
    });
    for (const [map, name, clues] of [["ink", "Ink Chaos", "Secret hints"], ["white", "White on White", "No clues"]]) await step(`${name}: small objects can be selected on a phone`, async () => {
      await host.click("button", "Change settings"); await host.click(".choice", name); await host.click(".choice", clues); await guest.sees(clues);
      for (const p of both) await p.click("button", "Ready");
      await prepare(map);
      await tapObject(host, 100); await host.click(".hs-go"); await tapObject(guest, 120); await sleep(500); await shot(guest, `36-hide-seek-${map}-phone`); await guest.click(".hs-go");
      const mine = "document.querySelector('.turn-text').textContent === 'Your turn' && document.querySelector('.rps').hidden";
      const first = await Promise.any(both.map((p) => p.until(mine).then(() => p)));
      await look(first, 3); await look(first === host ? guest : host, 4);
      await look(first, first === host ? 120 : 100);
      await Promise.all(both.map((p) => p.click("button", "Show the result")));
      await host.sees("Score in this lobby"); await guest.sees("Score in this lobby");
    });
    await step("back to the menu", async () => { await host.click("button", "Back to games"); await guest.sees("picks the game"); assert.equal(savedMatches(data).length, 3); await sleep(800); await shot(host, "37-menu-laptop"); });
  }
};
