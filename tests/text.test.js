import test from "node:test";
import assert from "node:assert/strict";
import { compare, normalize, cleanText, isText, hasLetters, rootsOf, oneLetterOff } from "../docs/js/shared/text.js";
import { pair } from "./helpers.js";
import { createGameApi } from "../docs/js/shared/game-api.js";

const Z = "\u200c";
const SAME = [
  ["Sea", "sea"], ["  tea   house ", "Tea house"], ["Tea-house!", "tea house"], ["don't", "dont"], ["don’t", "don't"], ["COFFEE…", "coffee"], ["ice\u00a0cream", "ice cream"],
  ["كتێب", "کتێب"], ["ماسي", "ماسی"], ["ماسى", "ماسی"], ["ھەنگوین", "هەنگوین"], [`ه${Z}نار`, "ەنار"], [`پ${"ه" + Z}نیر`, "پەنیر"], [`پ${"ھ" + Z}نیر`, "پەنیر"], ["چـــا", "چا"], ["نانٌ", "نان"], ["دَریا", "دریا"],
  ["چا\u200f", "چا"], ["\u200eچا", "چا"], ["چا؟", "چا"], ["نان، ماست", "نان ماست"], ["٢٠٢٦", "2026"], ["۲۰۲۶", "2026"], ["ڕۆژی ١", "ڕۆژی 1"], ["گوڵ\u200d", "گوڵ"], ["دەریا 🌊", "دەریا"], ["و\u065aلات", "ۆلات"], ["ﻛﺘﺎﺏ", "کتاب"], ["چا  و  شەکر", "چا و شەکر"], ["Café", "cafe\u0301"], ["كوردستان", "کوردستان"]
];
const CLOSE = [
  ["ڕووبار", "رووبار"], ["دڵ", "دل"], ["ڕۆژ", "ڕوژ"], ["شێر", "شیر"], ["قاوە", "قاوه"], ["پەنجەره", "پەنجەرە"], ["هەڵپەڕکێ", "هەلپەرکی"], ["cat", "cats"], ["berry", "berries"], ["party", "parties"], ["slice", "slices"], ["cheese", "cheesy"],
  ["swim", "swimming"], ["the sea", "sea"], ["teahouse", "tea house"], ["breakfast", "brekfast"], ["morning", "mornign"], ["window", "windwo"], ["کتێب", "کتێبەکە"], ["کتێب", "کتێبەکان"], ["چیا", "چیاکە"], ["ماسی", "ماسییەکە"], ["گوڵ", "گوڵێک"], ["ماڵ", "ماڵم"], ["هاوڕێ", "هاوڕێکان"], ["چایخانە", "چایخنە"], ["baking", "bake"], ["dream", "dreams"], ["خەون", "خەونەکانمان"], ["red apple", "red apples"]
];
const DIFFERENT = [["sea", "دەریا"], ["cup", "morning"], ["tea", "sea"], ["cat", "car"], ["art", "party"], ["نان", "ناو"], ["چا", "با"], ["شەو", "خەو"], ["moon", "mood"], ["2026", "2027"], ["20261", "20262"], ["", ""], ["!!", "??"], ["dog", "dogma"], ["tea house", "house tea"], ["بەفر", "باران"]];

test("text: at least 60 pairs are compared as written in the task", () => {
  assert.ok(SAME.length + CLOSE.length + DIFFERENT.length >= 60);
  for (const [list, answer] of [[SAME, "same"], [CLOSE, "close"], [DIFFERENT, "different"]])
    for (const [a, b] of list) { assert.equal(compare(a, b), answer, `${a} | ${b}`); assert.equal(compare(b, a), answer, `${b} | ${a}`); }
});

test("text: letters that can make another word are never changed", () => {
  for (const c of "ڕڵۆێە") assert.equal(normalize("ا" + c + "ا"), "ا" + c + "ا");
  assert.equal(normalize("هات"), "هات", "ه without the joiner stays");
});

test("text: cleaning for sending keeps Kurdish letters and joiners, and removes traps", () => {
  assert.equal(cleanText(`  نه${Z}ورۆز   پیرۆز \n`), `نه${Z}ورۆز پیرۆز`);
  assert.equal(cleanText("a\u202eb\u0000c\n\nd"), "ab c d");
  assert.equal(cleanText("one\r\n\n\n\n two\t x", true), "one\n\ntwo x");
  assert.ok(isText("چا", 5)); assert.ok(isText("<b>", 5)); assert.ok(!isText(" x", 5)); assert.ok(!isText("abcdef", 5)); assert.ok(!isText("", 5)); assert.ok(!isText(5, 5)); assert.ok(!isText("a\nb", 5)); assert.ok(isText("a\nb", 5, 1, true));
  assert.ok(hasLetters("٧")); assert.ok(!hasLetters("😂 !"));
  assert.ok(rootsOf("slicing").has("slice")); assert.ok(oneLetterOff("abcde", "abcd")); assert.ok(!oneLetterOff("abcde", "abxyz"));
});

test("a match can hold many named secrets, and none leaves its device before the reveal", () => {
  const got = { host: [], guest: [] }, wire = [];
  const p = pair({ makeGame: (match) => ({ api: createGameApi(match), onMessage: (m) => got[match.me].push(m), getState: () => 0, restore() {}, onPause() {}, onResume() {} }) });
  const { host, guest } = p.sides, push = p.line.wire.push;
  p.line.wire.push = function (...x) { wire.push(JSON.stringify(x)); return push.apply(this, x); };
  host.game.api.secret.lock("apple", "word-1"); host.game.api.secret.lock("other", "word-1"); guest.game.api.secret.lock("pear", "word-1"); host.game.api.secret.lock("plum", "word-2"); p.deliver();
  assert.ok(!/apple|pear|plum/.test(wire.join("")));
  assert.deepEqual(got.guest.map((m) => [m.from, m.type, m.data.label]), [["host", "$lock", "word-1"], ["host", "$lock", "word-2"], ["guest", "$lock", "word-1"]]);
  assert.equal(host.game.api.secret.of("word-1"), "apple");
  host.game.api.secret.reveal("word-1"); host.game.api.secret.reveal("word-1"); host.game.api.secret.reveal("nothing"); p.deliver();
  assert.deepEqual(got.guest.slice(3).map((m) => m.data), [{ label: "word-1", secret: "apple", valid: true }]);
  p.sides.guest.match.act("$reveal", { label: "word-1", secret: "melon", salt: "0".repeat(32) }); p.deliver();
  assert.equal(got.host.at(-1).data.valid, false, "a changed secret does not fit the lock");
  for (const label of ["__proto__", "", "A", 5]) p.sides.guest.match.act("$lock", { label, hash: "a".repeat(64) });
  const n = got.host.length; p.deliver(); assert.equal(got.host.length, n);
  p.disconnect(); p.reconnect(["host", "guest"]);
  p.sides.host.game.api.secret.reveal("word-2"); p.deliver(); assert.deepEqual(got.guest.at(-1).data, { label: "word-2", secret: "plum", valid: true });
});
