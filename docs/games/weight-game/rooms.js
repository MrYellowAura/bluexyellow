/**
 * The three rooms of the dollhouse: where everything stands, and what the walls look like.
 * A room is 1600 x 1000. On a phone it is shown at half size or larger, so 88 here are at least 44 pixels there.
 *
 * shelves: things that stand in the open, [left, right, y of the board, names, size of the longest side]
 * boxes:   furniture that opens: { id, name, kind, x, y, w, h, things }
 */
import { THINGS, thing } from "./data.js";
import { shapeOf } from "./art.js";

export const WIDTH = 1600, HEIGHT = 1000, TOUCH = 88;
const list = (text) => text.split(",").map((s) => s.trim());

export const ROOM = {
  kitchen: {
    name: "Kitchen", wall: "#f3cfa6", wall2: "#eec292", floor: "#c98b6b", floor2: "#b97a5c", wood: "#a8704c", front: "#8fb7a5",
    shelves: [
      [50, 1010, 190, "jar-of-honey, jam-jar, can-of-beans, pack-of-pasta, mug, dinner-plate, soup-bowl, cheese-grater", 118],
      [50, 1550, 352, "milk-carton, full-water-bottle, bag-of-flour, pineapple, loaf-of-bread, cabbage, rice-cooker, blender, frying-pan, iron-casserole, net-of-potatoes", 128],
      [50, 1550, 530, "kettle, toaster, cutting-board, coffee-machine, big-soup-pot, stand-mixer, watermelon, pumpkin, apple, orange", 138],
      [40, 1560, 962, "fridge, oven, dishwasher, washing-machine, drink-keg, sack-of-rice, kitchen-table, kitchen-trolley, crate-of-water, microwave", 236]
    ],
    boxes: [
      { id: "cutlery", name: "Cutlery drawer", kind: "drawer", things: "teaspoon, fork, chefs-knife, whisk, soup-ladle, rolling-pin" },
      { id: "sweets", name: "Sweet drawer", kind: "drawer", things: "cookie, chocolate-bar, sugar-cube, tea-bag, walnut, paper-napkin" },
      { id: "fruit", name: "Fruit box", kind: "box", things: "strawberry, banana, bell-pepper, potato, onion" },
      { id: "cold", name: "Cool cupboard", kind: "cupboard", things: "egg, butter, mushroom, garlic-bulb, slice-of-bread" },
      { id: "sink", name: "Sink cupboard", kind: "cupboard", things: "kitchen-sponge, wine-cork, salt-shaker" }
    ]
  },
  bedroom: {
    name: "Bedroom", wall: "#c9b7e0", wall2: "#bda9d8", floor: "#b98a78", floor2: "#a97a69", wood: "#96684e", front: "#e6a6b4",
    shelves: [
      [590, 1550, 190, "teddy-bear, alarm-clock, candle, picture-frame, perfume-bottle, drinking-glass, paperback-book, notebook", 118],
      [50, 1550, 352, "sun-hat, handbag, game-controller, tablet, big-dictionary, jewellery-box, piggy-bank, flower-vase, humidifier, laptop, iron", 128],
      [50, 1550, 530, "bedside-lamp, electric-fan, duvet, pillow, guitar, winter-coat, boots, suitcase, laundry-basket, stool, vacuum-cleaner, pair-of-dumbbells", 138],
      [40, 1560, 962, "wardrobe, bed, chest-of-drawers, mattress, desk, office-chair, armchair, aquarium, floor-mirror, bookcase", 236]
    ],
    boxes: [
      { id: "treasure", name: "Treasure box", kind: "box", things: "ring, coin, seashell, feather, key, playing-cards" },
      { id: "socks", name: "Clothes drawer", kind: "drawer", things: "sock, tie, t-shirt, jeans, belt, slippers" },
      { id: "night", name: "Night drawer", kind: "drawer", things: "glasses, wristwatch, earphones, phone, battery, pencil" },
      { id: "bath", name: "Beauty cupboard", kind: "cupboard", things: "hair-comb, lipstick, toothbrush, hairbrush, hairdryer" }
    ]
  },
  garage: {
    name: "Garage", wall: "#a9c9cf", wall2: "#9abdc5", floor: "#a7a3a5", floor2: "#979398", wood: "#8b6a55", front: "#e0936a",
    shelves: [
      [50, 560, 190, "paint-tin, screw-jar, spray-bottle, clay-pot", 118],
      [1040, 1550, 190, "football, basketball, bike-helmet, garden-gnome", 118],
      [50, 1550, 352, "toolbox, cordless-drill, axe, sledgehammer, petrol-can, watering-can, garden-hose, roller-skates, skateboard, bowling-ball, camping-tent", 128],
      [50, 1550, 530, "spade, garden-rake, car-tyre, folding-chair, fire-log, brick, piece-of-wood, extension-cable, tennis-racket, skipping-rope, hand-saw", 138],
      [40, 1560, 962, "motor-scooter, bicycle, lawn-mower, wheelbarrow, steel-drum, bag-of-cement, workbench, generator, car-battery, ladder", 236]
    ],
    boxes: [
      { id: "tools", name: "Tool drawer", kind: "drawer", things: "hammer, screwdriver, pliers, spanner, tape-measure, roll-of-tape" },
      { id: "small", name: "Screw drawer", kind: "drawer", things: "screw, long-nail, bolt, nut, drill-bit, spark-plug" },
      { id: "work", name: "Work cupboard", kind: "cupboard", things: "sandpaper, paint-brush, chalk, work-glove, torch, padlock" },
      { id: "play", name: "Play box", kind: "box", things: "tennis-ball, shuttlecock, bicycle-bell, pine-cone, clothes-peg, garden-trowel" }
    ]
  }
};

