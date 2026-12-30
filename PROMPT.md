# Task 1: build version 1 of the website

You are a senior web game developer and interface designer. Build a complete, polished website where **two friends connect peer to peer and play games together**, with a card menu like a casual games portal.

Read `AGENTS.md`, `RULES.md` and `PROJECT_LOG.md` first. The five games are described in `GAMES.md`.

- **[LOCKED]** comes from the owner. Ask before changing it.
- **[DEFAULT]** fills a gap. Build it as written, and keep it easy to change.

---

## 1. The experience [LOCKED]

1. Both players enter a username.
2. One **hosts** and gets a room code. The other **joins** with it.
3. After connecting, the website becomes a **menu of game cards**.
4. The **host chooses** a game and its settings, and both play.
5. After the game, both return to the menu, **still connected**.
6. The connection ends only when **the host ends it, or both players leave**.

---

## 2. Two versions, one website [LOCKED]

| | **GitHub Pages version** | **Node.js version** |
|---|---|---|
| **For** | Everyone, including the friend | The owner's laptop |
| **Runs from** | Static files only | `node server.js` |
| **Website and games** | Exactly the same files | Exactly the same files |
| **Saves player stats** | No, only for the current lobby | Yes, on the owner's laptop |

**How they work together**

```
Owner's browser  <--- peer to peer --->  Friend's browser
http://localhost:3000                    https://name.github.io/repo/
      |
      v
Node.js server on the owner's laptop -> saves usernames and stats
```

- The friend opens the **GitHub Pages** website. The owner opens the **local Node.js** website and hosts. They can still connect, because both contain the same code.
- The friend never connects to the owner's Node.js server. The owner's **browser** receives the friend's username and asks the local server for that player's history.
- The website detects the local server at startup by calling `/api/health`. If it is missing, it uses temporary storage without showing an error.
- **All storage goes through one file with two versions:** `storage-session.js` and `storage-server.js`. No other code may know which one is active.
- Only the **host** saves results. Show a small "Saving is on" or "This session only" label.

**[DEFAULT]** The GitHub Pages version keeps the username and settings in `localStorage`, but not player history.

---

## 3. Connection and lobby

Use **PeerJS** (WebRTC), its free public broker and STUN. No domain is needed.

**Joining**
- Room codes have 6 characters without confusing ones (no 0/O or 1/I). Provide **Copy code** and **Copy invite link**. The invite link opens the GitHub Pages address, which is set in the config, even when the host uses localhost.
- Exactly **2 players** for now. A third person sees "This lobby is full".
- Both players need different usernames in the same lobby.
- Compare versions when connecting. If they differ, ask the player with the older version to refresh.

**Lobby states**

| Event | What happens |
|---|---|
| Game finishes, or the host stops it | Both return to the menu, still connected |
| Guest leaves or loses connection | The lobby stays open. The guest can rejoin with the same code |
| Host refreshes or loses connection | The guest sees "Waiting for host...". The host returns to the same lobby automatically |
| Host presses **End lobby** | Ask to confirm, then close it for both |
| Both players are gone | The lobby ends |

- If a player disconnects during a game, **pause it**. Continue from the same state when they return. The host may also stop the game and go back to the menu.
- Show connection quality and ping.
- Give clear messages for a wrong code, a blocked network and an unavailable broker.
- Keep `iceServers` in the config with an explanation, because some mobile and university networks need a **TURN** relay.

---

## 4. Main screens

1. **Welcome:** username, Host, Join, and a short explanation.
2. **Waiting room:** large code, copy buttons and a small animation.
3. **Lobby menu:** colourful game cards, both players, their score together and each player's history.
4. **Game setup:** the host changes settings, and the guest sees them live. Both press **Ready**.
5. **Game screen:** the game, with a slim shared bar for names, turn, timer, rules, sound and exit.
6. **Results:** winner or finished artwork, then **Play again**, **Change settings** or **Back to games**.
7. **Player profile:** history and stats.
8. **Settings:** sound, music, reduced motion, text size, theme.

**Game cards** show original artwork, name, short description, type, length and a small animation when hovered. The host can select them. The guest can press **Suggest**, which shows a small hand on the card for the host.

**Look [DEFAULT]:** friendly, modern and slightly playful, with large rounded cards on a calm background. The lobby has its own consistent style, while **each game may look completely different**.

