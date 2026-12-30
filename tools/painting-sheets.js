/** Draws picture sheets of all paintings and all steps with the outlines of both tasks. Run: node tools/painting-sheets.js */
import { PAINTINGS as ALL, exampleSrc, areaSvg } from "../docs/games/paint-together/paintings/index.js";
import { openBrowser, sleep } from "./browser.js";

/** Add "duo" to draw only the paintings for two. */
const PAINTINGS = process.argv[2] === "duo" ? ALL.filter((p) => p.duo) : ALL;
const src = (svg) => "data:image/svg+xml," + encodeURIComponent(svg);
/** The outlines of a task in one colour. */
const outline = (shapes, color) => src(areaSvg(shapes).replace(/<style>.*?<\/style>/, `<style>*{fill:none;stroke:${color};stroke-width:7;opacity:1}.x,.x *{display:none}</style>`));
const browser = await openBrowser();
const files = [];
for (let i = 0; i < PAINTINGS.length; i += 4) {
  const part = PAINTINGS.slice(i, i + 4), page = await browser.page("sheet" + i, { width: 1960, height: part.length * 270 + 10 });
  const cell = (images) => `<div>${images.map((s) => `<img src="${s}">`).join("")}</div>`;
  const rows = part.map((p) => cell([exampleSrc(p)]) + p.steps.map(([a, b], s) => cell([exampleSrc(p, s + 1), outline(a[1], "#ff2a00"), outline(b[1], "#00a0ff")])).join("") + "<i></i>".repeat(6 - p.steps.length)).join("");
  await page.run(`(() => { document.body.innerHTML = ${JSON.stringify(rows)}; Object.assign(document.body.style, { margin: "5px", background: "#777", display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "6px" });
    for (const d of document.querySelectorAll("div")) d.style.position = "relative"; for (const m of document.images) { m.style.width = "100%"; m.style.display = "block"; if (m.previousSibling) { m.style.position = "absolute"; m.style.top = "0"; } } })()`);
  await sleep(1200);
  files.push(new URL(`../screenshots/paintings-${process.argv[2] ?? "all"}-${i / 4 + 1}.png`, import.meta.url).pathname);
  await page.picture(files.at(-1));
}
browser.close();
console.log(files.join("\n"));
setTimeout(() => process.exit(), 400);
