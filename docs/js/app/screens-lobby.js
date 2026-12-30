/** Waiting room, menu, game setup and results. Each screen has { el, update() }. */
import { h, fill, icon, nameOf } from "../shared/dom.js";
import { config } from "../config.js";
import { allManifests, manifests } from "../lobby/game-list.js";
import { describeSetting, optionLabel, optionValue, isValidSetting } from "../shared/settings.js";
import { badge, string, who } from "./player-badge.js";
import { ROLES } from "../lobby/colors.js";
import { copyText, toast } from "./notices.js";
import { openProfile, openRules } from "./dialogs.js";
import { sound } from "../shared/sound.js";

const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

/**
 * Rebuilds a part of the page only when its information changed. The connection reports every second,
 * and rebuilding then would swallow clicks. The focused button stays focused.
 */
function onChange(read, draw) {
  let last = "";
  return () => {
    const key = JSON.stringify(read());
    if (key === last) return;
    last = key;
    const buttons = () => [...document.querySelectorAll("#main button")];
    const place = buttons().indexOf(document.activeElement);
    draw();
    if (place >= 0 && document.activeElement === document.body) buttons()[place]?.focus({ preventScroll: true });
  };
}

/** The invite must open the public website, because the friend cannot reach the owner's laptop. */
export function inviteLink(code) {
  const address = config.publicUrl || (isLocal ? "" : location.origin + location.pathname);
  return address ? `${address}#join=${code}` : null;
}

function codeBox(lobby) {
  const link = inviteLink(lobby.code);
  return h("div.code-box", {},
    h("p.quiet", {}, "Room code"),
    h("p.code", { "aria-label": [...lobby.code].join(" ") }, lobby.code),
    h("div.row.center", {},
      h("button.button", { type: "button", onclick: () => copyText(lobby.code, "Code copied") }, icon("copy"), "Copy code"),
      link && h("button.button.primary", { type: "button", onclick: () => copyText(link, "Invite link copied") }, icon("link"), "Copy invite link")),
    !link && h("p.quiet", {}, "For an invite link, add your GitHub Pages address as publicUrl in docs/js/config.js. The code works without it."));
}

export function waitingScreen(lobby) {
  const status = h("p", { role: "status" });
  const box = h("div");
  let shown = null;
  return {
    el: h("section.screen.waiting", {},
      h("div.meeting.waving", { "aria-hidden": "true" }, badge(lobby.color("host")), string(false), badge(lobby.color("guest"))),
      h("h1", { tabIndex: -1 }, "Invite your partner"),
      h("p.lead", {}, "You are ", who(lobby.color("host"), ROLES[lobby.color("host")].name), ". Your partner will be ", who(lobby.color("guest"), ROLES[lobby.color("guest")].name), "."), box, status),
    update() {
      if (shown !== lobby.code) fill(box, codeBox(lobby));
      shown = lobby.code;
      status.textContent = lobby.brokerOnline === false
        ? "The meeting server cannot be reached right now. Trying again…"
        : lobby.brokerOnline ? "Your lobby is open. Waiting for your partner…" : "Opening your lobby…";
    }
  };
}

function playerCard(lobby, role) {
  const mine = role === lobby.role;
  const name = lobby.state.names[role];
  const online = mine || lobby.online;
  const profile = mine ? lobby.myProfile : lobby.friendProfile;
  const summary = profile ? (profile.matches ? `${profile.wins} won of ${profile.matches} played` : "First visit") : mine ? "" : "Your record";
  const color = lobby.color(role);
  return h("button.player." + color, { type: "button", onclick: () => openProfile(name, profile, {
    against: mine ? null : lobby.against, rival: name, label: lobby.state.saving.label + ".", color }) },
    badge(color, { online }),
    h("span.player-text", {}, h("strong", {}, nameOf(name), mine ? " (you)" : ""), h("small", {}, online ? summary : "Not connected")));
}

