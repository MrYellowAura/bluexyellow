/**
 * Cleaning and comparing what players write, in Kurdish Sorani, English or both. No page code.
 * Always keep and show the original text: everything here is only for comparing.
 */

/** Letters that look the same but have another number, because Kurdish keyboards are different. */
const SAME = { "ي": "ی", "ى": "ی", "ك": "ک", "ھ": "ه" };
const DIGITS = "٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹";

/** The safe changes: two texts with the same key are the same answer. @param {string} text @returns {string} */
export function normalize(text) {
  return String(text ?? "").normalize("NFKC").toLowerCase()
    .replace(/[يىكھ]/g, (c) => SAME[c])
    .replace(/ه\u200c/g, "ە")
    // Letters written as a base letter and a separate small v.
    .replace(/ی\u065a/g, "ێ").replace(/و\u065a/g, "ۆ").replace(/ل\u065a/g, "ڵ").replace(/ر[\u065a\u065b\u0655]/g, "ڕ")
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[٠-٩۰-۹]/g, (c) => String(DIGITS.indexOf(c) % 10))
    .replace(/['’‘`´ʼ]/g, "")
    .replace(/\p{Cf}/gu, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}
/** Is there anything to compare? A text of only signs or emoji has no letters. */
export const hasLetters = (text) => normalize(text) !== "";

/** Letters that are easy to confuse. Never changed by itself: the players are asked. */
const loose = (word) => word.replace(/ڕ/g, "ر").replace(/ڵ/g, "ل").replace(/ۆ/g, "و").replace(/ێ/g, "ی");
const looseEnd = (word) => loose(word).replace(/ە$/, "ه");

const ENGLISH = ["s", "es", "ed", "d", "ing", "er", "ers", "est", "y", "ly", "ish", "ful"];
const KURDISH = ["ەکە", "ەکان", "ەکەی", "ەکانی", "یەکە", "یەکان", "کە", "کان", "ێک", "یەک", "ان", "یان", "مان", "تان", "م", "ت", "ی", "ە", "یە", "دا", "ەوە", "یش", "ش", "انە"];

/** The word without simple endings: "slices" gives slices, slice, slic. @returns {Set<string>} */
export function rootsOf(word) {
  const roots = new Set([word]);
  if (/^[a-z]+$/.test(word)) {
    for (const end of ENGLISH) {
      const root = word.endsWith(end) ? word.slice(0, -end.length) : "";
      if (root.length < 3) continue;
      roots.add(root);
      if (!["s", "ly", "ful"].includes(end)) {
        roots.add(root + "e");
        if (root.length > 3 && root.at(-1) === root.at(-2)) roots.add(root.slice(0, -1));
      }
      if (root.endsWith("i")) roots.add(root.slice(0, -1) + "y");
    }
  } else {
    // Endings can stand together: کتێب, کتێبەکان, کتێبەکانمان.
    for (let step = 0; step < 2; step++) for (const from of [...roots]) for (const end of KURDISH) {
      const root = from.endsWith(end) ? from.slice(0, -end.length) : "";
      if (root.length >= 2) roots.add(root);
    }
  }
  return roots;
}
/** The same word, perhaps with another simple ending. */
export const sameRoot = (a, b) => a === b || rootsOf(a).has(b) || rootsOf(b).has(a);

/** At most one letter is wrong, missing, extra, or two neighbours changed places. */
export function oneLetterOff(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

/**
 * "same": equal after the safe changes. "close": perhaps the same, so ask both players. Otherwise "different".
 * @returns {"same"|"close"|"different"}
 */
export function compare(a, b) {
  const x = normalize(a), y = normalize(b);
  if (!x || !y) return "different";
  if (x === y) return "same";
  const words = (t) => { const w = t.split(" "); return w.length > 1 && /^(the|a|an)$/.test(w[0]) ? w.slice(1) : w; };
  const p = words(x), q = words(y), whole = (w) => w.map(looseEnd).join("");
  if (whole(p) === whole(q)) return "close";
  if (p.length === q.length && p.every((w, i) => looseEnd(w) === looseEnd(q[i]) || sameRoot(w, q[i]) || sameRoot(loose(w), loose(q[i])))) return "close";
  const s = whole(p), t = whole(q);
  return Math.min(s.length, t.length) >= 5 && !/^\d+$/.test(s + t) && oneLetterOff(s, t) ? "close" : "different";
}

/**
 * What a player wrote, made safe to send: one line, no control or direction characters.
 * The invisible joiner stays, because Kurdish keyboards use it inside words.
 * @param {boolean} [lines] keep line breaks, for a story
 */
export function cleanText(text, lines = false) {
  const t = String(text ?? "").normalize("NFC").replace(/\r\n?/g, "\n").replace(lines ? /[^\P{Cc}\n]/gu : /\p{Cc}/gu, " ").replace(/[\p{Co}\p{Cs}\u202a-\u202e\u2066-\u2069\ufeff]/gu, "");
  return (lines ? t.replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n") : t.replace(/\s+/g, " ")).trim();
}
/** Checks a text that arrived from the other player. */
export const isText = (text, max, min = 1, lines = false) => typeof text === "string" && text.length >= min && text.length <= max && cleanText(text, lines) === text;
