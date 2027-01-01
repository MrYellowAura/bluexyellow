# Games in version 1

**[LOCKED]** rules come from the owner. **[DEFAULT]** items fill gaps, and most can be changed by the host.

**Shared by all games**
- Every game has a short "How to play", a rules button, sounds and a results screen.
- The names below are working titles.
- Every game must have a **different art style**. All art is created in this project.

**Who goes first [DEFAULT for all turn-based games]:** a live **Rock Paper Scissors** round. After "Play again", the player who lost goes first.

### Fair Rock Paper Scissors [LOCKED: live and fair]
1. A 3-2-1 countdown starts for both players.
2. Each player secretly chooses within 5 seconds. The other sees only "Ready".
3. Choices are locked with the secret method in `RULES.md`, section 5, then shown **at the same moment**.
4. A draw repeats. If a player does not choose, the game picks randomly for them.
5. The winner starts, and then players take turns.

Build this as one shared part for every game.

---

# 1. Hide & Seek Mess

**Style:** different for every map.

### Rules [LOCKED]
- The screen is a **messy, very noisy picture full of random objects**. Both players see the same picture.
- Each player **hides by secretly selecting one object** in the picture.
- Rock Paper Scissors decides who starts. Players then **take turns** searching.
- On each turn, a player selects one object. **The first to find the other player's object wins.**
- There are **25 maps** (10 messy piles, 10 composed scenes, and 5 scenes in black and white, one for each number of stars), each rated from **1 to 5 stars** for difficulty.

### Clues [DEFAULT, host can change]
Both players see the same picture, so without clues every search is a blind guess. Offer:

| Setting | After a wrong guess |
|---|---|
| **Hot and cold** (default) | "Freezing", "Cold", "Warm", "Hot" or "Burning", based on distance |
| **Secret hints** | The game reveals one fact, such as "It has something red", every 3 turns |
| **No clues** | Only "Not here". Pure luck and mind games |

Wrong objects are marked for the player who tried them. Turn time: 20 s, 40 s (default) or unlimited. If time runs out, the turn passes.

### Maps

| # | Map | Style | Stars | Objects |
|---|---|---|---|---|
| 1 | **Toy Box Explosion** | Bright, soft cartoon | ★ | 60 |
| 2 | **Picnic Disaster** | Colourful cut paper | ★ | 70 |
| 3 | **Underwater Junk** | Glowing blue-green | ★★ | 90 |
| 4 | **Grandma's Kitchen** | Warm watercolour | ★★ | 100 |
| 5 | **Pixel Market** | Pixel art | ★★★ | 130 |
| 6 | **Wizard's Desk** | Realistic, dark and candle-lit | ★★★ | 140 |
| 7 | **Neon Night City** | Neon lines on black | ★★★★ | 170 |
| 8 | **Only Socks** | One type of object, with tiny differences | ★★★★ | 180 |
| 9 | **Ink Chaos** | Black and white pen drawing | ★★★★★ | 230 |
| 10 | **White on White** | White paper objects, shadows only | ★★★★★ | 250 |

- Difficulty comes from the number of objects, similar shapes, overlap and colour. Never make objects too small to select.
**Scenes (added by the owner, 0.4.0):** Garden Picnic ★ 62, Beach Day ★ 66, Cosy Bakery ★★ 96, Camping under the Stars ★★ 98, Farm Morning ★★★ 132, Fun Fair ★★★ 138, Winter Market ★★★★ 172, Rainy Day at Home ★★★★ 178, Fairy Forest ★★★★★ 212, Cat Café ★★★★★ 216. In black and white ("in Pencil"): Garden, Bakery, Farm, Winter, Cat Café.

- Each map has at least **40 different object designs**. Placement changes every match from a shared seed.
- At least 40% of every object is visible. Everything can be selected on a phone, using zoom and drag.
- Selecting needs a second tap to confirm, so accidents do not waste a turn.
- At the end, the camera flies to both hiding places and shows every guess.

---

# 2. Pass the Drawing

**Style:** cute notebook, with stickers, tape and crayons.

### Rules [LOCKED]
- Each player receives a **different theme** from a list of **100**, such as "love" for one and "school" for the other.
- Both draw **at the same time** on their own page.
- When time ends, they **swap drawings** and continue each other's. The timer starts again.
- Time: **1 minute**, or **unlimited**. Rounds: **3, 4 or 5**, chosen by the host.
- At the end, both see the two finished drawings as their work together, and can **examine each one**.

### Details [DEFAULT]
- Also offer 30 seconds, 2 minutes and 3 minutes. In unlimited time, the swap happens when both press **Done**.
- One round is one drawing period for both players, so 3 rounds means two swaps.
- The theme stays visible after a swap. An optional **Mystery** setting hides it until the end.
- **Tools:** pencil, crayon, marker, watercolour, eraser, fill, 24 colours, custom colour, sizes, undo and redo.
- The eraser removes only your own marks, but you may draw over your friend's.
- The swap is a small animation of paper sliding across the desk.

