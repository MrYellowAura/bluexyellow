/** Rock Paper Scissors on top of any game. The rules are in shared/rps.js. */
import { h, fill, drawing, nameOf } from "../shared/dom.js";
import { CHOICES, COUNTDOWN_MS, CHOOSE_MS, SHOW_MS, chooseFrom, chooseUntil } from "../shared/rps.js";
import { sound } from "../shared/sound.js";

const HANDS = {
  rock: '<path class="skin" d="M24 62c-6-14-2-32 12-37 6-8 20-8 25-1 9-3 18 3 17 12 6 5 7 14 2 20 0 13-10 22-26 22-14 0-25-5-30-16z"/><path d="M42 27c-3 6-3 12 0 17M59 26c-3 6-3 12-1 18M75 37c-4 3-6 7-5 12M30 56c8-6 20-8 28-4"/>',
  paper: '<path class="skin" d="M30 88c-6-10-14-20-19-29-3-6 4-10 8-5l10 12-5-38c-1-7 8-8 10-1l5 28 1-34c0-7 10-7 10 0l2 34 8-29c2-6 11-4 9 3l-7 34 10-13c4-5 11 0 8 6-6 12-12 24-20 32z"/><path d="M34 66c8-4 18-4 26 1"/>',
  scissors: '<path class="skin" d="M32 88c-8-8-12-20-9-29 2-6 8-9 14-8L24 18c-2-7 7-10 10-3l15 34 12-35c3-7 12-3 10 4L60 54c10 0 16 6 15 14-1 10-7 17-14 20z"/><path d="M37 51c5 2 8 6 9 11M60 54c-6 0-10 3-12 8M34 68c6-2 12 0 14 5"/>'
};
const hand = (choice) => drawing(`<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${HANDS[choice]}</svg>`, "hand");
const TITLE = { rock: "Rock", paper: "Paper", scissors: "Scissors" };

export function createRpsView(match, names) {
  const title = h("h2"), sub = h("p"), middle = h("div.rps-middle"), bar = h("i"), time = h("div.rps-time", {}, bar);
  const el = h("div.rps", { hidden: true, role: "group", "aria-label": "Rock Paper Scissors" }, h("div.rps-card", {}, title, sub, middle, time));
  const friend = match.me === "host" ? "guest" : "host";
  let shown = "", lastCount = 0;

  const duel = (round) => h("div.duel", {},
    h("figure", {}, hand(round[match.me]), h("figcaption", {}, "You: " + TITLE[round[match.me]])),
    h("span.versus", { "aria-hidden": "true" }, "×"),
    h("figure.friend", {}, hand(round[friend]), h("figcaption", {}, nameOf(names[friend]), ": " + TITLE[round[friend]])));

  /** Called often; it only touches the page when something changed. */
  function update() {
    const rps = match.core.rps;
    const now = match.now();
    const last = rps?.history.at(-1);
    const deciding = rps && !rps.winner;
    const showing = rps?.winner && !rps.preset && now < rps.decidedAt + SHOW_MS;
    el.hidden = !(deciding || showing);
    if (el.hidden) { shown = ""; return; }

    // After a draw, startAt lies in the future while the two hands are shown.
    const isDraw = deciding && last && now < rps.startAt;
    const count = Math.ceil((chooseFrom(rps) - now) / 1000);
    const chosen = match.myRpsChoice;
    const friendReady = !!rps.locks[friend];
    const stage = showing ? "winner" : isDraw ? "draw" : count > 0 ? "count" + Math.min(count, 3) : `choose-${chosen}-${friendReady}`;
    const key = `${rps.round}-${stage}`;
    time.hidden = !stage.startsWith("choose");
    if (!time.hidden) bar.style.width = Math.max(0, Math.min(100, ((chooseUntil(rps) - now) / CHOOSE_MS) * 100)) + "%";
    if (key === shown) return;
    shown = key;

    if (showing) {
      const won = rps.winner === match.me;
      sound.play(won ? "win" : "whoosh");
      fill(title, won ? "You start!" : [nameOf(names[friend]), " starts!"]);
      sub.textContent = "";
      fill(middle, rps.broken ? null : duel(last));
    } else if (isDraw) {
      sound.play("whoosh");
      title.textContent = "A draw!";
      sub.textContent = "Once more…";
      fill(middle, duel(last));
    } else if (count > 0) {
      if (lastCount !== count) sound.play("count");
      lastCount = count;
      title.textContent = "Who starts?";
      sub.textContent = "Rock, paper, scissors. Get ready!";
      fill(middle, h("div.count", {}, Math.min(count, COUNTDOWN_MS / 1000)));
    } else {
      title.textContent = chosen ? "Locked in!" : "Choose now!";
      fill(sub, nameOf(names[friend]), friendReady ? " is ready." : " is choosing…");
      fill(middle, h("div.hands", {}, CHOICES.map((c) => h("button.hand-button", { type: "button", disabled: !!chosen, class: chosen === c ? "chosen" : "",
        "aria-pressed": String(chosen === c), onclick: () => { sound.play("click"); match.chooseRps(c); update(); } }, hand(c), TITLE[c]))));
      if (!chosen && !document.activeElement?.closest(".chat")) middle.querySelector("button").focus({ preventScroll: true });
    }
  }
  return { el, update };
}
