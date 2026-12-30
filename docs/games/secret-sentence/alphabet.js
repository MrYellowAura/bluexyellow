/** The letters that must be guessed. Another language needs a new entry here, and a setting in manifest.js. */
export const ALPHABETS = {
  en: {
    letters: [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
    /** Rows of a keyboard, for wide screens. */
    rows: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"],
    /** Makes typed text comparable: é becomes e, and curly quotes become straight. */
    clean: (text) => String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...").replace(/\s+/g, " ").trim(),
    upper: (text) => text.toUpperCase(),
    /** Signs and numbers that are shown from the start. */
    open: /[0-9 .,!?'"\-:;()&+%#@/*=$]/
  }
};
export const ALPHABET = ALPHABETS.en;
