/** Weight Game on the page: a clay dollhouse with three rooms, and the brass scale. */
import { h, fill, drawing, nameOf, iconButton } from "../../js/shared/dom.js";
import { createFrame, button, primary, finishBox } from "../../js/shared/text-page.js";
import { createZoom } from "../../js/shared/zoom.js";
import { thing } from "./data.js";
import { picture, CLAY } from "./art.js";
import { ROOM, PLACES, WIDTH, HEIGHT, TOUCH, roomHeight, roomPicture } from "./rooms.js";
import { fullName, roomsOf, show, showRange, usual } from "./weights.js";
import { most, draftOf, lockChoice, bestGuess, funniestMiss, winnerOf } from "./rules.js";
import { createScale, angleOf } from "./scale.js";

const MIN_SCALE = 44 / TOUCH, DROP_MS = 900, COUNT_MS = 3600;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createView(api, getState) {
  const me = api.me.id, friend = api.friend.id, frame = createFrame(api);
  const them = () => nameOf(api.friend.name), who = (p) => (p === me ? "You" : them());
  const nameIn = (s, id) => fullName(thing(id), s.levels), pictureOf = (s, id) => drawing(picture(id, s.levels[id]));
  let room = null, sent = 0, over = 0, fresh = false, hold = null;
  frame.el.prepend(drawing(`<svg width="0" height="0" class="wg-defs">${CLAY}</svg>`, "wg-defs"));

  /** The sentence in the bar. While the scale is moving it keeps the old points, so it does not tell the result early. */
  function tell(s) {
    const points = hold ?? s.points;
    api.hint(s.phase === "start" ? "" : `${s.round && s.phase !== "end" && s.phase !== "over" ? `Round ${s.round} of ${s.settings.rounds} · ` : ""}You ${points[me]} : ${points[friend]}`);
  }
  const draft = () => draftOf(api, getState());
  /** Is my choice closed: confirmed, or is the time over? */
  const closed = (s) => s.phase !== "explore" || s.locked[me] || sent === s.round || s.late || over === s.round;
  function keep(pick) { api.secret.keep({ round: getState().round, pick, room }); }

  // ---- the house ----
  function houseScreen() {
    const first = getState(), rooms = roomsOf(first.settings), limit = most(first.settings);
    const kept = api.secret.kept;
    room = rooms.includes(room) ? room : rooms.includes(kept?.room) ? kept.room : rooms[0];
    let touched = null, open = null, zoom = null, spots = new Map(), frameId = 0;

    const target = h("p.wg-target", { role: "status" }, h("span", {}, "Find"), " ", h("strong", {}, show(first.target.grams)));
    const tabs = h("div.wg-tabs", { role: "group", "aria-label": "Rooms" }, rooms.length > 1 && rooms.map((id) => h("button.wg-tab", { type: "button", "data-room": id, onclick: () => go(id) }, ROOM[id].name)));
    const stage = h("div.wg-stage"), tray = h("div.wg-tray", { hidden: true }), card = h("div.wg-card", { role: "status", hidden: true }), basket = h("div.wg-basket");

    const nudge = (el) => { el.classList.remove("wg-wobble"); void el.offsetWidth; el.classList.add("wg-wobble"); };
    function touch(id, el) {
      if (frame.paused) return;
      touched = id; nudge(el); api.sound.play("clay"); update(getState());
    }
    function go(id) {
      if (id === room && zoom) return;
      room = id; touched = null; openBox(null); keep(draft()); api.sound.play("whoosh"); build(); update(getState());
    }
    /** One thing: in the open, or in a drawer. */
    const label = (s, id) => nameIn(s, id) + (s.used.includes(id) ? ", already used" : "");

    function build() {
      zoom?.destroy(); cancelAnimationFrame(frameId); spots = new Map();
      const s = getState(), { things, boxes } = PLACES[room], world = h("div.wg-world", {}, drawing(roomPicture(room), "wg-walls"));
      const key = (work) => (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); work(); } };
      for (const b of boxes) {
        const act = () => openBox(b), spot = h("div.wg-box", { tabIndex: 0, role: "button", "aria-label": "Open: " + b.name, "data-box": b.id, onkeydown: key(act), onclick: act }, h("span", {}, b.name));
        Object.assign(spot.style, { left: b.x + "px", top: b.y + "px", width: b.w + "px", height: b.h + "px" });
        world.append(spot);
      }
      for (const t of things) {
        const act = () => touch(t.id, spot), [x, y, w, high] = t.touch;
        const spot = h("div.wg-thing", { tabIndex: 0, role: "button", "aria-label": label(s, t.id), "data-id": t.id, onkeydown: key(act), onclick: act }, pictureOf(s, t.id));
        Object.assign(spot.style, { left: x + "px", top: y + "px", width: w + "px", height: high + "px" });
        spot.firstChild.style.width = t.w + "px"; spot.firstChild.style.height = t.h + "px";
        spot.onfocus = () => { if (spot.matches(":focus-visible")) { zoom.el.firstChild.scrollTo(0, 0); zoom.fly(x + w / 2, y + high / 2, Math.max(zoom.scale, MIN_SCALE), 250); } };
        world.append(spot); spots.set(t.id, spot);
      }
      zoom = createZoom(world, { width: WIDTH, height: roomHeight(innerWidth < 900), max: 2.2, label: ROOM[room].name, tap });
      stage.append(zoom.el);
      // On a small page the room is larger than the window, so every thing is easy to touch. It is moved with one finger.
      const start = () => {
        const b = stage.getBoundingClientRect();
        if (!b.width) { frameId = requestAnimationFrame(start); return; }
        const cover = Math.max(b.width / WIDTH, Math.min(b.height / HEIGHT, 1));
        if (zoom.scale < MIN_SCALE) zoom.zoomTo(Math.max(MIN_SCALE, Math.min(cover, 0.7)), b.width / 2, b.height * 0.45);
      };
      frameId = requestAnimationFrame(() => { frameId = requestAnimationFrame(start); });
    }
    /** A tap in the room: what is there? The nearest thing wins, also a little beside it. */
    function tap(x, y) {
      if (open) return openBox(null);
      const { things, boxes } = PLACES[room], extra = Math.min(40, 10 / zoom.scale);
      const far = ([l, t, w, high]) => Math.hypot(Math.max(l - x, 0, x - l - w), Math.max(t - y, 0, y - t - high));
      const near = things.map((t) => ({ t, d: far(t.touch) })).sort((a, b) => a.d - b.d)[0];
      const box = boxes.find((b) => far([b.x, b.y, b.w, b.h]) === 0);
      if (box && near.d > 0) return openBox(box);
      if (near.d <= extra) return touch(near.t.id, spots.get(near.t.id));
      touched = null; update(getState());
    }
    function openBox(b) {
      if (b === open || (b && frame.paused)) return;
      const before = open;
      open = b; tray.hidden = !b; touched = null;
      if (!b) { if (before) { api.sound.play("drawer"); stage.querySelector(`.wg-box[data-box="${before.id}"]`)?.focus({ preventScroll: true }); } fill(tray); update(getState()); return; }
      const s = getState();
      api.sound.play("drawer");
      const close = iconButton("close", "Close " + b.name, () => openBox(null));
      fill(tray, h("div.wg-inside", { class: "wg-in-" + b.kind }, h("div.wg-inside-top", {}, h("strong", {}, b.name), close), h("div.wg-inside-things", {}, b.things.map((id) => {
        const el = h("button.wg-small", { type: "button", "aria-label": label(s, id), "data-id": id, onclick: () => touch(id, el) }, pictureOf(s, id));
        return el;
      }))));
      close.focus({ preventScroll: true });
      update(s);
    }
    tray.addEventListener("click", (e) => { if (e.target === tray) openBox(null); });
    tray.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); openBox(null); } });

    function choose(id) {
      const s = getState();
      if (closed(s) || frame.paused || s.used.includes(id)) return;
      const pick = draft(), has = pick.includes(id);
      if (!has && limit > 1 && pick.length >= limit) return;
      keep(has ? pick.filter((x) => x !== id) : limit === 1 ? [id] : [...pick, id]);
      api.sound.play(has ? "tap" : "drop"); update(s);
    }
    function confirm() {
      const s = getState();
      if (closed(s) || frame.paused || !draft().length) return;
      sent = s.round; api.sound.play("ready"); lockChoice(api, s); update(s);
    }
    function update(s) {
      const pick = s.phase === "explore" && !s.locked[me] ? draft() : api.secret.of("choice-" + s.round)?.pick ?? draft(), done = closed(s);
      for (const tab of tabs.querySelectorAll(".wg-tab")) tab.setAttribute("aria-pressed", String(tab.dataset.room === room));
      for (const el of stage.querySelectorAll("[data-id]")) {
        const { id } = el.dataset;
        el.classList.toggle("wg-used", s.used.includes(id)); el.classList.toggle("wg-chosen", pick.includes(id)); el.classList.toggle("wg-touched", touched === id);
      }
      for (const el of stage.querySelectorAll(".wg-box")) {
        const b = PLACES[room].boxes.find((x) => x.id === el.dataset.box);
        el.classList.toggle("wg-chosen", b.things.some((id) => pick.includes(id)));
      }
      card.hidden = !touched;
      if (touched) {
        const used = s.used.includes(touched), has = pick.includes(touched), full = !has && limit > 1 && pick.length >= limit;
        fill(card, h("strong.wg-name", {}, nameIn(s, touched)), used ? h("span", {}, "Already used in this match") : full ? h("span", {}, `You have ${limit} things`) : !done && (has && limit === 1 ? h("span.wg-yes", {}, "✓ Chosen") : button(has ? "Take it back" : "Choose", () => choose(touched), has ? "" : "primary")));
      }
      fill(basket, done
        ? h("p.wg-wait", {}, pick.length ? ["Your choice: ", h("strong", {}, pick.map((id) => nameIn(s, id)).join(" + ")), ". "] : s.late || over === s.round ? "The time is over, and you chose nothing. " : "", s.phase === "explore" && !s.late && !s.locked[friend] && [them(), " is still exploring…"])
        : [h("div.wg-chips", {}, pick.length ? pick.map((id) => h("span.wg-chip", {}, pictureOf(s, id), h("span", {}, nameIn(s, id)), limit > 1 && iconButton("close", "Take back " + nameIn(s, id), () => choose(id))))
          : h("p.tg-note", {}, limit > 1 ? "Choose 1 to 3 things. Their total counts." : "Look around, open the drawers, and choose one thing.")), primary("Confirm", confirm)]);
      const go_ = basket.querySelector(".primary"); if (go_) go_.disabled = !pick.length;
    }
    stage.append(tray, card);
    build();
    return { el: h("div.wg-house", {}, h("div.wg-head", {}, target, tabs), stage, basket), update, destroy() { cancelAnimationFrame(frameId); zoom?.destroy(); } };
  }

  // ---- the scale ----
  function scaleScreen() {
    const s = getState(), r = s.history.at(-1), moving = fresh && !calm();
    const load = (p) => r.picks[p].map((x) => ({ id: x.id, level: s.levels[x.id] }));
    const scale = createScale([load(me), load(friend)]), numbers = {}, sides = [["me", me], ["them", friend]];
    const plate = (key, p) => {
      numbers[key] = h("strong.wg-number", {}, r.totals[p] === null ? "—" : show(0));
      return h("div.wg-plate", { class: "wg-" + key }, h("span.wg-who", {}, h("i.wg-sign", { "aria-hidden": "true" }), who(p)), numbers[key], h("div.wg-facts", {},
        r.picks[p].length ? r.picks[p].map((x) => { const [, min, max] = usual(thing(x.id), s.levels); return h("p", {}, h("b", {}, nameIn(s, x.id) + ": "), `${show(x.grams)} `, h("span.wg-usual", {}, `(usually ${showRange(min, max)})`)); }) : h("p", {}, "Nothing chosen this time"),
        r.off[p] !== null && h("p.wg-off", {}, r.off[p] === 0 ? "Exactly right!" : `${show(r.off[p])} too ${r.totals[p] > r.target ? "heavy" : "light"}`),
        r.perfect[p] && h("p.wg-perfect", {}, "★ Perfect eye! +1")));
    };
    const same = r.winner === "both" && r.picks.host.map((x) => x.id).sort().join() === r.picks.guest.map((x) => x.id).sort().join();
    const verdict = h("h2.wg-verdict", { role: "status" }, r.winner === null ? "Nobody chose anything. No points." : r.winner === "both" ? (same ? "The same choice! 1 point for both." : "Equally close! 1 point for both.") : r.winner === me ? "You are closer!" : [them(), " is closer!"]);
    const go = primary("Next", () => { if (frame.paused) return; api.sound.play("ready"); api.send("next", { round: s.round }); }), note = h("p.tg-note", { role: "status" });
    const el = h("div.wg-weigh", { class: moving ? "wg-moving" : "" }, h("p.wg-target", {}, h("span", {}, "Target"), " ", h("strong", {}, show(r.target))), scale.el, h("div.wg-plates", {}, plate("me", me), plate("them", friend)), h("div.wg-after", {}, verdict, !s.honest && h("p.tg-warn", {}, "Something does not fit: this match cannot be counted."), note, go));
    const put = (t) => { // t from 0 to 1: the numbers count up, and the needles follow them
      const e = 1 - (1 - t) ** 3;
      for (const [key, p] of sides) {
        if (r.totals[p] === null) { scale.turn(key, -112); continue; }
        const g = r.totals[p] * e, shake = t < 1 ? Math.sin(t * 34) * 9 * (1 - t) : 0;
        scale.turn(key, angleOf(g / r.target - 1) + shake); numbers[key].textContent = show(t < 1 ? Number(g.toPrecision(3)) : r.totals[p]);
      }
    };
    const finished = () => { hold = null; tell(getState()); put(1); el.classList.remove("wg-moving"); if (moving) api.sound.play(r.perfect[me] || r.perfect[friend] ? "gold" : r.winner === me || r.winner === "both" ? "found" : "down"); };
    let flight = 0;
    if (moving) {
      hold = Object.fromEntries(Object.entries(s.points).map(([p, n]) => [p, n - r.points[p]])); put(0);
      frame.later(480, () => api.sound.play("thud"));
      frame.later(DROP_MS, () => {
        api.sound.play("creak");
        const begin = performance.now();
        const step = (now) => { const t = Math.min(1, Math.max(0, (now - begin) / COUNT_MS)); if (t < 1) { put(t); flight = requestAnimationFrame(step); } else finished(); };
        flight = requestAnimationFrame(step);
      });
    } else finished();
    return {
      el, destroy() { cancelAnimationFrame(flight); },
      update(state) {
        go.disabled = state.next[me]; go.textContent = state.next[me] ? "Waiting…" : state.round < state.settings.rounds ? "Next round" : "See the results";
        fill(note, state.next[friend] && !state.next[me] && [them(), " is ready."]);
      }
    };
  }

  // ---- the end ----
  const madeOf = (s, r, p) => (r.picks[p].length ? r.picks[p].map((x) => nameIn(s, x.id)).join(" + ") : "nothing");
  function endScreen() {
    const s = getState(), box = finishBox(api), winner = winnerOf(s), best = bestGuess(s), miss = funniestMiss(s);
    const story = (title, e, text) => { const r = s.history[e.round - 1]; return h("div.wg-story", {}, h("div.wg-story-things", {}, r.picks[e.by].map((x) => pictureOf(s, x.id))), h("div", {}, h("h3", {}, title), h("p", {}, who(e.by), ": ", text(r, madeOf(s, r, e.by))))); };
    return {
      el: h("div.tg-in.wg-end", {}, h("h2", {}, winner === null ? "The scale is in balance" : winner === me ? "You have the better eye" : [them(), " has the better eye"]), h("p.wg-score", {}, `You ${s.points[me]} : ${s.points[friend]} `, them()),
        best && story("Best guess", best, (r, name) => `${name}, ${r.off[best.by] === 0 ? "exactly right" : `${r.off[best.by] <= r.target * 0.1 ? "only " : ""}${show(r.off[best.by])} away`} from ${show(r.target)}`),
        miss && story("Funniest miss", miss, (r, name) => `${name} for ${show(r.target)}. It weighs ${show(r.totals[miss.by])}!`),
        h("ol.wg-rounds", {}, s.history.map((r, k) => h("li", {}, h("strong", {}, `Round ${k + 1}: ${show(r.target)}`), [me, friend].map((p) => h("div.wg-line", { class: r.winner === p || r.winner === "both" ? "wg-won" : "" }, h("span", {}, who(p), ": ", madeOf(s, r, p), r.totals[p] !== null && ` · ${show(r.totals[p])}`), h("b", {}, r.perfect[p] && "★ ", `+${r.points[p]}`)))))),
        box.el),
      update: box.update
    };
  }

  // Screens with a zoom or an animation must be stopped when the next one comes.
  let running = null, runningKey = null;
  const put = (key, build, s) => {
    if (key !== runningKey) { running?.destroy?.(); runningKey = key; running = null; }
    frame.show(key, () => (running = build()), s);
  };
  return {
    el: frame.el, social: frame.social,
    update(before, s, message) {
      if (!message) sent = 0;
      frame.status(s.phase === "explore" ? (s.locked[friend] ? "is ready" : "is exploring…") : s.phase === "show" ? (s.next[friend] ? "is ready" : "is looking at the scale…") : "is here");
      frame.atEnd(s.turn, () => { over = s.round; const now = getState(); if (!now.locked[me] && sent !== now.round) { sent = now.round; lockChoice(api, now); } running?.update?.(now); });
      fresh = before.phase !== "show" && s.phase === "show" && message?.type === "$reveal";
      if (s.phase === "start") put("start", () => ({ el: h("p.tg-note.wg-wait", {}, "The little house wakes up…") }), s);
      else if (s.phase === "explore" || s.phase === "reveal") put("house-" + s.round, houseScreen, s);
      else if (s.phase === "show") put("scale-" + s.round, scaleScreen, s);
      else put("end", endScreen, s);
      if (s.phase !== "show") hold = null;
      tell(s);
      if (message?.type === "$lock" && message.from === friend && !before.locked[friend]) api.sound.play("message");
      if (message && before.round !== s.round && s.round > 1) api.sound.play("turn");
    },
    result(s) {
      const best = bestGuess(s), miss = funniestMiss(s), line = (e) => { const r = s.history[e.round - 1]; return `${api.names[e.by]}: ${madeOf(s, r, e.by)}, ${show(r.totals[e.by])} for ${show(r.target)}`; };
      return { winner: winnerOf(s), verified: s.honest, lines: [
        { label: "Points", value: `${api.names.host} ${s.points.host} : ${s.points.guest} ${api.names.guest}` },
        ...(best ? [{ label: "Best guess", value: line(best) }] : []), ...(miss ? [{ label: "Funniest miss", value: line(miss) }] : []),
        ...s.history.map((r, k) => ({ label: `Round ${k + 1}, ${show(r.target)}`, value: ["host", "guest"].map((p) => `${madeOf(s, r, p)}${r.totals[p] === null ? "" : ` (${show(r.totals[p])})`}`).join(" and ") }))] };
    },
    setPaused: frame.setPaused, destroy() { running?.destroy?.(); frame.destroy(); }
  };
}
