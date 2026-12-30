/** Rainy Day at Home: nobody has tidied up, and that is the best part. */
import { people, animals, use, stall, row, rect, dot, line, shelf, windowPane, garland, scatter, planks } from "./build.js";
import { seeded } from "../../../js/shared/random.js";
const low = stall(860, 960, 680, 170, 11, { top: "#c98d5b", size: 0.9, deep: 84 });
const rows = [[40, 250, 560], [40, 440, 560], [40, 630, 560], [1800, 250, 560], [1800, 440, 560], [1800, 630, 560]];
export default {
  name: "Rainy Day at Home", stars: 4, count: 178, unit: 121,
  zones: [
    ...rows.map(([x, y, w]) => row(x, y, w, 8, 0.98)), { kind: "h", x: [660, 1740], y: [110, 160], share: 5, size: [0.95, 0.95], air: true }, { kind: "g", x: [30, 2370], y: [870, 960], share: 26, size: [0.92, 0.95] }, low.zone, { kind: "g", x: [30, 2370], y: [1150, 1330], share: 40, size: [1, 1.05] }, { kind: "g", x: [30, 2370], y: [1370, 1570], share: 48, size: [1.05, 1.12] }
  ],
  props: () => [low.prop],
  back: () => ["#cfe0ea! r 0 0 2400 860 0", scatter(51, 130, [0, 2400], [10, 760], (x, y) => dot("#bcd2e0!", x, y, 9)), rect("#fff6ea", 0, 740, 2400, 24), rect("#f3e6d3", 0, 764, 2400, 76),
    windowPane(800, 230, 800, 400, "#8fa9c9"), "#7d9f98! p 800 630 L 800 560 Q 980 480 1140 560 Q 1340 470 1600 570 L 1600 630 Z", ...((r) => Array.from({ length: 70 }, () => { const x = 806 + r() * 780, y = 236 + r() * 350; return line("#dcebf7!", 4, Math.round(x), Math.round(y), "L", Math.round(x - 8), Math.round(y + 30)); }))(seeded("rain")), rect("#fffaf0", 1194, 230, 12, 400), rect("#fffaf0", 800, 424, 800, 12),
    `#f79bbd p 730 190 L 960 190 Q 940 430 780 660 L 720 660 Z`, `#f79bbd p 1670 190 L 1440 190 Q 1460 430 1620 660 L 1680 660 Z`, rect("#94633f", 700, 176, 1000, 20, 10), rect("#fff6ea", 760, 648, 880, 26, 6),
    rect("#a56a44", 24, 60, 592, 780, 10), rect("#7f4f36!", 44, 80, 552, 740), rect("#a56a44", 1784, 60, 592, 780, 10), rect("#7f4f36!", 1804, 80, 552, 740), ...rows.map(([x, y, w]) => rect("#b97a4d", x, y, w, 22, 2)),
    planks("#dcae7e", 840, 1600, 95, 5), dot("#7fb2dc", 1200, 1270, 860, 240), dot("#fff6ea!", 1200, 1270, 790, 208), dot("#a9cdea!", 1200, 1270, 730, 182), garland(640, 60, 1760, 60, 18, { sag: 30, lamps: true, colors: ["#ffe28a", "#fff1b8"] })],
  designs: () => [
    people("g", 1.8, {
      "boy with a game controller": { hair: "spiky", color: 6, legs: "sit", arms: "hold", hand: "game controller", size: 0.4, mouth: "laugh" }, "girl with a book": { hair: "long", color: 5, tone: 3, glasses: true, legs: "sit", arms: "hold", hand: "cookbook", size: 0.45 }, "woman with a plant": { hair: "bun", color: 8, wear: "apron", arms: "hold", hand: "house plant", size: 0.5 }, "man with laundry": { color: 5, tone: 2, beard: true, arms: "hold", hand: "laundry basket", size: 0.5 },
      "grandma knitting": { hair: "bun", color: 9, glasses: true, wear: "dress", legs: "sit", arms: "hold", hand: "yarn ball" }, "girl with a teddy": { hair: "tails", color: 7, wear: "overall", arms: "hold", hand: "teddy bear", size: 0.45, eyes: "shut" }, "boy with an umbrella": { hat: "cap", tone: 4, color: 5, wear: "coat", arms: "high", hand: "umbrella", size: 0.6 }, "dancing dad": { color: 6, glasses: true, arms: "cheer", mouth: "laugh", legs: "walk" },
      "girl with headphones": { hat: "ears", hair: "bob", color: 5, tone: 2, eyes: "shut", arms: "down" }, "little king": { hat: "crown", hair: "curly", color: 7, arms: "side", hand: "wooden spoon", size: 0.5 }, "woman with tea": { hair: "curly", tone: 4, color: 5, wear: "dress", arms: "side", hand: "tea cup" }
    }),
    use("h", 1, "wall clock, picture frame, birdcage, garlic, lantern, wreath"),
    use("t", 1, "book stack 1.1, picture frame, house plant, fish bowl, world globe 1.1, snow globe 0.9, radio, camera 0.9, teapot, tea cup 0.9, toy telephone, lucky cat, robot, cactus pot, melting candle 0.85, jam jar 0.85, toy train, flower vase, cupcake 0.85, clock, vinyl record 0.9, puzzle piece 0.8, telescope 1.1"),
    use("g", 1.05, "floor lamp 1.8, armchair 1.7, cushion, slippers 0.8, rain boots, umbrella stand 1.2, laundry basket 1.1, toy piano 1.3, yarn ball 0.8, game controller 0.85, umbrella, book stack, toy car 0.85, rubber duck 0.75, abacus, dice pair 0.75, guitar 1.3, boombox, knitting, stacking rings 0.8, plastic dinosaur, toy bus 0.85, house plant 1.2, robot dog"), animals("g", 1, "sleeping cat, puppy, white cat, spotted dog, mouse, tortoise")
  ].flat().join("\n")
};
