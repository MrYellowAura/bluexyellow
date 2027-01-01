# Don't Say It

One player describes a secret word without the forbidden words. The other guesses.

## Rules
- **[LOCKED]** A secret word and 5 forbidden words on every card. Everything happens by text. The guesser's device never receives the word before the card is finished.
- **[LOCKED]** (owner, 0.6.0) One word is one round, and the roles change after every round. Rock Paper Scissors comes first, and its winner chooses the first role. The describer chooses the word from a secret list of 3, 5 or 7. There are 1000 words.
- **[DEFAULT]** 3 words to choose from, always an easy, a medium and a hard one. 1, 2 or 3 minutes for each word, or unlimited; choosing has no clock. 4, 6, 8 or 10 rounds, so both describe equally often. Together with a record, or against each other with the points for the describer.
- **[DEFAULT]** Guessed +1. Both can give up a word, which costs nothing. After "Play again" the loser of the last match chooses the role without Rock Paper Scissors, as in every game. A stopped clue costs 3 seconds; the parrot faints after the fifth.
- Exactly the same word (also in another spelling) counts by itself. For everything else the describer presses "Count it".
- Cheeky! loses the point only when both say so.

## Files
`cards.js` the first 256 cards · `words.js` the other 744 · `parrot.js` checks a clue on the describer's device · `rules.js` pure rules and automatic steps · `view.js` page · `art.js` parrot and puppets · card: `tools/dont-say-it-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `ready` | `{ own }` (how many own words) at the start | each player |
| `role` | `{ describe }` | the winner of Rock Paper Scissors |
| `$lock`, `$reveal` | label `card-<number>` | the describer's device; the lock starts the round, and it is revealed when the round is over |
| `clue`, `guess` | `{ n, text }` | describer, guesser |
| `mark`, `got` | `{ n, i, k }`, `{ n, i }` | describer |
| `giveup` | `{ n }` | both |
| `squawk` | `{ n }`, never the words | describer |
| `cheeky`, `judge` | `{ n }`, `{ n, ok }` | guesser, both |
| `next`, `funny`, `wild`, `here`, `finish` | votes: `{ n, i }` | each player |

The list to choose from is kept in the tab of the describer and is never sent. Own words stay in the tab of their writer (`api.memory`). The device remembers only numbers: used cards and records.
