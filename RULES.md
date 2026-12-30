# Rules and standards

For **every agent and every task** in this project.

---

## 1. Core rules [LOCKED]

1. Players connect **once** and stay connected between games.
2. The lobby ends only when the host ends it, or both players leave.
3. The host chooses the games.
4. **The Node.js and GitHub Pages versions use the same website files.** Only storage differs.
5. The GitHub Pages version works with static files only.
6. Every asset is created in this project: pictures, icons, animations, sounds and music.
7. Games may use different art styles, and should not all look alike.
8. The chat stays at the top right, can be opened and closed, and includes quick texts.
9. The website is made to grow. Adding a game must not require changing the lobby or another game.
10. `PROJECT_LOG.md` is updated after every task.
11. **Every game can be played with only text inside the game.** The couple may not be on a call. Never require a voice, microphone, camera or another app, and do not depend on the chat. The other player's status ("is writing", "is ready") is visible, but never unfinished secret text.

### Name, colours and roles [LOCKED]

Details are in `BRAND.md`.

- The website is called **Sunflowers and Dolphins**. It is made for a couple.
- The girl is **Blue** with the **dolphin**. The boy is **Yellow** with the **sunflower**.
- Colours: blue `#4A9FE0`, light blue `#DCEFFC`, deep blue `#1F3F66`, yellow `#FFC93C`, light yellow `#FFF5D6`, warm brown `#6B4A1E`, cream `#FFFCF3`.
- The host chooses a colour when creating the lobby, and the guest gets the other one. Both can never have the same.
- In the lobby a player can ask to swap, and the other must accept. No swap during a game.
- Always show the symbol with the colour. Text on blue or yellow is dark, never white.
- Stats are saved by username, not by colour.
- The theme is only for the website. It never changes a game.

---

## 2. How to work

1. Read `AGENTS.md` and the documents it names.
2. Say in a few lines what you will change.
3. Make the smallest working version, then polish.
4. Test it with **two browser windows**, and look at screenshots.
5. Update `PROJECT_LOG.md`, then commit.

- Build only what was requested. Put other ideas in the log.
- Fix problems in the shared system once, not separately in each game.
- Never leave placeholders, or claim a test you did not run.
- Ask before changing **[LOCKED]** rules, deleting player data, or adding a library.

---

## 3. Code

```
AGENTS.md  RULES.md  BRAND.md  PROMPT.md  GAMES.md  ADD_A_GAME.md  PROJECT_LOG.md  README.md
server.js                Node.js version
package.json
data/                    saved players, ignored by Git
docs/                    THE WEBSITE, used by both versions
  index.html
  css/
  brand/                 logo and icons, written by tools/brand.js
  js/brand/              the drawings of the brand
  js/app/                start, screens, settings
  js/net/                connection, messages, reconnecting
  js/lobby/              lobby and player profiles
  js/chat/
  js/storage/            storage-session.js, storage-server.js
  js/shared/             turns, secrets, rock paper scissors, drawing tools, timers, sound
  games/registry.js      list of games
  games/<game-id>/       everything for one game
  vendor/                PeerJS, exact version
tests/
tools/                   asset scripts, new-game script, screenshots
```

- HTML, CSS and modern JavaScript modules. **No build step and no framework.** Three.js or similar may be proposed for a future game, but ask first.
- Use only relative paths, because GitHub Pages runs from a subfolder.
- PeerJS is the only required library. Keep a fixed version in `docs/vendor/`.
- One clear job per file. Describe message and data formats with JSDoc.
- Game rules are pure functions that work without the page or the network, so they can be tested.
- Load each game only when it is chosen.

---

## 4. Network

- All messages go through the shared network layer. **Games never use PeerJS directly**, and never close the connection.
- Every message has: protocol version, lobby ID, game ID, match ID, sender, number and type. Ignore messages from an old match, and ignore repeats.
- The host controls the lobby: chosen game, settings, start and stop.
- Each game has one clear source of truth for turns and results. Both devices check every move.
- After a reconnect, restore the full game state, not only the latest message.
- Keep messages small. Send drawings as **lines, not pictures**, in small groups about 20 to 30 times per second.
- For drawings, give every line a unique ID and a shared order, so both canvases end up identical.
- Timers use a shared time offset. A short delay in one connection must not steal a player's time.

