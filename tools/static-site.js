/**
 * Serves docs/ like GitHub Pages: static files only, inside a subfolder.
 * Start: npm run static, then open http://duo.localhost:4000/repo/
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../docs", import.meta.url));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".json": "application/json" };

export function startStaticSite(port = 4000) {
  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url, "http://x");
    const full = path.join(root, decodeURIComponent(pathname.replace(/^\/repo\//, "/")) + (pathname.endsWith("/") ? "index.html" : ""));
    if (!pathname.startsWith("/repo/") || !full.startsWith(root + path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()) return response.writeHead(404).end("Not found");
    response.writeHead(200, { "Content-Type": TYPES[path.extname(full)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    fs.createReadStream(full).pipe(response);
  });
  return new Promise((done) => server.listen(port, "127.0.0.1", () => done(server)));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) startStaticSite().then(() => console.log("Static version: http://duo.localhost:4000/repo/"));
