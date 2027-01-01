/** Worst Advice on the page: a badly printed 1970s advice magazine, with a very confident cat as the editor. */
import { h, fill, drawing, nameOf } from "../../js/shared/dom.js";
import { createFrame, createDrafts, createField, button, primary, said, finishBox, keepButtons, paintCard, writeText } from "../../js/shared/text-page.js";
import { needsGo } from "../../js/shared/turns.js";
import { MAX, STEPS, label, page, problemFor, hasText, laughsOf, ranking } from "./rules.js";
import { PROBLEMS } from "./problems.js";
import { opinion } from "./opinions.js";
import { cat, collage } from "./art.js";

const PRINT = 'Georgia, "Times New Roman", "Noto Serif", serif';
const laughs = (n) => "😂".repeat(n);

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api), drafts = createDrafts(api), them = () => nameOf(api.friend.name);
  let sent = 0, went = 0, paused = false;
  const portrait = new Image(); portrait.src = "data:image/svg+xml," + encodeURIComponent(cat("laughing"));
  const portraitReady = portrait.decode().catch(() => {});
  frame.el.prepend(h("div.wa-paper", { "aria-hidden": "true" }));
  const sheet = (...inside) => h("article.wa-sheet", {}, inside);
  const head = (s, title) => h("header.wa-head", {}, h("span.wa-title", {}, "Worst Advice"), h("span.wa-issue", {}, `Page ${s.pages.length} of ${s.settings.rounds}`), title && h("h2", {}, title));
  /** The letter of a reader, or of the other player in Dear Us. */
  const letter = (text, from) => h("blockquote.wa-letter", {}, h("small", {}, "Dear Worst Advice,"), h("p", {}, said(text)), h("cite", {}, from));
  const reader = (s, p) => (s.settings.mode === "dear" && page(s).problem?.[p === me ? friend : me] ? (p === me ? ["Yours, ", them()] : "Yours, you") : "Yours, a worried reader");

  // ---- writing: a problem, an advice, or what happened afterwards ----
  function writeScreen(s) {
    const { step } = s, key = label(s), note = h("p.tg-note", { role: "status" }), at = page(s), theirs = at.advice?.[friend];
    const field = createField(frame, drafts, { key, max: MAX[step], rows: 4, label: { problem: "Your problem", advice: "Your worst advice", after: "What happened" }[step], first: true, onInput: draw, onEnter: () => lock(false),
      placeholder: { problem: "My hamster has opened a bank…", advice: "The worse, the better…", after: "I followed the advice, and then…" }[step] });
    const go = primary("Send it to print", () => lock(false)), none = button(step === "problem" ? "Take a reader's problem" : "I have no idea", () => lock(true));
    function lock(empty) {
      const now = getState();
      if (frame.paused || now.phase !== "step" || label(now) !== key || now.locked[me] || sent === now.count || (!empty && !field.value)) return;
      sent = now.count; api.sound.play("type"); api.secret.lock(empty ? "" : field.value, key); draw();
    }
    function draw() {
      const now = getState(), done = now.locked[me] || sent === now.count;
      field.input.disabled = done; go.disabled = done || !field.value; none.disabled = done; go.textContent = done ? "At the printer ✓" : "Send it to print";
      fill(note, done ? ["Waiting for ", them(), "…"] : now.locked[friend] ? [them(), " is ready. No stress. Well, a little."] : "");
    }
    const surprise = step === "problem" && button("Give me an idea", () => { if (!field.input.disabled) { field.set(PROBLEMS[Math.floor(Math.random() * PROBLEMS.length)]); field.input.focus(); } });
    const tasks = { problem: ["Dear Us", ["Write a small, silly problem. ", them(), " will answer it."]], advice: [s.settings.mode === "dear" ? [them(), " needs your help"] : "A reader needs your help", "Write the worst possible advice."], after: ["Somebody followed it!", theirs ? ["You are the reader, and you did what ", them(), " said. What happened?"] : [them(), " had no advice. What happened then?"]] };
    return {
      el: h("div.wa-room", {}, sheet(head(s, tasks[step][0]), drawing(step === "problem" ? cat("proud") : collage(s.count * 5 + at.ids[0])),
        step === "advice" && letter(problemFor(s, me), reader(s, me)),
        step === "after" && [letter(problemFor(s, friend), reader(s, friend)), theirs && h("div.wa-advice", {}, h("small", {}, "Our advice, by ", them()), h("p", {}, said(theirs)))],
        h("p.wa-task", {}, tasks[step][1]), field.el, h("div.tg-row", {}, go, surprise, none), note)),
      update: draw
    };
  }

  // ---- both texts are printed ----
  function printed(s) {
    const { mode } = s.settings, at = page(s), shown = s.phase === "show";
    const piece = (p) => {
      const n = at.laughs?.[p === me ? friend : me], after = at.after?.[p === me ? friend : me];
      return h("section.wa-print", { class: p === me ? "wa-mine" : "wa-theirs" }, mode !== "same" && letter(problemFor(s, p), reader(s, p)),
        h("div.wa-advice", {}, h("small", {}, p === me ? "Your advice" : ["The advice of ", them()]), h("p", {}, at.advice[p] ? said(at.advice[p]) : h("em", {}, "(This column was left empty.)"))),
        mode === "worse" && h("div.wa-after", {}, h("small", {}, "What happened, by ", p === me ? them() : "you"), h("p", {}, after ? said(after) : h("em", {}, "(The reader has not been seen since.)"))),
        shown && h("p.wa-got", { "aria-label": `${n} laughs` }, n ? [laughs(n), " ", h("span", {}, "from ", p === me ? them() : "you")] : "no laughs: nothing to read"));
    };
    return [mode === "same" && letter(problemFor(s, me), "Yours, a worried reader"), h("div.wa-pair", {}, piece(me), piece(friend))];
  }
  function laughScreen(s) {
    const key = label(s), some = hasText(page(s), friend), note = h("p.tg-note", { role: "status" });
    const give = (n) => { const now = getState(); if (frame.paused || label(now) !== key || now.locked[me] || sent === now.count) return; sent = now.count; api.sound.play("laugh", n); api.secret.lock(n, key); draw(); };
    const ways = some ? [1, 2, 3].map((n) => h("button.wa-laugh", { type: "button", "aria-label": `${n} ${n === 1 ? "laugh" : "laughs"}`, onclick: () => give(n) }, h("span", {}, laughs(n)), h("small", {}, ["A smile", "A real laugh", "I cannot breathe"][n - 1]))) : [];
    function draw() {
      const now = getState(), done = now.locked[me] || sent === now.count, mine = done ? api.secret.of(key) : null;
      ways.forEach((b, i) => { b.disabled = done; b.setAttribute("aria-pressed", String(mine === i + 1)); });
      fill(note, done ? [some ? "Your laughs are secret until " : "Nothing to laugh about here. Waiting until ", them(), " is ready."] : "");
    }
    return { el: h("div.wa-room", {}, sheet(head(s, "Fresh from the printer"), printed(s), h("p.wa-task", {}, some ? ["How much did ", them(), " make you laugh?"] : [them(), " wrote nothing this time."]), h("div.wa-ways", {}, ways), note)), update: draw };
  }
  function showScreen(s) {
    const n = s.pages.length, note = h("p.tg-note", { role: "status" }), last = n >= s.settings.rounds;
    const go = primary("", () => { if (frame.paused || getState().next[me]) return; api.sound.play("paper"); api.send("next", { round: n }); });
    return {
      el: h("div.wa-room", {}, sheet(head(s, ["The readers are laughing", "This will help nobody", "We are so sorry"][n % 3]), printed(s), h("div.tg-row", {}, go), note)),
      update(now) { go.disabled = now.next[me]; go.textContent = now.next[me] ? "Waiting…" : last ? "To the cover!" : "Next page"; fill(note, now.next[friend] && !now.next[me] && [them(), " is ready."]); }
    };
  }

  // ---- the cover ----
  const verdict = (s) => { const most = s.pages.reduce((sum, x) => sum + (hasText(x, "host") ? 3 : 0) + (hasText(x, "guest") ? 3 : 0), 0); return opinion(most ? laughsOf(s).all / most : 0, s.pages[0]?.ids[0] ?? 0); };
  function cover() {
    const s = getState(), best = ranking(s)[0], W = 900, total = laughsOf(s).all;
    return paintCard(W, (ctx, measure, H) => {
      const text = (t, o) => writeText(ctx, t, { x: 80, width: W - 160, color: "#2a2320", align: "center", measure, ...o });
      if (!measure) {
        ctx.fillStyle = "#f3d9a0"; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#e9b94f"; ctx.beginPath(); ctx.arc(W / 2, 480, 330, 0, 7); ctx.fill();
        ctx.fillStyle = "rgb(200 64 47 / .22)"; for (let y = 190; y < 790; y += 15) for (let x = (y / 15) % 2 ? 8 : 0; x < W; x += 16) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, 5 - Math.abs(x - W / 2) / 95), 0, 7); ctx.fill(); }
        ctx.textAlign = "center"; ctx.direction = "ltr"; ctx.textBaseline = "alphabetic"; ctx.font = `900 132px ${PRINT}`;
        for (const [dx, dy, c] of [[7, 6, "#2f8f88"], [-4, -3, "#f08a3c"], [0, 0, "#a4281c"]]) { ctx.fillStyle = c; ctx.fillText("WORST", W / 2 + dx, 138 + dy, 820); ctx.fillText("ADVICE", W / 2 + dx, 252 + dy, 820); }
        if (portrait.complete && portrait.naturalWidth) ctx.drawImage(portrait, W / 2 - 230, 262, 460, 460);
        ctx.save(); ctx.translate(745, 395); ctx.rotate(0.16); ctx.fillStyle = "#a4281c"; ctx.beginPath(); for (let i = 0; i < 32; i++) ctx.lineTo(Math.cos(i * Math.PI / 16) * (i % 2 ? 84 : 110), Math.sin(i * Math.PI / 16) * (i % 2 ? 84 : 110)); ctx.fill();
        ctx.fillStyle = "#fff8e6"; ctx.font = `900 64px ${PRINT}`; ctx.fillText(String(total), 0, 10); ctx.font = `700 26px ${PRINT}`; ctx.fillText(total === 1 ? "laugh" : "laughs", 0, 42); ctx.restore();
        ctx.save(); ctx.translate(150, 400); ctx.rotate(-0.14); ctx.fillStyle = "#2f6f6a"; ctx.fillRect(-96, -46, 192, 92); ctx.fillStyle = "#fff8e6"; ctx.font = `700 25px ${PRINT}`; ctx.fillText("Nobody should", 0, -7, 176); ctx.fillText("read this!", 0, 26, 176); ctx.restore();
      }
      const box = (y, fillColor, paint) => { const end = paint(y + 14, true) + 26; if (!measure) { ctx.fillStyle = "#2a2320"; ctx.fillRect(57, y + 7, W - 104, end - y); ctx.fillStyle = fillColor; ctx.fillRect(50, y, W - 100, end - y); paint(y + 14, false); } return end; };
      let y = box(735, "#fff8e6", (top, m) => {
        let yy = text("The best advice in this issue", { y: top, size: 27, color: "#a4281c", weight: 800, measure: m });
        if (!best) return text("There was none. We are proud of that.", { y: yy + 8, size: 36, weight: 800, measure: m });
        yy = text(best.problem, { y: yy + 4, size: 25, weight: 500, measure: m }); yy = text(best.text, { y: yy + 10, size: 42, weight: 800, measure: m });
        if (best.after) yy = text(best.after, { y: yy + 8, size: 27, weight: 500, measure: m });
        return text(api.names[best.by], { y: yy + 8, size: 26, color: "#2f6f6a", weight: 700, measure: m });
      }) + 26;
      y = box(y, "#f7c9b6", (top, m) => text(verdict(s), { y: text("The editor says", { y: top, size: 25, color: "#a4281c", weight: 800, measure: m }) + 2, size: 31, weight: 650, measure: m })) + 14;
      return text(`${api.names.host}  &  ${api.names.guest}`, { y, size: 28, weight: 700 }) + 30;
    });
  }
  function endScreen() {
    const s = getState(), box = finishBox(api), got = laughsOf(s), all = ranking(s), place = h("div.wa-cover");
    portraitReady.then(() => { const c = cover(); c.setAttribute("role", "img"); c.setAttribute("aria-label", `The cover of Worst Advice. Best advice: ${all[0]?.text ?? "none"}. The editor says: ${verdict(s)}`); fill(place, c); });
    return {
      el: h("div.wa-room", {}, sheet(h("h2.wa-big", {}, "The new issue is out!"), place, h("p.wa-task", {}, `${got.all} ${got.all === 1 ? "laugh" : "laughs"} together`), h("p.wa-quote", {}, "“", verdict(s), "”"), keepButtons(api, { name: "worst-advice", picture: cover }),
        all.length > 1 && h("details.wa-all", {}, h("summary", {}, "All advice in this issue"), all.map((a) => h("div.wa-advice", {}, h("small", {}, said(a.problem)), h("p", {}, said(a.text)), a.after && h("p.wa-then", {}, said(a.after)), h("small", {}, a.by === me ? "You" : them(), " ", laughs(a.laughs))))), box.el)),
      update: box.update
    };
  }

  function start(s) { if (!paused && needsGo(s.turn, me) && went !== s.count) { went = s.count; api.send("go", { n: s.count }); } }
  return {
    el: frame.el, social: frame.social,
    update(before, s, message) {
      if (!message) sent = went = 0;
      frame.status(s.phase === "step" ? (s.locked[friend] ? "is ready" : s.step === "laughs" ? "is reading…" : null) : s.phase === "show" && s.next[friend] ? "is ready" : "is here");
      if (s.phase === "start" || (s.phase === "deal" && !s.pages.length)) frame.show("start", () => ({ el: h("div.wa-room", {}, sheet(drawing(cat("proud")), h("p.wa-task", {}, "The editor is opening the letters…"))) }), s);
      else if (s.phase === "step") frame.show(label(s), () => (s.step === "laughs" ? laughScreen(s) : writeScreen(s)), s);
      else if (s.phase === "show") frame.show("show-" + s.pages.length, () => showScreen(s), s);
      else if (s.phase !== "deal") frame.show("end", endScreen, s);
      const steps = STEPS[s.settings.mode];
      api.hint(s.phase === "step" ? `Page ${s.pages.length}, step ${steps.indexOf(s.step) + 1} of ${steps.length}` : "");
      if (message && (before.phase !== s.phase || before.count !== s.count)) {
        if (s.phase === "step" && s.step === "laughs") api.sound.play("press");
        if (s.phase === "show") api.sound.play("laugh", Math.max(1, page(s).laughs[friend]));
        if (s.phase === "end") api.sound.play("meow");
      }
      start(s);
    },
    result(s) {
      const got = laughsOf(s), c = cover();
      return { winner: null, verified: s.honest, lines: [{ label: "Laughs together", value: String(got.all) }, { label: "Laughs received", value: `${api.names.host} ${got.host} · ${api.names.guest} ${got.guest}` }, { label: "Pages printed", value: String(s.pages.length) }], pictures: [{ src: c.toDataURL("image/png"), label: "The cover" }] };
    },
    setPaused(value) { paused = value; frame.setPaused(value); if (!value) start(getState()); }, destroy: frame.destroy
  };
}
