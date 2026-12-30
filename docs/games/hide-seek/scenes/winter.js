/** Winter Market: snow, warm windows and hot cocoa. */
import { people, animals, use, stall, pine, house, scatter, dot, line, rect, garland, dark } from "./build.js";
import { seeded } from "../../../js/shared/random.js";
const snowOn = (x, y, w) => `#ffffff p ${x} ${y + 14} Q ${x} ${y - 22} ${x + 30} ${y - 20} L ${x + w - 30} ${y - 20} Q ${x + w} ${y - 22} ${x + w} ${y + 14} Q ${x + w * 0.86} ${y + 44} ${x + w * 0.74} ${y + 12} Q ${x + w * 0.6} ${y + 40} ${x + w * 0.46} ${y + 12} Q ${x + w * 0.3} ${y + 48} ${x + w * 0.18} ${y + 12} Q ${x + w * 0.08} ${y + 34} ${x} ${y + 14} Z`;
const hut = (x, y, w, c) => [rect("#94633f", x + 10, y - 250, 22, 260), rect("#94633f", x + w - 32, y - 250, 22, 260), `${c} p ${x - 40} ${y - 230} L ${x + 30} ${y - 340} L ${x + w - 30} ${y - 340} L ${x + w + 40} ${y - 230} Z`, snowOn(x - 20, y - 326, w + 40)];
const one = stall(80, 830, 660, 210, 12, { top: "#c98d5b", size: 0.9, more: [rect("#ec5a52", 110, 930, 600, 92, 6), garland(110, 926, 710, 926, 9, { sag: 14, lamps: true, colors: ["#ffe28a", "#ff9fa2", "#a9e0b0"] })] });
const two = stall(1640, 830, 680, 210, 12, { top: "#c98d5b", size: 0.9, more: [rect("#5dab7a", 1670, 930, 620, 92, 6), garland(1670, 926, 2290, 926, 9, { sag: 14, lamps: true, colors: ["#ffe28a", "#ff9fa2", "#8fc9f5"] })] });
export default {
  name: "Winter Market", stars: 4, count: 172, unit: 122,
  zones: [
    { kind: "s", x: [40, 2360], y: [80, 250], share: 7, size: [0.9, 0.9], air: true }, one.zone, two.zone, { kind: "g", x: [780, 1600], y: [720, 860], share: 20, size: [0.88, 0.92] }, { kind: "g", x: [30, 2370], y: [1070, 1190], share: 38, size: [0.94, 0.98] }, { kind: "g", x: [30, 2370], y: [1210, 1380], share: 42, size: [1, 1.05] }, { kind: "g", x: [30, 2370], y: [1410, 1570], share: 44, size: [1.06, 1.12] }
  ],
  props: () => [one.prop, two.prop],
  light(ctx, w, h) { const r = seeded("snow"); ctx.fillStyle = "rgb(255 255 255 / .85)"; for (let i = 0; i < 240; i++) { ctx.beginPath(); ctx.arc(r() * w, r() * h, 2.5 + r() * 5, 0, 7); ctx.fill(); } },
  back: () => ["#a9b8ea! r 0 0 2400 360 0", "#c6cdf3! r 0 220 2400 400 0", "#dfe2fa! r 0 400 2400 300 0", "#e9edfc! p 0 520 Q 300 380 640 480 Q 1000 360 1400 470 Q 1900 350 2400 480 L 2400 760 L 0 760 Z", ...[60, 760, 900, 1500, 1640, 2350].map((x, i) => pine(x, 680, 0.95 + (i % 2) * 0.2, "#5b9c86", "#ffffff")),
    ...[[190, 300, 270, "#f7c9a0", "#c96f62"], [1010, 330, 290, "#f9b8a8", "#8f7fc0"], [1840, 320, 280, "#f5d79a", "#6f9fc8"]].flatMap(([x, w, h, a, b]) => [house(x, 680, w, h, a, b).map((s) => s.replace("#bfe6f6", "#ffe28a")), snowOn(x + w * 0.1, 680 - h - w * 0.34, w * 0.8), snowOn(x - w * 0.08, 680 - h + 4, w * 1.16)]),
    "#f4f6ff! r 0 670 2400 960 0", "#e4eafc! p 0 900 Q 700 820 1300 910 Q 1900 990 2400 880 L 2400 1040 Q 1700 1120 1000 1030 Q 400 970 0 1050 Z", hut(80, 830, 660, "#ec5a52"), hut(1640, 830, 680, "#5dab7a"), dot("#bfe0f7", 1190, 1290, 560, 130), dot("#dcf0fc!", 1190, 1282, 500, 104), line("#ffffff!", 6, 900, 1290, "Q", 1150, 1220, 1420, 1300), line("#ffffff!", 6, 980, 1330, "Q", 1220, 1360, 1500, 1260),
    garland(0, 120, 1000, 100, 18, { sag: 60, lamps: true, colors: ["#ffe28a", "#ff9fa2", "#a9e0b0", "#8fc9f5"] }), garland(1000, 100, 2400, 120, 24, { sag: 60, lamps: true, colors: ["#ffe28a", "#ff9fa2", "#a9e0b0", "#8fc9f5"] }), scatter(41, 70, [0, 2400], [760, 1590], (x, y, r) => dot("#d5def8!", x, y, 14 + r() * 26, 6 + r() * 6))],
  designs: () => [
    people("g", 1.82, {
      "girl with cocoa": { hat: "beanie", hair: "long", color: 6, wear: "coat", scarf: true, arms: "hold", hand: "hot cocoa" }, "boy with a snowball": { hat: "beanie", tone: 4, color: 5, wear: "coat", arms: "high", hand: "snowball", mouth: "laugh" }, "woman with a gift": { hat: "ears", hair: "long", tone: 2, color: 5, wear: "coat", arms: "hold", hand: "gift box" }, "grandpa with a wreath": { hat: "beanie", beard: true, color: 9, glasses: true, wear: "coat", arms: "side", hand: "wreath", size: 0.55 },
      "skating girl": { hat: "ears", hair: "pony", color: 7, wear: "dress", legs: "walk", arms: "cheer" }, "boy with a sled": { hat: "beanie", color: 8, wear: "coat", scarf: true, arms: "side", hand: "sled", size: 0.6, legs: "walk" }, "girl with a candy cane": { hat: "band", hair: "bob", tone: 3, color: 5, wear: "coat", arms: "side", hand: "candy cane" }, "man with a fir tree": { hat: "beanie", beard: true, color: 6, wear: "coat", arms: "hold", hand: "little fir tree", size: 0.7 },
      "singing woman": { hair: "bun", color: 8, wear: "coat", scarf: true, mouth: "laugh", arms: "hold", hand: "cookbook", size: 0.4 }, "freezing boy": { hat: "beanie", glasses: true, wear: "coat", scarf: true, mouth: "oh", color: 5, tone: 2 }, "gingerbread girl": { hair: "tails", color: 8, wear: "coat", arms: "side", hand: "gingerbread man" }, "girl with a lantern": { hat: "beanie", hair: "curly", tone: 4, color: 5, wear: "coat", arms: "side", hand: "lantern" }
    }),
    use("s", 1, "magic star, balloon, toy plane 1.1, kite"), animals("s", 1.6, "robin bird, bluebird"),
    use("t", 1, "hot cocoa, gingerbread man, candy cane, candy apple 0.9, snow globe, tea cup, pretzel 0.9, cookie 0.85, bell 0.85, cupcake, mittens, christmas stocking, honey jar, soup bowl, melting candle, teapot, donut 0.85, picnic cake"),
    use("g", 1.05, "snowman 1.5, sled 1.2, ice skate 0.9, mittens 0.85, little fir tree 1.6, reindeer 1.4, wreath, christmas stocking 0.9, gift box, pine cone 0.8, garden gnome 1.1, lantern, candy cane 0.9, snow globe 0.9, log seat, rocking horse 1.1, toy train, bell 0.8, melting candle 0.85, teddy bear, broom 1.2, soft bunny"), animals("g", 1, "penguin, white bear, bunny, fox, owl, squirrel, hedgehog, grey cat")
  ].flat().join("\n")
};
