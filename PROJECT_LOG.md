# Project log

> **Every agent:** read this before changing anything. After every task, correct the sections your work affects and **add an entry at the bottom of section 8**. Never delete old history. Work is not finished until this file matches the project.

The goal: a new agent can understand the project from here **without reading all the code**.

---

## 1. Project

| | |
|---|---|
| **Name** | Working title: Duo Arcade |
| **What it is** | A website where two friends connect once and play many games |
| **Website version** | 0.1.0 (in `docs/js/config.js` and `package.json`) |
| **GitHub Pages address** | https://mryellowaura.github.io/bluexyellow/ (`publicUrl` in `docs/js/config.js`), published from `main`, folder `/docs` |
| **Current task** | `PROMPT.md`: steps 1 to 3 are done. **Stopped at step 4: the owner tests with a friend on a different Wi-Fi** |

---

## 2. What exists

Status: **Planned**, **In progress**, **Playable** or **Finished**.

| Shared part | Status | Main files |
|---|---|---|
| Connection and reconnecting | Playable | `docs/js/net/`, `docs/js/lobby/` |
| Lobby and game menu | Playable | `docs/js/lobby/`, `docs/js/app/screens-lobby.js` |
| Chat and quick texts | Playable | `docs/js/chat/` |
| Temporary storage | Playable | `docs/js/storage/storage-session.js` |
| Node.js server and saving | Playable | `server.js`, `server/`, `docs/js/storage/storage-server.js` |
| Player history | Playable (first version; step 9 improves it) | `docs/js/shared/stats.js`, `docs/js/app/dialogs.js` |
| Turns, secrets, Rock Paper Scissors | Playable | `docs/js/shared/match.js`, `rps.js`, `turns.js`, `secrets.js`, `docs/js/app/rps-view.js` |
| Drawing tools | Planned | - |

| Game | Status | Version | Folder |
|---|---|---|---|
| Number Hunt | Playable | 1.0.0 | `docs/games/number-hunt/` |
| Hide & Seek Mess | Planned | - | - |
| Secret Sentence | Planned | - | - |
| Pass the Drawing | Planned | - | - |
| Paint Together | Planned | - | - |

---

## 3. How it works

**Startup.** `app/main.js` loads the storage, the game manifests, and the session of this tab. A tab with a saved session returns to its lobby; otherwise the welcome screen opens. `main.js` is the only file that connects lobby, chat and games to the page.

**Storage.** `storage/index.js` asks `/api/health`, but only on `localhost` and `127.0.0.1`, because `server.js` listens nowhere else. (On GitHub Pages this avoids a 404 line in the console.) It returns the server or the session version; both have `visit`, `profile`, `saveMatch`, `startLobby`, `label`. Name and settings: `storage/preferences.js` (localStorage). Lobby session, match and secrets: `storage/tab-memory.js` (sessionStorage).

**Connection.** Only `net/peer.js` uses PeerJS. The host's peer ID is `peerPrefix` + room code, with a saved token, so the host gets the same room after a refresh. `net/channel.js` wraps one connection: numbering, checks, 1 s ping, shared time, "lost" after 8 s of silence. `net/protocol.js` describes the envelope and splits long messages. If the broker disappears, the two players stay connected.

**Lobby.** The host owns `LobbyState` (see `lobby-base.js`) and sends a complete copy after each change. The guest checks it (`isLobbyState`) and shows it.
Screens: `waiting -> menu -> setup -> match -> results -> menu`.
Guest hello: `{version, name, seat}`. `seat` is a random ID that proves a returning guest is the same tab. Refusals: `full`, `name`, `version`, `bad`. A guest in a new tab with the same name may return, but a running match stops, because the secret was in the old tab.
Other messages: `welcome, refused, state, profile, ready, suggest, ask-stop, leave, away, end, replaced, notice, game-broke, act, ord, resync, snapshot, chat, chat-typing, chat-sync`.

**Matches.** `shared/match.js` is the heart, without page or network code. The guest sends actions (`act`); the host gives every action, also its own, a number and a time and sends it back (`ord`). Both devices process the same messages in the same order and check each move with the game's rules. The host saves a snapshot after each message. After a reconnect the guest gets the full snapshot, and lost actions are sent again (repeats are ignored). A match counts only when both devices report the same, verified winner (`$finish`).

**Games.** A game gets only `createGameApi()` (`shared/game-api.js`). `app/game-runner.js` loads it, draws the shared bar and removes it. Differences from the first draft of `ADD_A_GAME.md`: `onMessage` also receives your **own** actions, so both games change state in the same way; turns live in the game's rules (`shared/turns.js`) and are shown with `api.turns.show(turn)`; `$...` messages come from the system (list at the top of `match.js`). An error in a game stops it and returns both to the menu.

**Secrets.** `api.secret.lock/reveal`. Hash = SHA-256 of `[matchId, player, label, secret, salt]` as JSON. The own SHA-256 is synchronous, so messages cannot overtake each other. Rock Paper Scissors uses the same lock.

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
| Run the tests | `npm test`, `npm run test:browser` (needs Chrome; about one minute; five parts run at the same time) |
| One part only | `npm run test:browser -- lobby` (or `match`, `series`, `many`, `slow`, `public`) |
| Screenshots | the browser test writes them to `screenshots/` |
| Add a game | `node tools/new-game.js <game-id>`, then one line in `docs/games/registry.js` |
| Redraw the Number Hunt card | `node tools/number-hunt-card.js` |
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

**Browser localStorage:** `duo-arcade.preferences` (version 1), `duo-arcade.unsaved-matches` (results waiting for the local server).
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
| No library for browser tests | `tools/browser.js` controls the installed Chrome |

---

## 7. Known problems and ideas

**Problems:**
- Two real networks and a real phone were not tested yet (step 4 of the build order).
- Without a TURN server, some mobile and university networks cannot connect.
- Only Chrome was tested. Firefox and Safari were not.
- If the host closes the tab (not a refresh), the lobby is lost. The guest keeps waiting until they press Leave.
- The player who starts Number Hunt has a small advantage (first to find wins is **[LOCKED]**).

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
