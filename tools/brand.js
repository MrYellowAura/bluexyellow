/** Writes the brand files into docs/brand/, and the PNG icons with Chrome. Run: node tools/brand.js */
import fs from "node:fs";
import { PALETTE, mark, oneColor, svg, SYMBOL, wordmark, VIEW } from "../docs/js/brand/art.js";
import { openBrowser } from "./browser.js";

const folder = new URL("../docs/brand/", import.meta.url);
const write = (name, text) => { fs.writeFileSync(new URL(name, folder), text + "\n"); return text; };
const label = ' role="img" aria-label="Sunflowers and Dolphins"';
/** The mark on the left and the name on the right. */
function full(art, one = false) {
  const w = wordmark(one ? { first: "currentColor", last: "currentColor", heart: "currentColor" } : {});
  const width = 200 + w.width + 14;
  return svg(`<g transform="translate(10 6) scale(1.76)">${art}</g><g transform="translate(200 14)">${w.art}</g>`, `0 0 ${Math.ceil(width)} 200`, label);
}
fs.mkdirSync(folder, { recursive: true });
write("logo.svg", full(mark()));
write("logo-one-color.svg", full(oneColor("logo-cut"), true));
write("mark.svg", svg(mark(), VIEW, label));
write("mark-one-color.svg", svg(oneColor("mark-cut"), VIEW, label));
write("dolphin.svg", SYMBOL.blue);
write("sunflower.svg", SYMBOL.yellow);
write("icon-small.svg", svg(mark({ small: true }), VIEW, label));
// The browser icon has its own light ground, so it is clear on dark tabs too.
const tile = (r) => `<rect width="128" height="128" rx="${r}" fill="${PALETTE.cream}"/><g transform="translate(11 13) scale(1.06)">${mark({ small: true })}</g>`;
const icon = write("icon.svg", svg(tile(30), "0 0 128 128"));
const app = svg(`<rect width="128" height="128" fill="${PALETTE.cream}"/><g transform="translate(18 20) scale(.92)">${mark()}</g>`, "0 0 128 128");

const browser = await openBrowser();
const page = await browser.page("icons");
for (const [size, art] of [[32, icon], [180, app]]) {
  const data = await page.run(`(async () => { const i = new Image(${size}, ${size}); i.src = "data:image/svg+xml," + encodeURIComponent(${JSON.stringify(art)}); await i.decode();
    const c = document.createElement("canvas"); c.width = c.height = ${size}; c.getContext("2d").drawImage(i, 0, 0, ${size}, ${size}); return c.toDataURL("image/png").split(",")[1]; })()`);
  fs.writeFileSync(new URL(`icon-${size}.png`, folder), Buffer.from(data, "base64"));
}
browser.close();
setTimeout(() => process.exit(), 400);
