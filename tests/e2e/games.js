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
  },

  async "secret-sentence"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, hostStarts, data } = t;
    const turn = (page) => page.until("document.querySelector('.turn-text').textContent === 'Your turn' && document.querySelector('.rps').hidden && !document.querySelector('.ss-keys').classList.contains('ss-idle')");
    const letter = async (page, l) => { await turn(page); await page.click(".ss-key", l); };
    await step("write, compare, change and refresh", async () => {
      await startMatch("Secret Sentence");
      await host.type(".ss-input", "hi"); await host.sees("at least 2 words");
      await host.type(".ss-input", "I love our silly games!"); await sleep(200); await shot(host, "40-sentence-write-laptop");
      await guest.type(".ss-input", "Ice cream"); await guest.sees("at least 10 letters");
      await guest.type(".ss-input", "Ice cream for breakfast, lunch and dinner is my plan"); await sleep(200); await shot(guest, "40-sentence-write-phone");
      await host.click(".ss-button", "Hide it"); await host.sees("still writing");
      await refreshBoth(t, "document.querySelector('.ss-page')");
      await guest.type(".ss-input", "Ice cream for breakfast, lunch and dinner is my plan");
      await guest.click(".ss-button", "Hide it"); await host.sees("twice as long"); await sleep(200); await shot(guest, "41-sentence-compare-phone");
      await guest.click(".ss-button", "Change mine"); await guest.until("document.querySelector('.ss-input').checkVisibility()"); assert.ok((await guest.run("document.querySelector('.ss-input').value")).startsWith("Ice cream"));
      await guest.type(".ss-input", "Ice cream for breakfast, please"); await guest.click(".ss-button", "Hide it");
      await shot(host, "41-sentence-compare-laptop");
      for (const p of both) await p.click(".ss-button", "Play with these");
      await hostStarts();
    });
    await step("letters turn over, a wrong solution ends the turn, both refresh", async () => {
      await letter(host, "E"); await host.sees("places!"); await sleep(900);
      await letter(guest, "L"); await sleep(900); await letter(host, "Z"); await letter(guest, "S"); await sleep(1000);
      await shot(host, "42-sentence-play-laptop"); await shot(guest, "42-sentence-play-phone");
      await turn(host); await host.press("Escape"); await host.run("document.activeElement.blur()");
      assert.ok(!/ice cream/i.test(await host.run("JSON.stringify({ ...sessionStorage }) + document.body.innerText")));
      assert.ok(!/silly games/i.test(await guest.run("JSON.stringify({ ...sessionStorage }) + document.body.innerText")));
      await host.click(".ss-button", "Solve it"); await host.type(".ss-solve .ss-input", "Ice cream is good"); await sleep(200); await shot(host, "43-sentence-solve-laptop"); await host.click(".ss-button", "This is it!");
      await guest.sees("Wrong"); await turn(guest);
      await refreshBoth(t, "document.querySelectorAll('.ss-hit').length + document.querySelectorAll('.ss-miss').length === 2");
      await guest.click(".chat-button"); await sleep(300); await shot(guest, "44-sentence-chat-phone"); await guest.click(".chat-button");
      await letter(guest, "O");
    });
    await step("solving wins, and the result is saved once", async () => {
      await turn(host); await host.click(".ss-button", "Solve it"); await host.type(".ss-solve .ss-input", "ice cream for breakfast please"); await host.click(".ss-button", "This is it!");
      await sleep(2600); await shot(host, "45-sentence-found-laptop"); await shot(guest, "45-sentence-found-phone");
      await host.sees("You win!", 9000); await guest.sees("wins!"); await shot(guest, "46-sentence-result-phone");
      assert.equal(savedMatches(data).length, 1);
      assert.ok(!fs.readFileSync(path.join(data, "players.json"), "utf8").includes("cream"));
    });
    await step("One Word, and 256 characters on a phone", async () => {
      await host.click("button", "Change settings"); await host.click(".choice", "256"); await guest.sees("256");
      for (const p of both) await p.click("button", "Ready");
      const long = "The quick brown fox jumps over the lazy dog, and then it sleeps under a big old tree until the evening. ".repeat(3).slice(0, 250).trim();
      for (const p of both) { await p.type(".ss-input", long); await p.click(".ss-button", "Hide it"); }
      for (const p of both) await p.click(".ss-button", "Play with these");
      await letter(guest, "E"); await sleep(1500); await shot(guest, "47-sentence-long-phone");
      assert.ok(await guest.run("document.querySelector('.game').scrollWidth <= document.querySelector('.game').clientWidth"));
      await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
      await host.click("button.card", "Secret Sentence"); await host.click(".choice", "One Word"); for (const p of both) await p.click("button", "Ready");
      await host.type(".ss-input", "planet"); await host.press("Enter"); await guest.type(".ss-input", "guitar"); await guest.click(".ss-button", "Hide it");
      await host.sees("Look at both"); await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
      assert.equal(savedMatches(data).length, 1);
    });
  }
};
