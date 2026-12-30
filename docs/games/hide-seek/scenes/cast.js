/**
 * People and animals for the scenes, written in the format of objects/toys.js.
 * More colours: 1 to 4 skin, 5 to 9 hair (dark, brown, blond, ginger, grey), 0 rosy cheeks, d eyes, i fur light, j fur orange, m fur brown, q fur grey.
 * A person is clothes, hair, a pose and something in the hand, so one function draws everybody.
 */
const f = (n) => String(Math.round(n * 10) / 10);

/** Moves and shrinks shapes, for example to put a cake into a hand. */
export function mini(line, dx, dy, scale) {
  const shapes = line.includes("|") ? line.split("|")[2] : line;
  return shapes.split(";").map((shape) => {
    const [color, kind, ...v] = shape.trim().split(/\s+/);
    if (kind === "c") return [color, kind, f(v[0] * scale + dx), f(v[1] * scale + dy), f(v[2] * scale)];
    if (kind === "e" || kind === "r") return [color, kind, f(v[0] * scale + dx), f(v[1] * scale + dy), ...v.slice(2).map((n) => f(n * scale))];
    const out = kind === "l" ? [f(Math.max(1.6, v.shift() * scale))] : [];
    let even = true;
    for (const t of v) { if (/[A-Z]/.test(t)) { out.push(t); continue; } out.push(f(t * scale + (even ? dx : dy))); even = !even; }
    return [color, kind, ...out];
  }).map((s) => s.join(" ")).join(";");
}

/** Two shining eyes, a mouth and rosy cheeks. */
export const face = (x, y, s = 1, { wide = 7, mouth = "smile", cheeks = true, eyes = "open" } = {}) => [
  ...(eyes === "open" ? [-1, 1].flatMap((k) => [`d e ${f(x + k * wide * s)} ${f(y)} ${f(2.7 * s)} ${f(3.6 * s)}`, `w c ${f(x + k * wide * s - 0.8 * s)} ${f(y - 1.3 * s)} ${f(1.15 * s)}`])
    : [-1, 1].map((k) => `d l ${f(1.7 * s)} ${f(x + (k * wide - 3) * s)} ${f(y + s)} Q ${f(x + k * wide * s)} ${f(y - 3.4 * s)} ${f(x + (k * wide + 3) * s)} ${f(y + s)}`)),
  cheeks && `0 e ${f(x - (wide + 5) * s)} ${f(y + 5.6 * s)} ${f(3.4 * s)} ${f(2.3 * s)}`, cheeks && `0 e ${f(x + (wide + 5) * s)} ${f(y + 5.6 * s)} ${f(3.4 * s)} ${f(2.3 * s)}`,
  mouth === "smile" ? `d l ${f(1.5 * s)} ${f(x - 3.6 * s)} ${f(y + 5.4 * s)} Q ${f(x)} ${f(y + 10 * s)} ${f(x + 3.6 * s)} ${f(y + 5.4 * s)}`
    : mouth === "laugh" ? `r p ${f(x - 4.4 * s)} ${f(y + 5 * s)} L ${f(x + 4.4 * s)} ${f(y + 5 * s)} Q ${f(x + 3.4 * s)} ${f(y + 12.5 * s)} ${f(x)} ${f(y + 12.5 * s)} Q ${f(x - 3.4 * s)} ${f(y + 12.5 * s)} ${f(x - 4.4 * s)} ${f(y + 5 * s)} Z`
    : mouth === "oh" ? `r e ${f(x)} ${f(y + 8.4 * s)} ${f(2.3 * s)} ${f(3 * s)}`
    : `d e ${f(x)} ${f(y + 4.6 * s)} ${f(2.4 * s)} ${f(1.7 * s)};d l ${f(1.3 * s)} ${f(x - 4 * s)} ${f(y + 7.6 * s)} Q ${f(x - 2 * s)} ${f(y + 10.4 * s)} ${f(x)} ${f(y + 6.4 * s)} Q ${f(x + 2 * s)} ${f(y + 10.4 * s)} ${f(x + 4 * s)} ${f(y + 7.6 * s)}`
].filter(Boolean).join(";");