**Results:** zoom, "Who drew what", a slider through the rounds, a fast replay, cute stamps, and **Save as picture**.

**Themes:** write 100 short, friendly themes that are easy to draw in many ways. Mix feelings, places, animals, food, weather, fantasy and silly ideas. The two themes in one match should be from different groups. Do not repeat a theme in the same lobby until most have been used.

---

# 3. Paint Together

**Style:** a calm art studio, where the painting is the star.

### Rules [LOCKED]
- Both players work **live on one drawing**.
- The painting is decided at the start, from **128 paintings in different styles**. The host can choose the **difficulty**.
- The game **highlights each player's task**. It is only a guide: players may draw anywhere, with any colour, line, pencil or art style.
- Work goes **step by step**. When both players are happy, they continue to the next step.
- Each painting has **3, 4, 5 or 6 steps**, never more.
- At the end, they look at and **examine the result together**.

### Details [DEFAULT]
- The host picks a painting, or presses **Surprise us** within a difficulty.
- Each player has their own highlight colour with a soft glowing area (not an outline) that fades where somebody paints, and a short instruction, such as "Draw the mountain edge". Highlights can be hidden and are never part of the picture.
- Both tasks in a step should take about the same time. Swap the kinds of tasks, so one player does not always get the background.
- The next step starts when **both** press **Continue**. Going back one step is allowed.
- A small picture of the finished example can be opened or closed.
- Players see each other's cursor and lines live.
- **Tools:** pencil, ink, marker, chalk, watercolour, oil brush, spray, eraser and fill, with size, softness, transparency, line types, and symmetry.
- Undo removes only your own last mark.

**Difficulty**

| Level | Paintings | Steps |
|---|---|---|
| **Easy** | 40 | 3 to 4 |
| **Medium** | 48 | 4 to 5 |
| **Hard** | 40 | 5 to 6 |

**Paintings for two (added by the owner, 0.4.0):** one picture from two parts that belong together. Each player keeps their own part in all steps. There are 10, in `paintings/duo.js`; they also belong to a level.

**The 128 paintings: 16 styles with 8 paintings each**

| | | | |
|---|---|---|---|
| Cute cartoon | Watercolour nature | Ink drawing | Pixel art |
| Geometric shapes | Night and neon | Paper cut | Children's book |
| Pop art | Impressionist light | Patterns and tiles | Fantasy |
| Minimal lines | Still life | City and buildings | Portraits and animals |

- Every painting is an **original composition**. Do not recreate famous paintings, characters or living artists' work.
- Store each one as data: title, style, difficulty, colours, finished example, and guide shapes for each step and player.
- Every painting needs its own idea and composition. **Changing colours or moving parts of another painting does not count.**
- Make picture sheets of all examples and steps, look at them, and replace weak or similar ones.

**Results:** the finished work in a frame beside the example, "Who drew what", replay, zoom, a title chosen together, and **Save as picture**. There is **no score**.

---

# 4. Secret Sentence

**Style:** wooden letter tiles and felt, cosy and tactile.

### Rules [LOCKED]
- Each player secretly writes a word or sentence. The other must find it.
- The game shows an empty square for each letter and keeps the spaces. "I love you" becomes `_ ____ ___`.
- Each player has a board of **26 letters**. On each turn, they choose **one letter**, and every place it appears is shown.
- A used letter is **disabled**, whether it was right or wrong.
- **The first to find the other's sentence wins.**
- The host chooses **One Word**, or **Sentence** with a limit of **9, 18, 27 or 36** letters. Spaces, numbers and signs do not count.

### Details [DEFAULT]
- On a turn, a player may choose a letter **or** use **Solve it** to type the full answer. A wrong answer ends the turn.
- Finding every letter also wins.
- Only the letters A to Z must be guessed. Capital letters do not matter. Numbers and punctuation are shown from the start.
- One Word: 3 to 20 letters. Sentence: at least 2 words and 5 letters. Show a live letter counter.
- Both players see the length of each other's text before starting. If one is more than twice as long, suggest a change without forcing it.
- Long sentences wrap between words and stay readable on phones.
- The game cannot check whether a sentence makes sense, so add a friendly note: "Write something your friend can solve!"
- Keep the alphabet and its rules in a data file, so other languages can be added later.

**Fun:** letters flip like pieces of chocolate, several matches ring rising notes, and the solved sentence is read across the board with a small wave.

---

# 5. Number Hunt

**Style:** cute. Two little creatures dig for hidden numbers in a pastel garden.

