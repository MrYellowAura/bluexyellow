/** Looking at a finished drawing: zoom, who drew what, steps, a fast replay, and saving it as a picture. */
import { h, icon, nameOf } from "../dom.js";
import { createZoom } from "../zoom.js";
import { PAGE } from "./marks.js";
import { createBoard } from "./board.js";

const COLORS = { host: "#c8432a", guest: "#0f766f" };

/**
 * @param {{log:import("./marks.js").Log, names:{host:string,guest:string}, title:string, file:string, paper?:string,
 *   erases?:Function, steps?:{label:string, layers:number}[], tap?:(x:number,y:number)=>void, sound:{play:Function}, over?:HTMLElement,
 *   decorate?:(ctx:CanvasRenderingContext2D)=>void}} o   over: something above the picture. decorate: draws it into the saved picture.
 */
export function createGallery({ log, names, title, file, paper, erases, steps = [], tap, sound, over, decorate }) {
  const marks = log.marks.filter((m) => !m.gone);
  const whole = { ...log, marks, open: {} };
  const board = createBoard({ paper, erases });
  const page = h("div.gallery-page", {}, board.canvas, over);
  const zoom = createZoom(page, { ...PAGE, max: 4, label: title, tap });
  let frame = 0, who = false;

  const key = h("p.gallery-key", { hidden: true }, h("b.by-host", {}, nameOf(names.host)), h("b.by-guest", {}, nameOf(names.guest)));
  const whoButton = h("button.button", { type: "button", "aria-pressed": "false", onclick: () => {
    stop(); who = !who; sound.play("click"); key.hidden = !who; whoButton.setAttribute("aria-pressed", String(who)); board.tint(who ? COLORS : null); toEnd();
  } }, icon("people"), "Who drew what");
  const playButton = h("button.button", { type: "button", onclick: () => (frame ? (stop(), toEnd()) : replay()) }, icon("play"), h("span", {}, "Replay"));
  const saveButton = h("button.button", { type: "button", onclick: () => save() }, icon("save"), "Save as picture");
  const slider = steps.length > 1 && h("input", { type: "range", min: 1, max: steps.length, step: 1, value: steps.length, "aria-label": "Step", oninput: () => { stop(); showStep(); } });
  const stepText = h("span.gallery-step");
  const showStep = () => {
    const step = steps[slider.value - 1];
    stepText.textContent = step.label;
    board.show({ ...whole, marks: marks.filter((m) => m.layer < step.layers) });
    if (over) over.hidden = Number(slider.value) < steps.length;
  };
  function toEnd() { if (slider) { slider.value = String(steps.length); showStep(); } else { board.show(whole); if (over) over.hidden = false; } }
  function stop() { cancelAnimationFrame(frame); frame = 0; playButton.lastChild.textContent = "Replay"; }

  function replay() {
    const total = marks.reduce((n, m) => n + m.p.length / 4 + 6, 0);
    if (!total) return;
    const time = Math.max(3000, Math.min(14000, total * 6)), start = performance.now();
    let i = 0, before = 0;
    if (over) over.hidden = true;
    playButton.lastChild.textContent = "Stop";
    const step = (now) => {
      const at = Math.min(1, (now - start) / time) * total;
      while (i < marks.length && before + marks[i].p.length / 4 + 6 <= at) before += marks[i++].p.length / 4 + 6;
      const m = marks[i];
      const part = m && m.t !== "fill" ? { [m.id]: { ...m, p: m.p.slice(0, 4 * Math.max(1, Math.round(at - before))) } } : {};
      board.show({ ...whole, marks: marks.slice(0, i), open: part });
      if (i < marks.length) frame = requestAnimationFrame(step); else { stop(); toEnd(); }
    };
    frame = requestAnimationFrame(step);
  }
  /** A copy of the finished picture in its real colours. */
  function picture(width = PAGE.width) {
    const clean = createBoard({ paper, erases });
    const c = document.createElement("canvas"), ctx = c.getContext("2d");
    c.width = width; c.height = (width * PAGE.height) / PAGE.width;
    ctx.scale(width / PAGE.width, width / PAGE.width);
    ctx.drawImage(clean.now(whole), 0, 0);
    decorate?.(ctx);
    clean.destroy();
    return c;
  }
  function save() {
    sound.play("click");
    picture().toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      h("a", { href: url, download: file + ".png" }).click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, "image/png");
  }
  board.show(whole);
  if (slider) stepText.textContent = steps.at(-1).label;
  return {
    el: h("section.gallery", {}, zoom.el, h("div.gallery-bar", {}, slider && h("label.gallery-steps", {}, stepText, slider), h("div.gallery-buttons", {}, whoButton, playButton, saveButton), key)),
    zoom, picture,
    /** Small copy for the results screen. */
    dataUrl: () => picture(800).toDataURL("image/png"),
    destroy() { cancelAnimationFrame(frame); zoom.destroy(); board.destroy(); }
  };
}
