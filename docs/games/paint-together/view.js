/** Paint Together on the page: choosing a painting, the easel, and the framed result. */
import { h, fill, drawing, nameOf, icon, inText } from "../../js/shared/dom.js";
import { createZoom } from "../../js/shared/zoom.js";
import { createBoard, createPen } from "../../js/shared/drawing/board.js";
import { createTools } from "../../js/shared/drawing/tools.js";
import { createGallery } from "../../js/shared/drawing/gallery.js";
import { PAGE, undoGroup, redoGroup } from "../../js/shared/drawing/marks.js";
import { createGlow } from "./glow.js";
import { taskOf, canFlip, TITLE_MAX } from "./rules.js";
import { LEVELS, paintingsFor, paintingOf, exampleSrc } from "./paintings/index.js";

const COLORS = ["#1c1f26", "#6d7480", "#c3c8cf", "#ffffff", "#5b3524", "#a8683c", "#e8bd93", "#b3232f", "#ef4f3f", "#ff9040", "#f6c235", "#fff0a6",
  "#a9d15a", "#4c9a4e", "#1f5a41", "#2ba59a", "#93d6ea", "#3e86c9", "#1f3f86", "#5e45a8", "#a986dc", "#e566a4", "#f8b8c6"];
const TOOLS = ["pencil", "ink", "marker", "chalk", "water", "oil", "spray", "eraser", "fill"];

