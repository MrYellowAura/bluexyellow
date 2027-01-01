/** Controls an installed Chrome for tests and screenshots, through its own DevTools protocol. No packages needed. */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PROGRAMS = [process.env.CHROME, "google-chrome", "chromium", "chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"].filter(Boolean);
export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function launch(program, folder, flags) {
  return new Promise((resolve, reject) => {
    const child = spawn(program, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + folder, "--no-first-run", "--mute-audio",
      "--disable-features=WebRtcHideLocalIpsWithMdns", "--disable-background-timer-throttling", "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows", "--autoplay-policy=no-user-gesture-required", ...flags, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
    child.on("error", reject);
    child.on("exit", () => reject(new Error(program + " stopped")));
    let text = "";
    child.stderr.on("data", (d) => { text += d; const url = /ws:\/\/\S+/.exec(text)?.[0]; if (url) resolve({ child, url }); });
  });
}

/** @param {string[]} [flags] extra Chrome flags */
export async function openBrowser(flags = []) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "duo-chrome-"));
  let found = null;
  for (const program of PROGRAMS) if (!found) found = await launch(program, folder, flags).catch(() => null);
  if (!found) throw new Error("Chrome was not found. Set CHROME=/path/to/chrome");
  const socket = new WebSocket(found.url);
  await new Promise((done) => (socket.onopen = done));
  const answers = new Map(), pages = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const a = answers.get(m.id); answers.delete(m.id); return m.error ? a.reject(new Error(m.error.message)) : a.resolve(m.result); }
    pages.get(m.sessionId)?.event(m.method, m.params);
  };
  const call = (method, params = {}, sessionId) => new Promise((resolve, reject) => { answers.set(++id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params, sessionId })); });

  return {
    /** Each page has its own storage, like a different computer. */
    async page(name, { width = 1280, height = 800, mobile = false } = {}) {
      const { browserContextId } = await call("Target.createBrowserContext");
      const { targetId } = await call("Target.createTarget", { url: "about:blank", browserContextId, width, height });
      const { sessionId } = await call("Target.attachToTarget", { targetId, flatten: true });
      const page = new Page(name, (method, params) => call(method, params, sessionId));
      pages.set(sessionId, page);
      for (const domain of ["Page", "Runtime", "Log", "Network"]) await page.call(domain + ".enable");
      await page.size(width, height, mobile);
      return page;
    },
    close() { socket.close(); found.child.kill(); setTimeout(() => fs.rmSync(folder, { recursive: true, force: true, maxRetries: 3 }), 300); }
  };
}

class Page {
  constructor(name, call) { this.name = name; this.call = call; this.errors = []; this.requests = []; }
  event(method, p) {
    if (method === "Runtime.exceptionThrown") this.errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
    if (method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(p.type)) this.errors.push(p.args.map((a) => a.value ?? a.description).join(" "));
    if (method === "Log.entryAdded" && p.entry.level === "error") this.errors.push(`${p.entry.text} ${p.entry.url ?? ""}`);
    if (method === "Network.requestWillBeSent") this.requests.push(p.request.url);
  }
  size(width, height, mobile = false) {
    return Promise.all([this.call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }),
      this.call("Emulation.setTouchEmulationEnabled", { enabled: mobile })]);
  }
  async open(url) { await this.call("Page.navigate", { url }); await this.until("document.readyState === 'complete' && !!document.querySelector('#main > *, #overlay > *')"); }
  async refresh() {
    await this.run("window.__old = true");
    await this.call("Page.reload");
    await this.until("!window.__old && document.readyState === 'complete'");
  }
  async run(expression) {
    const { result, exceptionDetails } = await this.call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (exceptionDetails) throw new Error(`${this.name}: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
    return result.value;
  }
  async until(expression, time = 15000) {
    const end = Date.now() + time;
    for (;;) {
      if (await this.run(`!!(${expression})`).catch(() => false)) return;
      if (Date.now() > end) throw new Error(`${this.name}: waited too long for ${expression}\nPage: ${(await this.text().catch(() => "")).slice(0, 500)}\nErrors: ${this.errors.join("\n")}`);
      await sleep(60);
    }
  }
  text() { return this.run("document.body.innerText"); }
  sees(text, time) { return this.until(`document.body.innerText.toLowerCase().includes(${JSON.stringify(text.toLowerCase())})`, time); }
  /** A real mouse click in the middle of the element, so covered elements are noticed. */
  async click(selector, text = "") {
    const find = `[...document.querySelectorAll(${JSON.stringify(selector)})].find((e) => e.checkVisibility() && !e.disabled && (e.innerText + (e.ariaLabel ?? "")).includes(${JSON.stringify(text)}))`;
    await this.until(find);
    const look = () => this.run(`(async () => { const e = ${find}; e.scrollIntoView({ block: "nearest" }); await new Promise(r => setTimeout(r, 60)); const b = e.getBoundingClientRect(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
      const top = document.elementFromPoint(x, y); return { x, y, free: !!top && (e.contains(top) || top.contains(e)), top: top?.outerHTML.slice(0, 160) }; })()`);
    // The page may still be scrolling or moving, so look again for two seconds.
    let spot = await look();
    for (const end = Date.now() + 2000; !spot.free && Date.now() < end;) spot = await look();
    if (!spot.free) throw new Error(`${this.name}: ${selector} "${text}" is covered by ${spot.top}`);
    for (const type of ["mousePressed", "mouseReleased"]) await this.call("Input.dispatchMouseEvent", { type, x: spot.x, y: spot.y, button: "left", clickCount: 1 });
  }
  async tap(x, y) { for (const type of ["mousePressed", "mouseReleased"]) await this.call("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); }
  /** Draws with the left button through these places on the page. */
  async drag(points) {
    const send = (type, [x, y], buttons) => this.call("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount: 1 });
    await send("mousePressed", points[0], 1);
    for (const p of points.slice(1)) await send("mouseMoved", p, 1);
    await send("mouseReleased", points.at(-1), 0);
  }
  async type(selector, text) {
    await this.until(`document.querySelector(${JSON.stringify(selector)})`);
    await this.run(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.focus(); e.select?.(); })()`);
    await this.call("Input.insertText", { text });
  }
  async press(key) {
    const code = { Enter: 13, Escape: 27 }[key];
    await this.call("Input.dispatchKeyEvent", { type: "keyDown", key, code: key, windowsVirtualKeyCode: code, text: key === "Enter" ? "\r" : undefined });
    await this.call("Input.dispatchKeyEvent", { type: "keyUp", key, code: key, windowsVirtualKeyCode: code });
  }
  /** @returns {Promise<string>} the file name */
  async picture(file) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const { data } = await this.call("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(file, Buffer.from(data, "base64"));
    return file;
  }
}
