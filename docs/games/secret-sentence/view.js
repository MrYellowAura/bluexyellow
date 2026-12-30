/** Secret Sentence on the page: letter tiles on felt, the board of letters, and writing. */
import { h, fill, nameOf, inText } from "../../js/shared/dom.js";
import { other } from "../../js/shared/turns.js";
import { ALPHABET } from "./alphabet.js";
import { problemWith, shapeOf, countLetters, maxLetters, maxLength, known, isUneven } from "./rules.js";

/** @param {object} api @param {{write:Function,change:Function,ready:Function,letter:Function,solve:Function}} actions */
export function createView(api, actions) {
  const me = api.me.id, friend = api.friend.id, word = api.settings.mode === "word";
  const timers = new Set();
  const later = (ms, work) => { const t = setTimeout(() => { timers.delete(t); work(); }, ms); timers.add(t); };
  let state = null, sent = null, paused = false, solving = false, showMine = true;

  // ---- writing ----
  const limit = maxLength(api.settings);
  const input = h("textarea.ss-input", { rows: word ? 1 : 3, maxLength: limit + 40, spellcheck: true, autocapitalize: "sentences", autocomplete: "off", "aria-label": word ? "Your secret word" : "Your secret sentence",
    placeholder: word ? "Your word" : "Your sentence", oninput: () => check(), onkeydown: (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); send(); } } });
  const counter = h("span.ss-counter"), problem = h("p.ss-problem", { role: "status" }), preview = h("div.ss-preview");
  const save = h("button.ss-button.ss-main", { type: "button", onclick: () => send() }, "Hide it");
  const writing = h("section.ss-paper", {},
    h("h2", {}, word ? "Write one secret word" : "Write a secret sentence"),
    h("p", {}, "Write something your friend can solve! They see an empty tile for each letter."),
    input, h("div.ss-row", {}, counter, save), problem, preview);
  const text = () => ALPHABET.clean(input.value);
  function check() {
    const value = text(), wrong = value ? problemWith(value, api.settings) : null;
    const letters = countLetters(value), most = maxLetters(api.settings);
    counter.textContent = `${letters} / ${most} letters`;
    counter.classList.toggle("ss-over", letters > most);
    problem.textContent = wrong ?? "";
    save.disabled = !value || !!wrong || paused;
    fill(preview, value && !wrong && board(shapeOf(value), "ss-tiny"));
  }
  function send() {
    const value = text();
    if (paused || sent === "text" || problemWith(value, api.settings) !== null) return;
    sent = "text";
    api.sound.play("wood");
    actions.write(value);
  }
  const middle = h("section.ss-paper.ss-compare");

  // ---- tiles ----
  /** Words stay together; long words may break on a phone. */
  function board(shape, className = "") {
    const groups = [];
    let i = 0;
    for (const w of shape.split(" ")) {
      groups.push(h("span.ss-word", {}, [...w].map((c, k) => {
        const tile = h("span", { class: c === "_" ? "ss-tile" : /[A-Z]/.test(c) ? "ss-tile ss-open" : "ss-sign" }, c === "_" ? "" : c);
        tile.dataset.place = String(i + k);
        return tile;
      })));
      i += w.length + 1;
    }
    const el = h("div.ss-board", { class: className }, groups);
    el.dataset.size = shape.length > 130 ? "s" : shape.length > 40 ? "m" : "l";
    return el;
  }
  const say = (shape) => shape.replaceAll("_", " blank ");
  const theirs = h("section.ss-felt"), mine = h("section.ss-mine");
  const keys = h("div.ss-keys", { role: "group", "aria-label": "Letters" });
  const buttons = new Map(ALPHABET.letters.map((l) => [l, h("button.ss-key", { type: "button", onclick: () => choose(l) }, l)]));
  fill(keys, ALPHABET.rows.map((row) => h("div.ss-keyrow", {}, [...row].map((l) => buttons.get(l)))));
  const answer = h("textarea.ss-input", { rows: 2, maxLength: limit + 20, spellcheck: false, autocomplete: "off", "aria-label": "Your solution", oninput: () => drawSolve(),
    onkeydown: (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); solve(); } if (e.key === "Escape") { solving = false; draw(); } } });
  const go = h("button.ss-button.ss-main", { type: "button", onclick: () => solve() }, "This is it!");
  const solveBox = h("div.ss-solve", { hidden: true }, h("p", {}, "Type the complete text. Capital letters and signs do not matter. A wrong answer ends your turn."), answer,
    h("div.ss-row", {}, h("button.ss-button", { type: "button", onclick: () => { solving = false; draw(); } }, "Cancel"), go));
  const opener = h("button.ss-button", { type: "button", onclick: () => { solving = true; draw(); answer.focus(); } }, "Solve it");
  const last = h("p.ss-last", { role: "status" });
  const table = h("div.ss-table", {}, theirs, last, h("div.ss-tools", {}, keys, solveBox, opener), mine);
  const el = h("div.ss-page", {}, writing, middle, table);

  const canPlay = () => state.phase === "play" && state.turn.player === me && !state.waiting && sent !== state.turn.number && !paused;
  function choose(letter) {
    if (!canPlay() || buttons.get(letter).disabled) return;
    sent = state.turn.number;
    api.sound.play("wood");
    actions.letter(letter);
    draw();
  }
  function solve() {
    if (!canPlay() || !countLetters(answer.value)) return;
    sent = state.turn.number;
    solving = false;
    actions.solve(ALPHABET.clean(answer.value));
    draw();
  }
  const drawSolve = () => { go.disabled = !canPlay() || !countLetters(answer.value); };
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || solving || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) || document.querySelector("dialog[open]")) return;
    const letter = ALPHABET.upper(e.key);
    if (buttons.has(letter)) choose(letter);
  }
  addEventListener("keydown", onKey);

  let boards = { [me]: null, [friend]: null };
  /** Shows the tiles of one text; only new letters turn over. @param {"host"|"guest"} owner */
  function drawBoard(box, owner, title, extra) {
    const shape = known(state.shapes[owner], state.tries[other(owner)]);
    const before = boards[owner];
    if (before?.shape !== shape || !box.childElementCount) {
      const b = board(shape);
      b.setAttribute("role", "img");
      b.setAttribute("aria-label", say(shape));
      let step = 0;
      if (before) for (const tile of b.querySelectorAll(".ss-open")) if (before.shape[tile.dataset.place] === "_") {
        tile.classList.add("ss-turn");
        tile.style.animationDelay = step * 110 + "ms";
        const n = step++;
        if (n < 12) later(n * 110 + 90, () => api.sound.play("tile", n));
      }
      boards[owner] = { shape, el: b };
      fill(box, h("h3", {}, title), b, extra);
    }
  }

  function draw() {
    if (!state) return;
    const s = state, { phase } = s;
    const writes = phase === "write" && s.shapes[me] === null;
    writing.hidden = !writes;
    middle.hidden = writes || !["write", "compare", "lock", "rps"].includes(phase);
    table.hidden = !["play", "reveal", "over"].includes(phase);
    if (writes) {
      if (!input.value && api.secret.kept) input.value = api.secret.kept;
      check();
      api.hint(word ? "Write a secret word." : "Write a secret sentence.");
    }
    if (!middle.hidden) {
      const uneven = phase === "compare" && isUneven(s.shapes);
      fill(middle, h("h2", {}, phase === "write" ? "Your secret is ready" : "Look at both"),
        [[me, "Yours"], [friend, [nameOf(api.friend.name), "'s"]]].map(([who, title]) => h("div.ss-one", {}, h("h3", {}, title, s.ready[who] && " ✓ ready"),
          s.shapes[who] === null ? h("p", {}, nameOf(api.names[who]), " is still writing…") : [board(s.shapes[who], "ss-tiny"), h("p.ss-counter", {}, `${s.shapes[who].split("_").length - 1} letters`)])),
        uneven && h("p.ss-uneven", {}, "One text is more than twice as long as the other. A change would be fairer, but you decide."),
        ["write", "compare"].includes(phase) && h("div.ss-row", {},
          h("button.ss-button", { type: "button", disabled: paused, onclick: () => { sent = null; actions.change(); } }, "Change mine"),
          phase === "compare" && h("button.ss-button.ss-main", { type: "button", disabled: paused || s.ready[me], onclick: () => { actions.ready(); api.sound.play("ready"); } }, s.ready[me] ? "Waiting…" : "Play with these")));
      api.hint(phase === "write" ? "Your friend is still writing." : phase === "compare" ? "Ready, or change your text?" : "");
    }
    if (table.hidden) return;
    drawBoard(theirs, friend, [nameOf(api.friend.name), word ? "'s word" : "'s sentence"]);
    const secret = api.secret.mine ?? "";
    drawBoard(mine, me, ["Your ", word ? "word" : "sentence", ", as ", nameOf(api.friend.name), " sees it"],
      h("p.ss-own", {}, h("button.ss-link", { type: "button", onclick: (e) => { showMine = !showMine; e.target.nextSibling.hidden = !showMine; e.target.textContent = showMine ? "Hide" : "Show my text"; } }, showMine ? "Hide" : "Show my text"), h("bdi", { hidden: !showMine }, secret)));
    const ready = canPlay();
    const used = new Map(s.tries[me].filter((t) => t.letter).map((t) => [t.letter, t.places.length]));
    for (const [letter, key] of buttons) {
      const n = used.get(letter), waiting = s.waiting?.letter === letter && s.turn.player === me;
      key.disabled = n !== undefined || !ready;
      key.className = "ss-key" + (n ? " ss-hit" : n === 0 ? " ss-miss" : "") + (waiting ? " ss-wait" : "");
      key.setAttribute("aria-label", letter + (n ? `, found ${n} times` : n === 0 ? ", not in the text" : ""));
    }
    keys.classList.toggle("ss-idle", !ready);
    keys.hidden = solving;
    solveBox.hidden = !solving;
    opener.hidden = solving;
    opener.disabled = !ready;
    drawSolve();
    if (phase === "play") api.hint(s.waiting ? "Turning the tiles…" : ready ? "Choose a letter, or solve it." : "Your friend is choosing a letter.");
  }

  function react(before, after, message) {
    if (!message || before === after) return;
    if (message.type === "answer") {
      const by = before.turn.player, t = after.tries[by].at(-1), own = by === me;
      const who = own ? "You" : nameOf(api.friend.name);
      if (own) { answer.value = ""; }
      if (t.letter) {
        const n = t.places.length;
        fill(last, who, " chose ", h("strong.ss-letter", {}, t.letter), n ? `: ${n === 1 ? "one place" : n + " places"}!` : ": not there.");
        if (!n) api.sound.play("down");
      } else { fill(last, who, " tried: ", h("q", {}, h("bdi", {}, t.text)), t.correct ? " Correct!" : " Wrong."); if (!t.correct) api.sound.play("lose"); }
      last.classList.remove("ss-pop"); void last.offsetWidth; last.classList.add("ss-pop");
    }
    if (message.type === "text" && message.from !== me) api.sound.play("wood");
  }

  /** The complete text is read across the board. @param {() => void} done */
  function ending(done) {
    const { winner, secrets } = state, loser = other(winner);
    const box = loser === friend ? theirs : mine, full = ALPHABET.upper(secrets[loser] || state.shapes[loser]);
    api.hint("The secret is out!");
    solving = false;
    later(900, () => {
      const b = board(full);
      b.classList.add("ss-solved");
      const tiles = b.querySelectorAll(".ss-tile"), step = Math.min(90, 2200 / tiles.length);
      tiles.forEach((tile, i) => { tile.style.animationDelay = i * step + "ms"; if (i < 25) later(i * step, () => api.sound.play("tile", i % 10)); });
      fill(box, h("h3", {}, nameOf(api.names[winner]), " found it!"), b);
      box.scrollIntoView({ block: "center", behavior: "smooth" });
    });
    later(4600, done);
  }

  return {
    el,
    update(before, after, message) {
      state = after;
      if (!message) { sent = null; boards = { [me]: null, [friend]: null }; fill(theirs); fill(mine); }
      if (message?.type === "change" && message.from === me) sent = null;
      react(before, after, message);
      draw();
    },
    ending,
    setPaused(value) { paused = value; draw(); },
    destroy() { removeEventListener("keydown", onKey); for (const t of timers) clearTimeout(t); el.remove(); }
  };
}
