/** Last Letter on the page: a small train that grows by one carriage for every word. */
import { h, fill, drawing, nameOf } from "../../js/shared/dom.js";
import { createFrame, createDrafts, createField, button, primary, said, finishBox } from "../../js/shared/text-page.js";
import { needsGo } from "../../js/shared/turns.js";
import { HEARTS, MAX, WHY_MAX, ASK_MS, THEMES, needed, problemWith, tidy, together, canAsk, winnerOf, recordKey } from "./rules.js";
import { engine, wheels, LAND } from "./art.js";

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api), drafts = createDrafts(api), them = () => nameOf(api.friend.name);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduced", best = api.device.get(recordKey(getState()));
  let sent = 0, went = 0, paused = false, seen = { key: "", at: 0 }, parade = null;

  // ---- the train, on every screen ----
  const score = h("div.ll-score"), strip = h("div.ll-train"), track = h("div.ll-track", { tabIndex: 0, "aria-label": "The train" }, strip), lands = ["far", "middle", "near"].map((name) => h("i.ll-" + name));
  const world = h("div.ll-world", {}, h("b.ll-sun"), lands, track, score);
  frame.main.before(world);
  /** One word as a carriage. The letter that connects it with the word before stands in the coupling. */
  function carriage(w, k) {
    const need = w.free ? null : w.text[0];
    return h("div.ll-carriage", { class: (w.by === me ? "ll-mine" : "ll-theirs") + (w.ok ? " ll-ok" : ""), "aria-label": `${w.text}, by ${w.by === me ? "you" : api.friend.name}` },
      h("span.ll-link", { class: need ? "" : "ll-open", "aria-hidden": "true" }, w.joker ? "🃏" : need ?? ""), h("span.ll-roof"), h("span.ll-body", { "aria-hidden": "true" }, h("b", {}, w.text[0]), w.text.slice(1, -1), h("b", {}, w.text.at(-1))), drawing(wheels()), h("small", { "aria-hidden": "true" }, k));
  }
  let drawn = [];
  function drawTrain(words, animate) {
    const same = (a, b) => a && b && a.text === b.text && a.ok === b.ok && a.by === b.by;
    let keep = 0; while (keep < drawn.length && same(drawn[keep], words[keep])) keep++;
    if (!strip.firstChild) strip.append(drawing(engine()));
    while (strip.childElementCount > keep + 1) strip.lastChild.remove();
    for (let i = keep; i < words.length; i++) { const c = carriage(words[i], i + 1); if (animate && i === words.length - 1 && words.length > drawn.length) c.classList.add("ll-new"); strip.append(c); }
    if (keep !== words.length || drawn.length !== words.length) track.scrollLeft = track.scrollWidth;
    drawn = words;
  }
  // The land passes faster when the time runs out.
  const place = [0, 0, 0], RATE = [0.12, 0.45, 1], WIDTH = ["far", "middle", "near"].map((n) => LAND[n][0]); let spin = 0, speed = 40, before = performance.now(), ticket = 0;
  function move(now) {
    ticket = requestAnimationFrame(move);
    const time = Math.min(60, now - before); before = now;
    const s = getState(), left = s.turn?.deadline ? Math.max(0, s.turn.deadline - api.now()) / (s.turn.seconds * 1000) : 1;
    const goal = paused || s.phase === "ask" ? 0 : s.phase === "play" ? 60 + 440 * (1 - left) ** 1.6 : s.phase === "end" ? 210 : 40;
    speed += (goal - speed) * Math.min(1, time / 350);
    for (let i = 0; i < 3; i++) { place[i] = (place[i] + speed * RATE[i] * time / 1000) % WIDTH[i]; lands[i].style.transform = `translateX(${-WIDTH[i] + place[i]}px)`; }
    spin = (spin - speed * time / 1000 * 2.6) % 360; strip.style.setProperty("--spin", spin.toFixed(1) + "deg");
  }
  if (!calm) ticket = requestAnimationFrame(move);
  const clock = h("strong"), ticking = setInterval(drawClock, 250);
  function drawClock() { const s = getState(); if (!together(s) || paused) return; const ms = s.journeyEnd ? Math.max(0, s.journeyEnd - api.now()) : s.ask?.journeyLeft ?? s.journeyLeft ?? (s.phase === "end" || s.phase === "over" ? 0 : 180000), sec = Math.ceil(ms / 1000); clock.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`; }
  function drawScore(s) {
    const hearts = (p) => h("span.ll-hearts", { "aria-label": `${s.hearts[p]} hearts` }, "♥".repeat(s.hearts[p]), h("i", {}, "♡".repeat(HEARTS - s.hearts[p])));
    const size = [h("strong", {}, s.words.length), s.words.length === 1 ? " carriage" : " carriages"];
    fill(score, together(s) ? [h("span", {}, "Journey ", clock), h("span", {}, size), best ? h("span", {}, "Record ", h("strong", {}, best)) : null] : [h("span", {}, "You ", hearts(me)), h("span", {}, size), h("span", {}, them(), " ", hearts(friend))]);
    drawClock();
  }

  // ---- writing ----
  function playScreen() {
    const n = getState().number, sign = h("div.ll-sign"), note = h("p.tg-note", { role: "status" }), jokerBox = h("div.ll-side"), askBox = h("div.ll-side");
    const field = createField(frame, drafts, { key: "word-" + n, max: MAX, label: "Your word", placeholder: "Your word", first: true, onInput: draw, onEnter: go });
    for (const [k, v] of [["autocapitalize", "characters"], ["spellcheck", "false"], ["lang", "en"], ["dir", "ltr"]]) field.input.setAttribute(k, v);
    const send = primary("Add it", go);
    const joker = button("", () => { const s = getState(); if (frame.paused || s.player !== me || !s.joker[me] || s.jokerOn) return; api.sound.play("ticket"); api.send("joker", { n: s.number }); field.input.focus(); }, "ll-joker");
    const ask = button("Is that a word?", () => { const s = getState(); if (frame.paused || !canAsk(s, me)) return; api.sound.play("steam"); api.send("ask", { n: s.number }); }, "ll-ask");
    jokerBox.append(joker); askBox.append(ask);
    function draw() {
      const s = getState(), mine = s.phase === "play" && s.player === me && sent !== s.number, text = tidy(field.value), wrong = text ? problemWith(text, s) : null, need = needed(s);
      field.input.disabled = !mine; send.disabled = !mine || !text || !!wrong;
      fill(note, mine ? (wrong && !(text.length === 1 && text[0] === need) ? wrong : s.lastLate === friend ? ["Time was over for ", them(), ". Any word is welcome!"] : need ? "" : "Any word is welcome!") : s.lastLate === me ? ["Your time was over", together(s) ? "." : ". You lost a heart.", " ", them(), " goes on with any word."] : "");
      note.classList.toggle("tg-warn", !!wrong && mine);
      const last = s.words.at(-1)?.text;
      joker.hidden = !s.joker[me] || (s.jokerOn && s.player === me); joker.disabled = !mine || s.jokerOn || need === null; fill(joker, mine && need && last ? `Joker: use ${last.at(-2)}` : "Joker");
    }
    function drawAsk() { const s = getState(); askBox.classList.toggle("ll-gone", !(canAsk(s, me) && s.words.at(-1)?.by === friend && performance.now() - seen.at < ASK_MS)); }
    function go() {
      const s = getState(), text = tidy(field.value);
      if (frame.paused || s.phase !== "play" || s.player !== me || sent === s.number || !text || problemWith(text, s)) return;
      sent = s.number; api.sound.play("click"); api.send("word", { n: s.number, text }); draw();
    }
    return {
      el: h("div.ll-desk", {}, sign, h("div.ll-write", {}, field.el, send), note, h("div.ll-row", {}, askBox, jokerBox)),
      update(s) {
        const mine = s.player === me, need = needed(s), last = s.words.at(-1)?.text;
        fill(sign, mine ? (need ? ["Your word starts with ", h("strong.ll-letter", {}, need)] : "Start with any word") : [them(), need ? [" needs a word with ", h("strong.ll-letter", {}, need)] : " starts with any word"], s.settings.theme !== "any" && h("small", {}, "Theme: ", THEMES[s.settings.theme]));
        const key = mine && s.words.length ? s.number + last : ""; if (key && key !== seen.key) { seen = { key, at: s.askUntil ? performance.now() : 0 }; frame.later(ASK_MS + 20, drawAsk); }
        draw(); drawAsk(); frame.atEnd(mine ? s.turn : null, go);
        if (mine && !field.input.disabled && matchMedia("(hover: hover)").matches) field.input.focus({ preventScroll: true });
      }
    };
  }

  // ---- "Is that a word?" ----
  function askScreen() {
    const s = getState(), mine = s.ask.by === me, word = s.words.at(-1).text, answer = h("div.ll-answer"), row = h("div.tg-row");
    const reply = (ok) => () => { if (frame.paused) return; api.sound.play(ok ? "ready" : "steam"); api.send("answer", { ok }); };
    const field = createField(frame, drafts, { key: "why-" + s.number, max: WHY_MAX, label: "Explain the word", placeholder: "It is a kind of…", first: true, onEnter: tell });
    const send = primary("Explain", tell);
    function tell() { if (frame.paused || !field.value || getState().ask?.why !== null) return; api.sound.play("pen"); api.send("why", { text: field.value }); }
    return {
      el: h("div.ll-desk.ll-stop", {}, h("div.ll-sign", {}, mine ? ["Is ", h("strong", {}, word), " a word?"] : [them(), " asks: is ", h("strong", {}, word), " a word?"]), answer, row, h("p.tg-note", {}, "The clock is waiting.", mine && ` You can refuse ${s.refusals[me]} more ${s.refusals[me] === 1 ? "word" : "words"}.`)),
      update(now) {
        const why = now.ask?.why;
        fill(answer, why ? [h("p.ll-quote", {}, mine ? them() : "You", ": ", said(why))] : mine ? [h("p.ll-quote", {}, them(), " is thinking of an explanation…")] : h("div.ll-write", {}, field.el, send));
        fill(row, mine ? [primary(why ? "Good, I accept it" : "Never mind, it is fine", reply(true)), button("Sorry, not this one", reply(false))] : [why && h("span", {}, "What will ", them(), " say?"), button("Take my word back", () => { if (!frame.paused) api.send("back"); })]);
      }
    };
  }

  // ---- the end: the whole train travels past ----
  function endScreen() {
    const s = getState(), box = finishBox(api), won = winnerOf(s), size = s.words.length, long = s.words.reduce((a, w) => (w.text.length > a.length ? w.text : a), "");
    return {
      el: h("div.ll-desk", {}, h("h2", {}, together(s) ? (size > (best ?? 0) ? (best ? "A new record!" : "Your first record!") : "The train has arrived") : won === me ? "You win! Your train kept rolling." : [them(), " wins. What a journey!"]),
        h("p.ll-facts", {}, `${size} ${size === 1 ? "carriage" : "carriages"}`, long && ` · longest word: ${long}`, together(s) && best ? ` · record before: ${best}` : ""),
        size ? button("Let it travel past again", pass) : null, box.el),
      update: box.update
    };
  }
  function pass() {
    parade?.cancel(); parade = null; track.scrollLeft = 0;
    if (calm || !getState().words.length) return;
    const wide = track.clientWidth, full = strip.scrollWidth, ms = Math.max(5000, Math.min(45000, (wide + full) / 0.2));
    api.sound.play("whistle"); track.classList.add("ll-passing");
    parade = strip.animate([{ transform: `translateX(${wide}px)` }, { transform: `translateX(${-full}px)` }], { duration: ms, easing: "linear" });
    parade.onfinish = () => { parade = strip.animate([{ transform: `translateX(${wide}px)` }, { transform: "none" }], { duration: 1600, easing: "ease-out" }); parade.onfinish = stopPass; };
  }
  function stopPass() { track.classList.remove("ll-passing"); parade = null; }

  function start(s) { if (!paused && needsGo(s.turn, me) && went !== s.number) { went = s.number; api.send("go", { n: s.number }); } }
  return {
    el: frame.el, social: frame.social,
    update(before, s, message) {
      if (!message) { sent = went = 0; if (s.askUntil) seen = { key: s.number + s.words.at(-1)?.text, at: performance.now() - Math.max(0, ASK_MS - (s.askUntil - 1500 - api.now())) }; }
      if (before.phase === "ask" && s.phase !== "ask") went = 0;
      frame.el.dataset.phase = s.phase;
      drawTrain(s.words, !!message); drawScore(s);
      const coming = s.phase === "play" ? s.player === friend : s.phase === "ask" ? s.ask.by === me && !s.ask.why : false;
      frame.status(s.phase === "end" || s.phase === "over" ? "is here" : coming ? null : s.phase === "ask" ? "is waiting for your answer" : "is waiting for your word");
      if (s.phase === "start" || s.phase === "rps") frame.show("start", () => ({ el: h("div.ll-desk", {}, h("p.ll-sign", {}, "The train is getting ready…")) }), s);
      else if (s.phase === "play") frame.show("play-" + s.number, playScreen, s);
      else if (s.phase === "ask") frame.show("ask-" + s.number, askScreen, s);
      else frame.show("end", endScreen, s);
      if (s.phase !== "play") frame.atEnd(null);
      api.hint(s.phase === "play" ? (needed(s) ? `Next letter: ${needed(s)}` : "Any word") : s.phase === "ask" ? "The clock is waiting." : "");
      if (message) {
        if (s.words.length > before.words.length) api.sound.play("couple");
        if (s.words.length < before.words.length || s.late > before.late) api.sound.play("steam");
        if (s.phase === "ask" && before.phase === "play" && s.ask.by === friend) api.sound.play("message");
      }
      if (s.phase === "end" && before.phase !== "end" && message) frame.later(500, pass);
      start(s);
    },
    result(s) {
      const long = s.words.reduce((a, w) => Math.max(a, w.text.length), 0), lines = [{ label: "Carriages", value: String(s.words.length) }, { label: "Longest word", value: `${long} letters` }];
      if (together(s)) lines.push({ label: "Your record", value: String(Math.max(best ?? 0, s.words.length)) }); else lines.push({ label: "Hearts left", value: `${s.hearts.host} : ${s.hearts.guest}` });
      return { winner: winnerOf(s), verified: true, lines };
    },
    setPaused(value) { paused = value; frame.setPaused(value); if (!value) start(getState()); },
    destroy() { cancelAnimationFrame(ticket); clearInterval(ticking); parade?.cancel(); frame.destroy(); }
  };
}