/** Exact places. @returns {{things:{id:string,x:number,y:number,w:number,h:number,touch:number[]}[], boxes:object[]}} x and y are the left top corner, `touch` is the whole area [x, y, w, h] */
function place(room) {
  const out = [];
  for (const [left, right, y, names, size] of room.shelves) {
    const ids = list(names), room_ = right - left;
    let boxes = ids.map((id) => { const s = shapeOf(id), heavy = thing(id).typical > 10000, light = thing(id).typical <= 1000 && size > 120; const k = size * (light ? 0.86 : 1) * (heavy && ["microwave", "car-battery", "mattress"].includes(id) ? 0.78 : 1); return { id, w: k * Math.min(1, s), h: k / Math.max(1, s) }; });
    const wide = () => boxes.reduce((sum, b) => sum + Math.max(b.w, TOUCH), 0);
    // Too wide for the board: everything becomes a little smaller.
    while (wide() > room_ - 8 * (ids.length - 1)) boxes = boxes.map((b) => ({ ...b, w: b.w * 0.98, h: b.h * 0.98 }));
    const gap = (room_ - wide()) / ids.length;
    let x = left + gap / 2;
    for (const b of boxes) {
      const w = Math.max(b.w, TOUCH), h = Math.max(b.h, TOUCH);
      out.push({ ...b, x: x + (w - b.w) / 2, y: y - b.h, touch: [x, y - h, w, h] });
      x += w + gap;
    }
  }
  const n = room.boxes.length, w = (1500 - 24 * (n - 1)) / n;
  const boxes = room.boxes.map((b, i) => ({ ...b, things: list(b.things), x: 50 + i * (w + 24), y: 566, w, h: 124 }));
  return { things: out, boxes };
}
export const PLACES = Object.fromEntries(Object.entries(ROOM).map(([id, room]) => [id, place(room)]));
/** Free floor below the room, so the buttons and the name at the bottom of the window never cover the last row. */
export const roomHeight = (small) => HEIGHT + (small ? 130 : 60);
/** In which room, and in which piece of furniture, if any. */
export const whereIs = (id) => { const room = THINGS.find((t) => t.id === id).room; return { room, box: PLACES[room].boxes.find((b) => b.things.includes(id))?.id ?? null }; };

