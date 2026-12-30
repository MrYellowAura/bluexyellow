/** Paints the picture. One function for each drawing style; all shapes come from objects/. */
import { seeded } from "../../js/shared/random.js";
import { WIDTH, HEIGHT } from "./layout.js";
import { MAPS, stageOf } from "./maps.js";
import { softItem, softPart } from "./scenes/soft.js";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mixed = (a, b, t) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const path = (part) => (part.path2d ??= new Path2D(part.path));

/** Fills a shape, or draws it if it is a line. */
function ink(ctx, part, color, extra = 0) {
  if (part.width) { ctx.strokeStyle = color; ctx.lineWidth = part.width + extra; ctx.stroke(path(part)); return; }
  ctx.fillStyle = color;
  ctx.fill(path(part));
  if (extra) { ctx.strokeStyle = color; ctx.lineWidth = extra; ctx.stroke(path(part)); }
}
const silhouette = (ctx, parts, color, extra = 0) => { for (const p of parts) ink(ctx, p, color, extra); };
function shadow(ctx, color, blur, x = 0, y = 0) { ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetX = x; ctx.shadowOffsetY = y; }
function gradient(ctx, stops, x0 = -30, y0 = -45, x1 = 25, y1 = 45) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

/** Each: (ctx, parts, color(part), {k: pixels per unit, item}) with 0,0 in the middle of the object. */
const STYLES = {
  toy(ctx, parts, color, { k }) {
    ctx.save(); shadow(ctx, "rgb(70 40 60 / .42)", 9 * k, 1.5 * k, 4 * k); silhouette(ctx, parts, "#4a3550", 4); ctx.restore();
    silhouette(ctx, parts, "#4a3550", 4);
    for (const p of parts) {
      const c = color(p);
      ink(ctx, p, gradient(ctx, [mixed(c, "#ffffff", 0.24), c, mixed(c, "#5a2c5e", 0.16)]));
      if (!p.width) { ctx.strokeStyle = mixed(c, "#3a2446", 0.42); ctx.lineWidth = 1.4; ctx.stroke(path(p)); }
    }
  },
  paper(ctx, parts, color, { k }) {
    for (const p of parts) {
      const c = color(p);
      ctx.save(); shadow(ctx, "rgb(30 25 15 / .42)", 4 * k, 0.8 * k, 1.9 * k); ink(ctx, p, c); ctx.restore();
      if (!p.width) { ctx.strokeStyle = mixed(c, "#ffffff", 0.45); ctx.lineWidth = 0.9; ctx.stroke(path(p)); }
    }
  },
  sea(ctx, parts, color, { k }) {
    ctx.save(); shadow(ctx, "rgb(94 255 226 / .75)", 8 * k); silhouette(ctx, parts, "#0a4256", 3); ctx.restore();
    silhouette(ctx, parts, "#0a4256", 3);
    for (const p of parts) {
      const c = mixed(color(p), "#16a5a8", 0.27);
      ink(ctx, p, gradient(ctx, [mixed(c, "#d8fff4", 0.35), c, mixed(c, "#042c4a", 0.42)], 0, -45, 0, 45));
    }
  },
  water(ctx, parts, color) {
    silhouette(ctx, parts, "#fbf4e6", 3);
    for (const p of parts) {
      const c = color(p);
      ctx.globalAlpha = 0.5; ink(ctx, p, c);
      ctx.save(); ctx.translate(1.1, 1.3); ctx.scale(0.95, 0.95); ctx.globalAlpha = 0.42; ink(ctx, p, gradient(ctx, [mixed(c, "#ffffff", 0.5), c, mixed(c, "#4b3550", 0.2)])); ctx.restore();
      ctx.globalAlpha = 0.72; ctx.strokeStyle = mixed(c, "#4a3230", 0.55); ctx.lineWidth = 1.1;
      if (!p.width) ctx.stroke(path(p));
    }
    ctx.globalAlpha = 1;
  },
  pixel(ctx, parts, color, { k, item }) {
    const dot = 6 / k, n = Math.ceil(112 / dot);
    const small = canvas(n + 2, n + 2), s = small.getContext("2d", { willReadFrequently: true });
    s.translate(n / 2 + 1, n / 2 + 1); s.scale(1 / dot, 1 / dot); s.lineCap = "square";
    for (const p of parts) ink(s, p, color(p), p.width && p.width < dot * 1.3 ? dot * 1.3 - p.width : 0);
    const image = s.getImageData(0, 0, n + 2, n + 2), d = image.data, w = n + 2;
    const solid = new Uint8Array(w * w).map((_, i) => (d[i * 4 + 3] > 110 ? 1 : 0));
    for (let i = 0; i < solid.length; i++) {
      const edge = !solid[i] && (solid[i - 1] || solid[i + 1] || solid[i - w] || solid[i + w]);
      // Few levels for each colour, like an old game.
      if (solid[i]) for (let q = 0; q < 3; q++) d[i * 4 + q] = Math.round(d[i * 4 + q] / 17) * 17;
      if (edge) d.set([28, 20, 40], i * 4);
      d[i * 4 + 3] = solid[i] || edge ? 255 : 0;
    }
    s.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // Objects stay on the pixel grid.
    const snap = (v) => (Math.round(v / 6) * 6 - v) / k;
    ctx.drawImage(small, snap(item.x) - (w * dot) / 2, snap(item.y) - (w * dot) / 2, w * dot, w * dot);
  },
  candle(ctx, parts, color, { k, item }) {
    const angle = Math.atan2(item.y - HEIGHT / 2, item.x - WIDTH / 2);
    const far = Math.min(1, Math.hypot(item.x - WIDTH / 2, item.y - HEIGHT / 2) / 1300);
    // The light is in the middle of the desk. Undo the object's own rotation to find its direction.
    const local = (item.flip ? Math.PI - angle : angle) - (item.flip ? -item.turn : item.turn), lx = Math.cos(local) * 48, ly = Math.sin(local) * 48;
    ctx.save(); shadow(ctx, "rgb(8 3 0 / .85)", 10 * k, Math.cos(angle) * 7 * k, Math.sin(angle) * 7 * k); silhouette(ctx, parts, "#1a0d08", 1.5); ctx.restore();
    for (const p of parts) {
      const c = mixed(mixed(color(p), "#b3682c", 0.16), "#1a0c10", far * 0.16);
      ink(ctx, p, gradient(ctx, [mixed(c, "#ffe2a0", 0.5 - far * 0.2), c, mixed(c, "#120608", 0.62)], -lx, -ly, lx, ly));
      ctx.strokeStyle = "rgb(20 8 6 / .55)"; ctx.lineWidth = 0.9;
      if (!p.width) ctx.stroke(path(p));
    }
  },
  neon(ctx, parts, color, { k }) {
    silhouette(ctx, parts, "#0a0818", 5);
    for (const p of parts) {
      const c = color(p), thin = p.width ? Math.min(p.width, 3) : 2.5;
      ctx.save(); shadow(ctx, c, 7 * k); ctx.strokeStyle = c; ctx.lineWidth = thin; ctx.stroke(path(p)); ctx.restore();
      ctx.strokeStyle = mixed(c, "#ffffff", 0.72); ctx.lineWidth = thin * 0.36; ctx.stroke(path(p));
    }
  },
  knit(ctx, parts, color, { k }) {
    ctx.save(); shadow(ctx, "rgb(40 45 70 / .5)", 7 * k, 1 * k, 3 * k); ink(ctx, parts[0], "#39405a", 2.4); ctx.restore();
    for (const p of parts) ink(ctx, p, color(p));
    ctx.save(); ctx.clip(path(parts[0]));
    ctx.lineWidth = 0.7; ctx.strokeStyle = "rgb(30 25 50 / .2)"; ctx.beginPath();
    for (let y = -40; y < 52; y += 4) for (let x = -24; x < 50; x += 5) { ctx.moveTo(x, y); ctx.lineTo(x + 2.5, y + 3); ctx.lineTo(x + 5, y); }
    ctx.stroke(); ctx.restore();
    ctx.strokeStyle = "rgb(35 35 60 / .7)"; ctx.lineWidth = 1.3; ctx.stroke(path(parts[0]));
  },
  ink(ctx, parts, color) {
    silhouette(ctx, parts, "#15141a", 4.5);
    for (const p of parts) {
      const key = p.color, dark = key === "k";
      if (p.width) { if (p.width > 5) { ink(ctx, p, "#15141a", 0); ink(ctx, p, "#fff", -2.6); } else ink(ctx, p, "#15141a"); continue; }
      ink(ctx, p, dark ? "#15141a" : "#fff");
      const lines = { n: [4, 0.6], v: [4, -0.7], b: [6, 0.2], A: [6, 0.9], r: [5, 1.4], s: [8, -0.3], B: [7, -1.1] }[key];
      if (lines) {
        ctx.save(); ctx.clip(path(p)); ctx.rotate(lines[1]); ctx.strokeStyle = "#15141a"; ctx.lineWidth = 0.9; ctx.beginPath();
        for (let y = -75; y < 75; y += lines[0]) { ctx.moveTo(-75, y); ctx.lineTo(75, y); }
        ctx.stroke(); ctx.restore();
      }
      if (!dark) { ctx.strokeStyle = "#15141a"; ctx.lineWidth = 1.7; ctx.stroke(path(p)); }
    }
  },
  white(ctx, parts, color, { k }) {
    for (const p of parts) {
      ctx.save(); shadow(ctx, "rgb(38 48 74 / .58)", 4.5 * k, 0.9 * k, 1.8 * k); ink(ctx, p, "#f5f5f3"); ctx.restore();
      if (!p.width) { ctx.strokeStyle = "rgb(90 100 125 / .22)"; ctx.lineWidth = 0.7; ctx.stroke(path(p)); }
    }
  },
  soft: (ctx, parts, color) => softItem(ctx, parts, color, false),
  pencil: (ctx, parts, color) => softItem(ctx, parts, color, true)
};
/** A soft shadow where an object of a scene stands. */
function standing(ctx, item, bw) {
  if (item.air) return;
  const k = item.size / 100, [a, b] = item.design.stand, half = ((b - a) / 2) * k + 5, x = item.x + ((a + b) / 2) * k * (item.flip ? -1 : 1), y = item.y + item.design.foot * k - 3;
  ctx.save(); ctx.translate(x + half * 0.12, y); ctx.scale(half * 1.18, Math.max(7, half * 0.26));
  const g = ctx.createRadialGradient(0, 0, 0.35, 0, 0, 1); g.addColorStop(0, bw ? "rgb(20 20 28 / .34)" : "rgb(52 26 58 / .4)"); g.addColorStop(1, "rgb(52 26 58 / 0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore();
}
/** The fixed parts of a scene. Colours are written as #rrggbb or as a key. */
function paintParts(ctx, parts, map, line) {
  const { colors, style } = MAPS[map];
  ctx.save(); ctx.lineCap = ctx.lineJoin = "round";
  for (const p of parts) softPart(ctx, p, colors[p.color] ?? p.color.slice(0, 7), { bw: style === "pencil", line: p.color.length > 7 ? 0 : line, flat: p.color.length > 7 });
  ctx.restore();
}

const GROUND = {
  toys(ctx, r) { fill(ctx, "#f3d9a4"); for (let y = 0; y < HEIGHT; y += 100) { ctx.fillStyle = (y / 100) % 2 ? "#ecca8d" : "#f0d29a"; ctx.fillRect(0, y, WIDTH, 100); ctx.fillStyle = "#dcb675"; ctx.fillRect(0, y, WIDTH, 3); for (let i = 0; i < 4; i++) ctx.fillRect(r() * WIDTH, y, 3, 100); } },
  picnic(ctx) { fill(ctx, "#f8f1e2"); ctx.fillStyle = "rgb(205 62 50 / .5)"; for (let x = 0; x < WIDTH; x += 160) ctx.fillRect(x, 0, 80, HEIGHT); for (let y = 0; y < HEIGHT; y += 160) ctx.fillRect(0, y, WIDTH, 80); },
  sea(ctx, r) {
    const g = ctx.createLinearGradient(0, 0, 0, HEIGHT); g.addColorStop(0, "#0f8190"); g.addColorStop(0.55, "#0a4c68"); g.addColorStop(1, "#092c46"); fill(ctx, g);
    for (let i = 0; i < 9; i++) { const x = r() * WIDTH; ctx.fillStyle = "rgb(140 255 235 / .07)"; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 120, 0); ctx.lineTo(x - 200, HEIGHT); ctx.lineTo(x - 480, HEIGHT); ctx.fill(); }
    for (let i = 0; i < 160; i++) { ctx.strokeStyle = "rgb(170 255 240 / .35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r() * WIDTH, r() * HEIGHT, 3 + r() * 13, 0, 7); ctx.stroke(); }
  },
  kitchen(ctx, r) { fill(ctx, "#f2e6cf"); for (let i = 0; i < 260; i++) { ctx.fillStyle = ["rgb(196 120 96 / .13)", "rgb(130 158 120 / .14)", "rgb(120 150 180 / .13)"][i % 3]; ctx.beginPath(); ctx.ellipse(r() * WIDTH, r() * HEIGHT, 20 + r() * 80, 15 + r() * 60, r() * 3, 0, 7); ctx.fill(); } },
  market(ctx, r) { fill(ctx, "#8b8f7c"); for (let y = 0; y < HEIGHT; y += 48) for (let x = (y / 48) % 2 ? -36 : 0; x < WIDTH; x += 72) { ctx.fillStyle = ["#9da08b", "#94987f", "#a5a892"][Math.floor(r() * 3)]; ctx.fillRect(x, y, 66, 42); ctx.fillStyle = "#b5b8a2"; ctx.fillRect(x, y, 66, 6); } },
  wizard(ctx, r) { fill(ctx, "#3a2015"); for (let y = 0; y < HEIGHT; y += 160) { ctx.fillStyle = mixed("#3e2316", "#2b160e", r()); ctx.fillRect(0, y, WIDTH, 156); ctx.strokeStyle = "rgb(20 8 3 / .35)"; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const v = y + 10 + r() * 140; ctx.beginPath(); ctx.moveTo(0, v); ctx.bezierCurveTo(WIDTH * 0.3, v + 24 * r(), WIDTH * 0.6, v - 24 * r(), WIDTH, v + 10); ctx.stroke(); } } },
  city(ctx) { fill(ctx, "#07060f"); ctx.strokeStyle = "rgb(94 70 190 / .5)"; ctx.lineWidth = 2; for (let i = 0; i <= WIDTH; i += 80) line(ctx, i, 0, i, HEIGHT); for (let i = 0; i <= HEIGHT; i += 80) line(ctx, 0, i, WIDTH, i); },
  socks(ctx) { fill(ctx, "#cfdbe6"); ctx.fillStyle = "#c2d0dd"; for (let x = 0; x < WIDTH; x += 60) ctx.fillRect(x, 0, 30, HEIGHT); },
  ink(ctx, r) { fill(ctx, "#fff"); ctx.strokeStyle = "#15141a"; ctx.lineWidth = 2; for (let i = 0; i < 900; i++) { const x = r() * WIDTH, y = r() * HEIGHT, a = r() * 6; ctx.beginPath(); ctx.arc(x, y, 8 + r() * 26, a, a + 2 + r() * 2); ctx.stroke(); } },
  white(ctx) { fill(ctx, "#f1f1ef"); }
};
function fill(ctx, color) { ctx.fillStyle = color; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
function line(ctx, ...p) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.stroke(); }

