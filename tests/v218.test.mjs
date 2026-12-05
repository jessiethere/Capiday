// V10.113 · Persona feedback round (2026-12-04): words never cut off, page
// order that stays where people expect, photos with no time on their own
// page, dates from the trip. Synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { orderPages, pageKey } from "../Public/js/pages.mjs";
import { dateRange } from "../Public/js/book-share.mjs";
import { layoutPhonePage } from "../Public/js/phone-layout.mjs";
import { suggestTextSplit, sentencePieces } from "../Public/js/scrapbook-layout.mjs";
import * as M from "../Public/js/memory-book.mjs";

const app = fs.readFileSync(new URL("../Public/app.js", import.meta.url), "utf8");
const strings = JSON.parse(fs.readFileSync(new URL("../Packages/LittleDaysCore/Sources/LittleDaysCore/Resources/i18n.json", import.meta.url)));
const para = "地铁二号线，早上八点四十。车厢里一半的人在刷短视频，另一半闭着眼睛假装自己还在床上。我对面站着一个穿灰色 hoodie 的男生，耳机里漏出来的是 Lo-fi。";

test("CAP-067 · a page that is not in the custom order goes after its own day, not to the end", () => {
  const p = (id, date) => ({ id, date, moment: { id } });
  const a = p("a", "2026-11-15"),
    b = p("b", "2026-11-16"),
    c = p("c", "2026-11-17"),
    d = p("d", "2026-11-19");
  const book = { pageOrder: "custom", customOrder: [b, a, c, d].map(pageKey) };
  // a new page of 11-16 (单独成一页) and one moved to 11-15
  const n16 = p("n16", "2026-11-16"),
    n15 = p("n15", "2026-11-15"),
    n18 = p("n18", "2026-11-18");
  const out = orderPages([a, n15, b, n16, c, n18, d], book).map((x) => x.id);
  assert.deepEqual(out, ["b", "n16", "a", "n15", "c", "n18", "d"], "after the last page of its day; a new day before the first later day");
  assert.deepEqual(orderPages([a, b, c, d], book).map((x) => x.id), ["b", "a", "c", "d"], "pages already placed never move");
  const late = p("late", "2026-12-01");
  assert.equal(orderPages([a, b, c, d, late], book).at(-1).id, "late", "a day after every other goes last");
});

test("CAP-066 · photos with no time taken get a page of their own (待确认); nothing lost, order kept", () => {
  const ph = (order, reliable = true) => ({ kind: "photo", aspect: 1.5, order, reliable, time: reliable ? Date.parse("2026-11-17T10:00:00") + order * 60000 : null });
  const items = [ph(0), ph(1), ph(2, false), ph(3), ph(4)];
  for (const phone of [false, true]) {
    const pages = M.planPages(items, 0, { phone });
    assert.deepEqual(pages.flatMap((pg) => pg.items.map((i) => i.order)), [0, 1, 2, 3, 4], "every photo, in order");
    const loose = pages.filter((pg) => pg.items.some((i) => i.reliable === false));
    assert.equal(loose.length, 1);
    assert.ok(loose[0].unsure && loose[0].items.every((i) => i.reliable === false), "the photo with no time is alone on its page");
  }
  // items without the field (older callers) are unchanged
  const plain = Array.from({ length: 12 }, (_, i) => ({ kind: "photo", aspect: 1, id: i }));
  assert.deepEqual(M.planPages(plain, 0).map((p) => p.items.length), [1, 3, 2, 4, 2]);
  assert.match(app, /m\.dateUncertain = true/, "a page with no sure time is marked 待确认");
});

test("CAP-073 · a book's dates are its earliest and latest day, whatever the reading order", () => {
  const pages = [{ date: "2026-11-22" }, { date: "2026-11-20" }, { date: "2026-11-21" }];
  assert.deepEqual(dateRange(pages), { from: "2026-11-20", to: "2026-11-22" });
  assert.equal(dateRange([]), null);
  assert.match(fs.readFileSync(new URL("../Public/js/personal-ui.mjs", import.meta.url), "utf8"), /function coverDateOf\(book, ctx\)[\s\S]*book\.memory\.from/, "a memory book's cover takes the trip's month");
});

test("CAP-065 · a 9:16 page counts every paragraph's lines; long words are split between sentences", () => {
  const one = layoutPhonePage({ visuals: [], title: para.repeat(3) }, "editorial", 0);
  const paras = layoutPhonePage({ visuals: [], title: Array(3).fill(para).join("\n") }, "editorial", 0);
  const size = (r) => r.layers.find((l) => l.bind === "title").fontSize;
  assert.ok(size(paras) <= size(one), "the same words in paragraphs never get a larger size than in one run (they need more lines)");
  const long = Array(7).fill(para).join("\n");
  const split = suggestTextSplit({ visuals: [], audio: [], title: long, time: "08:10", folio: "CAPIDAY · NO. 04" }, "editorial");
  assert.ok(split && split.texts.length >= 2, "more than a page: several pages");
  assert.equal(split.texts.join(""), long, "every word kept, in order");
  assert.ok(sentencePieces(long).length > 7);
  for (const key of ["jot.savedPages", "jot.previewPages", "words.full", "words.fullTitle", "words.over", "words.continuedN", "words.continuedN1", "words.cannotSplit", "layout.scrapbook"])
    assert.ok(strings[key]?.zh && strings[key]?.en, `${key} in both languages`);
  assert.match(app, /function jotMoments\(/);
  assert.match(app, /function continueWordsOnNextPage\(/);
});

test("CAP-068 / CAP-069 / CAP-070 / CAP-071 / CAP-072 are wired", () => {
  assert.match(app, /function pageIsBlank\(m\)/);
  assert.match(app, /dropNewBlankPages\(\);\n    if \(editorIsEmpty\(\)\)/, "完成 drops pages left blank first");
  assert.match(app, /event\.isComposing/, "Enter while composing Chinese is left alone");
  assert.match(app, /const keepTop = dialog\.open/, "the Book Style sheet keeps its scroll");
  assert.match(app, /DateTag\.formatDateTag\(shown\?\.page\.date/, "the date tag example uses the book's own date");
  assert.match(app, /await media\.acquire\(\[\.\.\.mediaReferences\(\{ entries: \[\], books: \[\], checks: \[\], drafts: \{ day: \{ moments: pages/);
  assert.match(app, /!readerChrome\) \{\n    clearTimeout\(readerTapTimer\);/, "a photo tap shows the controls first");
  assert.ok(!/清理浏览器/.test(strings["s2.storageNote"].zh), "no browser wording for app users");
});
