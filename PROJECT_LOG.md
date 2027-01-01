# Project log

> **Every agent:** read this before changing anything. After every task, correct the sections your work affects and **add an entry at the bottom of section 8**. Never delete old history. Work is not finished until this file matches the project.

The goal: a new agent can understand the project from here **without reading all the code**.

---

## 1. Project

| | |
|---|---|
| **Name** | Sunflowers and Dolphins (until 0.2.0 the working title was "Duo Arcade") |
| **What it is** | A website for a couple, who connect once and play many games. Brand: `BRAND.md` |
| **Website version** | 0.8.0 (in `docs/js/config.js` and `package.json`) |
| **GitHub Pages address** | https://mryellowaura.github.io/bluexyellow/ (`publicUrl` in `docs/js/config.js`), published from `main`, folder `/docs` |
| **Current task** | `PROMPT.md`: steps 1 to 10 are done, except: **step 8 stops at 18 paintings (8 for approval, 10 for two) until the owner decides about the other 110**. `NEW_GAMES.md` is done, except the owner's check of `KURDISH_REVIEW.md`. `NEW_GAMES_2.md` is done. In `PROMPT.md` step 4 is also open: the owner's test with a friend on a different Wi-Fi |

---

## 2. What exists

Status: **Planned**, **In progress**, **Playable** or **Finished**.

| Shared part | Status | Main files |
|---|---|---|
| Connection and reconnecting | Playable | `docs/js/net/`, `docs/js/lobby/` |
| Lobby and game menu | Playable | `docs/js/lobby/`, `docs/js/app/screens-lobby.js` |
| Brand, theme, logo, meeting animation | Finished | `BRAND.md`, `docs/js/brand/art.js`, `docs/js/app/brand-view.js`, `docs/css/brand.css`, `docs/brand/` |
| Colours of the players and swapping | Finished | `docs/js/lobby/colors.js`, `docs/js/app/player-badge.js` |
| Chat and quick texts | Playable | `docs/js/chat/` |
| Temporary storage | Playable | `docs/js/storage/storage-session.js` |
| Node.js server and saving | Playable | `server.js`, `server/`, `docs/js/storage/storage-server.js` |
| Player history | Playable | `docs/js/shared/stats.js`, `docs/js/app/dialogs.js` |
| Turns, secrets, Rock Paper Scissors | Playable | `docs/js/shared/match.js`, `rps.js`, `turns.js`, `secrets.js`, `docs/js/app/rps-view.js` |
| Drawing tools, live board, gallery | Playable | `docs/js/shared/drawing/`, `docs/css/drawing.css` |
| Text games: comparing, frame, fields, "Keep this" | Playable | `docs/js/shared/text.js`, `text-game.js`, `text-page.js`, `docs/css/text-games.css` |
| Zoom and drag for pictures | Playable | `docs/js/shared/zoom.js` |

| Game | Status | Version | Folder |
|---|---|---|---|
| Number Hunt | Playable | 1.1.0 | `docs/games/number-hunt/` |
| Hide & Seek Mess | Playable, 25 pictures: 10 scenes, 5 black and white, 10 messy piles | 1.1.0 | `docs/games/hide-seek/` |
| Secret Sentence | Playable | 1.2.0 | `docs/games/secret-sentence/` |
| Pass the Drawing | Playable, 100 themes | 1.1.0 | `docs/games/pass-drawing/` |
| Paint Together | In progress: complete game, **18 of 128 paintings (10 of them for two)** | 1.1.0 | `docs/games/paint-together/` |
| Same Brain | Playable, 200 English and 200 unchecked Kurdish start words | 1.0.0 | `docs/games/same-brain/` |
| Poisoned Cupcake | Playable | 1.0.0 | `docs/games/poisoned-cupcake/` |
| Two Lies, One Us | Playable, 80 topics | 1.0.0 | `docs/games/two-lies/` |
| Finish My Sentence | Playable, 256 sentences in English | 1.0.0 | `docs/games/finish-my-sentence/` |
| Don't Say It | Playable, 1000 words, one for each round | 2.0.0 | `docs/games/dont-say-it/` |
| Weight Game | Playable, 192 things in 3 rooms | 1.0.0 | `docs/games/weight-game/` |
| Popcorn | Playable | 1.0.0 | `docs/games/popcorn/` |
| Last Letter | Playable | 1.0.0 | `docs/games/last-letter/` |
| Who's More Likely | Playable, 128 statements | 1.0.0 | `docs/games/more-likely/` |
| Worst Advice | Playable, 128 problems, 3 modes | 1.0.0 | `docs/games/worst-advice/` |

