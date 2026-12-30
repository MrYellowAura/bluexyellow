/** Hide & Seek Mess on the page: the picture with zoom, the selected object, clues and the final flight. */
import { h, fill, drawing, nameOf, inText } from "../../js/shared/dom.js";
import { createZoom } from "../../js/shared/zoom.js";
import { other } from "../../js/shared/turns.js";
import { WIDTH, HEIGHT } from "./layout.js";
import { paintScene, paintOne, createFinder } from "./paint.js";
import { HEAT, HINT_EVERY } from "./rules.js";
import { MAPS } from "./maps.js";

const SIGN = ["❄", "◇", "◆", "▲", "★"];          // the sign and the word say the same as the colour
/** The magnifying glass that watches you. */
const buddy = () => drawing(`<svg class="hs-buddy" viewBox="0 0 64 64" width="58" height="58" aria-hidden="true"><g fill="none" stroke-linecap="round"><path stroke="#4b2f35" stroke-width="13" d="M43 43l12 12"/><path stroke="#ec5a52" stroke-width="7" d="M43 43l12 12"/></g><circle cx="27" cy="27" r="23" fill="#ffd152" stroke="#4b2f35" stroke-width="3"/><circle cx="27" cy="27" r="16.5" fill="#d9f2fb" stroke="#4b2f35" stroke-width="2.5"/><g class="hs-eyes"><circle cx="21" cy="26" r="3.4" fill="#33232e"/><circle cx="33" cy="26" r="3.4" fill="#33232e"/><circle cx="20" cy="25" r="1.2" fill="#fff"/><circle cx="32" cy="25" r="1.2" fill="#fff"/></g><path fill="none" stroke="#33232e" stroke-width="2" stroke-linecap="round" d="M24 32q3 3 6 0"/><circle cx="16.5" cy="31.5" r="2.3" fill="#ff9fa8"/><circle cx="37.5" cy="31.5" r="2.3" fill="#ff9fa8"/></svg>`);
const answerText = (l) => (l.found ? "Found!" : l.heat !== null ? HEAT[l.heat] + "!" : "Not here.");

