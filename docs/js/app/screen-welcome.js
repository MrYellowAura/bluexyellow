/** First screen: username, then host or join. */
import { h, fill } from "../shared/dom.js";
import { config } from "../config.js";
import { preferences } from "../storage/preferences.js";
import { cleanName, isValidName, NAME_MAX } from "../shared/names.js";
import { cleanCode } from "../shared/random.js";
import { ROLES } from "../lobby/colors.js";
import { badge } from "./player-badge.js";
import { bigLogo, loader } from "./brand-view.js";
import { sound } from "../shared/sound.js";

/** Text for every way a lobby can close. */
export const REASONS = {
  "no-room": "There is no lobby with this code. Check the code with your partner.",
  "broker": "The meeting server cannot be reached. Check your internet connection and try again.",
  "blocked": "Your partner was found, but the network blocks the direct connection. Try another Wi-Fi or a phone hotspot. (Owner: see “TURN” in the README.)",
  "unsupported": "This browser cannot make direct connections. Please use a current version of Chrome, Edge, Firefox or Safari.",
  "full": "This lobby is full. Two players are already connected.",
  "name": "Your partner already uses this username. Please choose a different one.",
  "version-me": "Your partner has a newer version of this website. Refresh this page, then join again.",
  "version-host": "Your partner has an older version of this website. Ask them to refresh, then join again.",
  "bad": "The lobby did not accept the connection. Refresh this page and try again.",
  "replaced": "You opened this lobby in another window. Continue there.",
  "ended": "The host ended the lobby. Thanks for playing!",
  "ended-by-me": "You ended the lobby. Thanks for playing!",
  "left": "You left the lobby. You can join again with the same code."
};

export function welcomeScreen({ code = "", reason = null, onHost, onJoin }) {
  const message = h("p.message", { role: "alert", hidden: !reason }, reason ? REASONS[reason] ?? REASONS.bad : "");
  const say = (text, field) => { message.textContent = text; message.hidden = false; field?.focus(); };
  const name = h("input.field.big", { id: "name", autocomplete: "nickname", maxLength: 60, dir: "auto", value: preferences.get("name"), placeholder: "Your name", spellcheck: false });
  const room = h("input.field.big.code-field", { id: "code", autocomplete: "off", autocapitalize: "characters", spellcheck: false, maxLength: 12, value: code, placeholder: "ABC234" });
  const buttons = [];
  let color = preferences.get("color");
  const colors = h("fieldset.roles", {}, h("legend", {}, "Who are you?"), Object.entries(ROLES).map(([id, role]) =>
    h("label.role." + id, {}, h("input", { type: "radio", name: "color", value: id, checked: color === id, onchange: () => { color = id; preferences.set("color", id); document.documentElement.dataset.me = id; sound.play("click"); } }),
      h("span", {}, badge(id), h("strong", {}, role.name), h("small", {}, `${role.who}, ${role.symbol}`)))));

  function go(action) {
    if (!isValidName(name.value)) return say(`Please enter a username with 2 to ${NAME_MAX} characters.`, name);
    const username = cleanName(name.value);
    preferences.set("name", username);
    if (action === "host") {
      if (!color) return say("Choose your colour first: Blue or Yellow.", colors.querySelector("input"));
      return onHost(username, color);
    }
    const clean = cleanCode(room.value);
    if (!clean) return say("A room code has 6 letters or numbers, for example ABC234. It never contains 0, O, 1 or I.", room);
    message.hidden = true;
    onJoin(username, clean);
  }
  const host = h("button.button.primary.big", { type: "button", onclick: () => go("host") }, "Host a lobby");
  const join = h("button.button.big", { type: "submit", class: code ? "primary" : "" }, "Join");
  if (code) host.classList.remove("primary");
  buttons.push(host, join);

  return {
    el: h("section.screen.welcome", {},
      bigLogo(),
      h("p.tagline", {}, config.tagline),
      message,
      h("label.label", { htmlFor: "name" }, "Your username"), name,
      h("div.ways", {},
        h("div.way", {}, h("h2", {}, "Start a lobby"), h("p", {}, "You get a code for your partner, and you choose the games."), colors, host),
        h("form.way", { onsubmit: (e) => { e.preventDefault(); go("join"); } },
          h("h2", {}, "Join your partner"), h("label", { htmlFor: "code" }, "Enter the code from your partner. You get the other colour."), h("div.row", {}, room, join)))),
    busy(text) {
      for (const b of buttons) b.disabled = !!text;
      fill(join, text && loader(), text || "Join");
    }
  };
}
