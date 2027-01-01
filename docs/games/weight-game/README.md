# Weight Game

Find something in a clay dollhouse that weighs as much as the target. The closest thing wins the round.

## Rules
- **[LOCKED]** One target, one house, a secret choice each. Both choices are locked before any real weight exists. The closest wins.
- **[LOCKED]** 3 rooms with 64 things each: 16 very light (to 100 g), 20 light (to 1 kg), 18 medium (to 10 kg), 10 heavy (to 100 kg). No thing twice.
- **[LOCKED]** Weights change a little every match, in a realistic way. Fill levels are chosen at the start and always visible in name and picture.
- Settings: 3, 5 or 10 rounds; 45 s, 90 s or unlimited; the whole house or one room; One Object or Combo (1 to 3 things, their total counts).
- The same choice or an equal distance: 1 point for both. Within 2%: "Perfect eye!", 1 more point. Used things cannot be used again. Time over: what was **chosen** is locked; only touching a thing is not choosing.

**[DEFAULT]**, decided while building:
- Each player within 2% gets the extra point, also the one who is not closer.
- If only one player chose something, that player is the closest.
- There is no "funniest miss" when every guess was less than 30% away.

## How a weight is made
1. Each device locks `{ pick, number }`: the choice and a secret random number of 128 bits (`api.secret`, label `choice-<round>`).
2. When both are locked, both are revealed. The rules refuse an earlier reveal.
3. The seed is the SHA-256 of the round and **both** numbers. One number alone says nothing, and neither can be changed after the lock.
4. `realWeight` takes the middle of four random numbers between min and max, so extremes are rare. It uses only `+ - * /`, because browsers round `Math.log` and `Math.sin` differently. The result is rounded first and then compared, so what the players see is what counts.

## Targets
Every four rounds have all four weight groups in a new order. If a group has too few things left, another one is used. At least 4 unused things are within 25% (typical weight at the visible level), and a target is never an exact typical weight. In Combo about half of the targets have no single thing within 3%, but two or three together fit.

**Exception:** Combo in one room can use 54 of 64 things before the last round. If then no place with 4 single things is left, at least 4 different *combinations* are within 25%.

## Art style
A cosy dollhouse cut open from the front, soft clay, a big old brass scale. Nothing is flat or outlined: every form has round edges, light from the top left and a soft dark side.

## Files
`data.js` all things and weights · `pictures.js` the drawings as text · `art.js` draws them · `rooms.js` where everything stands · `weights.js` weights and targets · `rules.js` rules and automatic steps · `scale.js` brass scale · `view.js` page · card: `tools/weight-game-card.js` · look at all pictures: `node tools/weight-game-sheets.js`

**Add or change a thing:** a row in `data.js`, a line in `pictures.js` and a place in `rooms.js`. The tests check the groups, ranges, places and fill levels.

## Messages
| Type | Data | Sent by |
|---|---|---|
| `$lock`, `$reveal` | label `choice-<round>`; secret `{ pick: id[], number }` | each player; revealed only when both are locked |
| `next` | `{ round }` | each player, after the scale |
| `here`, `finish`, `doing`, `react` | see `text-game.js` | each player |

The room, the touched thing and the choice never leave the device before the reveal.

## Design questions
- **Laugh or surprise:** seeing what the other thought weighs 12 kg, and the slow needle.
- **Waiting:** who is ready can keep exploring the house and send reactions.
- **Going first:** nobody does; both play at the same time.
- **Endless:** no, 3 to 10 rounds.
- **Different:** the only game with a place to walk through, and the only one in clay.
- **Phone:** the room is larger than the window and moves with one finger, so everything has at least 44 px. Drawers open as a large tray.
- **Disconnect:** the time stops, and the choice survives a refresh.
