/**
 * The glowing areas that show each player's task. They lie over the page, are never a part of the picture,
 * and disappear where somebody has painted since the step began.
 */
import { createBoard } from "../../js/shared/drawing/board.js";
import { areaSvg } from "./paintings/index.js";

const W = 600, H = 450, EVERY = 140, EDGE = 255;
/** Colours of the areas. The other player's area also has stripes, so colour is not the only sign. */
const TINT = { host: [255, 112, 142], guest: [38, 190, 172] };

const sheet = () => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }); return [c, c.getContext("2d", { willReadFrequently: true })]; };
const pixels = (ctx, from) => { ctx.clearRect(0, 0, W, H); ctx.drawImage(from, 0, 0, W, H); return ctx.getImageData(0, 0, W, H).data; };

/** @param {object} board the shared board @param {(mine:number, theirs:number) => void} onFull how much of each area is painted, 0 to 1 */
export function createGlow(board, onFull) {
  const [canvas, ctx] = sheet(), [, work] = sheet();
  let areas = null, before = null, timer = null, job = 0;

  /** One number for each pixel: 0 outside, 1 to 100 inside (darker shapes glow more), EDGE on a contour. */
  async function area(shapes) {
    const image = new Image();
    image.src = "data:image/svg+xml," + encodeURIComponent(areaSvg(shapes));
    await image.decode();
    work.clearRect(0, 0, W, H);
    // A little larger than the shape, so thin lines are easy to see.
    for (const [x, y] of [[2, 0], [-2, 0], [0, 2], [0, -2], [0, 0]]) work.drawImage(image, x, y, W, H);
    const { data } = work.getImageData(0, 0, W, H), out = new Uint8Array(W * H);
    // Different when only one of two pixels belongs to a shape, or when the example has another colour there.
    const differs = (i, j) => { i *= 4; j *= 4; return (data[i + 3] > 90) !== (data[j + 3] > 90) || Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]) > 26; };
    let size = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, k = i * 4;
      if (data[k + 3] <= 90) continue;
      size++;
      out[i] = (x > 0 && differs(i, i - 1)) || (x < W - 1 && differs(i, i + 1)) || (y > 0 && differs(i, i - W)) || (y < H - 1 && differs(i, i + W)) ? EDGE
        : 1 + Math.round((255 - (data[k] * 0.3 + data[k + 1] * 0.59 + data[k + 2] * 0.11)) * 0.38);
    }
    return Object.assign(out, { size });
  }
  function draw() {
    timer = null;
    if (!areas) return;
    const now = pixels(work, board.canvas), image = ctx.createImageData(W, H), out = image.data, [mine, theirs] = areas;
    const all = [0, 0], done = [0, 0];
    for (let i = 0; i < mine.length; i++) {
      if (!mine[i] && !theirs[i]) continue;
      // Where both have something, the smaller part stays visible.
      const who = !theirs[i] ? 0 : !mine[i] || theirs.size < mine.size ? 1 : 0;
      const k = i * 4, tone = (who ? theirs : mine)[i], edge = tone === EDGE;
      all[who]++;
      if (Math.abs(now[k] - before[k]) + Math.abs(now[k + 1] - before[k + 1]) + Math.abs(now[k + 2] - before[k + 2]) > 3) { done[who]++; continue; }
      const tint = areas.colors[who], stripe = who && ((i % W) + Math.floor(i / W)) % 14 < 6;
      out[k] = tint[0]; out[k + 1] = tint[1]; out[k + 2] = tint[2];
      out[k + 3] = who ? (edge ? 86 : (stripe ? 52 : 18) + tone * 0.2) : edge ? 250 : 95 + tone;
    }
    ctx.putImageData(image, 0, 0);
    onFull(all[0] ? done[0] / all[0] : 0, all[1] ? done[1] / all[1] : 0);
  }
  const look = () => { timer ??= setTimeout(draw, EVERY); };

  return {
    canvas, look,
    /** @param {{mine:string, theirs:string, me:"host"|"guest", before:object}} o  before: the drawing when the step began */
    async show(o) {
      const mark = ++job;
      areas = null;
      ctx.clearRect(0, 0, W, H);
      const old = createBoard({ paper: "#fffefa" });
      const start = new Uint8ClampedArray(pixels(work, old.now(o.before)));
      old.destroy();
      const mine = await area(o.mine), theirs = await area(o.theirs);
      if (mark !== job) return;
      before = start;
      areas = Object.assign([mine, theirs], { colors: [TINT[o.me], TINT[o.me === "host" ? "guest" : "host"]] });
      draw();
    },
    destroy() { job++; areas = null; clearTimeout(timer); }
  };
}