const HAIR = {
  short: (c) => ["", `${c} p -20.5 -21 C -25 -49 25 -49 20.5 -21 Q 17 -31 8 -33 Q 1 -26 -9 -32 Q -17 -31 -20.5 -21 Z`],
  spiky: (c) => ["", `${c} p -20.5 -20 L -24 -31 L -18 -32 L -19 -43 L -10 -39 L -5 -49 L 2 -41 L 11 -47 L 13 -38 L 22 -39 L 19 -30 L 20.5 -20 Q 15 -30 8 -31 L 3 -27 L -3 -31 L -9 -27 L -13 -31 Q -18 -28 -20.5 -20 Z`],
  long: (c) => [`${c} p -22 -24 C -26 -53 26 -53 22 -24 Q 23 -6 26 6 Q 12 11 0 8 Q -12 11 -26 6 Q -23 -6 -22 -24 Z`, `${c} p -20.5 -19 C -24 -50 24 -50 20.5 -19 Q 16 -32 3 -36 Q -4 -28 -14 -28 Q -18 -26 -20.5 -19 Z`],
  bob: (c) => [`${c} p -22 -26 C -25 -52 25 -52 22 -26 Q 27 -12 22 -7 Q 0 -3 -22 -7 Q -27 -12 -22 -26 Z`, `${c} p -20.5 -20 C -23 -49 23 -49 20.5 -20 L 17 -29 Q 0 -33 -17 -29 Z`],
  tails: (c) => [`${c} e -25 -17 7 12;${c} e 25 -17 7 12;C c -21 -27 4;C c 21 -27 4`, `${c} p -20.5 -20 C -24 -50 24 -50 20.5 -20 Q 17 -31 0 -37 Q -17 -31 -20.5 -20 Z`],
  pony: (c) => [`${c} p 12 -42 Q 38 -44 34 -8 Q 26 -12 22 -26 Z;C c 17 -39 5`, `${c} p -20.5 -20 C -24 -50 24 -50 20.5 -20 Q 16 -33 5 -36 Q -6 -27 -15 -28 Z`],
  bun: (c) => [`${c} c 0 -46 9;C e 0 -39 9 3.5`, `${c} p -20.5 -20 C -24 -49 24 -49 20.5 -20 Q 15 -32 0 -35 Q -15 -32 -20.5 -20 Z`],
  curly: (c) => [`${c} c -20 -22 9;${c} c 20 -22 9;${c} c -20 -11 7;${c} c 20 -11 7`, `${c} c -17 -33 8.5;${c} c -8 -40 9;${c} c 4 -41 9;${c} c 15 -36 9;${c} c -13 -34 6;${c} c 0 -35 5`],
  bald: (c) => [`${c} c -19 -20 5;${c} c 19 -20 5`, ""]
};
const LEGS = {
  stand: (c, shoe) => `${c} l 8 -6 20 L -6.5 41;${c} l 8 6 20 L 6.5 41;${shoe} e -8.5 44.5 7 4;${shoe} e 8.5 44.5 7 4`,
  walk: (c, shoe) => `${c} l 8 -5 20 L -12 39;${c} l 8 5 20 Q 13 30 11 40;${shoe} e -15 43 7 4;${shoe} e 14 44 7 4`,
  sit: (c, shoe) => `${c} l 9 -5 25 Q -12 27 -17 36;${c} l 9 5 25 Q 12 27 17 36;${shoe} e -19 41 6 5;${shoe} e 19 41 6 5`
};
/** [left arm, right arm, place of the hands, place of the thing in the hand] */
const ARMS = {
  hold: [`l 7 -11 0 Q -19 9 -7 13`, `l 7 11 0 Q 19 9 7 13`, [[-7, 13], [7, 13]], [0, 10]],
  side: [`l 7 -11 0 Q -20 8 -19 17`, `l 7 11 0 Q 19 7 26 3`, [[-19, 18], [27, 2]], [31, -4]],
  high: [`l 7 -11 0 Q -20 8 -19 17`, `l 7 11 0 Q 24 -2 26 -14`, [[-19, 18], [26, -16]], [29, -26]],
  cheer: [`l 7 -11 0 Q -24 -2 -27 -16`, `l 7 11 0 Q 24 -2 27 -16`, [[-27, -18], [27, -18]], [27, -28]],
  down: [`l 7 -11 0 Q -20 8 -18 18`, `l 7 11 0 Q 20 8 18 18`, [[-18, 19], [18, 19]], [22, 26]]
};
const HAT = {
  straw: "y e 0 -34 28 6;y p -15 -35 C -15 -52 15 -52 15 -35 Z;C r -15 -39 30 5 1", cap: "C p -20 -29 C -21 -50 21 -50 20 -29 Z;C p 6 -31 Q 34 -32 33 -26 Q 20 -25 6 -28 Z",
  beanie: "C p -20 -28 C -21 -50 21 -50 20 -28 Z;w r -21 -32 42 8 4;w c 0 -47 5", party: "C p 0 -50 L 12 -33 Q 0 -29 -12 -33 Z;y c 0 -48 4;w c -3 -36 2;w c 4 -39 2",
  chef: "w c -11 -42 8;w c 0 -45 9;w c 11 -42 8;w r -15 -40 30 11 3", band: "C l 5 -20 -30 Q 0 -44 20 -30;C p 12 -38 L 22 -48 L 25 -36 Z;C p 12 -38 L 6 -50 L 1 -40 Z;C c 12 -39 3.5",
  flower: "p c -15 -36 5;p c -8 -40 5;p c -16 -43 5;y c -12 -40 3.5", crown: "y p -13 -34 L -15 -48 L -7 -41 L 0 -50 L 7 -41 L 15 -48 L 13 -34 Q 0 -30 -13 -34 Z;r c 0 -38 2.5",
  ears: "C l 6 -20 -26 Q 0 -52 20 -26;w c -21 -20 7;w c 21 -20 7", helmet: "C p -21 -26 C -22 -52 22 -52 21 -26 Z;w r -4 -46 8 19 3", witch: "v p -4 -50 L 14 -33 L -14 -33 Z;v e 0 -33 27 5;y r -13 -38 26 4 1", none: ""
};

