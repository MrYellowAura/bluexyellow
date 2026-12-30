# Two Lies, One Us

Both write two lies and one truth. Then both look for the true one.

## Rules
- **[LOCKED]** Three things, two lies and one truth. The other must find the true one.
- **[DEFAULT]** 3, 5 or 7 rounds, 5 to 140 characters, about yourself, your partner or you two. One question each, and the answer may be a lie or left open. Bet 1 to 3 hearts. Story time has no timer.
- The writer's device mixes the order before locking.

## Files
`topics.js` 80 topics · `rules.js` pure rules and automatic steps · `view.js` page · `art.js` desk · card: `tools/two-lies-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `$lock`, `$reveal` | labels `papers-<round>` and `guess-<round>` | each player; the truth and the guesses are revealed when both have guessed |
| `texts` | `{ texts }` | each player, when both papers are locked |
| `ask`, `answer` | `{ i, text }` or `{ skip }`, `{ text }` or `{ open }` | each player |
| `talk`, `next`, `surprising` | `{ about, text }`, none, `{ round }` | each player |
| `here`, `finish` | none | each player |
