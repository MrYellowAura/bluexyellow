/**
 * The page parts that all text games share: the frame with quick reactions and "is writing",
 * text fields that survive a refresh, and "Keep this". Styles: css/text-games.css.
 */
import { h, fill, nameOf, icon } from "./dom.js";
import { cleanText } from "./text.js";
import { REACTIONS } from "./text-game.js";

const DOING = ["is thinking…", "is writing…", "is looking around…"];

/** One text from the player, always shown in its own direction. */
export const said = (text, tag = "bdi.tg-said") => h(tag, { dir: "auto" }, text);

/** @param {object} api @param {{className?:string}} [o] */
export function createFrame(api, { className = "" } = {}) {
  const timers = new Set();
  const later = (ms, work) => { const t = setTimeout(() => { timers.delete(t); work(); }, ms); timers.add(t); return t; };
  let sent = 0, quiet = null, theirs = 0, ready = null, shown = null, screen = null, paused = false;

  // ---- what the friend does ----
  const status = h("p.tg-status", { role: "status" });
  function drawStatus() { fill(status, nameOf(api.friend.name), " ", ready ?? DOING[theirs]); }
  function doing(what) {
    clearTimeout(quiet);
    if (what === 1) quiet = setTimeout(() => doing(0), 2500);
    if (what === sent || paused) return;
    sent = what;
    api.send("doing", { what });
  }

  // ---- reactions ----
  let last = 0;
  const react = (k) => { const now = performance.now(); if (paused || now - last < 350) return; last = now; api.send("react", { k }); };
  const bar = h("div.tg-reactions", { role: "group", "aria-label": "Quick reactions" }, REACTIONS.map((r, k) => h("button.tg-react", { type: "button", class: r.length > 3 ? "tg-text" : "", onclick: () => react(k) }, r)));
  const air = h("div.tg-air", { role: "status" });
  function float(...content) {
    const bubble = h("p.tg-float", {}, content);
    air.append(bubble);
    while (air.childElementCount > 4) air.firstChild.remove();
    later(3200, () => bubble.remove());
  }

  let watched = null, ended = null;
  const clock = setInterval(() => {
    if (!watched || paused || api.now() < watched.turn.deadline || ended === watched.turn.number) return;
    ended = watched.turn.number;
    watched.work();
  }, 200);

  const main = h("div.tg-main");
  const el = h("div.tg", { class: className }, main, h("div.tg-social", {}, status, bar), air);
  drawStatus();

  const frame = {
    el, main, later, doing, float,
    /** Builds a screen once for each key, and then only updates it. @param {() => {el:Node, update?:(state:object)=>void}} build */
    show(key, build, state) {
      if (key !== shown) {
        shown = key;
        screen = build();
        fill(main, screen.el);
        main.scrollTop = 0;
        const first = main.querySelector("[data-first]");
        if (first && matchMedia("(hover: hover)").matches) first.focus({ preventScroll: true });
      }
      screen.update?.(state);
      return screen;
    },
    get key() { return shown; },
    /** Says something better than "is thinking", for example "is ready". Null goes back. */
    status(text) { ready = text; drawStatus(); },
    /** Messages that only this frame shows. */
    social(m) {
      const mine = m.from === api.me.id;
      if (m.type === "doing") { if (!mine) { theirs = m.data.what; drawStatus(); } return; }
      if (m.type === "react") { float(mine ? "You" : nameOf(api.friend.name), ": ", h("strong", {}, REACTIONS[m.data.k])); api.sound.play(mine ? "tap" : "message"); return; }
      if (!mine) float(nameOf(api.friend.name), m.data.k === 0 ? " kept this as a picture." : " kept this as a text file.");
    },
    /** Calls `work` when the time is over, just before the turn really ends. So a text that is nearly ready is not lost. */
    atEnd(turn, work) { watched = turn?.deadline ? { turn, work } : null; },
    get paused() { return paused; },
    setPaused(value) { paused = value; if (value) { sent = -1; clearTimeout(quiet); } el.classList.toggle("tg-paused", value); el.inert = value; },
    destroy() { clearInterval(clock); clearTimeout(quiet); for (const t of timers) clearTimeout(t); el.remove(); }
  };
  return frame;
}

/** Unfinished texts, kept only in this tab. A refresh does not lose them. */
export function createDrafts(api) {
  const all = () => { const v = api.secret.kept; return v && typeof v === "object" && v.drafts ? v.drafts : {}; };
  return {
    get: (key) => all()[key] ?? "",
    set: (key, value) => {
      const next = { ...all() };
      if (value === "" || value === null) delete next[key]; else next[key] = value;
      api.secret.keep({ drafts: next });
    }
  };
}

/**
 * A text field with a counter. It tells the friend that you are writing, but never what.
 * @param {object} frame @param {object} drafts
 * @param {{key:string, max:number, label:string, rows?:number, placeholder?:string, lines?:boolean, onInput?:(text:string)=>void, onEnter?:()=>void, first?:boolean, start?:string}} o
 */
