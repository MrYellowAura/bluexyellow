/** Camping under the Stars: tents, a lake, and one warm fire. */
import { people, animals, use, pine, hill, scatter, dot, line, tuft, stones, garland, stall } from "./build.js";
const bench = stall(1560, 900, 560, 200, 8, { top: "#b98055", size: 0.8, deep: 80 });
export default {
  name: "Camping under the Stars", stars: 2, count: 98, unit: 146,
  zones: [
    { kind: "s", x: [60, 2340], y: [90, 380], share: 10, size: [0.72, 0.78], air: true }, { kind: "w", x: [640, 1560], y: [640, 730], share: 5, size: [0.85, 0.9], air: true },
    { kind: "g", x: [30, 2370], y: [850, 980], share: 18, size: [0.86, 0.92] }, bench.zone, { kind: "g", x: [30, 2370], y: [1030, 1270], share: 24, size: [0.94, 1] }, { kind: "g", x: [30, 2370], y: [1300, 1560], share: 28, size: [1.02, 1.1] }
  ],
  props: () => [bench.prop],
  light(ctx, w, h) {
    ctx.save(); ctx.globalCompositeOperation = "multiply";
    const g = ctx.createRadialGradient(w * 0.46, h * 0.76, 100, w * 0.46, h * 0.76, w * 0.62); g.addColorStop(0, "#fff6e2"); g.addColorStop(0.45, "#f3d9d8"); g.addColorStop(1, "#a9aee0"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "screen"; const s = ctx.createRadialGradient(w * 0.46, h * 0.76, 0, w * 0.46, h * 0.76, 520); s.addColorStop(0, "rgb(255 170 70 / .34)"); s.addColorStop(1, "rgb(255 150 60 / 0)"); ctx.fillStyle = s; ctx.fillRect(0, 0, w, h); ctx.restore();
  },
  back: () => ["#3b4a8f! r 0 0 2400 420 0", "#5562ab! r 0 300 2400 420 0", "#7d7cc4! r 0 480 2400 240 0", scatter(11, 120, [0, 2400], [10, 520], (x, y, r) => dot(r() < 0.3 ? "#ffe9a6!" : "#ffffff!", x, y, 2 + r() * 4)), dot("#6a78c4!", 1980, 170, 128), dot("#fff2c4", 1980, 170, 92), dot("#f3dfa4!", 1950, 150, 16), dot("#f3dfa4!", 2010, 196, 22), dot("#f3dfa4!", 1996, 128, 10),
    "#9a94d6! p 0 620 L 260 380 L 460 560 L 760 330 L 1080 600 L 1380 400 L 1720 610 L 2050 370 L 2400 600 L 2400 800 L 0 800 Z", "#ffffff! p 700 376 L 760 330 L 822 382 L 788 402 L 760 384 L 730 404 Z", "#ffffff! p 1994 411 L 2050 370 L 2110 410 L 2070 430 L 2040 414 Z",
    ...[80, 230, 380, 520, 1660, 1800, 1960, 2120, 2290].map((x, i) => pine(x, 800 + (i % 3) * 14, 0.95 + (i % 3) * 0.16, ["#3f7f79", "#4a8f82", "#387270"][i % 3])), hill("#6aa884!", 790, 18, 2), dot("#7fb7e6", 1090, 700, 500, 92), dot("#a6d1f2!", 1090, 690, 440, 66), scatter(12, 16, [720, 1400], [660, 730], (x, y) => line("#d5ecfb!", 4, Math.round(x), Math.round(y), "L", Math.round(x + 60), Math.round(y))),
    "#7dbb8b! p 0 1010 Q 700 910 1300 1010 Q 1900 1090 2400 980 L 2400 1620 L 0 1620 Z", dot("#a4cf98!", 1100, 1240, 760, 210), stones(12, [800, 1400], [1290, 1330], 14, ["#a7a3b8", "#8f8ca6"]), scatter(13, 110, [0, 2400], [860, 1590], (x, y) => tuft(x, y, 1.1, "#5a9c78!")), garland(420, 520, 1700, 500, 20, { sag: 60, lamps: true, colors: ["#ffe28a", "#ffc9a0", "#fff1b8"] })],
  designs: () => [
    people("g", 1.85, {
      "boy with a marshmallow": { hair: "short", color: 6, arms: "side", hand: "marshmallow stick", size: 0.55, legs: "sit" }, "girl with a torch": { hair: "pony", color: 8, wear: "coat", arms: "side", hand: "torch" }, "man with a guitar": { hat: "beanie", beard: true, color: 5, arms: "side", hand: "guitar", size: 0.62, legs: "sit" },
      "woman with cocoa": { hair: "long", tone: 3, color: 5, wear: "coat", scarf: true, arms: "hold", hand: "hot cocoa" }, "hiker with a map": { hat: "cap", tone: 2, color: 6, arms: "hold", hand: "map scroll", size: 0.5 }, "girl with binoculars": { hair: "tails", color: 7, wear: "overall", arms: "high", hand: "binoculars" },
      "sleepy boy": { hat: "beanie", eyes: "shut", wear: "coat", tone: 4, color: 5 }, "singing girl": { hair: "curly", tone: 4, color: 5, wear: "dress", arms: "cheer", mouth: "laugh" }, "grandpa with a fish": { hair: "bald", hat: "straw", beard: true, color: 9, arms: "side", hand: "fish", wear: "overall" }, "girl with a lantern": { hair: "bob", color: 5, tone: 2, wear: "coat", arms: "side", hand: "fairy lantern", size: 0.5 }, "star gazer": { hair: "spiky", color: 7, glasses: true, arms: "high", hand: "telescope", size: 0.55 }
    }),
    use("s", 1, "magic star, crescent moon, bat, shooting star".replace(", shooting star", "")), animals("s", 1.35, "honey bee, butterfly"), use("s", 1, "firefly 0.9, flying saucer 1.2, rocket"), use("w", 1.1, "canoe 1.5, rubber duck, fish, sailing boat"), animals("w", 1, "duckling, frog"),
    use("t", 1, "camp stove 1.1, thermos, hot dog, corn cob, mug, sandwich, compass 0.8, binoculars, apple 0.8"),
    use("g", 1, "tent 2.2, campfire 1.5, backpack 1.1, sleeping bag 1.1, log seat 1.1, old boot 0.85, toadstools, acorn 0.75, lantern, canoe 1.4, torch 0.8, marshmallow stick, cooler box, fern, pine cone 0.75, map scroll, mushroom 0.8, boots, ladybird 0.75, paddle, umbrella"), animals("g", 0.95, "raccoon, owl, fox, hedgehog, honey bear, brown bunny")
  ].flat().join("\n")
};
