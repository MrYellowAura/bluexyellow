/**
 * The strict parrot: is this clue allowed? It runs only on the describer's device, before anything is sent.
 * It cannot catch everything, for example a direct translation. For that the guesser has "Cheeky!".
 */
import { normalize, rootsOf, sameRoot } from "../../js/shared/text.js";

const SMALL = new Set(["a", "an", "the", "of", "in", "at", "on", "with", "and", "to", "that", "who", "his", "my", "by", "for", "over", "up", "after", "between", "made", "too", "many"]);
const LOOKS = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "€": "e" };
const loose = (w) => w.replace(/ڕ/g, "ر").replace(/ڵ/g, "ل").replace(/ۆ/g, "و").replace(/ێ/g, "ی");
const words = (text, change = (t) => t) => change(normalize(text)).split(" ").filter(Boolean);
/** "p1zz4" is read as "pizza", but "3 cups" stays. */
const readable = (text) => text.replace(/\S+/g, (w) => (/\p{L}/u.test(w) ? w.replace(/[013457@$€]/g, (c) => LOOKS[c]) : w));
const squeezed = (w) => w.replace(/(.)\1+/gu, "$1");
/** How many emojis? A family or a flag counts as one. */
export const emojisIn = (text) => [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text)].filter((s) => /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(s.segment)).length;

const same = (token, word) => {
  if (sameRoot(token, word)) return true;
  // "slices" and "slicing" have the same root.
  if (word.length >= 4 && [...rootsOf(token)].some((r) => r.length >= 4 && rootsOf(word).has(r))) return true;
  if (/(.)\1\1/u.test(token) && word.length > 2 && squeezed(token) === squeezed(word)) return true;
  return word.length >= 5 && token.startsWith(word);
};
/** Is this word somewhere in the clue, also with spaces or signs between the letters? */
function has(tokens, word) {
  if (tokens.some((t) => same(t, word))) return true;
  for (let i = 0; i < tokens.length; i++) {
    let text = tokens[i], single = tokens[i].length === 1;
    for (let k = i + 1; k < tokens.length && text.length < word.length + 3; k++) {
      text += tokens[k]; single &&= tokens[k].length === 1;
      // Pieces of a word, or its letters one by one.
      if ((word.length >= 4 || single) && word.length >= 3 && sameRoot(text, word)) return true;
    }
  }
  return false;
}
const hasPhrase = (tokens, phrase) => (phrase.length === 1 && has(tokens, phrase[0])) || tokens.some((_, i) => phrase.every((w, k) => tokens[i + k] && same(tokens[i + k], w))) || (phrase.length > 1 && has(tokens, phrase.join("")));

const COUNTS = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) ?letters?\b|\b(first|last|second|next) letter|\b(starts?|begins?|ends?) with (an? |the )?(letter )?[a-z]\b|\bspell(ed|ing|s)?\b/;
const COUNTS_KU = /\d+ ?پیت|پیتی یەکەم/;

/**
 * @param {string} clue @param {{word:string,no:string[]}} card @param {boolean} emojis
 * @returns {{why:"word"|"letters"|"emoji", word?:string}|null} null when the clue is fine
 */
export function squawk(clue, card, emojis = true) {
  const count = emojisIn(clue);
  if (count > (emojis ? 2 : 0)) return { why: "emoji" };
  const plain = normalize(clue);
  if (COUNTS.test(plain) || COUNTS_KU.test(plain)) return { why: "letters" };
  // Kurdish letters that are easy to confuse count as the same here. The endings need the exact letters, so both ways are tried.
  for (const change of [(t) => t, loose]) for (const tokens of [words(clue, change), words(readable(clue), change)]) {
    // Every important part of the secret is forbidden: for "A penguin at a wedding" also "penguin".
    const secret = words(card.word, change), parts = secret.filter((w) => !SMALL.has(w) || secret.length === 1);
    if (parts.some((w) => has(tokens, w)) || hasPhrase(tokens, secret)) return { why: "word", word: card.word };
    for (const no of card.no) if (hasPhrase(tokens, words(no, change))) return { why: "word", word: no };
  }
  return null;
}
