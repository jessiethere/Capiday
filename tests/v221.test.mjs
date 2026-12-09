// V10.116 · QA round 3 fixes (pure functions and code checks; the browser
// suite is tests/v221-browser.cjs). Synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { orderPages } from "../Public/js/pages.mjs";
import { refitLayers } from "../Public/js/page-ratio.mjs";
import { shortName, pageLabel, dayLabel } from "../Public/js/page-label.mjs";
import { formatDuration, longWords } from "../Public/js/canvas.mjs";
import { searchJournal } from "../Public/js/search.mjs";

const app = readFileSync(new URL("../Public/app.js", import.meta.url), "utf8");
const i18n = JSON.parse(readFileSync(new URL("../Packages/LittleDaysCore/Sources/LittleDaysCore/Resources/i18n.json", import.meta.url), "utf8"));
const t = (key) => key;
const item = (date, id) => ({ date, moment: { id }, entry: { date } });

test("CAP-067 reopened: a page outside a custom order lands among its neighbours in time", () => {
  // The order runs newest month first (November, then October).
  const pages = [item("2026-10-02", "a"), item("2026-10-20", "b"), item("2026-11-05", "c"), item("2026-11-25", "d"), item("2026-11-10", "new")];
  const book = { pageOrder: "custom", customOrder: ["2026-11-05|c", "2026-11-25|d", "2026-10-02|a", "2026-10-20|b"] };
  const keys = orderPages(pages, book).map((p) => p.moment.id);
  assert.deepEqual(keys, ["c", "new", "d", "a", "b"], "right after 11-05 (the nearest date before it), not at the top");
  // Earlier than every page: just before the earliest one.
  const early = orderPages([...pages.slice(0, 4), item("2026-09-01", "old")], book).map((p) => p.moment.id);
  assert.deepEqual(early, ["c", "d", "old", "a", "b"]);
});

test("CAP-120: 4:5 → 9:16 → 4:5 gives every place back exactly; an edit in between refits", () => {
  const page = () => ({ layers: [{ id: "p", kind: "photo", x: 30, y: 20, w: 40, h: 30 }, { id: "t", kind: "text", x: 50, y: 80, scale: 1 }] });
  const a = page();
  const start = structuredClone(a.layers);
  for (let i = 0; i < 3; i++) {
    refitLayers(a, "9:16");
    refitLayers(a, "4:5", "9:16");
  }
  assert.deepEqual(a.layers, start, "three round trips, nothing drifted");
  assert.equal(a.ratioOrigin, undefined);
  // Through 1:1 and back.
  const b = page();
  refitLayers(b, "1:1");
  refitLayers(b, "9:16", "1:1");
  refitLayers(b, "4:5", "9:16");
  assert.deepEqual(b.layers, start);
  // Moved on the way: refitted from where it is now, not put back.
  const c = page();
  refitLayers(c, "9:16");
  c.layers[0].x = 70;
  refitLayers(c, "4:5", "9:16");
  assert.notDeepEqual(c.layers, start);
});

test("CAP-126: words kept as a page's title show as a short name (first sentence, ≤ 20)", () => {
  const long = "【2-1】今天的风很轻，街角的面包店飘出黄油的香味，我在路边站了好一会儿。【2-2】今天的风很轻。";
  assert.equal(shortName(long), "【2-1】今天的风很轻，街角的面包店飘…");
  assert.equal(shortName("早晨的第一杯咖啡"), "早晨的第一杯咖啡", "a real name is kept as written");
  const page = { title: long, layers: [] };
  const label = pageLabel(page, { t });
  assert.equal(label.title, long, "the title itself is not changed");
  assert.ok([...label.label].length <= 21, label.label);
  assert.ok([...dayLabel({ title: "", moments: [page] }, { t })].length <= 21);
  // Search shows the short name; the words found are in the snippet.
  const state = { entries: [{ id: "e", date: "2026-12-01", title: "", body: "", isDemo: false, bookId: "daily", layers: [], media: [], moments: [{ id: "m", time: "", title: long, body: "", layers: [], media: [] }] }], drafts: {}, books: [{ id: "daily", title: "我的手帐" }], checks: [], plans: {} };
  const hit = searchJournal(state, "黄油").pages[0];
  assert.ok([...hit.title].length <= 21, hit.title);
  assert.match(hit.snippet, /黄油/);
});