export function createField(frame, drafts, { key, max, label, rows = 1, placeholder = "", lines = false, onInput = () => {}, onEnter, first = false, start = "" }) {
  const counter = h("span.tg-count", { "aria-hidden": "true" });
  const input = h(rows > 1 ? "textarea.tg-input" : "input.tg-input", {
    ...(rows > 1 ? { rows } : { type: "text" }), maxLength: max, dir: "auto", autocomplete: "off", placeholder, "aria-label": label, value: drafts.get(key) || start,
    oninput() { drafts.set(key, input.value); frame.doing(input.value ? 1 : 0); draw(); onInput(field.value); },
    onkeydown(e) { if (e.key === "Enter" && !e.isComposing && onEnter && !(lines && e.shiftKey) && (rows === 1 || !lines)) { e.preventDefault(); onEnter(); } }
  });
  if (first) input.dataset.first = "";
  const draw = () => { const left = max - input.value.length; counter.textContent = `${input.value.length} / ${max}`; counter.classList.toggle("tg-full", left <= 5); };
  draw();
  const field = {
    el: h("div.tg-field", {}, input, counter), input,
    /** The text without extra spaces and strange characters. */
    get value() { return cleanText(input.value, lines).slice(0, max).trim(); },
    clear() { input.value = ""; drafts.set(key, ""); draw(); },
    set(text) { input.value = text; drafts.set(key, text); draw(); onInput(field.value); }
  };
  return field;
}

export const button = (text, onclick, className = "") => h("button.button", { type: "button", class: className, onclick }, text);
/** The main button. */
export const primary = (text, onclick, className = "") => button(text, onclick, "primary " + className);

// ---- "Keep this" ----
function download(blob, name) {
  const url = URL.createObjectURL(blob);
  h("a", { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}
/** Two buttons. The friend is told when one is used. @param {{name:string, picture?:()=>HTMLCanvasElement, text?:()=>string}} o */
export function keepButtons(api, { name, picture, text }) {
  const tell = (k) => { api.send("kept", { k }); api.sound.play("paper"); };
  return h("div.tg-row.tg-keep", {},
    picture && h("button.button", { type: "button", onclick: () => picture().toBlob((blob) => { if (blob) { download(blob, name + ".png"); tell(0); } }) }, icon("save"), "Keep this as a picture"),
    text && h("button.button", { type: "button", onclick: () => { download(new Blob(["\ufeff" + text()], { type: "text/plain;charset=utf-8" }), name + ".txt"); tell(1); } }, icon("save"), "Keep this as text"));
}

/** The last button of every text game. The match ends when both pressed it. */
export function finishBox(api) {
  const go = primary("Finish", () => { api.sound.play("ready"); api.send("finish"); });
  const note = h("p.tg-note", { role: "status" });
  return {
    el: h("div.tg-finish", {}, note, go),
    update(state) {
      const mine = state.finished[api.me.id], theirs = state.finished[api.friend.id];
      go.disabled = mine;
      fill(note, mine ? [nameOf(api.friend.name), " is still looking…"] : theirs ? [nameOf(api.friend.name), " is ready to finish."] : "Take your time. There is no hurry here.");
    }
  };
}

// ---- pictures with text ----
const FAMILY = 'system-ui, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Arabic", sans-serif';
/** Is the first letter of the text written from right to left? */
export const isRtl = (text) => /^[^\p{L}]*[\u0590-\u08ff\ufb1d-\ufefc]/u.test(text);

/** Breaks a text into lines. Words stay whole, so connected letters are never cut; a very long word makes the text smaller. */
export function linesOf(ctx, text, width, size, weight = 600, style = "") {
  const font = (s) => { ctx.font = `${style} ${weight} ${s}px ${FAMILY}`; };
  font(size);
  const longest = Math.max(1, ...text.split(/\s+/).map((w) => ctx.measureText(w).width));
  const used = longest > width ? Math.max(9, Math.floor(size * width / longest)) : size;
  font(used);
  const lines = [];
  for (const part of text.split("\n")) {
    let line = "";
    for (const word of part.split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
    }
    lines.push(line);
  }
  return { lines, size: used };
}
/**
 * Writes a text and returns the y below it. Kurdish text is written from right to left.
 * @param {{x:number, y:number, width:number, size?:number, weight?:number, color?:string, align?:"start"|"center", gap?:number, style?:string, measure?:boolean}} o
 */
export function writeText(ctx, text, { x, y, width, size = 30, weight = 600, color = "#222", align = "start", gap = 1.35, style = "", measure = false }) {
  const rtl = isRtl(text), t = linesOf(ctx, text, width, size, weight, style);
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = align === "center" ? "center" : "start";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  for (const line of t.lines) { y += t.size * gap; if (!measure) ctx.fillText(line, align === "center" ? x + width / 2 : rtl ? x + width : x, y - t.size * (gap - 1)); }
  return y;
}
/** A canvas whose height fits its content: `paint` runs twice, first to measure. @param {(ctx:CanvasRenderingContext2D, measure:boolean, height:number)=>number} paint returns the height */
export function paintCard(width, paint, { max = 12000 } = {}) {
  const make = (height) => Object.assign(document.createElement("canvas"), { width, height });
  const height = Math.min(max, Math.ceil(paint(make(10).getContext("2d"), true, 0)));
  const canvas = make(height);
  paint(canvas.getContext("2d"), false, height);
  return canvas;
}
