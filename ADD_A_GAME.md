# How to add a game

Every game is a separate folder that plugs into the lobby. **Do not change the lobby, chat, network or other games to add one.** If the shared system is missing something, improve it in a general way and test every existing game again.

---

## 1. What the owner should provide

If something important is missing, ask up to 4 short questions, then begin.

```
Game name:
How it is played:
How it ends or who wins:
Turn-based, live, or creative together:
Settings the host can choose:
Art style and feeling:
```

---

## 2. Steps

1. Read `AGENTS.md`, `RULES.md` and `PROJECT_LOG.md`.
2. Run `node tools/new-game.js <game-id>` to create the folder.
3. Write the rules in the game's `README.md`. Mark the owner's rules **[LOCKED]**.
4. Build and test `rules.js` without any graphics.
5. Make a simple playable version using plain shapes, and test it with two windows.
6. **Stop and let the owner play it.** Fun comes before art.
7. Add the art, sound, animation and phone layout.
8. Add the card, and one line in `docs/games/registry.js`.
9. Complete the checks, update `PROJECT_LOG.md` and commit.

---

## 3. Game folder

```
docs/games/<game-id>/
  manifest.js      name, description, settings
  index.js         connects the game to the lobby
  rules.js         pure game rules, no page or network
  view.js          screens and input
  style.css        every rule starts with .game-<game-id>
  assets/          created for this game
  README.md        rules, art style, decisions
tests/games/<game-id>.test.js
```

**`manifest.js`**

```js
export default {
  id: "number-hunt",
  name: "Number Hunt",
  description: "Find your friend's secret number first!",
  version: "1.0.0",
  players: 2,
  type: "turns",            // "turns", "live" or "creative"
  minutes: [2, 6],
  result: "winner",         // "winner" or "team", or a function: (settings) => "winner" or "team"
  card: "./assets/card.svg",
  settings: [
    { id: "max", label: "Highest number", type: "choice",
      options: [100, 1000, 1000000], default: 100 }
  ]
};
```

An option can also be `{ value, label, group, picture }`. `group` puts options together under a heading, and `picture` is a small picture (240 x 160) in the folder of the game.

The lobby creates the card and settings screen from this file.

**`index.js`**

```js
export function createGame(api) {
  return {
    mount(element) {},           // show the game
    onMessage(message) {},       // checked action {from, type, data, at}, also your own, in the same order for both
    onPause(reason) {},          // the other player disconnected
    onResume() {},
    getState() {},               // public state for reconnecting, no secrets
    restore(state) {},
    destroy() {}                 // stop and remove everything
  };
}
```

**What `api` provides**

| Part | Use |
|---|---|
| `api.me`, `api.friend`, `api.isHost` | Player information |
| `api.colors` | `"blue"` or `"yellow"` for host and guest, only for games that show these colours |
| `api.settings` | Settings chosen by the host |
| `api.send(type, data)` | Sends a message |
| `api.random` | Shared random numbers from the match seed. **Never use it for secrets** |
| `api.turns.show(turn)` | Shows a turn and its timer. Turn order: `js/shared/turns.js`. For short times use `waitingTurn` and `startClock` from there: the clock starts when the page says `go`, so internet delay takes no time away |
| `api.rps()` | Fair Rock Paper Scissors |
| `api.secret` | Lock, reveal and check a secret. With a label for many secrets in one match: `lock(value, "word-3")`, `of(label)`, `reveal(label)`. The game gets `$lock {label}` and `$reveal {label, secret, valid}`, and its rules must ignore a reveal that comes too early |
| `api.secret.keep`, `api.secret.kept` | A draft that survives a refresh, only in this tab |
| `api.memory` | One small value for each game, in this tab until the lobby ends |
| `api.device` | Numbers that this device remembers for ever, such as a record. Text is refused |
| `api.sound`, `api.toast` | Sound and short messages |
| `api.safeArea` | Space reserved for the shared bar and chat |
| `api.finish(result)` | Ends the match and shows the results |

**Text games.** Use the shared parts, so that every text game behaves in the same way:

| File | What it gives |
|---|---|
| `js/shared/text.js` | `compare` (same, close, different), `normalize`, `cleanText` before sending, `isText` when receiving |
| `js/shared/text-game.js` | `createTextGame(api, rules, createView)`: start when both pages are ready, `auto` steps, finish |
| `js/shared/text-page.js` | Frame with status and quick reactions, fields with drafts, "Keep this", pictures with text |
| `css/text-games.css` | Their style. The game sets the colours `--tg-...` |

Test them with `tests/text-pair.js` (two devices, every sent message in `wire`). A plate or page with buttons must not move while it appears, or quick taps miss.

A game must **not**: use PeerJS, save data, change the page outside its own element, create its own chat, or keep running after `destroy()`.

---

## 4. Design questions

Answer these in the game's `README.md`:

- What will make two friends laugh, talk or surprise each other?
- What is the other player doing while waiting? If the wait is long, give them something to do.
- Can the player who goes first win too easily?
- Can a match become endless? If so, how does it end?
- How is this art style different from the existing games?
- What happens on a phone, or when someone disconnects?

---

## 5. Changing an existing game

- Read its `README.md` and history in `PROJECT_LOG.md` first.
- Keep its **[LOCKED]** rules, and keep old saved stats working.
- Increase its version number. If its messages changed, players with different versions must receive a clear warning.
- Test the changed game completely, then quickly test one round of every other game.

---

## 6. Finished when

- [ ] It appears in the menu using only its folder and one line in the registry.
- [ ] Its rules have tests, including the end of the match.
- [ ] All general checks in `RULES.md` and `GAMES.md` pass.
- [ ] The lobby remains connected after the game ends, is stopped, or crashes. A broken game must never break the lobby.
- [ ] The game adds something new, and does not look like a copy of another card.
