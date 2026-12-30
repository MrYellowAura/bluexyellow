# Poisoned Cupcake

Each player poisons one cupcake. Whoever eats the other's poison loses the round.

## Rules
- **[LOCKED]** The number of cupcakes is always odd (9, 13, 21), so starting is no disadvantage.
- **[DEFAULT]** The starter changes every round. Eating your own poison also loses, after a warning. The same cupcake chosen twice: it stays last, and the round is a draw.
- **[DEFAULT]** One whisper and one look each turn. Tricks (off by default), once per match: Sniff, Swap, Dare.
- When the time is over, the eater's device chooses, but never its own poison.

## Files
`rules.js` pure rules and automatic steps · `view.js` page · `art.js` cupcakes and shop · card: `tools/poisoned-cupcake-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `$lock`, `$reveal` | label `poison-<round>` | each player; revealed only after the round |
| `consider`, `bite` | `{ i, turn }` | the eater |
| `taste` | `{ i, mine }` | both devices, about their own poison; checked after the reveal |
| `whisper`, `face` | `{ kind, k / text / i, turn }`, `{ k, turn }` | the other player |
| `sniff`, `sniffed`, `swap`, `dare` | `{ group }`, `{ yes }`, `{ a, b }`, `{ group }` | see `canTrick` |
| `next`, `best`, `here`, `finish` | `best`: `{ n }` | each player |
