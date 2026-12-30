/**
 * Writes sentences.js from section 7 of NEW_GAMES.md. Run: node tools/finish-my-sentence-data.js
 * Kurdish texts that are already in sentences.js are kept.
 */
import fs from "node:fs";
const MOOD = { "little-habits": "light", "what-i-notice-about-you": "light", "far-away-from-you": "deep", "when-we-meet": "light", "silly-truths": "silly", "our-future-home": "light", "tiny-arguments": "silly", "before-i-knew-you": "deep", "soft-and-honest": "deep", "tea-family-and-home": "light", "if-we-were-a-film": "silly", "strange-questions": "silly", "food-fights": "silly", "dreams-and-plans": "deep", "say-it-like": "silly", "only-us": "deep" };
const out = new URL("../docs/games/finish-my-sentence/sentences.js", import.meta.url);
const old = fs.existsSync(out) ? new Map((await import(out)).SENTENCES.map((s) => [s.id, s.ckb])) : new Map();
const text = fs.readFileSync(new URL("../NEW_GAMES.md", import.meta.url), "utf8").split("# 7. The 256 sentences")[1].split("\n---")[0];
const categories = [], rows = [];
for (const line of text.split("\n")) {
  const head = line.match(/^### (\S+) (.+)$/), row = line.match(/^(\d+)\. (.+?)\s*$/);
  if (head) { const name = head[2].replace(/\.+$/, ""), id = name.toLowerCase().replace(/[^a-z]+/g, "-"); if (!MOOD[id]) throw new Error("No mood for " + id); categories.push({ id, name, sign: head[1], mood: MOOD[id] }); }
  if (row) rows.push({ id: Number(row[1]), category: categories.at(-1).id, mood: categories.at(-1).mood, en: row[2], ckb: old.get(Number(row[1])) ?? null });
}
if (rows.length !== 256 || categories.length !== 16) throw new Error(`Found ${rows.length} sentences in ${categories.length} categories`);
fs.writeFileSync(out, `/**
 * The 256 sentences. The numbers are permanent. Made by tools/finish-my-sentence-data.js.
 * ckb: write a Kurdish text only after the owner has checked it. Put {answer} where the ending belongs, for example in the middle.
 */
export const CATEGORIES = [
${categories.map((c) => "  " + JSON.stringify(c)).join(",\n")}
];
export const SENTENCES = [
${rows.map((r) => "  " + JSON.stringify(r)).join(",\n")}
];
`);
