/** The drawing style of the scenes: soft light on round shapes, like painted clay. In black and white it is a pencil drawing. */
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (v) => "#" + v.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")).join("");
export const mixed = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
/** Light greys, so that the ink lines stay clear. */
export const grey = (c) => { const [r, g, b] = rgb(c), v = 74 + ((r * 0.3 + g * 0.59 + b * 0.11) / 255) ** 0.85 * 181; return hex([v, v, v]); };

const INK = "#4b2f35", PENCIL = "#26262b";
/** Left, top, right and bottom of a path. */
function boxOf(part) {
  if (part.box) return part.box;
  if (/A/.test(part.path)) { const [x, y, a, b] = part.path.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number); return (part.box = [x, y - b, x + 2 * a, y + b]); }
  const box = [1e9, 1e9, -1e9, -1e9], put = (x, y) => { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); };
  const t = part.path.match(/[A-Z]|-?[\d.]+/g);
  let x = 0, y = 0, c = "M";
  for (let i = 0; i < t.length;) {
    if (/[A-Z]/.test(t[i])) { c = t[i++]; continue; }
    if (c === "H") x = +t[i++]; else if (c === "V") y = +t[i++]; else { x = +t[i++]; y = +t[i++]; }
    put(x, y);
  }
  return (part.box = box);
}
const pathOf = (part) => (part.path2d ??= new Path2D(part.path));

/** One shape with light from the upper left. */
export function softPart(ctx, part, color, { bw = false, line = 1.1, flat = false } = {}) {
  const c = bw ? grey(color) : color, dark = bw ? "#6d6d78" : mixed(c, "#5b2b57", 0.62), p = pathOf(part);
  if (part.width) {
    ctx.strokeStyle = mixed(c, dark, 0.34); ctx.lineWidth = part.width; ctx.stroke(p);
    if (part.width > 2.6) {
      ctx.save(); ctx.translate(-part.width * 0.07, -part.width * 0.09); ctx.strokeStyle = c; ctx.lineWidth = part.width * 0.74; ctx.stroke(p);
      ctx.translate(-part.width * 0.09, -part.width * 0.11); ctx.strokeStyle = mixed(c, "#ffffff", 0.42); ctx.lineWidth = part.width * 0.22; ctx.stroke(p); ctx.restore();
    }
    return;
  }
  const [x0, y0, x1, y1] = boxOf(part), w = x1 - x0, h = y1 - y0, r = Math.hypot(w, h) * 0.86;
  if (flat || w * h < 26) ctx.fillStyle = c;
  else {
    const g = ctx.createRadialGradient(x0 + w * 0.32, y0 + h * 0.24, 0, x0 + w * 0.36, y0 + h * 0.3, r);
    g.addColorStop(0, mixed(c, "#ffffff", 0.46)); g.addColorStop(0.3, mixed(c, "#ffffff", 0.12)); g.addColorStop(0.55, c); g.addColorStop(1, mixed(c, dark, 0.52));
    ctx.fillStyle = g;
  }
  ctx.fill(p);
  if (line && w * h >= 26) { ctx.strokeStyle = bw ? "rgb(38 38 43 / .8)" : mixed(c, INK, 0.5); ctx.lineWidth = line; ctx.stroke(p); }
}
/** A complete object with its outline. */
export function softItem(ctx, parts, colorOf, bw) {
  const ink = bw ? PENCIL : INK;
  for (const p of parts) {
    ctx.strokeStyle = ctx.fillStyle = ink;
    if (p.width) { ctx.lineWidth = p.width + 3.6; ctx.stroke(pathOf(p)); } else { ctx.lineWidth = 3.6; ctx.stroke(pathOf(p)); ctx.fill(pathOf(p)); }
  }
  for (const p of parts) softPart(ctx, p, colorOf(p), { bw });
}
