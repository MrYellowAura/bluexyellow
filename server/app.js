/** The local web server: website files from docs/, and a small API. No packages needed. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { isValidName } from "../docs/js/shared/names.js";
import { isValidMatch } from "../docs/js/shared/stats.js";

const MAX_BODY = 16 * 1024;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".ico": "image/x-icon"
};
const SAFE = {
  "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer", "Cross-Origin-Resource-Policy": "same-origin", "Cache-Control": "no-cache"
};

class Refused extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    const parts = [];
    let size = 0;
    request.on("data", (part) => {
      size += part.length;
      if (size > MAX_BODY) reject(new Refused(413, "Too large"));
      else parts.push(part);
    });
    request.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(parts).toString("utf8"))); }
      catch { reject(new Refused(400, "Not valid JSON")); }
    });
    request.on("error", reject);
  });
}

/** @param {{website:string, database:import("./database.js").Database, version:string}} o */
export function createApp({ website, database, version }) {
  const root = fs.realpathSync(website);

  function json(response, status, value, headers = {}) {
    response.writeHead(status, { ...SAFE, "Cache-Control": "no-store", "Content-Type": TYPES[".json"], ...headers });
    response.end(JSON.stringify(value));
  }

  /** Only this website, opened on this computer, may use the server. */
  function checkCaller(request) {
    const port = request.socket.localPort;
    const hosts = [`localhost:${port}`, `127.0.0.1:${port}`];
    if (!hosts.includes(request.headers.host)) throw new Refused(403, "Wrong host");
    const { origin } = request.headers;
    if (origin !== undefined && !hosts.some((h) => origin === "http://" + h)) throw new Refused(403, "Wrong origin");
    if (request.headers["sec-fetch-site"] === "cross-site" && request.url.startsWith("/api/")) throw new Refused(403, "Wrong origin");
    if (request.method === "POST") {
      if (request.headers["x-duo-arcade"] !== "1") throw new Refused(403, "Missing header");
      if (!/^application\/json\b/.test(request.headers["content-type"] ?? "")) throw new Refused(415, "JSON only");
    }
  }

  async function api(request, response, pathname) {
    const { method } = request;
    if (method === "GET" && pathname === "/api/health") return json(response, 200, { app: "duo-arcade", version, ok: true });
    if (method === "GET" && pathname === "/api/export") {
      const day = new Date().toISOString().slice(0, 10);
      return json(response, 200, database.export(), { "Content-Disposition": `attachment; filename="sunflowers-and-dolphins-backup-${day}.json"` });
    }
    const player = /^\/api\/players\/([^/]+)$/.exec(pathname);
    if (method === "GET" && player) {
      let name;
      try { name = decodeURIComponent(player[1]); } catch { throw new Refused(400, "Bad name"); }
      if (!isValidName(name)) throw new Refused(400, "Bad name");
      return json(response, 200, { player: database.player(name) });
    }
    if (method === "POST" && pathname === "/api/visits") {
      const body = await readBody(request);
      if (!isValidName(body?.name)) throw new Refused(400, "Bad name");
      return json(response, 200, { player: database.visit(body.name) });
    }
    if (method === "POST" && pathname === "/api/matches") {
      const body = await readBody(request);
      if (!isValidMatch(body)) throw new Refused(400, "Bad match");
      return json(response, 200, { saved: database.addMatch(body) });
    }
    throw new Refused(404, "Not found");
  }

  async function file(request, response, pathname) {
    if (!["GET", "HEAD"].includes(request.method)) throw new Refused(405, "Not allowed");
    let name;
    try { name = decodeURIComponent(pathname); } catch { throw new Refused(400, "Bad address"); }
    if (name.includes("\0") || name.includes("\\") || name.split("/").some((part) => part.startsWith("."))) throw new Refused(404, "Not found");
    if (name.endsWith("/")) name += "index.html";
    let full;
    // realpath also stops links that lead out of the website folder.
    try { full = await fs.promises.realpath(path.join(root, name)); } catch { throw new Refused(404, "Not found"); }
    if (!full.startsWith(root + path.sep) || !(await fs.promises.stat(full)).isFile()) throw new Refused(404, "Not found");
    const content = await fs.promises.readFile(full);
    response.writeHead(200, {
      ...SAFE, "Content-Length": content.length,
      "Content-Type": TYPES[path.extname(full).toLowerCase()] ?? "application/octet-stream"
    });
    response.end(request.method === "HEAD" ? undefined : content);
  }

  return http.createServer(async (request, response) => {
    try {
      checkCaller(request);
      const { pathname } = new URL(request.url, "http://localhost");
      await (pathname.startsWith("/api/") ? api : file)(request, response, pathname);
    } catch (error) {
      const known = error instanceof Refused;
      if (!known) console.error("Server problem:", error.message);
      if (response.headersSent) return response.end();
      if (error.status === 413) response.setHeader("Connection", "close");
      json(response, known ? error.status : 500, { error: known ? error.message : "Something went wrong" });
    }
  });
}