---

## 5. Secrets and fairness

The host is also a player, so **the host's browser must not receive the guest's secret early**, and the reverse.

Use this shared method for Rock Paper Scissors, hidden objects, sentences and numbers:

1. **Lock:** the player's device sends `SHA-256(match ID + player + secret + random salt)`. The salt is at least 128 bits, because short secrets are otherwise easy to guess.
2. **Play:** the secret stays on its owner's device, which automatically answers each guess.
3. **Reveal:** at the end, both send the secret and salt.
4. **Check:** the other device checks the lock **and every answer given** during the game.

- If the check fails, show "This match could not be verified" and do not save it.
- Never put a secret into logs, the page's code or chat.
- Keep the secret in `sessionStorage` during a match, so a refresh does not lose it.
- A game can lock several secrets with a label (`api.secret.lock(value, label)`). The game's rules decide when a label may be revealed, and ignore it earlier.
- Do not claim that this stops every form of cheating.

---

## 6. Security and privacy

**In the browser**
- Treat everything from the other player as untrusted. Check type, size, range, turn and message rate.
- Show names, chat and sentences with `textContent`, **never** `innerHTML`.
- Use a strict Content Security Policy. Never run code received from the other player.

**On the Node.js server**
- Listen only on `127.0.0.1`.
- Accept only the expected `Host` and `Origin`, and require a custom header for changes, so other websites cannot use the local server.
- Limit request size, check all data, and never build file paths from usernames. Use a safe hash as the key.
- Never serve `data/` or files outside `docs/`.

**Privacy**
- Written answers never go to the server and never to `localStorage`. A device may remember only numbers (`api.device`).
- Personal questions always have **Skip**, without a reason, a penalty or a message about who pressed it.
- Kurdish text written by an agent is listed in `KURDISH_REVIEW.md` until the owner has checked it.
- Save only what the stats need. Do not save chat, IP addresses or secrets.
- Each player receives only their own history and their shared record.
- Never commit player data, passwords or TURN credentials to GitHub.

---

## 7. Design

- **Lobby:** one consistent friendly style. **Games:** each has its own art style, described in its `README.md`.
- Shared parts stay in the same place in every game: player names, turn, timer, rules, exit and chat.
- It must always be obvious **whose turn it is and what to do next**.
- Give instant feedback for every action, with small sounds and animations. Keep important information clearer than decoration.
- Support 360 px phones up to large screens, touch, mouse and keyboard.
- Touch areas are at least 44 px, text has good contrast, and colour is never the only signal.
- Respect reduced motion and mute. Sound starts only after a click.
- Support right-to-left text in names, chat and player writing.

**Original assets**
- Draw with SVG, Canvas or CSS, and create sounds with WebAudio. Other generation tools, such as Blender scripts, are allowed if the script is kept in `tools/`.
- Do not copy characters, logos, artworks, sounds or layouts from other games or websites.
- System fonts and device emoji are allowed. Do not add downloaded fonts.

---

## 8. Performance

| Item | Limit |
|---|---|
| First page, without games | 500 KB |
| One game, before its large assets | 1.5 MB |
| Lobby ready on a normal connection | 3 seconds |
| Drawing and animation | 60 fps on an ordinary laptop, at least 30 on a mid-range phone |
| Response to your own action | Under 100 ms |

- Leaving a game must stop its timers, animations, sounds and listeners. Playing 20 games in a row must not make the site slower.
- Load large art only when needed.

---

## 9. Data changes

- Every saved file has a version number.
- When the format changes, add an automatic upgrade and make a backup first. **Never lose existing player history.**
- Removing a game must not break old stats.

---

## 10. Checks before finishing

- [ ] `npm test` passes, and new rules have tests
- [ ] Tested with two browser windows, with one from the static version and one from the Node.js version
- [ ] Lobby stays connected before, during and after the game
- [ ] Refresh, disconnect, slow connection and repeated clicking were tested
- [ ] No console errors
- [ ] Screenshots of laptop and phone were looked at and corrected
- [ ] Existing games still work
- [ ] The website version was increased
- [ ] `PROJECT_LOG.md` is updated and the work is committed

The local tests can use a local PeerJS server. Say clearly if the public broker or two real networks were not tested.
