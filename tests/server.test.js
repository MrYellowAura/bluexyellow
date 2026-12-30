import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { Database } from "../server/database.js";
import { createApp } from "../server/app.js";

const base = fs.mkdtempSync(path.join(os.tmpdir(), "duo-test-"));
const website = path.join(base, "docs"), data = path.join(base, "data");
let server, port;
const quiet = { log() {} };
const match = (id, winner = 0) => ({ id: id.repeat(16), game: "number-hunt", gameVersion: "1.0.0", startedAt: 5, finishedAt: 9, players: ["Miss Blue", "Ben"], kind: "winner", winner });

before(async () => {
  fs.mkdirSync(website);
  fs.writeFileSync(path.join(website, "index.html"), "<p>hello</p>");
  fs.writeFileSync(path.join(website, ".hidden"), "no");
  fs.mkdirSync(data);
  fs.symlinkSync(data, path.join(website, "link"));
  server = createApp({ website, database: new Database(data, quiet), version: "9.9.9" });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  port = server.address().port;
});
after(() => { server.close(); fs.rmSync(base, { recursive: true }); });

/** Raw requests, because fetch() would tidy up dangerous paths and headers. */
const ask = (method, url, { headers = {}, body } = {}) => new Promise((resolve, reject) => {
  const r = http.request({ port, host: "127.0.0.1", method, path: url, headers: { Host: `localhost:${port}`, ...headers } }, (res) => {
    let text = ""; res.on("data", (d) => (text += d)); res.on("end", () => resolve({ status: res.statusCode, text, headers: res.headers, json: () => JSON.parse(text) }));
  });
  r.on("error", reject);
  r.end(body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body));
});
const post = (url, body, headers = {}) => ask("POST", url, { body, headers: { "Content-Type": "application/json", "X-Duo-Arcade": "1", ...headers } });

test("serves the website and health", async () => {
  assert.equal((await ask("GET", "/")).text, "<p>hello</p>");
  assert.deepEqual((await ask("GET", "/api/health")).json(), { app: "duo-arcade", version: "9.9.9", ok: true });
});

test("never serves files outside docs", async () => {
  fs.writeFileSync(path.join(base, "secret.txt"), "secret");
  for (const url of ["/../secret.txt", "/%2e%2e/secret.txt", "/..%2fsecret.txt", "/..%5csecret.txt", "/.hidden", "/link/players.json", "/link", "/data/players.json", "/%00", "/%zz"])
    assert.ok([400, 404].includes((await ask("GET", url)).status), url);
});

test("other websites cannot use the server", async () => {
  assert.equal((await ask("GET", "/api/health", { headers: { Host: "evil.example" } })).status, 403);
  assert.equal((await ask("GET", "/api/export", { headers: { Origin: "https://evil.example" } })).status, 403);
  assert.equal((await ask("GET", "/api/export", { headers: { "Sec-Fetch-Site": "cross-site" } })).status, 403);
  assert.equal((await post("/api/matches", match("a"), { Origin: "null" })).status, 403);
  assert.equal((await post("/api/matches", match("a"), { "X-Duo-Arcade": "" })).status, 403);
  assert.equal((await post("/api/matches", match("a"), { "Content-Type": "text/plain" })).status, 415);
});

test("bad data is refused", async () => {
  assert.equal((await post("/api/matches", "{")).status, 400);
  assert.equal((await post("/api/matches", {})).status, 400);
  assert.equal((await post("/api/visits", { name: "" })).status, 400);
  assert.equal((await post("/api/matches", "x".repeat(20000))).status, 413);
  assert.equal((await ask("GET", "/api/players/a")).status, 400);
  assert.equal((await ask("DELETE", "/api/players/Ben")).status, 404);
});

test("a match is saved once for both players, and spelling does not matter", async () => {
  await post("/api/visits", { name: "Miss Blue" });
  assert.deepEqual((await post("/api/matches", { ...match("a"), extra: "chat text" }, { Origin: `http://localhost:${port}` })).json(), { saved: true });
  assert.deepEqual((await post("/api/matches", match("a"))).json(), { saved: false });
  const blue = (await ask("GET", "/api/players/" + encodeURIComponent(" miss  BLUE "))).json().player;
  assert.deepEqual([blue.name, blue.matches, blue.wins, blue.opponents.ben.wins], ["Miss Blue", 1, 1, 1]);
  assert.equal((await ask("GET", "/api/players/Ben")).json().player.losses, 1);
  assert.equal((await ask("GET", "/api/players/Nobody")).json().player, null);
  const all = (await ask("GET", "/api/export")).text;
  assert.ok(!all.includes("chat text"));
  assert.equal(new Database(data, quiet).player("ben").losses, 1);
});

test("a damaged file is kept, and the newest backup is used", () => {
  const folder = path.join(base, "damaged");
  let day = Date.UTC(2026, 0, 1);
  const options = { ...quiet, now: () => day };
  const db = new Database(folder, options);
  for (const id of "abcdef0123") { db.addMatch(match(id)); day += 86400000; }
  assert.equal(fs.readdirSync(path.join(folder, "backups")).length, 5);
  fs.writeFileSync(path.join(folder, "players.json"), '{"version":1,"pla');
  const again = new Database(folder, options);
  assert.equal(again.player("ben").losses, 9);
  assert.ok(fs.readdirSync(folder).some((f) => f.startsWith("players.damaged")));
});

test("data from a newer version is not touched", () => {
  const folder = path.join(base, "newer");
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, "players.json"), JSON.stringify({ version: 99, players: {}, matches: [] }));
  assert.throws(() => new Database(folder, quiet), /newer version/);
});
