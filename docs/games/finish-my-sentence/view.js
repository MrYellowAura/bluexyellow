/** Finish My Sentence on the page: an old notebook with a different page for every category. */
import { h, fill, drawing, nameOf } from "../../js/shared/dom.js";
import { createFrame, createDrafts, createField, button, primary, said, finishBox, keepButtons, paintCard, writeText, isRtl } from "../../js/shared/text-page.js";
import { label, sentenceOf, partsOf, joined, needsHearts, heartsOf, bookOf, MAX, STORY_MAX, STORY_FROM, STORY_TO, OWN_MAX, OWN_COUNT, TALK_MAX } from "./rules.js";
import { CATEGORIES } from "./sentences.js";
import { pressed } from "./art.js";

const nameOfCategory = (id) => CATEGORIES.find((c) => c.id === id)?.name ?? "Our own page";

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api), drafts = createDrafts(api);
  const them = () => nameOf(api.friend.name), who = (p) => (p === me ? "You" : them());
  let sent = "", added = 0;
  frame.el.prepend(h("div.fs-table", { "aria-hidden": "true" }));

  /** What somebody wrote. English letters appear like handwriting; Kurdish letters stay connected and fade in. */
  const ink = (text, className = "") => h("bdi.fs-ink", { dir: "auto", class: (isRtl(text) ? "fs-kurdish " : "") + className }, text);
  /** A page of the notebook. */
  function sheet(category, ...content) {
    return h("section.fs-sheet", { "data-paper": category }, h("span.fs-rings", { "aria-hidden": "true" }), h("span.fs-thing", { "aria-hidden": "true" }, drawing(pressed(category))), content);
  }
  const sentence = (text, ending = null) => { const [a, b] = partsOf(text); return h("p.fs-sentence", { dir: "auto" }, a, ending ?? h("span.fs-gap", {}, "…"), b); };

  // ---- before the first page ----
  function prepareScreen(first) {
    const groups = h("div.fs-groups"), list = h("ul.fs-own"), note = h("p.tg-note", { role: "status" }), left = h("p.fs-small");
    const field = createField(frame, drafts, { key: "own", max: OWN_MAX, label: "Your own beginning", placeholder: "You never told me why…", onEnter: add });
    const go = primary("Open the notebook", () => { api.sound.play("ready"); api.send("ready"); });
    const remember = (texts) => api.memory.set({ own: texts });
    const own = () => getState().own.filter((o) => o.by === me).map((o) => o.text);
    function add() { const text = field.value; if (frame.paused || text.length < 3 || own().length >= OWN_COUNT) return; api.send("own", { text }); remember([...new Set([...own(), text])]); field.clear(); api.sound.play("pen"); }
    return {
      el: h("div.fs-room", {}, sheet("own", h("h2", {}, "Before we write…"),
        first.settings.pages === "choose" && [h("p", {}, "Which pages do you want? You both can choose."), groups],
        h("p", {}, h("strong", {}, "Write our own: "), `begin a sentence only you two understand. Up to ${OWN_COUNT} each, or none.`), h("div.fs-line", {}, field.el, button("Add", add)), left, list, note, go)),
      update(s) {
        fill(groups, CATEGORIES.map((c) => { const on = s.categories.includes(c.id); return h("button.fs-group", { type: "button", "aria-pressed": String(on), onclick: () => { api.sound.play("tap"); api.send("category", { id: c.id, on: !on }); } }, h("span", { "aria-hidden": "true" }, on ? "✓" : c.sign), " ", c.name); }));
        fill(list, s.own.map((o) => h("li", {}, h("small", {}, who(o.by), ": "), ink(o.text), o.by === me && h("button.fs-remove", { type: "button", "aria-label": "Remove " + o.text, onclick: () => { api.send("unown", { text: o.text }); remember(own().filter((t) => t !== o.text)); } }, "×"))));
        left.textContent = s.settings.pages === "choose" && !s.categories.length ? "No page chosen means: surprise us with all of them." : "";
        go.disabled = s.ready[me]; go.textContent = s.ready[me] ? "Waiting…" : "Open the notebook";
        fill(note, s.ready[friend] && !s.ready[me] && [them(), " is ready to write."]);
      }
    };
  }

  // ---- both write ----
  const neutral = (locks, skip = true) => h("div.tg-row", {}, button("Another sentence", () => { if (!frame.paused) { api.sound.play("paper"); api.send("swap", { page: locks }); } }), skip && button("Skip", () => { if (!frame.paused) { api.sound.play("paper"); api.send("skip", { page: locks }); } }));
  function writeScreen(first) {
    const key = label(first), item = sentenceOf(first, first.card), mind = first.settings.mode === "mind", writer = first.writer === me;
    const note = h("p.tg-note", { role: "status" }), go = primary("Ready", lock);
    const field = createField(frame, drafts, { key: `${key}-${first.card}`, max: MAX, rows: 3, label: "Your ending", placeholder: mind && !writer ? "They wrote…" : "…", first: true, onInput: draw, onEnter: lock });
    const locked = () => getState().locked[me] || sent === key;
    function draw() {
      const done = locked(), s = getState();
      field.input.disabled = done; go.disabled = done || !field.value; go.textContent = done ? "Written ✓" : "Ready";
      fill(note, done ? ["Your ending is folded and safe. ", them(), " is still writing…"] : s.locked[friend] ? [them(), " is ready. Take your time."] : "");
    }
    function lock() { if (frame.paused || locked() || !field.value || getState().phase !== "write") return; sent = key; api.sound.play("pen"); api.secret.lock(field.value, key); draw(); }
    return {
      el: h("div.fs-room", {}, sheet(item.category, h("p.fs-small", {}, nameOfCategory(item.category)),
        mind && h("p.fs-role", {}, writer ? "Finish it honestly. " : ["What will ", them(), " write?"], writer && [them(), " tries to read your mind."]),
        sentence(item.text), h("div.fs-writing", {}, field.el), go, note, neutral(first.locks))),
      update(s) { draw(); frame.atEnd(s.locked[me] ? null : s.turn, lock); }
    };
  }

  // ---- Runaway Story ----
  const storyLines = (s, item, lines) => [sentence(item.text, h("span")), lines.map((l) => h("p.fs-part", { class: "fs-by-" + l.by, dir: "auto" }, h("small", {}, who(l.by), " "), ink(l.text)))];
  function storyScreen(first) {
    const item = sentenceOf(first, first.card), text = h("div.fs-story", { role: "log" }), note = h("p.tg-note", { role: "status" }), tools = h("div.tg-row");
    const field = createField(frame, drafts, { key: `story-${first.locks}`, max: STORY_MAX, rows: 2, label: "The next part", placeholder: "And then…", first: true, onInput: () => draw(getState()), onEnter: add });
    const go = primary("Add to the story", add);
    let shown = -1;
    const mine = (s) => s.phase === "story" && s.turn.player === me && added !== s.turn.number;
    function add() { const s = getState(); if (frame.paused || !mine(s) || !field.value) return; added = s.turn.number; api.sound.play("pen"); api.send("add", { text: field.value, turn: s.turn.number }); field.clear(); draw(s); }
    function draw(s) {
      go.disabled = !mine(s) || !field.value;
      fill(note, mine(s) ? "Your turn." : [them(), " is writing the next part. You can already think of yours."]);
    }
    return {
      el: h("div.fs-room", {}, sheet(item.category, h("p.fs-small", {}, nameOfCategory(item.category)), text, h("div.fs-writing", {}, field.el), go, note, tools)),
      update(s) {
        if (shown !== s.lines.length) { shown = s.lines.length; fill(text, storyLines(s, item, s.lines)); text.scrollTop = text.scrollHeight; }
        fill(tools, h("span.fs-small", {}, `Part ${Math.min(s.lines.length + 1, STORY_TO)} of ${STORY_FROM} to ${STORY_TO}`), !s.lines.length && neutral(first.locks, false), s.lines.length >= STORY_FROM && button(s.wantEnd[me] ? "Waiting… (go on instead)" : s.wantEnd[friend] ? "Yes, the end" : "The end?", () => api.send("theend", { yes: !s.wantEnd[me] })), s.wantEnd[friend] && !s.wantEnd[me] && h("span", {}, them(), " would like to end it here."));
        draw(s); frame.atEnd(mine(s) ? s.turn : null, add);
      }
    };
  }

  // ---- the page is open ----
  function showScreen(first) {
    const page = first.pages.at(-1), item = sentenceOf(first, page.id), mind = page.writer !== null, story = page.lines !== null;
    const hearts = h("div.fs-hearts"), fav = h("button.button.fs-fav", { type: "button", onclick: () => { api.sound.play("tap"); api.send("fav", { yes: !getState().pages.at(-1).favs[me] }); } });
    const talk = h("div.fs-talk", { role: "log" }), note = h("p.tg-note", { role: "status" }), go = primary("Next page", () => { api.sound.play("paper"); api.send("next"); }), stop = button("Close the book", () => api.send("close", { yes: !getState().close[me] }));
    const field = createField(frame, drafts, { key: "talk-" + first.locks, max: MAX, label: "Your reply", placeholder: "Write back…", onEnter: say });
    const box = h("div.fs-reply", {}, talk, h("div.fs-line", {}, field.el, button("Send", say)));
    function say() { const text = field.value; if (!text || frame.paused || getState().pages.at(-1).talk.length >= TALK_MAX) return; api.sound.play("message"); api.send("talk", { text }); field.clear(); }
    const more = button("Tell me more", () => { api.sound.play("message"); api.send("talk", { more: true }); });
    const card = (p) => h("div.fs-ending", { class: "fs-by-" + p }, h("small", {}, mind ? (p === page.writer ? [who(p), p === me ? " wrote" : " wrote"] : [who(p), p === me ? " guessed" : " guessed"]) : who(p)), page.endings[p] ? sentence(item.text, ink(page.endings[p], "fs-new")) : h("p.fs-small", {}, "left this page open"));
    const order = mind ? [page.writer, page.writer === "host" ? "guest" : "host"] : [me, friend];
    let drawn = 0;
    return {
      el: h("div.fs-room", {}, h("div", { class: page.gold ? "fs-gold" : "" }, sheet(item.category, h("p.fs-small", {}, nameOfCategory(item.category)),
        page.gold && h("h2.fs-practised", {}, "Did you two practise this?"), story ? h("div.fs-story.fs-whole", {}, storyLines(first, item, page.lines)) : h("div.fs-two", {}, order.map(card)),
        hearts, h("div.tg-row", {}, fav, more), box, note, h("div.tg-row", {}, go, stop)))),
      update(s) {
        const p = s.pages.at(-1), last = !story && s.settings.count > 0 && s.page >= s.settings.count;
        fill(hearts, mind && p.endings.host && p.endings.guest && (p.writer === me
          ? [h("span", {}, "How close was it?"), [0, 1, 2, 3].map((n) => h("button.fs-heart", { type: "button", "aria-pressed": String(p.hearts === n), "aria-label": n === 1 ? "1 heart" : `${n} hearts`, onclick: () => { api.sound.play("glow", n); api.send("hearts", { n }); } }, n ? "♥".repeat(n) : "not at all"))]
          : p.hearts === null ? h("span", {}, them(), " is thinking about how close you were…") : h("strong", {}, p.hearts ? `${"♥".repeat(p.hearts)} for both of you` : "Not close at all. Still a lovely idea!")));
        fav.setAttribute("aria-pressed", String(p.favs[me])); fill(fav, h("span", {}, p.favs[me] ? "♥ In tonight's book" : "♡ Tonight's favourite", p.favs[friend] && [" · ", them(), " ♥"]));
        for (const t of p.talk.slice(drawn)) talk.append(h("p", { class: t.by === me ? "fs-me" : "" }, h("strong", {}, who(t.by), ": "), t.more ? h("em", {}, "Tell me more!") : said(t.text)));
        if (drawn !== p.talk.length) { drawn = p.talk.length; talk.scrollTop = talk.scrollHeight; }
        const wait = needsHearts(p) && p.writer === me;
        go.disabled = s.next[me] || wait; go.textContent = s.next[me] ? "Waiting…" : story ? "Another story" : last ? "To the last page" : "Next page";
        stop.hidden = last; stop.textContent = s.close[me] ? "Keep it open" : s.close[friend] ? "Yes, close the book" : "Close the book";
        fill(note, wait ? "Give the hearts first." : s.close[friend] && !s.close[me] ? [them(), " would like to close the book here."] : s.close[me] ? ["Asking ", them(), "…"] : s.next[friend] && !s.next[me] ? [them(), " is ready for the next one."] : "");
      }
    };
  }

  // ---- the book ----
  const plain = (s, p) => { const text = sentenceOf(s, p.id).text; return p.lines ? [joined(text, " ").replace(/\s+$/, "…"), ...p.lines.map((l) => l.text)] : ["host", "guest"].filter((x) => p.endings[x]).map((x) => `${api.names[x]}: ${joined(text, p.endings[x])}`); };
  const asText = () => { const s = getState(), book = bookOf(s); return ["Finish My Sentence", book.favourites ? "Tonight's favourites" : "Tonight's pages", "", ...book.pages.flatMap((p) => [...plain(s, p), ""])].join("\n"); };
  const picture = () => { const s = getState(), book = bookOf(s); return paintCard(1000, (ctx, measure, H) => {
    if (!measure) { ctx.fillStyle = "#8a5a44"; ctx.fillRect(0, 0, 1000, H); ctx.fillStyle = "#fbf3df"; ctx.fillRect(36, 36, 928, H - 72); ctx.fillStyle = "#e9b9bd"; ctx.fillRect(104, 36, 3, H - 72); ctx.fillStyle = "#cfdbe0"; for (let y = 210; y < H - 60; y += 44) ctx.fillRect(36, y, 928, 2); }
    let y = writeText(ctx, "Finish My Sentence", { x: 140, y: 60, width: 780, size: 52, weight: 800, color: "#5b3a2c", measure });
    y = writeText(ctx, `${book.favourites ? "Tonight's favourites" : "Tonight's pages"} · ${api.names.host} + ${api.names.guest}`, { x: 140, y, width: 780, size: 26, color: "#8a5a44", measure }) + 20;
    for (const p of book.pages.slice(0, 40)) { for (const line of plain(s, p)) y = writeText(ctx, line, { x: 140, y: y + 6, width: 780, size: 31, weight: 600, color: "#2c3f5e", measure }); y += 34; }
    return y + 60;
  }); };
  function endScreen(first) {
    const box = finishBox(api), book = bookOf(first), hearts = heartsOf(first);
    return { el: h("div.fs-room", {}, sheet("only-us", h("h2", {}, book.pages.length ? book.favourites ? "Tonight's favourites" : "Tonight's pages" : "An empty book is a beginning"), first.settings.mode === "mind" && h("p", {}, h("strong", {}, `${hearts} ♥`), " together"),
      h("div.fs-book", {}, book.pages.map((p) => { const item = sentenceOf(first, p.id); return h("article", {}, p.lines ? storyLines(first, item, p.lines) : ["host", "guest"].filter((x) => p.endings[x]).map((x) => h("div", { class: "fs-by-" + x }, h("small", {}, who(x)), sentence(item.text, ink(p.endings[x]))))); })),
      book.pages.length > 0 && keepButtons(api, { name: "our-sentences", picture, text: asText }), box.el)), update: box.update };
  }

  const SCREENS = { prepare: prepareScreen, write: writeScreen, story: storyScreen, show: showScreen, end: endScreen };
  return {
    el: frame.el, social: frame.social,
    update(before, s, message) {
      if (!message) { sent = ""; added = 0; }
      const phase = s.phase === "over" ? "end" : s.phase, ready = { prepare: s.ready, write: s.locked, show: s.next }[phase];
      frame.status(ready?.[friend] ? "is ready" : phase === "end" ? "is here" : null);
      if (phase !== "write" && phase !== "story") frame.atEnd(null);
      if (phase === "start" || phase === "pick") frame.show("turning" + s.locks, () => ({ el: h("div.fs-room", {}, h("p.tg-note.fs-turning", {}, "Turning the page…")) }), s);
      else frame.show(phase + s.locks, () => SCREENS[phase](s), s);
      const { mode, count } = s.settings;
      api.hint(phase === "prepare" ? "Get your notebook ready" : ["write", "show"].includes(phase) && mode !== "story" ? (count ? `Page ${s.page} of ${count}` : `Page ${s.page}`) + (mode === "mind" ? ` · ${heartsOf(s)} ♥` : "") : phase === "story" ? "One story, two writers" : "");
      if (message && before.phase !== s.phase) { if (phase === "show") api.sound.play(s.pages.at(-1).gold ? "gold" : "paper"); if (phase === "write") api.sound.play("paper"); }
      if (message?.type === "add" && s.lines.length > before.lines.length && message.from !== me) api.sound.play("pen");
    },
    result(s) {
      const book = bookOf(s), gold = s.pages.filter((p) => p.gold).length;
      return { winner: null, verified: s.honest, lines: [{ label: "Pages written", value: String(s.pages.length) }, ...(s.settings.mode === "mind" ? [{ label: "Hearts together", value: String(heartsOf(s)) }] : []), ...(gold ? [{ label: "Golden pages", value: String(gold) }] : []), ...(book.favourites ? [{ label: "Tonight's favourites", value: String(book.pages.length) }] : [])] };
    },
    setPaused: frame.setPaused, destroy: frame.destroy
  };
}
