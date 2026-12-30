# Number Hunt

Two little creatures dig for hidden numbers in a pastel garden.

## Rules
- **[LOCKED]** Each player secretly chooses a number for the other to find.
- **[LOCKED]** The range is 1 to 100, 1,000, 1,000,000, or another limit chosen by the host.
- **[LOCKED]** Players take turns. After a wrong guess the game says higher or lower.
- **[LOCKED]** The first to find the other's number wins.
- **[DEFAULT]** Custom limits: 10 to 1,000,000,000. Turn time: 15 s, 30 s or unlimited. When the time is over, the turn passes.
- **[DEFAULT]** The number line can be turned off. Excited creatures (within 5% of the range) are off by default, because they are an extra clue.

## Files
`rules.js` pure rules · `logic.js` automatic answers and reveals · `view.js` page · `art.js` drawings · `assets/card.svg` card

## Messages
| Type | Data | Sent by |
|---|---|---|
| `guess` | `{ value, turn }` | the player whose turn it is |
| `answer` | `{ turn, answer, close }` | the other player's device, automatically |

The number itself is sent only in `$reveal`, after somebody has won. Then each device checks the lock, the range and every answer.

## Design questions
- **Laugh, talk, surprise:** choosing a "mean" number, and seeing how close the friend is.
- **While waiting:** you see each guess about your own number, and your creature answers.
- **Does the first player win too easily?** They have a small advantage. Rock Paper Scissors decides who gets it, and after "Play again" the loser starts.
- **Can it be endless?** No, unless both players stop guessing. The host can always stop the game.
- **Art style:** soft pastel shapes, round creatures, no outlines.
- **Phone or disconnect:** own keypad, so the phone keyboard never covers the garden. The game pauses and continues from the same turn, with the same time left.
