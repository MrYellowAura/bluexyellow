/** Values that survive a refresh of this tab, and disappear when it closes. */
const PREFIX = "duo-arcade.";
export const tabMemory = {
  get(key) {
    try { return JSON.parse(sessionStorage.getItem(PREFIX + key)); } catch { return null; }
  },
  set(key, value) {
    try { sessionStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
  },
  remove(key) { try { sessionStorage.removeItem(PREFIX + key); } catch { /* storage is blocked */ } },
  /** Removes every key that begins with this text. */
  clear(start) {
    try {
      for (const key of Object.keys(sessionStorage)) if (key.startsWith(PREFIX + start)) sessionStorage.removeItem(key);
    } catch { /* storage is blocked */ }
  }
};
