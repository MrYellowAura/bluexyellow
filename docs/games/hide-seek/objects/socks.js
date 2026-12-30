/** 48 socks that differ only in small things: the pattern, and the heel, toe and top. */
const sock = "A p -17 -40 L 15 -40 L 15 4 Q 16 12 30 17 Q 48 25 41 39 Q 35 45 10 43 L -8 41 Q -21 37 -19 18 Z";
const PATTERNS = {
  "plain": "",
  "wide stripes": "B r -17 -26 32 9 0;B r -18 -8 33 9 0;B r -18 10 34 9 0",
  "thin stripes": "B r -17 -29 32 4 0;B r -17 -20 32 4 0;B r -17 -11 32 4 0;B r -17 -2 32 4 0;B r -18 7 33 4 0;B r -18 16 40 4 0",
  "one stripe": "B r -18 -14 33 11 0",
  "small dots": "B c -9 -24 3;B c 6 -24 3;B c -1 -13 3;B c -10 -3 3;B c 7 -3 3;B c -1 9 3;B c -9 22 3;B c 8 22 3;B c 20 32 3",
  "big dots": "B c -5 -20 7;B c 5 2 7;B c -7 22 7;B c 17 29 7",
  "a star": "B p 0 -26 L 4 -17 L 13 -16 L 6 -9 L 8 0 L 0 -5 L -8 0 L -6 -9 L -13 -16 L -4 -17 Z",
  "a heart": "B p 0 2 C -24 -12 -12 -28 0 -18 C 12 -28 24 -12 0 2 Z",
  "a zigzag": "B l 5 -16 -18 L -8 -8 L 0 -18 L 8 -8 L 14 -16",
  "checks": "B r -17 -30 11 11 0;B r 5 -30 10 11 0;B r -6 -19 11 11 0;B r -17 -8 11 11 0;B r 5 -8 10 11 0;B r -6 3 11 11 0;B r -18 14 12 11 0;B r 5 14 11 11 0",
  "long lines": "B r -11 -36 4 76 0;B r -2 -36 4 78 0;B r 7 -36 4 78 0",
  "a hole": "k c 0 -8 7;t c 0 -8 5"
};
const ENDS = {
  "": "A r -20 -48 38 13 5",
  " and a coloured top": "C r -20 -48 38 13 5",
  " and a coloured toe": "A r -20 -48 38 13 5;C p 27 16 Q 48 25 41 39 Q 38 43 26 44 Q 20 30 27 16 Z",
  " and a coloured heel": "A r -20 -48 38 13 5;C p -19 14 Q -4 20 -6 41 Q -21 38 -19 14 Z"
};
export default Object.entries(PATTERNS).flatMap(([pattern, shapes]) => Object.entries(ENDS).map(([end, more]) =>
  `sock with ${pattern === "plain" ? "no pattern" : pattern}${end}|w|${[sock, shapes, more].filter(Boolean).join(";")}`)).join("\n");
