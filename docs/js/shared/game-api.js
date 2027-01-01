/**
 * Everything a game may use. A game never sees the network, the storage or the lobby.
 * See ADD_A_GAME.md, section 3.
 */
import { seeded } from "./random.js";
import { other } from "./turns.js";

const silent = { play() {} };

/**
 * @param {import("./match.js").Match} match
 * @param {object} [page] parts that need a browser: { names, sound, toast, hint, safeArea }
 */
export function createGameApi(match, page = {}) {
  const { names = { host: "Host", guest: "Guest" }, colors = { host: "blue", guest: "yellow" }, sound = silent, toast = () => {}, hint = () => {}, safeArea, memory = { get: () => null, set() {} }, device = { get: () => null, set() {} } } = page;
  const friend = other(match.me);
  return {
    /** id is "host" or "guest". Messages and rules use these ids. */
    me: { id: match.me, name: names[match.me] },
    friend: { id: friend, name: names[friend] },
    names,
    /** "blue" or "yellow" for host and guest: only for games that show the colours of the players. */
    colors,
    isHost: match.isHost,
    settings: Object.freeze({ ...match.meta.settings }),
    /** Sends an action. Both games, including your own, receive it in onMessage in the same order. */
    send(type, data) {
      if (!/^[a-z][a-z0-9-]{0,30}$/.test(type)) throw new Error("Bad message type: " + type);
      match.act(type, data);
    },
    /** Shared random numbers from 0 to 1. Never for secrets. */
    random: seeded(match.meta.seed),
    /** Shared time in milliseconds. */
    now: match.now,
    turns: {
      /** Shows a turn in the shared bar. When its time is over, the game receives "$timeout". Null hides it. */
      show(turn) { match.setTurn(turn); }
    },
    /** Starts Rock Paper Scissors. The game then receives "$rps". Safe to call again. */
    rps() { match.startRps(); },
    secret: {
      /** Locks a secret. Both games receive "$lock". With a label, a game can lock many, for example one per round: "word-3". */
      lock(value, label) { match.lockSecret(value, label); },
      /** Keeps a private value in this tab before it is locked, for example a text that may still change. */
      keep(value) { match.vault.set("kept", value); },
      get kept() { return match.vault.get("kept"); },
      /** This player's own secret, also after a refresh. */
      get mine() { return match.mySecret; },
      /** The same for a secret with a label. */
      of(label) { return match.secretOf(label); },
      /** Shows it to the other player. Both games receive "$reveal" with { secret, valid }. */
      reveal(label) { match.revealSecret(label); }
    },
    sound, toast,
    /** One small value that this tab keeps from match to match, until the lobby ends: get() and set(value). */
    memory,
    /** Numbers that this device remembers for ever, for example a record: get(key) and set(key, number or list of numbers). Never text. */
    device,
    /** Writes one short sentence in the shared bar: what to do now. */
    hint,
    /** Pixels at each edge that shared controls cover. */
    get safeArea() { return safeArea?.() ?? { top: 0, right: 0, bottom: 0, left: 0 }; },
    /** Ends the match. The results appear when both devices have called this. */
    finish(result) { match.finish(result); }
  };
}
