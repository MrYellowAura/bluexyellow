/** Garden Picnic: a sunny lawn with a long table. */
import { people, animals, use, stall, hill, cloud, tree, bush, fence, scatter, tuft, bloom, dot, line, stones, garland } from "./build.js";
const long = stall(760, 690, 900, 250, 13, { cloth: "#ffffff", size: 0.72 });
export default {
  name: "Garden Picnic", stars: 1, count: 62, unit: 172,
  zones: [
    { kind: "s", x: [60, 2340], y: [120, 330], share: 6, size: [0.62, 0.62], air: true },
    long.zone,
    { kind: "g", x: [30, 2370], y: [640, 820], share: 13, size: [0.82, 0.9] },
    { kind: "g", x: [30, 2370], y: [900, 1240], share: 15, size: [0.92, 1] },
    { kind: "g", x: [30, 2370], y: [1260, 1560], share: 16, size: [1, 1.08] }
  ],
  props: () => [long.prop],
  back: () => ["#bfe8f7! r 0 0 2400 700 0", dot("#ffe59a!", 2050, 150, 130), dot("#fff3c9!", 2050, 150, 84), cloud(420, 130, 1.3), cloud(1240, 100, 1), cloud(1680, 200, 0.8), hill("#a6dc9a!", 430, 40, 3), hill("#93d27f!", 500, 26, 8),
    fence(0, 2400, 560, 120), bush(560, 575, 0.9, "#6dbb5e", "#f79bbd"), bush(1180, 580, 0.8, "#78c469", "#ffffff"), bush(1850, 578, 1, "#6dbb5e", "#ffd152"), hill("#8fd06f!", 570, 8, 5),
    tree(190, 720, 1.22, { fruit: "#ec5a52" }), tree(2230, 700, 1.15, { leaf: "#86cc6d" }), garland(330, 260, 2070, 250, 22, { sag: 80 }),
    "#a8df83! p 0 1000 Q 700 900 1300 1010 Q 1900 1100 2400 980 L 2400 1240 Q 1700 1330 1100 1230 Q 500 1160 0 1260 Z",
    "#b79be8 p 90 1290 L 760 1230 L 900 1500 L 170 1580 Z", "#cdb8f2! p 140 1310 L 740 1256 L 852 1482 L 206 1550 Z", line("#ffffff!", 10, 300, 1296, "L", 380, 1534), line("#ffffff!", 10, 560, 1272, "L", 660, 1506), line("#ffffff!", 10, 176, 1400, "L", 800, 1340),
    stones(4, [1500, 2380], [1180, 1240], 16), stones(6, [1420, 2000], [1500, 1590], 12), scatter(1, 90, [0, 2400], [610, 1590], (x, y) => tuft(x, y, 1.2, "#6fb757!")), scatter(2, 34, [0, 2400], [640, 1590], (x, y, r) => bloom(x, y, 0.9, ["#ffffff!", "#f9b4cd!", "#ffe59a!"][Math.floor(r() * 3)], "#f7a83c!"))],
  designs: () => [
    people("g", 1.95, {
      "girl with a cupcake": { hair: "long", color: 6, wear: "dress", arms: "side", hand: "cupcake" }, "boy with a burger": { hair: "spiky", color: 8, arms: "side", hand: "burger", mouth: "laugh" },
      "grandma with a pie": { hair: "bun", color: 9, wear: "dress", glasses: true, arms: "hold", hand: "pie", size: 0.55 }, "man with a guitar": { color: 5, tone: 3, beard: true, arms: "side", hand: "guitar", size: 0.62 },
      "woman with lemonade": { hair: "bob", color: 7, wear: "dress", arms: "high", hand: "lemonade", hat: "flower" }, "girl with a balloon": { hair: "tails", color: 8, wear: "overall", arms: "high", hand: "balloon", size: 0.5 },
      "boy with a kite": { hat: "cap", tone: 4, color: 5, arms: "high", hand: "kite", size: 0.5, legs: "walk" }, "grandpa with corn": { hair: "bald", color: 9, beard: true, glasses: true, arms: "side", hand: "corn cob" },
      "cheering girl": { hair: "curly", tone: 4, color: 5, wear: "dress", arms: "cheer", mouth: "laugh" }, "dreaming boy": { hair: "curly", color: 7, eyes: "shut", legs: "sit", wear: "overall" }, "man with watermelon": { hat: "straw", tone: 2, color: 6, arms: "side", hand: "watermelon slice", size: 0.5 },
      "girl with flowers": { hair: "pony", tone: 2, color: 5, wear: "dress", arms: "hold", hand: "tulip pot", size: 0.5 }
    }),
    animals("g", 0.92, "puppy, bunny, tabby cat, squirrel, hedgehog, duckling"), animals("s", 1.35, "butterfly, bluebird, honey bee"), use("s", 1.1, "balloon, kite 1.2, frisbee"),
    use("t", 1, "sandwich, lemonade, cheese, strawberry, hot dog, grapes, pie, burger, cookie, juice box, picnic cake 1.3, watermelon slice"),
    use("g", 0.95, "picnic basket 1.1, cooler box 1.1, garden gnome 1.1, sunflower 1.3, watering can, wheelbarrow 1.2, bird house 1.3, garden chair 1.2, beach ball 0.8, guitar 1.1, straw hat 0.8, thermos 0.8, tulip pot")
  ].flat().join("\n")
};
