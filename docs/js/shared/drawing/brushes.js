/** How each tool looks. The same mark gives the same picture on both devices. */
import { seeded } from "../random.js";
import { PAGE, decode } from "./marks.js";

export const newCanvas = (width = PAGE.width, height = PAGE.height) => Object.assign(document.createElement("canvas"), { width, height });
const shades = new Map();

/** A small tile of colour with holes, for pencil, crayon and chalk. */
function grain(ctx, color, kind) {
  const key = color + kind;
  if (!shades.has(key)) {
    if (shades.size > 80) shades.clear();
    const n = 160, tile = newCanvas(n, n), t = tile.getContext("2d"), image = t.createImageData(n, n), r = seeded(kind);
    const [red, green, blue] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    const soft = new Float32Array(n * n).map(() => r());
    const at = (x, y) => soft[((y + n) % n) * n + ((x + n) % n)];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const wide = (at(x, y) * 2 + at(x + 1, y) + at(x, y + 1) + at(x - 1, y) + at(x, y - 1) + at(x + 1, y + 1)) / 7;
      const alpha = { pencil: 0.35 + wide * 0.95, crayon: wide > 0.43 ? 0.95 : 0.22 + wide * 0.4, chalk: wide > 0.52 ? 0.96 : wide > 0.42 ? 0.4 : 0.05 }[kind];
      image.data.set([red, green, blue, Math.min(255, alpha * 255)], (y * n + x) * 4);
    }
    t.putImageData(image, 0, 0);
    shades.set(key, tile);
  }
  return ctx.createPattern(shades.get(key), "repeat");
}
/** A smooth line through all points. */
function curve(points) {
  const path = new Path2D(), [first] = points;
  path.moveTo(...first);
  if (points.length === 1) path.lineTo(first[0] + 0.01, first[1]);
  for (let i = 1; i < points.length - 1; i++) path.quadraticCurveTo(...points[i], (points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2);
  if (points.length > 1) path.lineTo(...points.at(-1));
  return path;
}
const lighter = (hex, by) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) + by))).toString(16).padStart(2, "0")).join("");

/** The line itself, always fully opaque; opacity comes later. */
function line(ctx, mark, points) {
  const { t, c, s, f, l } = mark;
  const path = curve(points);
  ctx.lineCap = ctx.lineJoin = "round";
  const width = t === "pencil" ? Math.max(1.6, s * 0.4) : s;
  if (l === "dash") ctx.setLineDash([width * 2.4 + 4, width * 1.8 + 4]);
  if (l === "dots") ctx.setLineDash([0.01, width * 1.7 + 3]);
  ctx.strokeStyle = ["pencil", "crayon", "chalk"].includes(t) ? grain(ctx, c, t) : c;
  if (t === "ink") {
    // Fast movements become thin, like a real pen.
    if (l !== "solid" || points.length < 3) { ctx.lineWidth = width; ctx.stroke(path); return; }
    let w = width * 0.75;
    for (let i = 1; i < points.length; i++) {
      const speed = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      w += (width * Math.max(0.28, 1.1 - speed / 42) - w) * 0.3;
      ctx.lineWidth = Math.max(0.8, w * Math.min(1, (points.length - i + 1) / 4));
      ctx.beginPath(); ctx.moveTo(...points[i - 1]); ctx.lineTo(...points[i]); ctx.stroke();
    }
    return;
  }
  if (t === "spray") {
    const r = seeded(mark.id + mark.by), dots = Math.round(6 + s * 0.5);
    ctx.fillStyle = c;
    let last = points[0];
    points.forEach((p, i) => {
      const steps = i ? Math.max(1, Math.round(Math.hypot(p[0] - last[0], p[1] - last[1]) / (s * 0.5 + 4))) : 1;
      for (let k = 1; k <= steps; k++) for (let j = 0; j < dots; j++) {
        const angle = r() * Math.PI * 2, far = Math.pow(r(), 0.6 + f * 0.6) * s * 0.75, size = 1 + r() * 1.8;
        ctx.fillRect(last[0] + ((p[0] - last[0]) * k) / steps + Math.cos(angle) * far, last[1] + ((p[1] - last[1]) * k) / steps + Math.sin(angle) * far, size, size);
      }
      last = p;
    });
    return;
  }
  if (t === "oil") {
    // Several hairs beside each other, each with a slightly different colour.
    const hairs = Math.max(4, Math.min(13, Math.round(s / 3))), r = seeded("oil" + mark.id);
    ctx.lineWidth = s * 0.72; ctx.stroke(path);
    const normal = points.map((p, i) => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
    });
    for (let i = 0; i < hairs; i++) {
      const off = ((i + 0.5) / hairs - 0.5) * s;
      ctx.strokeStyle = lighter(c, (r() - 0.45) * 64);
      ctx.lineWidth = (s / hairs) * (0.7 + r() * 0.7);
      ctx.stroke(curve(points.map((p, k) => [p[0] + normal[k][0] * off, p[1] + normal[k][1] * off])));
    }
    return;
  }
  if (t === "water") {
    for (const [w, a] of [[1.22, 0.2], [1.08, 0.32], [0.94, 0.4], [0.6, 0.16]]) { ctx.globalAlpha = a; ctx.lineWidth = width * w; ctx.stroke(path); }
    ctx.globalAlpha = 0.3; ctx.strokeStyle = grain(ctx, lighter(c, -28), "pencil"); ctx.stroke(path);
    ctx.globalAlpha = 1;
    return;
  }
  if (f > 0.02) {
    const steps = 7;
    for (let i = 0; i < steps; i++) { ctx.globalAlpha = 0.34; ctx.lineWidth = Math.max(1, width * (1 + f * 0.55 - (i / (steps - 1)) * f * 1.35)); ctx.stroke(path); }
    ctx.globalAlpha = 1;
    return;
  }
  ctx.lineWidth = width;
  ctx.stroke(path);
}

