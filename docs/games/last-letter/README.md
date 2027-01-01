# Last Letter

Every word starts with the last letter of the word before, and becomes a new carriage of the train.

## Rules
- **[LOCKED]** Each new word starts with the last letter of the word before. 10, 15 or 20 seconds for each word, chosen by the host. English only.
- **[DEFAULT]** Against each other: when the time is over you lose one of 3 hearts, and the other continues with any word. Who has no heart left loses.
- Each word once, one word, 2 to 24 letters, only A to Z. Capital letters do not matter.
- Joker, once in a game: use the second-last letter.
- Themes: animals, food, places, names. The game shows the theme but cannot check it.

## "Is that a word?"
There is no dictionary, and the game says so. The other player can ask within 5 seconds. The clock waits, the writer explains in a few words (80 characters), and the other accepts or refuses. Each player can refuse three words in a game. Nobody loses a heart by this: a refused word leaves the train, and its writer writes another one with new time. The writer can also take the word back; that costs no refusal. Each word can be asked about only once.

## Decided while building
- **Together** means 3 minutes for the whole journey, and the 10, 15 or 20 seconds still count for each word. When they are over, the other continues with any word; the lost time is the only loss. The train also waits during "Is that a word?". The record is kept on each device, for each time and theme.
- **The clock is fair.** It starts when the page of this player has shown the letter (`go`), so the way through the internet takes no time away. A word that fits and stands in the field when the time ends is sent by itself.
- "Is that a word?" is only possible before the own next word is added.

## Art style
An old travel poster: flat colours, signs, a red engine. The land passes faster when the time runs out. At the end the whole train travels past.

## Files
`rules.js` pure rules · `view.js` page · `art.js` engine, wheels, land · `assets/*.svg` land and card, drawn by `tools/last-letter-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `go`, `joker`, `ask` | `{ n }` | the player whose turn it is |
| `word` | `{ n, text }` | the player whose turn it is, in capitals |
| `why`, `back` | `{ text }`, none | the writer of the word |
| `answer` | `{ ok }` | the player who asked |

## Design questions
- **Laugh or surprise:** explaining a word that does not exist.
- **While waiting:** look at the letter and think ahead; the other word may end differently.
- **First player:** the first word is free, which is no advantage later.
- **Endless?** Against each other it ends when one player has lost 3 hearts. Words run out, and the letters become harder. Together it ends after 3 minutes.
- **Phone, disconnect:** with an open keyboard a small train and the field stay visible. Pauses give the time back.
