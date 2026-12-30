# Don't Say It

One player describes a secret word without the forbidden words. The other guesses.

## Rules
- **[LOCKED]** A secret word and 5 forbidden words on every card. Everything happens by text. The guesser's device never receives the word before the card is finished.
- **[DEFAULT]** 2 or 3 minutes, or unlimited with 5 cards per turn. 2, 4 or 6 turns. Together with a record, or against each other with the points for the describer.
- **[DEFAULT]** Guessed +1. Two skips per turn are free, then −1. A stopped clue costs 3 seconds; the parrot faints after the fifth.
- Exactly the same word (also in another spelling) counts by itself. For everything else the describer presses "Count it".
- Cheeky! loses the point only when both say so.

## Files
`cards.js` 256 cards · `parrot.js` checks a clue on the describer's device · `rules.js` pure rules and automatic steps · `view.js` page · `art.js` parrot and puppets · card: `tools/dont-say-it-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `ready` | `{ own }` (how many own cards) at the start, later none | each player |
| `$lock`, `$reveal` | label `card-<number>` | the describer's device; revealed when the card is finished |
| `clue`, `guess` | `{ n, text }` | describer, guesser |
| `mark`, `got`, `skip` | `{ n, i, k }`, `{ n, i }`, `{ n }` | describer |
| `squawk` | `{ n }`, never the words | describer |
| `cheeky`, `judge` | `{ n }`, `{ n, ok }` | guesser, both |
| `next`, `funny`, `wild`, `here`, `finish` | votes: `{ n, i }` | each player |

Own cards stay in the tab of their writer (`api.memory`). The device remembers only numbers: used cards and records.