const STRENGTH = { water: 0.62, marker: 0.82 };
let scratch = null;

/** @param {CanvasRenderingContext2D} ctx @param {import("./marks.js").Mark} mark @param {string|null} [color] instead of its own */
export function paintMark(ctx, mark, color = null) {
  const points = decode(mark.p);
  if (!points.length) return;
  const erase = mark.t === "eraser", alpha = erase ? 1 : mark.a * (STRENGTH[mark.t] ?? 1);
  scratch ??= newCanvas();
  const s = scratch.getContext("2d");
  const own = color ? { ...mark, c: color } : mark;
  const { width, height } = PAGE;
  const flips = { none: [[1, 1]], x: [[1, 1], [-1, 1]], y: [[1, 1], [1, -1]], xy: [[1, 1], [-1, 1], [1, -1], [-1, -1]] }[mark.m];
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.clearRect(0, 0, width, height);
  for (const [fx, fy] of flips) {
    s.save();
    s.setTransform(fx, 0, 0, fy, fx < 0 ? width : 0, fy < 0 ? height : 0);
    line(s, own, points);
    s.restore();
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  if (erase) ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(scratch, 0, 0);
  ctx.restore();
}

/**
 * Fills an area of one colour. `seen` is the complete picture; the colour goes into `ctx`.
 * Both pictures are the same size and equal, so both devices fill the same area.
 */
export function paintFill(ctx, mark, seen, color = null) {
  const { width: w, height: h } = PAGE;
  const [[px, py]] = decode(mark.p), x0 = Math.floor(px), y0 = Math.floor(py);
  if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return;
  const d = seen.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const start = (y0 * w + x0) * 4, [r, g, b] = [d[start], d[start + 1], d[start + 2]];
  const like = (i) => Math.abs(d[i * 4] - r) + Math.abs(d[i * 4 + 1] - g) + Math.abs(d[i * 4 + 2] - b) < 90;
  const inside = new Uint8Array(w * h), stack = [y0 * w + x0];
  while (stack.length) {
    let i = stack.pop();
    if (inside[i]) continue;
    const row = i - (i % w);
    while (i > row && !inside[i - 1] && like(i - 1)) i--;
    let up = false, down = false;
    for (; i < row + w && !inside[i] && like(i); i++) {
      inside[i] = 1;
      const a = i - w, z = i + w;
      if (a >= 0 && !inside[a] && like(a)) { if (!up) stack.push(a); up = true; } else up = false;
      if (z < w * h && !inside[z] && like(z)) { if (!down) stack.push(z); down = true; } else down = false;
    }
  }
  // Two pixels more, so no light edge stays beside a soft line.
  const image = new ImageData(w, h), c = color ?? mark.c, rgb = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  for (let i = 0; i < inside.length; i++) {
    if (!inside[i] && !inside[i - 1] && !inside[i + 1] && !inside[i - w] && !inside[i + w] && !inside[i - 2] && !inside[i + 2] && !inside[i - 2 * w] && !inside[i + 2 * w]) continue;
    image.data.set([...rgb, 255], i * 4);
  }
  scratch ??= newCanvas();
  scratch.getContext("2d").putImageData(image, 0, 0);
  ctx.save();
  ctx.globalAlpha = mark.a;
  ctx.drawImage(scratch, 0, 0);
  ctx.restore();
}