// ---- the walls ----
const r = (x, y, w, h, rx, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
const clay = (x, y, w, h, rx, fill) => r(x, y, w, h, rx, fill) + r(x, y, w, h, rx, "url(#wg-clay)");
const board = ([left, right, y], wood) => `<path d="M${left + 50} ${y + 14}v26M${right - 50} ${y + 14}v26" stroke="${wood}" stroke-width="16" stroke-linecap="round"/>` + r(left - 16, y + 8, right - left + 32, 18, 9, "#3b2230", 'opacity=".16"') + clay(left - 18, y - 2, right - left + 36, 20, 10, wood);

const wallpaper = {
  kitchen: () => Array.from({ length: 31 }, (_, i) => r((i - 10) * 150 + 6, 20, 70, 720, 0, "#fff3dd", 'opacity=".28"')).join(""),
  bedroom: () => Array.from({ length: 124 }, (_, i) => { const x = 60 + (i % 31 - 10) * 148 + (Math.floor(i / 31) % 2) * 74, y = 60 + Math.floor(i / 31) * 150; return `<path d="M${x} ${y - 12}l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff5d8" opacity=".45"/>`; }).join(""),
  garage: () => Array.from({ length: 5 }, (_, row) => Array.from({ length: 32 }, (_, i) => r((i - 10) * 150 - (row % 2) * 75 + 8, 26 + row * 118, 134, 102, 12, "#e4f2f2", 'opacity=".3"')).join("")).join("")
};
const extras = {
  kitchen: () => window_(1090, 46, 400, 190, "#bfe3ef", `<circle cx="1400" cy="96" r="26" fill="#ffd66b"/><path d="M1096 226q90-70 190-20 90-50 198 20z" fill="#8cc28a"/>`) ,
  bedroom: () => window_(90, 46, 400, 190, "#4f5f9c", `<path d="M400 74a34 34 0 1 0 30 52 28 28 0 0 1-30-52z" fill="#ffe7a8"/><g fill="#fff"><circle cx="150" cy="90" r="4"/><circle cx="214" cy="140" r="3"/><circle cx="262" cy="84" r="4"/><circle cx="330" cy="170" r="3"/><circle cx="168" cy="190" r="3"/></g>`),
  garage: () => clay(640, 40, 320, 200, 18, "#6d8a92") + Array.from({ length: 4 }, (_, i) => r(656, 58 + i * 44, 288, 34, 8, "#c6dadd")).join("") + `<circle cx="800" cy="222" r="7" fill="#d3a548"/>`
};
function window_(x, y, w, h, sky, view) {
  return clay(x - 14, y - 14, w + 28, h + 28, 22, "#fdf3e1") + r(x, y, w, h, 12, sky) + view + r(x + w / 2 - 6, y, 12, h, 4, "#fdf3e1") + r(x, y + h / 2 - 6, w, 12, 4, "#fdf3e1") + clay(x - 26, y + h + 8, w + 52, 20, 10, "#fdf3e1");
}
/** The furniture that opens. */
function front(b, color) {
  const { x, y, w, h } = b, cx = x + w / 2, knob = (a, c) => `<circle cx="${a}" cy="${c}" r="11" fill="#d3a548"/><circle cx="${a - 3}" cy="${c - 4}" r="4" fill="#fff" opacity=".6"/>`;
  const body = clay(x, y, w, h, 16, color) + r(x + 12, y + 12, w - 24, h - 24, 10, "#fff", 'opacity=".34"');
  if (b.kind === "drawer") return body + r(cx - 48, y + 74, 96, 18, 9, "#3b2230", 'opacity=".22"') + clay(cx - 48, y + 68, 96, 18, 9, "#d3a548");
  if (b.kind === "cupboard") return body + `<path d="M${cx} ${y + 60}v${h - 74}" stroke="#3d2431" stroke-opacity=".35" stroke-width="4"/>` + knob(cx - 22, y + 84) + knob(cx + 22, y + 84);
  return clay(x + 4, y + 26, w - 8, h - 26, 12, "#c99768") + clay(x - 4, y + 4, w + 8, 52, 12, "#dbb083") + r(cx - 40, y + 78, 80, 22, 11, "#5a3a2a");
}
/** The empty room as one svg text. Walls and floor continue outside of the frame, for wide and for tall windows. */
export function roomPicture(id) {
  const room = ROOM[id], { boxes } = PLACES[id], shelves = room.shelves.slice(0, -2), [table] = room.shelves.slice(-2);
  const tiles = Array.from({ length: 28 }, (_, n) => n - 9).map((i) => `<path d="M${i * 180 - 20 + (i - 4.5) * 14} 1210L${i * 180 - 20 + (i - 4.5) * -14} 790" stroke="${room.floor2}" stroke-width="5"/>`).join("");
  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">${r(-1600, 0, 4800, 790, 0, room.wall)}${wallpaper[id]()}${extras[id]()}
${shelves.map((s) => board(s, room.wood)).join("")}
${r(-1600, 690, 4800, 100, 0, room.wall2)}${r(-1600, 786, 4800, 424, 0, room.floor)}${tiles}${r(-1600, 780, 4800, 14, 0, "#fdf3e1")}
${clay(28, 548, 1544, 160, 18, room.wood)}${r(40, 704, 1520, 16, 8, "#3b2230", 'opacity=".2"')}${clay(18, table[2] - 2, 1564, 24, 12, "#fdf0dc")}
${boxes.map((b) => `<g data-box="${b.id}">${front(b, room.front)}</g>`).join("")}</svg>`;
}
