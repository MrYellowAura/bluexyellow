/**
 * Two real browsers: the host uses the Node.js version, the friend the static version in a subfolder.
 * Run: npm run test:browser            all parts, ten at a time (pictures are saved in screenshots/)
 *      npm run test:browser -- lobby   one part: lobby, match, series, many, slow, all (every game in one lobby), or a game (see games.js)
 *      npm run test:browser -- public  one short match through the real public broker; needs internet
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { openBrowser, sleep } from "../../tools/browser.js";
import { startBroker } from "../../tools/local-broker.js";
import { startStaticSite } from "../../tools/static-site.js";
import { gameParts as pictureParts } from "./games.js";
import { textParts } from "./text-games.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const pictures = path.join(root, "screenshots");
const gameParts = { ...pictureParts, ...textParts };
const PARTS = ["lobby", "match", "series", "many", "slow", ...Object.keys(gameParts)];
/** These take the longest, so they start first. */
const LONG = ["last-letter", "popcorn", "weight-game", "all", "worst-advice"];
const part = process.argv[2];
if (!part) {
  // Every part has its own Chrome, servers, broker and data, so they cannot disturb each other.
  // At most ten at a time: with more, a laptop becomes so slow that tests fail for no reason.
  const waiting = [...PARTS].sort((a, b) => LONG.includes(b) - LONG.includes(a)), codes = [];
  const run = (name) => new Promise((done) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), name]);
    let text = "";
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => (text += d));
    child.on("exit", (result) => { console.log(`--- ${name} ---\n${text}`); done(result); });
  });
  await Promise.all(Array.from({ length: 10 }, async () => { while (waiting.length) codes.push(await run(waiting.shift())); }));
  process.exit(codes.some(Boolean) ? 1 : 0);
}
const usePublic = part === "public";
const offset = usePublic ? 29 : PARTS.indexOf(part);
if (offset < 0) throw new Error("Unknown part: " + part);
const nodePort = 3960 + offset, staticPort = 3930 + offset, brokerPort = 9100 + offset;
const query = usePublic ? "" : "?broker=local";
const NODE = `http://localhost:${nodePort}/${query}`, STATIC = `http://duo.localhost:${staticPort}/repo/${query}`;
const data = fs.mkdtempSync(path.join(os.tmpdir(), "duo-data-"));

let broker = usePublic ? null : await startBroker(brokerPort);
const site = await startStaticSite(staticPort);
const server = spawn(process.execPath, ["server.js"], { cwd: root, env: { ...process.env, PORT: String(nodePort), DUO_DATA: data }, stdio: "inherit" });
// The website always asks for port 9000; this Chrome is sent to the broker of this part.
const browser = await openBrowser([`--host-resolver-rules=MAP 127.0.0.1:9000 127.0.0.1:${brokerPort}`]);
let failed = 0;

const host = await browser.page("host", { width: 1280, height: 800 });
const guest = await browser.page("guest", { width: 360, height: 740, mobile: true });
const both = [host, guest];
if (part === "slow") for (const page of both) await page.call("Page.addScriptToEvaluateOnNewDocument", { source: `
  window.__network = { delay: 0, silent: false };
  const send = RTCDataChannel.prototype.send;
  RTCDataChannel.prototype.send = function (data) {
    if (__network.silent) return;
    if (__network.delay) setTimeout(() => this.readyState === "open" && send.call(this, data), __network.delay); else send.call(this, data);
  };` });
const shot = (page, name) => page.picture(path.join(pictures, name + ".png"));

async function step(name, work) {
  const start = Date.now();
  try { await work(); console.log(`✔ ${name} (${Date.now() - start} ms)`); } catch (error) {
    failed++;
    console.log(`✖ ${name}\n  ${error.message}`);
    for (const page of both) await shot(page, `failed-${part}-${page.name}`).catch(() => {});
    throw error;
  }
}
const hostName = "Miss Blue", guestName = "ئامێر";
let code = "";

