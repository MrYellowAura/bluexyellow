# Sunflowers and Dolphins

![Sunflowers and Dolphins](docs/brand/logo.svg)

*Two hearts, one playground.*

**▶ Play it here: https://mryellowaura.github.io/bluexyellow/**

A website for a couple: connect once and play many games together. The connection stays open between games. She is **Blue** with the dolphin, he is **Yellow** with the sunflower.

| Game | What you do |
|---|---|
| **Number Hunt** | Find your friend's secret number first |
| **Hide & Seek Mess** | Hide in one of many objects, and find your friend (25 pictures) |
| **Secret Sentence** | Uncover your friend's sentence, letter by letter |
| **Pass the Drawing** | Draw, swap, and continue what your friend began |
| **Paint Together** | Paint one picture together, live and step by step; some paintings have one part for each of you |
| **Same Brain** | Two words become one clue, until you both write the same word |
| **Poisoned Cupcake** | Poison one cupcake, smile, and let your friend choose |
| **Two Lies, One Us** | Write two lies and one truth, and find your friend's true one |
| **Finish My Sentence** | The notebook begins 256 sentences. You two write the endings |
| **Don't Say It** | Choose a secret word and describe it without its 5 related words. 1000 words |
| **Weight Game** | Find something in a clay house that weighs just as much as the target. 192 things |
| **Popcorn** | Add 1, 2 or 3 pieces, and do not be the one who makes the bowl overflow |
| **Last Letter** | Every word starts with the last letter of the word before, and the train grows. English only |
| **Who's More Likely** | Me or you? Vote in secret on 128 statements |
| **Worst Advice** | Write the worst advice for 128 silly problems, and get a magazine cover |

Same Brain to Don't Say It are played only with text, in Kurdish Sorani, English or both. No game needs a call.

## Start it on your laptop (Node.js version)

You need Node.js 20 or newer. There is nothing to install.

```
npm start
```

Open **http://localhost:3000**. Your player history is saved in the `data/` folder. Another port: `PORT=3001 npm start`.

## Put it on GitHub Pages (for your partner)

1. Create a repository on GitHub and push this project to it. `data/` is ignored, so your player history is not uploaded.
2. On GitHub, open **Settings > Pages > Deploy from a branch**, choose your branch and the **`/docs`** folder, and save.
3. After a minute or two your website is at `https://<name>.github.io/<repository>/`.
4. Write that address in `docs/js/config.js` as `publicUrl`, then commit and push again. **Copy invite link** then works from your laptop too.

This project is already set up: it is published from the branch `main` at https://mryellowaura.github.io/bluexyellow/

Both versions use exactly the same files in `docs/`. After a change, push it, so you and your partner have the same version. The website tells you when the versions differ.

## Play with your partner

1. **You:** open http://localhost:3000, enter a username, choose Blue or Yellow, press **Host a lobby**.
2. Send your partner the code or the invite link.
3. **Your partner:** opens the GitHub Pages website, enters a username and the code, presses **Join**, and gets the other colour. You can ask to swap in the lobby.
4. You choose a game. When both are ready, it starts.

If someone refreshes or loses the connection, the lobby waits and the game pauses. Only **End lobby** closes it for both.

You may both use GitHub Pages. Then the history lasts only for that lobby.

## Usernames are not protected

There is no password. **Anyone who types a name can see that name's history** when they join you, and results are added to that name. `Miss Blue` and ` miss blue ` are the same player.

## Back up your data

- Open http://localhost:3000/api/export to download one backup file, or copy the `data/` folder.
- To restore: stop the server, put the backup file in `data/` with the name `players.json`, and start again.
- The server also keeps the last 5 daily copies in `data/backups/`.

## If the connection is blocked: TURN

Most home networks work. Some mobile and university networks block direct connections, and the website says so. A **TURN** server passes the data on in that case.

1. Get one from a TURN provider, or run your own (for example with *coturn*).
2. Add it to `iceServers` in `docs/js/config.js`; an example is in the file.

That file is public. Use credentials that expire or have a small limit, and never your main password.

## Tests

| Command | What it does |
|---|---|
| `npm test` | Rules, secrets, reconnecting, storage and server |
| `npm run test:browser` | Two real Chrome windows, one per version. About two minutes. Pictures go to `screenshots/` |
| `npm run test:browser -- public` | One match through the real public broker |

To try it alone: run `npm start`, `npm run static` and `npm run broker` in three terminals. Then open `http://localhost:3000/?broker=local` and `http://duo.localhost:4000/repo/?broker=local`.

PeerJS 1.5.5 (MIT licence) is included in `docs/vendor/`.
