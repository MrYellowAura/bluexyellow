/** Writes the Kurdish words of Same Brain into KURDISH_REVIEW.md. Run: node tools/kurdish-review.js */
import fs from "node:fs";
import { WORDS, MOODS } from "../docs/games/same-brain/words.js";
const table = (list) => ["| Word | Correct? |", "|---|---|", ...list.map((w) => `| ${w} | |`)].join("\n");
fs.writeFileSync(new URL("../KURDISH_REVIEW.md", import.meta.url), `# Kurdish to check

An agent wrote these words. **Nobody has checked them yet, so do not trust them.** The owner writes "yes" or a better word. Then change \`docs/games/same-brain/words.js\`.

## Same Brain: start and hint words
${Object.entries(MOODS).map(([id, name]) => `\n### ${name}\n\n${table(WORDS[id].ckb)}\n`).join("")}
### Button in the settings

${table(["کوردی"])}

## Word endings
Used by \`docs/js/shared/text.js\` only to ask "Is this the same word?". Is one missing or wrong?

ەکە, ەکان, ەکەی, ەکانی, یەکە, یەکان, کە, کان, ێک, یەک, ان, یان, مان, تان, م, ت, ی, ە, یە, دا, ەوە, یش, ش, انە

## Test words
The pairs in \`tests/text.test.js\` are also written by an agent. They are never shown to players.
`);
