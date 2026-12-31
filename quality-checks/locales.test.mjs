// `npm test`: the website's words (src/website/locales/te.json and en.json). TypeScript already fails the build
// when a key is missing in one language; this catches a key that is there but left empty by mistake.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const load = (lang) => JSON.parse(readFileSync(new URL(`../src/website/locales/${lang}.json`, import.meta.url), "utf8"));

// Empty on purpose:
// - en ui.wordPost: the Telugu hero adds words after the rotating one; English needs none (Hero.tsx).
// - en legal.note: the Telugu note says the English text wins where the two differ; the English page needs none.
const EMPTY_ON_PURPOSE = { te: [], en: ["ui.wordPost", "legal.note"] };

function emptyKeys(value, path = "") {
  if (typeof value === "string") return value.trim() ? [] : [path];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => emptyKeys(v, path ? path + "." + k : k));
  return [];
}

for (const lang of ["te", "en"]) {
  test(`${lang}.json has no empty text except the known ones`, () => {
    assert.deepEqual(emptyKeys(load(lang)).sort(), [...EMPTY_ON_PURPOSE[lang]].sort());
  });
}

// Owner, 18 Dec 2026: referral points are added at once. The Terms and the points texts must never bring the hold back.
test("no text says referral points wait on hold", () => {
  for (const [lang, hold] of [["en", /on hold/i], ["te", /నిలిపి ఉంచ/]]) {
    const { ui, legal } = load(lang);
    assert.doesNotMatch(JSON.stringify([ui, legal]), hold, lang);
  }
});

// 29 Dec 2026: the rupee rate is the server's (points_per_rupee; 10 until it sends one), so no text may carry a number of its own for it.
test("the value of points is the server's number, and points are never called cash", () => {
  for (const lang of ["te", "en"]) {
    const { ui, legal } = load(lang);
    assert.match(ui.ptRate, /₹1.*\{n\}/, lang);
    assert.doesNotMatch(JSON.stringify([{ ...ui, ptRate: "" }, legal]), /₹\s?\d/, lang);
    for (const said of [ui.ans10, JSON.stringify(legal.terms)]) assert.match(said, /Points are not cash|పాయింట్లు నగదు కాదు/, lang);
  }
});
