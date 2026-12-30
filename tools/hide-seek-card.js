/** Draws the menu card and the small pictures of all maps of Hide & Seek Mess, with the painter of the game. Run: node tools/hide-seek-card.js */
import fs from "node:fs";
import { openBrowser } from "./browser.js";
import { startStaticSite } from "./static-site.js";
import { MAPS } from "../docs/games/hide-seek/maps.js";

const PORT = 4977, folder = new URL("../docs/games/hide-seek/assets/", import.meta.url);
await startStaticSite(PORT);
const browser = await openBrowser(), page = await browser.page("card", { width: 900, height: 600 });
await page.open(`http://duo.localhost:${PORT}/repo/`);
const save = (name, url) => fs.writeFileSync(new URL(name, folder), Buffer.from(url.split(",")[1], "base64"));
/** A part of a map as a picture. */
const picture = (map, seed, [x, y, w, h], width, height, extra = "") => page.run(`(async () => {
  const [{ makeScene }, { paintScene }] = await Promise.all([import("./games/hide-seek/layout.js"), import("./games/hide-seek/paint.js")]);
  const from = await paintScene(makeScene(${JSON.stringify(map)}, ${seed})), c = Object.assign(document.createElement("canvas"), { width: ${width}, height: ${height} }), ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high"; ctx.drawImage(from, ${x}, ${y}, ${w}, ${h}, 0, 0, ${width}, ${height}); ${extra}
  return c.toDataURL("image/webp", 0.8); })()`);
fs.mkdirSync(new URL("maps/", folder), { recursive: true });
for (const id of Object.keys(MAPS)) save(`maps/${id}.webp`, await picture(id, 5, MAPS[id].stage ? [0, 0, 2400, 1600] : [500, 330, 1400, 933], 240, 160));
// A magnifying glass with two curious eyes.
const glass = `const g = (c, x, y, a, b = a) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fill(); }, l = (c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(66, 70); ctx.lineTo(142, 150); ctx.stroke(); };
  ctx.translate(560, 300); ctx.scale(1.08, 1.08); ctx.lineCap = "round"; l("#4b2f35", 38); l("#ec5a52", 24); g("#4b2f35", 0, 0, 108); g("#ffd152", 0, 0, 98); g("#4b2f35", 0, 0, 80); g("#d9f2fb", 0, 0, 74);
  for (const x of [-27, 27]) { g("#fff", x, -6, 23, 28); g("#33232e", x + 6, 0, 13, 16); g("#fff", x + 2, -6, 5); } g("#ff9fa2", -44, 32, 12, 8); g("#ff9fa2", 44, 32, 12, 8); ctx.strokeStyle = "#33232e"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 28, 12, 0.3, 2.84); ctx.stroke();`;
save("card.webp", await picture("garden", 5, [60, 380, 1680, 1092], 800, 520, glass));
browser.close();
console.log("done");
setTimeout(() => process.exit(), 300);
