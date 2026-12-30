/** Start of the website: chooses the screen, and connects lobby, chat and games to the page. */
import { config } from "../config.js";
import { h, fill, iconButton, icon, inText } from "../shared/dom.js";
import { markPicture, loader, playMeeting, scenery } from "./brand-view.js";
import { who } from "./player-badge.js";
import { preferences } from "../storage/preferences.js";
import { openStorage } from "../storage/index.js";
import { tabMemory } from "../storage/tab-memory.js";
import { cleanCode } from "../shared/random.js";
import { loadManifests } from "../lobby/game-list.js";
import { HostLobby } from "../lobby/lobby-host.js";
import { GuestLobby } from "../lobby/lobby-guest.js";
import { ChatLog } from "../chat/chat-log.js";
import { createChatView } from "../chat/chat-view.js";
import { welcomeScreen } from "./screen-welcome.js";
import { waitingScreen, menuScreen, setupScreen, resultsScreen } from "./screens-lobby.js";
import { GameRunner } from "./game-runner.js";
import { applyPreferences, openSettings } from "./dialogs.js";
import { toast, ask } from "./notices.js";
import { sound } from "../shared/sound.js";

const main = document.getElementById("main");
const bar = { left: document.getElementById("bar-left"), middle: document.getElementById("bar-middle"), right: document.getElementById("bar-right") };
const overlay = document.getElementById("overlay");

let storage, lobby = null, chat = null, chatView = null, runner = null, screen = null, screenKey = "";

function show(key, make) {
  if (screenKey !== key) {
    screenKey = key;
    screen = make();
    main.replaceChildren(screen.el);
    main.scrollTop = 0;
    if (!document.activeElement?.closest(".chat")) screen.el.querySelector("h1")?.focus({ preventScroll: true });
  }
  screen.update?.();
}

// ---- outside a lobby -----------------------------------------------------

