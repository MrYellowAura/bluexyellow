/** Small helpers to build the page. Text always goes in as text, never as HTML. */

/**
 * h("button.primary", { onclick, title: "x" }, "Text", child)
 * @param {string} tag  tag name, then classes: "div.card.big"
 */
export function h(tag, props = {}, ...children) {
  const [name, ...classes] = tag.split(".");
  const el = document.createElement(name || "div");
  if (classes.length) el.className = classes.join(" ");
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
    else if (key === "class") el.className += " " + value;
    else if (key in el && !["list", "form"].includes(key)) el[key] = value;
    else el.setAttribute(key, value === true ? "" : value);
  }
  add(el, children);
  return el;
}
export function add(el, children) {
  for (const child of [children].flat(3)) if (child !== null && child !== undefined && child !== false) el.append(child);
  return el;
}
/** Replaces everything inside an element. */
export function fill(el, ...children) { el.replaceChildren(); return add(el, children); }

/** A player's name. "auto" shows Kurdish and Arabic names in the right direction. */
export const nameOf = (text, tag = "bdi.name") => h(tag, { dir: "auto" }, text ?? "");

/** A name inside an English sentence. The hidden marks stop a Kurdish or Arabic name from turning the sentence around. */
export const inText = (name) => `\u2068${name}\u2069`;

/**
 * Drawing from this project's own code. NEVER pass anything a player wrote.
 * @param {string} markup complete <svg> element
 */
export function drawing(markup, className = "") {
  const box = document.createElement("template");
  box.innerHTML = markup.trim();
  const svg = box.content.firstElementChild;
  if (className) svg.setAttribute("class", className);
  if (!svg.hasAttribute("aria-label")) svg.setAttribute("aria-hidden", "true");
  return svg;
}

const LINES = {
  chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 9h7M8.5 12h4"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.3"/><circle cx="9" cy="17" r="2.3"/>',
  sound: '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/>',
  mute: '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M16 10l4.5 4.5M20.5 10L16 14.5"/>',
  exit: '<path d="M13 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H13M10 12h10M16.5 8.5L20 12l-3.5 3.5"/>',
  rules: '<path d="M9.2 9.2a2.9 2.9 0 1 1 4.2 2.6c-.9.5-1.4 1-1.4 2.1"/><path d="M12 17.4v.1"/><circle cx="12" cy="12" r="8.7"/>',
  send: '<path d="M4.5 12L20 4.5 15 20l-3.5-6.5z"/><path d="M11.5 13.5L20 4.5"/>',
  smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c1.8 2.6 5.2 2.6 7 0M9 9.5v.6M15 9.5v.6"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
  hand: '<path d="M7.500 12V6.500a1.500 1.500 0 0 1 3 0V11 4.500a1.500 1.500 0 0 1 3 0V11 6a1.500 1.500 0 0 1 3 0v8.500a6 6 0 0 1-6 6c-3 0-4.300-1.500-5.500-4l-1.700-3.400a1.400 1.400 0 0 1 2.400-1.400z"/>',
  swap: '<path d="M4 8.500h14M14.500 5L18 8.500 14.500 12M20 15.500H6M9.500 12L6 15.500 9.500 19"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<path d="M4 9V5.500A1.500 1.500 0 0 1 5.500 4H9M15 4h3.500A1.500 1.500 0 0 1 20 5.500V9M20 15v3.500a1.500 1.500 0 0 1-1.500 1.500H15M9 20H5.500A1.500 1.500 0 0 1 4 18.500V15"/>',
  undo: '<path d="M8 5L4 9l4 4"/><path d="M4 9h9.500a5.500 5.500 0 0 1 0 11H9"/>',
  redo: '<path d="M16 5l4 4-4 4"/><path d="M20 9h-9.500a5.500 5.500 0 0 0 0 11H15"/>',
  save: '<path d="M12 4v11M7.500 11L12 15.500 16.500 11M5 19.500h14"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  people: '<circle cx="8.500" cy="9" r="3.500"/><circle cx="16.500" cy="10" r="2.700"/><path d="M2.500 19.500c.5-4 3-5.500 6-5.500s5.500 1.500 6 5.500M16.500 15c2.700 0 4.500 1.200 5 4"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>'
};
export function icon(name) {
  return drawing(`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${LINES[name]}</svg>`, "icon");
}
export function iconButton(name, label, onclick, props = {}) {
  return h("button.icon-button", { type: "button", title: label, "aria-label": label, onclick, ...props }, icon(name));
}
