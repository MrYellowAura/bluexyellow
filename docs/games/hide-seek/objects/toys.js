/**
 * Object drawings. One line per object:  name | tags | shapes
 * Space: -50 to 50 in both directions. Shapes, separated by ";", are drawn in order:
 *   COLOUR c x y r            circle
 *   COLOUR e x y rx ry        ellipse
 *   COLOUR r x y w h round    rectangle
 *   COLOUR p x y L.. Q.. C..  filled path (absolute numbers)
 *   COLOUR l width x y ...    line
 * Colours: A B C change in every match. r red, o orange, y yellow, g green, b blue, v purple, p pink, n brown, w white, k black, s grey, t skin/sand
 * Tags: e eat or drink, a alive, v travels, w wear, u useful tool, n nature, t toy, m makes music or noise
 */
export default `
rubber duck|t|y e 0 18 38 24;y c 14 -16 22;o p 32 -16 L 50 -10 L 32 -4 Z;k c 20 -20 4;o l 4 -20 14 Q -8 28 8 16
beach ball|t|w c 0 0 42;A p 0 -42 Q -34 0 0 42 Q -60 30 -42 -6 Q -36 -36 0 -42 Z;B p 0 -42 Q 34 0 0 42 Q 60 30 42 -6 Q 36 -36 0 -42 Z;y c 0 -38 7
teddy bear|t|n c -24 -34 11;n c 24 -34 11;n c 0 -20 27;n e 0 24 26 24;t e 0 -12 13 10;t e 0 26 15 15;n e -30 12 10 16;n e 30 12 10 16;k c -10 -24 4;k c 10 -24 4;k e 0 -16 5 4
toy car|t v|A p -46 18 L -46 0 Q -44 -6 -28 -8 L -16 -28 L 16 -28 L 30 -8 Q 46 -6 46 4 L 46 18 Z;w p -18 -8 L -11 -21 L -2 -21 L -2 -8 Z;w p 4 -8 L 4 -21 L 13 -21 L 20 -8 Z;k c -25 20 13;k c 25 20 13;s c -25 20 5;s c 25 20 5
toy train|t v|A r -44 -6 60 26 5;B r -44 -36 28 32 4;w r -38 -29 16 14 2;k r 2 -30 12 26 2;A c 16 6 14;y c 30 6 5;k c -30 26 12;k c -4 26 12;k c 20 26 10;s c -30 26 4;s c -4 26 4;s c 20 26 4
spinning top|t|A p -40 -12 L 40 -12 L 4 40 L -4 40 Z;B e 0 -12 40 13;y r -5 -44 10 28 4;w l 4 -29 4 Q 0 12 29 4
letter block A|t|A r -36 -36 72 72 8;w r -26 -26 52 52 5;A p -18 20 L -4 -20 L 4 -20 L 18 20 L 10 20 L 6 8 L -6 8 L -10 20 Z;w p -4 1 L 4 1 L 0 -10 Z
star block|t|B r -36 -36 72 72 8;w r -26 -26 52 52 5;y p 0 -22 L 7 -7 L 22 -6 L 11 5 L 14 21 L 0 12 L -14 21 L -11 5 L -22 -6 L -7 -7 Z
robot|t|s r -20 -44 40 30 6;A r -26 -10 52 40 5;s r -20 32 14 14 3;s r 6 32 14 14 3;s r -40 -8 11 30 5;s r 29 -8 11 30 5;y c -9 -30 6;y c 9 -30 6;w r -14 -2 28 16 2;r c -8 22 4;g c 6 22 4
kite|t|A p 0 -48 L 32 -10 L 0 34 L -32 -10 Z;B p 0 -48 L 32 -10 L 0 -10 Z;B p 0 34 L -32 -10 L 0 -10 Z;y l 3 0 34 Q 16 40 4 48;y p 4 40 L 16 34 L 16 46 Z
rocket|t v|w p 0 -48 Q 24 -22 18 22 L -18 22 Q -24 -22 0 -48 Z;A p 0 -48 Q 13 -34 16 -22 L -16 -22 Q -13 -34 0 -48 Z;b c 0 -6 9;A p -18 4 L -36 30 L -18 22 Z;A p 18 4 L 36 30 L 18 22 Z;o p -11 22 L 11 22 L 0 46 Z
stacking rings|t|y r -5 -44 10 80 4;A r -40 22 80 18 9;B r -32 4 64 18 9;C r -24 -14 48 18 9;r r -16 -30 32 16 8
yo-yo|t|A c 0 8 32;B c 0 8 20;w c 0 8 7;s l 3 0 -24 Q -20 -40 6 -48
drum|t m|A r -36 -16 72 44 4;w e 0 -16 36 12;y l 4 -36 -4 L -18 26 L 0 0 L 18 26 L 36 -4;y e 0 28 36 9;n l 5 -30 -46 L -4 -18;n l 5 30 -46 L 4 -18
xylophone|t m|r r -44 -30 15 60 4;o r -26 -26 15 52 4;y r -8 -22 15 44 4;g r 10 -18 15 36 4;b r 28 -14 15 28 4;n l 4 -44 40 L 24 28;n c 28 27 7
doll|t|n c 0 -26 24;t c 0 -22 18;A p -10 -6 L 10 -6 L 28 34 L -28 34 Z;t l 7 -12 2 L -32 18;t l 7 12 2 L 32 18;t l 8 -9 34 L -9 48;t l 8 9 34 L 9 48;k c -7 -22 3;k c 7 -22 3;r l 3 -5 -13 Q 0 -10 5 -13
toy boat|t v|A p -44 10 L 44 10 L 30 34 L -30 34 Z;n r -3 -44 6 54 1;w p 4 -42 L 36 2 L 4 2 Z;B p -6 -34 L -6 2 L -30 2 Z
pinwheel|t|n r -3 0 6 50 2;A p 0 -8 Q -8 -40 26 -38 Z;B p 0 -8 Q 32 -16 30 18 Z;C p 0 -8 Q 8 24 -26 22 Z;y p 0 -8 Q -32 0 -30 -34 Z;w c 0 -8 6
rocking horse|t|n p -34 -8 Q -4 6 22 -10 L 26 -36 L 46 -28 L 40 -16 L 32 14 L -30 14 Z;A l 7 -46 34 Q 0 50 46 34;n l 7 -22 12 L -26 38;n l 7 24 12 L 28 38;y l 7 20 -36 Q 12 -20 14 -6;A r -14 -12 24 12 4;k c 34 -28 3
jack in the box|t|A r -30 6 60 40 4;B r -34 0 68 12 3;y l 6 0 0 Q -14 -8 0 -14 Q 14 -18 0 -22;t c 0 -32 14;r p -14 -36 L 0 -50 L 14 -36 Z;r c 0 -29 4;k c -6 -34 2.5;k c 6 -34 2.5
bucket and spade|t|A p -34 -14 L 22 -14 L 14 38 L -26 38 Z;w r -36 -20 60 9 4;s l 3 -32 -16 Q -6 -52 20 -16;B l 6 42 -46 L 34 8;B p 24 4 L 44 8 L 38 34 Q 28 38 22 28 Z
marbles|t|A c -18 12 21;B c 20 16 18;C c 4 -20 19;w e -24 4 6 4;w e 14 9 5 3;w e -2 -28 5 3
skipping rope|t|A l 6 -30 -20 Q -50 50 0 30 Q 50 14 30 -20;n r -38 -44 14 28 5;n r 24 -44 14 28 5
toy crown|t w|y p -40 26 L -44 -26 L -20 0 L 0 -36 L 20 0 L 44 -26 L 40 26 Z;r c 0 12 7;b c -24 13 5;g c 24 13 5;y c 0 -38 6
toy telephone|t m|A p -38 32 Q -38 -8 0 -8 Q 38 -8 38 32 Z;w c 0 14 16;B c 0 14 7;A p -46 -8 Q -44 -34 0 -34 Q 44 -34 46 -8 L 26 -8 Q 26 -18 0 -18 Q -26 -18 -26 -8 Z
soft bunny|t|p e -13 -32 8 20;p e 13 -32 8 20;p c 0 -6 21;p e 0 28 25 20;w e 0 30 14 13;k c -8 -8 3;k c 8 -8 3;r c 0 -1 3.5;w c 26 36 8
puzzle piece|t|A p -32 -24 L -9 -24 C -20 -48 20 -48 9 -24 L 32 -24 L 32 -2 C 54 -12 54 26 32 16 L 32 38 L -32 38 L -32 16 C -12 26 -12 -12 -32 -2 Z
toy bus|t v|A r -46 -28 92 48 9;w r -40 -20 18 16 3;w r -18 -20 18 16 3;w r 4 -20 18 16 3;w r 26 -20 15 26 3;k c -26 22 11;k c 24 22 11;s c -26 22 4;s c 24 22 4
wind-up mouse|t|s p -40 24 Q -38 -20 4 -18 Q 34 -14 44 24 Z;p c 4 -18 12;s l 5 -40 20 Q -52 -6 -36 -22;k c 26 4 4;r c 44 20 5;y l 5 -14 -16 L -14 -34;y e -14 -38 13 7
plastic dinosaur|t|g p -48 10 Q -26 20 -20 -6 Q -4 -24 14 -8 L 16 -34 Q 20 -46 42 -38 L 44 -26 L 30 -22 Q 34 14 18 20 L 18 40 L 6 40 L 4 22 L -10 22 L -12 40 L -24 40 L -26 20 Q -44 24 -48 10 Z;y p -14 -12 L -8 -26 L 0 -16 Z;y p 0 -16 L 8 -28 L 12 -11 Z;k c 32 -33 3
paddle and ball|t|A c -8 -14 28;n r -13 12 10 34 4;B l 3 -8 -14 Q 40 -30 34 10;r c 33 16 9
trumpet toy|t m|y p 14 -12 L 46 -30 L 46 26 L 14 8 Z;y r -44 -8 60 12 5;r r -24 -26 7 20 3;r r -11 -26 7 20 3;r r 2 -26 7 20 3;y l 5 -28 2 Q -30 26 -8 24 Q 14 24 8 2
magnet|t u|r p -36 -40 L -14 -40 L -14 4 Q 0 24 14 4 L 14 -40 L 36 -40 L 36 8 Q 22 46 0 46 Q -22 46 -36 8 Z;s r -36 -44 22 18 1;s r 14 -44 22 18 1
snow globe|t|b c 0 -10 32;w p -27 6 Q 0 -8 27 6 Q 14 22 0 22 Q -14 22 -27 6 Z;g p 0 -34 L 15 4 L -15 4 Z;A r -30 18 60 20 6;w c -16 -20 3;w c 17 -16 3;w c 12 -30 2.500
toy plane|t v|A p -46 -8 Q -20 -14 24 -12 Q 46 -10 46 2 Q 44 12 20 12 L -20 10 Q -40 8 -46 -8 Z;B p -6 0 L 14 0 L -4 36 L -18 36 Z;B p -46 -8 L -48 -32 L -36 -32 L -26 -10 Z;w c 24 -3 6;k e 48 1 3 18
bubble bottle|t|A r -18 -10 36 54 9;w r -13 6 26 22 3;B r -13 -26 26 18 4;s l 4 20 -8 L 34 -30;s c 36 -36 10;w c 36 -36 6
jigsaw heart|t|p p 0 40 C -60 0 -40 -46 0 -18 C 40 -46 60 0 0 40 Z;w l 3 0 -18 Q -12 0 0 8 Q 12 18 0 40;w l 3 -38 -4 Q -14 10 0 6 Q 20 -4 38 -2
toy hammer|t u|A r -36 -40 72 30 8;B r -42 -36 12 22 4;B r 30 -36 12 22 4;y r -7 -10 14 56 5
abacus|t u|n r -44 -36 8 76 2;n r 36 -36 8 76 2;n r -44 -38 88 7 2;n r -44 33 88 7 2;s l 2 -36 -16 L 36 -16;s l 2 -36 10 L 36 10;A c -26 -16 9;A c -10 -16 9;B c 22 -16 9;C c -22 10 9;B c 8 10 9;C c 26 10 9
finger puppet|t|A p -22 44 L -22 -4 Q -22 -44 0 -44 Q 22 -44 22 -4 L 22 44 Z;w c -9 -18 7;w c 9 -18 7;k c -8 -17 3;k c 10 -17 3;r e 0 0 9 6;B r -22 18 44 10 1;y l 5 -8 -42 L -16 -50;y l 5 8 -42 L 16 -50
`;