### Rules [LOCKED]
- Each player secretly chooses a number for the other to find.
- The range is **1 to 100, 1 to 1,000, 1 to 1,000,000**, or another limit chosen by the host.
- Players take turns guessing. After a wrong guess, the game says to try **higher** or **lower** next turn.
- **The first to find the other's number wins.**

### Details [DEFAULT]
- The game answers automatically, so nobody can make a mistake or lie.
- Custom limits: from 10 up to 1,000,000,000.
- A number line shows what is still possible. It can be turned off for a harder game.
- Prevent guesses outside the full range. Guesses that earlier answers already rule out show a small warning, but are allowed.
- Show both players' guess history. Turn time: 15 s, 30 s (default) or unlimited.
- Creatures point up or down, get excited when a guess is close, and dance when they win. Reactions must not give away more than the rules allow, so "close" reactions are an optional setting that is **off** by default.

---

# 6 to 10. The text games

The owner's complete rules are in **`NEW_GAMES.md`**. What was decided while building is in the `README.md` of each game.

| Game | Style | Rules **[LOCKED]** in short |
|---|---|---|
| **6. Same Brain** | Two glowing jellyfish minds in a dark sea | Both write one word. It continues until the words match. Used words are refused |
| **7. Poisoned Cupcake** | A pastel bakery at night | Both poison one cupcake. Whoever eats the other's loses. Always an odd number |
| **8. Two Lies, One Us** | A cosy detective desk | Two lies and one truth. The other finds the true one |
| **9. Finish My Sentence** | An old notebook, a different page for each category | At least 256 sentences, exactly those of the owner |
| **10. Don't Say It** | A paper-puppet show with a strict parrot | A secret word and 5 forbidden words. One word is one round, chosen from 3, 5 or 7; then the roles change |

All five: only text, Kurdish Sorani or English or both, and no answer is saved on the server.

---

# 11. Weight Game

**Style:** a cosy dollhouse cut open from the front, in soft clay, with a big old brass scale.

### Rules [LOCKED]
- The game shows a random target weight, such as 740 g. Both players explore the same house and secretly choose one object.
- Both choices are locked, then the real weights are revealed. **The object closest to the target wins the round.**
- Exactly 3 rooms (Kitchen, Bedroom, Garage) with exactly 64 different objects each: 16 very light (1 to 100 g), 20 light (to 1 kg), 18 medium (to 10 kg), 10 heavy (to 100 kg).
- **Changing weights:** exact products 1 to 3%, products with different models 8 to 20%, natural things 15 to 35%. Things that can be filled are empty, half full or full: chosen at the start, the same for both, and always visible in picture and name.
- The small difference is decided only after both choices are locked, from secret random numbers of both players. Most results are near the typical weight, and impossible ones never happen.

### Details
- Rounds 3, **5** or 10. Time 45 s, **90 s** or unlimited. One room or **the whole house**. **One Object**, or Combo with up to 3 objects.
- The same object or an equal distance: 1 point for both. Within 2%: "Perfect eye!", 1 bonus point. Nothing can be used twice in a match.
- When the time is over, the chosen object is locked. With nothing chosen there are no points.
- At least 4 unused objects are within 25% of every target, and a target is never an exact typical weight. All four weight groups appear often. One exception, for Combo in one room, is in the README of the game.
- Show "is exploring" and "is ready", never the room or the object of the other player.

What was decided while building is in `docs/games/weight-game/README.md`.

---

# 12 to 15. The four quick games

The owner's complete rules are in **`NEW_GAMES_2.md`**. What was decided while building is in the `README.md` of each game.

| Game | Style | Rules **[LOCKED]** in short |
|---|---|---|
| **12. Popcorn** | An old cinema at night | Turns of 1, 2 or 3 pieces. Whoever makes the bowl overflow loses the round |
| **13. Last Letter** | A small train on an old travel poster | Each word starts with the last letter of the word before. 10, 15 or 20 seconds. English only |
| **14. Who's More Likely** | A glossy TV quiz show with two thrones | A statement, two secret votes (Me or You), both revealed together, next. Nothing else |
| **15. Worst Advice** | A badly printed 1970s magazine with a cat as editor | The game shows a problem. Both write the worst possible advice, and choose the funniest |

All four: only text and touch, no answer is saved on the server.

---

## Checks for every game

- [ ] All **[LOCKED]** rules have automated tests.
- [ ] Every setting works, and both players see the same settings.
- [ ] Both players always agree on the turn, state and winner.
- [ ] Secrets are not sent early, and are checked at the end.
- [ ] Refresh and reconnect work at every stage, including during Rock Paper Scissors.
- [ ] It works with mouse and touch, on a laptop and a phone.
- [ ] The chat never covers an important control.
- [ ] The result is saved once, by the host only.
- [ ] Leaving the game cleans up everything and returns to the lobby.
- [ ] Screenshots of every stage have been looked at and corrected.
