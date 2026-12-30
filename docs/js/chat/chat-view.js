/** The chat button (always top right) and the chat panel. */
import { h, fill, icon, iconButton, nameOf } from "../shared/dom.js";
import { badge, who } from "../app/player-badge.js";
import { MAX_LENGTH } from "./chat-log.js";
import { preferences } from "../storage/preferences.js";
import { sound } from "../shared/sound.js";

const QUICK = ["Hi!", "Your turn", "Good move!", "Haha", "Wait a moment", "One more?", "Good game!", "Sorry!"];
const MAX_OWN = 6, MAX_OWN_LENGTH = 40;
const EMOJI = [..."😀😂🤣😊😍🥰😘😎🤔😅😭😱😡🥳🤩😴🙈👻👍👎👏🙌🙏💪👀🔥✨🎉🌹"].concat("❤️", "💛", "💙", "💔");
const time = (t) => new Date(t).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

export function createChatView(lobby, log) {
  const count = h("span.unread", { hidden: true });
  const button = h("button.icon-button.chat-button", { type: "button", "aria-expanded": "false", "aria-controls": "chat", onclick: () => toggle() }, icon("chat"), count);
  const list = h("div.chat-list", { role: "log", "aria-live": "polite", tabIndex: 0, "aria-label": "Messages" });
  const typing = h("p.typing", { "aria-live": "off" });
  const quick = h("div.quick", { role: "group", "aria-label": "Quick texts" });
  const emoji = h("div.emoji", { hidden: true, role: "group", "aria-label": "Emoji" }, EMOJI.map((e) => h("button", { type: "button", "aria-label": e, onclick: () => insert(e) }, e)));
  const input = h("textarea.field", { rows: 1, maxLength: MAX_LENGTH, dir: "auto", placeholder: "Write a message", "aria-label": "Message", enterKeyHint: "send",
    oninput: () => { grow(); if (input.value.trim()) log.typing(); },
    onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } } });
  const left = h("small.left");
  const heading = h("strong");
  const panel = h("aside.chat", { id: "chat", hidden: true, "aria-label": "Chat" },
    h("header.chat-head", {}, heading, iconButton("close", "Close chat", () => toggle(false))),
    list, typing, quick, emoji,
    h("form.chat-form", { onsubmit: (e) => { e.preventDefault(); submit(); } },
      iconButton("smile", "Emoji", () => { emoji.hidden = !emoji.hidden; }), input, h("button.icon-button.send", { type: "submit", "aria-label": "Send", title: "Send" }, icon("send"))), left);
  // Typing here must never reach a game.
  for (const event of ["keydown", "keyup", "keypress"]) panel.addEventListener(event, (e) => {
    if (event === "keydown" && e.key === "Escape") toggle(false);
    e.stopPropagation();
  });

  function toggle(open = panel.hidden) {
    panel.hidden = !open;
    document.body.classList.toggle("chat-open", open);
    button.setAttribute("aria-expanded", String(open));
    log.setOpen(open);
    if (open) {
      list.scrollTop = list.scrollHeight;
      // On phones the keyboard would cover the game, so it opens only when the player taps the text field.
      if (matchMedia("(pointer: fine)").matches) input.focus();
    } else button.focus({ preventScroll: true });
  }
  function grow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight + 2, 110) + "px";
    const rest = MAX_LENGTH - input.value.length;
    left.textContent = rest <= 60 ? `${rest} characters left` : "";
  }
  function insert(text) {
    if (input.value.length + text.length > MAX_LENGTH) return;
    input.setRangeText(text, input.selectionStart, input.selectionEnd, "end");
    grow();
  }
  function submit() {
    log.send(input.value);
    input.value = "";
    emoji.hidden = true;
    grow();
  }

  function drawQuick(editing = false) {
    const own = preferences.get("quickTexts");
    const save = (next) => { preferences.set("quickTexts", next); drawQuick(true); };
    if (!editing) {
      return fill(quick, [...own, ...QUICK].map((text) => h("button.quick-text", { type: "button", dir: "auto", onclick: () => log.send(text) }, text)),
        h("button.quick-text.edit", { type: "button", onclick: () => drawQuick(true) }, icon("plus"), "Your own"));
    }
    const field = h("input.field", { maxLength: MAX_OWN_LENGTH, dir: "auto", placeholder: "New quick text", "aria-label": "New quick text" });
    fill(quick, h("form.quick-edit", { onsubmit: (e) => { e.preventDefault(); const text = field.value.trim(); if (text && !own.includes(text)) save([...own, text]); } },
      own.map((text) => h("button.quick-text", { type: "button", dir: "auto", "aria-label": "Remove " + text, onclick: () => save(own.filter((t) => t !== text)) }, text, icon("close"))),
      own.length < MAX_OWN ? h("div.row", {}, field, h("button.button", { type: "submit" }, "Add")) : h("small", {}, `You can have ${MAX_OWN}. Remove one to add another.`),
      h("button.button", { type: "button", onclick: () => drawQuick() }, "Done")));
    if (own.length < MAX_OWN) field.focus();
  }

  let drawn = "";
  function draw() {
    count.hidden = !log.unread;
    count.textContent = log.unread > 99 ? "99+" : String(log.unread);
    const label = log.unread ? `Chat, ${log.unread} new` : "Chat";
    button.title = label;
    button.setAttribute("aria-label", label);
    const key = log.messages.map((m) => m.id).join() + lobby.color("host") + lobby.friendName;
    if (key === drawn && list.childElementCount) return;
    drawn = key;
    fill(heading, "Chat with ", who(lobby.color(lobby.friendRole), lobby.friendName));
    const atEnd = list.scrollHeight - list.scrollTop - list.clientHeight < 60 || log.messages.at(-1)?.from === lobby.role;
    if (!log.messages.length) return fill(list, h("p.chat-empty", {}, "Say hi! Messages disappear when the lobby ends."));
    let group = null, last = null;
    fill(list);
    for (const m of log.messages) {
      // Messages close together are one group with one name and time.
      if (!last || last.from !== m.from || m.at - last.at > 180000) {
        const mine = m.from === lobby.role;
        group = h("div.group." + lobby.color(m.from), { class: mine ? "mine" : "theirs" }, h("p.group-head", {}, badge(lobby.color(m.from)), mine ? "You" : nameOf(lobby.friendName), h("time", {}, time(m.at))));
        list.append(group);
      }
      group.append(h("p.bubble", { dir: "auto" }, m.text));
      last = m;
    }
    if (atEnd) list.scrollTop = list.scrollHeight;
  }

  const stops = [
    log.on("change", draw),
    lobby.on("change", draw),
    log.on("arrived", () => { sound.play("message"); if (panel.hidden) { button.classList.remove("ring"); void button.offsetWidth; button.classList.add("ring"); } }),
    log.on("typing", (yes) => fill(typing, yes && [nameOf(lobby.friendName), " is typing…"]))
  ];
  drawQuick();
  draw();
  return { button, panel, destroy() { stops.forEach((s) => s()); document.body.classList.remove("chat-open"); button.remove(); panel.remove(); } };
}