/** @param {{hair?:string, tone?:number, color?:number, wear?:"shirt"|"dress"|"coat"|"overall"|"apron", legs?:string, arms?:string, hand?:string, size?:number, hat?:string, glasses?:boolean, beard?:boolean, mouth?:string, eyes?:string, scarf?:boolean}} o */
export function person(o = {}) {
  const { hair = "short", tone = 1, color = 6, wear = "shirt", legs = "stand", arms = "down", hand = "", size = 0.42, hat = "none", glasses, beard, mouth = "smile", eyes = "open", scarf } = o;
  const [back, front] = HAIR[hair](color), [left, right, hands, thing] = ARMS[arms];
  const skirt = wear === "dress", sleeve = wear === "overall" ? "w" : "A";
  const body = {
    shirt: "A p -9 -7 Q -15 8 -14 23 Q 0 27 14 23 Q 15 8 9 -7 Z;w l 2 -4 -5 Q 0 -1 4 -5", dress: "A p -8 -7 Q -12 8 -20 27 Q 0 35 20 27 Q 12 8 8 -7 Z;C r -11.5 7 23 4.5 2;w l 2.5 -17.5 25 Q 0 31.5 17.5 25",
    coat: "A p -10 -7 Q -17 10 -17 29 Q 0 33 17 29 Q 17 10 10 -7 Z;w l 2 0 -4 L 0 29;y c 4 5 2;y c 4 14 2;y c 4 23 2", overall: "w p -9 -7 Q -15 8 -14 23 L 14 23 Q 15 8 9 -7 Z;A p -9 5 L 9 5 L 14 25 Q 0 28 -14 25 Z;A l 3.5 -8 -6 L -8 6;A l 3.5 8 -6 L 8 6;y c -7 7 2;y c 7 7 2",
    apron: "A p -9 -7 Q -15 8 -14 23 Q 0 27 14 23 Q 15 8 9 -7 Z;w p -8 0 L 8 0 L 12 26 Q 0 29 -12 26 Z;C r -5 12 10 7 2"
  }[wear];
  return [
    back, LEGS[legs](skirt ? tone : wear === "overall" ? "A" : "B", skirt ? "C" : "n"), arms === "hold" ? "" : `${sleeve} ${left}`, body, `${sleeve} ${right}`, arms === "hold" ? `${sleeve} ${left}` : "",
    `${tone} c -19.5 -19 4;${tone} c 19.5 -19 4;${tone} e 0 -22 20 18.5`, face(0, -19, 1, { mouth, eyes }), beard ? `${color} p -17 -14 Q -15 4 0 4 Q 15 4 17 -14 Q 10 -8 0 -10 Q -10 -8 -17 -14 Z;r l 2 -4 -6 Q 0 -3 4 -6` : "",
    front, glasses ? "k l 1.6 -13 -19 C -13 -26 -1.5 -26 -1.5 -19 C -1.5 -12 -13 -12 -13 -19;k l 1.6 13 -19 C 13 -26 1.5 -26 1.5 -19 C 1.5 -12 13 -12 13 -19" : "",
    HAT[hat], scarf ? "C l 7 -11 -4 Q 0 1 11 -4;C l 6 7 -2 L 10 13" : "", hand && mini(hand, thing[0], thing[1], size), ...hands.map(([x, y]) => `${tone} c ${x} ${y} 4.3`)
  ].filter(Boolean).join(";");
}

