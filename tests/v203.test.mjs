// V10.99 · Captain, the Memory Keeper: off / quiet / light company, and the
// rules that find one real earlier memory (no AI, nothing made up).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as K from "../Public/js/keeper.mjs";

const strings = JSON.parse(fs.readFileSync(new URL("../Packages/LittleDaysCore/Sources/LittleDaysCore/Resources/i18n.json", import.meta.url)));
const pg = (date, extra = {}) => ({ bookId: "daily", date, momentId: "m-" + date, title: "", words: "", photo: "", ...extra });
const TODAY = "2026-12-03";

test("companion: light by default; quiet is the drawing only; off is enabled: false", () => {
  assert.equal(K.normalizeKeeper({ enabled: true }).companion, "light", "older journals read as light");
  assert.equal(K.normalizeKeeper({ enabled: true, companion: "loud" }).companion, "light");
  const light = K.normalizeKeeper({ enabled: true, proactive: true });
  const quiet = K.normalizeKeeper({ enabled: true, companion: "quiet", proactive: true });
  const off = K.normalizeKeeper({ enabled: false, companion: "light" });
  assert.equal(K.modeAllows(light, "recommend"), true);
  assert.equal(K.modeAllows(light, "celebrate"), true);
  assert.equal(K.modeAllows(quiet, "recommend"), false, "quiet finds no memories");
  assert.equal(K.modeAllows(quiet, "celebrate"), false);
  assert.equal(K.modeAllows(quiet, "proactive"), false, "quiet never speaks first, even with the old switch on");
  assert.equal(K.modeAllows(light, "proactive"), true, "the person's own hello-first switch still counts in light");
  for (const what of ["invite", "recommend", "celebrate", "proactive"]) assert.equal(K.modeAllows(off, what), false, `off: no ${what}`);
  assert.equal(K.modeAllows(light, "memories"), false, "chat still never quotes pages");
  assert.equal(K.modeAllows(light, "feedback"), false);
});

test("recommendMemory: this day in an earlier year → a week ago → a month ago → a new memory book → any earlier page", () => {
  const pages = [pg("2024-12-03", { title: "两年前" }), pg("2025-12-03", { title: "去年" }), pg("2026-11-26", { photo: "photo:w" }), pg("2026-11-03", { words: "一个月前" }), pg("2026-06-01", { title: "夏天" })];
  const books = [{ id: "mb", createdAt: "2026-11-20T08:00:00.000Z", pages: 4 }];
  const seen = [];
  const order = [];
  for (let i = 0; i < 8; i++) {
    const m = K.recommendMemory({ pages, books }, TODAY, { exclude: seen });
    if (!m) break;
    order.push(`${m.kind}:${m.kind === "book" ? m.bookId : m.date}`);
    seen.push(K.memoryKey(m));
  }
  assert.deepEqual(order, ["onThisDay:2025-12-03", "onThisDay:2024-12-03", "weekAgo:2026-11-26", "monthAgo:2026-11-03", "book:mb", "random:2026-06-01"]);
  const first = K.recommendMemory({ pages, books }, TODAY);
  assert.equal(first.years, 1);
  assert.equal(first.more, true);
  assert.equal(K.recommendMemory({ pages, books }, TODAY, { exclude: seen }), null, "all shown: nothing new is made up");
});

test("recommendMemory: never today, never a page with nothing in it, no pages → null; an old memory book is not 'recent'", () => {
  assert.equal(K.recommendMemory({ pages: [], books: [] }, TODAY), null);
  assert.equal(K.recommendMemory({ pages: [pg(TODAY, { title: "今天" }), pg("2026-11-01")] }, TODAY), null, "today's page and an empty page are not memories");
  const m = K.recommendMemory({ pages: [pg("2026-01-05", { title: "冬" })], books: [{ id: "old", createdAt: "2026-02-01T00:00:00Z", pages: 3 }, { id: "empty", createdAt: "2026-12-01T00:00:00Z", pages: 0 }] }, TODAY);
  assert.equal(m.kind, "random");
  assert.equal(m.date, "2026-01-05");
  assert.equal(m.more, false);
  // A page with a photo is picked before words alone (it looks like a memory).
  const pick = K.recommendMemory({ pages: [pg("2026-03-01", { title: "words" }), pg("2026-03-02", { photo: "media:p" })] }, TODAY);
  assert.equal(pick.photo, "media:p");
  // 31 March: there is no 31 February, so "a month ago" is skipped, not moved.
  assert.equal(K.recommendMemory({ pages: [pg("2026-02-28", { title: "二月" })] }, "2026-03-31").kind, "random");
});

test("pagePhoto: the backdrop, the page photo, else the first real photo layer (not generated, not decoration)", () => {
  assert.equal(K.pagePhoto({ backdrop: "photo:a", layers: [] }), "photo:a");
  assert.equal(K.pagePhoto({ photo: "media:b" }), "media:b");
  assert.equal(K.pagePhoto({ layers: [{ kind: "photo", mediaRef: "photo:g", gen: true }, { kind: "photo", mediaRef: "photo:d", deco: true }, { kind: "photo", mediaRef: "media:c" }] }), "media:c");
  assert.equal(K.pagePhoto({}), "");
});

test("every new Captain / Reader line exists in Chinese and English; Chinese uses 开铺手帐, never 'Capiday'", () => {
  const keys = Object.keys(strings).filter((k) => /^cap\.|^reader\.(share|hint|controls)/.test(k));
  assert.ok(keys.length >= 30, `${keys.length} keys`);
  for (const k of keys) {
    assert.ok(strings[k].zh && strings[k].en, k);
    assert.doesNotMatch(strings[k].zh, /Capiday/, k);
  }
});
