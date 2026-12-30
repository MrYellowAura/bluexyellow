/** The tool box of the drawing games. Every game gives it its own look with CSS. */
import { h, fill, drawing, iconButton, icon } from "../dom.js";

const NAMES = { pencil: "Pencil", crayon: "Crayon", marker: "Marker", chalk: "Chalk", ink: "Ink", water: "Watercolour", oil: "Oil brush", spray: "Spray", eraser: "Eraser", fill: "Fill" };
/** Each tool points up. "tip" has the chosen colour. */
const ART = {
  pencil: '<path fill="#f2b544" d="M12 20h12v30H12z"/><path fill="#d99a2b" d="M20 20h4v30h-4z"/><path fill="#f3dcb8" d="M12 20l6-15 6 15z"/><path class="tip" d="M15.500 11.500L18 5l2.500 6.500z"/>',
  crayon: '<path class="tip" d="M11 21h14v29H11zM14 21l2.500-12h3L22 21z"/><path fill="#fff" opacity=".55" d="M11 28h14v3H11zM11 42h14v3H11z"/>',
  marker: '<path fill="#e9edf2" d="M9 24h18v26H9z"/><path class="tip" d="M9 32h18v9H9zM13 14l10-5v10H13z"/><path fill="#4a5566" d="M11 18h14v7H11z"/>',
  chalk: '<path class="tip" d="M11 13q7-5 14 0v37H11z"/><path fill="#fff" opacity=".4" d="M14 14h3v36h-3z"/>',
  ink: '<path fill="#33405a" d="M12 26h12v24H12z"/><path fill="#c9d1dc" d="M12 26l6-22 6 22z"/><path class="tip" d="M16.500 12L18 4l1.500 8v8h-3z"/>',
  water: '<path fill="#a4683c" d="M15 26h6v24h-6z"/><path fill="#c7ced8" d="M14 19h8v9h-8z"/><path class="tip" d="M14 20q-3-7 4-17 7 10 4 17z"/>',
  oil: '<path fill="#7c4a28" d="M15 28h6v22h-6z"/><path fill="#d3a94e" d="M11 20h14v9H11z"/><path class="tip" d="M11 21V8q3 2 4-2 3 3 6-1 1 4 4 3v13z"/>',
  spray: '<path class="tip" d="M10 22h16v28H10z"/><path fill="#d7dde5" d="M12 22q0-7 6-7t6 7zM15 9h6v6h-6z"/><path fill="none" stroke="#8b96a8" stroke-width="1.600" stroke-linecap="round" d="M24 10l6-3M24 12h6"/>',
  eraser: '<path fill="#f49fb0" d="M9 14q0-4 4-4h10q4 0 4 4v14H9z"/><path fill="#4d7fc1" d="M9 28h18v22H9z"/>',
  fill: '<path fill="#c7ced8" d="M8 22l16-7 7 20-16 7z"/><path class="tip" d="M9 25l19-3 3 13-16 7z"/><path fill="none" stroke="#7a8595" stroke-width="2" d="M11 21q-1-14 8-10"/><path class="tip" d="M6 34q-4 8 0 10 5-1 0-10z"/>'
};
const LINES = { solid: ["Line", "M3 9h30"], dash: ["Dashes", "M3 9h8M15 9h8M27 9h6"], dots: ["Dots", "M5 9h.1M14 9h.1M23 9h.1M32 9h.1"] };
const MIRRORS = { none: "None", x: "Left and right", y: "Up and down", xy: "Four sides" };

/**
 * @param {{tools:string[], colors:string[], style?:object, extras?:boolean, onUndo:()=>void, onRedo:()=>void, onChange?:()=>void, sound?:{play:Function}}} o
 *   extras: softness, opacity, line type and symmetry
 */