Everything works on laptops, tablets and phones.

---

## 5. Chat [LOCKED]

- A chat button is always at the **top right**, on every connected screen and in every game. It opens and closes the chat.
- It looks professional: clear message bubbles, names, times, grouped messages, an unread number and a "typing" sign.
- **Quick texts:** `Hi!`, `Your turn`, `Good move!`, `Haha`, `Wait a moment`, `One more?`, `Good game!`, `Sorry!`. Players can add up to 6 of their own.
- A small emoji panel using the device's own emoji.
- **[DEFAULT]** On small screens it opens as a panel at the bottom, and it must not cover important game controls. It never pauses a game.
- Typing in the chat must not trigger game shortcuts.
- Messages can have up to 300 characters. Support right-to-left languages such as Kurdish and Arabic with `dir="auto"`.
- Messages stay for the whole lobby, and are **not saved** to disk.
- Give every game a "reserved area", so nothing important is placed under the chat button.

---

## 6. Usernames and history

**[LOCKED]** The Node.js version saves usernames and stats on the owner's laptop. A player who returns with the same username sees their history in the lobby.

**[DEFAULT]**
- Usernames have 2 to 20 characters and may use any language. `Miss Blue` and ` miss blue ` count as the same player.
- Save: first and last visit, matches, wins, losses, draws, team games finished, best win streak, and results for each game and against each opponent.
- The guest receives only their own history and the shared record with the host.
- There is no password, so **anyone who types a name can see that name's stats**. Say this in the README. Keep the code ready for an optional PIN later, but do not build it now.
- Do not count a match that both players did not finish.

---

## 7. Node.js server

- Plain Node.js with **no required packages**. Start with `npm start`, then open `http://localhost:3000`.
- Listen only on `127.0.0.1`, so other people on the network cannot reach it.
- Serve the shared website and a small API:

| Request | Purpose |
|---|---|
| `GET /api/health` | Confirms the server and its version |
| `GET /api/players/:key` | Player history |
| `POST /api/matches` | Saves one finished match |
| `GET /api/export` | Downloads a backup |

- Store readable JSON files in `data/`, which Git ignores. Write to a temporary file and then rename it, so a crash cannot destroy data. Keep the last 5 backups.
- Each match has a unique ID, so it can never be counted twice.
- Follow the security rules in `RULES.md`, section 6.

---

## 8. Games in version 1

`GAMES.md` describes all five:

| Order to build | Game | Type |
|---|---|---|
| 1 | **Number Hunt** | Turn-based guessing |
| 2 | **Hide & Seek Mess** | Turn-based searching |
| 3 | **Secret Sentence** | Turn-based word game |
| 4 | **Pass the Drawing** | Creative, together |
| 5 | **Paint Together** | Creative, live together |

Number Hunt comes first because it is the simplest way to prove that the connection, turns, secrets, results and saving all work.

---

## 9. Build order

1. Website structure, storage choice, Node.js server and tests
2. Welcome, connection, lobby, reconnecting and chat
3. Game system from `ADD_A_GAME.md`, with **Number Hunt**
4. **Stop here.** The owner tests it with a friend on a different Wi-Fi
5. Hide & Seek Mess
6. Secret Sentence
7. Pass the Drawing
8. Paint Together: first the system with **8 paintings**, then stop for approval before making all 128
9. History screens, sounds, polish, phone layout and accessibility
10. Full testing, README and `PROJECT_LOG.md`

A new game must not be started while an earlier one is broken.

---

## 10. Finished when

- [ ] A browser on the GitHub Pages files can connect to a browser on the Node.js version.
- [ ] Two players can play every game in a row, in any order, **without reconnecting**.
- [ ] Refreshing or disconnecting either player works in the lobby and during every game.
- [ ] The lobby ends only as described in section 3.
- [ ] A returning username shows its history in the Node.js version.
- [ ] The GitHub Pages version works fully without a server and from a subfolder.
- [ ] The website files are identical in both versions.
- [ ] The chat works on every connected screen and in every game.
- [ ] Every checklist in `RULES.md` and `GAMES.md` is complete.

**Report:** how to start both versions, what was tested, what could **not** be tested (such as two real networks), known problems and the next step.

**README must explain:** GitHub Pages setup (**Settings > Pages > Deploy from a branch > `/docs`**), running the Node.js version, playing with a friend, backing up data and adding a TURN server.