function welcome(reason = null, code = cleanCode(/^#join=(.+)$/.exec(location.hash)?.[1])) {
  document.documentElement.dataset.me = preferences.get("color") ?? "";
  fill(bar.left);
  fill(bar.right, iconButton("settings", "Settings", openSettings));
  overlay.hidden = true;
  screenKey = "";
  show("welcome", () => welcomeScreen({
    code: code ?? "", reason,
    onHost: (name, color) => enter(new HostLobby(name, storage, color)),
    onJoin: (name, roomCode) => { screen.busy("Joining…"); enter(new GuestLobby(name, roomCode)); }
  }));
}
const brand = () => h("span.brand", {}, markPicture(), h("span.brand-name", {}, config.name));

// ---- inside a lobby ------------------------------------------------------

function enter(next) {
  lobby = next;
  chat = new ChatLog(lobby);
  lobby.on("change", render);
  lobby.on("connection", render);
  lobby.on("match", startMatch);
  // After a refresh or a lost connection the two have already met.
  let met = lobby.restored, color = null;
  lobby.on("connected", () => {
    if (met) sound.play("join"); else { sound.play("meet"); playMeeting(); }
    met = true;
    render();
  });
  lobby.on("new-guest", () => { met = false; });
  lobby.on("change", () => {
    const mine = lobby?.state?.colors[lobby.role];
    // A swap is a choice of both, so both devices remember it.
    if (color && mine && mine !== color) { preferences.set("color", mine); sound.play("ready"); }
    color = mine ?? color;
  });
  lobby.on("notice", (text) => toast(text === "left" ? `${inText(lobby.friendName)} left the lobby.` : text === "swap-no" ? `${inText(lobby.friendName)} wants to keep the colours.` : text));
  lobby.on("ask-stop", async () => {
    const match = lobby.match;
    if (await ask("Stop this game?", `${inText(lobby.friendName)} would like to stop. This match will not count.`, "Stop game", "Keep playing") && lobby?.match === match) lobby.stopGame();
  });
  lobby.on("closed", leave);
  if (lobby.match) startMatch(lobby.match);
  render();
}

function leave(reason) {
  const { code } = lobby;
  endMatch();
  chatView?.destroy();
  chat.destroy();
  lobby = chat = chatView = null;
  document.body.classList.remove("in-lobby");
  document.querySelectorAll("dialog").forEach((d) => d.close());
  // The code is offered again when joining again makes sense.
  const again = ["left", "no-room", "name", "broker", "blocked", "full", "version-me", "version-host", "bad"].includes(reason);
  welcome(reason, again && code ? code : null);
}

function startMatch(match) {
  endMatch();
  if (!match) return;
  runner = new GameRunner(lobby, match, bar.middle);
}
function endMatch() {
  runner?.destroy();
  runner = null;
}

function render() {
  if (!lobby) return;
  // Before the first answer from the host, the first screen stays.
  if (!lobby.state) {
    if (lobby.joined) return showOverlay(true);
    return;
  }
  const { state } = lobby;
  document.documentElement.dataset.me = state.colors[lobby.role];
  document.body.classList.add("in-lobby");
  document.body.classList.toggle("in-game", state.screen === "match");
  if (!chatView && state.screen !== "waiting") {
    chatView = createChatView(lobby, chat);
    document.body.append(chatView.panel);
  }
  drawBar(state);
  if (state.screen === "waiting") show("waiting", () => waitingScreen(lobby));
  if (state.screen === "menu") show("menu-" + lobby.friendName, () => menuScreen(lobby));
  if (state.screen === "setup") show("setup-" + state.gameId, () => setupScreen(lobby));
  if (state.screen === "match" && runner) show("match-" + state.meta.id, () => runner);
  if (state.screen === "results") show("results-" + JSON.stringify(state.result), () => resultsScreen(lobby, { sendChat: (t) => chat.send(t) }));
  showOverlay(!lobby.online && (lobby.role === "guest" || state.screen === "match"));
}
let barKey = "";
function drawBar(state) {
  const ping = lobby.ping;
  const quality = !lobby.online ? "off" : ping === null || ping < 150 ? "good" : ping < 400 ? "fair" : "poor";
  const key = JSON.stringify([state.screen === "match", lobby.role, !!chatView, lobby.code]);
  if (key !== barKey || !bar.right.childElementCount || !bar.right.querySelector(".signal")) {
    barKey = key;
    fill(bar.left, state.screen === "match" ? null : brand());
    fill(bar.right,
      h("span.signal", { role: "img" }, h("i"), h("i"), h("i"), h("small")),
      state.screen === "match" ? null : [
        iconButton("settings", "Settings", openSettings),
        lobby.role === "host"
          ? h("button.button.end", { type: "button", onclick: endLobby }, icon("exit"), h("span", {}, "End lobby"))
          : h("button.button.end", { type: "button", onclick: leaveLobby }, icon("exit"), h("span", {}, "Leave"))],
      chatView?.button);
  }
  const signal = bar.right.querySelector(".signal");
  signal.dataset.quality = quality;
  signal.querySelector("small").textContent = ping === null ? "" : `${ping} ms`;
  const label = { off: "Not connected", good: "Good connection", fair: "Slow connection", poor: "Very slow connection" }[quality];
  signal.title = label;
  signal.setAttribute("aria-label", label + (ping === null ? "" : `, ${ping} milliseconds`));
}

async function endLobby() {
  if (await ask("End the lobby?", "This disconnects both of you. The chat and the score of this lobby disappear.", "End lobby", "Stay")) lobby?.end?.();
}
async function leaveLobby() {
  if (await ask("Leave the lobby?", "The lobby stays open, and you can join again with the same code.", "Leave", "Stay")) lobby?.leave?.();
}

let overlayKey = "";
function showOverlay(visible) {
  overlay.hidden = !visible;
  const key = visible ? `${lobby.role}-${lobby.state?.screen}-${lobby.problem === "broker"}` : "";
  if (key === overlayKey) return;
  overlayKey = key;
  if (!visible) return void sound.play("join");
  sound.play("lost");
  const isGuest = lobby.role === "guest";
  const inGame = lobby.state?.screen === "match";
  fill(overlay, h("div.overlay-card", { role: "status" },
    loader(),
    h("h2", {}, isGuest ? "Waiting for host…" : ["Waiting for ", who(lobby.color("guest"), lobby.friendName), "…"]),
    h("p", {}, inGame ? "The game is paused. It continues from the same place." : "You return to the lobby automatically."),
    lobby.problem === "broker" && h("p", {}, "The meeting server cannot be reached. Check your internet connection."),
    isGuest ? h("button.button", { type: "button", onclick: leaveLobby }, "Leave lobby")
      : [h("p.quiet", {}, "Room code: ", h("strong", {}, lobby.code)), h("button.button", { type: "button", onclick: () => lobby.stopGame() }, "Stop this game")]));
}

// ---- the page ------------------------------------------------------------

addEventListener("pagehide", () => lobby?.leavePage());
addEventListener("online", () => lobby?.tryNow());
document.addEventListener("visibilitychange", () => { if (!document.hidden) lobby?.tryNow(); });
addEventListener("hashchange", () => { if (!lobby) welcome(); });

document.title = config.name;
document.body.prepend(scenery());
applyPreferences();
[storage] = await Promise.all([openStorage(), loadManifests()]);
const session = tabMemory.get("session");
if (session?.role === "host") enter(new HostLobby(null, storage, null, session));
else if (session?.role === "guest") {
  fill(bar.left, brand());
  enter(new GuestLobby(null, null, session));
} else welcome();