/** @param {object} api @param {import("./layout.js").Scene} scene @param {{hide:(id:number)=>void, look:(id:number)=>void}} actions */
export function createView(api, scene, actions) {
  const me = api.me.id, friend = api.friend.id;
  const timers = new Set();
  const later = (ms, work) => { const t = setTimeout(() => { timers.delete(t); work(); }, ms); timers.add(t); };
  let state = null, chosen = null, sent = null, paused = false, stopped = false, finder = null, showHome = false, closing = null;

  const marks = h("div.hs-marks"), picked = h("div.hs-picked");
  const world = h("div.hs-world", {}, marks, picked);
  const zoom = createZoom(world, { width: WIDTH, height: HEIGHT, max: 2.4, label: MAPS[scene.map].name, tap: (x, y) => select(finder?.near(x, y, Math.min(60, 20 / zoom.scale)) ?? null) });
  const news = h("p.hs-news", { role: "status", hidden: true });
  const hints = h("ul.hs-hints", { hidden: true, "aria-label": "Secret hints" });
  const panel = h("div.hs-panel");
  const el = h("div.hs-page", { class: "hs-" + scene.map }, zoom.el, h("div.hs-top", {}, news, hints), panel);

  paintScene(scene, () => stopped).then((picture) => {
    if (stopped) return;
    world.prepend(picture);
    finder = createFinder(scene);
    loading.remove();
    draw();
  });
  const loading = h("p.hs-loading", { role: "status" }, buddy(), "Making a mess…");
  el.append(loading);

  const canHide = () => state.phase === "hide" && !state.locked[me] && sent !== "hide";
  const canLook = () => state.phase === "search" && state.turn.player === me && state.waiting === null && sent !== state.turn.number;
  const tried = (id) => state.looks.some((l) => l.by === me && l.item === id);
  const item = (id) => scene.items[id];

  function select(id) {
    if (!state || !["hide", "search"].includes(state.phase) || (state.phase === "hide" && !canHide())) return;
    if (id !== null && id === chosen) return confirm();
    chosen = id;
    api.sound.play(id === null ? "click" : "tap");
    draw();
  }
  function confirm() {
    if (paused || chosen === null) return;
    if (canHide()) { sent = "hide"; actions.hide(chosen); api.sound.play("whoosh"); chosen = null; }
    else if (canLook() && !tried(chosen)) { sent = state.turn.number; actions.look(chosen); api.sound.play("whoosh"); }
    draw();
  }

  /** Puts something at an object. It keeps its size when the picture is zoomed. */
  const pin = (id, className, ...children) => {
    const p = h("div.hs-pin", { class: className }, children);
    p.style.left = item(id).x + "px"; p.style.top = item(id).y + "px";
    return p;
  };
  function lift(id, box, className = "") {
    const c = paintOne(item(id), scene.map);
    c.className = "hs-lifted " + className;
    c.style.left = item(id).x - c.width / 2 + "px";
    c.style.top = item(id).y - c.height / 2 + "px";
    box.append(c);
  }
  const lookPin = (l, own) => pin(l.item, `hs-look hs-heat-${l.found ? "found" : l.heat ?? "none"} ${own ? "" : "hs-theirs"}`, h("span", {}, l.found ? "★" : l.heat !== null ? SIGN[l.heat] : "✕"));

  let pickedKey = "";
  function draw() {
    if (!state) return;
    const s = state, searching = s.phase === "search";
    const home = api.secret.mine;
    // Marks: my own looks. At the end everybody's.
    if (s.phase !== "over") fill(marks, s.looks.filter((l) => l.by === me).map((l) => lookPin(l, true)), showHome && home !== null && pin(home, "hs-home", h("span", {}, "You")));
    const key = `${chosen} ${s.phase}`;
    if (key !== pickedKey) { pickedKey = key; fill(picked); if (chosen !== null) lift(chosen, picked, "hs-wiggle"); }

    const facts = s.looks.filter((l) => l.by === me && l.fact).map((l) => l.fact);
    hints.hidden = !facts.length || s.phase === "over";
    fill(hints, facts.map((f) => h("li", {}, f)));

    if (s.phase === "over") return;
    const mine = canLook(), wrong = chosen !== null && searching && tried(chosen);
    const homeButton = home !== null && h("button.button.hs-small", { type: "button", "aria-pressed": String(showHome), onclick: () => { showHome = !showHome; if (showHome) zoom.fly(item(home).x, item(home).y, 0.7, 600); draw(); } }, showHome ? "Hide my place" : "Where am I?");
    if (chosen !== null) {
      const preview = paintOne(item(chosen), scene.map, 0.42);
      const ask = s.phase === "hide" ? "Hide in the " : wrong ? "You already looked in the " : mine ? "Look in the " : "You want to look in the ";
      fill(panel, h("div.hs-choice", {}, preview, h("p", { role: "status" }, ask, h("strong", {}, item(chosen).design.name), wrong || (searching && !mine) ? "." : "?")),
        h("div.hs-buttons", {}, h("button.button", { type: "button", onclick: () => select(null) }, "Cancel"),
          (s.phase === "hide" || (mine && !wrong)) && h("button.button.primary.hs-go", { type: "button", disabled: paused || !finder, onclick: confirm }, s.phase === "hide" ? "Hide here" : "Look here")));
    } else {
      const text = s.phase === "hide" ? (canHide() ? "Tap one object to hide in it." : ["You are hidden! Waiting for ", nameOf(api.friend.name), "…"])
        : !searching ? "Get ready…" : s.waiting !== null ? "Looking…" : mine ? ["Where is ", nameOf(api.friend.name), "? Tap an object."] : ["Look around while ", nameOf(api.friend.name), " searches for you."];
      fill(panel, h("div.hs-choice", {}, buddy(), h("p", { role: "status" }, text)), homeButton);
    }
    api.hint(s.phase === "hide" ? (canHide() ? "Choose an object to hide in." : "Your friend is still hiding.")
      : !searching ? "" : s.waiting !== null ? "Looking…"
      : mine ? (s.settings.clues === "hints" ? `Find your friend. Next hint after ${HINT_EVERY - (s.looks.filter((l) => l.by === me).length % HINT_EVERY)} wrong.` : "Find your friend's hiding place.") : "Your friend is searching for you.");
  }

  function tell(...text) {
    clearTimeout(closing);
    news.hidden = false;
    fill(news, text);
    news.classList.remove("hs-new"); void news.offsetWidth; news.classList.add("hs-new");
    closing = setTimeout(() => { news.hidden = true; }, 6000);
  }
  /** Sound and messages for something that just happened. */
  function react(before, after, message) {
    if (!message || after === before) return;
    if (message.type === "$lock" && message.from !== me) tell(nameOf(api.friend.name), " is hidden.");
    if (message.type === "$timeout") tell(before.turn.player === me ? "Your time is over." : [nameOf(api.friend.name), " was too slow."]);
    if (message.type !== "answer") return;
    const l = after.looks.at(-1), own = l.by === me;
    chosen = own ? null : chosen;
    const answer = h("strong", { class: `hs-word hs-heat-${l.found ? "found" : l.heat ?? "none"}` }, answerText(l));
    tell(own ? ["The ", item(l.item).design.name, ": ", answer, l.fact && [" ", h("em", {}, l.fact)]] : [nameOf(api.friend.name), " looked in the ", item(l.item).design.name, ": ", answer, l.fact && " They got a secret hint."]);
    if (l.found) api.sound.play("found"); else if (l.heat !== null) api.sound.play("heat", l.heat); else api.sound.play("down");
    if (!own) { const p = lookPin(l, false); p.classList.add("hs-flash"); later(0, () => world.append(p)); later(3200, () => p.remove()); }
  }

  /** The camera visits both hiding places, then every look is shown. @param {() => void} done */
  function ending(done) {
    const { winner, secrets, looks } = state;
    const loser = other(winner);
    chosen = null; pickedKey = "";
    fill(picked); fill(marks); news.hidden = true;
    const visit = (who) => {
      if (secrets[who] < 0) return;
      const t = item(secrets[who]);
      zoom.fly(t.x, t.y, Math.min(1, 170 / t.size), 1100);
      later(900, () => { lift(secrets[who], picked, "hs-wiggle"); picked.append(pin(secrets[who], "hs-name hs-" + who, h("span", {}, nameOf(api.names[who])))); api.sound.play("found"); });
      fill(panel, h("p", { role: "status" }, nameOf(api.names[who]), " was hiding in the ", h("strong", {}, t.design.name), "."));
    };
    let finished = false;
    const end = () => { if (finished) return; finished = true; fill(panel, h("p", {}, "One moment…")); done(); };
    api.hint("Look at both hiding places.");
    later(500, () => visit(loser));
    later(3900, () => visit(winner));
    later(7300, () => {
      zoom.fly(WIDTH / 2, HEIGHT / 2, 0, 900);
      fill(marks, looks.map((l) => pin(l.item, `hs-step hs-by-${l.by}`, h("span", {}, looks.filter((o) => o.by === l.by).indexOf(l) + 1))));
      fill(panel, h("p", {}, "Every look: ", h("b.hs-key.hs-by-host", {}, nameOf(api.names.host)), " ", h("b.hs-key.hs-by-guest", {}, nameOf(api.names.guest))),
        h("button.button.primary", { type: "button", onclick: end }, "Show the result"));
    });
    later(16000, end);
  }

  return {
    el,
    update(before, after, message) {
      state = after;
      if (!message) { sent = null; chosen = null; }
      react(before, after, message);
      draw();
    },
    ending,
    setPaused(value) { paused = value; draw(); },
    destroy() { stopped = true; clearTimeout(closing); for (const t of timers) clearTimeout(t); zoom.destroy(); el.remove(); }
  };
}