async function join(page = guest, name = guestName, roomCode = code) {
  await page.type("#name", name);
  await page.type("#code", roomCode);
  await page.click("button", "Join");
}
async function startMatch(game = "Number Hunt", choices = []) {
  await host.click("button.card", game);
  await host.sees("Settings");
  for (const text of choices) await host.click(".choice", text);
  if (choices.length) await guest.sees(choices.at(-1));
  for (const p of both) await p.click("button", "Ready");
}
async function hide(page, n) { await page.type(".nh-number", String(n)); await page.click(".nh-go"); }
/** Plays Rock Paper Scissors so that the host starts. */
async function hostStarts() {
  await host.click(".hand-button", "Rock"); await guest.click(".hand-button", "Scissors");
  await host.until("document.querySelector('.bar-player.active') && document.querySelector('.rps').hidden");
}
const turnOf = (page) => page.until("document.querySelector('.turn-text').textContent === 'Your turn' && document.querySelector('.rps').hidden && !document.querySelector('.nh-number').disabled");
async function guess(page, n) { await turnOf(page); await page.type(".nh-number", String(n)); await page.click(".nh-go"); }
const count = (page) => page.run("document.querySelectorAll('.nh-list li').length");

try {
  await step("both versions open", async () => {
    await host.open(NODE); await guest.open(STATIC);
    await shot(host, "01-welcome-laptop"); await shot(guest, "01-welcome-phone");
  });
  await step("host opens a lobby", async () => {
    await host.type("#name", hostName);
    if (part === "lobby") { await host.click("button", "Host a lobby"); await host.sees("Choose your colour first"); }
    await host.click(".role", "Blue"); await sleep(200); await shot(host, "01-welcome-chosen-laptop");
    await host.click("button", "Host a lobby");
    await host.sees("Your lobby is open", 20000);
    code = await host.run("document.querySelector('.code').textContent");
    await shot(host, "02-waiting-laptop");
  });
  if (part === "lobby") await step("clear messages: wrong name, wrong code, same username", async () => {
    await join(guest, "x"); await guest.sees("2 to 20 characters");
    await join(guest, guestName, "ABC0"); await guest.sees("never contains 0, O, 1 or I");
    await join(guest, guestName, code === "ZZZZZZ" ? "YYYYYY" : "ZZZZZZ"); await guest.sees("There is no lobby with this code");
    await join(guest, " miss  BLUE "); await guest.sees("already uses this username");
    await shot(guest, "03-message-phone");
  });
  await step("guest joins from the static version", async () => {
    await join();
    await guest.sees("picks the game", 25000); await host.sees("Choose a game");
    await host.sees("Saving is on"); await guest.sees("Saving is on");
    await sleep(900); await shot(host, "04-meeting-laptop"); await shot(guest, "04-meeting-phone"); await sleep(2300);
    await shot(host, "04-menu-laptop"); await shot(guest, "04-menu-phone");
  });
  if (part === "lobby") {
    await step("a third person is refused", async () => {
      const third = await browser.page("third");
      await third.open(STATIC); await join(third, "Third"); await third.sees("This lobby is full");
      assert.deepEqual(third.errors, []);
      await third.call("Page.navigate", { url: "about:blank" });
    });
    await step("chat: messages, right-to-left, quick texts, typing, unread, no HTML", async () => {
      await host.click(".chat-button");
      await host.type(".chat textarea", "<img src=x onerror=alert(1)> hello"); await host.press("Enter");
      await guest.until("document.querySelector('.unread').textContent === '1'");
      await guest.click(".chat-button");
      await guest.until("document.querySelector('.theirs .bubble').textContent.startsWith('<img')");
      await guest.click(".quick-text", "Good game!");
      await guest.type(".chat textarea", "سڵاو، چۆنی؟"); await host.sees("is typing");
      await guest.click(".send");
      await host.sees("سڵاو، چۆنی؟"); await host.sees("Good game!");
      await guest.click(".quick-text", "Your own"); await guest.type(".quick-edit .field", "Again!"); await guest.click(".quick-edit button", "Add"); await guest.click(".quick-edit button", "Done");
      await guest.click(".quick-text", "Again!"); await host.sees("Again!");
      await shot(host, "05-chat-laptop"); await shot(guest, "05-chat-phone");
      for (const p of both) await p.click(".chat-button");
    });
    await step("guest suggests a game", async () => {
      await guest.click("button", "Suggest"); await host.sees("wants this");
      await shot(host, "06-suggest-laptop");
    });
    await step("colours: the guest has the other one, a swap needs a yes, and both remember it", async () => {
      const colors = (p) => p.run("[...document.querySelectorAll('.player')].map((e) => e.classList.contains('blue') ? 'blue' : 'yellow').join() + ' ' + document.documentElement.dataset.me");
      const saved = (p) => p.run("JSON.parse(localStorage.getItem('duo-arcade.preferences')).color ?? null");
      assert.deepEqual([await colors(host), await colors(guest), await saved(host), await saved(guest)], ["blue,yellow blue", "yellow,blue yellow", "blue", null]);
      await guest.click("button", "Ask to swap"); await host.sees("would like to swap"); await guest.sees("You asked"); await sleep(300); await shot(host, "06-swap-laptop"); await shot(guest, "06-swap-phone");
      await host.click("button", "Keep mine"); await guest.sees("wants to keep the colours"); assert.equal(await colors(guest), "yellow,blue yellow");
      await host.click("button", "Ask to swap"); await guest.sees("would like to swap"); await host.click("button", "Never mind"); await guest.sees("Ask to swap");
      await host.click("button", "Ask to swap"); await guest.click("button", "Swap colours");
      await host.until("document.documentElement.dataset.me === 'yellow'"); await guest.until("document.documentElement.dataset.me === 'blue'");
      assert.deepEqual([await colors(host), await colors(guest), await saved(host), await saved(guest)], ["yellow,blue yellow", "blue,yellow blue", "yellow", "blue"]);
      await sleep(300); await shot(host, "06-swapped-laptop");
    });
    await step("host and guest refresh in the lobby, chat comes back", async () => {
      await host.refresh(); await host.until("document.querySelector('.signal')?.dataset.quality === 'good'", 20000);
      await guest.refresh(); await guest.sees("picks the game", 20000); await host.until("document.querySelector('.signal').dataset.quality === 'good'", 20000);
      assert.equal(await host.run("document.querySelector('.code')?.textContent ?? 'connected'"), "connected");
      assert.equal(await host.run("document.documentElement.dataset.me") + await guest.run("document.documentElement.dataset.me"), "yellowblue", "the swap survives a refresh");
      assert.equal(await guest.run("document.querySelectorAll('.meet').length"), 0, "the meeting is played only once");
      await guest.click(".chat-button");
      await guest.until("document.querySelectorAll('.bubble').length === 4");
      await guest.click(".chat-button");
    });
    await step("setup: the guest sees changes live", async () => {
      await host.click("button.card", "Number Hunt"); await guest.sees("Settings chosen by");
      await host.click(".choice", "Other"); await host.type(".custom .field", "5"); await host.sees("Choose a number from 10");
      assert.equal(await host.run("[...document.querySelectorAll('.panel .big')][0].disabled"), true);
      await host.type(".custom .field", "500"); await guest.sees("500");
      await host.click(".choice", "15 s"); await guest.sees("15 s");
      await host.click(".choice", "100"); await host.click(".choice", "30 s"); await guest.sees("30 s");
      await guest.click("button", "Ready"); await host.until("document.querySelectorAll('.ready.yes').length === 1");
      await sleep(1200);
      await shot(host, "07-setup-laptop"); await shot(guest, "07-setup-phone");
      await host.click("button", "Back to games");
    });
    await step("dark colours, large text, settings", async () => {
      await guest.click("button", "Settings"); await guest.click(".choice", "Dark"); await guest.click(".choice", "Larger"); await sleep(250); await shot(guest, "22-settings-phone"); await guest.press("Escape");
      await sleep(300); await shot(guest, "23-dark-menu-phone");
      assert.ok(await guest.run("document.documentElement.scrollWidth <= innerWidth"));
    });
    await step("guest leaves, the lobby stays, guest joins again", async () => {
      await guest.click("button.end"); await guest.click("dialog button", "Leave");
      await guest.sees("You left the lobby"); await host.sees("join again with this code"); await sleep(300); await shot(host, "24-guest-left-laptop");
      await guest.click("button", "Join"); await guest.sees("picks the game", 20000);
    });
  }
  if (part === "match" || usePublic) {
  await step("match 1: secrets, rock paper scissors, guesses", async () => {
    await startMatch();
    await host.until("document.querySelector('.nh-number')"); await guest.until("document.querySelector('.nh-number')");
    await sleep(300); await shot(host, "08-hide-laptop"); await shot(guest, "08-hide-phone");
    await hide(host, 37); await host.sees("Your number is hidden"); await shot(host, "09-hidden-laptop");
    await hide(guest, 64);
    await host.sees("Who starts?"); await shot(guest, "10-count-phone");
    await host.sees("Choose now"); await shot(host, "11-rps-laptop"); await shot(guest, "11-rps-phone");
    await host.click(".hand-button", "Rock"); await guest.sees("is ready");
    assert.ok(!(await guest.run("document.querySelector('.rps').innerText")).includes("Miss Blue: Rock"));
    await guest.click(".hand-button", "Scissors"); await guest.sees("Miss Blue: Rock"); await sleep(400); await shot(guest, "12-duel-phone");
    await guess(host, 50); await host.sees("Higher!"); await shot(host, "13-play-laptop"); await shot(guest, "13-play-phone");
    await guess(guest, 50); await guest.sees("Lower!"); await sleep(400); await shot(guest, "14-lower-phone");
    // The friend's number must not be anywhere in this browser.
    const everything = "JSON.stringify({ ...sessionStorage, ...localStorage }) + document.documentElement.outerHTML.replace(/<svg[\\s\\S]*?<\\/svg>/g, '')";
    // Without long random codes, and without the connection time, which can also be "64 ms".
    const found = async (page, n) => (await page.run(everything)).replace(/[a-f0-9]{16,}/g, "").replace(/\b\d+ ms\b/g, "").match(new RegExp(`.{0,50}\\b${n}\\b.{0,30}`))?.[0];
    assert.equal(await found(host, 64), undefined, "the guest's number is on the host's device"); assert.equal(await found(guest, 37), undefined, "the host's number is on the guest's device");
    assert.ok(await found(host, 37) && await found(guest, 64), "the check itself works: the own number is found");
  });
  if (!usePublic) {
    await step("chat in a game covers nothing and starts no guess", async () => {
      for (const p of both) await p.click(".chat-button");
      await turnOf(host);
      await host.type(".chat textarea", "77"); await host.press("Enter"); await guest.sees("77");
      assert.equal(await count(host), 2);
      await shot(host, "15-game-chat-laptop"); await shot(guest, "15-game-chat-phone");
      assert.ok(await guest.run("(() => { const g = document.querySelector('.game').getBoundingClientRect(), c = document.querySelector('.chat').getBoundingClientRect(); return g.bottom <= c.top + 1 && g.height > 150; })()"));
      assert.ok(await host.run("document.querySelector('.game').getBoundingClientRect().right <= document.querySelector('.chat').getBoundingClientRect().left + 1"));
      for (const p of both) await p.click(".chat-button");
    });
    await step("guest refreshes in the game: pause, then continue", async () => {
      await guest.refresh();
      await guest.until("document.querySelectorAll('.nh-list li').length === 2 && document.querySelector('#overlay').hidden", 20000);
      await host.until("document.querySelector('#overlay').hidden", 20000);
      assert.ok((await guest.run("document.querySelector('.nh-secret').innerText")).includes("64"));
      await guess(host, 60);
    });
    await step("host refreshes in the game: same lobby, same match", async () => {
      await sleep(300);
      const reload = host.refresh();
      await guest.sees("Waiting for host"); await shot(guest, "16-waiting-for-host-phone");
      await reload;
      await guest.until("document.querySelector('#overlay').hidden", 25000);
      assert.equal(await count(host), 3); assert.equal(await count(guest), 3);
      await guess(guest, 25);
    });
    await step("network of the friend disappears for a while", async () => {
      await turnOf(host);
      await guest.run("window.__pcs?.length"); // keeps the page awake
      await guest.call("Page.navigate", { url: "about:blank" });
      await host.sees("Waiting for", 12000); await shot(host, "17-paused-laptop");
      await sleep(1500);
      await guest.open(STATIC);
      await host.until("document.querySelector('#overlay').hidden", 25000);
      await guest.until("document.querySelectorAll('.nh-list li').length === 4");
    });
    await step("many quick clicks send only one guess", async () => {
      await turnOf(host); await host.type(".nh-number", "70");
      await host.run("(() => { const b = document.querySelector('.nh-go'); for (let i = 0; i < 20; i++) b.click(); })()");
      await guest.until("document.querySelectorAll('.nh-list li').length === 5"); await sleep(300);
      assert.equal(await count(host), 5);
      await guess(guest, 30);
    });
  } else await guess(host, 60), await guess(guest, 30);
  await step("host finds the number: verified result, saved once", async () => {
    await guess(host, 64);
    await sleep(1700); await shot(host, "18-found-laptop"); await shot(guest, "18-found-phone");
    await host.sees("You win!"); await guest.sees("wins!"); await sleep(700);
    await shot(host, "19-results-laptop"); await shot(guest, "19-results-phone");
    const saved = JSON.parse(fs.readFileSync(path.join(data, "players.json"), "utf8"));
    assert.equal(saved.matches.length, 1);
    assert.deepEqual(Object.values(saved.players).map((p) => [p.name, p.wins, p.losses]).sort(), [[hostName, 1, 0], [guestName, 0, 1]].sort());
    assert.ok(!/\b(37|64)\b/.test(JSON.stringify(saved.matches[0]).replace(/[a-f0-9]{16,}/g, "")));
  });
  }
  if (part === "series") {
    await step("play again: the loser starts without rock paper scissors, and time over passes the turn", async () => {
      await startMatch(); await hide(host, 5); await hide(guest, 6); await hostStarts(); await guess(host, 6);
      await host.sees("You win!", 9000);
      await guest.click("button", "Ask for one more"); await host.until("document.querySelector('.unread').textContent === '1'");
      await host.click("button", "Change settings"); await host.click(".choice", "15 s"); await guest.sees("15 s");
      for (const p of both) await p.click("button", "Ready");
      await hide(host, 5); await hide(guest, 6);
      await turnOf(guest);
      await turnOf(host).catch(() => turnOf(host)); // about 16.5 seconds
      await guess(host, 6);
      await host.sees("2 : 0");
    });
    await step("the host stops a game, the lobby stays", async () => {
      await host.click("button", "Play again"); await host.until("document.querySelector('.nh-number')");
      await guest.click("button", "Leave the game"); await guest.click("dialog button", "Ask to stop");
      await host.sees("would like to stop"); await shot(host, "20-ask-stop-laptop");
      await host.click("dialog button", "Stop game");
      await guest.sees("picks the game"); await host.sees("Choose a game");
      assert.equal(await host.run("document.querySelectorAll('link[href*=\"games/\"]').length"), 0, "the game's style must be gone");
    });
    await step("the meeting server disappears: the players stay connected", async () => {
      broker.close(); await sleep(2500);
      await host.click(".chat-button"); await host.type(".chat textarea", "Still here?"); await host.press("Enter");
      await guest.until("document.querySelector('.unread')?.textContent === '1'");
      await host.click(".chat-button");
      broker = await startBroker(brokerPort);
      await sleep(4000);
    });
  }
  if (part === "slow") {
    // Chrome cannot slow WebRTC down, so both pages delay or drop what they send (see above).
    const network = (values) => Promise.all(both.map((p) => p.run(`Object.assign(window.__network, ${JSON.stringify(values)})`)));
    await step("a slow connection (0.7 s each way): moves arrive once, and nobody loses time", async () => {
      await startMatch(); await hide(host, 37); await hide(guest, 64); await hostStarts();
      await network({ delay: 700 });
      await host.until("parseInt(document.querySelector('.signal small').textContent) > 500", 12000);
      await guess(host, 50); await guess(guest, 50); await guess(host, 60);
      await turnOf(guest);
      assert.ok(Number(await guest.run("document.querySelector('.clock').textContent")) >= 28);
      for (const p of both) assert.equal(await count(p), 3);
      await network({ delay: 0 });
    });
    await step("the connection becomes silent: both notice, and continue later", async () => {
      await network({ silent: true });
      await Promise.all([host.sees("Waiting for", 14000), guest.sees("Waiting for host", 14000)]);
      await network({ silent: false });
      await Promise.all(both.map((p) => p.until("document.querySelector('#overlay').hidden", 25000)));
      for (const p of both) assert.equal(await count(p), 3);
      await guess(guest, 25); await turnOf(host);
    });
    await step("the host stops the game", async () => {
      await host.click("button", "Leave the game"); await host.click("dialog button", "Stop game"); await guest.sees("picks the game");
    });
  }
  if (part === "many") {
    await step("eight short games in a row, without reconnecting", async () => {
      const connections = () => guest.requests.filter((u) => u.includes("peerjs?key")).length;
      const before = connections();
      for (let i = 0; i < 8; i++) {
        // Twice from the menu with Rock Paper Scissors, otherwise with "Play again".
        const fromMenu = i === 0 || i === 4;
        if (i === 4) { await host.click("button", "Back to games"); await guest.sees("picks the game"); }
        if (fromMenu) await startMatch(); else await host.click("button", "Play again");
        await hide(host, 10 + i); await hide(guest, 20 + i);
        if (fromMenu) await hostStarts();
        const first = await Promise.any(both.map((p) => turnOf(p).then(() => p)));
        await guess(first, first === host ? 20 + i : 10 + i);
        await host.sees("Score in this lobby", 9000); await guest.sees("Score in this lobby", 9000);
      }
      assert.equal(connections(), before);
      assert.equal(await host.run("document.querySelectorAll('.game, link[href*=\"games/\"]').length"), 0);
      const saved = JSON.parse(fs.readFileSync(path.join(data, "players.json"), "utf8"));
      assert.equal(saved.matches.length, 8);
      assert.ok(Object.values(saved.players).every((p) => p.matches === 8 && p.wins === 4));
      await host.click("button", "Back to games"); await guest.sees("picks the game");
    });
    await step("history: host sees both, guest sees only their own", async () => {
      await host.click(".player", "ئامێر"); await host.sees("Best win streak"); await sleep(250); await shot(host, "21-history-laptop"); await host.press("Escape");
      await guest.click(".player", "Miss Blue"); await guest.sees("Your matches together"); await sleep(250); await shot(guest, "21-shared-record-phone"); await guest.press("Escape");
    });
  }
  await gameParts[part]?.({ host, guest, both, step, shot, sleep, startMatch, hostStarts, hide, guess, data, STATIC });
  if (part === "lobby") await step("the menu is not rebuilt while nothing changes", async () => {
    await sleep(1500);
    await host.run("window.__card = document.querySelector('.card')"); await sleep(2500);
    assert.ok(await host.run("window.__card.isConnected"));
  });
  await step("host ends the lobby for both", async () => {
    await host.click("button.end"); await host.click("dialog button", "End lobby");
    await guest.sees("The host ended the lobby"); await host.sees("You ended the lobby");
    await guest.refresh(); await guest.sees("Your username");
  });
  await step("no errors in the browser console", async () => {
    const real = (e) => !/ERR_CONNECTION_REFUSED|WebSocket connection to 'ws:\/\/127/.test(e); // we stopped the broker ourselves
    assert.deepEqual(both.flatMap((p) => p.errors.filter(real)), []);
  });
} catch { /* already reported */ } finally {
  browser.close(); broker?.close(); site.close(); server.kill();
  await sleep(500);
  fs.rmSync(data, { recursive: true, force: true });
}
console.log(failed ? "\nThe browser test failed." : "\nThe browser test passed.");
process.exit(failed ? 1 : 0);
