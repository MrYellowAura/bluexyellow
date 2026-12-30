/** This device's own username and settings. The same in both versions of the website. */
import { Emitter } from "../shared/emitter.js";

const KEY = "duo-arcade.preferences";
const DEFAULTS = {
  version: 1, name: "", color: null, sound: true, music: false, volume: 0.6,
  reducedMotion: false, textSize: "normal", theme: "auto", quickTexts: []
};

class Preferences extends Emitter {
  constructor() {
    super();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* start with the defaults */ }
    this.values = { ...DEFAULTS, ...(saved && typeof saved === "object" ? saved : null) };
    if (!Array.isArray(this.values.quickTexts)) this.values.quickTexts = [];
  }
  get(key) { return this.values[key]; }
  set(key, value) {
    this.values[key] = value;
    try { localStorage.setItem(KEY, JSON.stringify(this.values)); } catch { /* works until the page closes */ }
    this.emit("change", key, value);
  }
}
export const preferences = new Preferences();
