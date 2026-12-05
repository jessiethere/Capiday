// V10.115 · QA round 2 fixes (pure functions; the browser suite is
// tests/v220-browser.cjs). Synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { searchJournal } from "../Public/js/search.mjs";
import { configureI18n, t, setLanguage } from "../Public/js/i18n.mjs";
import { mediaAbovePhotos, applyLayout } from "../Public/js/day.mjs";
import { clock } from "../Public/js/voice-skin.mjs";
import { boundText, setKickerResolver } from "../Public/js/scrapbook-layout.mjs";

const app = readFileSync(new URL("../Public/app.js", import.meta.url), "utf8");
const page = (id, title, extra = {}) => ({ id, time: "21:00", title, body: "", layers: [], media: [], layoutTemplate: "text", ...extra });
const day = (date, moments) => ({ id: `e-${date}`, date, title: "", body: "", bookId: "daily", layers: [], media: [], moments, isDemo: false, status: "completed" });

test("CAP-081: search finds words written in the Studio and not put away yet (a draft hit)", () => {
  const saved = day("2026-12-03", [page("p1", "第一页"), page("p2", "第二页"), page("p3", "第三页")]);
  const draft = structuredClone(saved);
  draft.moments[2].title = "周五的碎碎念";
  draft.moments[2].body = "Norah 的歌一直在循环。";
  const state = { entries: [saved], drafts: { "2026-12-03": draft }, books: [{ id: "daily", title: "我的手帐" }], checks: [], plans: {} };
  const hits = searchJournal(state, "碎碎念").pages;
  assert.equal(hits.length, 1);
  assert.equal(hits[0].momentId, "p3");
  assert.equal(hits[0].draft, true);
  assert.equal(searchJournal(state, "Norah").pages[0]?.momentId, "p3");
  // The saved words of an unchanged page are found once, not as a draft.
  const one = searchJournal(state, "第一页").pages;
  assert.equal(one.length, 1);
  assert.equal(one[0].draft, undefined);
  // The old words of the changed page are not shown as a hit any more.
  assert.equal(searchJournal(state, "第三页").pages.length, 0);
});

test("CAP-108: English says 1 page / 1 photo; other counts and Chinese unchanged", () => {
  const store = { v: "en", getItem: (k) => (k === "little-days.language" ? store.v : null), setItem: (k, v) => (store.v = v) };
  configureI18n(
    {
      a: { en: "Move {count} pages to which day?", zh: "把 {count} 页移到哪一天？" },
      b: { en: "{count} pages · {photos} photos", zh: "{count} 页 · {photos} 张照片" },
      c: { en: "{count} memories" },
    },
    store,
  );
  globalThis.document ||= { documentElement: {} };
  setLanguage("en");
  assert.equal(t("a", { count: 1 }), "Move 1 page to which day?");
  assert.equal(t("a", { count: 21 }), "Move 21 pages to which day?");
  assert.equal(t("b", { count: 1, photos: 3 }), "1 page · 3 photos");
  assert.equal(t("b", { count: 4, photos: 1 }), "4 pages · 1 photo");
  assert.equal(t("c", { count: 1 }), "1 memory");
  setLanguage("zh-CN");
  assert.equal(t("a", { count: 1 }), "把 1 页移到哪一天？");
});

test("CAP-083: after a photo arrangement a video or sound sits above the photos, under the words", () => {
  const p = {
    pageRatio: undefined,
    layers: [
      { id: "v1", kind: "video", clipId: "c1", x: 50, y: 50, w: 58, h: 30 },
      { id: "t1", kind: "text", text: "words" },
      { id: "a1", kind: "audio", clipId: "c2" },
      ...[1, 2, 3, 4].map((n) => ({ id: `p${n}`, kind: "photo", mediaRef: `media:${n}`, x: 50, y: 50, w: 40, h: 30 })),
      { id: "t2", kind: "text", text: "after" },
    ],
  };
  applyLayout(p, "grid4");
  const order = p.layers.map((l) => l.id);
  assert.ok(order.indexOf("v1") > order.indexOf("p4"), order.join(","));
  assert.ok(order.indexOf("a1") > order.indexOf("p4"), order.join(","));
  assert.ok(order.indexOf("t2") > order.indexOf("v1"), "words placed after the photos stay above");
  assert.equal(mediaAbovePhotos(p), false, "nothing to move a second time");
});

test("CAP-098: a clip's length is rounded the same way everywhere", () => {
  assert.equal(clock(14.6), "0:15");
  assert.equal(clock(14.4), "0:14");
  assert.match(app, /Math\.round\(element\.duration\)/);
});

test("CAP-090: a page's small heading carries its day (the App's resolver), else the time alone", () => {
  const layer = { bind: "time", prefix: "kicker" };
  setKickerResolver(null);
  assert.equal(boundText(layer, { id: "m", time: "21:19" }), "— 21:19 · EVENING");
  setKickerResolver((source, time) => `— 12月1日 晚上 ${time}`);
  assert.equal(boundText(layer, { id: "m", time: "21:19" }), "— 12月1日 晚上 21:19");
  assert.equal(boundText(layer, { id: "m", time: "" }), "");
  setKickerResolver(null);
});

test("round 2: the fixes are wired in the App (code checks)", () => {
  // CAP-065 reopened: long 写一句 may make more than 8 pages.
  assert.match(app, /suggestTextSplit\(input, styleOf\(first\.layoutStyle\), JOT_SPLIT_PAGES\)/);
  // CAP-067 reopened: a re-dated page leaves its old place in a saved order.
  assert.match(app, /book\.customOrder = book\.customOrder\.filter\(\(k\) => !moved\.has\(k\)\)/);
  // CAP-077: the busy flag is released before the system share sheet.
  assert.ok((app.match(/busyMedia = false;\s*\n\s*(?:\/\/[^\n]*\n\s*)*(?:if \(|const |try)/g) || []).length >= 1);
  // CAP-080: the iPhone app can ask the page to save now.
  assert.match(app, /window\.capidaySaveNow = async/);
  const shell = readFileSync(new URL("../Native/Sources/LittleDaysUI/WebShell/LittleDaysWebShellView.swift", import.meta.url), "utf8");
  assert.match(shell, /LittleDaysSaveOnLeave\.shared\.start\(webView\)/);
  assert.match(shell, /beginBackgroundTask/);
  // CAP-084: 编辑这一页 from a journal's 管理页面 keeps that journal.
  assert.match(app, /scope\.scope === "book" && scope\.bookId && editing && pageBookOf\(editing\) === scope\.bookId\) studioScope = scope\.bookId/);
  // CAP-085: a blank day opens on its first page.
  assert.match(app, /function startFirstPageIfBlank/);
  // CAP-087: a paste that does not fit says so.
  assert.match(app, /t\("paste\.cut"/);
  // CAP-101: one 撤销 after 接到下一页.
  assert.match(app, /history = \[continueStart\]/);
  // CAP-104: leaving 管理页面 through a page keeps the order.
  assert.match(app, /pmWriteOrder\(scope\)/);
});
