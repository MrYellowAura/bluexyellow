/** Farm Morning: a red barn, a market cart, and animals who do what they want. */
import { people, animals, use, stall, hill, cloud, tree, bush, fence, scatter, tuft, dot, line, rect, bloom } from "./build.js";
const cart = stall(900, 830, 700, 210, 11, { top: "#cf9460", size: 0.86, more: [rect("#fff3d6", 960, 930, 580, 60, 8)] });
export default {
  name: "Farm Morning", stars: 3, count: 132, unit: 134,
  zones: [
    { kind: "s", x: [40, 1500], y: [90, 240], share: 6, size: [0.82, 0.82], air: true }, { kind: "g", x: [30, 2370], y: [600, 760], share: 28, size: [0.84, 0.9] }, cart.zone,
    { kind: "w", x: [70, 720], y: [905, 985], share: 5, size: [0.86, 0.9], air: true }, { kind: "g", x: [30, 2370], y: [1060, 1260], share: 34, size: [0.94, 1] }, { kind: "g", x: [30, 2370], y: [1290, 1565], share: 40, size: [1.02, 1.12] }
  ],
  props: () => [cart.prop],
  back: () => ["#cdeefa! r 0 0 2400 520 0", dot("#ffe9a6!", 300, 170, 104), cloud(760, 110, 1.1), cloud(1330, 170, 0.9), hill("#b9e0a0!", 380, 36, 11), hill("#a6d88b!", 440, 20, 12), ...Array.from({ length: 9 }, (_, i) => line("#8cc871!", 9, 60 + i * 130, 540, "Q", 260 + i * 100, 450, 420 + i * 86, 410)),
    rect("#d9635a", 1650, 180, 560, 400, 6), "#b74d4f p 1610 200 L 1720 40 L 2140 40 L 2250 200 Z", rect("#fff6ea", 1840, 330, 180, 250, 4), rect("#d9635a", 1854, 344, 152, 236, 2), line("#fff6ea!", 12, 1858, 348, "L", 2002, 576), line("#fff6ea!", 12, 2002, 348, "L", 1858, 576), rect("#fff6ea", 1884, 90, 92, 80, 40), rect("#7a4a45!", 1896, 104, 68, 60, 30), rect("#fff6ea", 1700, 380, 90, 90, 6), rect("#bfe6f6", 1712, 392, 66, 66, 2), rect("#fff6ea", 2070, 380, 90, 90, 6), rect("#bfe6f6", 2082, 392, 66, 66, 2),
    rect("#cfc6bd", 2262, 210, 120, 370, 10), dot("#b9b0ae", 2322, 212, 62, 50), fence(0, 1640, 580, 96, "#e9cfa8"), hill("#a4d97e!", 575, 8, 14), tree(120, 660, 0.95, { fruit: "#ec5a52" }), bush(1560, 610, 0.8, "#7cc566", "#ffd152"),
    dot("#7cc3e8", 390, 950, 400, 84), dot("#a5daf3!", 390, 942, 350, 62), "#c99b6b! p 1500 1600 Q 1700 1200 1560 1000 Q 1500 800 1880 590 L 1990 590 Q 1700 820 1800 1000 Q 1980 1240 1960 1600 Z", ...[0, 1, 2].map((i) => `#b5835a! p 40 ${1300 + i * 90} Q 340 ${1262 + i * 90} 660 ${1300 + i * 90} L 660 ${1340 + i * 90} Q 340 ${1302 + i * 90} 40 ${1340 + i * 90} Z`),
    scatter(21, 120, [0, 2400], [620, 1590], (x, y) => tuft(x, y, 1, "#79bb5c!")), scatter(22, 26, [0, 2400], [650, 1590], (x, y) => bloom(x, y, 0.7, "#ffffff!", "#f7c83c!"))],
  designs: () => [
    people("g", 1.85, {
      "farmer with a pitchfork": { hat: "straw", beard: true, wear: "overall", arms: "side", hand: "pitchfork", size: 0.95 }, "girl with an egg basket": { hair: "tails", color: 8, wear: "dress", arms: "side", hand: "egg basket" }, "boy with a carrot": { hair: "spiky", color: 7, wear: "overall", arms: "high", hand: "carrot", mouth: "laugh" }, "woman with a pumpkin": { hair: "bun", color: 5, tone: 3, wear: "apron", arms: "hold", hand: "pumpkin", size: 0.5 },
      "farmer with milk": { hat: "straw", hair: "long", color: 7, wear: "overall", arms: "side", hand: "milk can" }, "boy with a chick": { hair: "curly", tone: 4, color: 5, wear: "overall", arms: "hold", hand: "chick", size: 0.4 }, "grandma with corn": { hair: "bun", color: 9, glasses: true, wear: "apron", arms: "hold", hand: "corn cob", size: 0.5 }, "man with a sack": { hat: "cap", tone: 2, color: 6, arms: "hold", hand: "sack of flour", size: 0.5 },
      "girl with sunflowers": { hair: "long", color: 6, wear: "dress", hat: "flower", arms: "side", hand: "sunflower", size: 0.6 }, "boy with an apple": { hat: "cap", color: 8, arms: "side", hand: "apple" }, "resting farmer": { hat: "straw", eyes: "shut", legs: "sit", wear: "overall", tone: 3, color: 5 }
    }),
    use("s", 1, "balloon, kite"), animals("s", 1.5, "bluebird, robin bird, butterfly, honey bee"), use("w", 1, "rubber duck, toy boat, fish"), animals("w", 1.1, "duckling, frog"),
    use("t", 1, "cabbage, tomato 0.85, pumpkin, eggplant, chili 0.85, corn cob, watermelon, cheese wheel, honey jar, milk jug, egg basket, bread loaf, pear 0.85, onion 0.85, jam jar"),
    use("g", 1.05, "cow 1.5, cow 1.5, pig 1.15, pig 1.15, sheep 1.2, sheep 1.2, goat 1.2, brown horse 1.7, hen 0.9, rooster 0.95, chick 0.75, tractor 1.9, hay bale 1.2, milk can, scarecrow 1.7, carrot crate, wheelbarrow 1.2, watering can 0.9, corn plant 1.2, sunflower 1.2, cabbage 0.8, pumpkin 0.85, broom 1.1, ladder 1.3, bird house 1.1, crate of apples, boots 0.8, hedgehog 0.8".replace(", hedgehog 0.8", "")), animals("g", 0.95, "puppy, tabby cat, hedgehog, mouse, brown bunny")
  ].flat().join("\n")
};
