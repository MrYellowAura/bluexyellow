/** Two Lies, One Us on the page: a detective desk with papers, string and a stamp. */
import { h, fill, drawing, nameOf } from "../../js/shared/dom.js";
import { createFrame, createDrafts, createField, button, primary, said, finishBox, keepButtons, paintCard, writeText } from "../../js/shared/text-page.js";
import { MIN, MAX, STORY_MAX, REPLY_MAX, TALK_MAX, pageLabel, guessLabel, areTexts, isRight, winnerOf, bestAt } from "./rules.js";
import { topicsFor } from "./topics.js";
import { normalize } from "../../js/shared/text.js";
import { LAMP, TEA, GLASS, PIN, HEART } from "./art.js";

const TASK = {
  me: ["Three things about you", "Two are lies and one is true."],
  you: ["Three things about your partner", "Two are lies. One is what you really believe."],
  us: ["Three memories of you two", "Two never happened. One is real."]
};

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api), drafts = createDrafts(api);
  const them = () => nameOf(api.friend.name), who = (p) => (p === me ? "You" : them());
  let sent = "";
  frame.el.prepend(h("div.tl-desk", { "aria-hidden": "true" }, h("span.tl-lamp", {}, drawing(LAMP)), h("span.tl-tea", {}, drawing(TEA)), h("span.tl-glass", {}, drawing(GLASS))));
  const heart = (full) => h("span.tl-heart", { class: full ? "tl-full" : "", "aria-hidden": "true" }, drawing(HEART));
  const pin = () => h("span.tl-pin", { "aria-hidden": "true" }, drawing(PIN));

  // ---- writing ----
  function writeScreen(first) {
    const label = pageLabel(first), [title, task] = TASK[first.settings.mode], note = h("p.tg-note", { role: "status" });
    let truth = drafts.get(label + "-truth"); truth = truth === "" ? null : truth;
    const seen = [];
    const topic = h("p.tl-topic", { role: "status" });
    function surprise() {
      const all = topicsFor(first.settings.mode).filter((t) => !seen.includes(t));
      if (!all.length) seen.length = 0;
      const next = (all.length ? all : topicsFor(first.settings.mode))[Math.floor(Math.random() * (all.length || topicsFor(first.settings.mode).length))];
      seen.push(next); api.sound.play("paper");
      fill(topic, h("strong", {}, next)); more.textContent = "Another topic";
    }
    const more = button("Surprise topic", surprise);
    const fields = [0, 1, 2].map((i) => createField(frame, drafts, { key: `${label}-${i}`, max: MAX, rows: 2, label: `Sentence ${i + 1}`, placeholder: ["Write something…", "Something else…", "And one more…"][i], first: i === 0, onInput: draw }));
    const marks = fields.map((f, i) => h("button.tl-truth", { type: "button", onclick: () => { truth = truth === i ? null : i; drafts.set(label + "-truth", truth === null ? "" : truth); api.sound.play("tap"); draw(); } }));
    const go = primary("Lock my papers", lock);
    const locked = () => getState().locked[me] || sent === label;
    function draw() {
      const texts = fields.map((f) => f.value), done = locked();
      const short = texts.some((t) => t.length < MIN || !normalize(t)), twice = !short && new Set(texts.map(normalize)).size < 3;
      marks.forEach((b, i) => { b.setAttribute("aria-pressed", String(truth === i)); b.textContent = truth === i ? "✓ This one is true" : "Mark as true"; b.disabled = done; });
      fields.forEach((f) => { f.input.disabled = done; });
      go.disabled = done || truth === null || !areTexts(texts);
      go.textContent = done ? "Locked ✓" : "Lock my papers";
      fill(note, done ? ["Your papers are safe. ", them(), " is still writing…"] : twice ? "Two of them are the same." : short ? `Each one needs ${MIN} to ${MAX} characters.` : truth === null ? "Now mark the true one. Only you can see this." : getState().locked[friend] ? [them(), " is ready."] : "The order will be mixed.");
      more.disabled = done;
    }
    function lock() {
      if (frame.paused || locked()) return;
      const texts = fields.map((f) => f.value);
      if (truth === null || !areTexts(texts)) return;
      // Mixed here, so the order tells nothing.
      const order = [0, 1, 2];
      for (let i = 2; i > 0; i--) { const k = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [order[i], order[k]] = [order[k], order[i]]; }
      sent = label; api.sound.play("ready");
      api.secret.lock({ texts: order.map((i) => texts[i]), truth: order.indexOf(truth) }, label);
      draw();
    }
    return {
      el: h("div.tl-room", {}, h("div.tl-head", {}, h("h2", {}, title), h("p", {}, task)), h("div.tg-row.tl-topics", {}, topic, more),
        h("div.tl-papers.tl-writing", {}, fields.map((f, i) => h("div.tl-paper", {}, pin(), f.el, marks[i]))), go, note),
      update: draw
    };
  }

  /** One paper of the friend, or your own. */
  const paper = (text, more, className = "") => h("div.tl-paper", { class: className }, pin(), h("p.tl-text", { dir: "auto" }, text), more);

  // ---- one question each ----
  function askScreen(first) {
    const round = first.round, key = "ask-" + round, theirs = first.texts[friend];
    let about = null, asking = false, answering = false;
    const spots = theirs.map((text, i) => h("button.tl-paper.tl-press", { type: "button", onclick: () => { if (getState().asked[me] || asking) return; about = about === i ? null : i; api.sound.play("tap"); update(getState()); } }, pin(), h("span.tl-text", { dir: "auto" }, text)));
    const question = createField(frame, drafts, { key, max: MAX, label: "Your question", placeholder: "Ask about this paper…", onEnter: ask, onInput: () => update(getState()) });
    const reply = createField(frame, drafts, { key: "answer-" + round, max: MAX, label: "Your answer", placeholder: "Your answer. It may be a lie…", onEnter: () => answer(false), onInput: () => update(getState()) });
    const send = primary("Ask", ask), skip = button("No question", () => { if (getState().asked[me] || asking) return; asking = true; api.send("ask", { skip: true }); });
    const say = primary("Answer", () => answer(false)), leave = button("Leave it open", () => answer(true));
    function ask() { const text = question.value; if (frame.paused || asking || about === null || !text || getState().asked[me]) return; asking = true; api.sound.play("paper"); api.send("ask", { i: about, text }); }
    function answer(open) { const text = reply.value; if (frame.paused || answering || getState().answered[me] || (!open && !text)) return; answering = true; api.sound.play("paper"); api.send("answer", open ? { open: true } : { text }); }
    const mine = h("div.tl-note"), other = h("div.tl-note"), line = h("p.tg-note", { role: "status" });
    const askBox = h("div.tl-form", {}, question.el, h("div.tg-row", {}, send, skip)), replyBox = h("div.tl-form", {}, reply.el, h("div.tg-row", {}, say, leave)), title = h("p.tl-strong"), quote = h("div");
    fill(mine, title, askBox, quote); const asked = h("div"); fill(other, asked, replyBox);
    function update(s) {
      const q = s.asked[me], a = s.answered[friend], fq = s.asked[friend], fa = s.answered[me];
      spots.forEach((e, i) => { e.classList.toggle("tl-pick", (q ? q.i : about) === i); e.disabled = !!q; });
      fill(title, q ? (q.skip ? "You asked nothing. Mysterious." : ["You asked about: “", said(theirs[q.i]), "”"]) : about === null ? "You may ask one question. Touch a paper first." : "What do you want to know?");
      askBox.hidden = !!q; question.el.hidden = about === null; send.disabled = about === null || !question.value;
      fill(quote, q && !q.skip && [h("p", {}, "“", said(q.text), "”"), h("p", {}, a ? (a.open ? [them(), " leaves it open."] : [them(), ": “", said(a.text), "”"]) : [them(), " is thinking about the answer…"])]);
      fill(asked, fq ? (fq.skip ? [them(), " has no question."] : [h("p.tl-strong", {}, them(), " asks about your paper: “", said(s.texts[me][fq.i]), "”"), h("p", {}, "“", said(fq.text), "”"), fa && h("p", {}, fa.open ? "You leave it open." : ["You: “", said(fa.text), "”"])]) : [them(), " may ask you something too…"]);
      replyBox.hidden = !fq || fq.skip || !!fa; say.disabled = !reply.value;
      fill(line, "The answer may be a lie, of course.");
    }
    return { el: h("div.tl-room", {}, h("div.tl-head", {}, h("h2", {}, "The papers of ", them())), h("div.tl-papers", {}, spots), h("div.tl-notes", {}, mine, other), line), update };
  }

  // ---- the guess ----
  function guessScreen(first) {
    const label = guessLabel(first), theirs = first.texts[friend], q = first.asked[me], a = first.answered[friend], saved = drafts.get(label);
    let pick = saved ? saved.i : null, bet = saved ? saved.bet : 1;
    const locked = () => getState().guessed[me] || sent === label;
    const keep = () => drafts.set(label, { i: pick, bet });
    const string = drawing('<svg class="tl-string"><path fill="none" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/></svg>'), line = string.querySelector("path");
    const spots = theirs.map((text, i) => h("button.tl-paper.tl-press", { type: "button", onclick: () => { if (locked() || frame.paused) return; pick = i; keep(); api.sound.play("tap"); update(); } }, pin(), h("span.tl-text", { dir: "auto" }, text), q && q.i === i && !a?.skip && h("small.tl-asked", {}, "“", said(q.text), "” → ", a.open ? "left open" : ["“", said(a.text), "”"]), h("span.tl-stamp", { "aria-hidden": "true" }, "TRUE")));
    const bets = [1, 2, 3].map((n) => h("button.tl-bet", { type: "button", "aria-label": n === 1 ? "Bet 1 heart" : `Bet ${n} hearts`, onclick: () => { if (locked()) return; bet = n; keep(); api.sound.play("tap"); update(); } }, Array.from({ length: n }, () => heart(true))));
    const me_ = h("span.tl-you", {}, "You believe…"), board = h("div.tl-board", {}, string, h("div.tl-papers", {}, spots), me_), note = h("p.tg-note", { role: "status" });
    const go = primary("Stamp it TRUE", () => { if (locked() || pick === null || frame.paused) return; sent = label; api.sound.play("paper"); api.secret.lock({ i: pick, bet }, label); update(); });
    function rope() {
      if (pick === null || !board.isConnected) { line.setAttribute("d", ""); return; }
      const b = board.getBoundingClientRect(), p = spots[pick].querySelector(".tl-pin").getBoundingClientRect(), y = me_.getBoundingClientRect();
      const x1 = y.x + y.width / 2 - b.x, y1 = y.y - b.y + 4, x2 = p.x + p.width / 2 - b.x, y2 = p.y + 8 - b.y;
      line.setAttribute("d", `M${x1} ${y1}Q${(x1 + x2) / 2 + 24} ${Math.max(y1, y2) + 26} ${x2} ${y2}`);
    }
    new ResizeObserver(rope).observe(board);
    function update() {
      const s = getState(), done = locked();
      spots.forEach((e, i) => { e.classList.toggle("tl-pick", pick === i); e.classList.toggle("tl-stamped", done && pick === i); e.disabled = done; });
      bets.forEach((b, i) => { b.setAttribute("aria-pressed", String(bet === i + 1)); b.disabled = done; });
      go.disabled = done || pick === null; go.textContent = done ? "Stamped ✓" : "Stamp it TRUE";
      fill(note, done ? [them(), " is still thinking…"] : s.guessed[friend] ? [them(), " has already guessed."] : pick === null ? "Touch the paper that you believe." : "How sure are you? A wrong guess gives these hearts away.");
      rope();
    }
    return { el: h("div.tl-room", {}, h("div.tl-head", {}, h("h2", {}, "Which one is true?")), board, h("div.tg-row", {}, h("span.tl-label", {}, "How sure are you?"), bets), go, note), update };
  }

  // ---- the truth and the stories ----
  function storyScreen(first) {
    const papers = (p) => {
      const reader = first.guesses[p === me ? friend : me], right = isRight(first, p === me ? friend : me);
      return h("div.tl-case", {}, h("h3", {}, p === me ? "Your papers" : ["The papers of ", them()]),
        h("div.tl-papers", {}, first.texts[p].map((text, i) => paper(text, [h("strong.tl-tag", {}, i === first.truths[p] ? "TRUE" : "lie"), reader.i === i && h("small", {}, p === me ? [them(), " chose this"] : "You chose this")], i === first.truths[p] ? "tl-real" : "tl-torn"))),
        h("p.tl-strong", {}, p === me ? [them(), right ? ` found it and wins ${reader.bet} ♥` : ` believed a lie. You win ${reader.bet} ♥`] : right ? `You found it! You win ${reader.bet} ♥` : [`You believed a lie. ${reader.bet} ♥ for `, them()]));
    };
    const room = (p) => {
      const mine = p === me, list = h("div.tl-talk", { role: "log" });
      const field = createField(frame, drafts, { key: `talk-${first.round}-${p}`, max: mine ? STORY_MAX : REPLY_MAX, rows: mine ? 3 : 1, lines: mine, label: mine ? "The true story" : "Your reply", placeholder: mine ? "Tell the true story…" : "React, or ask for more…", onEnter: mine ? undefined : tell });
      function tell() { const text = field.value; if (!text || frame.paused || getState().talk.length >= TALK_MAX) return; api.sound.play("message"); api.send("talk", { about: p, text }); field.clear(); }
      let drawn = 0;
      return { el: h("div.tl-note", {}, h("p.tl-strong", {}, mine ? "Your truth: “" : ["The truth of ", them(), ": “"], said(first.texts[p][first.truths[p]] ?? "?"), "”"), list, h("div.tl-line", {}, field.el, button(mine ? "Tell it" : "Send", tell))),
        update(s) { const all = s.talk.filter((t) => t.about === p); for (const t of all.slice(drawn)) list.append(h("p", { class: t.by === me ? "tl-me" : "" }, h("strong", {}, who(t.by), ": "), said(t.text))); if (drawn !== all.length) list.scrollTop = list.scrollHeight; drawn = all.length; } };
    };
    const rooms = [room(friend), room(me)], note = h("p.tg-note", { role: "status" }), go = primary("Next", () => { api.sound.play("ready"); api.send("next"); });
    return {
      el: h("div.tl-room", {}, papers(friend), papers(me), h("div.tl-head", {}, h("h2", {}, "Story time"), h("p", {}, "Tell what really happened, if you like. There is no hurry.")), h("div.tl-notes", {}, rooms.map((r) => r.el)), !first.honest && h("p.tl-head", {}, "Something does not fit, so this match cannot be counted."), note, go),
      update(s) { for (const r of rooms) r.update(s); go.disabled = s.next[me]; go.textContent = s.next[me] ? "Waiting…" : s.round < s.settings.rounds ? "Next round" : "Close the case"; fill(note, s.next[friend] && !s.next[me] ? [them(), " is ready."] : ""); }
    };
  }

  // ---- the end ----
  const awards = (s) => { const name = (p) => (p ? api.names[p] : "Both of you"); return [["Best Liar", name(bestAt(s, "fooled"))], ["Best Detective", name(bestAt(s, "found"))]]; };
  const truths = (s) => s.history.flatMap((r, n) => ["host", "guest"].filter((p) => r.truths[p] >= 0).map((p) => ({ round: n, by: p, text: r.texts[p][r.truths[p]], story: r.talk.filter((t) => t.about === p && t.by === p).map((t) => t.text).join("\n") })));
  const caseText = () => { const s = getState(); return ["Two Lies, One Us: the case file", ...awards(s).map(([a, b]) => `${a}: ${b}`), "", ...truths(s).flatMap((t) => [`${api.names[t.by]}: ${t.text}`, ...(t.story ? [t.story] : []), ""]), "Honesty is between you two."].join("\n"); };
  const casePicture = () => paintCard(1000, (ctx, measure, H) => {
    if (!measure) { ctx.fillStyle = "#c79a5b"; ctx.fillRect(0, 0, 1000, H); ctx.fillStyle = "#a97c40"; ctx.beginPath(); ctx.roundRect(60, 24, 330, 60, 18); ctx.fill(); ctx.fillStyle = "#fdf4de"; ctx.fillRect(40, 66, 920, H - 106); ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 6; ctx.strokeRect(690, 100, 220, 70); }
    let s = getState(), y = writeText(ctx, "The case file", { x: 90, y: 90, width: 560, size: 56, weight: 800, color: "#3b2418", measure });
    writeText(ctx, "SOLVED", { x: 690, y: 106, width: 220, size: 44, weight: 800, color: "#c0392b", align: "center", measure });
    for (const [a, b] of awards(s)) y = writeText(ctx, `${a}: ${b}`, { x: 90, y: y + 4, width: 820, size: 30, color: "#6b4226", measure });
    for (const t of truths(s)) {
      y = writeText(ctx, api.names[t.by], { x: 90, y: y + 34, width: 820, size: 24, color: "#96502e", measure });
      y = writeText(ctx, t.text, { x: 90, y, width: 820, size: 34, weight: 700, color: "#2b1a10", measure });
      if (t.story) y = writeText(ctx, t.story, { x: 90, y: y + 4, width: 820, size: 27, weight: 400, color: "#4a3223", measure });
    }
    return writeText(ctx, "Honesty is between you two.", { x: 90, y: y + 40, width: 820, size: 24, weight: 500, style: "italic", color: "#6b4226", align: "center", measure }) + 80;
  });
  function endScreen(first) {
    const box = finishBox(api), winner = winnerOf(first), list = h("div.tl-files"), vote = h("p.tg-note", { role: "status" });
    return {
      el: h("div.tl-room", {}, h("div.tl-folder", {}, h("h2", {}, winner === null ? "A perfect draw" : winner === me ? "You solved the case!" : [them(), " solved the case!"]), h("p.tl-strong", {}, `You ${first.points[me]} ♥  ·  `, them(), ` ${first.points[friend]} ♥`),
        h("div.tg-row", {}, awards(first).map(([a, b]) => h("p.tl-award", {}, h("small", {}, a), h("strong", {}, b)))),
        h("p.tl-strong", {}, "Which truth surprised you most?"), list, vote, h("p", {}, "Honesty is between you two."), keepButtons(api, { name: "case-file", picture: casePicture, text: caseText }), box.el)),
      update(s) {
        box.update(s);
        fill(list, truths(s).map((t) => { const chosen = t.by === friend ? s.surprise[me] === t.round : s.surprise[friend] === t.round, inside = [h("small", {}, t.by === me ? "You" : them()), said(t.text, "bdi.tl-text"), t.story && h("span.tl-story", { dir: "auto" }, t.story), chosen && h("strong", {}, t.by === me ? ["★ ", them(), " did not expect this"] : "★ You did not expect this")];
          return t.by === friend ? h("button.tl-file", { type: "button", "aria-pressed": String(chosen), onclick: () => { api.sound.play("tap"); api.send("surprising", { round: t.round }); } }, inside) : h("div.tl-file", {}, inside); }));
        fill(vote, s.surprise[me] === null ? ["Touch one of the truths of ", them(), "."] : "");
      }
    };
  }

  const SCREENS = { write: writeScreen, ask: askScreen, guess: guessScreen, story: storyScreen, end: endScreen };
  return {
    el: frame.el, social: frame.social,
    update(before, s, message) {
      if (!message) sent = "";
      const ready = { write: s.locked, guess: s.guessed, story: s.next }[s.phase];
      frame.status(ready?.[friend] ? "is ready" : s.phase === "end" ? "is here" : null);
      const phase = s.phase === "over" ? "end" : s.phase;
      if (phase === "start") frame.show("start", () => ({ el: h("p.tg-note", {}, "The lamp is warming up…") }), s);
      else frame.show(phase + s.round, () => SCREENS[phase](s), s);
      api.hint(phase === "start" ? "" : `Round ${s.round} of ${s.settings.rounds} · You ${s.points[me]} ♥ : ${s.points[friend]} ♥`);
      if (message && before.phase !== s.phase) api.sound.play({ ask: "pin", guess: "paper", story: "tear", end: "gold" }[s.phase] ?? "paper");
    },
    result(s) {
      const surprising = ["host", "guest"].filter((p) => s.surprise[p] !== null).map((p) => ({ label: "Most surprising truth, chosen by " + api.names[p], value: (() => { const w = p === "host" ? "guest" : "host", r = s.history[s.surprise[p]]; return r.texts[w][r.truths[w]]; })() }));
      return { winner: winnerOf(s), verified: s.honest, lines: [{ label: "Hearts", value: `${api.names.host} ${s.points.host} : ${s.points.guest} ${api.names.guest}` }, ...awards(s).map(([label, value]) => ({ label, value })), ...surprising] };
    },
    setPaused: frame.setPaused, destroy: frame.destroy
  };
}
