/** Settings, player history and rules. */
import { h, nameOf } from "../shared/dom.js";
import { badge } from "./player-badge.js";
import { ROLES } from "../lobby/colors.js";
import { openDialog } from "./notices.js";
import { preferences } from "../storage/preferences.js";
import { sound } from "../shared/sound.js";
import { manifests } from "../lobby/game-list.js";

export function applyPreferences() {
  const root = document.documentElement;
  root.dataset.theme = preferences.get("theme");
  root.dataset.text = preferences.get("textSize");
  root.dataset.motion = preferences.get("reducedMotion") ? "reduced" : "full";
}

function toggle(label, key) {
  return h("label.setting", {}, h("span", {}, label),
    h("input.switch", { type: "checkbox", role: "switch", checked: preferences.get(key), onchange: (e) => {
      preferences.set(key, e.target.checked); applyPreferences(); sound.play("click");
    } }));
}
function pick(label, key, options) {
  return h("fieldset.setting", {}, h("legend", {}, label), h("div.choices", {}, Object.entries(options).map(([value, text]) =>
    h("label.choice", {}, h("input", { type: "radio", name: "pref-" + key, value, checked: preferences.get(key) === value,
      onchange: () => { preferences.set(key, value); applyPreferences(); } }), h("span", {}, text)))));
}

export function openSettings() {
  openDialog("Settings", [
    toggle("Sounds", "sound"),
    toggle("Music", "music"),
    h("label.setting", {}, h("span", {}, "Volume"), h("input", { type: "range", min: 0, max: 1, step: 0.05, value: preferences.get("volume"),
      oninput: (e) => preferences.set("volume", Number(e.target.value)), onchange: () => sound.play("ready") })),
    toggle("Less movement", "reducedMotion"),
    pick("Text size", "textSize", { normal: "Normal", large: "Large", larger: "Larger" }),
    pick("Colours", "theme", { auto: "Like my device", light: "Light", dark: "Dark" })
  ], { className: "small" });
}

export function openRules(manifest) {
  openDialog("How to play " + manifest.name, h("ol.how-to", {}, manifest.howTo.map((line) => h("li", {}, line))), { className: "small" });
}

const date = (t) => new Date(t).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
const line = (c) => [
  h("td", {}, c.matches), h("td", {}, c.wins), h("td", {}, c.losses), h("td", {}, c.draws), h("td", {}, c.team)];
const table = (title, rows) => rows.length ? h("div.table-box", {}, h("table", {},
  h("thead", {}, h("tr", {}, h("th", {}, title), ["Played", "Won", "Lost", "Draws", "Team"].map((t) => h("th", {}, t)))),
  h("tbody", {}, rows.map(([name, counts]) => h("tr", {}, h("th", {}, nameOf(name)), line(counts)))))) : null;

/** @param {import("../shared/stats.js").Profile|null} profile complete history, or null when we only know the shared record */
export function openProfile(name, profile, { against = null, rival = "", label = "", color } = {}) {
  const { name: colour, symbol } = ROLES[color];
  const body = [h("p.role-line." + color, {}, badge(color), `${colour} with the ${symbol} in this lobby`)];
  if (profile) {
    body.push(
      h("dl.stats", {}, [["Played", profile.matches], ["Won", profile.wins], ["Lost", profile.losses], ["Draws", profile.draws], ["Team games", profile.team], ["Best win streak", profile.bestStreak]]
        .map(([t, v]) => h("div", {}, h("dt", {}, t), h("dd", {}, v)))),
      table("Game", Object.entries(profile.games).map(([id, c]) => [manifests.get(id)?.name ?? id, c])),
      table("Against", Object.values(profile.opponents).map((c) => [c.name, c])),
      h("p.quiet", {}, `First visit ${date(profile.firstVisit)}. Last visit ${date(profile.lastVisit)}. ${label}`));
  } else if (against) {
    body.push(h("p", {}, "Your matches together:"), table("Against", [[rival, against]]),
      h("p.quiet", {}, "Only the player and the host can see a complete history."));
  } else body.push(h("p", {}, "No history yet."));
  openDialog(name, body, { className: "profile " + color });
}