export function createTools({ tools, colors, style = {}, extras = false, onUndo, onRedo, onChange = () => {}, sound = { play() {} } }) {
  const now = { t: tools[0], c: colors[0], s: 12, a: 1, f: 0, l: "solid", m: "none", ...style };
  const sizes = { eraser: 40, water: 34, oil: 26, spray: 40, marker: 18, chalk: 16, ...Object.fromEntries([[now.t, now.s]]) };
  const set = (change) => { Object.assign(now, change); draw(); onChange(); };

  const toolButtons = tools.map((t) => {
    const b = h("button.dt-tool", { type: "button", title: NAMES[t], "aria-label": NAMES[t], onclick: () => { sound.play("tap"); sizes[now.t] = now.s; set({ t, s: sizes[t] ?? 12 }); } }, drawing(`<svg viewBox="0 0 36 50">${ART[t]}</svg>`));
    b.dataset.tool = t;
    return b;
  });
  const swatches = colors.map((c, i) => {
    const b = h("button.dt-color", { type: "button", "aria-label": `Colour ${i + 1}`, onclick: () => { sound.play("tap"); pick(c); } });
    b.style.setProperty("--swatch", c);
    b.dataset.color = c;
    return b;
  });
  const custom = h("input", { type: "color", value: now.c, "aria-label": "Your own colour", oninput: () => pick(custom.value) });
  const customBox = h("label.dt-color.dt-custom", { title: "Your own colour" }, icon("plus"), custom);
  function pick(c) { set({ c, ...(now.t === "eraser" ? { t: before, s: sizes[before] ?? 12 } : null) }); }
  let before = now.t;

  const size = h("input.dt-size", { type: "range", min: 2, max: 90, step: 1, "aria-label": "Size", oninput: () => set({ s: Number(size.value) }) });
  const dot = h("span.dt-dot", { "aria-hidden": "true" }, h("i"));
  const slider = (label, key, min, max) => {
    const input = h("input", { type: "range", min, max, step: 0.05, oninput: () => set({ [key]: Number(input.value) }) });
    return { input, el: h("label.dt-option", {}, h("span", {}, label), input) };
  };
  const alpha = slider("Opacity", "a", 0.1, 1), soft = slider("Softness", "f", 0, 1);
  const choice = (label, key, options) => {
    const buttons = Object.entries(options).map(([value, inside]) => h("button.dt-choice", { type: "button", value, title: Array.isArray(inside) ? inside[0] : undefined, "aria-label": Array.isArray(inside) ? inside[0] : undefined, onclick: () => { sound.play("tap"); set({ [key]: value }); } },
      Array.isArray(inside) ? drawing(`<svg viewBox="0 0 36 18" width="36" height="18"><path d="${inside[1]}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`) : inside));
    return { buttons, key, el: h("div.dt-option", { role: "group", "aria-label": label }, h("span", {}, label), h("div.dt-choices", {}, buttons)) };
  };
  const lines = choice("Line", "l", LINES), mirrors = choice("Mirror", "m", MIRRORS);

  const colorBox = h("div.dt-colors", {}, swatches, customBox);
  const optionBox = h("div.dt-options", { hidden: true }, alpha.el, soft.el, lines.el, mirrors.el);
  // On a phone the colours open above the tools.
  const colorButton = h("button.dt-color.dt-now", { type: "button", "aria-label": "Colours", onclick: () => { const open = el.classList.toggle("dt-open"); colorButton.setAttribute("aria-expanded", String(open)); optionBox.hidden = true; } });
  const optionButton = extras && iconButton("settings", "More about the brush", () => { optionBox.hidden = !optionBox.hidden; el.classList.remove("dt-open"); });
  const undo = iconButton("undo", "Undo your last mark", () => { sound.play("tap"); onUndo(); }), redo = iconButton("redo", "Bring it back", () => { sound.play("tap"); onRedo(); });
  const el = h("div.dt", {}, colorBox, extras && optionBox, h("div.dt-tools", { role: "group", "aria-label": "Tools" }, toolButtons),
    h("div.dt-main", {}, colorButton, dot, size, optionButton, undo, redo));

  function draw() {
    if (now.t !== "eraser") before = now.t;
    el.style.setProperty("--pen", now.c);
    for (const b of toolButtons) { b.classList.toggle("dt-chosen", b.dataset.tool === now.t); b.setAttribute("aria-pressed", String(b.dataset.tool === now.t)); }
    for (const b of swatches) b.setAttribute("aria-pressed", String(b.dataset.color === now.c));
    customBox.classList.toggle("dt-used", !colors.includes(now.c));
    colorButton.style.setProperty("--swatch", now.c);
    size.value = String(now.s);
    dot.firstChild.style.width = dot.firstChild.style.height = Math.max(3, Math.min(34, now.s * 0.42)) + "px";
    alpha.input.value = String(now.a); soft.input.value = String(now.f);
    for (const c of [lines, mirrors]) for (const b of c.buttons) b.setAttribute("aria-pressed", String(b.value === now[c.key]));
  }
  function onKey(e) {
    if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) && document.activeElement.type !== "range") return;
    if (!el.isConnected || !el.checkVisibility() || document.querySelector("dialog[open]")) return;
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key === "z") { e.preventDefault(); (e.shiftKey ? onRedo : onUndo)(); }
    else if ((e.ctrlKey || e.metaKey) && key === "y") { e.preventDefault(); onRedo(); }
    else if (!e.ctrlKey && !e.metaKey && (key === "[" || key === "]")) set({ s: Math.max(2, Math.min(90, now.s + (key === "]" ? 3 : -3))) });
  }
  addEventListener("keydown", onKey);
  draw();
  return {
    el,
    /** The style for the next line. */
    style: () => ({ ...now, a: now.t === "eraser" ? 1 : now.a, f: now.t === "eraser" || !extras ? 0 : now.f, l: now.t === "fill" ? "solid" : now.l }),
    can(canUndo, canRedo) { undo.disabled = !canUndo; redo.disabled = !canRedo; },
    /** Closes what lies over the picture. */
    close() { el.classList.remove("dt-open"); optionBox.hidden = true; },
    destroy() { removeEventListener("keydown", onKey); el.remove(); }
  };
}
