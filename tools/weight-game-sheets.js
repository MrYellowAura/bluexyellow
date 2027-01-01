/** Draws every object of the Weight Game with its name, and each fill level. Run: node tools/weight-game-sheets.js   Then look at screenshots/weight-*.png */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openBrowser, sleep } from "./browser.js";
import { THINGS, ROOMS, LEVELS } from "../docs/games/weight-game/data.js";
import { picture, CLAY } from "../docs/games/weight-game/art.js";

const browser = await openBrowser();
const page = await browser.page("sheet", { width: 1600, height: 1180 });
const cell = (t, level, name = t.name) => `<figure>${picture(t.id, level)}<figcaption>${name}</figcaption></figure>`;
const sheets = Object.fromEntries(ROOMS.map((room) => [room, THINGS.filter((t) => t.room === room).map((t) => cell(t, 2)).join("")]));
sheets.levels = THINGS.filter((t) => t.levels).map((t) => LEVELS.map((name, k) => cell(t, k, `${t.name}, ${name}`)).join("")).join("");
for (const [name, body] of Object.entries(sheets)) {
  const html = `<style>body{margin:8px;background:#f6e6d4;font:600 13px system-ui;display:grid;grid-template-columns:repeat(${name === "levels" ? 12 : 11},1fr);gap:4px}figure{margin:0;text-align:center}figure svg{width:130px;height:165px;display:block;margin:auto}${name === "levels" ? "figure svg{height:135px;width:110px}" : ""}</style><svg width="0" height="0" style="position:absolute">${CLAY}</svg>${body}`;
  await page.run(`document.documentElement.innerHTML = ${JSON.stringify(html)}`);
  await sleep(200);
  console.log(await page.picture(path.join(fileURLToPath(new URL("../screenshots/", import.meta.url)), `weight-${name}.png`)));
}
browser.close();
