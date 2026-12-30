/** Poisoned Cupcake on the page: a pastel bakery at night. */
import { h, fill, drawing, nameOf } from "../../js/shared/dom.js";
import { createFrame, createDrafts, createField, button, primary, said, finishBox } from "../../js/shared/text-page.js";
import { label, choices, canTrick, closestEscape, winnerOf, WHISPERS, FACES, TEXT_MAX, SNIFF, DARE } from "./rules.js";
import { cupcake, nameOfCupcake, POISON, SHOP } from "./art.js";
import { other } from "../../js/shared/turns.js";

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api), drafts = createDrafts(api);
  const them = () => nameOf(api.friend.name), who = (p) => (p === me ? "You" : them());
  let chosen = null, armed = null, group = [], sent = 0, sentTurn = 0;
  frame.el.prepend(h("div.pc-shop", { "aria-hidden": "true" }, drawing(SHOP)));

  const cake = (i, className = "", ...more) => h("span.pc-cake", { class: className, role: "img", "aria-label": nameOfCupcake(i) }, drawing(cupcake(i)), more);
  const mark = () => h("span.pc-mark", { title: "Your poison" }, drawing(POISON));

  // ---- the table with cupcakes, for choosing and eating ----
  function tableScreen() {
    const line = h("p.pc-say", { role: "status" }), table = h("div.pc-table"), sub = h("p.tg-note", { role: "status" }), actions = h("div.tg-row.pc-actions"), tools = h("div.pc-tools");
    const first = getState(), spots = new Map();
    for (const i of first.table) {
      const spot = h("button.pc-spot", { type: "button", onclick: () => press(i) }, drawing(cupcake(i)), h("span.pc-crumbs", { "aria-hidden": "true" }, h("i"), h("i"), h("i")));
      spots.set(i, spot);
    }
    table.dataset.count = first.settings.count;
    const write = createField(frame, drafts, { key: "whisper", max: TEXT_MAX, label: "Your own whisper", placeholder: "Or whisper your own words…", onEnter: () => whisper({ kind: "text", text: write.value }) });
    const turnData = (more) => ({ turn: getState().turn.number, ...more });
    function whisper(data) {
      if (frame.paused || (data.kind === "text" && !data.text)) return;
      api.send("whisper", turnData(data)); armed = null; api.sound.play("bubble");
      if (data.kind === "text") write.clear();
    }
    /** What a press on a cupcake means now. */
    function press(i) {
      const s = getState();
      if (frame.paused) return;
      if (s.phase === "poison") { if (s.locked[me] || sent === s.round) return; chosen = chosen === i ? null : i; api.sound.play("tap"); update(s); return; }
      if (s.phase !== "eat" || s.bite || s.slow || !s.left.includes(i)) return;
      if (armed === "point") return whisper({ kind: "point", i });
      if (armed) {
        const size = armed === "sniff" ? SNIFF : armed === "dare" ? DARE : 2;
        group = group.includes(i) ? group.filter((x) => x !== i) : group.length < size ? [...group, i] : group;
        api.sound.play("tap"); update(s); return;
      }
      if (s.turn.player !== me || !choices(s).includes(i)) return;
      api.sound.play("tap");
      api.send("consider", turnData({ i: s.consider === i ? null : i }));
    }
    function doTrick() {
      const trick = armed, g = group;
      armed = null; group = [];
      api.sound.play("paper");
      api.send(trick, trick === "swap" ? { a: g[0], b: g[1] } : { group: g });
    }
    function arm(what) { armed = armed === what ? null : what; group = []; update(getState()); }
    function eat() {
      const s = getState();
      if (frame.paused || s.consider === null || s.bite || sentTurn === s.turn.number) return;
      sentTurn = s.turn.number;
      api.send("bite", turnData({ i: s.consider }));
    }
    function lock() {
      const s = getState();
      if (frame.paused || chosen === null || s.locked[me] || sent === s.round) return;
      sent = s.round; api.sound.play("bubble"); api.secret.lock(chosen, label(s)); update(s);
    }
    let sayRow = null;
    function drawTools(s) {
      const eating = s.phase === "eat" && !s.bite && !s.slow, watching = eating && s.turn.player !== me, may = watching && s.whispered !== s.turn.number;
      if (!eating) { sayRow = null; return fill(tools); }
      const tricks = ["sniff", "swap", "dare"].filter((t) => canTrick(s, me, t));
      const trickRow = tricks.length > 0 && h("div.tg-row.pc-tricks", {}, h("strong", {}, "Tricks:"), tricks.map((t) => h("button.button", { type: "button", "aria-pressed": String(armed === t), onclick: () => arm(t) }, { sniff: `Sniff ${SNIFF} cupcakes`, swap: "Swap two", dare: `Dare: only ${DARE} to choose from` }[t])));
      if (!watching) { sayRow = null; return fill(tools, trickRow); }
      // The text field stays the same element, so nothing is lost while cupcakes are touched.
      sayRow ??= h("div.pc-write", {}, write.el, button("Whisper", () => whisper({ kind: "text", text: write.value })));
      const others = [
        may ? h("p.pc-title", {}, "Whisper one thing. You may lie!") : h("p.tg-note", {}, "You whispered. Now smile…"),
        may && h("div.pc-lines", {}, WHISPERS.map((w, k) => h("button.pc-line", { type: "button", onclick: () => whisper({ kind: "say", k }) }, w)), h("button.pc-line.pc-point", { type: "button", "aria-pressed": String(armed === "point"), onclick: () => arm("point") }, armed === "point" ? "Now touch a cupcake" : "👉 Shake a cupcake")),
        may && sayRow,
        s.faced !== s.turn.number && h("div.tg-row", {}, h("span", {}, "One look:"), FACES.map((f, k) => h("button.pc-face", { type: "button", "aria-label": "Look " + f, onclick: () => { api.send("face", turnData({ k })); } }, f))),
        trickRow
      ].filter(Boolean);
      if (may && tools.contains(sayRow)) { // keep the focus: change only what stands around the field
        for (const e of [...tools.children]) if (e !== sayRow) e.remove();
        const at = others.indexOf(sayRow); sayRow.before(...others.slice(0, at)); sayRow.after(...others.slice(at + 1));
      } else fill(tools, others);
    }
    function update(s) {
      const mine = api.secret.of(label(s)) ?? (sent === s.round ? chosen : null), eat_ = s.phase === "eat", myTurn = eat_ && s.turn.player === me, open = eat_ ? choices(s) : s.table;
      const order = s.table.map((i) => spots.get(i));
      if (order.some((e, k) => table.children[k] !== e)) fill(table, order);
      const last = s.whispers.at(-1), pointed = eat_ && last?.kind === "point" && s.whispered === s.turn.number ? last.i : null;
      for (const [i, spot] of spots) {
        const gone = s.phase !== "poison" && s.phase !== "rps" && !s.left.includes(i), bitten = s.bite?.i === i;
        const known = s.sniffs.find((n) => n.by === me && n.yes === false && n.group.includes(i));
        spot.classList.toggle("pc-gone", gone);
        spot.classList.toggle("pc-look", eat_ && s.consider === i && !bitten);
        spot.classList.toggle("pc-pick", (s.phase === "poison" && chosen === i) || group.includes(i));
        spot.classList.toggle("pc-bitten", bitten);
        spot.classList.toggle("pc-shake", pointed === i);
        spot.classList.toggle("pc-off", eat_ && !gone && s.dare !== null && !open.includes(i));
        spot.disabled = gone || (s.phase === "poison" ? s.locked[me] || sent === s.round : !eat_ || !!s.bite || s.slow || (!armed && (!myTurn || !open.includes(i))));
        const old = spot.querySelector(".pc-mark"), has = mine === i && !gone;
        if (has && !old) spot.append(mark()); else if (!has && old) old.remove();
        spot.setAttribute("aria-label", nameOfCupcake(i) + (gone ? ", eaten" : "") + (has ? ", your poison" : "") + (known ? ", sniffed" : ""));
      }
      // ---- the sentences ----
      if (s.phase === "poison") {
        fill(line, s.locked[me] || sent === s.round ? ["Your poison is in. ", them(), " is still choosing…"] : chosen === null ? "Which cupcake do you want to poison?" : ["Poison ", nameOfCupcake(chosen), "?"]);
        fill(sub, s.locked[friend] && !s.locked[me] ? [them(), " has already poisoned one. Suspicious."] : "Your friend never sees this.");
        fill(actions, !(s.locked[me] || sent === s.round) && primary("Add the poison", lock)); if (actions.firstChild) actions.firstChild.disabled = chosen === null;
      } else if (s.phase === "rps") { fill(line, "Who takes the first bite?"); fill(sub); fill(actions); } else if (eat_) {
        const own = s.consider !== null && s.consider === mine;
        const said_ = s.whispered === s.turn.number ? last : null;
        fill(line, s.bite ? [who(s.bite.by), " took a bite…"] : s.slow ? "Too slow! The bakery chooses…" : myTurn
          ? s.left.length === 2 ? "Only two are left. Take a deep breath…" : "Your turn. Choose a cupcake to eat." : s.consider === null ? [them(), " is choosing…"] : [them(), " is looking at ", nameOfCupcake(s.consider), "…"]);
        const sniffed = s.sniff && !s.sniff.waiting && (s.sniff.by === me ? (s.sniff.yes ? "Sniff… one of these four smells strange!" : "Sniff… these four are fine.") : [them(), s.sniff.yes ? " sniffed four cupcakes, and one smells strange." : " sniffed four cupcakes. They are fine."]);
        fill(sub, own && myTurn && !s.bite ? h("strong", {}, "That is your own poison! Eating it means you lose.") : [
          said_ && [h("span.pc-whisper", {}, who(said_.by), said_.kind === "point" ? [said_.by === me ? " shake " : " shakes ", nameOfCupcake(said_.i)] : [": “", said_.kind === "say" ? WHISPERS[said_.k] : said(said_.text), "”"])],
          s.face !== null && h("span.pc-bigface", {}, FACES[s.face]), sniffed && h("strong.pc-sniffed", {}, sniffed), s.dare && !s.bite && h("strong", {}, myTurn ? " You are dared: only these three!" : " The dare is on.")]);
        const size = armed === "sniff" ? SNIFF : armed === "dare" ? DARE : 2;
        if (armed && armed !== "point") { fill(actions, primary(`${{ sniff: "Sniff these", swap: "Swap these", dare: "Dare" }[armed]} (${group.length} of ${size})`, doTrick), button("Cancel", () => arm(armed))); actions.firstChild.disabled = group.length !== size; }
        else { fill(actions, myTurn && !s.bite && !s.slow && primary(own ? "Eat it anyway" : "Eat it", eat, own ? "pc-danger" : "")); if (actions.firstChild) actions.firstChild.disabled = s.consider === null; }
      } else { fill(line, "Let's see…"); fill(sub); fill(actions); }
      drawTools(s);
    }
    return { el: h("div.pc-room", {}, line, sub, h("div.pc-counter", {}, table), actions, tools), update };
  }

  // ---- after a round ----
  function roundScreen() {
    const s = getState(), last = s.history.at(-1), note = h("p.tg-note", { role: "status" }), go = primary("Next", () => { api.sound.play("ready"); api.send("next"); });
    const title = last.loser === null ? "Great minds poison alike" : last.loser === me ? (last.poisons[me] === last.eaten.at(-1).i ? "You ate your own poison!" : "Oh no… *hic*") : [them(), last.poisons[friend] === last.eaten.at(-1).i ? " ate their own poison!" : " ate your poison!"];
    return {
      el: h("div.pc-room.pc-after", {}, h("div.pc-plate", {}, h("h2", {}, title),
        last.loser === null ? h("p", {}, "You both poisoned the same cupcake. It is the only one left, so this round is a draw.") : h("p", {}, last.loser === me ? "Your hair is green now. " : "Their hair is green now. ", who(other(last.loser)), " won this round."),
        h("div.pc-two", {}, ["host", "guest"].map((p) => h("figure", {}, last.poisons[p] >= 0 && cake(last.poisons[p], last.loser !== null && last.poisons[p] === last.eaten.at(-1).i ? "pc-sick" : "", mark()), h("figcaption", {}, p === me ? "Your poison" : [them(), "’s poison"])))),
        !s.honest && h("p.tg-warn", {}, "Something does not fit: this match cannot be counted."),
        note, go)),
      update(state) { go.disabled = state.next[me]; go.textContent = state.next[me] ? "Waiting…" : state.round < state.settings.rounds ? "Next round" : "See how it went"; fill(note, state.next[friend] && !state.next[me] && [them(), " is ready."]); }
    };
  }
  function endScreen() {
    const s = getState(), box = finishBox(api), close = closestEscape(s), winner = winnerOf(s), lies = s.whispers.map((w, n) => ({ ...w, n })).filter((w) => w.kind !== "point");
    const votes = h("div.pc-votes"), quote = (w) => (w.kind === "say" ? WHISPERS[w.k] : w.text);
    return {
      el: h("div.pc-room.pc-after", {}, h("div.pc-plate.pc-wide", {}, h("h2", {}, winner === null ? "Equally dangerous" : winner === me ? "You are the sweetest villain" : [them(), " is the sweetest villain"]),
        close && h("p", {}, h("strong", {}, "Closest escape: "), who(close.by), ` ate ${nameOfCupcake(close.i)} when only ${close.of} were left, in round ${close.round}.`),
        h("ol.pc-story", {}, s.history.map((r, k) => h("li", {}, h("strong", {}, `Round ${k + 1}: `), r.loser === null ? "a draw" : [who(r.loser), " lost"], h("div.pc-order", {}, r.eaten.map((e) => cake(e.i, "pc-small pc-by-" + e.by + (Object.values(r.poisons).includes(e.i) ? " pc-sick" : ""), h("small", {}, e.by === me ? "you" : them()))))))),
        lies.some((w) => w.by === friend) && h("p.pc-title", {}, "Which whisper fooled you best?"), votes, box.el)),
      update(state) {
        box.update(state);
        fill(votes, lies.filter((w) => w.by === friend).slice(-24).map((w) => h("button.pc-line", { type: "button", "aria-pressed": String(state.best[me] === w.n), onclick: () => { api.sound.play("tap"); api.send("best", { n: w.n }); } }, state.best[me] === w.n ? "★ " : "", said(quote(w)))),
          state.best[friend] !== null && h("p", {}, them(), " chose yours: “", said(quote(state.whispers[state.best[friend]])), "”"));
      }
    };
  }

  return {
    el: frame.el, social: frame.social,
    update(before, s, message) {
      if (before.round !== s.round) { chosen = null; }
      if (before.turn?.number !== s.turn?.number) { armed = null; group = []; }
      if (!message) { sent = 0; sentTurn = 0; }
      const table = ["poison", "rps", "eat", "reveal"].includes(s.phase);
      frame.status(s.phase === "poison" ? (s.locked[friend] ? "is ready" : null) : s.phase === "eat" ? (s.turn.player === friend ? "is choosing…" : "is watching you…") : s.phase === "end" ? "is here" : null);
      if (s.phase === "start") frame.show("start", () => ({ el: h("p.tg-note", {}, "The bakery opens…") }), s);
      else if (table) frame.show("table-" + s.round, tableScreen, s);
      else if (s.phase === "round") frame.show("round-" + s.round, roundScreen, s);
      else frame.show("end", endScreen, s);
      const points = `You ${s.points[me]} : ${s.points[friend]}`;
      api.hint(s.phase === "start" ? "" : ["end", "over"].includes(s.phase) ? points : `Round ${s.round} of ${s.settings.rounds} · ${points}`);
      frame.el.dataset.tense = String(s.phase === "eat" && s.left.length <= 3);
      if (!message) return;
      if (message.type === "bite" && s.bite) api.sound.play("crunch");
      if (message.type === "swap" && before.table !== s.table) api.sound.play("paper");
      if (message.type === "whisper" && before.whispered !== s.whispered) api.sound.play(s.whispers.at(-1).kind === "point" ? "rattle" : "bubble");
      if (before.phase !== "round" && s.phase === "round") api.sound.play(s.loser ? "hiccup" : "sealight");
      if (before.phase === "eat" && s.phase === "eat" && before.turn.number !== s.turn.number) {
        frame.float(before.bite.by === me ? "Mmm! That one was safe." : ["Safe! ", them(), " licks the plate."]);
      }
    },
    result(s) {
      const close = closestEscape(s), last = s.history.at(-1), best = ["host", "guest"].filter((p) => s.best[p] !== null).map((p) => s.whispers[s.best[p]]);
      return { winner: winnerOf(s), verified: s.honest, lines: [
        { label: "Rounds won", value: `${api.names.host} ${s.points.host} : ${s.points.guest} ${api.names.guest}` },
        ...["host", "guest"].filter((p) => last.poisons[p] >= 0).map((p) => ({ label: "Last poison of " + api.names[p], value: nameOfCupcake(last.poisons[p]) })),
        ...(close ? [{ label: "Closest escape", value: `${api.names[close.by]}, with ${close.of} cupcakes left` }] : []),
        ...best.map((w) => ({ label: "Best lie by " + api.names[w.by], value: w.kind === "say" ? WHISPERS[w.k] : w.text }))] };
    },
    setPaused: frame.setPaused, destroy: frame.destroy
  };
}