function place(ctx, item) { ctx.translate(item.x, item.y); if (item.flip) ctx.scale(-1, 1); ctx.rotate(item.flip ? -item.turn : item.turn); ctx.scale(item.size / 100, item.size / 100); ctx.lineCap = ctx.lineJoin = "round"; }

function paintItem(ctx, item, map) {
  const { style, colors } = MAPS[map];
  ctx.save();
  place(ctx, item);
  STYLES[style](ctx, item.design.parts, (p) => colors[item.colors[p.color] ?? p.color], { k: item.size / 100, item });
  ctx.restore();
}

/**
 * The complete picture. It works in small pieces, so the page stays usable.
 * @param {import("./layout.js").Scene} scene @param {() => boolean} [stopped]
 */
export async function paintScene(scene, stopped = () => false) {
  const picture = canvas(WIDTH, HEIGHT), ctx = picture.getContext("2d");
  const stage = MAPS[scene.map].stage && stageOf(scene.map), bw = MAPS[scene.map].style === "pencil";
  const props = (id) => { for (const p of scene.props ?? []) if (p.before === id) paintParts(ctx, p.parts, scene.map, 3.5); };
  if (stage) paintParts(ctx, stage.back, scene.map, 2.6); else GROUND[scene.map](ctx, seeded("ground " + scene.map));
  let start = performance.now();
  for (const item of scene.items) {
    props(item.id);
    if (stage) standing(ctx, item, bw);
    paintItem(ctx, item, scene.map);
    if (performance.now() - start > 24) { await new Promise((done) => setTimeout(done)); start = performance.now(); if (stopped()) return picture; }
  }
  props(scene.items.length);
  if (stage?.light && !bw) stage.light(ctx, WIDTH, HEIGHT);
  if (scene.map === "wizard") {
    const g = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 60, WIDTH / 2, HEIGHT / 2, 1450);
    g.addColorStop(0, "#fff3d2"); g.addColorStop(0.4, "#f3c78c"); g.addColorStop(1, "#c08e78");
    ctx.globalCompositeOperation = "multiply"; fill(ctx, g); ctx.globalCompositeOperation = "source-over";
  }
  if (scene.map === "kitchen") {
    const r = seeded("paper"); ctx.fillStyle = "rgb(120 90 60 / .06)";
    for (let i = 0; i < 9000; i++) ctx.fillRect(r() * WIDTH, r() * HEIGHT, 2 + r() * 4, 2);
  }
  return picture;
}

