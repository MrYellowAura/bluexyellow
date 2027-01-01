/** Browser tests of the text games. The two players cannot hear each other: everything happens in the game itself. */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const savedMatches = (data) => JSON.parse(fs.readFileSync(path.join(data, "players.json"), "utf8")).matches;
const serverText = (data) => fs.readFileSync(path.join(data, "players.json"), "utf8");
const playing = "document.querySelector('#overlay').hidden";
const memory = (page) => page.run("JSON.stringify({ ...sessionStorage }) + JSON.stringify({ ...localStorage }) + document.body.innerText");

/** Both pages refresh, one after the other. The match must continue. */
export async function refreshBoth({ host, guest, sleep }, ready = "!!document.querySelector('.tg-main > *')") {
  for (const [page, other] of [[guest, host], [host, guest]]) {
    await sleep(300);
    await page.refresh();
    await page.until(ready, 25000);
    for (const p of [page, other]) await p.until(playing, 25000);
  }
}
/** Nothing is wider than the page, and every button has a name and enough space. */
async function tidy(page, name) {
  const bad = await page.run(`[...document.querySelectorAll(".game button, .game input, .game textarea")].filter((e) => e.checkVisibility()).map((e) => ({ e, b: e.getBoundingClientRect() })).filter(({ e, b }) => !(e.innerText?.trim() || e.ariaLabel || e.title || e.placeholder) || (e.tagName === "BUTTON" && Math.min(b.width, b.height) < 39)).map(({ e, b }) => e.outerHTML.slice(0, 100) + " " + Math.round(b.width) + "x" + Math.round(b.height))`);
  assert.deepEqual(bad.slice(0, 4), [], name);
  assert.ok(await page.run("document.querySelector('.game').scrollWidth <= document.querySelector('.game').clientWidth + 1 && (document.querySelector('.tg-main')?.scrollWidth ?? 0) <= (document.querySelector('.tg-main')?.clientWidth ?? 0) + 1"), name + " is wider than the page");
}
const look = async (t, name) => { await t.sleep(350); await t.shot(t.host, name + "-laptop"); await t.shot(t.guest, name + "-phone"); for (const p of t.both) await tidy(p, name); };
const turned = async (t, name) => { await t.guest.size(740, 360, true); await t.sleep(450); await t.shot(t.guest, name + "-turned-phone"); await tidy(t.guest, name + " turned"); await t.guest.size(360, 740, true); await t.sleep(200); };
const finishBoth = async ({ host, guest, both }) => { for (const p of both) await p.click(".tg-finish button", "Finish"); };
const stop = async ({ host, guest }) => { await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game"); };
/** Notes the names of downloaded files instead of saving them. */
const catchDownloads = (page) => page.run("(() => { HTMLAnchorElement.prototype.click = function () { (window.__saved ??= []).push(this.download); }; })()");

export const textParts = {
  async "weight-game"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, data } = t;
    const { PLACES, whereIs } = await import("../../docs/games/weight-game/rooms.js"), { THINGS, thing, ROOMS } = await import("../../docs/games/weight-game/data.js"), W = await import("../../docs/games/weight-game/weights.js");
    const center = (page, sel) => page.run(`(() => { const e = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(), s = document.querySelector(".wg-stage").getBoundingClientRect(); return { x: e.x + e.width / 2, y: e.y + e.height / 2, w: e.width, h: e.height, left: s.x + 12, top: s.y + 12, right: s.right - 12, bottom: s.bottom - 12 }; })()`);
    /** Moves the room with the finger until the place is in the window, then touches it. */
    const touchIn = async (page, sel) => {
      await page.until(`document.querySelector(${JSON.stringify(sel)})`);
      for (let i = 0; i < 14; i++) {
        const c = await center(page, sel), px = page === host ? 40 : 75;
        if (c.x > c.left + 20 && c.x < c.right - 20 && c.y > c.top + 20 && c.y < c.bottom - px) return page.tap(c.x, c.y);
        const mx = (c.left + c.right) / 2, my = (c.top + c.bottom) / 2, far = (v, m) => Math.max(-110, Math.min(110, m - v));
        await page.drag([[mx, my], [mx + far(c.x, mx) / 2, my + far(c.y, my) / 2], [mx + far(c.x, mx), my + far(c.y, my)]]);
        await sleep(40); // with reduced motion, the browser reports the new place one frame later
      }
      throw new Error(page.name + " cannot reach " + sel);
    };
    const visit = async (page, id) => {
      const { room, box } = whereIs(id);
      if (await page.run("!!document.querySelector('.wg-tray:not([hidden])')")) await page.click(".wg-inside .icon-button");
      if (await page.run(`!!document.querySelector('.wg-tab[data-room="${room}"][aria-pressed="false"]')`)) { await page.click(`.wg-tab[data-room="${room}"]`); await sleep(150); }
      if (box) { await touchIn(page, `.wg-box[data-box="${box}"]`); await page.click(`.wg-small[data-id="${id}"]`); } else await touchIn(page, `.wg-thing[data-id="${id}"]`);
      await page.until(`document.querySelector('.wg-name')?.textContent.startsWith(${JSON.stringify(thing(id).name)})`);
    };
    const choose = async (page, id) => { await visit(page, id); await page.click(".wg-card button", "Choose"); await page.until(`document.querySelector('.wg-basket').innerText.includes(${JSON.stringify(thing(id).name)})`); };
    const confirm = (page) => page.click(".wg-basket button", "Confirm");
    const weighed = (page) => page.until("document.querySelector('.wg-weigh:not(.wg-moving)')", 15000);
    const targetOf = (page) => page.run("document.querySelector('.wg-target strong').textContent");
    const facts = (page) => page.run("Object.fromEntries(['me', 'them'].map((k) => [k, document.querySelector('.wg-plate.wg-' + k + ' .wg-number').textContent]))");

    await step("the same house for both; every room is tidy", async () => {
      await startMatch("Weight Game", ["3", "90 s", "The whole house"]);
      for (const p of both) await p.until("document.querySelectorAll('.wg-thing').length > 30"); await sleep(400);
      assert.equal(await targetOf(host), await targetOf(guest)); await guest.sees("is exploring");
      const names = (p) => p.run("[...document.querySelectorAll('.wg-thing')].map((e) => e.ariaLabel).join()");
      for (const room of ROOMS) {
        for (const p of both) await p.click(`.wg-tab[data-room="${room}"]`); await look(t, "95-weight-" + room);
        assert.equal(await names(host), await names(guest), "the fill levels are the same");
        const small = await guest.run("[...document.querySelectorAll('.wg-thing, .wg-box')].map((e) => e.getBoundingClientRect()).filter((b) => b.width < 43.9 || b.height < 43.9).length"); assert.equal(small, 0, "at least 44 px on a phone");
        // Every thing lies open: nothing stands in front of it.
        assert.deepEqual(await host.run("[...document.querySelectorAll('.wg-thing')].filter((e) => { const b = e.getBoundingClientRect(); return !e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)) && !document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('.zoom-bar'); }).map((e) => e.ariaLabel)"), []);
        for (const b of PLACES[room].boxes) { await touchIn(guest, `.wg-box[data-box="${b.id}"]`); await guest.until("document.querySelector('.wg-inside')"); await sleep(350); await shot(guest, `96-weight-${room}-${b.id}-phone`); await tidy(guest, b.id); await guest.click(".wg-inside .icon-button"); }
      }
      await turned(t, "95-weight-garage");
    });
    await step("every single thing can be found and touched on a phone", async () => {
      for (const room of ROOMS) { await guest.click(`.wg-tab[data-room="${room}"]`); for (const { id } of PLACES[room].things) await visit(guest, id); }
      for (const room of ROOMS) for (const b of PLACES[room].boxes) for (const id of b.things) await visit(guest, id);
    });
    await step("weights in this browser are the same as in Node.js", async () => {
      const sum = (Ws, things) => { let text = ""; for (const x of things) for (let k = 0; k < 3; k++) text += Ws.realWeight(x, Object.fromEntries(things.filter((y) => y.levels).map((y) => [y.id, k])), "check" + k) + " "; return text; };
      assert.equal(await guest.run(`(async () => { const base = [...document.querySelectorAll("link")].map((l) => l.href).find((h) => h.includes("weight-game")).replace("style.css", ""); const W = await import(base + "weights.js"), { THINGS } = await import(base + "data.js"); return (${sum})(W, THINGS); })()`), sum(W, THINGS));
    });
    let first = "";
    await step("choose, change, refresh, confirm; the other device learns nothing", async () => {
      await choose(host, "teaspoon"); await sleep(300); await shot(host, "97-weight-drawer-laptop"); await choose(host, "apple"); assert.ok(!(await host.run("document.querySelector('.wg-basket').innerText")).includes("Teaspoon"));
      assert.ok(!/\d\s?(g|kg)\b/.test(await host.run("document.querySelector('.wg-house').innerText.replace(document.querySelector('.wg-target').innerText, '')")), "no weight before the reveal");
      await choose(guest, "football"); await look(t, "97-weight-chosen"); await refreshBoth(t, "!!document.querySelector('.wg-thing')");
      assert.ok((await host.run("document.querySelector('.wg-basket').innerText")).includes("Apple")); assert.ok((await guest.run("document.querySelector('.wg-basket').innerText")).includes("Football"));
      await confirm(host); await guest.sees("is ready"); await host.sees("is still exploring"); assert.ok(!/apple/i.test(await guest.run("JSON.stringify({ ...sessionStorage })")));
      await refreshBoth(t, "!!document.querySelector('.wg-thing')"); await host.sees("Your choice"); await confirm(guest);
      await sleep(700); await shot(host, "98-weight-drop-laptop"); for (const p of both) await p.sees("You 0 : 0"); await sleep(1600); await shot(guest, "98-weight-count-phone");
      for (const p of both) await weighed(p); const a = await facts(host), b = await facts(guest); assert.deepEqual([a.me, a.them], [b.them, b.me]); first = a.me; await host.sees("usually 140 to 230 g"); await look(t, "99-weight-scale"); await turned(t, "99-weight-scale");
    });
    await step("a refresh at the scale; the same thing is a draw; used things stay used", async () => {
      await refreshBoth(t, "!!document.querySelector('.wg-weigh')"); assert.equal((await facts(host)).me, first);
      for (const p of both) await p.click("button", "Next round"); await host.sees("Round 2 of 3");
      await visit(host, "apple"); await host.sees("Already used"); assert.equal(await host.run("document.querySelectorAll('.wg-card button').length"), 0);
      for (const p of both) { await choose(p, "teddy-bear"); await confirm(p); } for (const p of both) { await weighed(p); await p.sees("The same choice! 1 point for both."); }
      for (const p of both) await p.click("button", "Next round"); await choose(host, "feather"); await choose(guest, "motor-scooter"); for (const p of both) await confirm(p); for (const p of both) await weighed(p);
      for (const p of both) await p.click("button", "See the results"); await host.sees("Best guess"); await guest.sees("Funniest miss"); await refreshBoth(t); await look(t, "99-weight-end");
      await finishBoth(t); await host.sees("Funniest miss"); await sleep(500); await shot(guest, "99-weight-result-phone"); const m = savedMatches(data); assert.deepEqual([m.length, m[0].game, m[0].kind], [1, "weight-game", "winner"]);
    });
    await step("Combo in one room, 45 seconds: the time runs out for both", async () => {
      await host.click("button", "Change settings"); for (const c of ["45 s", "Only the garage", "Combo"]) await host.click(".choice", c); await guest.sees("Combo"); for (const p of both) await p.click("button", "Ready");
      await host.until("document.querySelector('.wg-thing')"); assert.equal(await host.run("document.querySelectorAll('.wg-tab').length"), 0);
      for (const id of ["hammer", "brick", "football"]) await choose(host, id); await visit(host, "axe"); await host.sees("You have 3 things"); await host.click(".wg-chip .icon-button"); await visit(host, "axe"); await host.click(".wg-card button", "Choose"); await look(t, "99-weight-combo");
      for (const p of both) await p.until("document.querySelector('.wg-weigh')", 60000); for (const p of both) await weighed(p); await guest.sees("Nothing chosen this time"); await host.sees("Axe:"); await guest.sees("is closer!"); await look(t, "99-weight-late"); await stop(t);
    });
    await step("ten rounds of Combo in the kitchen, unlimited, without movement", async () => {
      for (const p of both) await p.call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
      await startMatch("Weight Game", ["10", "Unlimited", "Only the kitchen", "Combo"]);
      const open = PLACES.kitchen.things.map((x) => x.id);
      for (let round = 1; round <= 10; round++) {
        for (const p of both) { await p.sees(`Round ${round} of 10`); await sleep(150); for (let k = 0; k < (round % 2) + 1; k++) { await choose(p, open.pop()); } await confirm(p); }
        for (const p of both) { await weighed(p); await p.click("button", round < 10 ? "Next round" : "See the results"); }
      }
      await host.sees("Round 10:"); await look(t, "99-weight-ten"); await finishBoth(t); await host.click("button", "Back to games"); await guest.sees("picks the game"); assert.equal(savedMatches(data).length, 2);
    });
  },

  async "same-brain"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, data } = t;
    const lock = async (page, word) => { await page.type(".sb-panel .tg-input", word); await page.click("button", "Lock my word"); };
    await step("both write at the same time; nobody sees anything early; a refresh keeps the text", async () => {
      await startMatch("Same Brain");
      await host.sees("Write any word"); await guest.sees("Write any word");
      await host.type(".tg-input", "Sea"); await guest.sees("is writing"); await look(t, "80-brain-start");
      await refreshBoth(t); assert.equal(await host.run("document.querySelector('.tg-input').value"), "Sea");
      await host.click("button", "Lock my word"); await guest.sees("is ready");
      assert.ok(!/\bSea\b/.test(await memory(guest)));
      await refreshBoth(t);
      await lock(guest, "قاوە"); for (const p of both) { await p.sees("next clue"); await p.sees("قاوە"); await p.sees("Sea"); }
      await sleep(900); await look(t, "81-brain-show"); await turned(t, "81-brain-show");
    });
    await step("reactions, warmer, almost, and used words", async () => {
      await guest.click(".tg-react", "NO WAY"); await host.sees("NO WAY"); await host.click(".tg-react", "😂");
      await host.click("button", "Warmer"); await guest.click("button", "Warmer");
      await host.type(".sb-tell .tg-input", "Ship"); await host.click("button", "Tell"); await guest.sees("almost wrote: Ship"); await refreshBoth(t); await guest.sees("Ship");
      for (const p of both) await p.click("button", "Next round");
      await host.sees("connects these two"); await host.type(".sb-panel .tg-input", "قاوه\u200c"); await host.sees("already used that one"); assert.equal(await host.run("document.querySelector('.sb-panel .primary').disabled"), true);
      await lock(host, "Cups"); await lock(guest, "Cup"); await host.sees("Is this the same word?"); await sleep(900); await look(t, "82-brain-close");
      await host.click("button", "Yes, the same"); await guest.click("button", "No, different"); for (const p of both) await p.click("button", "Next round");
      await lock(host, "چایخانە"); await lock(guest, "Tea house"); await guest.sees("We mean the same thing"); await guest.click("button", "We mean the same thing"); await host.sees("Do you?"); await host.click("button", "Yes, the same");
      await host.sees("found each other after 3 rounds"); await sleep(3200); await look(t, "83-brain-end");
      await turned(t, "83-brain-end");
    });
    await step("keep it, finish together, and no word is on the server", async () => {
      for (const p of both) await catchDownloads(p);
      await host.click("button", "Keep this as a picture"); await guest.sees("kept this as a picture"); await guest.click("button", "Keep this as text"); await host.sees("kept this as a text file");
      assert.deepEqual([await host.run("window.__saved"), await guest.run("window.__saved")], [["same-brain.png"], ["same-brain.txt"]]);
      await finishBoth(t); await host.sees("You did it together!"); await guest.sees("One brain, two bodies"); await shot(guest, "84-brain-result-phone");
      assert.deepEqual(savedMatches(data).map((m) => [m.game, m.kind, m.winner]), [["same-brain", "team", null]]); assert.ok(!/Cup|چای|قاو/.test(serverText(data)));
    });
    await step("a Kurdish surprise word, and the time is extended once", async () => {
      await host.click("button", "Change settings"); for (const c of ["surprise word", "کوردی", "30 s"]) await host.click(".choice", c); await guest.sees("30 s"); for (const p of both) await p.click("button", "Ready");
      await guest.sees("Both start from"); await guest.type(".sb-panel .tg-input", "خۆر"); await host.sees("some more time", 40000); await host.sees("still a clue", 40000); await guest.sees("no word this time"); await host.sees("خۆر");
      await stop(t);
    });
  },

  async "poisoned-cupcake"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, hostStarts, data } = t;
    const spot = (page, k) => page.click(`.pc-spot:nth-child(${k + 1})`);
    const poison = async (page, k) => { await spot(page, k); await page.click("button", "Add the poison"); await page.until("!document.body.innerText.includes('Add the poison')"); };
    const eat = async (page, k) => { await page.until("document.querySelector('.turn-text').textContent === 'Your turn' && !document.querySelector('.pc-bitten')"); await spot(page, k); await page.until("!document.querySelector('.pc-actions .primary').disabled"); await page.click(".pc-actions .primary"); };
    await step("both poison one cupcake; the other device learns nothing", async () => {
      await startMatch("Poisoned Cupcake", ["9, quick", "Tricks", "1", "60 s"].filter((c) => c !== "Tricks" && c !== "1"));
      await host.sees("want to poison"); await look(t, "85-cake-table");
      await poison(host, 0); await guest.sees("already poisoned one"); assert.equal(await guest.run("document.querySelectorAll('.pc-mark').length"), 0);
      await refreshBoth(t); assert.equal(await host.run("document.querySelectorAll('.pc-mark').length"), 1); assert.ok(!/"secret:poison-1"/.test(await guest.run("JSON.stringify({ ...sessionStorage })")));
      await poison(guest, 1); await hostStarts();
    });
    await step("whispers, looks and bites", async () => {
      await guest.sees("Whisper one thing"); await guest.type(".pc-write .tg-input", "باوەڕم پێ بکە <b>"); await spot(host, 4); await guest.sees("is looking at"); assert.equal(await guest.run("document.querySelector('.pc-write .tg-input').value"), "باوەڕم پێ بکە <b>");
      await guest.click("button", "Whisper"); await host.sees("باوەڕم پێ بکە <b>"); await guest.sees("Now smile"); await sleep(400); assert.equal(await guest.run("document.querySelector('.game').scrollTop + document.querySelector('.tg').scrollTop"), 0); await guest.click(".pc-face", "😏"); await host.sees("😏"); await look(t, "86-cake-eat"); await turned(t, "86-cake-eat");
      await refreshBoth(t); await host.click(".pc-actions .primary", "Eat it"); await guest.sees("Your turn"); await host.click(".pc-point"); await spot(host, 2); await guest.sees("shakes"); await shot(guest, "87-cake-shake-phone");
      await eat(guest, 3); await eat(host, 1); for (const p of both) await p.sees("Next round"); await look(t, "88-cake-round");
    });
    await step("the same cupcake twice is a draw; then the end", async () => {
      await refreshBoth(t); for (const p of both) await p.click("button", "Next round");
      await poison(host, 4); await poison(guest, 4);
      let turn = guest; for (const k of [0, 1, 2, 3, 5, 6, 7, 8]) { await eat(turn, k); turn = turn === guest ? host : guest; }
      await host.sees("Great minds poison alike"); await sleep(600); await shot(host, "89-cake-draw-laptop"); for (const p of both) await p.click("button", "Next round");
      await poison(host, 0); await poison(guest, 8); await host.sees("Your turn"); await spot(host, 0); await host.sees("That is your own poison"); await spot(host, 7); await host.click(".pc-actions .primary", "Eat it"); await eat(guest, 0);
      await host.sees("See how it went"); await sleep(600); for (const p of both) await p.click("button", "See how it went"); await host.sees("Closest escape"); await host.click(".pc-votes button", "باوەڕم"); await guest.sees("chose yours"); await look(t, "89-cake-end");
      await finishBoth(t); await host.sees("Rounds won"); assert.deepEqual(savedMatches(data).map((m) => [m.game, m.kind, m.winner]), [["poisoned-cupcake", "winner", null]]); assert.ok(!serverText(data).includes("باوەڕم"));
    });
    await step("tricks", async () => {
      await host.click("button", "Change settings"); await host.click(".choice", "13, a baker"); await host.run("[...document.querySelectorAll('.setting')].find((e) => e.textContent.includes('Tricks')).querySelector('input, button, [role=switch]').click()"); await guest.sees("13, a baker"); for (const p of both) await p.click("button", "Ready");
      await poison(host, 0); await poison(guest, 1); await hostStarts();
      await host.click("button", "Sniff 4"); for (const k of [1, 2, 3, 4]) await spot(host, k); await host.click("button", "Sniff these"); await host.sees("smells strange"); await guest.sees("smells strange");
      await host.click("button", "Swap two"); await spot(host, 0); await spot(host, 12); await host.click("button", "Swap these"); await host.until("!!document.querySelector('.pc-spot:nth-child(13) .pc-mark')");
      await guest.click("button", "Dare"); for (const k of [2, 3, 4]) await spot(guest, k); await guest.click(".pc-actions button", "Dare"); await host.sees("only these three"); await look(t, "89-cake-dare"); await stop(t);
    });
  },

  async "two-lies"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, data } = t;
    const HOST = ["I ate a whole cake <b>once</b>", "من لە ماسی دەترسم", "I slept on a roof"], GUEST = ["دەتوانم عوود لێ بدەم", "I lost a shoe at sea", "I won a goose"];
    const fillPapers = async (page, texts, truth) => { for (let i = 0; i < 3; i++) await page.type(`.tl-paper:nth-child(${i + 1}) .tg-input`, texts[i]); await page.click(`.tl-paper:nth-child(${truth + 1}) .tl-truth`); };
    const touch = (page, text) => page.click(".tl-press", text);
    await step("both write three papers; a refresh keeps them, and nothing is sent early", async () => {
      await startMatch("Two Lies, One Us"); await host.sees("Three things about you"); await look(t, "90-lies-empty"); await guest.click("button", "Surprise topic"); await guest.sees("Another topic");
      await fillPapers(host, HOST, 1); await refreshBoth(t); assert.deepEqual(await host.run("[...document.querySelectorAll('.tl-paper .tg-input')].map((e) => e.value)"), HOST); assert.equal(await host.run("document.querySelectorAll('.tl-truth[aria-pressed=true]').length"), 1);
      await look(t, "90-lies-write"); await host.click("button", "Lock my papers"); await guest.sees("is ready"); assert.ok(!/roof|ماسی/.test(await memory(guest)));
      await refreshBoth(t); await fillPapers(guest, GUEST, 2); await guest.click("button", "Lock my papers");
    });
    await step("one question each, and answers that may be lies", async () => {
      await guest.sees("The papers of"); await touch(guest, "roof"); await guest.type(".tl-form .tg-input", "Which roof?"); await guest.click("button", "Ask"); await host.sees("Which roof?");
      await touch(host, "عوود"); await host.type(".tl-form .tg-input", "کەی فێربوویت؟"); await host.click("button", "Ask"); await look(t, "91-lies-ask"); await refreshBoth(t); await turned(t, "91-lies-ask");
      await host.type(".tl-note:last-child .tg-input", "The one at my school"); await host.click("button", "Answer"); await guest.click("button", "Leave it open");
      for (const p of both) await p.sees("Which one is true?"); const mine = (await memory(host)).replaceAll("\\", ""); assert.match(mine, /roof[^}]*"truth":\d/, "the own truth is kept"); assert.ok(!/goose[^}]*"truth"/.test(mine), "the truth of the other is on this device");
    });
    await step("string, hearts, stamp, and the truth", async () => {
      await touch(host, "goose"); await host.click(".tl-bet:nth-child(4)"); await look(t, "92-lies-guess"); await host.click("button", "Stamp it TRUE"); await guest.sees("already guessed"); await refreshBoth(t); assert.equal(await host.run("document.querySelectorAll('.tl-stamped').length"), 1);
      await touch(guest, "cake"); await guest.click(".tl-bet:nth-child(3)"); await guest.click("button", "Stamp it TRUE"); await host.sees("You found it! You win 3"); await guest.sees("You believed a lie. 2"); await sleep(800); await look(t, "93-lies-truth");
      await host.type(".tl-notes .tl-note:last-child .tg-input", "A big fish looked at me.\nTwice."); await host.click(".tl-note:last-child button", "Tell it"); await guest.sees("A big fish"); await guest.type(".tl-note:first-child .tg-input", "Explain!"); await guest.click(".tl-note:first-child button", "Send"); await host.sees("Explain!"); await refreshBoth(t); await guest.sees("A big fish"); await look(t, "94-lies-story");
      for (const p of both) await p.click("button", "Next round");
    });
    await step("two more rounds and the case file", async () => {
      for (const last of [false, true]) {
        await host.until("!!document.querySelector('.tl-writing')"); await guest.until("!!document.querySelector('.tl-writing')");
        await fillPapers(host, HOST, 0); await host.click("button", "Lock my papers"); await fillPapers(guest, GUEST, 1); await guest.click("button", "Lock my papers");
        for (const p of both) await p.click("button", "No question"); await touch(host, "goose"); await host.click("button", "Stamp it TRUE"); await touch(guest, "cake"); await guest.click("button", "Stamp it TRUE");
        await host.sees("Story time"); for (const p of both) await p.click("button", last ? "Close the case" : "Next round");
      }
      await host.sees("Best Liar"); await host.click(".tl-file", "shoe"); await guest.sees("did not expect this"); await sleep(500); await look(t, "95-lies-end"); await catchDownloads(host); await host.click("button", "as a picture"); await guest.sees("kept this as a picture");
      await finishBoth(t); await guest.sees("Best Detective"); await shot(guest, "95-lies-result-phone"); const [m] = savedMatches(data); assert.deepEqual([m.game, m.kind, m.winner], ["two-lies", "winner", 0]); assert.ok(!/goose|cake|fish/.test(serverText(data)));
    });
  },

  async "finish-my-sentence"(t) {
    const { host, guest, both, step, shot, sleep, startMatch, data } = t;
    const write = async (page, text) => { await page.until("!!document.querySelector('.fs-writing .tg-input:not(:disabled)')"); await page.type(".fs-writing .tg-input", text); await page.click(".fs-sheet button", "Ready"); };
    const next = async (text = "Next page") => { for (const p of both) await p.click("button", text); };
    const again = async (choices) => { await host.click("button", "Change settings"); for (const c of choices) await host.click(".choice", c); await guest.sees(choices.at(-1)); for (const p of both) await p.click("button", "Ready"); };
    await step("own sentences and categories, then both write", async () => {
      await startMatch("Finish My Sentence", ["5", "We choose"]); await host.sees("Before we write"); await host.type(".fs-line .tg-input", "تۆ هەرگیز <i>..."); await host.click("button", "Add"); await guest.sees("تۆ هەرگیز <i>");
      await guest.click(".fs-group", "Food Fights"); await host.until("!!document.querySelector('.fs-group[aria-pressed=true]')"); await look(t, "96-pages-prepare"); await refreshBoth(t); await guest.sees("تۆ هەرگیز"); await next("Open the notebook");
      await host.until("!!document.querySelector('.fs-writing')"); await host.type(".fs-writing .tg-input", "secret tea"); await guest.sees("is writing"); await look(t, "97-pages-write"); await refreshBoth(t); assert.equal(await host.run("document.querySelector('.fs-writing .tg-input').value"), "secret tea");
      await host.click(".fs-sheet button", "Ready"); await guest.sees("is ready"); assert.ok(!(await memory(guest)).includes("secret tea")); await refreshBoth(t); await write(guest, "نان و پەنیر، هەموو ڕۆژێک"); await host.sees("نان و پەنیر"); await guest.sees("secret tea"); await sleep(1800);
    });
    await step("tell me more, favourites, gold, skip", async () => {
      await guest.click("button", "Tell me more"); await host.sees("Tell me more!"); await host.type(".fs-reply .tg-input", "It is a long story"); await host.click(".fs-reply button", "Send"); await guest.sees("It is a long story"); await host.click(".fs-fav"); await look(t, "98-pages-show"); await turned(t, "98-pages-show"); await refreshBoth(t); await guest.sees("It is a long story"); await next();
      await write(host, "Chocolate!"); await write(guest, "chocolate"); await guest.sees("practise this"); await sleep(1700); await look(t, "98-pages-gold"); await next();
      const text = "document.querySelector('.fs-sentence').textContent"; await guest.until("!!document.querySelector('.fs-writing')"); const before = await guest.run(text); await guest.click("button", "Another sentence"); await host.until(`!!document.querySelector('.fs-writing') && ${text} !== ${JSON.stringify(before)}`); await sleep(300); assert.ok(!/refus|skipped/i.test(await host.text()));
      for (let i = 3; i <= 5; i++) { await host.sees(`Page ${i} of 5`); await sleep(300); await guest.click("button", "Skip"); }
      await host.sees("Tonight's favourites"); await sleep(500); await look(t, "99-pages-end"); await catchDownloads(guest); await guest.click("button", "as text"); await host.sees("kept this as a text file");
      await finishBoth(t); await host.sees("You did it together!"); assert.ok(!/secret tea|chocolate|نان|هەرگیز/i.test(serverText(data))); assert.match(await host.run("localStorage['duo-arcade.numbers.finish-my-sentence']"), /^[\[\]{}":,\w]*$/);
    });
    await step("Read My Mind", async () => {
      await again(["Read My Mind", "Deep"]); await host.sees("تۆ هەرگیز"); await next("Open the notebook"); await host.sees("Finish it honestly"); await guest.sees("What will"); await write(host, "your voice"); await write(guest, "you"); await host.sees("How close was it?"); assert.equal(await host.run("[...document.querySelectorAll('button')].find((b) => b.textContent === 'Next page').disabled"), true);
      await host.click(".fs-heart", "♥♥"); await guest.sees("♥♥ for both of you"); await sleep(1500); await look(t, "99-pages-mind"); await host.click("button", "Close the book"); await guest.sees("would like to close"); await guest.click("button", "Yes, close the book"); await host.sees("2 ♥"); await finishBoth(t); await host.sees("Hearts together");
    });
    await step("Runaway Story", async () => {
      await again(["Runaway Story", "90 s"]); await next("Open the notebook"); await host.sees("Your turn");
      for (let i = 0; i < 9; i++) { const p = i % 2 ? guest : host; await p.until("document.querySelector('.tg-note').textContent.startsWith('Your turn')"); await p.type(".fs-writing .tg-input", i % 2 ? "پاشان باران باری" : `Then part ${i} happened`); await p.click("button", "Add to the story"); if (i === 3) await refreshBoth(t); }
      await guest.sees("part 8 happened"); await look(t, "99-pages-story"); await host.click("button", "The end?"); await guest.click("button", "Yes, the end"); await host.sees("Another story"); await host.click("button", "Close the book"); await guest.click("button", "Yes, close the book"); await finishBoth(t); await guest.sees("Pages written");
    });
  },

  async "dont-say-it"(t) {
    const { host, guest, both, step, shot, startMatch, data } = t;
    const word = (page) => page.run("document.querySelector('.ds-card h2').textContent"), number = (page) => page.run("document.querySelectorAll('.ds-card .ds-no li').length"), choices = (page) => page.run("[...document.querySelectorAll('.ds-picks .ds-pick')].map((e) => e.innerText)");
    const say = async (page, text) => { await page.type(".ds-say .tg-input", text); await page.press("Enter"); };
    const all = async (text) => { for (const p of both) await p.click("button", text); };
    const duel = async () => { await host.click(".hand-button", "Rock"); await guest.click(".hand-button", "Scissors"); await host.until("document.querySelector('.rps').hidden && !!document.querySelector('.ds-roles')"); };
    const choose = async (page, k = 1) => { await page.until("!!document.querySelector('.ds-picks')"); await page.click(`.ds-picks .ds-pick:nth-child(${k})`); await page.until("!!document.querySelector('.ds-card .ds-no')"); };
    await step("how to play, and an own word", async () => {
      await startMatch("Don't Say It", ["5", "4", "Unlimited"]); await host.sees("How to play"); await look(t, "100-parrot-how"); await host.click("summary"); await host.type(".ds-more .tg-field .tg-input", "پشیلەکەمان"); await host.run("document.querySelectorAll('.ds-five .tg-input').forEach((e, i) => { e.value = ['fur', 'میاو', 'Mimi', 'sofa', 'loud'][i]; e.dispatchEvent(new Event('input')); })"); await host.click("button", "Keep this word"); await host.sees("Mimi"); await guest.click("summary"); await look(t, "100-parrot-own");
      await refreshBoth(t); await host.sees("Mimi"); assert.ok(!(await memory(guest)).includes("Mimi")); await host.click("button", "Start with our words"); await guest.sees("added 1 own word"); await guest.click("button", "Start");
    });
    await step("Rock Paper Scissors, the winner chooses the role, then a word from five", async () => {
      await duel(); await guest.sees("won and chooses"); await look(t, "101-parrot-role"); await refreshBoth(t); await host.click(".ds-roles .ds-pick", "Describe"); await guest.sees("is choosing a secret word"); await host.until("!!document.querySelector('.ds-picks')");
      const list = await choices(host); assert.equal(list.length, 5); assert.ok(list[0].includes("Mimi")); await look(t, "101-parrot-pick"); await refreshBoth(t); assert.deepEqual(await choices(host), list, "the same words after a refresh"); assert.ok(!(await memory(guest)).includes("Mimi")); await choose(host, 2); await guest.sees("? ? ?");
    });
    await step("the parrot stops a clue, the other learns nothing", async () => {
      const secret = await word(host); assert.equal(await number(host), 5); assert.equal(await number(guest), 0); await say(host, "It is " + secret); await host.sees("YOU CAN'T SAY"); await guest.sees("Forbidden!"); assert.ok(!(await guest.run("JSON.stringify({ ...sessionStorage }) + document.querySelector('.tg-main').innerText")).includes(secret), secret); await shot(host, "102-parrot-scream-laptop"); await shot(guest, "102-parrot-scream-phone");
      await host.type(".ds-say .tg-input", ""); await host.run("document.querySelector('.ds-say .tg-input').value = ''"); await say(host, "تۆ دەیزانیت 😀"); await guest.sees("تۆ دەیزانیت"); await say(guest, "zzz <b>"); await host.click(".ds-marks button", "Almost!"); await guest.sees("Almost!"); await guest.type(".ds-say .tg-input", "unfinished"); await host.sees("is writing");
      await refreshBoth(t); assert.equal(await word(host), secret); assert.equal(await guest.run("document.querySelector('.ds-say .tg-input').value"), "unfinished"); await look(t, "103-parrot-play"); await turned(t, "103-parrot-play");
      await guest.click("button", "Cheeky!"); await host.sees("says: cheeky"); await say(guest, secret.toLowerCase()); await guest.sees("You guessed it!"); await host.sees("guessed it!"); await guest.sees(secret); await look(t, "104-parrot-recap");
      assert.equal(await host.run("document.querySelector('.ds-board > .primary').disabled"), true); await refreshBoth(t); await all("No way"); await guest.sees("does not count"); await all("Change roles");
    });
    await step("the other rounds: count it, give up, and the parrot's opinion", async () => {
      await host.sees("is choosing a secret word"); await guest.until("!!document.querySelector('.ds-picks')"); await look(t, "104-parrot-pick-phone"); await choose(guest, 1); await say(guest, "it is nice"); await host.sees("it is nice"); await say(host, "nearly this"); await guest.click(".ds-count"); await host.sees("You guessed it!"); await all("Change roles");
      await choose(host, 3); await guest.sees("? ? ?"); await guest.click("button", "Give up this word"); await guest.click("button", "Really give up?"); await host.sees("Not this time!"); await all("Change roles");
      await choose(guest, 2); const w = await word(guest); await host.sees("? ? ?"); await say(host, w); await guest.sees("guessed it!"); await all("opinion");
      await host.sees("The parrot says"); await host.sees("2 points together"); await guest.sees("Your first record!"); await host.click(".ds-vote", "it is nice"); await guest.sees("★ Miss Blue"); await look(t, "105-parrot-end"); await finishBoth(t); await host.sees("You did it together!"); assert.deepEqual(savedMatches(data).map((m) => [m.game, m.kind]), [["dont-say-it", "team"]]); assert.ok(!/nice|Mimi|پشیلە/.test(serverText(data)));
    });
    await step("against each other, with a clock: this game has a winner", async () => {
      await host.click("button", "Change settings"); await host.click(".choice", "Against each other"); await host.click(".choice", "7"); await host.click(".choice", "2 min"); await guest.sees("2 min"); await all("Ready"); await host.sees("Mimi"); await host.click("button", "Start with our words"); await guest.click("button", "Start"); await duel(); await host.click(".ds-roles .ds-pick", "Guess"); await guest.until("document.querySelectorAll('.ds-picks .ds-pick').length === 7"); await look(t, "106-parrot-seven"); await choose(guest); await host.sees("You guess"); await stop(t);
    });
  }
};