---

## 3. How it works

**Startup.** `app/main.js` loads the storage, the game manifests, and the session of this tab. A tab with a saved session returns to its lobby; otherwise the welcome screen opens. `main.js` is the only file that connects lobby, chat and games to the page.

**Storage.** `storage/index.js` asks `/api/health`, but only on `localhost` and `127.0.0.1`, because `server.js` listens nowhere else. (On GitHub Pages this avoids a 404 line in the console.) It returns the server or the session version; both have `visit`, `profile`, `saveMatch`, `startLobby`, `label`. Name and settings: `storage/preferences.js` (localStorage). Lobby session, match and secrets: `storage/tab-memory.js` (sessionStorage).

**Connection.** Only `net/peer.js` uses PeerJS. The host's peer ID is `peerPrefix` + room code, with a saved token, so the host gets the same room after a refresh. `net/channel.js` wraps one connection: numbering, checks, 1 s ping, shared time, "lost" after 8 s of silence. `net/protocol.js` describes the envelope and splits long messages. If the broker disappears, the two players stay connected.

**Lobby.** The host owns `LobbyState` (see `lobby-base.js`) and sends a complete copy after each change. The guest checks it (`isLobbyState`) and shows it.
Screens: `waiting -> menu -> setup -> match -> results -> menu`.
Guest hello: `{version, name, seat}`. `seat` is a random ID that proves a returning guest is the same tab. Refusals: `full`, `name`, `version`, `bad`. A guest in a new tab with the same name may return, but a running match stops, because the secret was in the old tab.
Other messages: `welcome, refused, state, profile, ready, suggest, ask-stop, leave, away, end, replaced, notice, game-broke, act, ord, resync, snapshot, chat, chat-typing, chat-sync`.

**Colours.** `LobbyState.colors` (`{host, guest}`) and `LobbyState.swap` (who asks). The rules are pure, in `lobby/colors.js`; the host applies them. The guest sends `swap` with `ask`, `cancel`, `yes` or `no`. It works only in the menu. The page gets `data-me="blue"` or `"yellow"`, which colours the main button. The last choice is `color` in the preferences: set by the choice on the first screen, and for both after a swap. Match records and stats contain no colour.

**Theme and games.** The website's colours are variables in `css/base.css`. Games use the same names, so `css/game-colors.css` gives `.game` and `.rps` the colours from before the brand. A theme change therefore never reaches a game.

**Matches.** `shared/match.js` is the heart, without page or network code. The guest sends actions (`act`); the host gives every action, also its own, a number and a time and sends it back (`ord`). Both devices process the same messages in the same order and check each move with the game's rules. The host saves a snapshot after each message. After a reconnect the guest gets the full snapshot, and lost actions are sent again (repeats are ignored). A match counts only when both devices report the same, verified winner (`$finish`).

**Games.** A game gets only `createGameApi()` (`shared/game-api.js`). `app/game-runner.js` loads it, draws the shared bar and removes it. Differences from the first draft of `ADD_A_GAME.md`: `onMessage` also receives your **own** actions, so both games change state in the same way; turns live in the game's rules (`shared/turns.js`) and are shown with `api.turns.show(turn)`; `$...` messages come from the system (list at the top of `match.js`). An error in a game stops it and returns both to the menu.

