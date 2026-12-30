/**
 * Game settings described in a manifest.
 * @typedef {{
 *   id:string, label:string, help?:string, type:"choice"|"toggle", default:any,
 *   options?:Array<number|string|{value:number|string,label:string,group?:string,picture?:string}>,
 *   custom?:{min:number,max:number,label:string}
 * }} Setting   group: options with the same group stand together. picture: a small picture, as a path in the folder of the game
 */
export const optionValue = (o) => (typeof o === "object" ? o.value : o);
export const optionLabel = (o) => (typeof o === "object" ? o.label : typeof o === "number" ? o.toLocaleString("en-US") : o);

export function defaultSettings(manifest) {
  return Object.fromEntries(manifest.settings.map((s) => [s.id, s.default]));
}

/** "winner" or "team". A game with both kinds has a function of its settings. */
export const resultKind = (manifest, settings) => (typeof manifest.result === "function" ? manifest.result(settings) : manifest.result);

/** @param {Setting} setting */
export function isValidSetting(setting, value) {
  if (setting.type === "toggle") return typeof value === "boolean";
  if (setting.options.some((o) => optionValue(o) === value)) return true;
  return !!setting.custom && Number.isSafeInteger(value) && value >= setting.custom.min && value <= setting.custom.max;
}

/** Both devices check the settings before a match. */
export function areValidSettings(manifest, settings) {
  return !!settings && typeof settings === "object"
    && Object.keys(settings).length === manifest.settings.length
    && manifest.settings.every((s) => Object.hasOwn(settings, s.id) && isValidSetting(s, settings[s.id]));
}

export function describeSetting(setting, value) {
  if (setting.type === "toggle") return value ? "On" : "Off";
  const found = setting.options.find((o) => optionValue(o) === value);
  return found === undefined ? optionLabel(value) : optionLabel(found);
}
