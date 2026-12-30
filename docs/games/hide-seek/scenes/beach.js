/** Beach Day: warm sand, a calm sea, and everybody forgot something. */
import { people, animals, use, stall, cloud, scatter, dot, line, bush } from "./build.js";
const bar = stall(1660, 850, 620, 240, 8, { top: "#e2a767", size: 0.74, more: [line("#ffffff!", 8, 1690, 1010, "L", 2250, 1010)] });
const palm = (x, y, s, side) => [`#b98455 p ${x - 30 * s} ${y} Q ${x + side * 30 * s} ${y - 260 * s} ${x + side * 90 * s} ${y - 520 * s} L ${x + side * 128 * s} ${y - 510 * s} Q ${x + side * 80 * s} ${y - 250 * s} ${x + 34 * s} ${y} Z`,
  ...[[-230, 40], [-170, -110], [-20, -170], [150, -120], [220, 30]].map(([a, b]) => { const u = x + side * 108 * s, v = y - 520 * s; return `#63b96a p ${u} ${v} Q ${u + a * 0.5 * s} ${v + (b - 110) * s} ${u + a * s} ${v + b * s} Q ${u + a * 0.5 * s} ${v + (b - 20) * s} ${u} ${v} Z`; }), dot("n", x + side * 92 * s, y - 498 * s, 20 * s), dot("n", x + side * 126 * s, y - 490 * s, 20 * s)];
export default {
  name: "Beach Day", stars: 1, count: 66, unit: 168,
  zones: [
    { kind: "s", x: [60, 2340], y: [100, 270], share: 6, size: [0.62, 0.62], air: true }, { kind: "w", x: [40, 2360], y: [430, 680], share: 11, size: [0.66, 0.9], air: true },
    bar.zone, { kind: "g", x: [30, 2370], y: [900, 1130], share: 14, size: [0.86, 0.94] }, { kind: "g", x: [30, 2370], y: [1180, 1560], share: 27, size: [0.95, 1.08] }
  ],
  props: () => [bar.prop],
  back: () => ["#c4ecfa! r 0 0 2400 420 0", dot("#ffe9a6!", 380, 160, 120), dot("#fff6d3!", 380, 160, 78), cloud(900, 120, 1.2), cloud(1700, 170, 1.4), cloud(2200, 80, 0.8), "#7bb8d6! p 1500 360 Q 1640 250 1800 330 Q 1900 270 2060 360 Z",
    "#66c3e4! r 0 350 2400 480 0", "#7fd3ea! r 0 470 2400 380 0", "#9be2ef! r 0 610 2400 240 0", scatter(3, 46, [0, 2300], [380, 740], (x, y) => line("#d8f5fb!", 5, Math.round(x), Math.round(y), "Q", Math.round(x + 22), Math.round(y - 14), Math.round(x + 44), Math.round(y), "Q", Math.round(x + 66), Math.round(y - 14), Math.round(x + 88), Math.round(y))),
    "#ffffff! p 0 760 Q 300 700 620 770 Q 980 830 1340 760 Q 1700 700 2020 770 Q 2220 800 2400 750 L 2400 900 L 0 900 Z", "#fbe3b4! p 0 790 Q 300 730 620 800 Q 980 860 1340 790 Q 1700 730 2020 800 Q 2220 830 2400 780 L 2400 1620 L 0 1620 Z", "#f7d8a0! p 0 1140 Q 600 1060 1200 1150 Q 1800 1230 2400 1120 L 2400 1620 L 0 1620 Z",
    scatter(5, 260, [0, 2400], [860, 1590], (x, y, r) => dot("#e9c387!", x, y, 3 + r() * 4, 3)), palm(120, 980, 1.05, 1), palm(2330, 900, 0.95, -1), bush(60, 1010, 0.7), 
    "#ff9fb2 p 180 1240 L 560 1210 L 650 1420 L 230 1460 Z", line("#ffffff!", 14, 260, 1240, "L", 330, 1448), line("#ffffff!", 14, 390, 1228, "L", 480, 1434), "#8bd0c4 p 1500 1360 L 1900 1330 L 1980 1540 L 1540 1570 Z", line("#ffffff!", 14, 1600, 1358, "L", 1650, 1560), line("#ffffff!", 14, 1740, 1346, "L", 1810, 1552)],
  designs: () => [
    people("g", 1.9, {
      "girl with a coconut": { hair: "long", tone: 3, color: 5, wear: "dress", hat: "flower", arms: "side", hand: "coconut drink" }, "surfer boy": { hair: "spiky", color: 7, tone: 2, arms: "side", hand: "surfboard", size: 0.85 }, "man with an ice cream": { hat: "straw", beard: true, arms: "side", hand: "ice cream" },
      "girl with a bucket": { hair: "tails", color: 6, wear: "overall", arms: "side", hand: "bucket and spade", size: 0.5 }, "boy with a starfish": { hair: "curly", tone: 4, color: 5, arms: "high", hand: "starfish", mouth: "laugh" }, "woman with a parasol": { hair: "bun", color: 8, wear: "dress", arms: "high", hand: "parasol", size: 0.8 },
      "photographer": { hat: "cap", tone: 2, color: 6, glasses: true, arms: "hold", hand: "camera", size: 0.42 }, "sleeping man": { hair: "bald", color: 9, eyes: "shut", legs: "sit", glasses: true }, "dancing girl": { hair: "pony", color: 7, wear: "dress", arms: "cheer", mouth: "laugh" }, "boy with a ball": { color: 5, tone: 3, arms: "high", hand: "beach ball", size: 0.5, legs: "walk" }, "grandma with a sun hat": { hair: "bun", hat: "straw", color: 9, wear: "dress", glasses: true, arms: "hold", hand: "shell", size: 0.4 }
    }),
    people("w", 1.45, { "girl in a swim ring": { hair: "bob", color: 8, arms: "cheer", hand: "", mouth: "laugh", hat: "band" }, "diver": { color: 5, tone: 3, arms: "side", hand: "paddle", size: 0.7 } }),
    use("w", 1.1, "dolphin 1.3, little whale 1.4, sailing boat 1.3, toy boat, turtle, jellyfish, rubber duck, swim ring, submarine, canoe 1.3"), use("s", 1.1, "seagull, kite 1.2, toy plane 1.2, balloon, seagull"),
    use("t", 1, "coconut drink, ice cream, lemonade, watermelon slice, juice box, popcorn, banana, strawberry milk"),
    use("g", 0.95, "sand castle 1.5, parasol 1.6, deck chair 1.4, flip-flops 0.75, sun cream 0.75, beach bag, towel roll 0.8, sun hat 0.8, crab 0.9, starfish 0.75, shell 0.75, beach ball, surfboard 1.5, cooler box, anchor, message in a bottle, sunglasses 0.75, bucket and spade, treasure chest 1.1, life ring"), animals("g", 0.9, "spotted dog, tortoise")
  ].flat().join("\n")
};
