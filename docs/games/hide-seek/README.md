# Hide & Seek Mess

Both players see the same very messy picture. Each hides in one object, and then they search for each other.

## Rules
- **[LOCKED]** Both players see the same picture. Each secretly selects one object.
- **[LOCKED]** Rock Paper Scissors decides who starts. Players take turns selecting one object.
- **[LOCKED]** The first to find the other's object wins.
- **[LOCKED]** 25 maps from 1 to 5 stars: 10 messy piles, 10 scenes, 5 scenes in black and white (the owner added the last 15).
- **[DEFAULT]** Clues: hot and cold (default), secret hints, or none. Turn time 20 s, 40 s or unlimited. When the time is over, the turn passes.
- **[DEFAULT]** A second tap confirms, so an accident does not waste a turn. An object that you already searched cannot be chosen again.
- Both players may hide in the same object.

**Heat** is the distance between the middles, as part of the picture's diagonal: burning under 9%, hot under 19%, warm under 32%, cold under 50%, otherwise freezing.
**Secret hints** come after every third wrong look of the same player, in a fixed order (`factsAbout`), so they can be checked at the end. Only true facts are used. Without colours (Ink Chaos, White on White, the Pencil scenes) there are no colour hints.

## Files
`objects/` drawings as text (format: top of `toys.js`) · `shapes.js` reads them · `scenes/` the ten scenes with people, animals, props and places · `maps.js` all maps · `layout.js` places objects from the seed · `paint.js` twelve drawing styles and selecting · `assets/maps/` small pictures for the settings (`tools/hide-seek-card.js`) · `rules.js` pure rules · `logic.js` automatic steps · `view.js` page

- **New object:** one line in a file of `objects/`. **New map:** one entry in `maps.js`, a style and a ground in `paint.js`, and one option in `manifest.js`.
- **New scene:** one file in `scenes/` (copy `garden.js`), one line in `scenes/index.js` and one option in `manifest.js`; then run `node tools/hide-seek-card.js`. The text format of an object has one more part, the places where it may stand.
- `layout.js` measures the real shapes and never covers more than 55% of an object. The rule is at least 40% visible; tests check it.
- Changing objects or the layout changes the picture. Both players need the same website version, which the lobby already checks.

## Messages
| Type | Data | Sent by |
|---|---|---|
| `look` | `{ item, turn }` | the player whose turn it is |
| `answer` | `{ turn, found, heat, fact }` | the other player's device, automatically |

The hiding place is sent only in `$reveal`. Then each device checks the lock and every answer.

## Design questions
- **Laugh, talk, surprise:** silly objects, seeing the friend look right beside you, and the flight to both hiding places.
- **While waiting:** you see where the friend looks and how warm it was, and you can explore the picture and prepare your next choice.
- **Does the first player win too easily?** A small advantage, decided by Rock Paper Scissors. The loser starts after "Play again".
- **Can it be endless?** No. Every object can be searched only once.
- **Art style:** every map has its own: cartoon, cut paper, glowing sea, watercolour, pixels, candle light, neon, knitting, pen, white paper. The scenes are soft and shiny, like clay toys.
- **Phone or disconnect:** pinch, drag and buttons to zoom. The game pauses and continues with the same time left.