/** One object with a clear border, for showing which one is selected. */
export function paintOne(item, map, scale = 1) {
  const side = Math.ceil(item.size * 1.5 * scale), c = canvas(side, side), ctx = c.getContext("2d");
  const alone = { ...item, x: 0, y: 0 };
  ctx.translate(side / 2, side / 2); ctx.scale(scale, scale);
  for (const [color, width] of [["#10131c", 17], ["#ffffff", 11]]) { ctx.save(); place(ctx, alone); silhouette(ctx, item.design.parts, color, width); ctx.restore(); }
  // The light of the wizard's candle depends on the real place.
  ctx.translate(-item.x, -item.y);
  paintItem(ctx, item, map);
  return c;
}

/** Answers "which object is here?" with the real shapes. */
export function createFinder(scene) {
  const half = 2, c = canvas(WIDTH / half, HEIGHT / half), ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.scale(1 / half, 1 / half);
  const code = (id) => [id + 1, ((id + 1) * 7) % 256, 255 - id];
  const props = (id) => { for (const p of scene.props ?? []) if (p.before === id) silhouette(ctx, p.parts, "#000"); };
  for (const item of scene.items) { props(item.id); ctx.save(); place(ctx, item); silhouette(ctx, item.design.parts, `rgb(${code(item.id)})`, 2); ctx.restore(); }
  props(scene.items.length);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  const at = (x, y) => {
    x = Math.round(x / half); y = Math.round(y / half);
    if (x < 0 || y < 0 || x >= c.width || y >= c.height) return null;
    const i = (y * c.width + x) * 4, id = data[i] - 1;
    // Soft edges mix two colours, so the other two values prove that this is a real number.
    return id >= 0 && id < scene.items.length && data[i + 1] === code(id)[1] && data[i + 2] === code(id)[2] ? id : null;
  };
  return {
    at,
    /** The object here, or the nearest one within `reach`. */
    near(x, y, reach) {
      for (let r = 0; r <= reach; r += 4) for (let a = 0; a < (r ? 12 : 1); a++) {
        const id = at(x + Math.cos((a * Math.PI) / 6) * r, y + Math.sin((a * Math.PI) / 6) * r);
        if (id !== null) return id;
      }
      return null;
    }
  };
}
