/** Pass the Drawing on the page: the notebook, the swap, and the gallery at the end. */
import { h, fill, drawing, nameOf, icon, inText } from "../../js/shared/dom.js";
import { createZoom } from "../../js/shared/zoom.js";
import { createBoard, createPen } from "../../js/shared/drawing/board.js";
import { createTools } from "../../js/shared/drawing/tools.js";
import { createGallery } from "../../js/shared/drawing/gallery.js";
import { PAGE, undoGroup, redoGroup } from "../../js/shared/drawing/marks.js";
import { pageOf, artistOf, erases } from "./rules.js";
import { THEMES } from "./themes.js";
import { STAMP_ART, stampSvg, stampTurn } from "./stamps.js";

const COLORS = ["#1f2430", "#6b7280", "#b8bec9", "#ffffff", "#7a4a2b", "#c68a55", "#f3cfa8", "#a81e32", "#e5383b", "#ff7a3d", "#ffb02e", "#ffe14d",
  "#b6e04a", "#4caf50", "#1b7340", "#2bb3a3", "#7fd8f2", "#2f8fe0", "#2946b8", "#6a3fc0", "#a86be0", "#e667b8", "#ffb3cf", "#4a2545"];

/** @param {object} api @param {object} logic */
export function createView(api, logic) {
  const me = api.me.id, friend = api.friend.id;
  const timers = new Set();
  const later = (ms, work) => { const t = setTimeout(() => { timers.delete(t); work(); }, ms); timers.add(t); };
  let state = null, paused = false, shownRound = -1, clock = null, galleries = [], kind = -1;

  // ---- drawing ----
  const board = createBoard({ paper: "#fffdf8", erases });
  const mine = () => state.pages[pageOf(me, state.round)];
  const now = () => api.now();
  const isOpen = () => state?.phase === "draw" && now() >= state.opens && (!state.turn.deadline || now() < state.turn.deadline);
  const canDraw = () => !paused && isOpen() && !state.done[me];
  const tools = createTools({ tools: ["pencil", "crayon", "marker", "water", "eraser", "fill"], colors: COLORS, style: { s: 14 }, sound: api.sound,
    onUndo: () => canDraw() && !pen.busy && logic.draw({ op: "undo" }), onRedo: () => canDraw() && !pen.busy && logic.draw({ op: "redo" }) });
  const pen = createPen({ board, by: me, log: mine, layer: () => state.round, style: () => tools.style(), may: canDraw, send: (d) => logic.draw(d), onFull: () => api.toast("This page is full. You can still erase and undo.") });
  const paper = h("div.pd-paper", {}, board.canvas);
  const zoom = createZoom(paper, { ...PAGE, max: 4, label: "Your page", pen: { ...pen, start: (x, y) => { tools.close(); return pen.start(x, y); } } });
  const tape = h("p.pd-tape", { role: "status" });
  const doneButton = h("button.button.pd-done", { type: "button", onclick: () => { api.sound.play("ready"); logic.done(!state.done[me]); } });
  const friendState = h("p.pd-friend", { role: "status" });
  const curtain = h("div.pd-curtain", { hidden: true, role: "status" });
  const desk = h("div.pd-desk", {}, h("div.pd-top", {}, tape, h("div.pd-side", {}, friendState, doneButton)), h("div.pd-sheet", {}, zoom.el, curtain), tools.el);

  // ---- at the end ----
  const look = h("div.pd-look", { hidden: true });
  const el = h("div.pd-page.touch-zoom", {}, desk, look);

  function theme(page, end = false) {
    const own = state.round % 2 === 0;
    const hidden = state.settings.mystery && !own && !end;
    return hidden ? "Mystery theme" : THEMES[state.themes[page]].name;
  }

  function draw() {
    if (!state) return;
    const drawing = state.phase === "draw";
    desk.hidden = !["start", "draw"].includes(state.phase);
    look.hidden = !desk.hidden;
    if (state.phase === "start") { fill(tape, "Finding two themes…"); curtain.hidden = false; api.hint("Get your pencils ready."); }
    if (!drawing) return;
    const page = pageOf(me, state.round), log = mine();
    fill(tape, h("small", {}, `Round ${state.round + 1} of ${state.settings.rounds}`), h("strong", {}, theme(page)));
    tools.can(canDraw() && !!undoGroup(log, me, state.round), canDraw() && !!redoGroup(log, me, state.round));
    const done = state.done[me];
    doneButton.textContent = done ? "Draw more" : "Done";
    doneButton.classList.toggle("primary", !done);
    doneButton.disabled = paused || !isOpen();
    fill(friendState, state.done[friend] ? [nameOf(api.friend.name), " is done."] : "");
    paper.classList.toggle("pd-resting", done);
    api.hint(done ? "Waiting for your friend…" : state.round === 0 ? "Draw your theme." : "Continue your friend's drawing.");
    if (shownRound !== state.round) newPage(page);
    else board.show(log);
    openCurtain();
  }
  /** Shows the theme, or slides the pages across the desk. */
  function newPage(page) {
    const first = shownRound < 0 || state.round === 0;
    const wait = state.opens - now();
    shownRound = state.round;
    board.own.clear();
    tools.close();
    zoom.reset();
    if (wait < 400) { board.show(mine()); return; }
    if (first) {
      board.show(mine());
      fill(curtain, h("div.pd-card", {}, h("p", {}, "Your theme"), h("h2", {}, theme(page)), h("p", {}, "Draw it in your own way!")));
      api.sound.play("paper");
      return;
    }
    fill(curtain, h("div.pd-note", {}, h("h2", {}, "Swap!"), h("p", {}, "Continue ", nameOf(api.friend.name), "'s drawing.")));
    api.sound.play("paper");
    zoom.el.classList.remove("pd-out", "pd-in"); void zoom.el.offsetWidth;
    zoom.el.classList.add("pd-out");
    later(750, () => { if (state.phase !== "draw") return; board.show(mine()); zoom.el.classList.replace("pd-out", "pd-in"); });
  }
  function openCurtain() {
    const closed = state.phase === "start" || now() < state.opens;
    if (curtain.hidden === !closed) return;
    curtain.hidden = !closed;
    if (!closed) { fill(curtain); api.sound.play("ready"); draw(); }
  }
  // The drawing time begins and ends by the shared clock, not by a message.
  clock = setInterval(() => {
    if (state?.phase !== "draw" || paused) return;
    openCurtain();
    if (doneButton.disabled === isOpen()) draw();
    if (!isOpen() && pen.busy) pen.end();
  }, 100);

  // ---- gallery ----
  const stampLayer = [0, 1].map(() => h("div.pd-stamps"));
  let current = 0;
  const tabs = h("div.pd-tabs", { role: "group", "aria-label": "Drawings" }), stage = h("div.pd-stage"), stampBar = h("div.pd-stampbar");
  const finish = h("button.button.primary", { type: "button", onclick: () => { api.sound.play("ready"); logic.finish(); } }, "Finish"), finishText = h("span.pd-friend", { role: "status" });

  function openGallery() {
    if (galleries.length) return;
    galleries = [0, 1].map((page) => createGallery({
      log: state.pages[page], names: api.names, paper: "#fffdf8", erases, sound: api.sound, over: stampLayer[page],
      title: THEMES[state.themes[page]].name, file: THEMES[state.themes[page]].name.toLowerCase().replace(/[^a-z]+/g, "-"),
      steps: Array.from({ length: state.settings.rounds }, (_, i) => ({ layers: i + 1, label: `Round ${i + 1}` })),
      tap: (x, y) => { if (kind >= 0 && x >= 0 && y >= 0 && x <= PAGE.width && y <= PAGE.height) { logic.stamp(page, kind, x, y); } },
      decorate: (ctx) => { for (const s of state.stamps) if (s.page === page) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate((stampTurn(s) * Math.PI) / 180); if (images[s.kind].complete) ctx.drawImage(images[s.kind], -65, -65, 130, 130); ctx.restore(); } }
    }));
    const images = STAMP_ART.map((_, i) => Object.assign(new Image(), { src: "data:image/svg+xml," + encodeURIComponent(stampSvg(i, 260)) }));
    const kinds = STAMP_ART.map(([name], i) => h("button.pd-stamp", { type: "button", title: name + " stamp", "aria-label": name + " stamp", "aria-pressed": "false", onclick: () => { kind = kind === i ? -1 : i; api.sound.play("tap"); drawBar(); } }, drawing(stampSvg(i, 40))));
    const drawBar = () => { kinds.forEach((b, i) => b.setAttribute("aria-pressed", String(i === kind))); stage.classList.toggle("pd-stamping", kind >= 0); note.textContent = kind >= 0 ? "Tap the drawing to stamp it." : "Choose a stamp!"; };
    const note = h("small", {});
    fill(stampBar, note, h("div.pd-kinds", {}, kinds), h("button.icon-button", { type: "button", title: "Take my last stamp away", "aria-label": "Take my last stamp away", onclick: () => logic.unstamp(current) }, icon("undo")));
    drawBar();
    fill(tabs, [0, 1].map((page) => h("button.pd-tab", { type: "button", onclick: () => { api.sound.play("paper"); showPage(page); } }, h("strong", {}, THEMES[state.themes[page]].name), h("small", {}, "begun by ", nameOf(api.names[artistOf(page, 0)])))));
    fill(look, h("div.pd-looktop", {}, tabs, h("div.pd-side", {}, finishText, finish)), stage, stampBar);
    showPage(pageOf(me, 0));
    api.sound.play("found");
  }
  function showPage(page) {
    current = page;
    [...tabs.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === page)));
    fill(stage, galleries[page].el);
    galleries[page].zoom.reset();
  }
  let stamped = [0, 0];
  function drawLook() {
    openGallery();
    [0, 1].forEach((page) => {
      const list = state.stamps.filter((s) => s.page === page);
      if (list.length > stamped[page]) api.sound.play("stamp");
      const grew = list.length > stamped[page];
      stamped[page] = list.length;
      fill(stampLayer[page], list.map((s, i) => { const e = h("span.pd-mark", { class: grew && i === list.length - 1 ? "pd-fresh" : "" }, drawing(stampSvg(s.kind, 130))); e.style.left = s.x + "px"; e.style.top = s.y + "px"; e.style.rotate = stampTurn(s) + "deg"; return e; }));
    });
    finish.disabled = state.finished[me] || paused;
    finish.textContent = state.finished[me] ? "Waiting…" : "Finish";
    fill(finishText, state.finished[friend] ? [nameOf(api.friend.name), " is finished."] : "");
    api.hint("Look at your drawings together.");
  }

  return {
    el,
    update(before, after, message) {
      state = after;
      if (!message) { board.own.clear(); shownRound = -1; }
      if (after.phase === "look" || after.phase === "over") { draw(); drawLook(); } else draw();
    },
    result: () => ({
      winner: null, verified: true,
      lines: [0, 1].map((page) => ({ label: `Begun by ${inText(api.names[artistOf(page, 0)])}`, value: THEMES[state.themes[page]].name })),
      pictures: [0, 1].map((page) => ({ src: galleries[page].dataUrl(), label: THEMES[state.themes[page]].name }))
    }),
    setPaused(value) { paused = value; if (value) pen.end(); if (state) (state.phase === "look" ? drawLook : draw)(); },
    destroy() { clearInterval(clock); for (const t of timers) clearTimeout(t); pen.end(); tools.destroy(); zoom.destroy(); board.destroy(); for (const g of galleries) g.destroy(); el.remove(); }
  };
}
