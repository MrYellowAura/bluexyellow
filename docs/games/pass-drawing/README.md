# Pass the Drawing

Two pages, two themes, two artists. After every round the pages are swapped.

## Rules
- **[LOCKED]** Each player gets a different theme from 100. Both draw at the same time on their own page.
- **[LOCKED]** When the time ends, they swap and continue each other's drawing. The timer starts again.
- **[LOCKED]** Time: 1 minute or unlimited. Rounds: 3, 4 or 5.
- **[LOCKED]** At the end both see and examine the two finished drawings. There is no winner; it counts as a team game.
- **[DEFAULT]** Also 30 seconds, 2 and 3 minutes. The swap happens early when both press Done.
- **[DEFAULT]** One round is one drawing period, so 3 rounds mean two swaps. Mystery hides the theme after a swap until the end.
- **[DEFAULT]** The eraser removes only your own marks, but you may draw over everything. Undo removes your own last mark of this round.
- **[DEFAULT]** The two themes come from different groups, and no theme repeats in a lobby until 80% were used.

## Files
`themes.js` 100 themes · `rules.js` pure rules · `logic.js` start and themes · `view.js` desk and gallery · `stamps.js` stamps · drawing tools: `docs/js/shared/drawing/`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `themes` | `[number, number]` | host, once |
| `here` | none | each player, when the page is loaded |
| `draw` | see `js/shared/drawing/marks.js`, plus `round` | the player who draws |
| `done` | `{ round, value }` | each player |
| `stamp`, `unstamp` | `{ page, kind, x, y }`, `{ page }` | each player, at the end |
| `finish` | none | each player |

A mark's layer is its round. That is how the eraser, "Who drew what" and the round slider know the artist.

## Design questions
- **Laugh, talk, surprise:** getting your page back and seeing what happened to it.
- **While waiting:** nobody waits, except after pressing Done early.
- **Winner:** none. **Endless?** With unlimited time only if somebody never presses Done; the host can stop.
- **Art style:** pink desk, paper, tape, crayons and stamps.
- **Phone or disconnect:** one finger draws, two fingers zoom. A pause finishes open lines and gives the time back.