/** Ask for a swap, wait for the answer, or answer. */
function swapBox(lobby) {
  const { swap, colors } = lobby.state;
  const act = (what) => () => { sound.play("click"); lobby.swap(what); };
  const button = (text, what, primary) => h("button.button", { type: "button", disabled: !lobby.online, class: primary ? "primary" : "", onclick: act(what) }, text);
  if (swap === lobby.friendRole) {
    const next = colors[lobby.friendRole];
    return h("div.swap.asked", { role: "status" }, h("p", {}, who(next, lobby.friendName), " would like to swap colours. You would be ", who(next, ROLES[next].name), "."), h("div.row.center", {}, button("Swap colours", "yes", true), button("Keep mine", "no")));
  }
  if (swap === lobby.role) return h("div.swap", { role: "status" }, h("p", {}, "You asked ", nameOf(lobby.friendName), " to swap colours."), button("Never mind", "cancel"));
  return h("div.swap", {}, h("button.button.quiet-button", { type: "button", disabled: !lobby.online, onclick: act("ask") }, icon("swap"), "Ask to swap colours"));
}

export function menuScreen(lobby) {
  const isHost = lobby.role === "host";
  const players = h("div.players"), swap = h("div"), note = h("div"), lead = h("p.lead"), cards = h("div.cards"), foot = h("p.quiet.center");
  return {
    el: h("section.screen.menu", {}, players, swap, note,
      h("h1", { tabIndex: -1 }, isHost ? "Choose a game" : "Games"),
      lead,
      cards, foot),
    update: onChange(() => [lobby.state, lobby.online, lobby.guestLeft, lobby.code, lobby.myProfile, lobby.friendProfile], () => {
      const { state } = lobby;
      const { host, guest, draws, team } = state.score;
      const [mine, theirs] = isHost ? [host, guest] : [guest, host];
      fill(players, playerCard(lobby, lobby.role),
        h("div.score", {}, string(lobby.online),
          h("strong", { "aria-label": `Score in this lobby: you ${mine}, your partner ${theirs}` }, `${mine} : ${theirs}`),
          h("small", {}, [draws && `${draws} draws`, team && `${team} together`].filter(Boolean).join(", ") || "this lobby")),
        playerCard(lobby, lobby.friendRole));
      fill(swap, swapBox(lobby));
      fill(lead, isHost ? "You pick, and you both play." : [who(lobby.color("host"), lobby.friendName), " picks the game. Press Suggest to show what you want."]);
      fill(note, isHost && !lobby.online && h("div.notice-box", {},
        h("p", {}, nameOf(lobby.friendName), lobby.guestLeft ? " left." : " lost the connection.", " The lobby stays open. They can join again with this code."), codeBox(lobby)));
      fill(cards, allManifests().map((m) => {
        const suggested = state.suggestion === m.id;
        const card = [
          h("img.card-art", { src: m.cardUrl, alt: "", width: 400, height: 260 }),
          h("span.card-text", {}, h("strong.card-name", {}, m.name), h("span", {}, m.description),
            h("span.tags", {}, h("span.tag", {}, { turns: "Take turns", live: "Live", creative: "Creative" }[m.type]), h("span.tag", {}, `${m.minutes[0]}–${m.minutes[1]} min`)))];
        if (isHost) return h("button.card", { type: "button", disabled: !lobby.online, onclick: () => { sound.play("click"); lobby.selectGame(m.id); } }, card,
          suggested && h("span.suggested." + lobby.color("guest"), {}, badge(lobby.color("guest")), h("span", {}, nameOf(lobby.friendName), " wants this")));
        return h("div.card", {}, card, h("button.button.suggest", { type: "button", "aria-pressed": String(suggested), class: suggested ? "primary" : "",
          onclick: () => { sound.play("click"); lobby.suggest(m.id); } }, icon("hand"), suggested ? "Suggested" : "Suggest"));
      }));
      foot.textContent = state.saving.label + (state.saving.on ? ": results are kept on the host's laptop." : ": results are forgotten when the lobby ends.");
    })
  };
}