Also in the API: `memory.get/set` (one small value per game, kept in this tab until the lobby ends), `secret.keep/kept` (a draft that survives a refresh), and `finish({ pictures: [{ src, label }] })` (shown on this device's results screen, never sent or saved). A turn with `player: "both"` is a timer for both players.

**Drawing.** `shared/drawing/marks.js` is the picture as data (pure, tested): lines with ID, player, layer and points. A line gets its place in the order when its `end` message arrives, so both devices build the same picture. `brushes.js` paints one line, `board.js` shows the log and sends pen movements about 25 times per second, `tools.js` is the tool box, `gallery.js` shows a finished picture. The page is always 1200 x 900, on every device. Your own line is visible at once and replaced when the host confirms it. Every 30 lines the board keeps a copy, so undo does not repaint everything. Layers: in Pass the Drawing one per round (the eraser touches only its own player's), in Paint Together only one. A drawing game sets `lazySave: true`: the host then saves every 2 s and at each pause, not after each message. Limit: 2 million characters per picture.

**Paintings.** Data in `docs/games/paint-together/paintings/`. The guide of a task is a glowing area made from the same shapes as the example (`glow.js`): darker shapes glow more, contours are solid, the other player's area has stripes. It compares the page with a copy from the start of the step (`state.from` lines), so the glow disappears where somebody painted, comes back after undo, and is never a part of the picture. `duo: true`: each player keeps one part in all steps; `flip` swaps the parts before the first line.

**Scenes of Hide & Seek.** `scenes/` holds composed pictures: `things.js` and `cast.js` (objects, people, animals), `build.js` (places and background pieces), one file per scene. `layout.js` places every object in its zone (table, shelf, ground, sky) and orders them by depth; props such as tables count as covering. The pencil versions use the same scene without colours.

**Settings with pictures.** An option in a manifest can have `group` and `picture`; the lobby then shows small pictures in groups.

**Phone.** Below 900 px width the bar has two rows. Below 480 px **height** (a turned phone) it has one row, the tools stand beside the picture and the chat is a narrow column.

**Secrets.** `api.secret.lock/reveal`. Hash = SHA-256 of `[matchId, player, label, secret, salt]` as JSON. The own SHA-256 is synchronous, so messages cannot overtake each other. Rock Paper Scissors uses the same lock.

**Secrets with a label.** A game can lock many secrets in one match: `lock(value, "word-3")`. Only the hash is in the match state. The game's rules say when `$reveal` is accepted; both devices then check the hash.

**Text games.** `text-game.js` gives all five the same life: `start` (both pages loaded) → the game → `end` → `over`. `auto({state, me, api, once})` in each `rules.js` runs after every change and does the steps of this device: revealing, answering for the own poison, choosing the next card. `once(key)` is forgotten after a reconnect, so every step must be harmless when it is repeated. `doing`, `react` and `kept` are messages outside the rules. `frame.show(key, build)` builds a screen once per key and only updates it afterwards, so a text field keeps its focus. Drafts are in `secret.keep`. When the time is over, `frame.atEnd` sends the text that is already there. `text.js` never changes ڕ ڵ ۆ ێ ە by itself; it says "close" and the game asks both.

**Weight Game.** It uses `text-game.js` and the frame of `text-page.js`, although it is not about text. Each round both devices lock `{ pick, number }`; the weights are made from both secret numbers after the reveal (`weights.js`, only `+ - * /`, so every browser gets the same). Fill levels and targets are public and come from `api.random`. A room is one large `zoom.js` picture of 1600 units; things are `div role=button`, because `zoom.js` does not drag from a `button`. Pictures are lines of text (`pictures.js`), measured and drawn by `art.js`.

**Popcorn.** For every turn both devices lock a random number (`drop-<turn>`); after `add` both are revealed and decide each piece against `RISK` in `risk.js`. There is no hidden moment, because a device would have to read it; the risk of each piece is the average of all possible moments. After a turn the rules wait in the phase `land` until the next player's page has shown the pieces, so the shared bar does not tell the result early.

**Fair clocks.** `waitingTurn` and `startClock` in `turns.js`: the deadline is set only when the page of the player (or both pages) says `go`. Used by Last Letter and Worst Advice; Popcorn does the same with its phase `land`.

**Timers.** The host ends a turn with `$timeout`, 1.5 s after the deadline, and only if the guest was heard recently. A pause gives the time back (`$resume`).

**Chat.** `chat/chat-log.js` keeps messages in memory only. After a refresh the friend's page sends them back.

**Server.** `server/app.js` (requests and protection), `server/database.js` (file, backups, upgrades). It imports the name and stats rules from `docs/js/shared/`.

---

## 4. How to do common work

| Work | How |
|---|---|
| Start the Node.js version | `npm start`, then http://localhost:3000 |
| Start the static version like GitHub Pages | `npm run static`, then http://duo.localhost:4000/repo/ |
| Two test players without internet | also `npm run broker`, and add `?broker=local` to both addresses |
| Run the tests | `npm test`, `npm run test:browser` (needs Chrome; about six minutes; twenty parts, at most ten at the same time) |
| One part only | `npm run test:browser -- lobby` (or `match`, `series`, `many`, `slow`, `all`, a game ID, `public`) |
| Screenshots | the browser test writes them to `screenshots/` |
| Add a game | `node tools/new-game.js <game-id>`, then one line in `docs/games/registry.js` |
| Redraw a menu card | `node tools/<game-id>-card.js` |
| Change the logo or icons | `docs/js/brand/art.js`, then `node tools/brand.js` |
| Redraw the small pictures of the Hide & Seek maps | `node tools/hide-seek-card.js` (after changing a map) |
| Look at all things of the Weight Game and their fill levels | `node tools/weight-game-sheets.js`, then `screenshots/weight-*.png` |
| Test the balance of Popcorn | `node tools/popcorn-simulation.js` |
| Write the Kurdish words to check again | `node tools/kurdish-review.js` (**replaces** `KURDISH_REVIEW.md`, so first copy the owner's answers) |
| Make the sentences again | `node tools/finish-my-sentence-data.js` (keeps the Kurdish texts) |
| Look at all paintings and guides | `node tools/painting-sheets.js` (add `duo` for the paintings for two), then `screenshots/paintings-*.png` |
| Add a painting | one entry in `docs/games/paint-together/paintings/{easy,medium,hard,duo}.js`; the format is explained in `easy.js` |
| Back up player data | http://localhost:3000/api/export, or copy `data/` |
| Publish | push to GitHub; Settings > Pages > branch, `/docs` |
| New website version | change it in `docs/js/config.js` **and** `package.json` (a test compares them) |

---

## 5. Saved data

**`data/players.json`** (version 1, on the owner's laptop)
- `version`, `savedAt`
- `players`: key = SHA-256 of the cleaned lower-case name. Value = `Profile` (see `docs/js/shared/stats.js`): `version, name, firstVisit, lastVisit, matches, wins, losses, draws, team, streak, bestStreak, games{id: counts}, opponents{name key: counts + name}`
- `matches`: `id, game, gameVersion, startedAt, finishedAt, players[2], kind, winner` (0, 1 or null). The ID prevents double counting.

**`data/backups/`**: the last 5 copies, at most one per day, plus one before a format upgrade. A damaged file is kept as `players.damaged-<time>.json`.

**Browser localStorage:** `duo-arcade.preferences` (version 1), `duo-arcade.unsaved-matches` (results waiting for the local server), `duo-arcade.numbers.<game>` (only numbers: used sentences and cards, records).
**Browser sessionStorage:** `duo-arcade.session`, `.match`, `.match-secret.<match>.*`, `.history` (only without a server).

New format: raise `DATA_VERSION` in `server/database.js` and add a function to `UPGRADES`.

---

## 6. Decisions

| Decision | Reason |
|---|---|
| One website folder, `docs/`, for both versions | They can never become different |
| The friend uses GitHub Pages while the owner hosts from Node.js | The owner's laptop does not need to be open to the internet |
| Only the host saves results | A match is never counted twice |
| Secrets stay on their owner's device until the end | The host is also a player, so the host must not see them |
| The host numbers all match messages; both devices compute the state | Both always agree, and reconnecting is simple |
| One data file instead of one per player | A match is saved for both players, or for neither |
| Extra request `POST /api/visits` | "First and last visit" must also be saved for players who finish no match |
| Folder `server/` and `docs/css/art/` added to the plan in `RULES.md` | One clear job per file |
| After "Play again" the loser starts; a game chosen from the menu begins with Rock Paper Scissors | `GAMES.md` names only "Play again" |
| The test broker address `127.0.0.1:9000` is in the security policy | Both versions must be the same files, also in tests. It is accepted only on this computer |
| The eraser in Paint Together erases everything; in Pass the Drawing only your own marks | One is a shared picture; in the other, wiping out a friend's work would spoil the game (`GAMES.md`) |
| Going back a step in Paint Together needs both players | Same as Continue, so nobody is surprised |
| "Who drew what", replay and undo use the list of lines, not pixels | Small messages, and both pictures stay equal |
| Technical names keep `duo-arcade` (storage keys, room prefix, server check) | Renaming them would lose saved names and settings, and break connections |
| Rock Paper Scissors and the red and green of "Who drew what" were not themed | The owner said that the theme is only for the website, not for games |
| Dark mode stays, as the sea at night | It existed before, and follows the device |
| The games got new colours in 0.4.0 | The owner asked for cuter games. The website theme still does not reach them |
| Hide & Seek has 25 maps, although a **[LOCKED]** rule said 10 | The owner asked for at least 10 more, and black and white versions |
| Eating your own poison also loses, after a warning | Otherwise it would be a free safe bite, and the other could not be sure |
| Skip uses up a page and "Another sentence" does not; one player is enough | "Skip" and "swap" are both in `NEW_GAMES.md`; nobody must explain it |
| The Kurdish sentences are empty | The owner wants to check a translation before it appears |
| Don't Say It: one chosen word for each round instead of many cards in a turn (0.6.0) | The owner and the partner did not understand how to play. The first page now explains it, and own words are optional |
| No library for browser tests | `tools/browser.js` controls the installed Chrome |

---

## 7. Known problems and ideas

**Problems:**
- Two real networks and a real phone were not tested yet (step 4 of the build order).
- Without a TURN server, some mobile and university networks cannot connect.
- Only Chrome was tested. Firefox and Safari were not. In another browser, soft edges can differ by a few pixels, so a **Fill** could cover a slightly different area on the two devices.
- If both players refresh at nearly the same moment, the guest's first attempt can hang, and returning can take up to about 20 seconds. Seen once in about 270 such refreshes.
- If the host closes the tab (not a refresh), the lobby is lost. The guest keeps waiting until they press Leave.
- The player who starts Number Hunt has a small advantage (first to find wins is **[LOCKED]**).
- Only 18 of the 128 paintings exist. The others wait for the owner's decision about the style.
- All Kurdish words of Same Brain and the Kurdish word endings are unchecked (`KURDISH_REVIEW.md`). The cards of "Kurdish Life" in Don't Say It also need the owner's eye.
- The parrot cannot see translations or drawings with signs. That is what "Cheeky!" is for.
- The handwriting of Finish My Sentence is a font of the device, so it looks different on each one.
- Number Hunt needs a little scrolling on a turned phone.

**Ideas for later (do not build without a request):**
- Optional PIN for usernames
- More than 2 players
- More languages and alphabets
- Saved gallery of finished drawings

---

## 8. History (add new entries at the bottom)

```markdown
### [version] - YYYY-MM-DD - Short title
**Added:**
**Changed:**
**Files:**
**Tested:** what was really tested, and the result
**Not tested / problems:**
**Next:**
```

---

### 0.0.0 - Project start
**Added:** the project documents
**Tested:** nothing to test yet
**Next:** step 1 of the build order in `PROMPT.md`

---

### 0.1.0 - 2026-12-30 - Lobby, connection, chat and Number Hunt (steps 1 to 3)
**Added:** website in `docs/`, Node.js server with saved history, connection with reconnecting, lobby, chat, game system, Rock Paper Scissors, Number Hunt, test tools, README
**Changed:** `RULES (1).md` was renamed to `RULES.md`, the name used by all documents. Git was started. `ADD_A_GAME.md`: two comments about `onMessage` and `api.turns` now match the real system
**Files:** all of `docs/`, `server/`, `server.js`, `tests/`, `tools/`
**Tested:** `npm test`: 44 tests pass. `npm run test:browser`: all five parts pass with one Node.js window (laptop size) and one static window in a subfolder (360 px phone size): wrong codes, full lobby, chat with Kurdish text, refresh of either player in lobby and game, slow and silent connection (simulated), broker loss, quick clicks, 8 matches in a row, history, saving once, no console errors. One full match through the real public PeerJS broker, both windows on the same computer. A game made with `tools/new-game.js` is playable, and a crashing game returns both to the lobby (tested in a copy). Screenshots of laptop and phone were looked at and corrected
**Not tested / problems:** two different networks, a real phone, Firefox, Safari, GitHub Pages itself, sound by ear
**Next:** the owner plays with a friend on a different Wi-Fi. Then step 5: Hide & Seek Mess

---

### 0.2.0 - 2026-12-30 - Four more games (steps 5 to 10; Paint Together with 8 paintings)
**Added:** Hide & Seek Mess, Secret Sentence, Pass the Drawing, Paint Together (8 of 128 paintings), shared zoom, shared drawing tools and gallery, pictures on the results screen, layout for a turned phone, public address in README and invite links
**Changed:** `match.js`: locking a secret twice quickly no longer breaks its verification; optional `lazySave`. Results of team games say "Finished together". History table fits on a phone
**Files:** `docs/games/*`, `docs/js/shared/{zoom,match,game-api,sound,dom}.js`, `docs/js/shared/drawing/`, `docs/css/{drawing,play,chat,lobby,base}.css`, `tests/`, `tools/`
**Tested:** `npm test`: 87 pass. `npm run test:browser`: all ten parts pass (76 s), Node.js laptop window with a static phone window in a subfolder: every game with refresh of both players at its stages, all five games in one lobby without reconnecting (Hide & Seek was stopped there; its own part plays complete matches), pictures equal pixel by pixel on both devices, undo with 740 lines about 0.2 s, no unnamed or tiny buttons, no console errors. One Number Hunt match through the real public broker. The first page is about 350 KB, the largest game about 140 KB. Screenshots of laptop, phone and turned phone were looked at and corrected
**Not tested / problems:** two different networks, a real phone, Firefox, Safari, sound by ear
**Next:** the owner looks at the 8 paintings. After approval: the other 120

---

### 0.3.0 - 2026-12-30 - Sunflowers and Dolphins: name, brand, colours and theme
**Added:** `BRAND.md`, logo in all versions, choice of Blue or Yellow for the host, asking to swap, symbols with every player, meeting animation, waiting picture, waves, petals and bubbles
**Changed:** the name everywhere; colours of welcome, lobby, chat, profiles, settings and game bar; "your friend" is "your partner" on the website, not in the games. `AGENTS.md`, `RULES.md` (name, colours and roles **[LOCKED]**), `README.md`
**Not changed:** games, connection, saved data
**Files:** `docs/js/brand/`, `docs/brand/`, `docs/js/app/`, `docs/js/lobby/`, `docs/js/chat/chat-view.js`, `docs/css/`, `tools/brand.js`, `tests/colors.test.js`, `tests/e2e/run.js`
**Tested:** `npm test` (90 pass). All ten browser parts and `public`, with a laptop window and a phone-sized window, including choosing, refusing, cancelling and accepting a swap. Screenshots of the website screens on both sizes. 20 pictures of the five games and the title of Rock Paper Scissors (laptop light, phone dark) are identical to 0.2.0, pixel by pixel
**Not tested / problems:** two different networks, a real phone, Firefox, Safari, sound by ear
**Next:** the owner looks at the brand, and at the 8 paintings (still waiting for approval)

---

### 0.4.0 - 2026-12-30 - Cuter games, 15 more hiding pictures, paintings for two
**Added:** Hide & Seek: ten composed scenes and five of them in black and white, small pictures in the settings, a magnifying glass with eyes. Paint Together: ten paintings for two, swapping parts, a small heart that fills as a part is painted
**Changed:** Paint Together: glowing areas instead of dashed outlines; "For two" is the first choice in its settings; pastel studio. Secret Sentence: chocolate tiles on a picnic cloth instead of wood and felt. Hide & Seek: soft lilac frame instead of a dark one. Number Hunt and Pass the Drawing: rounder shapes and soft patterns. Three new menu cards. Settings can show options with pictures in groups. The garden scene is the first choice of Hide & Seek
**Not changed:** rules of the games (except the additions above), connection, saved data
**Files:** `docs/games/*`, `docs/js/shared/{settings,drawing/board}.js`, `docs/js/lobby/game-list.js`, `docs/js/app/screens-lobby.js`, `docs/css/lobby.css`, `tools/`, `tests/`
**Tested:** `npm test` (91 pass). All ten browser parts and `public`, laptop window with a phone-sized window. Every map with three seeds: nothing overlaps too much, also behind tables. The glow disappears where somebody paints and returns after undo. All scenes, the paintings for two and the main screens of each game were looked at. First page 290 KB, all files of Hide & Seek together about 580 KB
**Not tested / problems:** two different networks, a real phone (also the speed of the glow there), Firefox, Safari, sound by ear
**Next:** the owner decides about the other 110 paintings

---

### Unreleased (still 0.4.0) - 2026-12-30 - Three of the five new games (stopped by the owner)
**Task:** `NEW_GAMES.md`. **Finished:** the shared parts, Same Brain, Poisoned Cupcake, Two Lies One Us. **Not started:** Finish My Sentence, Don't Say It
**Added:** `docs/js/shared/text.js` (compare Kurdish and English), `text-game.js` (same start, end and automatic steps), `text-page.js` (frame with reactions, fields that survive a refresh, "Keep this", pictures with text), `docs/css/text-games.css`. Named secrets: `api.secret.lock(value, label)`, `of(label)`, `reveal(label)`; the rules of the game decide when to reveal. `api.device`: numbers that stay on this device. `manifest.result` may be a function of the settings. New sounds. `KURDISH_REVIEW.md`
**Files:** `docs/js/shared/`, `docs/js/app/game-runner.js`, `docs/js/lobby/lobby-host.js`, `docs/games/{same-brain,poisoned-cupcake,two-lies}/`, `tools/`, `tests/text*.js`, `tests/games/`, `tests/e2e/text-games.js`
**Tested:** `npm test` (126 pass). Browser parts `same-brain`, `poisoned-cupcake`, `two-lies` (laptop window and phone-sized window, refresh of both, secrets in the real messages, nothing written on the server) and the older parts `lobby`, `match`, `all`
**Not tested / problems:** the three new games are not in the browser part `all` yet. The other older parts and `public` were not run again. `manifest.result` as a function and `api.device` are not used or tested yet. The Kurdish words are not checked. A real phone, two networks, Firefox, Safari, sound by ear
**Next:** 1. Finish My Sentence (make `sentences.js` by script from section 7; Kurdish stays hidden until checked). 2. Don't Say It (parrot check with `rootsOf` from `text.js`; the describer's device picks the card with `randomInt` and locks it with a label). 3. Add all five to the part `all`. 4. Update `GAMES.md`, `RULES.md` (text only), `ADD_A_GAME.md`, `README.md`, sections 2 to 7 of this file, and version 0.5.0. Neither 0.4.0 nor this is pushed

---

### 0.5.0 - 2026-12-30 - All five new games
**Task:** `NEW_GAMES.md`, continued after the entry above. **Added:** Finish My Sentence (three modes, 16 kinds of pages, own sentences) and Don't Say It (256 cards, parrot, own cards). The text games are in the browser part `all`
**Changed:** `RULES.md` (text only **[LOCKED]** by the owner's `NEW_GAMES.md`, written answers, Skip), `GAMES.md`, `ADD_A_GAME.md`, `README.md`, `KURDISH_REVIEW.md`
**Not changed:** rules of the five earlier games, connection, saved data on the server
**Fixed:** on a phone with an open keyboard the bar got the layout of a turned phone. That layout now needs a width of 500 px (all games and the chat). The browser test `match` searched for a bare "64" and could find the connection time
**Files:** `docs/games/{finish-my-sentence,dont-say-it}/`, `docs/css/`, `docs/js/config.js`, `tools/`, `tests/`
**Tested:** `npm test` (149 pass). All fifteen browser parts and `public`, laptop window with a phone-sized window: every new game from beginning to end by text only, refresh of both players at its stages, secrets in the real messages, no written answer on the server, all ten games in one lobby without reconnecting, turned phone, phone with half of the height. The main screens of every new game were looked at. First page 309 KB, each new game under 115 KB
**Not tested / problems:** two different networks, a real phone with a real keyboard, Firefox, Safari, sound by ear. Kurdish words are unchecked
**Next:** the owner checks `KURDISH_REVIEW.md` and decides about pushing 0.4.0 and 0.5.0, and about the other 110 paintings

---

### 0.5.1 - 2026-12-30 - Secret Sentence: shorter sentences
**Changed:** by the owner's request, the **[LOCKED]** limits 64, 128 and 256 characters became **9, 18, 27 and 36 letters**. Only the letters A to Z count; spaces, numbers and signs are free, up to twice the limit plus 10 characters in all. First choice: 18. A sentence now needs at least 5 letters instead of 10, because 10 does not fit in 9. One Word is unchanged. 0.4.0 and 0.5.0 were pushed before this
**Files:** `docs/games/secret-sentence/`, `GAMES.md`, `docs/js/config.js`, `package.json`, `tests/games/secret-sentence.test.js`, `tests/e2e/games.js`
**Tested:** `npm test` (149 pass), browser parts `secret-sentence` and `all`, screenshots of writing and of 36 letters on a phone-sized window
**Not tested / problems:** a real phone, two different networks
**Next:** the owner checks `KURDISH_REVIEW.md` and decides about the other 110 paintings

---

### 0.6.0 - 2027-01-01 - Don't Say It: one word for each round
**Changed:** by the owner's request, because the game was hard to understand. Rock Paper Scissors first, and the winner chooses to describe or to guess. The describer chooses a word from a secret list of 3, 5 or 7. One word is one round, then the roles change. The first page explains the game with an example; own words are optional below it. Clearer texts on every page. "Give up this word" replaces the skips. New settings: words to choose from, rounds (4, 6, 8, 10), 1 minute. Old records are not compared with new ones
**Added:** 744 everyday words with 5 related words each (`words.js`), so there are 1000
**Files:** `docs/games/dont-say-it/`, `docs/js/config.js`, `package.json`, `GAMES.md`, `NEW_GAMES.md`, `README.md`, `tests/games/dont-say-it.test.js`, `tests/e2e/`
**Tested:** `npm test` (150 pass). All fifteen browser parts, laptop window with a phone-sized window: a whole match with refresh of both at choosing, playing and judging, the list and the word never on the other device, all ten games in one lobby. In the first of two full runs Same Brain waited too long once ("still a clue"); alone and in the second run it passed. Screenshots of laptop, phone and turned phone were looked at
**Not tested / problems:** a real phone, two different networks, Firefox, Safari. The words were checked by script (different, 5 related words, not inside each other), not by a second person
**Next:** the owner plays it with the partner

---

### 0.7.0 - 2027-01-01 - Weight Game
**Added:** the eleventh game, by the owner's request and built without a stop: a clay dollhouse with 3 rooms and 192 things, 18 of them in three fill levels, drawers, cupboards and boxes that open, One Object and Combo, and a brass scale for the reveal. The real weights are made from secret numbers of both players, after both choices are locked. Five sounds in `sound.js`. `tools/weight-game-sheets.js` draws all things
**Decided while building:** see the README of the game. Each player within 2% gets the bonus point, also the one who is not closer. In Combo in one room nearly everything can be used up; then at least 4 combinations, not 4 single things, are within 25% of the target
**Not changed:** the other games, lobby, connection, saved data
**Files:** `docs/games/weight-game/`, `docs/games/registry.js`, `docs/js/shared/sound.js`, `docs/js/config.js`, `package.json`, `tools/weight-game-*.js`, `tests/games/weight-game.test.js`, `tests/e2e/{games,text-games}.js`, `GAMES.md`, `README.md`
**Tested:** `npm test` (176 pass): groups, ranges, 10,000 weights for every thing and level, 10,000 targets for each of six settings, all 72 combinations of settings, draws, time over, refresh and reconnect at every stage, nothing secret in the real messages. Browser part `weight-game`, laptop window with a phone-sized window: every thing touched on the phone size, at least 44 px, refresh of both, time over, ten rounds, turned phone, reduced motion. All sixteen parts were run together: fifteen passed, and `secret-sentence` failed once on a click in Rock Paper Scissors and passed when run again. After that run only the page of the Weight Game was changed (points in the bar wait for the scale, three things on one pan), and its part was run again. All pictures of things, rooms and fill levels were looked at
**Not tested / problems:** a real phone (also its speed), two different networks, the public broker, Firefox and Safari (the weights use only arithmetic that is the same everywhere, but this was compared only between Node.js and Chrome), sound by ear. The weights are general knowledge, not measured
**Next:** the owner plays it with the partner

---

### 0.8.0 - 2027-01-02 - Popcorn, Last Letter, Who's More Likely, Worst Advice
**Added:** the four games of `NEW_GAMES_2.md`, built one after the other. Fifteen sounds in `sound.js`; `waitingTurn` and `startClock` in `turns.js` (a clock that starts when the page shows the turn); `api.colors`
**Decided while building:** Popcorn: points are safe when the round ends, and there is no hidden moment, because a device would have to read it. Last Letter: Together is a journey of 3 minutes. Worst Advice: in Make It Worse both write at the same time for two readers. More in the README of each game. No number of the owner was changed for balance
**Fixed:** an old mistake in the connection: PeerJS sometimes says "open" twice for one connection. Then the host welcomed the guest twice, and the guest saw "You opened this lobby in another window" after a refresh and was out. `net/peer.js` now counts each connection once (`tests/peer.test.js`)
**Changed in the tests:** ten browser parts at a time; a click looks for two seconds if a moving page covers the button; the Weight Game part that touches all things has no time limit
**Files:** `docs/games/{popcorn,last-letter,more-likely,worst-advice}/`, `docs/games/registry.js`, `docs/js/net/peer.js`, `docs/js/shared/{turns,game-api,sound}.js`, `docs/js/app/game-runner.js`, `docs/js/config.js`, `package.json`, `tools/`, `tests/`, `GAMES.md`, `README.md`, `ADD_A_GAME.md`
**Tested:** `npm test` (217 pass). All twenty browser parts in one run, laptop window with a phone-sized window: the four games from beginning to end, refresh of both, time over, nothing secret early, no written answer on the server, and all fifteen games in one lobby (Popcorn, Last Letter and Worst Advice only briefly there). The balance of Popcorn with `tools/popcorn-simulation.js`. Screenshots of laptop, phone and turned phone were looked at
**Not tested / problems:** a real phone, two different networks, the public broker, Firefox and Safari, sound by ear
**Next:** the owner plays them with the partner
