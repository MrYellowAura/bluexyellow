# Worst Advice

A reader has a problem. Both players write the worst possible advice and make each other laugh.

## Rules
- **[LOCKED]** The game shows a problem. Both players write the worst possible advice, and choose the funniest.
- **[DEFAULT]** With two players, choosing would mean voting for yourself. So each gives the other 1, 2 or 3 laughs, in secret until both are finished.
- Both write at the same time, up to 160 characters, in any language. 60 s, 90 s or unlimited. 3, 5 or 10 rounds.
- There is no winner: all laughs are counted together.

| Mode | Steps of one round |
|---|---|
| **Same Problem** | advice for the same reader → laughs |
| **Make It Worse** | each advises a different reader → each writes what happened after the other's advice → laughs |
| **Dear Us** | each writes a small problem (120 characters) → each answers the other's → laughs |

## Decided while building
- **Make It Worse:** the owner's text says that one gives advice, the other writes what happened, and then they change roles. Here both do this at the same time with two readers, and the change of roles is the second step of the same round. So nobody waits while the other writes, and both do both in every round. The laughs are for both texts of the other player together.
- "I have no idea" sends an empty text, so nobody is stuck. Empty texts get no laughs. In Dear Us a reader's problem then takes the place of the empty one.
- When the time is over, the text in the field is printed as it is. The clock starts only when both pages show the step, and giving laughs has no clock.
- The best advice on the cover is the one with the most laughs; with equal laughs the earliest.

## Problems
128 in `problems.js`: ordinary, strange, dramatic, love and home. Never about real danger, illness, violence or abuse. The host's device remembers the numbers of used problems.

## Art style
A badly printed 1970s advice magazine: yellowed paper, big dots, colours that never meet their lines, odd collages, and a very confident cat as the editor.

## Files
`problems.js` · `opinions.js` the editor's last words · `rules.js` pure rules · `view.js` page and cover · `art.js` cat and collages · card: `tools/worst-advice-card.js`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `deal` | `{ ids: [a, b] }` | the host's device |
| `go` | `{ n }` | each page, when it shows the step |
| `$lock`, `$reveal` | label `problem-`, `advice-`, `after-` or `laughs-<step number>` | each player; revealed only when both are locked |
| `next` | `{ round }` | each player |

Texts travel only between the two devices. Nothing written is saved on the server or in `localStorage`. The cover is made on each device.

## Design questions
- **Laugh or surprise:** both letters appear at once, and then the laughs.
- **While waiting:** both always write at the same time.
- **First player:** nobody is first.
- **Endless?** No: 3, 5 or 10 rounds.
- **Phone, disconnect:** with an open keyboard the pictures disappear and the field stays visible. Drafts and locked texts survive a refresh.
