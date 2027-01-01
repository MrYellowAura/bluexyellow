/** Who's More Likely on the page: a glossy quiz show with two little thrones. */
import { h, fill, drawing, nameOf } from "../../js/shared/dom.js";
import { createFrame, button, primary, finishBox } from "../../js/shared/text-page.js";
import { label, agreed, agreements, crowns } from "./rules.js";
import { STATEMENTS } from "./statements.js";
import { LINES } from "./lines.js";
import { throne, crown } from "./art.js";

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api), them = () => nameOf(api.friend.name);
  let sent = 0, left = 0;
  frame.el.prepend(h("div.ml-studio", { "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i"), h("b")));

  // ---- the same stage for voting and for the answer, so nothing jumps ----
  const number = h("p.ml-number"), text = h("h2.ml-text"), line = h("p.ml-line", { role: "status" }), actions = h("div.tg-row.ml-actions");
  const seats = Object.fromEntries([me, friend].map((p) => {
    const s = { crowns: h("span.ml-crowns"), votes: h("span.ml-votes") };
    s.el = h("button.ml-seat", { type: "button", class: "ml-" + api.colors[p], onclick: () => vote(p) }, h("span.ml-top", {}, drawing(crown())), drawing(throne(api.colors[p])), h("strong", {}, p === me ? "Me" : "You"), h("span.ml-name", {}, nameOf(p === me ? api.me.name : api.friend.name), s.crowns), s.votes);
    return [p, s];
  }));
  const stage = h("div.ml-room", {}, h("div.ml-card", {}, number, h("p.ml-who", {}, "Who's more likely to…"), text), h("div.ml-seats", {}, seats[me].el, seats[friend].el), h("div.ml-foot", {}, line, actions));
  function vote(person) {
    const s = getState();
    if (frame.paused || s.phase !== "vote" || s.locked[me] || sent === s.no) return;
    sent = s.no; api.sound.play("buzzer"); api.secret.lock(person, label(s)); draw(getState());
  }
  const once = (type) => () => { const s = getState(); if (frame.paused || left === s.no) return; left = s.no; api.sound.play("click"); api.send(type, { no: s.no }); };
  const stopButton = () => button("End the show", () => { if (!frame.paused) api.send("stop"); });
  let key = "";
  function draw(s) {
    const shown = s.phase === "show", a = shown ? s.answers.at(-1) : null, both = a && agreed(a), got = crowns(s), mine = s.locked[me] || sent === s.no, chosen = mine ? a?.votes[me] ?? s.votes[me] ?? api.secret.of(label(s)) : null;
    fill(number, s.settings.count ? `${Math.min(s.answers.length + (shown ? 0 : 1), s.settings.count)} of ${s.settings.count}` : `Statement ${s.answers.length + (shown ? 0 : 1)}`);
    if (s.id !== null) fill(text, STATEMENTS[s.id].text, "?");
    for (const p of [me, friend]) {
      const { el, votes, crowns: count } = seats[p];
      el.disabled = s.phase !== "vote" || mine; el.setAttribute("aria-pressed", String(chosen === p));
      el.setAttribute("aria-label", p === me ? "Me" : `You: ${api.friend.name}`);
      el.classList.toggle("ml-chosen", chosen === p); el.classList.toggle("ml-king", both === p); el.classList.toggle("ml-shown", shown);
      const before = got[p] - (shown && both === p ? 1 : 0);
      fill(count, before || (shown && both === p) ? ` 👑 ${got[p]}` : "");
      fill(votes, a ? [a.votes[me] === p && h("span.ml-chip", {}, "You say: ", h("b", {}, p === me ? "Me" : "You")), a.votes[friend] === p && h("span.ml-chip.ml-late", {}, them(), " says: ", h("b", {}, p === friend ? "Me" : "You"))] : chosen === p ? h("span.ml-chip", {}, "Your secret vote") : "");
    }
    const list = a && (both ? LINES.agreed : a.votes[me] === me ? LINES.bothMe : LINES.bothYou);
    line.classList.toggle("ml-says", shown);
    fill(line, a ? list[(s.no + a.id) % list.length] : mine ? ["Locked! Waiting for ", them(), "…"] : "Tap a throne. Your vote stays secret.");
    const k = s.phase + s.no + (s.answers.length > 0);
    if (k !== key) { key = k; fill(actions, shown ? primary(s.settings.count && s.answers.length >= s.settings.count ? "See the results" : "Next", once("next")) : button("Skip", once("skip")), !s.settings.count && s.answers.length ? stopButton() : null); }
  }

  function endScreen() {
    const s = getState(), got = crowns(s), all = s.answers.length, same = agreements(s), box = finishBox(api), best = got[me] === got[friend] ? null : got[me] > got[friend] ? me : friend;
    const part = all ? same / all : 0, title = !all ? "A very short show" : part === 1 ? "You know each other far too well" : part >= 0.7 ? "You know each other well" : part >= 0.4 ? "You have things to talk about" : "Have you two met?";
    return {
      el: h("div.ml-room.ml-end", {}, h("div.ml-card", {}, h("h2", {}, title), h("p.ml-big", {}, `You agreed ${same} of ${all} times`)),
        h("div.ml-seats", {}, [me, friend].map((p) => h("div.ml-seat", { class: `ml-${api.colors[p]}${best === p ? " ml-king ml-shown" : ""}` }, h("span.ml-top", {}, drawing(crown())), drawing(throne(api.colors[p])), h("strong", {}, got[p], " 👑"), h("span.ml-name", {}, p === me ? "You" : them())))),
        h("div.ml-foot", {}, h("p.ml-line", {}, !all ? "Nobody was judged today." : best ? [best === me ? "You have" : [them(), " has"], " the most crowns."] : "The crowns are shared fairly."),
          h("details.ml-list", {}, h("summary", {}, "All answers"), h("ul", {}, s.answers.map((a) => h("li", {}, STATEMENTS[a.id].text, "? ", h("b", {}, agreed(a) ? [agreed(a) === me ? "You" : them(), " 👑"] : "No agreement"))))), box.el)),
      update: box.update
    };
  }

  return {
    el: frame.el, social: frame.social,
    update(before, s, message) {
      if (!message) { sent = left = 0; key = ""; }
      frame.status(s.phase === "vote" ? (s.locked[friend] ? "has voted" : "is thinking…") : "is here");
      if (s.phase === "start") frame.show("start", () => ({ el: h("div.ml-room", {}, h("p.ml-line", {}, "The lamps are getting warm…")) }), s);
      else if (s.phase === "end" || s.phase === "over") frame.show("end", endScreen, s);
      else if (s.phase !== "deal" || s.no) { frame.show("stage", () => ({ el: stage, update: draw }), s); }
      api.hint(s.phase === "vote" ? (s.locked[me] ? "Your vote is locked." : "Me or You?") : s.phase === "show" ? "Time to laugh." : "");
      if (!message || before.phase === s.phase) return;
      if (s.phase === "show") { api.sound.play("drums"); frame.later(850, () => api.sound.play(agreed(s.answers.at(-1)) ? "crown" : "oops")); }
      if (s.phase === "end") api.sound.play("fanfare");
    },
    result(s) {
      const got = crowns(s);
      return { winner: null, verified: s.honest, lines: [{ label: "You agreed", value: `${agreements(s)} of ${s.answers.length}` }, { label: "Crowns", value: `${api.names.host} ${got.host} · ${api.names.guest} ${got.guest}` }] };
    },
    setPaused: frame.setPaused, destroy: frame.destroy
  };
}
