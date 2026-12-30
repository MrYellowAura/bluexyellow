import test from "node:test";
import assert from "node:assert/strict";
import { colorsFor, areColors, swapStep, ROLES } from "../docs/js/lobby/colors.js";

const menu = { screen: "menu", colors: colorsFor("blue"), swap: null };

test("LOCKED: blue is the girl with the dolphin, yellow the boy with the sunflower, and never both the same", () => {
  assert.deepEqual([ROLES.blue.who, ROLES.blue.symbol, ROLES.yellow.who, ROLES.yellow.symbol], ["girl", "dolphin", "boy", "sunflower"]);
  assert.deepEqual([colorsFor("blue"), colorsFor("yellow")], [{ host: "blue", guest: "yellow" }, { host: "yellow", guest: "blue" }]);
  for (const c of [null, {}, { host: "blue", guest: "blue" }, { host: "red", guest: "blue" }, { host: "constructor", guest: "blue" }]) assert.equal(areColors(c), false);
});

test("LOCKED: a swap needs the other player, and nobody can answer their own request", () => {
  for (const [asks, answers] of [["host", "guest"], ["guest", "host"]]) {
    const asked = { ...menu, ...swapStep(menu, asks, "ask") };
    assert.deepEqual([asked.swap, asked.colors], [asks, menu.colors]);
    for (const what of ["yes", "no", "ask"]) assert.equal(swapStep(asked, asks, what), null);
    assert.equal(swapStep(asked, answers, "cancel"), null);
    assert.deepEqual(swapStep(asked, answers, "yes"), { colors: colorsFor("yellow"), swap: null });
    assert.deepEqual(swapStep(asked, answers, "ask"), { colors: colorsFor("yellow"), swap: null }, "both asked");
    assert.deepEqual(swapStep(asked, answers, "no"), { colors: menu.colors, swap: null });
    assert.deepEqual(swapStep(asked, asks, "cancel"), { colors: menu.colors, swap: null });
  }
  for (const what of ["yes", "no", "cancel", "other", null]) assert.equal(swapStep(menu, "guest", what), null);
});

test("LOCKED: no swap during a game", () => {
  for (const screen of ["waiting", "setup", "match", "results"]) for (const what of ["ask", "yes"]) assert.equal(swapStep({ ...menu, screen, swap: "host" }, "guest", what), null);
});