/** Animals. Each is one line; `size` at the end says how large it is beside a person (see layout.js). */
const cat = (fur, mark, extra = "") => `${fur} l 8 20 36 Q 46 34 38 6;${fur} p -23 44 Q -30 4 0 0 Q 30 4 23 44 Z;w e 0 30 11 14;${fur} p -25 -20 L -24 -46 L -7 -37 Z;${fur} p 25 -20 L 24 -46 L 7 -37 Z;0 p -21 -30 L -20 -40 L -13 -36 Z;0 p 21 -30 L 20 -40 L 13 -36 Z;${fur} e 0 -17 27 22;${mark} l 3.5 -7 -37 L -6 -28;${mark} l 3.5 0 -38 L 0 -28;${mark} l 3.5 7 -37 L 6 -28;w e -9 43 8 5;w e 9 43 8 5;${face(0, -16, 1.15, { mouth: "cat" })}${extra}`;
const bear = (fur, light, extra = "") => `${fur} c -21 -36 9;${fur} c 21 -36 9;${light} c -21 -36 5;${light} c 21 -36 5;${fur} e 0 24 24 23;${light} e 0 27 14 16;${fur} l 11 -19 14 Q -30 22 -24 32;${fur} l 11 19 14 Q 30 22 24 32;${fur} e -14 44 11 6;${fur} e 14 44 11 6;${fur} e 0 -16 28 24;${light} e 0 -8 11 8;${face(0, -18, 1.15, { mouth: "cat", wide: 9 })}${extra}`;
export const ANIMALS = {
  "tabby cat": ["a", cat("j", "n"), 1.1], "grey cat": ["a", cat("q", "s"), 1.1], "white cat": ["a", cat("w", "i", ";C l 5 -17 2 Q 0 9 17 2;y c 0 8 4"), 1.1], "black cat": ["a", cat("k", "k", ";y c 0 5 4").replaceAll("d e", "y e").replace(/w c/g, "k c"), 1.1],
  "sleeping cat": ["a", `j e 4 22 42 21;n l 4 10 3 Q 16 10 14 18;n l 4 24 6 Q 30 13 27 21;j l 9 42 30 Q 30 46 -4 40;j p -40 4 L -38 -20 L -24 -8 Z;j p -4 2 L -6 -20 L -19 -8 Z;j e -22 12 21 18;${face(-22, 12, 0.95, { mouth: "cat", eyes: "shut" })}`, 1],
  puppy: ["a", `m l 8 20 26 Q 36 16 34 2;t e 0 26 21 19;w e 0 30 11 13;t e -11 44 9 5;t e 11 44 9 5;t e 0 -14 25 23;m e -26 -10 8 18;m e 26 -10 8 18;m p 4 -36 Q 26 -30 18 -8 Q 6 -10 4 -36 Z;w e 0 -5 11 8;${face(0, -15, 1.15, { mouth: "cat", wide: 9 })};C l 5 -14 8 Q 0 15 14 8;y c 0 15 4`, 1.15],
  "spotted dog": ["a", `w l 7 -22 24 Q -42 16 -38 0;w e -2 24 25 15;w l 9 -16 30 L -17 43;w l 9 12 30 L 13 43;k e -10 20 8 6;w e 14 -10 23 20;k e -6 -10 8 17;k e 35 -8 7 16;k c 22 -20 7;${face(16, -12, 1.05, { mouth: "cat", wide: 8 })};C l 5 2 10 Q 14 16 26 9`, 1.25],
  bunny: ["a", `i e -11 -36 7 15;i e 11 -36 7 15;0 e -11 -35 3.5 10;0 e 11 -35 3.5 10;i e 0 26 20 19;w c 20 32 8;w e 0 30 11 12;i e -10 45 10 5;i e 10 45 10 5;i e 0 -8 24 20;${face(0, -9, 1.1, { mouth: "cat" })}`, 0.95],
  "brown bunny": ["a", `m e -14 -34 7 16;m p 6 -20 Q 8 -50 22 -46 Q 34 -36 24 -26 Q 22 -36 16 -18 Z;0 e -14 -33 3.5 10;m e 0 26 20 19;w e 0 30 11 12;m e -10 45 10 5;m e 10 45 10 5;m e 0 -8 24 20;w e 0 0 9 7;${face(0, -9, 1.1, { mouth: "cat" })}`, 0.95],
  "honey bear": ["a", bear("m", "t"), 1.6], "white bear": ["a", bear("w", "i", ";C l 7 -18 6 Q 0 14 18 6;C l 7 9 8 L 13 24"), 1.6], panda: ["a", bear("w", "w").replace("w c -21 -36 9;w c 21 -36 9;w c -21 -36 5;w c 21 -36 5", "k c -21 -36 9;k c 21 -36 9").replace("w l 11 -19", "k l 11 -19").replace("w l 11 19", "k l 11 19").replace("w e -14 44", "k e -14 44").replace("w e 14 44", "k e 14 44").replace("w e 0 -8 11 8", "k e -11 -17 8 9;k e 11 -17 8 9").replaceAll("d e -1", "w e -1").replaceAll("d e 1", "w e 1"), 1.5],
  fox: ["a", `j p 14 40 Q 52 44 46 4 Q 40 -12 32 4 Q 34 26 14 28 Z;w p 46 6 Q 42 -14 32 2 Q 36 12 46 6 Z;j p -20 44 Q -26 8 0 4 Q 26 8 20 44 Z;w e 0 28 10 14;j p -26 -14 L -27 -46 L -6 -34 Z;j p 26 -14 L 27 -46 L 6 -34 Z;k p -23 -34 L -26 -45 L -15 -39 Z;k p 23 -34 L 26 -45 L 15 -39 Z;j p -28 -18 Q -16 -36 0 -35 Q 16 -36 28 -18 Q 18 6 0 7 Q -18 6 -28 -18 Z;w p -26 -13 Q -10 -14 0 -4 Q 10 -14 26 -13 Q 16 6 0 7 Q -16 6 -26 -13 Z;k e -9 44 7 4;k e 9 44 7 4;${face(0, -16, 1.05, { mouth: "cat", wide: 10 })}`, 1.15],
  hedgehog: ["a", `n p -42 34 Q -50 6 -32 2 L -34 -14 L -18 -10 L -12 -26 L 0 -14 L 12 -24 L 16 -8 L 30 -8 L 28 6 Q 38 16 34 36 Z;t p 4 36 Q -2 6 24 4 Q 38 6 46 24 Q 46 36 34 38 Z;d c 46 24 4;d e 24 18 2.8 3.6;w c 23 17 1.2;0 e 26 27 4 3;t e -22 38 7 4;t e 18 39 7 4`, 0.75],
  squirrel: ["a", `n p 10 42 Q 52 40 44 -4 Q 36 -36 12 -28 Q 30 -14 18 6 Q 8 20 10 42 Z;m p -22 44 Q -26 8 -2 6 Q 20 10 16 44 Z;t e -5 28 9 13;m p -24 -16 L -22 -36 L -10 -26 Z;m p 14 -16 L 14 -36 L 2 -26 Z;m e -5 -10 22 18;${face(-5, -10, 1, { mouth: "cat" })};n c -5 20 6;t r -10 15 10 4 2`, 0.85],
  duckling: ["a", `y e -2 20 28 21;o e -8 43 8 4;o e 8 43 8 4;y p -24 12 L -42 2 Q -40 22 -22 24 Z;y c 6 -14 21;o e 26 -8 10 5;o l 3 -8 16 Q 2 28 14 18;y l 4 4 -34 Q 8 -46 14 -42;d e 12 -18 2.8 3.8;w c 11 -19 1.2;0 e 6 -8 4 3`, 0.75],
  owl: ["a", `m p -24 -26 L -26 -46 L -8 -36 L 8 -36 L 26 -46 L 24 -26 Q 34 20 18 40 L -18 40 Q -34 20 -24 -26 Z;t e 0 20 17 20;n l 3 -10 14 Q -5 20 0 14 Q 5 20 10 14;n l 3 -8 26 Q -4 31 0 26 Q 4 31 8 26;w c -11 -16 12;w c 11 -16 12;d c -9 -15 6;d c 9 -15 6;w c -11 -18 2.2;w c 7 -18 2.2;o p -5 -6 L 5 -6 L 0 4 Z;o l 4 -8 40 L -8 46;o l 4 8 40 L 8 46`, 0.95],
  frog: ["a", `g e 0 24 32 20;g c -16 -14 11;g c 16 -14 11;g e 0 2 30 20;w c -16 -15 7;w c 16 -15 7;d c -15 -14 4.4;d c 17 -14 4.4;w c -17 -16 1.4;w c 15 -16 1.4;r l 2.6 -14 8 Q 0 20 14 8;0 e -22 6 4 3;0 e 22 6 4 3;i e 0 30 16 11;g e -28 40 13 6;g e 28 40 13 6`, 0.7],
  mouse: ["a", `0 l 4 20 34 Q 46 38 42 16;q e 0 24 20 19;i e 0 28 10 12;q c -19 -28 13;q c 19 -28 13;0 c -19 -28 8;0 c 19 -28 8;q e 0 -8 22 18;${face(0, -9, 1, { mouth: "cat" })};q e -9 43 7 4;q e 9 43 7 4`, 0.65],
  penguin: ["a", `k p -24 42 Q -34 -46 0 -46 Q 34 -46 24 42 Z;w p -17 40 Q -24 -4 -13 -26 Q 0 -34 13 -26 Q 24 -4 17 40 Z;k l 8 -23 -2 Q -37 10 -32 22;k l 8 23 -2 Q 37 10 32 22;${face(0, -20, 1.05, { mouth: "none", wide: 7 }).replace(/;d e 0[\s\S]*$/, "")};o p -5 -16 L 5 -16 L 0 -8 Z;o e -10 44 9 4;o e 10 44 9 4;C l 6 -18 -3 Q 0 5 18 -3`, 1],
  raccoon: ["a", `q l 13 18 34 Q 44 36 38 8;k l 13 36 26 L 39 20;q e 0 26 21 19;i e 0 30 11 13;q c -19 -32 8;q c 19 -32 8;k c -19 -32 4;k c 19 -32 4;q e 0 -13 28 21;w e 0 -13 26 11;k e -11 -13 10 7;k e 11 -13 10 7;w c -10 -14 4.6;w c 10 -14 4.6;d c -10 -14 3;d c 10 -14 3;k c 0 -5 3;d l 1.6 -4 0 Q 0 3 4 0;q e -10 44 9 5;q e 10 44 9 5`, 1.05],
  tortoise: ["a", `g e 36 4 13 12;g e -24 36 10 7;g e 18 36 10 7;g p -38 24 L -50 30 L -36 32 Z;n p -40 28 Q -36 -22 -4 -22 Q 28 -22 30 28 Z;o p -14 -14 L 4 -14 L 10 2 L -4 12 L -20 2 Z;o l 3 -20 2 L -36 10;o l 3 10 2 L 26 10;o l 3 -4 12 L -4 27;d e 39 1 2.6 3.4;w c 38 0 1.1;0 e 36 8 3.4 2.4`, 0.8],
  bluebird: ["a n", `b p -20 6 L -46 -6 L -42 16 Z;b e 0 6 27 24;i e 6 14 17 14;v p -14 2 Q 6 -4 12 10 Q -4 22 -14 2 Z;b l 3.5 0 -16 L -4 -28;o p 24 0 L 40 5 L 24 10 Z;d e 14 -2 3 4;w c 13 -3 1.3;0 e 14 8 4 3;o l 3 -4 28 L -6 42;o l 3 8 28 L 8 42`, 0.6],
  "robin bird": ["a n", `m p -20 6 L -46 -2 L -44 14 Z;m e 0 4 27 24;r e 8 12 18 16;n p -14 0 Q 6 -4 10 10 Q -6 20 -14 0 Z;o p 24 -2 L 38 3 L 24 7 Z;d e 14 -6 3 4;w c 13 -7 1.3;0 e 13 4 4 3;o l 3 -4 27 L -6 42;o l 3 8 27 L 8 42`, 0.6],
  butterfly: ["a n", `A e -22 -14 21 19;A e 22 -14 21 19;B e -17 18 15 15;B e 17 18 15 15;w c -24 -16 8;w c 24 -16 8;y c -17 19 6;y c 17 19 6;k l 7 0 -14 L 0 26;k c 0 -19 7;k l 2 -2 -24 Q -8 -36 -14 -36;k l 2 2 -24 Q 8 -36 14 -36`, 0.55],
  "honey bee": ["a n", `w e -8 -22 13 17;w e 12 -22 13 17;y e 0 8 32 22;k l 8 -8 -12 Q -13 8 -8 28;k l 8 9 -13 Q 5 8 9 29;d e 22 4 3 4;w c 21 3 1.3;0 e 19 13 4 3;k l 2.4 24 -8 Q 28 -22 36 -22;k p -31 4 L -42 9 L -31 13 Z`, 0.5]
};
export const animal = (name) => `${name}|${ANIMALS[name][0]}|${ANIMALS[name][1]}`;
