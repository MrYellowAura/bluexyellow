# Popcorn

Add 1, 2 or 3 pieces to one bowl. Whoever makes it overflow loses the round.

## Rules
- **[LOCKED]** Turns of 1, 2 or 3 pieces. Whoever makes the bowl overflow loses the round.
- **[DEFAULT]** 1, 2 or 3 pieces give 1, 2 or 4 points. The loser of a round loses the points of this round, the other keeps theirs. The first to 30 points wins. The loser starts the next round; Rock Paper Scissors decides the very first turn.
- "You have some!", once in a game: the other player adds exactly 2 on the next turn. If the bowl overflows before that turn, it had no effect and is given back.
- Time for each turn: 15 s, 30 s or unlimited. When it is over, one piece falls in by itself (two after "You have some!").
- The bowl, its movement and its sound show only the number of pieces.

## Decided while building
- **Points are safe only when the round ends.** Reaching 30 in the middle of a round does not win, because these points can still be lost. In the simulation this also makes "always 3" weaker, as the owner wanted.
- **No hidden moment exists.** The owner asked for a hidden moment from both secret numbers, if that can be done safely. It cannot: to know whether a piece overflows, a device would have to read the moment. So the risk is decided piece by piece, as the owner allowed. `risk.js` computes for every piece the average over all 13 moments (after 4 to 16 pieces) with 10%, 14%, 18% … after it. So the bowl overflows after the same number of pieces, equally often, as with a real hidden moment.
- **Randomness:** for every turn both devices lock a secret number. They are revealed only after the amount is confirmed, and both together decide each piece.

Risk of each piece in %: 0 0 0 0 1 2 3 4 5 7 8 9 11 12 14 17 21 24 26 30 33 36 39 43 46 50 53 57 60 64 68 71 75 79 83 87 90 100

## Simulation
`node tools/popcorn-simulation.js` (20,000 games for each pair, wins in % of the row against the column). Number of pieces in the bowl decides what a player does.

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | average | rounds | turns |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1. always 1 | 49 | 49 | 35 | 43 | 30 | 16 | 16 | 12 | 13 | 14 | 15 | **27** | 6.7 | 68 |
| 2. always 2 | 50 | 50 | 36 | 44 | 24 | 17 | 14 | 13 | 13 | 15 | 15 | **26** | 6.1 | 48 |
| 3. always 3 | 65 | 64 | 50 | 57 | 31 | 31 | 26 | 24 | 24 | 26 | 28 | **39** | 6.0 | 38 |
| 4. random | 57 | 57 | 43 | 50 | 30 | 24 | 19 | 17 | 18 | 22 | 21 | **32** | 5.9 | 46 |
| 5. 3 until 4 pieces, then 1 | 70 | 76 | 69 | 70 | 49 | 50 | 39 | 39 | 42 | 48 | 46 | **54** | 6.0 | 55 |
| 6. 3 until 6 pieces, then 1 | 84 | 83 | 69 | 76 | 50 | 50 | 39 | 39 | 42 | 47 | 46 | **57** | 5.9 | 53 |
| 7. 3 until 8 pieces, then 1 | 84 | 86 | 74 | 81 | 61 | 61 | 50 | 48 | 48 | 56 | 54 | **64** | 5.7 | 47 |
| 8. 3 until 10 pieces, then 1 | 88 | 87 | 76 | 83 | 61 | 61 | 52 | 51 | 50 | 56 | 59 | **66** | 5.6 | 44 |
| 9. 3 until 12 pieces, then 1 | 87 | 87 | 76 | 82 | 58 | 58 | 53 | 50 | 50 | 56 | 56 | **65** | 5.6 | 41 |
| 10. 3 until 15 pieces, then 1 | 86 | 85 | 74 | 77 | 52 | 52 | 44 | 44 | 43 | 50 | 54 | **60** | 5.7 | 38 |
| 11. 3 until 6, 2 until 10, then 1 | 85 | 84 | 71 | 79 | 54 | 54 | 47 | 42 | 44 | 47 | 50 | **60** | 5.9 | 49 |

Always 1 and always 3 lose clearly against everybody who starts bold and slows down after about 8 to 12 pieces. None of the owner's numbers were changed. A usual game has 5 to 6 rounds and about 45 turns.

## Art style
An old cinema at night: velvet curtains, tickets, a glass bowl with a golden edge under one lamp.

## Files
`risk.js` chances · `rules.js` pure rules and automatic steps · `view.js` page · `art.js` bowl and pieces · card: `tools/popcorn-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `$lock`, `$reveal` | label `drop-<turn>`, a random number | each device; revealed only after `add` |
| `go` | `{ n }` | the next player's page, when all pieces lie still: now the clock starts |
| `add` | `{ n, k: 1, 2 or 3 }` | the player whose turn it is |
| `some` | `{ n }` | the player whose turn it is |
| `next` | `{ round }` | each player |

## Design questions
- **Laugh or surprise:** the same short silence after every turn, and then perhaps an avalanche.
- **While waiting:** turns take seconds, and the other player can tease with the quick reactions.
- **First player:** the first 4 pieces are always safe, and the loser begins, so starting is no clear advantage.
- **Endless?** No. A bowl never holds more than 37 pieces, and every round makes points safe (only a round where the other had 0 does not).
- **Phone, disconnect:** the buttons never move. Pauses give the time back, a refresh shows the bowl as it was.
