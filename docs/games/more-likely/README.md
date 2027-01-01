# Who's More Likely

A statement appears, both secretly tap Me or You, both votes appear together, next statement.

## Rules
- **[LOCKED]** Keep it simple: a statement, two secret votes, both revealed together, next. **Nothing else**: no court, defences, writing, voting again, points or losing.
- **[DEFAULT]** 5, 10, 20 or endless statements. No timer. Skip is always allowed: it does not count as a statement, and nobody is told who pressed it.
- Both chose the same person: a tiny crown. Otherwise a short funny line.
- Either player taps Next. Endless shows also have "End the show"; one player is enough. They end by themselves after all 128 statements.
- Results: how often you agreed, and who got the most crowns. A crown is no point: the match is a team game without a winner.

## Statements
128 in `statements.js`, 32 in each group: Everyday, Silly, Romantic, Future. The host's device remembers the numbers of used statements (`api.device`), so they come back only after all were seen. No insults, bodies, money problems, former partners or real illness.

## Art style
A glossy TV quiz show: violet studio, moving lamps, and two little thrones in the colours of the players (`api.colors`), each with its symbol and its own shape.

## Files
`statements.js` · `lines.js` funny lines · `rules.js` pure rules · `view.js` page · `art.js` thrones and crown · card: `tools/more-likely-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `deal` | `{ id }` | the host's device |
| `$lock`, `$reveal` | label `vote-<number>`, the secret is the chosen person: `"host"` or `"guest"` | each player; revealed only when both are locked |
| `skip`, `next` | `{ no }` | either player |
| `stop` | none | either player, only in an endless show |

## Design questions
- **Laugh or surprise:** the moment when both votes appear. The screen then stays, so there is time to laugh and react.
- **While waiting:** one tap is fast. "has voted" makes the other one curious.
- **First player:** nobody is first.
- **Endless?** Only by choice, and at most 128 statements.
- **Phone, disconnect:** the thrones are the buttons and never move. A locked vote survives a refresh.
