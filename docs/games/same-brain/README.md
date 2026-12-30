# Same Brain

Two secret words become one clue, until both players write the same word.

## Rules
- **[LOCKED]** Both write one word secretly and see both together. Different words are the next clue. It continues until they match; used words are refused.
- **[DEFAULT]** One to three words, 30 characters. Time 30 s, 60 s or unlimited: extended once, then an empty round. After ten rounds: a hint word (either player) or a fresh start (both).
- Nearly the same words and other languages count only if both agree.

## Files
`words.js` start words · `rules.js` pure rules and automatic steps · `view.js` page · `art.js` jellyfish · card: `tools/same-brain-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `$lock`, `$reveal` | label `word-<number>` | each player; the word is sent only when both are locked |
| `deal`, `hint` | `{ word }` | host / either |
| `same`, `fresh` | `{ yes }` | each player |
| `almost`, `feel` | `{ text }`, `{ k: 1 or -1 }` | each player |
| `next`, `here`, `finish` | none | each player |