test("CAP-098: a clip's length is rounded the same way in every list", () => {
  assert.equal(formatDuration(6.6), "0:07");
  assert.equal(formatDuration(6.4), "0:06");
  assert.equal(formatDuration(0), "0:00");
  assert.equal(formatDuration(59.6), "1:00");
});

test("CAP-089: a text page that carries on the words starts from the top, with no name line", () => {
  assert.equal(longWords({ wordsFrom: "m1", title: "", body: "短短一句。" }), true);
  assert.equal(longWords({ title: "", body: "短短一句。" }), false);
  const canvas = readFileSync(new URL("../Public/js/canvas.mjs", import.meta.url), "utf8");
  assert.match(canvas, /carriesOn\(page\) \? "" : `<div class="canvas-title"/);
  assert.equal(i18n["words.over"].zh, "后面还有字 · 接到下一页 ›");
});

test("CAP-122: search shows the first 60 and offers the rest", () => {
  const moments = Array.from({ length: 75 }, (_, i) => ({ id: `m${i}`, time: "", title: `咖啡 ${i}`, body: "", layers: [], media: [] }));
  const state = { entries: [{ id: "e", date: "2026-12-01", title: "", body: "", isDemo: false, bookId: "daily", layers: [], media: [], moments }], drafts: {}, books: [{ id: "daily", title: "日常" }], checks: [], plans: {} };
  const first = searchJournal(state, "咖啡");
  assert.equal(first.pages.length, 60);
  assert.equal(first.total, 75);
  assert.equal(searchJournal(state, "咖啡", { limit: 120 }).pages.length, 75);
});

test("round 3: the fixes are wired in the App (code checks)", () => {
  // CAP-118 (P0): with 首页隐藏今天, the drafts card names no words.
  assert.match(app, /privacyOn\("hideToday"\)/);
  assert.match(app, /drafts\.hiddenCount/);
  // CAP-082 / CAP-078: one tap walks the whole chain; the room of a centred box.
  assert.match(app, /function wordsChain\(entry, p\)/);
  assert.match(app, /function continueAlong\(here, placed, made\)/);
  // Round 10 (phase C): on a quick / 今日灵感 page the room ends at the date at the bottom (padB).
  assert.match(app, /room = \(2 \* Math\.min\(mid - c\.top - padT?, c\.bottom - padB - mid\)\)/);
  assert.match(app, /t\("words\.overAsk"\)/);
  assert.ok(i18n["words.continuedOn"], "words that go into a page already there say so");
  // CAP-128: A+ / A− on one page of a chain sizes all of it.
  assert.match(app, /for \(const other of wordsChain\(editor, page\)\)/);
  // CAP-129: a tap on the type bar is its own undo step.
  assert.match(app, /inlineTyping = false; \/\/ QA r3 \(CAP-129\)/);
  // CAP-119: PDF parts; CAP-125: video pages carry their cover.
  assert.match(app, /data-action="share-pdf" data-book="\$\{esc\(book\.id\)\}" data-part=/);
  assert.match(app, /videoPoster: true/);
  // CAP-121 / CAP-063 / CAP-124 / CAP-079 / CAP-123.
  assert.match(app, /const relayout = shapeNote === "ratioRelayout"/);
  assert.match(app, /if \(fix \|\| page\.dateUncertain\) fixPage\(page\)/);
  assert.match(app, /async function moveDayFromStudio\(to, input\)/);
  assert.match(app, /case "draft-continue"|actionName === "draft-continue"/);
  // CAP-127: the drafts card names the journal of the page that opens; status 有修改.
  assert.match(app, /opens\?\.bookId \|\| draft\.bookId/);
  assert.ok(i18n["status.changed"]);
  // CAP-130 / CAP-131: the calendar's journal filter; a new page's journal.
  assert.match(app, /function dayMarks\(key, bookDay = null\)/);
  assert.match(app, /actionName === "calendar-read-book"/);
  assert.match(app, /function bookForDay\(date\)/);
  // CAP-134: a day written now opens on its first page.
  assert.match(app, /studioDayWasSaved \? pages\.findIndex/);
  // CAP-135: the top and bottom bands of the reader bring the controls back.
  assert.match(app, /event\.clientY < Math\.max\(band\.top, safeTop\(\)\) \+ 64/);
  // CAP-136: delete answers in red; 30 days said.
  assert.match(i18n["day.clearLast"].zh, /30 天/);
  assert.match(app, /askConfirm\(t\("moment\.deleteConfirm"\), \{ ok: t\("delete"\), danger: true \}\)/);
  // CAP-137: backup names carry the time; today says 今天.
  assert.match(app, /Capiday-Backup-\$\{dateKey\(\)\}-\$\{hhmm\}/);
  assert.ok(i18n["backup.whenToday"]);
  // CAP-138 / CAP-139 / CAP-140 / CAP-141 / CAP-142 / CAP-097.
  assert.match(app, /book\?\.customOrder\?\.length\) \{\s*const first = new Map\(\)/);
  assert.match(app, /if \(!o\.hideDate && !pageShowsDate\(copy\)\) stampPageDate/);
  assert.match(app, /data-action="share-pick-all"/);
  assert.match(app, /stickerSwapFor && stickerSwapFor === selectedLayer/);
  assert.match(app, /if \(bookCounts\(state\(\), bookId\)\.pages\) openReader\(bookId\)/);
  assert.doesNotMatch(i18n["ms.saved"].zh, /我的手帐/);
});

test("CAP-120 (QA r4 N1): an edit while 9:16 does not shrink the page on the way back, round after round", async () => {
  const { contentScale } = await import("../Public/js/page-ratio.mjs");
  const page = () => ({ layers: [{ id: "p", kind: "photo", x: 30, y: 20, w: 40, h: 30 }, { id: "t", kind: "text", x: 50, y: 80, scale: 1 }, { id: "s", kind: "sticker", x: 80, y: 90, scale: 1 }] });
  const a = page();
  for (let i = 0; i < 4; i++) {
    refitLayers(a, "9:16");
    a.layers[2].x += 1; // moved while 9:16
    refitLayers(a, "4:5", "9:16");
  }
  assert.equal(a.layers[0].w, 40, "the photo keeps its size");
  assert.equal(a.layers[1].scale, 1, "the words keep their size");
  assert.ok(Math.abs(a.layers[0].y - 20) < 0.05 && Math.abs(a.layers[1].y - 80) < 0.05);
  // A 9:16 page that really fills its height still fits 4:5 by shrinking.
  const tall = { pageRatio: "9:16", layers: [{ id: "a", kind: "photo", x: 50, y: 5, w: 40, h: 8 }, { id: "b", kind: "photo", x: 50, y: 95, w: 40, h: 8 }] };
  assert.ok(contentScale(tall, "9:16", "4:5") < 0.75);
});

test("CAP-120 (QA r4 N2): a page the App laid out keeps its layout for the way back (code checks)", () => {
  assert.match(app, /m\.ratioRelaid\?\.ratio === shape && m\.ratioRelaid\.look === lookHash\(m\)/);
  assert.match(app, /if \(relaidFrom\) m\.ratioRelaid = \{ \.\.\.relaidFrom, look: lookHash\(m\) \}/);
  assert.match(app, /const RELAID_KEYS = \["layers"/);
});

test("CAP-156 / CAP-155 (QA r4): a break before the cut is kept; words past a name line go on in the words (code checks)", () => {
  // Round 11 (QA-R10D-4): the white space on both sides of the cut (a break
  // just before it included) is kept exactly; the join ends at the last break.
  assert.match(app, /const gap = text\.slice\(kept\.length, cut\) \+/);
  assert.match(app, /const join = nl >= 0 \? gap\.slice\(0, nl \+ 1\) : gap;/);
  assert.match(app, /if \(key === "title" && !placed\) \{/);
});

test("QA r4 Z4-3: a newest-first custom order takes a new or moved-in page among its neighbours", () => {
  const pages = [item("2026-11-26", "a"), item("2026-11-20", "b"), item("2026-11-09", "c"), item("2026-11-07", "d"), item("2026-10-27", "e")];
  const book = { pageOrder: "custom", customOrder: ["2026-11-26|a", "2026-11-20|b", "2026-11-09|c", "2026-11-07|d", "2026-10-27|e"] };
  const out = orderPages([...pages, item("2026-12-05", "today"), item("2026-11-08", "back"), item("2026-11-20", "same")].sort((x, y) => x.date.localeCompare(y.date)), book).map((p) => p.moment.id);
  assert.deepEqual(out, ["today", "a", "b", "same", "c", "back", "d", "e"]);
  // Placed pages never move.
  assert.deepEqual(orderPages(pages, book).map((p) => p.moment.id), ["a", "b", "c", "d", "e"]);
});

test("QA r4 X3: a page back from 最近删除 returns to its place in a custom order", async () => {
  const Trash = await import("../Public/js/trash.mjs");
  let n = 0;
  const makeId = () => `id${++n}`;
  const m = (id) => ({ id, title: id, body: "words " + id, bookId: "kid", layers: [], media: [] });
  const state = {
    books: [{ id: "kid", title: "孩子成长", pageOrder: "custom", customOrder: ["2026-11-26|p1", "2026-11-20|p2", "2026-11-14|p3", "2026-11-01|p4"] }],
    entries: [
      { id: "e1", date: "2026-11-26", bookId: "kid", moments: [m("p1")], layers: [], media: [] },
      { id: "e2", date: "2026-11-20", bookId: "kid", moments: [m("p2")], layers: [], media: [] },
      { id: "e3", date: "2026-11-14", bookId: "kid", moments: [m("p3")], layers: [], media: [] },
      { id: "e4", date: "2026-11-01", bookId: "kid", moments: [m("p4")], layers: [], media: [] },
    ],
    drafts: {},
    trash: [],
  };
  const [gone] = Trash.trashPages(state, ["2026-11-20|p2"], { makeId });
  // The order was saved again without it (as 管理页面 does).
  state.books[0].customOrder = state.books[0].customOrder.filter((k) => k !== "2026-11-20|p2");
  const r = Trash.restoreItem(state, gone.id, { makeId });
  assert.equal(r.ok, true);
  assert.deepEqual(state.books[0].customOrder, ["2026-11-26|p1", "2026-11-20|p2", "2026-11-14|p3", "2026-11-01|p4"]);
});

test("QA r4 L1 / C1 / CAP-157: code checks", () => {
  assert.doesNotMatch(app, /text\.slice\(0, 500\)/, "a text box keeps up to WORDS_MAX, never only 500");
  assert.match(app, /words-full-studio/);
  assert.match(app, /Array\.isArray\(page\.tags\) \? page\.tags : \[\]/);
  assert.match(app, /function backupState\(\)/);
  assert.equal(i18n["words.overLayer"].zh.includes("字都在"), true);
});

test("QA r4 X5 / C1: a page added to a day has its own time and the plain page fields", async () => {
  const { addPageToDay } = await import("../Public/js/model.mjs");
  const s = { entries: [{ id: "e", date: "2026-12-05", bookId: "daily", updatedAt: "2020-01-01T08:00:00.000Z", moments: [{ id: "a", bookId: "daily", updatedAt: "2020-01-01T08:00:00.000Z" }] }], drafts: {} };
  const page = addPageToDay(s, "2026-12-05", { id: "b", title: "读书", bookId: "reading", layers: [], media: [] });
  assert.ok(page.updatedAt > "2020-01-01T08:00:00.000Z", "newer than the other journal's page that day");
  assert.deepEqual(page.tags, []);
  assert.equal(page.mood, "");
  assert.equal(page.bookId, "reading");
});
