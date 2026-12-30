/**
 * Zoom and drag for a large picture: mouse, wheel, touch with two fingers, keyboard and buttons.
 * With `pen`, one finger or the left button draws instead of dragging.
 */
import { h, fill, iconButton } from "./dom.js";

/**
 * @param {HTMLElement} content has the size `width` x `height` before zooming
 * @param {{width:number, height:number, max?:number, label?:string, tap?:(x:number,y:number)=>void,
 *   pen?:{start:(x:number,y:number,e:PointerEvent)=>boolean, move:(points:[number,number][])=>void, end:()=>void, cancel:()=>void, hover?:(x:number,y:number)=>void},
 *   onChange?:(scale:number)=>void}} o   All positions are positions in the picture.
 */
export function createZoom(content, { width, height, max = 3, label = "Picture", tap, pen, onChange = () => {} }) {
  const stage = h("div.zoom-stage", {}, content);
  const bar = h("div.zoom-bar", {});
  const el = h("div.zoom", {}, stage, bar);
  Object.assign(stage, { tabIndex: 0 });
  stage.setAttribute("role", "group");
  stage.setAttribute("aria-label", `${label}. Plus and minus zoom, arrow keys move.`);
  content.classList.add("zoom-content");
  content.style.width = width + "px";
  content.style.height = height + "px";

  let scale = 1, x = 0, y = 0, fitted = true, flight = 0, moved = 0, drawing = false;
  const pointers = new Map();
  const box = () => stage.getBoundingClientRect();
  const fit = () => { const b = box(); return Math.min(b.width / width, b.height / height) || 1; };

  function show() {
    const b = box(), low = fit();
    scale = Math.max(low, Math.min(Math.max(max, low), scale));
    fitted = scale <= low * 1.001;
    // A smaller picture stays in the middle; a larger one never leaves a gap.
    const keep = (v, size, room) => (size <= room ? (room - size) / 2 : Math.max(room - size, Math.min(0, v)));
    x = keep(x, width * scale, b.width);
    y = keep(y, height * scale, b.height);
    content.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    content.style.setProperty("--unzoom", String(1 / scale));
    el.classList.toggle("zoom-whole", fitted);
    onChange(scale);
  }
  /** Zooms while the place under (px, py) stays there. */
  function zoomTo(next, px, py) {
    cancelAnimationFrame(flight);
    const low = fit();
    next = Math.max(low, Math.min(Math.max(max, low), next));
    x = px - ((px - x) / scale) * next;
    y = py - ((py - y) / scale) * next;
    scale = next;
    show();
  }
  const middle = (factor) => { const b = box(); zoomTo(scale * factor, b.width / 2, b.height / 2); };
  const reset = () => { cancelAnimationFrame(flight); scale = 0; show(); };
  const place = (e) => { const b = box(); return [(e.clientX - b.x - x) / scale, (e.clientY - b.y - y) / scale]; };

  fill(bar, iconButton("plus", "Zoom in", () => middle(1.6)), iconButton("minus", "Zoom out", () => middle(1 / 1.6)), iconButton("fit", "Show everything", reset));

  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const b = box();
    zoomTo(scale * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016)), e.clientX - b.x, e.clientY - b.y);
  }, { passive: false });
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    e.preventDefault();
    stage.focus({ preventScroll: true });
    stage.setPointerCapture(e.pointerId);
    cancelAnimationFrame(flight);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      moved = 0;
      if (pen && e.button === 0) drawing = pen.start(...place(e), e) === true;
    } else {
      moved = 99;
      if (drawing) { drawing = false; pen.cancel(); }
    }
  });
  stage.addEventListener("pointermove", (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return pen?.hover?.(...place(e));
    if (drawing) {
      const all = e.getCoalescedEvents?.() ?? [];
      return pen.move((all.length ? all : [e]).map(place));
    }
    const before = [...pointers.values()].map((q) => ({ ...q }));
    moved += Math.hypot(e.clientX - p.x, e.clientY - p.y);
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size === 1) {
      if (moved > 7 && !(pen && e.pointerType === "touch")) { x += dx; y += dy; show(); }
      return;
    }
    const [a, b] = before, [c, d] = [...pointers.values()], r = box();
    x += (c.x + d.x - a.x - b.x) / 2;
    y += (c.y + d.y - a.y - b.y) / 2;
    zoomTo((scale * Math.hypot(c.x - d.x, c.y - d.y)) / (Math.hypot(a.x - b.x, a.y - b.y) || 1), (c.x + d.x) / 2 - r.x, (c.y + d.y) / 2 - r.y);
  });
  const up = (e) => {
    if (!pointers.delete(e.pointerId)) return;
    if (drawing) { drawing = false; return e.type === "pointercancel" ? pen.cancel() : pen.end(); }
    if (e.type === "pointerup" && moved <= 7 && !pointers.size && e.button === 0) tap?.(...place(e));
  };
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);
  stage.addEventListener("contextmenu", (e) => e.preventDefault());
  stage.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target !== stage) return;
    const move = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
    if (move) { x += move[0]; y += move[1]; show(); }
    else if (e.key === "+" || e.key === "=") middle(1.3);
    else if (e.key === "-") middle(1 / 1.3);
    else if (e.key === "0") reset();
    else if ((e.key === "Enter" || e.key === " ") && tap) { const b = box(); tap((b.width / 2 - x) / scale, (b.height / 2 - y) / scale); }
    else return;
    e.preventDefault();
  });
  let known = "";
  const watcher = new ResizeObserver(() => {
    const b = box();
    if (known === `${b.width} ${b.height}`) return;
    known = `${b.width} ${b.height}`;
    if (fitted) scale = 0;
    show();
  });
  watcher.observe(stage);

  return {
    el, reset, zoomTo,
    get scale() { return scale; },
    /** Moves the camera to a place in the picture. */
    fly(cx, cy, target, ms = 900) {
      cancelAnimationFrame(flight);
      const low = fit(), from = { s: scale, x: (box().width / 2 - x) / scale, y: (box().height / 2 - y) / scale }, start = performance.now();
      target = Math.max(low, Math.min(max, target));
      const step = (now) => {
        const t = Math.min(1, (now - start) / ms), e = t * t * (3 - 2 * t), b = box();
        // Fly up a little on long ways.
        scale = Math.exp(Math.log(from.s) + (Math.log(target) - Math.log(from.s)) * e) * (1 - 0.35 * Math.sin(Math.PI * t) * Math.min(1, Math.hypot(cx - from.x, cy - from.y) / width));
        scale = Math.max(low, scale);
        x = b.width / 2 - (from.x + (cx - from.x) * e) * scale;
        y = b.height / 2 - (from.y + (cy - from.y) * e) * scale;
        show();
        if (t < 1) flight = requestAnimationFrame(step);
      };
      flight = requestAnimationFrame(step);
    },
    destroy() { cancelAnimationFrame(flight); watcher.disconnect(); el.remove(); }
  };
}
