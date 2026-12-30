/** Usernames. Used by the website and by server.js, so both agree on who is who. */
export const NAME_MIN = 2;
export const NAME_MAX = 20;

/** Removes hidden control and direction characters and extra spaces. Joiners stay, because Kurdish and Persian need them. */
export function cleanName(text) {
  return String(text ?? "")
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isValidName(text) {
  if (typeof text !== "string" || text.length > 200) return false;
  const name = cleanName(text);
  const length = [...name].length;
  return length >= NAME_MIN && length <= NAME_MAX && /[\p{L}\p{N}]/u.test(name);
}

/** "Miss Blue" and " miss blue " give the same key. */
export function nameKey(text) {
  return cleanName(text).normalize("NFKC").toLowerCase().replace(/[\u200c\u200d]/g, "").replace(/\s+/g, " ").trim();
}
