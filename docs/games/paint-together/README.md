# Paint Together

One painting, two painters, live and step by step.

## Rules
- **[LOCKED]** Both work live on one drawing. The painting is decided at the start; the host can choose the difficulty.
- **[LOCKED]** The game highlights each player's task. It is only a guide: anybody may draw anywhere, with any tool and colour.
- **[LOCKED]** Work goes step by step, with 3 to 6 steps. When both press Continue, the next step starts.
- **[LOCKED]** At the end they look at the result together. There is no score; it counts as a team game.
- **[DEFAULT]** The host picks a painting or presses Surprise us. The guest can show which one they like.
- **[DEFAULT]** Going back one step also needs both players. It never removes anything from the picture.
- **[DEFAULT]** Undo removes only your own last mark. The eraser erases everything, because it is one shared picture.
- **[DEFAULT]** A new title needs both to agree again.

## Paintings
The goal is **128**: 40 easy, 48 medium, 40 hard, in 16 styles with 8 each. Now there are **18**: 8 for approval, each in another style, and 10 for two.

| Painting | Style | Level | Steps |
|---|---|---|---|
| Snail Post | Cute cartoon | easy | 3 |
| The Dog Holds the Kite | Minimal lines | easy | 3 |
| Fox of Triangles | Geometric shapes | easy | 4 |
| Lake Before Breakfast | Watercolour nature | medium | 4 |
| Noodles at Midnight | Night and neon | medium | 5 |
| Deer in the Paper Woods | Paper cut | medium | 4 |
| The Lighthouse That Flew Away | Fantasy | hard | 6 |
| Lemons Wait for Rain | Still life | hard | 5 |
| For two: Kitten Hugs Panda; Cocoa Loves Cookie | Cute cartoon | easy | 3 |
| For two: One Umbrella, Two Hearts | Watercolour | easy | 4 |
| For two: Otters Holding Hands | Children's book | easy | 4 |
| For two: The Dolphin and the Sunflower | Fantasy | medium | 4 |
| For two: Two Swans, One Heart | Watercolour | medium | 4 |
| For two: A Letter Between Two Balloons | Children's book | medium | 5 |
| For two: Butterfly of Two Worlds | Fantasy | hard | 5 |
| For two: The Tree of Two Seasons | Paper cut | hard | 5 |
| For two: Sun and Moon Share a Blanket | Night and day | hard | 5 |

A painting is only data: `paintings/easy.js` explains the format. The guide is made from the same shapes as the example, so the two always fit. **For two** (`duo.js`, `duo: true`): each player keeps one part until the end; before the first line, anybody may swap the parts. `node tools/painting-sheets.js` draws picture sheets of all examples and steps into `screenshots/`.

## Files
`paintings/` examples and guides · `rules.js` pure rules · `logic.js` messages and cursor · `glow.js` the glowing areas · `view.js` choosing, studio and result · drawing tools: `docs/js/shared/drawing/`

## Messages
| Type | Data | Sent by |
|---|---|---|
| `like`, `pick` | `{ id }` | guest, host |
| `flip` | `{ flip }`, before the first line of a painting for two | each player |
| `draw` | see `js/shared/drawing/marks.js` | each player |
| `cursor` | `{ x, y }`, at most 10 per second | each player; not part of the state |
| `want` | `{ step, want: "next" \| "back" \| "" }` | each player |
| `title`, `agree` | `{ title }` | each player |

## Design questions
- **Laugh, talk, surprise:** two painters who disagree about where the lemon goes, and the picture beside the example.
- **While waiting:** nobody waits; both paint all the time.
- **Winner:** none. **Endless?** Both decide when a step is over; the host can stop.
- **Art style:** a sunny pastel studio; the painting is the star.
- **Phone or disconnect:** one finger draws, two fingers zoom. A pause finishes open lines and loses nothing.