export function setupScreen(lobby) {
  const isHost = lobby.role === "host";
  const manifest = manifests.get(lobby.state.gameId);
  const updates = [];

  function control(s) {
    const id = "set-" + s.id;
    const help = s.help && h("small", {}, s.help);
    if (!isHost) {
      const value = h("strong.live-value"), small = s.options?.some((o) => o.picture) && h("img.live-picture", { alt: "", width: 240, height: 160 });
      updates.push((v) => {
        const text = describeSetting(s, v[s.id]);
        if (value.textContent && value.textContent !== text) { value.classList.remove("changed"); void value.offsetWidth; value.classList.add("changed"); }
        value.textContent = text;
        if (small) small.src = manifest.pictureUrl(s.options.find((o) => optionValue(o) === v[s.id]).picture);
      });
      return h("div.setting", {}, h("span", {}, s.label, help), small, value);
    }
    if (s.type === "toggle") {
      const input = h("input.switch", { type: "checkbox", role: "switch", id, onchange: () => { sound.play("click"); lobby.changeSetting(s.id, input.checked); } });
      updates.push((v) => { input.checked = v[s.id]; });
      return h("label.setting", {}, h("span", {}, s.label, help), input);
    }
    const radios = s.options.map((o) => {
      const input = h("input", { type: "radio", name: id, onchange: () => { sound.play("click"); lobby.changeSetting(s.id, optionValue(o)); } });
      return { value: optionValue(o), input, group: o.group, el: h("label.choice", { class: o.picture ? "with-picture" : "" }, input, h("span", {}, o.picture && h("img", { src: manifest.pictureUrl(o.picture), alt: "", width: 240, height: 160, loading: "lazy" }), optionLabel(o))) };
    });
    let custom = null;
    if (s.custom) {
      const { min, max, label } = s.custom;
      const warning = h("small.warning", { role: "alert" });
      const radio = h("input", { type: "radio", name: id, onchange: () => { box.hidden = false; number.focus(); save(); } });
      const number = h("input.field", { type: "text", inputMode: "numeric", maxLength: 13, "aria-label": s.label, placeholder: `${optionLabel(min)} to ${optionLabel(max)}`, oninput: () => save() });
      const save = () => {
        const value = Number(number.value.replace(/[\s,.]/g, "") || NaN);
        const ok = isValidSetting(s, value);
        warning.textContent = ok || !number.value ? "" : `Choose a number from ${optionLabel(min)} to ${optionLabel(max)}.`;
        // Ready only counts for settings that are really chosen.
        if (ok) lobby.changeSetting(s.id, value);
        custom.valid = ok;
        update();
      };
      const box = h("div.custom", { hidden: true }, number, warning);
      custom = { radio, number, box, valid: true, el: h("label.choice", {}, radio, h("span", {}, label)) };
    }
    updates.push((v) => {
      const typing = custom && custom.radio.checked && (document.activeElement === custom.number || !custom.valid);
      const found = radios.find((r) => r.value === v[s.id]);
      if (typing) return;
      if (found) { found.input.checked = true; if (custom) { custom.box.hidden = true; custom.valid = true; } }
      else if (custom) { custom.radio.checked = true; custom.box.hidden = false; custom.number.value = String(v[s.id]); }
    });
    controls.push(() => !custom || !custom.radio.checked || custom.valid);
    const groups = [...new Set(radios.map((r) => r.group))];
    if (groups.length > 1) return h("fieldset.setting", {}, h("legend", {}, s.label), help, h("div.choice-groups", { tabIndex: 0, role: "group", "aria-label": s.label },
      groups.map((g) => h("div", {}, h("h3", {}, g), h("div.choices", {}, radios.filter((r) => r.group === g).map((r) => r.el))))));
    return h("fieldset.setting", {}, h("legend", {}, s.label), h("div.choices", {}, radios.map((r) => r.el), custom?.el), custom?.box, help);
  }
  const controls = [];
  const settings = h("div.settings", {}, manifest.settings.map(control));
  const readyList = h("div.ready-list", { role: "status" });
  const button = h("button.button.primary.big", { type: "button", onclick: () => { sound.play("ready"); lobby.setReady(!lobby.state.ready[lobby.role]); } });

  function update() {
    const { state } = lobby;
    if (!state?.settings) return;
    for (const set of updates) set(state.settings);
    const mine = state.ready[lobby.role];
    fill(button, badge(state.colors[lobby.role]), mine ? "Not ready" : "Ready");
    button.classList.toggle("primary", !mine);
    button.disabled = !lobby.online || !controls.every((ok) => ok());
    fill(readyList, [lobby.role, lobby.friendRole].map((role) => h("span.ready." + state.colors[role], { class: state.ready[role] ? "yes" : "" },
      badge(state.colors[role], { online: role === lobby.role || lobby.online }), nameOf(state.names[role]), state.ready[role] ? icon("check") : null,
      h("small", {}, state.ready[role] ? "Ready" : role !== lobby.role && !lobby.online ? "Not connected" : "Not ready"))));
  }
  return {
    el: h("section.screen.setup", {},
      isHost && h("button.button.quiet-button", { type: "button", onclick: () => lobby.backToMenu() }, icon("back"), "Back to games"),
      h("div.setup-grid", {},
        h("div", {}, h("img.card-art", { src: manifest.cardUrl, alt: "", width: 400, height: 260 }),
          h("h1", { tabIndex: -1 }, manifest.name), h("p", {}, manifest.description),
          h("button.button", { type: "button", onclick: () => openRules(manifest) }, icon("rules"), "How to play")),
        h("div.panel", {}, h("h2", {}, isHost ? "Settings" : ["Settings chosen by ", who(lobby.color("host"), lobby.friendName)]), settings, readyList, button,
          h("p.quiet", {}, "The game starts when both of you are ready.")))),
    update
  };
}

