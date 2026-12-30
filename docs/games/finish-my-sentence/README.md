# Finish My Sentence

The notebook gives the beginning of a sentence. The players write the endings.

## Rules
- **[LOCKED]** The 256 sentences of the owner, with permanent numbers. A test compares them with `NEW_GAMES.md`.
- **[DEFAULT]** Side by Side, Read My Mind (0 to 3 hearts, shared), Runaway Story (8 to 12 parts of up to 120 characters). Endings up to 200 characters.
- **[DEFAULT]** 5, 10, 20 or endless. Skip uses up a page, "Another sentence" does not. One player is enough, and the game never says who did it.
- When the time is over, the text that is there is used. Without a text the page stays open.
- Nothing repeats until all chosen sentences were used. The device remembers numbers only (`api.device`).
- Own sentences: up to 10 each, only in this lobby.

## Languages
`sentences.js` is made by `tools/finish-my-sentence-data.js`. `ckb` is `null` until the owner has checked a translation. `{answer}` marks where the ending belongs. When the first Kurdish texts exist, add a language setting and give it to `sentenceOf`.

## Files
`sentences.js` data · `rules.js` pure rules and automatic steps · `view.js` page · `art.js` things between the pages · card: `tools/finish-my-sentence-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `category`, `own`, `unown`, `ready` | `{ id, on }`, `{ text }`, `{ text }`, none | each player, before the first page |
| `card` | `{ id }` | host |
| `$lock`, `$reveal` | label `page-<number>` | each player; revealed when both are locked |
| `swap`, `skip` | `{ page }` | either player |
| `add`, `theend` | `{ text, turn }`, `{ yes }` | Runaway Story |
| `hearts`, `fav`, `talk` | `{ n }`, `{ yes }`, `{ text }` or `{ more }` | each player |
| `next`, `close`, `here`, `finish` | `close`: `{ yes }` | each player |
