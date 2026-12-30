/** Don't Say It on the page: a loud paper-puppet show with a strict parrot. */
import { h, fill, drawing, nameOf } from "../../js/shared/dom.js";
import { createFrame, createDrafts, createField, button, primary, said, finishBox } from "../../js/shared/text-page.js";
import { normalize } from "../../js/shared/text.js";
import { describer, current, ofTurn, label, scoreOf, winnerOf, recapDone, recordKey, isCard, MARKS, CLUE_MAX, GUESS_MAX, WORD_MAX, NO_MAX, OWN_COUNT, FREE_SKIPS, CARDS_PER_TURN } from "./rules.js";
import { CARDS, LEVELS } from "./cards.js";
import { squawk } from "./parrot.js";
import { parrot, puppet } from "./art.js";

const OPINIONS = [
  [(s) => s.squawks >= 5, "You broke me. Together. That is real teamwork."],
  [(s) => s.got === 0, "You do not need words. Clearly. You also do not have them."],
  [(s) => s.got >= s.all * 0.8 && s.squawks === 0, "Suspicious. Nobody understands each other this well. Keep each other."],
  [(s) => s.got >= s.all * 0.8, "One of you thinks, the other one answers. I am almost touched."],
  [(s) => s.guesses > s.clues * 2, "One of you throws words like confetti. The other one enjoys it. Lovely."],
  [(s) => s.cheeky > 0, "Cheeky, both of you. I have seen everything and I will tell everybody."],
  [(s) => s.squawks >= 3, "You two never listen. But you listen to each other. Fine."],
  [() => true, "Not perfect. But I would watch another season of you two."]
];

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api), drafts = createDrafts(api);
  const them = () => nameOf(api.friend.name), who = (p) => (p === me ? "You" : them());
  const secretOf = (n) => api.secret.of(label(n));
  let asked = new Set(), before = null;
  frame.el.prepend(h("div.ds-stage", { "aria-hidden": "true" }, h("i.ds-curtain"), h("i.ds-curtain")));
  /** Sends something once for each card, also when the button is pressed twice. */
  const once = (key, type, data) => { if (frame.paused || asked.has(key)) return false; asked.add(key); api.send(type, data); return true; };
  const forbidden = (card) => h("ul.ds-no", {}, card.no.map((w) => h("li", { dir: "auto" }, w)));
  const points = (s) => { const x = scoreOf(s); return s.settings.mode === "together" ? `${x.both} ${x.both === 1 ? "point" : "points"}` : `You ${x[me]} : ${x[friend]}`; };

  // ---- own cards ----
  const ownCards = () => (api.memory.get()?.cards ?? []).filter(isCard);
  function prepareScreen() {
    const list = h("ul.ds-own"), note = h("p.tg-note", { role: "status" }), hint = h("p.tg-note", { role: "status" });
    const word = createField(frame, drafts, { key: "own-word", max: WORD_MAX, label: "Secret word", placeholder: "Secret word: our café, a nickname…", onInput: draw });
    const no = Array.from({ length: 5 }, (_, i) => createField(frame, drafts, { key: "own-" + i, max: NO_MAX, label: `Forbidden word ${i + 1}`, placeholder: `Forbidden ${i + 1}`, onInput: draw }));
    const go = primary("Start the show", () => { if (once("start", "ready", { own: ownCards().length })) api.sound.play("ready"); });
    const card = () => ({ word: word.value, no: no.map((f) => f.value) });
    const save = button("Keep this card", () => { const c = card(); if (!isCard(c) || ownCards().length >= OWN_COUNT) return; api.memory.set({ cards: [...ownCards(), c] }); [word, ...no].forEach((f) => f.clear()); api.sound.play("paper"); draw(); });
    function draw() {
      const c = card(), cards = ownCards(), any = c.word || c.no.some(Boolean), twice = cards.some((x) => normalize(x.word) === normalize(c.word)), ready = getState().ready[me];
      go.textContent = ready ? "Waiting…" : cards.length ? "Start the show" : "Start without own cards";
      save.disabled = !isCard(c) || twice || cards.length >= OWN_COUNT || ready;
      fill(hint, cards.length >= OWN_COUNT ? "Ten cards. That is a whole show!" : any && save.disabled ? twice ? "You already have a card with this word." : "A card needs a word and 5 different forbidden words." : "");
      fill(list, cards.map((x) => h("li", {}, h("strong", { dir: "auto" }, x.word), h("small", { dir: "auto" }, x.no.join(" · ")), !ready && h("button.ds-remove", { type: "button", "aria-label": "Remove " + x.word, onclick: () => { api.memory.set({ cards: ownCards().filter((y) => y.word !== x.word) }); draw(); } }, "×"))));
    }
    draw();
    return {
      el: h("div.ds-room", {}, h("div.ds-board", {}, h("h2", {}, "Our Cards"), h("p", {}, "A shared joke, a place, a nickname: the best cards are yours. ", them(), " must guess them, so keep them secret!"),
        word.el, h("div.ds-five", {}, no.map((f) => f.el)), save, hint, list, note, go)),
      update(s) { draw(); go.disabled = s.ready[me]; fill(note, s.ready[friend] && !s.ready[me] && [them(), " is ready", s.own[friend] ? ` and made ${s.own[friend]} ${s.own[friend] === 1 ? "card" : "cards"}.` : "."]); }
    };
  }

  // ---- before every turn ----
  function readyScreen(first) {
    const am = describer(first) === me, note = h("p.tg-note", { role: "status" }), go = primary("I'm ready", () => { if (once("ready" + first.round, "ready")) api.sound.play("ready"); });
    return {
      el: h("div.ds-room", {}, h("div.ds-duo", { "aria-hidden": "true" }, h("span", {}, drawing(puppet("talk"))), h("span.ds-parrot", {}, drawing(parrot(Math.min(4, first.squawks)))), h("span", {}, drawing(puppet("think")))),
        h("div.ds-board", {}, h("h2", {}, am ? "You describe" : "You guess"), h("p", {}, am ? ["Type short clues for ", them(), ". Never use the forbidden words!"] : [them(), " types clues. Type every guess you have."]), h("p", {}, first.settings.time ? `${first.settings.time / 60} minutes, as many cards as you can.` : `${CARDS_PER_TURN} cards, without a clock.`), note, go)),
      update(s) { go.disabled = s.ready[me]; go.textContent = s.ready[me] ? "Waiting…" : "I'm ready"; fill(note, s.ready[friend] && !s.ready[me] && [them(), " is ready."]); }
    };
  }

  // ---- the show ----
  function playScreen(first) {
    const am = describer(first) === me, log = h("div.ds-log", { role: "log" }), top = h("div.ds-card"), bird = h("span.ds-parrot"), shout = h("p.ds-shout", { role: "alert" }), tools = h("div.tg-row");
    const field = createField(frame, drafts, { key: "say-" + first.round, max: am ? CLUE_MAX : GUESS_MAX, label: am ? "Your clue" : "Your guess", placeholder: am ? "A short clue…" : "Guess, guess, guess…", first: true, onEnter: say });
    const go = primary(am ? "Say it" : "Guess", say);
    let angry = -1, drawn = "", quiet = null;
    const scream = (text) => { fill(shout, text); clearTimeout(quiet); quiet = frame.later(3200, () => fill(shout)); bird.classList.remove("ds-scream"); void bird.offsetWidth; bird.classList.add("ds-scream"); };
    function say() {
      const s = getState(), card = current(s), text = field.value;
      if (frame.paused || !card || !text) return;
      if (am) {
        const mine = secretOf(card.n);
        if (!mine) return;
        const wrong = squawk(text, mine, s.settings.emojis);
        if (wrong) {
          api.send("squawk", { n: card.n });
          scream(wrong.why === "emoji" ? (s.settings.emojis ? "TWO emojis! Not more!" : "NO EMOJIS!") : wrong.why === "letters" ? "NO SPELLING! NO COUNTING LETTERS!" : ["YOU CAN'T SAY “", said(wrong.word), "”!"]);
          return;
        }
      }
      api.send(am ? "clue" : "guess", { n: card.n, text }); field.clear(); api.sound.play(am ? "bubble" : "tap");
    }
    function bubbles(s, card) {
      const last = s.cards.at(-1), same = card ?? last, key = JSON.stringify([same?.n, same?.lines, !!card, s.skips]);
      if (key === drawn) return;
      drawn = key;
      const old = s.cards.at(card ? -2 : -1), showOld = old && old.turn === s.round;
      const spots = (card?.lines ?? []).map((l, i) => h("div.ds-line", { class: l.clue ? "ds-clue" : "ds-guess" }, h("p", { dir: "auto" }, l.text), l.mark !== null && h("strong.ds-mark", {}, MARKS[l.mark]),
        am && !l.clue && i >= card.lines.length - 3 && h("div.ds-marks", {}, MARKS.map((m, k) => k !== l.mark && h("button", { type: "button", onclick: () => { api.sound.play("tap"); api.send("mark", { n: card.n, i, k }); } }, m)), h("button.ds-count", { type: "button", onclick: () => once("got" + card.n, "got", { n: card.n, i }) }, "✓ Count it"))));
      fill(log, showOld && h("p.ds-before", {}, old.how === "got" ? "★ Guessed: " : "Skipped: ", old.card ? said(old.card.word) : "…"), spots.length ? spots : h("p.ds-empty", {}, am ? "Give the first clue!" : "The first clue is coming…"));
      log.scrollTop = log.scrollHeight;
    }
    return {
      el: h("div.ds-room.ds-play", {}, h("div.ds-top", {}, h("span.ds-puppet", { "aria-hidden": "true" }, drawing(puppet(am ? "talk" : "think"))), top, h("div.ds-bird", {}, bird, shout)), log, h("div.ds-say", {}, field.el, go), tools),
      update(s) {
        const card = current(s), mine = am && card ? secretOf(card.n) : null;
        if (angry !== s.squawks) { if (angry >= 0 && s.squawks > angry && !am) scream(s.squawks === 5 ? "That was too much. *faints*" : "SQUAWK! Forbidden!"); angry = s.squawks; fill(bird, drawing(parrot(Math.min(5, angry)))); bird.setAttribute("aria-label", angry >= 5 ? "The parrot has fainted" : `The parrot screamed ${angry} times`); }
        fill(top, am ? mine && [h("small", {}, mine.id ? LEVELS[CARDS[mine.id - 1].level] : "one of your own cards"), h("h2", { dir: "auto" }, mine.word), forbidden(mine)] : [h("small", {}, `Card ${ofTurn(s).length}`), h("h2", {}, "? ? ?"), h("p", {}, "What does ", them(), " mean?")]);
        bubbles(s, card);
        const left = Math.max(0, FREE_SKIPS - s.skips);
        fill(tools, am ? button(left ? `Skip (${left} free)` : "Skip (−1)", () => card && once("skip" + card.n, "skip", { n: card.n })) : card && !card.cheeky ? button("Cheeky!", () => once("cheeky" + card.n, "cheeky", { n: card.n })) : null, card?.cheeky && h("span.ds-flag", {}, am ? [them(), " says: cheeky! You two decide later."] : "Cheeky! You two decide later."));
        go.disabled = !card;
      }
    };
  }

  // ---- after a turn ----
  const HOW = { got: "★ guessed", skip: "skipped", time: "time was over" };
  const small = (c, ...more) => h("article.ds-small", { class: c.off ? "ds-off" : "ds-" + c.how }, h("strong", { dir: "auto" }, c.card?.word ?? "…"), c.card && forbidden(c.card), h("small", {}, HOW[c.how], c.value < 0 && " (−1)", c.off && ", does not count"), more);
  function recapScreen(first) {
    const list = h("div.ds-cards"), note = h("p.tg-note", { role: "status" }), go = primary("Next", () => { if (once("next" + first.round, "next")) api.sound.play("ready"); }), title = h("h2");
    const am = describer(first) === me;
    return {
      el: h("div.ds-room", {}, h("div.ds-board.ds-wide", {}, title, list, note, go)),
      update(s) {
        const cards = ofTurn(s), got = cards.filter((c) => c.how === "got" && !c.off).length;
        title.textContent = got === 0 ? "What a silence!" : got === 1 ? "One card guessed!" : `${got} cards guessed!`;
        fill(list, cards.map((c) => small(c, c.cheeky ? h("div.ds-judge", {}, h("span", {}, "Cheeky! Does it count?"), h("div.tg-row", {}, [[true, "It counts"], [false, "No way"]].map(([ok, text]) => h("button.button", { type: "button", "aria-pressed": String(c.votes[me] === ok), onclick: () => { api.sound.play("tap"); api.send("judge", { n: c.n, ok }); } }, text))), c.votes[friend] !== null && h("small", {}, them(), c.votes[friend] ? " says: it counts" : " says: no way"))
          : !am && c.lines.some((l) => l.clue) && !s.next[me] && h("button.ds-cheeky", { type: "button", onclick: () => once("cheeky" + c.n, "cheeky", { n: c.n }) }, "Cheeky?"))));
        const done = recapDone(s);
        go.disabled = !done || s.next[me]; go.textContent = s.next[me] ? "Waiting…" : s.round < s.settings.turns ? "Change roles" : "The parrot's opinion";
        fill(note, !done ? "First decide together about the cheeky cards. It counts, unless you both say no." : s.next[friend] && !s.next[me] ? [them(), " is ready."] : "");
      }
    };
  }

  // ---- the end ----
  const statsOf = (s) => { const lines = s.cards.flatMap((c) => c.lines); return { all: s.cards.filter((c) => c.how !== "time").length || 1, got: s.cards.filter((c) => c.how === "got" && !c.off).length, squawks: s.squawks, cheeky: s.cards.filter((c) => c.cheeky).length, clues: lines.filter((l) => l.clue).length, guesses: lines.filter((l) => !l.clue).length }; };
  const opinion = (s) => { const x = statsOf(s); return OPINIONS.find(([fits]) => fits(x))[1]; };
  function endScreen(first) {
    const box = finishBox(api), score = scoreOf(first), winner = winnerOf(first), together = first.settings.mode === "together", votes = { funny: h("div.ds-votes"), wild: h("div.ds-votes") };
    const best = before, wrong = (c, i) => !(c.how === "got" && c.hit === i);
    const lines = (type) => first.cards.flatMap((c) => c.lines.map((l, i) => ({ ...l, n: c.n, i, word: c.card.word })).filter((l) => l.clue === (type === "funny") && (l.clue || wrong(c, l.i)))).slice(-40);
    return {
      el: h("div.ds-room", {}, h("div.ds-board.ds-wide", {}, h("span.ds-parrot.ds-big", { "aria-hidden": "true" }, drawing(parrot(Math.min(5, first.squawks)))),
        h("h2", {}, together ? `${score.both} ${score.both === 1 ? "point" : "points"} together` : winner === null ? "A draw!" : winner === me ? "You win the show!" : [them(), " wins the show!"]),
        together ? h("p", {}, best === null ? "Your first record!" : score.both > best ? `A new record! The old one was ${best}.` : `Your record: ${best}`) : h("p", {}, points(first)),
        h("p.ds-opinion", {}, "The parrot says: “", opinion(first), "”"),
        [["funny", "The funniest clue?"], ["wild", "The wildest wrong guess?"]].map(([type, title]) => lines(type).length > 0 && [h("h3", {}, title), votes[type]]),
        h("h3", {}, "All cards"), h("div.ds-cards", {}, first.cards.map((c) => small(c))), box.el)),
      update(s) {
        box.update(s);
        for (const type of ["funny", "wild"]) fill(votes[type], lines(type).map((l) => { const mine = s[type][me], theirs = s[type][friend], is = (v) => v && v.n === l.n && v.i === l.i; return h("button.ds-vote", { type: "button", "aria-pressed": String(!!is(mine)), onclick: () => { api.sound.play("tap"); api.send(type, { n: l.n, i: l.i }); } }, said(l.text), h("small", {}, " (", said(l.word), ")"), is(mine) && " ★ you", is(theirs) && [" ★ ", them()]); }));
      }
    };
  }

  const SCREENS = { prepare: prepareScreen, ready: readyScreen, play: playScreen, recap: recapScreen, end: endScreen };
  return {
    el: frame.el, social: frame.social,
    update(old, s, message) {
      if (!message) { asked = new Set(); if (s.phase === "end" || s.phase === "over") before ??= api.device.get(recordKey(s)); }
      const phase = s.phase === "over" ? "end" : s.phase;
      // The old record, before this result is saved.
      if (message && phase === "end" && old.phase !== "end" && old.phase !== "over") before = api.device.get(recordKey(s));
      const ready = { prepare: s.ready, ready: s.ready, recap: s.next }[phase];
      frame.status(ready?.[friend] ? "is ready" : phase === "end" ? "is here" : null);
      if (phase === "start") frame.show("start", () => ({ el: h("div.ds-room", {}, h("p.tg-note", {}, "The curtain opens…")) }), s);
      else frame.show(phase + s.round, () => SCREENS[phase](s), s);
      api.hint(["ready", "play", "recap"].includes(phase) ? `${phase === "play" ? (describer(s) === me ? "You describe" : "You guess") + " · " : ""}Turn ${s.round} of ${s.settings.turns} · ${points(s)}` : phase === "prepare" ? "Make your own cards, or just start" : "");
      if (!message) return;
      if (s.squawks > old.squawks) api.sound.play("squawk");
      if (message.type === "got" && s.cards !== old.cards) { api.sound.play("fanfare"); const c = s.cards.at(-1), word = c.card?.word ?? secretOf(c.n)?.word ?? c.lines[c.hit]?.text; frame.float("★ ", said(word), "!"); }
      if (["clue", "guess"].includes(message.type) && message.from !== me && s.cards !== old.cards) api.sound.play("message");
      if (phase !== old.phase && ["ready", "recap", "end"].includes(phase)) api.sound.play("paper");
    },
    result(s) {
      const score = scoreOf(s), together = s.settings.mode === "together";
      const picks = (type, title) => ["host", "guest"].filter((p) => s[type][p]).slice(0, 2).map((p) => ({ label: `${title}, chosen by ${api.names[p]}`, value: s.cards.find((c) => c.n === s[type][p].n).lines[s[type][p].i].text }));
      return { winner: winnerOf(s), verified: s.honest, lines: [{ label: "Points", value: together ? String(score.both) : `${api.names.host} ${score.host} : ${score.guest} ${api.names.guest}` }, { label: "The parrot says", value: opinion(s) }, ...picks("funny", "Funniest clue"), ...picks("wild", "Wildest guess")] };
    },
    setPaused: frame.setPaused, destroy: frame.destroy
  };
}
