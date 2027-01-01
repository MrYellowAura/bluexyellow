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
    for (const wide of [7, 3]) for (let r = 0; r < it.size * .6; r += 6) for (let a = 0; a < 6.28; a += .5) {
      const x = it.x + Math.cos(a) * r, y = it.y + Math.sin(a) * r;
      if ([[0, 0], [wide, 0], [-wide, 0], [0, wide], [0, -wide]].every(([i, j]) => finder.at(x + i, y + j) === ${id})) return { x: b.x + m.e + x * m.a, y: b.y + m.f + y * m.a };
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
      await prepare("garden");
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
      await prepare("garden");
    });
    await step("the friend is found, the camera flies, the result is saved once", async () => {
      await look(host, 9); await host.sees("was hiding in the", 6000); await sleep(1500); await shot(host, "34-hide-seek-found-laptop");
      await host.click("button", "Show the result"); await guest.click("button", "Show the result");
      await host.sees("You win!"); await guest.sees("wins!"); await shot(guest, "35-hide-seek-result-phone");
      assert.equal(savedMatches(data).length, 1);
    });
    for (const [map, name, clues] of [["cats", "Cat Café", "Secret hints"], ["white", "White on White", "No clues"], ["winter-pencil", "Winter Market in Pencil", "No clues"]]) await step(`${name}: small objects can be selected on a phone`, async () => {
      await host.click("button", "Change settings"); await host.click(".choice", name); if (map === "cats") { await sleep(500); await shot(host, "36-hide-seek-settings-laptop"); await shot(guest, "36-hide-seek-settings-phone"); } await host.click(".choice", clues); await guest.sees(clues);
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
    await step("back to the menu", async () => { await host.click("button", "Back to games"); await guest.sees("picks the game"); assert.equal(savedMatches(data).length, 4); await sleep(800); await shot(host, "37-menu-laptop"); });
  },

  async "secret-sentence"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, hostStarts, data } = t;
    const turn = (page) => page.until("document.querySelector('.turn-text').textContent === 'Your turn' && document.querySelector('.rps').hidden && !document.querySelector('.ss-keys').classList.contains('ss-idle')");
    const letter = async (page, l) => { await turn(page); await page.click(".ss-key", l); };
    await step("write, compare, change and refresh", async () => {
      await startMatch("Secret Sentence");
      await host.type(".ss-input", "hi"); await host.sees("at least 2 words"); await host.type(".ss-input", "I love our silly games so"); await host.sees("at most 18 letters");
      await host.type(".ss-input", "I love our silly games!"); await sleep(200); await shot(host, "40-sentence-write-laptop");
      await guest.type(".ss-input", "I do"); await guest.sees("at least 5 letters");
      await guest.type(".ss-input", "I like tea"); await sleep(200); await shot(guest, "40-sentence-write-phone");
      await host.click(".ss-button", "Hide it"); await host.sees("still writing");
      await refreshBoth(t, "document.querySelector('.ss-page')");
      await guest.type(".ss-input", "I like tea");
      await guest.click(".ss-button", "Hide it"); await host.sees("twice as long"); await sleep(200); await shot(guest, "41-sentence-compare-phone");
      await guest.click(".ss-button", "Change mine"); await guest.until("document.querySelector('.ss-input').checkVisibility()"); assert.ok((await guest.run("document.querySelector('.ss-input').value")).startsWith("I like tea"));
      await guest.type(".ss-input", "Ice cream, please"); await guest.click(".ss-button", "Hide it");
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
      await turn(host); await host.click(".ss-button", "Solve it"); await host.type(".ss-solve .ss-input", "ice cream please"); await host.click(".ss-button", "This is it!");
      await sleep(2600); await shot(host, "45-sentence-found-laptop"); await shot(guest, "45-sentence-found-phone");
      await host.sees("You win!", 9000); await guest.sees("wins!"); await shot(guest, "46-sentence-result-phone");
      assert.equal(savedMatches(data).length, 1);
      assert.ok(!fs.readFileSync(path.join(data, "players.json"), "utf8").includes("cream"));
    });
    await step("One Word, and 36 letters on a phone", async () => {
      await host.click("button", "Change settings"); await host.click(".choice", "36"); await guest.sees("36");
      for (const p of both) await p.click("button", "Ready");
      const long = "My quick brown fox jumps over a very lazy dog";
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
  },

  async "pass-drawing"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, data } = t;
    const open = (page) => page.until("document.querySelector('.pd-curtain').hidden && !document.querySelector('.pd-done').disabled", 20000);
    /** Draws through places of the page, written as parts of its width and height. */
    const draw = async (page, points) => {
      const b = await page.run("(() => { const b = document.querySelector('.pd-paper').getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; })()");
      await page.drag(points.map(([x, y]) => [b.x + x * b.w, b.y + y * b.h]));
      await sleep(80);
    };
    const circle = (cx, cy, r, n = 26) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos((i / n) * 6.3) * r * 0.75, cy + Math.sin((i / n) * 6.3) * r]);
    const pick = async (page, tool, color) => { await page.click(`.dt-tool[data-tool="${tool}"]`); if (color) { if (page === guest) await page.click(".dt-now"); await page.click(`.dt-color[data-color="${color}"]`); } if (color && page === guest) await page.click(".dt-now"); };
    /** The visible picture as a number, to compare both devices. */
    const print = (page, selector) => page.run(`(async () => { await new Promise((r) => setTimeout(r, 250)); const c = document.querySelector(${JSON.stringify(selector)}), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let h = 0, ink = 0; for (let i = 0; i < d.length; i++) { h = (Math.imul(h, 31) + d[i]) | 0; if (i % 4 < 3 && d[i] < 200) ink++; } return { h, ink }; })()`);
    await step("both get a theme and draw with every tool", async () => {
      await startMatch("Pass the Drawing", ["Unlimited"]);
      await host.sees("Your theme"); await guest.sees("Your theme"); await sleep(500); await shot(host, "50-pass-theme-laptop");
      await Promise.all(both.map(open));
      await draw(host, circle(0.3, 0.5, 0.25)); await pick(host, "fill", "#ffb02e"); await draw(host, [[0.3, 0.5]]);
      await pick(host, "crayon", "#2f8fe0"); await draw(host, [[0.05, 0.85], [0.3, 0.8], [0.6, 0.88], [0.95, 0.82]]);
      await pick(host, "water", "#e667b8"); await draw(host, circle(0.7, 0.4, 0.18));
      await pick(host, "marker", "#1b7340"); await draw(host, [[0.6, 0.2], [0.9, 0.2]]);
      await pick(host, "eraser"); await draw(host, [[0.62, 0.15], [0.7, 0.25]]);
      await pick(guest, "crayon", "#e5383b"); await draw(guest, circle(0.5, 0.45, 0.3)); await draw(guest, [[0.4, 0.4], [0.41, 0.41]]); await draw(guest, [[0.6, 0.4], [0.61, 0.41]]); await draw(guest, [[0.4, 0.55], [0.5, 0.62], [0.6, 0.55]]);
      await shot(host, "51-pass-draw-laptop"); await shot(guest, "51-pass-draw-phone");
      await guest.click(".dt-now"); await sleep(150); await shot(guest, "52-pass-colors-phone"); await guest.click(".dt-now");
      const before = (await print(host, ".pd-paper canvas")).ink;
      await host.click("button", "Undo your last mark"); await sleep(100); assert.ok((await print(host, ".pd-paper canvas")).ink > before, "undo brings back what was erased");
      await host.click("button", "Bring it back"); await sleep(100); assert.equal((await print(host, ".pd-paper canvas")).ink, before);
    });
    await step("refresh of both keeps the drawing", async () => {
      const [a, b] = [await print(host, ".pd-paper canvas"), await print(guest, ".pd-paper canvas")];
      await refreshBoth(t, "document.querySelector('.pd-curtain')?.hidden === true && !!document.querySelector('.pd-paper canvas')");
      assert.deepEqual(await print(host, ".pd-paper canvas"), a); assert.deepEqual(await print(guest, ".pd-paper canvas"), b);
    });
    await step("done, swap, and both continue the other's page", async () => {
      const [a, b] = [await print(host, ".pd-paper canvas"), await print(guest, ".pd-paper canvas")];
      await host.click(".pd-done", "Done"); await guest.sees("is done"); await guest.click(".pd-done", "Done");
      await host.sees("Swap!"); await sleep(1500); await shot(host, "53-pass-swap-laptop");
      await Promise.all(both.map(open)); await sleep(300);
      assert.deepEqual(await print(host, ".pd-paper canvas"), b, "the host sees exactly what the guest drew"); assert.deepEqual(await print(guest, ".pd-paper canvas"), a);
      await draw(host, [[0.2, 0.1], [0.5, 0.05], [0.8, 0.1]]); await draw(guest, [[0.2, 0.9], [0.8, 0.95]]);
      const inked = (await print(host, ".pd-paper canvas")).ink;
      await pick(host, "eraser"); await draw(host, circle(0.5, 0.45, 0.3)); assert.ok(Math.abs((await print(host, ".pd-paper canvas")).ink - inked) < 40, "the eraser leaves the friend's marks");
      await guest.click(".chat-button"); await sleep(300); await shot(guest, "54-pass-chat-phone"); await guest.click(".chat-button");
      for (const p of both) await p.click(".pd-done", "Done");
      await sleep(400); await Promise.all(both.map(open)); await draw(host, [[0.1, 0.1], [0.2, 0.2]]);
      for (const p of both) await p.click(".pd-done", "Done");
    });
    await step("gallery: who drew what, rounds, replay, stamps, save, and both devices agree", async () => {
      await host.sees("Who drew what"); await guest.sees("Finish"); await sleep(400);
      await host.click(".pd-tab"); await guest.click(".pd-tab");
      assert.deepEqual(await print(host, ".gallery-page canvas"), await print(guest, ".gallery-page canvas"));
      await host.click(".pd-stamp:nth-child(2)"); const b = await host.run("(() => { const b = document.querySelector('.gallery-page').getBoundingClientRect(); return [b.x + b.width * .8, b.y + b.height * .75]; })()"); await host.tap(...b);
      await guest.until("document.querySelectorAll('.pd-mark').length === 1"); await guest.click(".pd-stamp:nth-child(5)");
      await sleep(400); await shot(host, "55-pass-gallery-laptop"); await shot(guest, "55-pass-gallery-phone");
      await host.click("button", "Who drew what"); await sleep(300); await shot(host, "56-pass-who-laptop"); await host.click("button", "Who drew what");
      await host.click("button", "Replay"); await sleep(1200); await host.click("button", "Stop");
      await host.run("(() => { const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { window.__saved = this.download; }; })()");
      await host.click("button", "Save as picture"); await host.until("window.__saved?.endsWith('.png')");
      await host.click("button", "Finish"); await guest.sees("is finished"); await guest.click("button", "Finish");
      await host.sees("You did it together!"); await guest.sees("You did it together!"); await sleep(700);
      assert.equal(await guest.run("document.querySelectorAll('.result-pictures img').length"), 2);
      await shot(host, "57-pass-result-laptop"); await shot(guest, "57-pass-result-phone");
      assert.deepEqual(savedMatches(data).map((m) => [m.kind, m.winner]), [["team", null]]);
    });
    await step("the timer swaps by itself, also while somebody draws", async () => {
      await host.click("button", "Change settings"); await host.click(".choice", "30 s"); await guest.sees("30 s"); for (const p of both) await p.click("button", "Ready");
      await Promise.all(both.map(open));
      assert.ok(Number(await guest.run("document.querySelector('.clock').textContent")) >= 29);
      await draw(host, [[0.2, 0.2], [0.7, 0.7]]);
      await guest.sees("Round 2 of 3", 40000);
      await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
    });
  },

  async "paint-together"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, data } = t;
    const print = (page, selector = ".pt-paper canvas") => page.run(`(async () => { await new Promise((r) => setTimeout(r, 250)); const c = document.querySelector(${JSON.stringify(selector)}), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let h = 0, ink = 0; for (let i = 0; i < d.length; i++) { h = (Math.imul(h, 31) + d[i]) | 0; if (i % 4 < 3 && d[i] < 200) ink++; } return { h, ink }; })()`);
    const draw = async (page, points) => {
      const b = await page.run("(() => { const b = document.querySelector('.pt-paper').getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; })()");
      await page.drag(points.map(([x, y]) => [b.x + x * b.w, b.y + y * b.h]));
    };
    /** How many pixels of the own area still glow. */
    const glow = (page) => page.run(`(async () => { await new Promise((r) => setTimeout(r, 500)); const c = document.querySelector(".pt-guides canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 88) n++; return n; })()`);
    const wave = (y, from = 0.05, to = 0.95) => Array.from({ length: 24 }, (_, i) => [from + ((to - from) * i) / 23, y + Math.sin(i / 3) * 0.04]);
    const tool = (page, name) => page.click(`.dt-tool[data-tool="${name}"]`);
    const color = async (page, c) => { if (page === guest) await page.click(".dt-now"); await page.click(`.dt-color[data-color="${c}"]`); if (page === guest) await page.click(".dt-now"); };
    const same = async () => { await sleep(300); const [a, b] = [await print(host), await print(guest)]; assert.deepEqual(a, b, "both see the same picture"); return a; };
    await step("the guest likes a painting and the host picks it", async () => {
      await startMatch("Paint Together", ["For two"]);
      await host.until("document.querySelectorAll('.pt-card').length === 10"); await sleep(600);
      await shot(host, "59-paint-two-laptop"); await shot(guest, "59-paint-two-phone");
      await host.click(".pt-card", "Kitten Hugs Panda"); await guest.sees("Paint your green half"); await sleep(500);
      await shot(host, "59-paint-parts-laptop"); await shot(guest, "59-paint-parts-phone");
      await guest.click(".pt-flip"); await host.until("document.querySelector('.pt-task').textContent.includes('Paint your green half')");
      const full = await glow(host); await tool(host, "marker"); await draw(host, wave(0.3, 0.6, 0.95)); await guest.until("document.querySelector('.pt-flip').hidden");
      const less = await glow(host); assert.ok(less < full - 300, "the glow is gone where somebody painted: " + [full, less]);
      await host.click("button", "Undo your last mark"); assert.equal(await glow(host), full, "undo brings it back");
      await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
    });
    await step("a painting of a level", async () => {
      await startMatch("Paint Together", ["Medium"]);
      await guest.click(".pt-card", "Noodles at Midnight"); await host.sees("likes this"); await sleep(500);
      await shot(host, "60-paint-pick-laptop"); await shot(guest, "60-paint-pick-phone");
      await host.click(".pt-card", "Noodles at Midnight"); await guest.sees("Paint the dark houses"); await host.sees("Draw small lit windows"); await sleep(400);
assert.ok(await glow(host) > 5000 && await glow(guest) > 5000, "both see the glowing areas");
      await shot(host, "60-paint-guide-laptop"); await shot(guest, "60-paint-guide-phone");
    });
    await step("both paint live at the same time with every tool", async () => {
      const y = { pencil: 0.1, ink: 0.18, marker: 0.27, chalk: 0.36, water: 0.47, oil: 0.58, spray: 0.7 };
      const colors = ["#1c1f26", "#1f3f86", "#ef4f3f", "#4c9a4e", "#e566a4", "#f6c235", "#5e45a8"];
      let i = 0;
      for (const [name, at] of Object.entries(y)) {
        const c = colors[i++];
        await tool(host, name); await color(host, c); await tool(guest, name === "oil" ? "ink" : "oil"); await color(guest, colors[i % 7]);
        await Promise.all([draw(host, wave(at, 0.05, 0.6)), draw(guest, wave(at + 0.03, 0.65, 0.93))]);
      }
      await guest.until("!document.querySelector('.pt-cursor').hidden");
      await same(); await shot(host, "61-paint-tools-laptop"); await shot(guest, "61-paint-tools-phone");
    });
    await step("line types, symmetry, erasing and filling are equal on both devices", async () => {
      await host.click("button", "More about the brush"); await host.click(".dt-choice", "Dashes"); await host.click(".dt-choice", "Four sides"); await sleep(200); await shot(host, "62-paint-options-laptop");
      await tool(host, "marker"); await draw(host, wave(0.05, 0.1, 0.4)); const before = await same();
      await tool(guest, "eraser"); await draw(guest, wave(0.3, 0.1, 0.9)); const erased = await same(); assert.ok(erased.ink < before.ink, "one shared picture: the eraser takes everything");
      await tool(guest, "fill"); await color(guest, "#1f5a41"); await draw(guest, [[0.5, 0.86]]); assert.ok((await same()).ink > erased.ink + 100000);
      await guest.click("button", "Undo your last mark"); await sleep(200); assert.deepEqual(await same(), erased); await guest.click("button", "Bring it back");
    });
    await step("guide and example can be hidden and are never part of the picture", async () => {
      const before = await same();
      for (const p of both) { await p.click(".pt-small", "Guide"); await p.click(".pt-small", "Example"); }
      assert.equal(await host.run("document.querySelector('.pt-guides').hidden && document.querySelector('.pt-sample').hidden"), true); assert.deepEqual(await same(), before);
      for (const p of both) { await p.click(".pt-small", "Guide"); await p.click(".pt-small", "Example"); }
      await guest.click(".pt-sample"); await sleep(200); await shot(guest, "63-paint-example-phone"); await guest.click(".pt-sample");
    });
    await step("refresh of both keeps picture and step; both press Continue; one step back", async () => {
      await host.click(".pt-go button", "Continue"); await guest.sees("is happy with this step"); await guest.click(".pt-go button", "Continue"); await host.sees("Paint the wooden noodle stand", 3000).catch(async () => guest.sees("Paint the wooden noodle stand"));
      const before = await same();
      await refreshBoth(t, "document.querySelector('.pt-studio')?.hidden === false && !!document.querySelector('.pt-now')");
      assert.deepEqual(await same(), before); assert.equal(await guest.run("document.querySelector('.pt-now').textContent"), "2");
      for (const p of both) await p.click(".pt-go button", "Back"); await guest.until("document.querySelector('.pt-now').textContent === '1'");
      for (let i = 0; i < 5; i++) { for (const p of both) await p.click(".pt-go button.primary"); await sleep(250); }
    });
    await step("undo in a large painting stays quick", async () => {
      const ms = await host.run(`(async () => {
        const { createBoard } = await import("./js/shared/drawing/board.js"), M = await import("./js/shared/drawing/marks.js");
        const style = { t: "oil", c: "#336699", s: 20, a: 1, f: 0, l: "solid", m: "none" }; let log = M.newLog();
        for (let i = 1; i <= 400; i++) for (const by of ["host", "guest"]) { if (by === "host" && i > 340) continue; const id = by[0] + i, p = M.encode(Array.from({ length: 60 }, (_, k) => [100 + k * 15, (i * 37 + k) % 880])); log = M.draw(M.draw(log, by, { op: "mark", id, g: id, style, p }), by, { op: "end", id, p: "" }); }
        const board = createBoard(); board.now(log); board.canvas.getContext("2d").getImageData(0, 0, 1, 1);
        const a = performance.now(); board.now(M.draw(log, "host", { op: "undo" })); board.canvas.getContext("2d").getImageData(0, 0, 1, 1); const ms = performance.now() - a; board.destroy(); return Math.round(ms); })()`);
      console.log(`    740 marks, undo of a mark 60 marks back: ${ms} ms`); assert.ok(ms < 1500, ms + " ms");
    });
    await step("result: title together, who drew what, and a finished match without score", async () => {
      await host.sees("Who drew what"); await guest.sees("Hang it up"); await sleep(500);
      assert.deepEqual(await print(host, ".gallery-page canvas"), await print(guest, ".gallery-page canvas"));
      await shot(host, "64-paint-result-laptop"); await shot(guest, "64-paint-result-phone");
      await guest.type(".pt-title", "Our <b>noodles</b> \u0626"); await guest.click("button", "Use this title"); await host.until("document.querySelector('.pt-title').value.includes('<b>noodles</b>')");
      await host.click("button", "Who drew what"); await sleep(300); await shot(host, "65-paint-who-laptop"); await host.click("button", "Who drew what");
      await host.click("button", "Hang it up"); await guest.sees("likes this title"); await guest.click("button", "Hang it up");
      await host.sees("You did it together!"); await guest.sees("Our <b>noodles</b>"); await sleep(600); await shot(host, "66-paint-end-laptop"); await shot(guest, "66-paint-end-phone");
      assert.deepEqual(savedMatches(data).map((m) => [m.gameId ?? m.game, m.kind, m.winner]).at(-1).slice(1), ["team", null]);
      await host.click("button", "Back to games"); await guest.sees("picks the game");
    });
  },

  /** All games one after another in one lobby, on a phone that is turned around in every game. */
  async all(t) {
    const { host, guest, both, step, shot, sleep, startMatch, hostStarts, hide, guess, data } = t;
    const log = [];
    const next = async () => { await host.click("button", "Back to games"); await guest.sees("picks the game"); };
    /** Every visible button needs a name and enough space for a finger, and nothing may be wider than the page. */
    const check = async (name) => {
      await guest.size(740, 360, true); await sleep(450); await shot(guest, `70-turned-${name}-phone`);
      for (const page of both) {
        const bad = await page.run(`[...document.querySelectorAll("button, input, textarea, select")].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => ({ e, b: e.getBoundingClientRect() })).filter(({ e, b }) => !(e.innerText?.trim() || e.ariaLabel || e.title || e.labels?.length || e.placeholder) || (e.tagName === "BUTTON" && !e.dataset.color && !e.closest(".hs-page") && Math.min(b.width, b.height) < 36)).map(({ e, b }) => e.outerHTML.slice(0, 110) + " " + Math.round(b.width) + "x" + Math.round(b.height))`);
        if (bad.length) log.push(`${name}, ${page.name}: ${bad.slice(0, 4).join(" | ")}`);
        if (await page.run("document.documentElement.scrollWidth > innerWidth || (document.querySelector('.game')?.scrollWidth ?? 0) > (document.querySelector('.game')?.clientWidth ?? 0) + 1")) log.push(`${name}, ${page.name}: wider than the page`);
      }
      if (name === "paint") {
        await guest.click(".dt-now"); await sleep(200); await shot(guest, "70-turned-colors-phone"); await guest.click(".dt-now");
        await guest.click(".chat-button"); await sleep(350); await shot(guest, "70-turned-chat-phone"); await guest.click(".chat-button");
      }
      await guest.size(360, 740, true); await sleep(200);
    };
    await step("one chat message at the start, and marks to notice any reload", async () => {
      await guest.click(".chat-button"); await guest.type(".chat textarea", "Let us play everything"); await guest.press("Enter"); await guest.click(".chat-button");
      for (const p of both) await p.run("window.__same = true");
    });
    await step("Pass the Drawing", async () => {
      await startMatch("Pass the Drawing", ["Unlimited"]);
      for (let i = 0; i < 3; i++) { for (const p of both) await p.click(".pd-done", "Done"); if (!i) await sleep(300); if (i === 1) await check("pass"); }
      await host.sees("Who drew what"); await check("pass-gallery"); for (const p of both) await p.click("button", "Finish"); await host.sees("You did it together!"); await next();
    });
    await step("Secret Sentence", async () => {
      await startMatch("Secret Sentence", ["One Word"]);
      await host.type(".ss-input", "planet"); await host.press("Enter"); await guest.type(".ss-input", "guitar"); await guest.click(".ss-button", "Hide it"); for (const p of both) await p.click(".ss-button", "Play with these").catch(() => {});
      await hostStarts(); await sleep(400); await check("sentence");
      await host.click(".ss-button", "Solve it"); await host.type(".ss-solve .ss-input", "guitar"); await host.click(".ss-button", "This is it!"); await host.sees("You win!", 12000); await next();
    });
    await step("Hide & Seek Mess, stopped by the host", async () => {
      await startMatch("Hide & Seek Mess"); await host.until("document.querySelector('.game canvas')"); await sleep(900); await check("hide-seek");
      await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
    });
    await step("Paint Together", async () => {
      await startMatch("Paint Together", ["Easy"]); await host.click(".pt-card", "Snail Post"); await guest.sees("Continue"); await check("paint");
      for (let i = 0; i < 3; i++) { for (const p of both) await p.click(".pt-go button.primary"); await sleep(300); }
      await host.sees("Hang it up"); await check("paint-result"); for (const p of both) await p.click("button", "Hang it up"); await host.sees("You did it together!"); await next();
    });
    await step("Number Hunt", async () => {
      await startMatch("Number Hunt"); await hide(host, 5); await hide(guest, 6); await hostStarts(); await check("number"); await guess(host, 6); await host.sees("You win!", 9000); await next();
    });
    await step("Weight Game", async () => {
      await startMatch("Weight Game", ["Unlimited"]); await host.until("document.querySelector('.wg-thing')"); await sleep(400); await check("weight"); await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
    });
    // ---- the text games ----
    const lockBoth = async (selector, words, text) => { for (const [i, p] of both.entries()) { await p.until(`!!document.querySelector(${JSON.stringify(selector)})`); await p.type(selector, words[i]); await p.click("button", text); } };
    /** With the keyboard open, a phone has about half of its height left. The field must stay visible. */
    const keyboard = async (name, selector) => {
      await guest.size(360, 400, true); await guest.run(`document.querySelector(${JSON.stringify(selector)}).focus()`); await sleep(350); await shot(guest, `72-keyboard-${name}-phone`);
      const spot = await guest.run(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.scrollIntoView({ block: "nearest" }); const b = e.getBoundingClientRect(); return document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2) === e; })()`);
      if (!spot) log.push(name + ": the text field is covered when the keyboard is open");
      await guest.size(360, 740, true); await sleep(150);
    };
    await step("Same Brain", async () => {
      await startMatch("Same Brain"); await host.sees("Write any word"); await check("brain"); await keyboard("brain", ".sb-panel .tg-input"); await lockBoth(".sb-panel .tg-input:not(:disabled)", ["Sea", "sea"], "Lock my word"); await host.sees("very first round"); await sleep(2500);
      for (const p of both) await p.click(".tg-finish button", "Finish"); await host.sees("You did it together!"); await next();
    });
    await step("Poisoned Cupcake, stopped by the host", async () => {
      await startMatch("Poisoned Cupcake", ["9, quick"]); await host.sees("want to poison"); for (const [p, k] of [[host, 1], [guest, 2]]) { await p.click(`.pc-spot:nth-child(${k})`); await p.click("button", "Add the poison"); } await hostStarts(); await check("cupcake");
      await host.click(".pc-spot:nth-child(2)"); await host.until("!document.querySelector('.pc-actions .primary').disabled"); await host.click(".pc-actions .primary"); await guest.sees("ate your poison"); await host.sees("Next round"); await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
    });
    await step("Two Lies, One Us, stopped by the host", async () => {
      await startMatch("Two Lies, One Us"); await guest.sees("Three things"); await check("lies"); await keyboard("lies", ".tl-paper:nth-child(3) .tg-input"); await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
    });
    await step("Finish My Sentence", async () => {
      await startMatch("Finish My Sentence"); for (const p of both) await p.click("button", "Open the notebook"); await guest.until("!!document.querySelector('.fs-writing')"); await check("sentences"); await keyboard("sentences", ".fs-writing .tg-input"); await lockBoth(".fs-writing .tg-input", ["my tea", "your tea"], "Ready");
      await host.sees("Next page"); await host.click("button", "Close the book"); await guest.click("button", "Yes, close the book"); await host.sees("Tonight's pages"); await sleep(500); for (const p of both) await p.click(".tg-finish button", "Finish"); await host.sees("You did it together!"); await next();
    });
    await step("Don't Say It, stopped by the host", async () => {
      await startMatch("Don't Say It", ["2 min"]); for (const p of both) await p.click(".ds-board .primary", "Start"); await host.click(".hand-button", "Rock"); await guest.click(".hand-button", "Scissors"); await host.until("document.querySelector('.rps').hidden && !!document.querySelector('.ds-roles')"); await host.click(".ds-roles .ds-pick", "Describe"); await host.click(".ds-picks .ds-pick"); await guest.sees("? ? ?"); await check("parrot"); await keyboard("parrot", ".ds-say .tg-input"); await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
    });
    const leave = async () => { await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game"); };
    await step("Popcorn, stopped by the host", async () => {
      await startMatch("Popcorn", ["Unlimited"]); await hostStarts(); await host.click(".pp-add:not(:disabled)", "Add 2"); await guest.until("!!document.querySelector('.pp-add:not(:disabled)')"); await check("popcorn"); await leave();
    });
    await step("Last Letter, stopped by the host", async () => {
      await startMatch("Last Letter", ["20 s"]); await hostStarts(); await host.type(".ll-write .tg-input", "sunflower"); await host.click("button", "Add it"); await guest.sees("Your word starts with"); await check("train"); await keyboard("train", ".ll-write .tg-input"); await leave();
    });
    await step("Who's More Likely", async () => {
      await startMatch("Who's More Likely", ["5"]); for (let i = 1; i <= 5; i++) { for (const p of both) { await p.sees(`${i} of 5`); await p.click(".ml-seat", "Me"); } await guest.click(".ml-actions .primary"); if (i === 1) await check("likely"); } await host.sees("You agreed 0 of 5"); for (const p of both) await p.click(".tg-finish button", "Finish"); await host.sees("You did it together!"); await next();
    });
    await step("Worst Advice, stopped by the host", async () => {
      await startMatch("Worst Advice", ["Dear Us"]); await guest.sees("small, silly problem"); await check("advice"); await keyboard("advice", ".wa-sheet .tg-input"); await leave();
    });
    await step("the same connection, page and chat all the time; seven results; the history shows them", async () => {
      for (const p of both) assert.equal(await p.run("window.__same"), true);
      await host.click(".chat-button"); await host.sees("Let us play everything"); await host.click(".chat-button");
      assert.deepEqual(savedMatches(data).map((m) => [m.game, m.kind]), [["pass-drawing", "team"], ["secret-sentence", "winner"], ["paint-together", "team"], ["number-hunt", "winner"], ["same-brain", "team"], ["finish-my-sentence", "team"], ["more-likely", "team"]]);
      await host.click("button.player"); await host.sees("Team games"); await sleep(300); await shot(host, "71-history-laptop"); await host.press("Escape");
      await guest.click("button.player"); await guest.until("document.querySelector('dialog[open]')"); await sleep(300); await shot(guest, "71-history-phone"); await guest.press("Escape");
    });
    await step("buttons have names and enough space, also on a turned phone", async () => assert.deepEqual(log, []));
  }
};
