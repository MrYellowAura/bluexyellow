/** Number Hunt on the page: garden, number line, keypad and both guess lists. */
import { h, fill, drawing, nameOf, inText } from "../../js/shared/dom.js";
import { randomInt } from "../../js/shared/random.js";
import { scene } from "./art.js";
import { MIN, isInRange, possible } from "./rules.js";
import { other } from "../../js/shared/turns.js";

const show = (n) => n.toLocaleString("en-US");
const SIGN = { higher: "↑", lower: "↓", correct: "★" };
const WORD = { higher: "Higher!", lower: "Lower!", correct: "You found it!" };

/**
 * @param {object} api
 * @param {{ choose:(n:number)=>void, guess:(n:number)=>void }} actions
 */
export function createView(api, actions) {
  const { max } = api.settings;
  const me = api.me.id, friend = api.friend.id;
  const timers = new Set();
  const later = (ms, work) => { const t = setTimeout(() => { timers.delete(t); work(); }, ms); timers.add(t); };
  let state = null, sent = null, secretShown = true, paused = false;

  // ---- garden ----
  const garden = drawing(scene(me));
  const creatures = { [me]: garden.querySelector(".nh-" + me), [friend]: garden.querySelector(".nh-" + friend) };
  const mounds = { [me]: garden.querySelector(".nh-mine"), [friend]: garden.querySelector(".nh-theirs") };
  const bubbles = { [me]: h("div.nh-bubble.nh-from-left.nh-over-" + me, { hidden: true }), [friend]: h("div.nh-bubble.nh-from-right.nh-over-" + friend, { hidden: true }) };
  const MOODS = ["nh-up", "nh-down", "nh-dig", "nh-happy", "nh-sad", "nh-excited"];
  const mood = (who, name) => { creatures[who].classList.remove(...MOODS); if (name) { void creatures[who].getBoundingClientRect(); creatures[who].classList.add(name); } };
  const say = (who, text) => { bubbles[who].hidden = !text; fill(bubbles[who], text); };

  // ---- entering a number ----
  const label = h("label.nh-label", { htmlFor: "nh-number" });
  const touch = matchMedia("(pointer: coarse)").matches;
  // The own keypad is used on touch screens, so the phone's keyboard does not cover the garden.
  const input = h("input.nh-number", { id: "nh-number", autocomplete: "off", inputMode: touch ? "none" : "numeric", maxLength: 13, oninput: () => clean() });
  const warning = h("p.nh-warning", { role: "status" });
  const main = h("button.nh-go", { type: "submit" });
  const lucky = h("button.nh-key.nh-lucky", { type: "button", onclick: () => { api.sound.play("click"); set(String(MIN + randomInt(max))); } }, "Pick one for me");
  const key = (text, name, work) => h("button.nh-key", { type: "button", "aria-label": name, onclick: () => { api.sound.play("click"); work(); } }, text);
  const digit = (d) => key(d, d, () => set(input.value.replace(/\D/g, "") + d));
  const pad = h("div.nh-pad", {}, [..."123456789"].map(digit), key("⌫", "Delete", () => set(input.value.replace(/\D/g, "").slice(0, -1))), digit("0"), main);
  const form = h("form.nh-form", { onsubmit: (e) => { e.preventDefault(); submit(); } }, label, input, warning, pad, lucky);
  const wait = h("div.nh-wait", { role: "status" });

  const value = () => (input.value ? Number(input.value.replace(/\D/g, "")) : NaN);
  function set(text) { input.value = text; clean(); }
  function clean() {
    const digits = input.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 10);
    input.value = digits ? show(Number(digits)) : "";
    check();
  }
  function check() {
    const n = value();
    const ok = isInRange(n, max);
    let text = "";
    if (input.value && !ok) text = `Use a number from ${MIN} to ${show(max)}.`;
    else if (ok && state?.phase === "play") {
      const { low, high } = possible(state.guesses[me], max);
      if (n < low || n > high) text = "Earlier answers already rule this number out.";
    }
    warning.textContent = text;
    main.disabled = !ok || paused || !canEnter();
  }
  const canEnter = () => state.phase === "choose" ? !state.locked[me] && sent !== "lock"
    : state.phase === "play" && state.turn.player === me && state.waiting === null && sent !== state.turn.number;
  function submit() {
    const n = value();
    if (paused || !isInRange(n, max) || !canEnter()) return;
    if (state.phase === "choose") { sent = "lock"; actions.choose(n); }
    else { sent = state.turn.number; actions.guess(n); }
    api.sound.play("dig");
    input.value = "";
    draw();
  }

  // ---- number line and lists ----
  const low = h("span"), high = h("span"), range = h("i.nh-range"), flags = h("div.nh-flags");
  const line = h("div.nh-line", { hidden: true }, h("p.nh-possible", {}, "Still possible: ", low, " to ", high),
    h("div.nh-track", { "aria-hidden": "true" }, range, flags));
  const mine = h("ol.nh-list"), theirs = h("ol.nh-list");
  const secret = h("button.nh-secret", { type: "button", onclick: () => { secretShown = !secretShown; drawSecret(); } });
  const lists = {
    mine: h("section.nh-guesses", {}, h("h3", {}, "Your guesses"), mine),
    theirs: h("section.nh-guesses", {}, h("h3", {}, nameOf(api.friend.name), "'s guesses"), secret, theirs)
  };

  function drawSecret() {
    const n = api.secret.mine;
    secret.hidden = n === null;
    fill(secret, "Your number: ", h("strong", {}, secretShown ? show(n ?? 0) : "•••"), h("small", {}, secretShown ? "Hide" : "Show"));
  }
  function drawList(el, guesses) {
    fill(el, guesses.map((g, i) => h("li", { class: "nh-" + g.answer }, h("span.nh-count", {}, i + 1), h("strong", {}, show(g.value)),
      h("span.nh-sign", {}, SIGN[g.answer]), h("span.nh-word", {}, { higher: "higher", lower: "lower", correct: "found" }[g.answer]))).reverse());
  }
  function drawLine() {
    line.hidden = !api.settings.numberLine || state.phase === "choose" || state.phase === "rps";
    const p = possible(state.guesses[me], max);
    low.textContent = show(p.low);
    high.textContent = show(p.high);
    const place = (n) => ((n - MIN) / (max - MIN)) * 100;
    range.style.left = Math.min(place(p.low), 98.5) + "%";
    range.style.width = Math.max(1.5, place(p.high) - place(p.low)) + "%";
    fill(flags, state.guesses[me].map((g) => {
      const flag = h("i.nh-flag", { class: "nh-" + g.answer });
      flag.style.left = place(g.value) + "%";
      return flag;
    }));
  }

  /** The complete page for the current state. */
  function draw() {
    const s = state;
    const entering = canEnter();
    form.hidden = !(s.phase === "choose" && entering) && s.phase !== "play";
    form.classList.toggle("nh-idle", !entering);
    input.disabled = !entering;
    for (const b of pad.querySelectorAll("button")) if (b !== main) b.disabled = !entering;
    lucky.hidden = s.phase !== "choose";
    label.textContent = s.phase === "choose" ? `Hide a number from ${MIN} to ${show(max)}` : entering ? "Your guess" : `${inText(api.friend.name)} is guessing…`;
    main.textContent = s.phase === "choose" ? "Hide" : "Guess";
    check();

    wait.hidden = !(s.phase === "choose" && !entering);
    if (!wait.hidden) fill(wait, h("strong", {}, "Your number is hidden!"), h("p", {}, "Waiting for ", nameOf(api.friend.name), " to hide one too…"));
    lists.mine.hidden = lists.theirs.hidden = s.phase === "choose" || s.phase === "rps";
    el.dataset.phase = s.phase;

    mounds[me].classList.toggle("nh-buried", s.locked[me] || sent === "lock");
    mounds[friend].classList.toggle("nh-buried", s.locked[friend]);
    drawSecret();
    drawLine();
    drawList(mine, s.guesses[me]);
    drawList(theirs, s.guesses[friend]);

    api.hint(s.phase === "choose" ? (entering ? "Hide a number for your friend to find." : "Your friend is still choosing.")
      : s.phase !== "play" ? ""
      : s.waiting !== null ? "Digging…"
      : entering ? "Guess your friend's number." : "Your friend is looking for your number.");
    // Ready to type at once, but never while the player writes in the chat.
    if (entering && !touch && (document.activeElement === document.body || el.contains(document.activeElement) || document.activeElement?.tagName === "H1")) input.focus({ preventScroll: true });
  }

  /** Movement and sound for something that just happened. */
  function react(before, after, message) {
    if (!message) return;
    if (message.type === "$lock") { mood(message.from, "nh-dig"); if (message.from !== me) api.sound.play("dig"); }
    if (after.phase === "play" && after.waiting !== null && before.waiting === null) {
      say(friend, ""); say(me, "");
      say(after.turn.player, show(after.waiting) + "?");
      mood(after.turn.player, "nh-dig");
      if (after.turn.player !== me) api.sound.play("dig");
    }
    if (message.type === "answer" && after !== before) {
      const by = before.turn.player, owner = other(by);
      const g = after.guesses[by].at(-1);
      // A short moment to dig makes the answer more exciting.
      later(450, () => {
        say(owner, g.answer === "correct" ? (owner === me ? "Oh no, found!" : WORD.correct) : `${SIGN[g.answer]} ${WORD[g.answer]}`);
        if (g.answer !== "correct") {
          mood(owner, g.answer === "higher" ? "nh-up" : "nh-down");
          mood(by, g.close ? "nh-excited" : "");
          api.sound.play(g.answer === "higher" ? "up" : "down");
          if (g.close) say(by, "So close!");
        }
      });
    }
    if (message.type === "$timeout" && after !== before) { say(before.turn.player, "Too slow!"); mood(before.turn.player, "nh-sad"); }
  }

  /** The dance at the end. @param {() => void} done */
  function celebrate(done) {
    const { winner, secrets } = state;
    later(700, () => {
      mood(winner, "nh-happy");
      mood(other(winner), "nh-sad");
      for (const who of [me, friend]) { say(who, show(Math.max(0, secrets[who]))); mounds[who].classList.remove("nh-buried"); mounds[who].classList.add("nh-open"); }
    });
    later(3600, done);
  }

  const el = h("div.nh-page", {}, h("div.nh-garden", {}, garden, bubbles[me], bubbles[friend]), line, h("div.nh-desk", {}, lists.mine, h("div.nh-middle", {}, form, wait), lists.theirs));
  return {
    el,
    update(before, after, message) {
      state = after;
      if (!message) sent = null;
      draw();
      react(before, after, message);
    },
    celebrate,
    setPaused(value) { paused = value; if (state) check(); },
    destroy() { for (const t of timers) clearTimeout(t); el.remove(); }
  };
}
