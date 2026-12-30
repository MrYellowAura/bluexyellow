/** Same Brain on the page: two glowing minds in a dark sea, and the words between them. */
import { h, fill, drawing, nameOf } from "../../js/shared/dom.js";
import { createFrame, createDrafts, createField, button, primary, said, finishBox, keepButtons, paintCard, writeText, linesOf } from "../../js/shared/text-page.js";
import { label, problemWith, clueOf, titleFor, canHelp, usedWords, MAX } from "./rules.js";
import { MOODS, wordsFor } from "./words.js";
import { normalize } from "../../js/shared/text.js";
import { jelly } from "./art.js";

const HELP = { food: "Think of something to eat or drink.", places: "Think of a place.", feelings: "Think of a feeling.", us: "Think of something that belongs to you two.", memories: "Think of something you remember." };

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api), drafts = createDrafts(api);
  let sent = null;

  // ---- the two minds, on every screen ----
  const words = { host: h("p.sb-word"), guest: h("p.sb-word") };
  const minds = h("div.sb-minds", {}, [me, friend].map((p) => h("div.sb-mind", { class: "sb-of-" + p }, drawing(jelly(p)), words[p], h("small", {}, p === me ? "You" : nameOf(api.friend.name)))));
  const sea = h("div.sb-sea", { "aria-hidden": "true" }, h("i"), h("i"), h("i"), Array.from({ length: 9 }, () => h("b")));
  frame.el.prepend(sea);
  const mindsShow = (pair, className = "") => {
    for (const p of ["host", "guest"]) fill(words[p], pair[p] === null ? h("span.sb-quiet", {}, "…") : pair[p] === "" ? h("span.sb-quiet", {}, "no word this time") : said(pair[p]));
    minds.className = "sb-minds " + className;
  };
  /** 0 is far away, 1 is together. Only the players' own Warmer and Colder move the minds. */
  const near = (state) => { minds.style.setProperty("--near", String(state.phase === "end" || state.phase === "over" ? 0.62 : Math.max(0, 0.15 + state.warmth * 0.07))); };

  // ---- writing ----
  function writeScreen(first) {
    const note = h("p.tg-note", { role: "status" }), task = h("p.sb-task"), extra = h("div.tg-row"), hint = h("p.sb-hint");
    const field = createField(frame, drafts, { key: label(first), max: MAX, label: "Your word", placeholder: "One to three words", first: true, onInput: draw, onEnter: lock });
    const go = primary("Lock my word", lock);
    function draw() {
      const s = getState(), text = field.value, wrong = text ? problemWith(text, s) : null, mine = s.locked[me];
      go.disabled = !text || !!wrong || mine || sent === label(s);
      field.input.disabled = mine || sent === label(s);
      go.textContent = field.input.disabled ? "Locked ✓" : "Lock my word";
      fill(note, wrong ?? (s.locked[me] ? ["Your word is safe. Waiting for ", nameOf(api.friend.name), "…"] : s.extended ? "No hurry, here is some more time." : ""));
      note.classList.toggle("tg-warn", !!wrong);
    }
    function lock() {
      const s = getState(), text = field.value;
      if (frame.paused || s.phase !== "write" || s.locked[me] || sent === label(s) || problemWith(text, s)) return;
      sent = label(s);
      api.sound.play("glow", 1);
      api.secret.lock(text, label(s));
      draw();
    }
    return {
      el: h("div.tg-in.sb-in", {}, minds, h("div.sb-panel", {}, task, hint, field.el, go, note, extra)),
      update(s) {
        const clue = clueOf(s), any = clue.host !== null || clue.guest !== null;
        mindsShow(any ? clue : { host: null, guest: null }, any ? "" : "sb-empty");
        fill(task, any ? "What one word connects these two?" : s.seed ? ["Both start from: ", h("strong", {}, said(s.seed))] : "Write any word that comes to your mind.");
        fill(hint, s.hint ? ["A little help: ", h("strong", {}, said(s.hint))] : !any && !s.seed && HELP[s.settings.mood]);
        fill(extra, canHelp(s) && !field.input.disabled && [
          !s.hint && button("Give us a hint word", () => { const list = wordsFor(s.settings.mood, s.settings.language).filter((w) => !usedWords(s).includes(normalize(w))); if (list.length) api.send("hint", { word: list[Math.floor(Math.random() * list.length)] }); }),
          button(s.fresh[me] ? "Keep going instead" : s.fresh[friend] ? "Yes, start fresh" : "Start fresh", () => api.send("fresh", { yes: !s.fresh[me] })),
          s.fresh[friend] && !s.fresh[me] && h("span", {}, nameOf(api.friend.name), " would like to start fresh."),
          s.fresh[me] && h("span", {}, "Waiting for ", nameOf(api.friend.name), "…")]);
        draw();
        frame.atEnd(s.extended && !s.locked[me] ? s.turn : null, lock);
      }
    };
  }

  // ---- both words are visible ----
  function showScreen() {
    const ask = h("div.sb-ask"), feel = h("div.tg-row"), almost = h("div.sb-almost"), go = h("div.tg-row"), note = h("p.tg-note", { role: "status" });
    const field = createField(frame, drafts, { key: "almost-" + getState().locks, max: MAX, label: "I almost wrote", placeholder: "I almost wrote…", onEnter: tell });
    const send = button("Tell", tell);
    function tell() { const text = field.value; if (!text || frame.paused) return; api.send("almost", { text }); field.clear(); api.sound.play("bubble"); }
    const writing = h("div.sb-tell", {}, field.el, send);
    return {
      el: h("div.tg-in.sb-in", {}, minds, h("div.sb-panel", {}, ask, almost, note, go, feel, writing)),
      update(s) {
        const round = s.rounds.at(-1), full = round.words.host && round.words.guest;
        mindsShow(round.words, "sb-shown");
        const mine = s.same[me], theirs = s.same[friend], yes = (y) => () => { api.sound.play("tap"); api.send("same", { yes: y }); };
        const question = s.verdict === "close" || (theirs === true && mine === null);
        fill(ask, !full ? h("p.sb-task", {}, round.words.host || round.words.guest ? "One word is still a clue! Go on from here." : "A quiet round. Just try again!") : (question
          ? [h("p.sb-task", {}, theirs && s.verdict !== "close" ? [nameOf(api.friend.name), " thinks that you mean the same thing. Do you?"] : "Is this the same word?"),
            h("div.tg-row", {}, primary("Yes, the same", yes(true), mine === true ? "sb-on" : ""), button("No, different", yes(false), mine === false ? "sb-on" : ""))]
          : [h("p.sb-task", {}, "Two different words. These are your next clue!"), h("div.tg-row", {}, button(mine ? "Take that back" : "We mean the same thing!", yes(!mine)))]),
          mine && theirs === null && h("p.tg-note", {}, "Asking ", nameOf(api.friend.name), "…"), theirs === false && h("p.tg-note", {}, nameOf(api.friend.name), " sees two different words."));
        fill(feel, h("span", {}, "Did you get closer?"), [[1, "Warmer"], [-1, "Colder"]].map(([k, text]) => h("button.button.sb-feel", { type: "button", "aria-pressed": String(s.felt[me] === k), onclick: () => { api.sound.play("glow", k > 0 ? 3 : 0); api.send("feel", { k }); } }, k > 0 ? "🔥 " : "❄️ ", text)));
        fill(almost, ["host", "guest"].filter((p) => round.almost[p]).map((p) => h("p", {}, p === me ? "You" : nameOf(api.friend.name), " almost wrote: ", h("strong", {}, said(round.almost[p])))));
        writing.hidden = round.almost[me] !== null;
        fill(go, primary(s.next[me] ? "Waiting…" : "Next round", () => { api.sound.play("ready"); api.send("next"); }));
        go.firstChild.disabled = s.next[me];
        fill(note, s.next[friend] && !s.next[me] && [nameOf(api.friend.name), " is ready for the next round."]);
      }
    };
  }

  // ---- the end: the river of words ----
  function river() {
    const s = getState(), W = 1000, names = api.names;
    return paintCard(W, (ctx, measure, H) => {
      if (!measure) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#10143f"); g.addColorStop(0.6, "#1c4f86"); g.addColorStop(1, "#ffe9b0");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      let y = writeText(ctx, "Same Brain", { x: 60, y: 30, width: W - 120, size: 54, weight: 800, color: "#fff", align: "center", measure });
      y = writeText(ctx, `${titleFor(s.rounds.length)} · ${s.rounds.length} ${s.rounds.length === 1 ? "round" : "rounds"}`, { x: 60, y, width: W - 120, size: 30, color: "#bfe8ff", align: "center", measure }) + 34;
      if (s.seed) y = writeText(ctx, s.seed, { x: 260, y, width: 480, size: 30, color: "#ffe9b0", align: "center", measure }) + 30;
      const top = y, step = 128, count = s.rounds.length, spread = (i) => 255 * (1 - i / Math.max(1, count - 1)) ** 0.8 + (i === count - 1 ? 0 : 40);
      if (!measure) for (const side of [-1, 1]) { // the two streams become one
        ctx.beginPath();
        for (let i = 0; i < count; i++) { const x = W / 2 + side * spread(i), yy = top + i * step + 40; if (i) { const px = W / 2 + side * spread(i - 1); ctx.bezierCurveTo(px + 26 * side, yy - step / 2, x - 26 * side, yy - step / 2, x, yy); } else ctx.moveTo(x, yy); }
        ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.strokeStyle = side < 0 ? "rgb(255 159 138 / .75)" : "rgb(116 230 208 / .75)"; ctx.stroke();
      }
      s.rounds.forEach((r, i) => {
        const last = i === count - 1, yy = top + i * step;
        const stone = (text, cx, color) => {
          const t = linesOf(ctx, text || "…", 330, last ? 44 : 34, 700), w = Math.max(90, ...t.lines.map((l) => ctx.measureText(l).width)) + 46, high = t.lines.length * t.size * 1.35 + 22;
          if (!measure) { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(cx - w / 2, yy + 40 - high / 2, w, high, 30); ctx.fill(); }
          writeText(ctx, text || "…", { x: cx - 165, y: yy + 40 - high / 2 + 8, width: 330, size: last ? 44 : 34, weight: 700, color: "#1b1440", align: "center", measure });
        };
        if (last && r.joined && normalize(r.words.host) === normalize(r.words.guest)) stone(r.words.host, W / 2, "#fff6d8");
        else { const d = last ? 190 : Math.max(190, spread(i)); stone(r.words.host, W / 2 - d, "#ffc9ba"); stone(r.words.guest, W / 2 + d, "#b8f5e6"); }
      });
      y = top + count * step + 16;
      return writeText(ctx, `${names.host}  +  ${names.guest}`, { x: 60, y, width: W - 120, size: 28, color: "#33305c", align: "center", measure }) + 44;
    });
  }
  const asText = () => { const s = getState(); return [`Same Brain: ${titleFor(s.rounds.length)}`, ...(s.seed ? [`Start: ${s.seed}`] : []), ...s.rounds.map((r, i) => `${i + 1}. ${api.names.host}: ${r.words.host || "…"}  |  ${api.names.guest}: ${r.words.guest || "…"}`)].join("\n"); };
  function endScreen() {
    const s = getState(), last = s.rounds.at(-1), box = finishBox(api), map = river();
    map.className = "sb-map"; map.setAttribute("role", "img"); map.setAttribute("aria-label", asText());
    return {
      el: h("div.tg-in.sb-in", {}, minds, h("div.sb-panel.sb-late", {}, h("h2", {}, titleFor(s.rounds.length)),
        h("p.sb-task", {}, s.rounds.length === 1 ? "The same word in the very first round!" : `You found each other after ${s.rounds.length} rounds.`), map,
        keepButtons(api, { name: "same-brain", picture: river, text: asText }), box.el)),
      update(state) { mindsShow(last.words, "sb-joined"); box.update(state); }
    };
  }

  return {
    el: frame.el, social: frame.social,
    update(before, s, message) {
      if (!message) sent = null;
      near(s);
      frame.el.dataset.phase = s.phase;
      frame.status(s.phase === "write" ? (s.locked[friend] ? "is ready" : null) : s.phase === "show" ? (s.next[friend] ? "is ready" : null) : s.phase === "end" ? "is here" : null);
      if (["start", "deal"].includes(s.phase)) frame.show("start", () => ({ el: h("div.tg-in.sb-in", {}, minds, h("p.tg-note", {}, "Two minds are waking up…")) }), s);
      else if (s.phase === "write") frame.show(label(s), () => writeScreen(s), s);
      else if (s.phase === "show") frame.show("show-" + s.locks, showScreen, s);
      else frame.show("end", endScreen, s);
      if (s.phase !== "write") frame.atEnd(null);
      const mood = s.settings.mood === "any" ? "" : ` Mood: ${MOODS[s.settings.mood]}.`;
      api.hint(s.phase === "write" ? `Round ${s.round}. ${s.locked[me] ? "Your word is locked." : "Write one word."}${mood}` : s.phase === "show" ? "Look at both words." : s.phase === "end" ? "The same word!" : "");
      if (message && before.phase !== s.phase) {
        if (s.phase === "show") api.sound.play("glow", 2);
        // Everything is quiet for half a second, and then the sea fills with light. The silence is inside the sound.
        if (s.phase === "end") api.sound.play("sealight");
      }
    },
    result(s) {
      const last = s.rounds.at(-1);
      return { winner: null, verified: s.honest, lines: [{ label: "You met at", value: last.words.host === last.words.guest ? last.words.host : `${last.words.host} = ${last.words.guest}` }, { label: "Rounds", value: String(s.rounds.length) }, { label: "Your title", value: titleFor(s.rounds.length) }] };
    },
    setPaused: frame.setPaused, destroy: frame.destroy
  };
}
