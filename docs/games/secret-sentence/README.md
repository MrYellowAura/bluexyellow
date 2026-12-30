# Secret Sentence

Each player hides a word or a sentence. The other uncovers it, letter by letter.

## Rules
- **[LOCKED]** Each player secretly writes a word or sentence. An empty tile stands for each letter; spaces stay.
- **[LOCKED]** On each turn a player chooses one of 26 letters, and every place where it appears is shown. A used letter is disabled, right or wrong.
- **[LOCKED]** The first to find the other's text wins.
- **[LOCKED]** The host chooses One Word, or Sentence with at most 9, 18, 27 or 36 letters. Spaces, numbers and signs do not count.
- **[DEFAULT]** Instead of a letter, a player may solve the complete text. A wrong answer ends the turn. Finding every letter also wins.
- **[DEFAULT]** One Word: 3 to 20 letters. Sentence: at least 2 words and 5 letters. Numbers and signs are shown from the start. Capital letters, spaces and signs do not matter in a solution.
- **[DEFAULT]** Both see both lengths before starting. If one text is more than twice as long, the game suggests a change, but does not force it.
- Accents are removed (é becomes e). Other alphabets cannot be used yet; `alphabet.js` is ready for more.

## Files
`alphabet.js` letters and cleaning · `rules.js` pure rules · `logic.js` automatic answers · `view.js` page · `assets/card.svg` card (`tools/secret-sentence-card.js`)

## Messages
| Type | Data | Sent by |
|---|---|---|
| `text` | `{ shape }`, for example `_ ____ ___` | each player, when the text is written |
| `change`, `ready` | none | each player, before the start |
| `letter` | `{ letter, turn }` | the player whose turn it is |
| `solve` | `{ text, turn }` | the player whose turn it is |
| `answer` | `{ turn, places }` or `{ turn, correct }` | the other player's device, automatically |

The text stays in the owner's tab. It is locked when both are ready and sent in `$reveal` at the end. Then each device checks the lock, the shape and every answer.

## Design questions
- **Laugh, talk, surprise:** the texts themselves. They are shown on the results screen.
- **While waiting:** you see your own text turn over, letter by letter.
- **Does the first player win too easily?** A small advantage, decided by Rock Paper Scissors.
- **Can it be endless?** No. After 26 letters each, everything is open. A player who does nothing can be stopped by the host.
- **Art style:** a box of chocolates on a picnic cloth. Closed letters are dark chocolate with a heart, open ones are white.
- **Phone or disconnect:** seven keys in a row, tiles become smaller for long sentences. An unfinished text survives a refresh after "Hide it".
