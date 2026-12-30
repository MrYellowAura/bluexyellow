/** Cat Café: everything has ears here. */
import { people, animals, use, stall, row, rect, dot, line, shelf, windowPane, garland, scatter } from "./build.js";
const bar = stall(660, 770, 1080, 210, 17, { top: "#c98d5b", size: 0.96, more: [rect("#ffe2c9", 700, 870, 1000, 92, 8), ...[0, 1, 2, 3, 4, 5].map((i) => rect("#f3b79c", 730 + i * 166, 884, 110, 64, 8))] });
const left = stall(180, 1160, 440, 170, 7, { top: "#e2a767", size: 0.96, deep: 74 }), right = stall(1800, 1160, 440, 170, 7, { top: "#e2a767", size: 0.96, deep: 74 });
const rows = [[40, 270, 420], [540, 370, 300], [1560, 370, 300], [1940, 270, 420], [40, 540, 380], [1980, 540, 380], [940, 230, 520]];
/** The same cat with another coat, or with something on its head. */
const coat = (name, from, changes, extra = "") => { let [, tags, shapes, size] = [...animals("gtb", 1.08, from)[0].split("|")]; for (const [a, b] of Object.entries(changes)) shapes = shapes.split(";").map((s) => (s.startsWith(a + " ") ? b + s.slice(a.length) : s)).join(";"); return `${name}|${tags}|${shapes}${extra}|${size}|gc`; };
const HATS = { party: ";A p 0 -50 L 11 -33 Q 0 -29 -11 -33 Z;y c 0 -48 3.6", bow: ";A p 0 4 L -15 -4 L -15 12 Z;A p 0 4 L 15 -4 L 15 12 Z;y c 0 4 4", crown: ";y p -11 -33 L -13 -47 L -6 -40 L 0 -49 L 6 -40 L 13 -47 L 11 -33 Z", glasses: ";k l 1.8 -14 -16 C -14 -25 -2 -25 -2 -16 C -2 -8 -14 -8 -14 -16;k l 1.8 14 -16 C 14 -25 2 -25 2 -16 C 2 -8 14 -8 14 -16", scarf: ";A l 7 -17 3 Q 0 11 17 3;A l 6 9 6 L 12 20", flower: ";p c 16 -36 5;p c 23 -33 5;p c 18 -28 5;y c 19 -32 3.4" };
export default {
  name: "Cat Café", stars: 5, count: 216, unit: 115,
  zones: [
    ...rows.map(([x, y, w]) => ({ ...row(x, y, w, w / 62, 1), kind: "c" })), { kind: "g", x: [680, 1720], y: [860, 880], share: 9, size: [0.98, 0.98] }, bar.zone, { kind: "g", x: [30, 2370], y: [900, 1040], share: 30, size: [0.96, 1] }, left.zone, right.zone, { kind: "g", x: [30, 2370], y: [1080, 1300], share: 48, size: [1, 1.06] }, { kind: "g", x: [30, 2370], y: [1350, 1570], share: 56, size: [1.06, 1.14] }
  ],
  props: () => [bar.prop, left.prop, right.prop],
  back: () => ["#fbd9c3! r 0 0 2400 860 0", scatter(71, 60, [20, 2380], [20, 780], (x, y) => [dot("#f7cbb1!", x, y, 12, 10), dot("#f7cbb1!", x - 14, y - 12, 5), dot("#f7cbb1!", x, y - 17, 5), dot("#f7cbb1!", x + 14, y - 12, 5)]), rect("#d9926c!", 0, 800, 2400, 24), rect("#e7a883!", 0, 822, 2400, 70), windowPane(960, 330, 480, 300, "#bfe6f6"), "#a6dc9a! p 960 630 Q 1100 530 1220 600 Q 1340 540 1440 630 Z",
    ...rows.map(([x, y, w]) => shelf(x, y, w, "#c98d5b")), garland(0, 40, 2400, 40, 28, { sag: 46, colors: ["#ec7f72", "#ffd152", "#8fc9f5", "#a9d9a0", "#f79bbd"] }),
    rect("#dba983!", 0, 890, 2400, 720), ...Array.from({ length: 8 }, (_, r) => Array.from({ length: 14 }, (_, c) => rect(["#f6d3b0!", "#efc59f!", "#f9dcbd!"][(r * 5 + c * 3) % 3], c * 190 - (r % 2) * 95, 890 + r * 92, 186, 88, 0))), dot("#8fb9a8", 1200, 1270, 540, 150), dot("#fff6ea!", 1200, 1270, 480, 124), dot("#a9cfbf!", 1200, 1270, 440, 106)],
  designs: () => [
    people("g", 1.75, {
      "waitress with cat ears": { hat: "band", hair: "bob", color: 5, wear: "apron", arms: "side", hand: "cat coffee" }, "boy with a cat": { hair: "spiky", color: 8, arms: "hold", hand: "cat in a box", size: 0.45, mouth: "laugh" }, "girl with milk": { hair: "tails", color: 7, wear: "dress", arms: "side", hand: "milk bottle" }, "student with a book": { hair: "long", tone: 3, color: 5, glasses: true, arms: "hold", hand: "cookbook", size: 0.42 },
      "barista": { hat: "chef", beard: true, color: 6, wear: "apron", arms: "hold", hand: "teapot" }, "grandma with yarn": { hair: "bun", color: 9, glasses: true, wear: "dress", arms: "hold", hand: "yarn ball" }, "girl with a cat toy": { hair: "curly", tone: 4, color: 5, wear: "overall", legs: "sit", arms: "high", hand: "fish bone toy" }
    }),
    animals("gc", 1.08, "tabby cat, grey cat, white cat, black cat, sleeping cat"),
    coat("ginger cat with a bow", "tabby cat", {}, HATS.bow), coat("party cat", "grey cat", {}, HATS.party), coat("king cat", "white cat", {}, HATS.crown), coat("clever cat", "tabby cat", { j: "m" }, HATS.glasses), coat("cat with a scarf", "grey cat", { q: "s" }, HATS.scarf), coat("flower cat", "white cat", { w: "i" }, HATS.flower), coat("chocolate cat", "tabby cat", { j: "n", n: "k" }), coat("cream cat", "tabby cat", { j: "t", n: "j" }, HATS.scarf), coat("blue-grey cat with a crown", "grey cat", {}, HATS.crown), coat("black cat with a bow", "black cat", {}, HATS.bow), coat("sleeping grey cat", "sleeping cat", { j: "q", n: "s" }), coat("sleeping white cat", "sleeping cat", { j: "w", n: "i" }), coat("sleeping black cat", "sleeping cat", { j: "s", n: "k" }),
    use("gc", 1.05, "cat in a box 1.05, cat bed 1.05, yarn ball 0.9, cactus pot, book stack"), use("c", 1, "lucky cat, picture frame, house plant"),
    use("t", 1, "cat coffee, milk bottle, paw biscuit 0.92, donut 0.92, cupcake, cake stand 1.1, strawberry milk, teapot, tea cup, cash register 1.1, fish on plate, macarons, lucky cat, sugar bowl, cookie 0.92"),
    use("g", 1.05, "scratching post 1.4, cat tunnel 1.1, toy mouse 0.92, fish bone toy 0.92, cushion, cat bed, menu board 1.2, house plant 1.2, slippers 0.92, umbrella stand, yarn ball, garden chair 1.3, fish bowl, milk bottle 0.95, feather 0.92, paw biscuit 0.92"), animals("g", 1.02, "mouse, puppy")
  ].flat().join("\n")
};