export function resultsScreen(lobby, { sendChat }) {
  const { result } = lobby.state;
  const manifest = manifests.get(result.gameId);
  const isHost = lobby.role === "host";
  const won = result.winner === lobby.role;
  const title = !result.verified ? "This match could not be verified"
    : result.kind === "team" ? "You did it together!"
    : result.winner === null ? "It is a draw!"
    : won ? "You win!" : [who(lobby.color(lobby.friendRole), lobby.friendName), " wins!"];
  const score = h("strong.big-score"), actions = h("div.row.center.wrap");
  if (result.verified) sound.play(result.kind === "team" || won ? "win" : "lose");
  let state = null;
  const pictures = lobby.pictures?.game === result.gameId ? lobby.pictures.list : [];
  return {
    el: h("section.screen.results", { class: result.verified && (won || result.kind === "team") ? "happy" : "" },
      h("div.meeting", { "aria-hidden": "true" }, badge(lobby.color("host")), string(true), badge(lobby.color("guest"))),
      h("h1", { tabIndex: -1 }, title),
      !result.verified && h("p.lead", {}, "The answers and the revealed secrets do not match, so this result does not count."),
      pictures.length > 0 && h("div.result-pictures", {}, pictures.map((p) => h("figure", {}, h("img", { src: p.src, alt: p.label }), h("figcaption", { dir: "auto" }, p.label)))),
      h("dl.result-lines", {}, result.lines.map((l) => h("div", {}, h("dt", {}, l.label), h("dd", { dir: "auto" }, l.value)))),
      result.verified && h("p", {}, result.kind === "team" ? "Finished together in this lobby: " : "Score in this lobby: ", score),
      actions,
      h("p.quiet", {}, `${manifest.name}. ${lobby.state.saving.label}.`)),
    update() {
      const { score: s } = lobby.state;
      score.textContent = result.kind === "team" ? String(s.team) : isHost ? `${s.host} : ${s.guest}` : `${s.guest} : ${s.host}`;
      if (state === lobby.online) return;
      state = lobby.online;
      const button = (text, onclick, primary) => h("button.button", { type: "button", disabled: !lobby.online && primary, class: primary ? "primary" : "", onclick }, text);
      fill(actions, isHost
        ? [button("Play again", () => lobby.playAgain(), true), button("Change settings", () => lobby.changeSettings()), button("Back to games", () => lobby.backToMenu())]
        : [h("p", {}, who(lobby.color("host"), lobby.friendName), " chooses what happens next."), button("Ask for one more", (e) => { sendChat("One more?"); toast("Sent: One more?"); e.target.disabled = true; }, true)]);
    }
  };
}
