# Brand: Sunflowers and Dolphins

For everyone who changes the website. The name, the main colours and the two roles are **[LOCKED]**: ask the owner first.

## 1. The idea [LOCKED]

The website is made for **a couple**.

| | Blue | Yellow |
|---|---|---|
| Who | the girl | the boy |
| Symbol | dolphin | sunflower |

- **Name:** Sunflowers and Dolphins. Never shorten or translate it, and never use "&".
- **Tagline:** "Two hearts, one playground."
- The host chooses a colour, and the guest gets the other one. Both can never have the same.
- A swap needs a yes from the other player, and is not possible during a game.
- Stats belong to the username, never to the colour.
- Name and tagline are in `docs/js/config.js`. The roles are in `docs/js/lobby/colors.js`.

## 2. Logo

A dolphin jumps in a curve around a sunflower. The files are in `docs/brand/`:

| File | Use |
|---|---|
| `logo.svg` | Full logo: mark and name. Welcome screen, README |
| `mark.svg` | Mark without the name, from 40 px |
| `icon-small.svg` | Simpler mark, for 16 to 40 px |
| `icon.svg`, `icon-32.png`, `icon-180.png` | Browser icon and phone home screen |
| `logo-one-color.svg`, `mark-one-color.svg` | One colour (`currentColor`), for print or stamps |
| `dolphin.svg`, `sunflower.svg` | The signs of the two players |

- **Space:** leave free space around the logo of at least the width of the sunflower's centre.
- **Smallest size:** full logo 160 px wide, mark 32 px, small icon 16 px.
- Everything is drawn in `docs/js/brand/art.js`. After a change there, run `node tools/brand.js`. Never edit the files in `docs/brand/` by hand.

## 3. Colours

| Name | Colour | Use |
|---|---|---|
| Blue **[LOCKED]** | `#4A9FE0` | Her ring, border and main button |
| Light blue **[LOCKED]** | `#DCEFFC` | Her card, name and chat bubble; the waves |
| Deep blue **[LOCKED]** | `#1F3F66` | Text on the website and on light blue |
| Yellow **[LOCKED]** | `#FFC93C` | His ring, border and main button |
| Light yellow **[LOCKED]** | `#FFF5D6` | His card, name and chat bubble |
| Warm brown **[LOCKED]** | `#6B4A1E` | Text on light yellow |
| Cream **[LOCKED]** | `#FFFCF3` | Background |
| Rose | `#D9607C`, `#EE7F98` | Small: the word "and", hearts, unread messages |

- **Text on blue or yellow is always dark, never white.** On a blue button it is `#10243D`, on a yellow button `#5C3E17`. They are a little darker than the brand's text colours, so they are easy to read.
- **Always show the symbol with the colour.** Use `badge()` or `who()` from `docs/js/app/player-badge.js`.
- The main button has the player's own colour. Before a colour is chosen, it is deep blue.
- Dark mode is the same sea at night: background `#10233B`, light text. The brand colours stay.
- The variables are at the top of `docs/css/base.css`. Do not write these colours anywhere else in the website's styles.

## 4. Shape, spacing and movement

- Round shapes: cards 26 px, player cards 24 px, buttons 15 px.
- Distances: 8, 10, 14, 18, 26 px. Buttons are at least 44 px high.
- Soft shadows. No hard black, and no thick outlines except in the signs.
- Decoration: waves at the bottom, a few petals and bubbles. They are slow, always behind the content, and never move during a game.
- **The meeting:** the dolphin and the sunflower meet once, when both players connect. It lasts 3 seconds and blocks nothing. It is not repeated after a refresh.
- **Waiting and loading:** the dolphin swims around the sunflower.
- Every movement must respect "Less movement" and the device's setting.

## 5. Wording

- Warm, short and simple. Talk to the two people: "Invite your partner", "You did it together!"
- Use the player's name when it is known. Otherwise say **your partner**. The games keep their own words, such as "your friend".
- Say what to do next. No blame, no technical words.
- No baby talk, no more than one exclamation mark, and nothing that assumes who wins or who hosts.

## 6. What not to do

- Do not change the **art, colours or rules of a game** to fit the brand. Inside a game, and in Rock Paper Scissors, `docs/css/game-colors.css` keeps the old shared colours. Do not connect it to the brand.
- Do not turn, stretch, recolour or add effects to the logo, and do not separate the dolphin from the flower in it.
- Do not use blue for the boy or yellow for the girl, and do not use a colour without its symbol.
- Do not write white text on blue or yellow.
- Do not add downloaded fonts, or pictures from other places.
- Do not rename the technical names that still contain `duo-arcade` (browser storage, room address, server check). Saved data and connections depend on them.
