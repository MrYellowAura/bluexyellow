/** Popcorn on the page: an old cinema at night, and a bowl that becomes alarmingly full. */
import { h, fill, drawing, nameOf } from "../../js/shared/dom.js";
import { createFrame, button, primary, finishBox } from "../../js/shared/text-page.js";
import { other } from "../../js/shared/turns.js";
import { GOAL, POINTS, winnerOf } from "./rules.js";
import { MOST } from "./risk.js";
import { bowl, pieceAt, flight } from "./art.js";

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api), calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduced";
  const STEP = calm ? 260 : 680, them = () => nameOf(api.friend.name), who = (p) => (p === me ? "You" : them());
  let held = null, sent = 0, went = 0, wait = null, moving = [];

  // ---- the bowl ----
  const svg = drawing(bowl(), "pp-svg"), pieces = svg.querySelector(".pp-pieces"), air = svg.querySelector(".pp-air"), glass = svg.querySelector(".pp-bowl");
  const count = h("p.pp-count"), stage = h("div.pp-stage", {}, svg, count);
  /** How full it looks. This comes only from the number of pieces, never from the risk. */
  const full = (n) => { stage.style.setProperty("--full", String(Math.min(1, n / 24))); glass.classList.toggle("pp-uneasy", n > 6); fill(count, h("strong", {}, n), n === 1 ? " piece" : " pieces"); };
  /** Shows the bowl without movement. */
  function still(s) {
    for (const t of moving) clearTimeout(t); moving = []; held = null;
    const over = s.phase === "burst" || s.phase === "end" || s.phase === "over";
    pieces.replaceChildren(); air.replaceChildren();
    for (let i = 0; i < s.bowl; i++) { const p = pieceAt(i); if (over && i >= 4) { spill(p, i); p.classList.add("pp-lying"); air.append(p); } else pieces.append(p); }
    stage.classList.toggle("pp-over", over);
    full(s.bowl);
  }
  function spill(p, i) { const f = flight(i); for (const [k, v] of [["--x", f.x + "px"], ["--y", f.y + "px"], ["--up", -f.up + "px"], ["--turn", f.turn + "deg"], ["--wait", f.wait + "ms"]]) p.style.setProperty(k, v); }
  const then = (ms, work) => moving.push(frame.later(ms, work));
  /** The pieces fall one at a time. Until the last one lies still, the page shows the points from before. */
  function play(last, before) {
    held = before;
    for (let i = 1; i <= last.fell; i++) then(i * STEP - STEP * 0.75, () => {
      const p = pieceAt(last.from + i - 1); p.classList.add("pp-fall"); pieces.append(p);
      then(calm ? 0 : 330, () => { api.sound.play("popcorn", last.from + i); api.sound.play("strain", Math.min(1, (last.from + i) / 24)); full(last.from + i); glass.classList.remove("pp-hit"); void glass.getBoundingClientRect(); glass.classList.add("pp-hit"); });
    });
    // The same short silence after every turn, whether it goes well or not.
    then(last.fell * STEP + 650, () => {
      if (!last.over) { held = null; return draw(); }
      api.sound.play("spill"); stage.classList.add("pp-over");
      [...pieces.children].forEach((p, i) => { if (i < 4) return; spill(p, i); p.classList.remove("pp-fall"); p.classList.add("pp-fly"); air.append(p); });
      then(calm ? 300 : 1500, () => { held = null; api.sound.play(getState().phase === "burst" ? (last.by === me ? "lose" : "found") : winnerOf(getState()) === me ? "win" : "lose"); draw(); });
    });
  }

  // ---- points ----
  const tickets = Object.fromEntries([me, friend].map((p) => { const t = { safe: h("strong"), now: h("span.pp-now"), bar: h("i") }; t.el = h("div.pp-ticket", { class: "pp-of-" + (p === me ? "me" : "them") }, h("span.pp-who", {}, p === me ? "You" : them()), t.safe, h("small", {}, "safe"), t.now, h("span.pp-goal", { "aria-hidden": "true" }, t.bar)); return [p, t]; }));
  const say = h("p.pp-say", { role: "status" }), more = h("p.pp-more"), actions = h("div.pp-actions");
  const box = finishBox(api);
  frame.main.append(h("div.pp-hall", { "aria-hidden": "true" }, h("i"), h("i"), h("b")), h("div.pp-room", {}, h("div.pp-tickets", {}, tickets[me].el, h("span.pp-aim", {}, "first to ", h("strong", {}, GOAL)), tickets[friend].el), stage, h("div.pp-desk", {}, say, more, actions)));

  const add = (k) => { const s = getState(); if (held || frame.paused || s.phase !== "turn" || s.player !== me || sent === s.number || (s.must && k !== 2)) return; sent = s.number; api.sound.play("tap"); api.send("add", { n: s.number, k }); draw(); };
  const ways = [1, 2, 3].map((k) => h("button.pp-add", { type: "button", "aria-label": `Add ${k} ${k === 1 ? "piece" : "pieces"} for ${POINTS[k]} ${k === 1 ? "point" : "points"}`, onclick: () => add(k) }, h("strong", {}, `Add ${k}`), h("span", { "aria-hidden": "true" }, "🍿".repeat(k)), h("small", {}, `+${POINTS[k]} ${k === 1 ? "point" : "points"}`)));
  const trick = button("", () => { const s = getState(); if (held || frame.paused || s.phase !== "turn" || s.player !== me || !s.trick[me]) return; api.sound.play("ticket"); api.send("some", { n: s.number }); }, "pp-trick");
  const waysRow = h("div.pp-ways", {}, ways);

  function draw() {
    const real = getState(), s = held ?? real, round = real.rounds.at(-1);
    for (const p of [me, friend]) {
      const t = tickets[p]; fill(t.safe, s.safe[p]);
      const open = ["land", "turn", "fall"].includes(s.phase);
      fill(t.now, open ? `+${s.now[p]} in danger` : "");
      t.bar.style.width = Math.min(100, s.safe[p] / GOAL * 100) + "%"; t.bar.style.boxShadow = open && s.now[p] ? `${Math.min(GOAL - s.safe[p], s.now[p]) > 0 ? "0 0 0 2px #ffd98a" : "none"}` : "none";
      t.el.classList.toggle("pp-turn", !held && s.player === p && ["land", "turn"].includes(s.phase));
    }
    const mine = !held && s.phase === "turn" && s.player === me, free = mine && sent !== s.number;
    frame.el.dataset.phase = held ? "fall" : s.phase;
    if (held || real.phase === "fall") {
      const by = real.phase === "fall" ? real.player : real.last.by, amount = real.phase === "fall" ? real.amount : real.last.amount, late = real.phase === "fall" ? real.late : real.last.late;
      fill(say, late ? ["Time is over. ", amount === 1 ? "One piece falls" : "Two pieces fall", " in by ", amount === 1 ? "itself" : "themselves", "…"] : [who(by), ` ${by === me ? "add" : "adds"} ${amount}…`]); fill(more);
    } else if (real.phase === "burst" || real.phase === "end") {
      const lost = round.loser === me, got = round.points[other(round.loser)], winner = winnerOf(real);
      fill(say, real.phase === "end" ? (winner === me ? "You win! Enjoy your popcorn." : [them(), " wins. What a mess!"]) : lost ? "It overflowed on your turn!" : ["It overflowed! ", them(), " has to clean up."]);
      fill(more, `Piece ${round.pieces} was too much. `, lost ? ["Your points from this round are gone. ", them(), ` keeps ${got}.`] : `Your ${got} ${got === 1 ? "point is" : "points are"} safe now.`);
    } else {
      fill(say, s.player === me ? (s.must ? ["“You have some!” ", them(), " wants you to add 2."] : "How much do you dare?") : s.player ? [them(), s.must ? " must add 2. You are so kind." : " is choosing…"] : "The cinema opens…");
      fill(more, s.gives ? [s.player === me ? them() : "You", " must add 2 on the next turn."] : !s.bowl && s.round ? "The bowl is empty. The first pieces are always safe." : "");
    }
    // The buttons keep their places, so a quick tap never hits something else.
    const end = !held && real.phase === "end", over = !held && real.phase === "burst", key = end ? "end" : over ? "burst" + real.round : "play";
    if (actions.dataset.key !== key) { actions.dataset.key = key; fill(actions, end ? box.el : over ? primary("Next round", () => { api.sound.play("ready"); api.send("next", { round: getState().round }); }) : [waysRow, trick]); }
    if (end) box.update(real);
    if (over) { actions.firstChild.disabled = real.next[me]; actions.firstChild.textContent = real.next[me] ? "Waiting…" : "Next round"; if (real.next[friend] && !real.next[me]) fill(more, more.textContent, " ", them(), " is ready."); }
    ways.forEach((b, i) => { b.disabled = !free || (s.must && i !== 1); });
    fill(trick, s.trick[me] ? "“You have some!”" : "“You have some!” is used"); trick.disabled = !free || !s.trick[me];
    frame.status(held ? "is watching the bowl" : over || end ? "is here" : real.player === friend ? "is choosing" : "is watching you");
    api.hint(s.round ? `Round ${s.round}. ${mine ? "Add 1, 2 or 3 pieces." : ""}` : "");
    clearTimeout(wait);
    // The next player's clock starts only when the last piece lies still on this page.
    if (!held && real.phase === "land" && real.player === me && went !== real.number && !frame.paused) {
      const early = real.openAt - api.now(), n = real.number, ready = () => { if (getState().number === n && getState().phase === "land" && went !== n) { went = n; api.send("go", { n }); } };
      if (early > 0) wait = frame.later(early, ready); else ready();
    }
  }
  still(getState());

  return {
    el: frame.el, social: frame.social,
    update(before, s, message) {
      if (!message) { sent = went = 0; still(s); } else if (s.last && s.last.n !== before.last?.n) play(s.last, before);
      else if (s.round !== before.round) still(s);
      draw();
    },
    result(s) {
      return { winner: winnerOf(s), verified: s.honest, lines: [{ label: "Safe points", value: `${s.safe.host} : ${s.safe.guest}` }, { label: "Rounds", value: String(s.rounds.length) }, { label: "Fullest bowl", value: `${Math.max(...s.rounds.map((r) => r.pieces))} pieces` }, { label: "Bravest moment", value: `${Math.max(s.biggest.host, s.biggest.guest)} points in danger` }] };
    },
    setPaused(value) { frame.setPaused(value); if (!value) draw(); }, destroy: frame.destroy
  };
}