/** @param {object} api @param {object} logic */
export function createView(api, logic) {
  const me = api.me.id, friend = api.friend.id;
  let state = null, paused = false, shownStep = -1, shownFlip = false, guides = true, gallery = null, cursorTimer = null;

  // ---- choosing ----
  const pick = h("section.pt-pick", { hidden: true });
  let cards = new Map(), surprise = null;
  function buildPick() {
    const level = LEVELS[state.settings.level]?.label, list = paintingsFor(state.settings.level);
    cards = new Map(list.map((p) => [p.id, h("button.pt-card", { type: "button", onclick: () => { api.sound.play("click"); (api.isHost ? logic.pick : logic.like)(p.id); } },
      h("img", { src: exampleSrc(p), alt: "", loading: "lazy", width: 400, height: 300 }), h("strong", {}, p.title), h("small", {}, `${p.style}, ${p.steps.length} steps${p.duo ? ", for two" : ""}`), h("span.pt-heart", { hidden: true }))]));
    surprise = api.isHost && h("button.button.primary", { type: "button", onclick: () => { api.sound.play("ready"); logic.pick(list[Math.floor(api.random() * list.length)].id); } }, "Surprise us");
    fill(pick, h("div.pt-picktop", {}, h("h2", {}, api.isHost ? "Choose a painting" : [nameOf(api.friend.name), " chooses a painting"]), h("p", {}, api.isHost ? level ? `${level} paintings` : "Each of you paints one part of the story." : "Tap the one you like, and your friend will see it."), surprise), h("div.pt-cards", {}, [...cards.values()]));
  }
  function drawPick() {
    if (!cards.size) buildPick();
    for (const [id, card] of cards) {
      const heart = card.lastChild, liked = state.liked === id;
      heart.hidden = !liked;
      if (liked) fill(heart, nameOf(api.names.guest), " likes this");
      card.disabled = paused;
    }
    if (surprise) surprise.disabled = paused;
    api.hint(api.isHost ? "Choose what you will paint." : "Your friend is choosing.");
  }

  // ---- painting ----
  let glow = null;
  const board = createBoard({ paper: "#fffefa", painted: () => glow?.look() });
  const canDraw = () => !paused && state?.phase === "paint";
  const tools = createTools({ tools: TOOLS, colors: COLORS, style: { s: 12 }, extras: true, sound: api.sound,
    onUndo: () => canDraw() && !pen.busy && logic.draw({ op: "undo" }), onRedo: () => canDraw() && !pen.busy && logic.draw({ op: "redo" }) });
  const pen = createPen({ board, by: me, log: () => state.log, layer: () => 0, style: () => tools.style(), may: canDraw, send: (d) => logic.draw(d),
    onFull: () => api.toast("This page is full. You can still undo."), hover: (x, y) => canDraw() && logic.cursor(x, y) });
  glow = createGlow(board, (mine, theirs) => { for (const [who, part] of [[me, mine], [friend, theirs]]) { const heart = tasks.querySelector(`.pt-${who} .pt-full`); if (!heart) continue; heart.style.setProperty("--full", Math.round(part * 100) + "%"); heart.classList.toggle("pt-lovely", part > 0.85); } });
  const guideBox = h("div.pt-guides", { "aria-hidden": "true" }, glow.canvas);
  const cursor = h("div.pt-cursor", { class: "pt-" + friend, hidden: true, "aria-hidden": "true" }, drawing('<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 2l17 8-7 3-3 7z" fill="currentColor" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>'), nameOf(api.friend.name));
  const page = h("div.pt-paper", {}, board.canvas, guideBox, cursor);
  const zoom = createZoom(page, { ...PAGE, max: 5, label: "Your painting", pen: { ...pen, start: (x, y) => { tools.close(); return pen.start(x, y); } } });
  const steps = h("ol.pt-steps"), tasks = h("div.pt-tasks", { role: "status" });
  const next = h("button.button.primary", { type: "button", onclick: () => want("next") }), back = h("button.button", { type: "button", onclick: () => want("back") });
  const wish = h("p.pt-wish", { role: "status" });
  const flipButton = h("button.button.pt-small.pt-flip", { type: "button", hidden: true, onclick: () => { api.sound.play("paper"); logic.flip(); } }, icon("swap"), "Swap parts");
  const guideButton = h("button.button.pt-small", { type: "button", onclick: () => { guides = !guides; api.sound.play("tap"); drawGuides(); } }, icon("eye"), h("span", {}));
  const example = h("img", { alt: "The finished example", width: 400, height: 300 });
  const exampleBox = h("button.pt-sample", { type: "button", "aria-label": "Make the example larger or smaller", onclick: () => { exampleBox.classList.toggle("pt-large"); api.sound.play("tap"); } }, example);
  const exampleButton = h("button.button.pt-small", { type: "button", "aria-pressed": "true", onclick: () => { exampleBox.hidden = !exampleBox.hidden; exampleButton.setAttribute("aria-pressed", String(!exampleBox.hidden)); api.sound.play("paper"); } }, icon("fit"), "Example");
  const studio = h("section.pt-studio", { hidden: true },
    h("div.pt-top", {}, h("div.pt-plan", {}, steps, tasks), h("div.pt-go", {}, wish, back, next)),
    h("div.pt-easel", {}, zoom.el, h("div.pt-look", {}, h("div.pt-switches", {}, flipButton, guideButton, exampleButton), exampleBox)), tools.el);

  function want(what) {
    api.sound.play("ready");
    logic.want(state.wants[me] === what ? "" : what);
  }
  function drawGuides() {
    guideBox.hidden = !guides;
    guideButton.setAttribute("aria-pressed", String(guides));
    guideButton.lastChild.textContent = "Guide";
  }
  function drawStudio() {
    const painting = paintingOf(state.painting), count = painting.steps.length, last = state.step === count - 1;
    if (shownStep !== state.step || shownFlip !== state.flip) {
      shownFlip = state.flip;
      const first = shownStep < 0;
      shownStep = state.step;
      if (first) example.src = exampleSrc(painting);
      fill(steps, painting.steps.map((_, i) => h("li", { class: i < state.step ? "pt-past" : i === state.step ? "pt-now" : "", "aria-current": i === state.step ? "step" : undefined }, String(i + 1))));
      fill(tasks, [me, friend].map((p) => h("p.pt-task", { class: "pt-" + p }, h("b", {}, p === me ? "You" : nameOf(api.friend.name)), h("span", {}, taskOf(painting, state.step, p, state.flip)[0]), h("i.pt-full", { "aria-hidden": "true" }))));
      glow.show({ mine: taskOf(painting, state.step, me, state.flip)[1], theirs: taskOf(painting, state.step, friend, state.flip)[1], me, before: { ...state.log, marks: state.log.marks.slice(0, state.from), open: {} } });
      drawGuides();
    }
    flipButton.hidden = !canFlip(state);
    flipButton.disabled = paused;
    board.show(state.log);
    tools.can(canDraw() && !!undoGroup(state.log, me, 0), canDraw() && !!redoGroup(state.log, me, 0));
    const mine = state.wants[me], theirs = state.wants[friend];
    next.textContent = mine === "next" ? "Wait, not yet" : last ? "Finish" : "Continue";
    back.textContent = mine === "back" ? "Stay here" : "Back";
    back.hidden = state.step === 0;
    next.disabled = back.disabled = paused;
    fill(wish, theirs && theirs !== mine ? [nameOf(api.friend.name), theirs === "next" ? " is happy with this step." : " wants to go back a step."] : mine ? "Waiting for your friend…" : "");
    api.hint(canFlip(state) ? "Paint your glowing part, or swap parts first." : "Paint your glowing part. It is only a guide.");
  }

  // ---- the result ----
  const show = h("section.pt-show", { hidden: true });
  const input = h("input.pt-title", { type: "text", maxLength: TITLE_MAX, dir: "auto", "aria-label": "Title of your painting", autocomplete: "off", oninput: () => drawShow() });
  const suggest = h("button.button", { type: "submit" }, "Use this title");
  const agree = h("button.button.primary", { type: "button", onclick: () => { api.sound.play("stamp"); logic.agree(); } }), agreeText = h("p.pt-wish", { role: "status" });
  let shownTitle = null;
  function buildShow() {
    const painting = paintingOf(state.painting);
    gallery = createGallery({ log: state.log, names: api.names, title: "Your painting", file: painting.id, paper: "#fffefa", sound: api.sound });
    fill(show,
      h("div.pt-hang", {}, gallery.el, h("figure.pt-original", {}, h("img", { src: exampleSrc(painting), alt: "The example", width: 400, height: 300 }), h("figcaption", {}, "The example: ", h("em", {}, painting.title)))),
      h("form.pt-label", { onsubmit: (e) => { e.preventDefault(); api.sound.play("paper"); logic.title(input.value); } }, input, suggest, agree, agreeText));
    api.sound.play("found");
  }
  function drawShow() {
    if (!gallery) buildShow();
    if (shownTitle !== state.title) { shownTitle = state.title; input.value = state.title; }
    const changed = input.value.trim() !== state.title && input.value.trim() !== "";
    suggest.hidden = !changed;
    suggest.disabled = paused;
    agree.hidden = changed;
    agree.disabled = paused || state.agreed[me];
    agree.textContent = state.agreed[me] ? "Waiting…" : "Hang it up";
    fill(agreeText, state.agreed[friend] ? [nameOf(api.friend.name), " likes this title."] : "");
    api.hint("Choose a title together.");
  }

  const el = h("div.pt-page.touch-zoom", {}, pick, studio, show);
  function draw() {
    pick.hidden = state.phase !== "pick";
    studio.hidden = state.phase !== "paint";
    show.hidden = !["look", "over"].includes(state.phase);
    if (!pick.hidden) drawPick(); else if (!studio.hidden) drawStudio(); else drawShow();
  }

  return {
    el,
    update(before, after, message) {
      state = after;
      if (!message) { board.own.clear(); shownStep = -1; }
      if (message && before.phase === "paint" && after.phase === "paint" && before.step !== after.step) api.sound.play("found");
      if (after.phase !== "paint") { pen.end(); board.own.clear(); }
      draw();
    },
    /** The friend's pen. It rests for a moment and then disappears. */
    cursor(x, y) {
      cursor.hidden = false;
      cursor.style.left = x + "px";
      cursor.style.top = y + "px";
      clearTimeout(cursorTimer);
      cursorTimer = setTimeout(() => { cursor.hidden = true; }, 4000);
    },
    result() {
      const painting = paintingOf(state.painting);
      return { winner: null, verified: true, lines: [{ label: "Your painting", value: state.title }, { label: `${inText(api.names.host)} and ${inText(api.names.guest)} painted`, value: painting.title }],
        pictures: [{ src: gallery.dataUrl(), label: state.title }, { src: exampleSrc(painting), label: "The example" }] };
    },
    setPaused(value) { paused = value; if (value) { pen.end(); cursor.hidden = true; } if (state) draw(); },
    destroy() { clearTimeout(cursorTimer); pen.end(); tools.destroy(); zoom.destroy(); glow.destroy(); board.destroy(); gallery?.destroy(); el.remove(); }
  };
}
