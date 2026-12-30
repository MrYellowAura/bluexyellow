/** Cosy Bakery: shelves full of bread, a long counter, and a queue. */
import { people, animals, use, stall, row, rect, dot, line, shelf, windowPane, garland, scatter, dark } from "./build.js";
const counter = stall(520, 740, 1360, 250, 17, { top: "#d79a63", size: 0.86, more: [rect("#ffe9d2", 552, 860, 1296, 118, 10), ...[0, 1, 2, 3, 4, 5, 6].map((i) => dot("#f7a9b8", 650 + i * 184, 918, 34)), ...[0, 1, 2, 3, 4, 5, 6].map((i) => dot("#fff6ea!", 650 + i * 184, 918, 15))] });
const rows = [[40, 330, 760], [900, 290, 600], [1600, 330, 760], [40, 560, 420], [1940, 560, 420]];
export default {
  name: "Cosy Bakery", stars: 2, count: 96, unit: 146,
  zones: [
    ...rows.map(([x, y, w]) => row(x, y, w, w / 90, 0.86)), { kind: "g", x: [520, 1880], y: [860, 880], share: 6, size: [0.95, 0.95] }, counter.zone,
    { kind: "g", x: [30, 2370], y: [1060, 1290], share: 18, size: [0.95, 1.02] }, { kind: "g", x: [30, 2370], y: [1330, 1560], share: 22, size: [1.02, 1.1] }
  ],
  props: () => [counter.prop],
  back: () => ["#ffe3d3! r 0 0 2400 900 0", ...Array.from({ length: 21 }, (_, i) => rect("#ffd8c6!", i * 120, 0, 56, 900)), rect("#f3b79c!", 0, 800, 2400, 26), rect("#e6a184!", 0, 824, 2400, 90),
    windowPane(980, 380, 440, 260, "#c9ecf7"), "#a6dc9a! p 980 640 Q 1100 560 1200 620 Q 1320 550 1420 640 Z", rect("#f79bbd", 940, 330, 520, 40, 10), ...[0, 1, 2, 3, 4].map((i) => dot(i % 2 ? "#fffaf0" : "#f79bbd", 992 + i * 104, 372, 52, 34)),
    ...rows.map(([x, y, w]) => shelf(x, y, w)), garland(0, 40, 2400, 40, 26, { sag: 50, lamps: true, colors: ["#ffe28a", "#fff1b8"] }),
    ...Array.from({ length: 5 }, (_, r) => Array.from({ length: 17 }, (_, c) => rect((r + c) % 2 ? "#fff3e2!" : "#f2c9a8!", c * 144 - 20, 914 + r * 140, 144, 140))), "#f79bbd! p 0 0 L 0 0 L 0 0 Z", dot("#e8879f", 1200, 1360, 560, 150), dot("#fbd3dc!", 1200, 1360, 500, 122), scatter(8, 60, [900, 1500], [1280, 1440], (x, y) => dot("#f7b6c6!", x, y, 9, 5))],
  designs: () => [
    people("g", 1.85, {
      "baker with bread": { hat: "chef", wear: "apron", beard: true, arms: "hold", hand: "bread loaf", size: 0.5 }, "baker with a cake": { hat: "chef", wear: "apron", hair: "long", color: 8, tone: 2, arms: "side", hand: "birthday cake", size: 0.55 }, "baker with a rolling pin": { hat: "chef", wear: "apron", tone: 4, color: 5, arms: "high", hand: "rolling pin", size: 0.55 },
      "girl with a donut": { hair: "tails", color: 5, tone: 3, wear: "dress", arms: "side", hand: "donut" }, "boy with a pretzel": { hair: "spiky", color: 7, arms: "side", hand: "pretzel", mouth: "laugh" }, "woman with baguettes": { hair: "bob", color: 5, wear: "coat", hat: "beanie", arms: "hold", hand: "baguettes", size: 0.6 },
      "grandpa with coffee": { hair: "bald", color: 9, beard: true, glasses: true, wear: "coat", arms: "side", hand: "coffee to go" }, "girl with a croissant": { hair: "curly", color: 6, tone: 4, wear: "dress", arms: "high", hand: "croissant" }, "hungry boy": { hair: "short", color: 8, mouth: "oh", arms: "hold", wear: "overall" },
      "birthday girl": { hat: "party", hair: "long", color: 7, wear: "dress", arms: "cheer", mouth: "laugh" }, "waitress": { hat: "band", hair: "bun", color: 6, wear: "apron", arms: "side", hand: "cat coffee" }, "man with a gift": { color: 5, tone: 3, wear: "coat", scarf: true, arms: "hold", hand: "gift box" }
    }),
    use("t", 1, "croissant, baguettes 1.1, donut 0.9, macarons, birthday cake 1.3, cinnamon roll, cake stand 1.2, cash register 1.2, stand mixer 1.2, muffin tray, bread basket, honey jar, strawberry milk, bread loaf, pretzel 0.9, cookie 0.8, cupcake, pie, jam jar 0.9, tea cup, teapot, kettle, picnic cake 1.2, kitchen scale, milk bottle, cookbook, paw biscuit 0.8, hot cocoa"),
    use("g", 1, "sack of flour 1.1, menu board 1.4, broom 1.3, crate of apples, milk can 1.1, bread basket 1.1, egg basket, rolling pin 0.9, house plant 1.2, umbrella stand 1.1, garden chair 1.4, whisk 0.8, gift box, balloon bunch 1.2"), animals("g", 0.9, "white cat, mouse, puppy, hedgehog")
  ].flat().join("\n")
};
