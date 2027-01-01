/**
 * The risk of every piece of popcorn. Pure numbers: no page, no network.
 *
 * The owner's idea: a hidden moment after 4 to 16 pieces. From then on every piece can make the bowl overflow: 10%, 14%, 18% …
 * No device may know that moment during a round. A moment made from two secret numbers cannot be used without somebody
 * reading it, so the risk is decided piece by piece instead. RISK[n] is the chance that piece n overflows when the
 * pieces before it did not, as the average of all 13 possible moments. The bowl therefore overflows after the same
 * number of pieces, equally often, as with a real hidden moment: not only the average is the same, but every chance.
 */
export const FIRST = 4, LAST = 16, START = 0.1, GROW = 0.04;
/** The chance of a piece when the hidden moment is known. Used here and in the tests. */
export const chanceAfter = (moment, piece) => (piece <= moment ? 0 : Math.min(1, START + GROW * (piece - moment - 1)));
/** The chance that `pieces` pieces are still in the bowl. */
function safe(pieces) {
  let sum = 0;
  for (let moment = FIRST; moment <= LAST; moment++) {
    let part = 1;
    for (let k = 1; k <= pieces; k++) part *= 1 - chanceAfter(moment, k);
    sum += part;
  }
  return sum / (LAST - FIRST + 1);
}
/** No bowl holds more pieces than this. */
export const MOST = (() => { let n = 1; while (safe(n) > 1e-9) n++; return n; })();
/** RISK[1] is the first piece. */
export const RISK = Array.from({ length: MOST + 1 }, (_, n) => (n === 0 ? 0 : n === MOST ? 1 : 1 - safe(n) / safe(n - 1)));
export const riskOf = (piece) => (piece >= MOST ? 1 : RISK[piece]);
