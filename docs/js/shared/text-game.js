/**
 * The shared part of the text games: both devices keep the same state, and automatic steps happen by themselves.
 * No page code, so it can be tested. The page parts are in text-page.js.
 *
 * Messages that change nothing in the rules, and are only shown for a moment:
 *   doing {what}   what this player does now: 0 thinks, 1 writes, 2 looks. Never the text itself
 *   react {k}      a quick reaction, see REACTIONS
 *   kept {k}       somebody pressed "Keep this": 0 picture, 1 text file
 */
export const REACTIONS = ["😂", "😱", "🥹", "😏", "💛", "💙", "NO WAY", "I knew it!", "Explain yourself"];
const SOCIAL = { doing: (d) => [0, 1, 2].includes(d?.what), react: (d) => Number.isInteger(d?.k) && REACTIONS[d.k] !== undefined, kept: (d) => d?.k === 0 || d?.k === 1 };

export const both = (x) => !!x.host && !!x.guest;
export const nobody = () => ({ host: false, guest: false });
export const nothing = () => ({ host: null, guest: null });
/** The first state of every text game: the game waits until both pages are loaded, so no timer runs too early. */
export const starting = (settings) => ({ phase: "start", settings, here: nobody(), finished: nobody(), turn: null });

/**
 * The start and the end are the same in all text games.
 * @returns {object|null} the new state, or null when the message is something else
 */
export function applyShared(state, m, begin) {
  if (m.type === "here") {
    if (state.phase !== "start" || state.here[m.from]) return state;
    const here = { ...state.here, [m.from]: true };
    return both(here) ? begin({ ...state, here }, m.at) : { ...state, here };
  }
  if (m.type === "finish") {
    if (state.phase !== "end" || state.finished[m.from]) return state;
    const finished = { ...state.finished, [m.from]: true };
    return { ...state, finished, phase: both(finished) ? "over" : "end" };
  }
  return null;
}

/**
 * @param {object} api see game-api.js
 * @param {{newState:(settings:object)=>object, apply:(state:object,m:object)=>object, auto?:(o:{state:object,me:string,api:object,once:(key:string,work:()=>void)=>void})=>void}} game
 *   auto: steps that this device does by itself, such as revealing. It runs after every change, so each step uses once()
 * @param {(before:object, after:object, message:object|null)=>void} onState
 * @param {(message:object)=>void} [onSocial]
 */
export function createTextLogic(api, { newState, apply, auto }, onState, onSocial = () => {}) {
  let did = new Set(), seen = {};
  const once = (key, work) => { if (!did.has(key)) { did.add(key); work(); } };
  function changed(before, message) {
    const { state } = logic;
    api.turns.show(state.turn);
    onState(before, state, message);
    if (state.phase === "start" && !state.here[api.me.id]) once("here", () => api.send("here"));
    auto?.({ state, me: api.me.id, api, once });
  }
  const logic = {
    state: newState(api.settings),
    /** The page is ready. */
    ready() { changed(logic.state, null); },
    onMessage(m) {
      if (Object.hasOwn(SOCIAL, m.type)) {
        // At most about ten each second from one player.
        const key = m.from + m.type, fast = m.at - (seen[key] ?? 0) < 100;
        seen[key] = m.at;
        if (SOCIAL[m.type](m.data) && !fast) onSocial(m);
        return;
      }
      const before = logic.state;
      logic.state = apply(before, m);
      changed(before, m);
    },
    getState: () => logic.state,
    restore(state) {
      const before = logic.state;
      logic.state = state;
      did = new Set();
      changed(before, null);
    },
    onPause() {}, onResume() {}
  };
  return logic;
}

/** Connects a text game to the lobby. `createView(api, actions)` returns { el, update, social, result, setPaused, destroy }. */
export function createTextGame(api, game, createView) {
  let ending = false;
  const logic = createTextLogic(api, game, (before, after, message) => {
    view.update(before, after, message);
    if (after.phase !== "over" || ending) return;
    ending = true;
    api.finish(view.result(after));
  }, (m) => view.social(m));
  const view = createView(api, () => logic.state);
  return {
    mount(element) {
      element.append(view.el);
      view.update(logic.state, logic.state, null);
      // A saved match is restored right after this. Only a new one needs a start.
      queueMicrotask(() => { if (logic.state.phase === "start") logic.ready(); });
    },
    onMessage: logic.onMessage,
    onPause() { view.setPaused(true); },
    onResume() { view.setPaused(false); },
    getState: logic.getState, restore: logic.restore,
    destroy() { view.destroy(); }
  };
}
