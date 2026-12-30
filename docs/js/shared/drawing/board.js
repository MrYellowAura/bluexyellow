/** Shows a drawing log on a canvas, and turns pen movements into drawing messages. */
import { PAGE, MAX_POINTS, draw, encode, makeId, nextNumber, isFull } from "./marks.js";
import { newCanvas, paintMark, paintFill } from "./brushes.js";

const KEEP_EVERY = 30, KEEP = 5;

/**
 * @param {{paper?:string, erases?:(mark:object, layer:number)=>boolean, painted?:()=>void}} [o]   painted: called after each change on the canvas
 *   erases: which layers an eraser mark touches. Without it, only its own layer.
 */
export function createBoard({ paper = "#ffffff", erases = (mark, layer) => mark.layer === layer, painted = () => {} } = {}) {
  const canvas = newCanvas(), ctx = canvas.getContext("2d");
  const seen = newCanvas(), below = newCanvas();       // the finished picture, and one layer while it is erased
  seen.getContext("2d", { willReadFrequently: true });
  let layers = new Map(), shown = [], kept = [], log = null, tint = null, frame = 0;
  /** Own lines that the other device has not confirmed yet. @type {Map<string, object>} */
  const own = new Map();

  const layerOf = (n, from = layers) => {
    if (!from.has(n)) { from.set(n, newCanvas()); }
    return from.get(n);
  };
  const ordered = () => [...layers.keys()].sort((a, b) => a - b);
  function flatten(target, live = []) {
    const t = target.getContext("2d");
    t.fillStyle = paper;
    t.fillRect(0, 0, PAGE.width, PAGE.height);
    for (const n of ordered()) {
      const rubbing = live.filter((m) => m.t === "eraser" && erases(m, n));
      if (!rubbing.length) { t.drawImage(layerOf(n), 0, 0); continue; }
      const b = below.getContext("2d");
      b.clearRect(0, 0, PAGE.width, PAGE.height);
      b.drawImage(layerOf(n), 0, 0);
      for (const m of rubbing) paintMark(b, m);
      t.drawImage(below, 0, 0);
    }
    for (const m of live) if (m.t !== "eraser") { layerOf(m.layer); paintMark(t, m, tint?.[m.by]); }
  }
  function finish(mark) {
    shown.push(mark);
    if (!mark.gone) {
      const target = layerOf(mark.layer).getContext("2d");
      if (mark.t === "eraser") { for (const n of ordered()) if (erases(mark, n)) paintMark(layerOf(n).getContext("2d"), mark); }
      else if (mark.t === "fill") { flatten(seen); paintFill(target, mark, seen, tint?.[mark.by]); }
      else paintMark(target, mark, tint?.[mark.by]);
    }
    if (shown.length % KEEP_EVERY === 0) {
      kept.push({ n: shown.length, layers: new Map([...layers].map(([k, c]) => { const x = newCanvas(); x.getContext("2d").drawImage(c, 0, 0); return [k, x]; })) });
      if (kept.length > KEEP) {
        // Drop the one that is missed least: many checkpoints near the end, few further back.
        const gap = (i) => (kept[i + 1].n - (kept[i - 1]?.n ?? 0)) / (shown.length - kept[i].n);
        let least = 0;
        for (let i = 1; i < kept.length - 1; i++) if (gap(i) < gap(least)) least = i;
        kept.splice(least, 1);
      }
    }
  }
  /** Goes back to the newest kept picture that is still right. */
  function backTo(n) {
    kept = kept.filter((k) => k.n <= n);
    const from = kept.at(-1);
    layers = new Map();
    if (from) for (const [k, c] of from.layers) layerOf(k).getContext("2d").drawImage(c, 0, 0);
    shown = shown.slice(0, from?.n ?? 0);
  }
  function render() {
    frame = 0;
    if (!log) return;
    const live = [...Object.values(log.open).filter((m) => !own.has(m.id)), ...own.values()];
    flatten(canvas, live);
    painted();
  }
  const plan = () => { frame ||= requestAnimationFrame(render); };

  const board = {
    canvas, own, plan,
    /** @param {import("./marks.js").Log} next */
    show(next) {
      log = next;
      const { marks } = next;
      let same = 0;
      while (same < shown.length && same < marks.length && (shown[same] === marks[same] || (shown[same].id === marks[same].id && !shown[same].gone === !marks[same].gone))) same++;
      if (same < shown.length) backTo(same);
      for (let i = shown.length; i < marks.length; i++) { finish(marks[i]); own.delete(marks[i].id); }
      plan();
    },
    /** Shows who drew what: {host:"#...", guest:"#..."}, or null for the real colours. */
    tint(colors) { tint = colors; kept = []; backTo(0); if (log) board.show(log); },
    /** Shows a log and paints it at once, for example to save it. */
    now(next = log) { board.show(next); cancelAnimationFrame(frame); render(); return canvas; },
    destroy() { cancelAnimationFrame(frame); frame = -1; own.clear(); kept = []; layers.clear(); }
  };
  return board;
}

/**
 * The pen: draws at once on the own board, and sends points in small groups about 25 times per second.
 * @param {{board:object, by:"host"|"guest", log:()=>import("./marks.js").Log, layer:()=>number, style:()=>import("./marks.js").Style,
 *   may:()=>boolean, send:(data:object)=>void, onFull?:()=>void, hover?:(x:number,y:number)=>void}} o
 */
export function createPen({ board, by, log, layer, style, may, send, onFull = () => {}, hover }) {
  let mark = null, fresh = [], last = null, timer = null, used = 0, group = null, points = 0;
  const newId = () => { used = Math.max(used + 1, nextNumber(log(), by)); return makeId(by, used); };
  const flush = () => {
    if (!mark || !fresh.length) return;
    send({ op: "more", id: mark.id, p: encode(fresh) });
    fresh = [];
  };
  function begin(x, y, from = null) {
    const id = newId(), s = style(), p = encode(from ? [from, [x, y]] : [[x, y]]);
    group = from ? group : id;
    mark = { ...s, id, g: group, by, layer: layer(), p };
    points = 1;
    send({ op: "mark", id, g: group, style: s, p });
    if (s.t === "fill") { mark = null; return; }
    board.own.set(id, mark);
    board.plan();
  }
  function close() {
    if (!mark) return;
    send({ op: "end", id: mark.id, p: encode(fresh) });
    fresh = [];
    mark = null;
  }
  const stop = () => { clearInterval(timer); timer = null; };
  return {
    start(x, y) {
      if (!may()) return false;
      if (isFull(log())) { onFull(); return false; }
      last = [x, y];
      begin(x, y);
      if (!mark) return false;
      timer = setInterval(flush, 40);
      return true;
    },
    move(list) {
      if (!mark) return;
      if (!may()) { stop(); return close(); }
      for (const p of list) {
        if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 2) continue;
        // A very long line continues as a new mark, and undo still removes both.
        if (++points > MAX_POINTS) { close(); begin(...p, last); } else { fresh.push(p); mark.p += encode([p]); }
        last = p;
      }
      if (fresh.length > 150) flush();
      board.plan();
      hover?.(...last);
    },
    end() { stop(); close(); },
    /** A second finger arrived: this was not meant as a line. */
    cancel() {
      stop();
      if (!mark) return;
      send({ op: "drop", id: mark.id });
      board.own.delete(mark.id);
      mark = null; fresh = [];
      board.plan();
    },
    hover: (x, y) => hover?.(x, y),
    get busy() { return mark !== null; }
  };
}
export { draw };
