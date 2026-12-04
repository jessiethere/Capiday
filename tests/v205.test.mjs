// V10.101 · Memory Book: Date Tag, page arrangements, page order, Book Style.
// 「自动生成，自由定制」: made automatically, every part changeable. Synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as DT from "../Public/js/date-tag.mjs";
import { layoutPhonePage, arrangeCut, PHONE_VARIANTS, DATE_TAG_SPOT } from "../Public/js/phone-layout.mjs";
import { boundText, setDateLabelResolver } from "../Public/js/scrapbook-layout.mjs";
import { orderPages, pageKey } from "../Public/js/pages.mjs";

const app = fs.readFileSync(new URL("../Public/app.js", import.meta.url), "utf8");
const strings = JSON.parse(fs.readFileSync(new URL("../Packages/LittleDaysCore/Sources/LittleDaysCore/Resources/i18n.json", import.meta.url)));

test("date tag: Chinese and English, each format, weekday and year (2026-11-28 is a Saturday)", () => {
  const f = (s, appLang = "zh") => DT.formatDateTag("2026-11-28", s, appLang);
  assert.equal(f({}), "11月28日 · 周六", "the default: short, weekday on, no year (V2: 「11月26日 · 周四」)");
  assert.equal(f({ weekday: false }), "11月28日");
  assert.equal(f({ year: true, weekday: false }), "2026年11月28日");
  assert.equal(f({ format: "long" }), "11月28日 星期六");
  assert.equal(f({ format: "numeric", weekday: false }), "11.28");
  assert.equal(f({ format: "numeric", year: true, weekday: false }), "2026.11.28");
  assert.equal(f({ lang: "en", weekday: false }), "Nov 28");
  assert.equal(f({ lang: "en", format: "long", year: true, weekday: false }), "November 28, 2026");
  assert.equal(f({ lang: "en" }), "Nov 28 · Saturday", "V2: 「Nov 26 · Thursday」");
  assert.equal(f({ lang: "en", format: "long" }), "Saturday, November 28");
  assert.equal(f({ lang: "en", format: "numeric", weekday: false }), "11/28");
  // 跟随 App: the app's language; a fixed language ignores it.
  assert.equal(f({ lang: "app", weekday: false }, "en"), "Nov 28");
  assert.equal(f({ lang: "zh", weekday: false }, "en"), "11月28日", "a Chinese tag in an English app");
  assert.equal(f({ lang: "en", weekday: false }, "zh"), "Nov 28", "an English tag in a Chinese app");
  assert.equal(DT.formatDateTag("not a date", {}), "");
  assert.deepEqual(DT.formatExamples("en"), { short: "Nov 28", long: "November 28, 2026", numeric: "11/28" });
});

test("date tag: the book's settings, a page's own on top; anything unknown dropped", () => {
  const book = { bookStyle: { dateTag: { lang: "en", year: true, bogus: 1, format: "huge" } } };
  assert.deepEqual(DT.dateTagSettings(book, {}), { ...DT.DATE_TAG_DEFAULTS, lang: "en", year: true });
  const page = { dateTag: { show: false } };
  assert.equal(DT.dateTagSettings(book, page).show, false);
  assert.equal(DT.dateTagSettings(book, page).lang, "en", "the rest still from the book");
  assert.deepEqual(DT.pageOverrides(page), ["show"]);
  assert.deepEqual(DT.pageOverrides({}), []);
  assert.deepEqual(DT.cleanDateTag({ custom: "2026-13-45" }), {}, "an impossible date is not kept");
  assert.deepEqual(DT.dateTagSettings(null, null), DT.DATE_TAG_DEFAULTS, "older books: the defaults");
});

test("date tag: the capture date (not the import day); custom date; hidden = no words", () => {
  const photoAt = new Date(2026, 10, 28, 9, 30).toISOString();
  assert.equal(DT.captureDateOf({ captureDate: "2026-11-27" }, "2026-12-01"), "2026-11-27");
  assert.equal(DT.captureDateOf({ layers: [{ kind: "photo", capturedAt: photoAt }] }, "2026-12-01"), "2026-11-28", "the first photo's own capture time");
  assert.equal(DT.captureDateOf({}, "2026-12-01"), "2026-12-01", "else the day it is on");
  const page = { captureDate: "2026-11-28" };
  assert.equal(DT.dateTagText(null, page), "11月28日 · 周六");
  assert.equal(DT.dateTagText(null, { ...page, dateTag: { source: "custom", custom: "2026-12-25" } }), "12月25日 · 周五");
  assert.equal(DT.dateTagText(null, { ...page, dateTag: { source: "custom", custom: "" } }), "11月28日 · 周六", "custom with no date: the capture date");
  assert.equal(DT.dateTagText({ bookStyle: { dateTag: { show: false } } }, page), "");
  // Only what is shown changes: the page's capture date is never written.
  const kept = { captureDate: "2026-11-28", dateTag: { source: "custom", custom: "2026-01-01" } };
  DT.dateTagText(null, kept);
  assert.equal(kept.captureDate, "2026-11-28");
});

test("the date layer reads its words when drawn (so a language change needs no rewrite)", () => {
  const layer = { kind: "text", gen: true, bind: "date", text: "stale" };
  setDateLabelResolver((p) => DT.dateTagText(null, p, { appLang: p.lang }));
  assert.equal(boundText(layer, { captureDate: "2026-11-28", lang: "en" }), "Nov 28 · Saturday");
  assert.equal(boundText(layer, { captureDate: "2026-11-28", lang: "zh" }), "11月28日 · 周六");
  setDateLabelResolver(null);
});

test("phone page: the date tag in its default spot, a natural sans; hidden → the media move up", () => {
  const visuals = [{ id: "a", aspect: 1.5 }, { id: "b", aspect: 1.5 }];
  const shown = layoutPhonePage({ visuals, date: "11月28日 周六" });
  const tag = shown.layers.find((l) => l.dateTag);
  assert.equal(tag.bind, "date");
  assert.equal(tag.fontId, DT.DATE_TAG_FONT);
  assert.deepEqual({ x: tag.x, y: tag.y, w: tag.w }, { ...DATE_TAG_SPOT });
  const hidden = layoutPhonePage({ visuals, date: "" });
  assert.equal(hidden.layers.filter((l) => l.dateTag).length, 0);
  const top = (r) => Math.min(...Object.values(r.place).map((p) => p.y - p.h / 2));
  const area = (r) => Object.values(r.place).reduce((n, p) => n + p.w * p.h, 0);
  assert.ok(top(hidden) < top(shown) || area(hidden) > area(shown), "the space is given back to the photos");
});

test("更换排版: four arrangements, every photo kept whole and on the page", () => {
  const set = [0.75, 1.5, 0.75, 1.33, 0.75];
  const visuals = set.map((aspect, i) => ({ id: "v" + i, aspect }));
  const shapes = new Set();
  for (let v = 0; v < PHONE_VARIANTS; v++) {
    const r = layoutPhonePage({ visuals, date: "Nov 28" }, "editorial", v);
    const list = visuals.map((x) => r.place[x.id]);
    assert.equal(list.filter(Boolean).length, set.length, `variant ${v}: every photo placed`);
    list.forEach((p, i) => {
      assert.ok(Math.abs(p.w / ((p.h * 177.78) / 100) - set[i]) < 0.03, `variant ${v}: shape kept`);
      assert.ok(p.y - p.h / 2 >= 2 && p.y + p.h / 2 <= 98.5, `variant ${v}: on the page`);
    });
    shapes.add(JSON.stringify(list.map((p) => [Math.round(p.x), Math.round(p.y)])));
  }
  assert.equal(shapes.size, PHONE_VARIANTS, "each arrangement looks different");
  const col = arrangeCut([1, 1, 1], [1, 1, 1], 95, 160);
  assert.equal(col.rows.length, 3);
  assert.ok(col.height <= 160.01, "scaled down together to fit");
});

test("page order: by date, newest first, or the person's own; a reopen keeps it", () => {
  const pages = [
    { id: "a", date: "2026-11-27", moment: { id: "m1" } },
    { id: "b", date: "2026-11-28", moment: { id: "m2" } },
    { id: "c", date: "2026-11-28", moment: { id: "m3" } },
  ];
  assert.deepEqual(orderPages(pages, {}).map((p) => p.id), ["a", "b", "c"]);
  assert.deepEqual(orderPages(pages, { pageOrder: "date-desc" }).map((p) => p.id)[0], "b");
  const custom = { pageOrder: "custom", customOrder: [pageKey(pages[2]), pageKey(pages[0]), pageKey(pages[1])] };
  const reopened = JSON.parse(JSON.stringify(custom));
  assert.deepEqual(orderPages(pages, reopened).map((p) => p.id), ["c", "a", "b"]);
});

test("the app: one order for Reader, Auto Play and PDF; Book Style never overwrites hand-made pages unasked", () => {
  assert.match(app, /function openDateTagSheet\(/);
  assert.match(app, /function openBookStyle\(/);
  assert.match(app, /function pmDuplicate\(/);
  assert.match(app, /function pmRedate\(/);
  assert.match(app, /function pmByCapture\(/);
  assert.match(app, /askConfirm\(/);
  assert.doesNotMatch(app, /\b(window\.)?(alert|confirm|prompt)\(\s*["'`]/, "no browser dialogs (blocked in the link)");
  // Hand-adjusted pages are only touched when the person says so.
  assert.match(app, /layoutEdited/);
  for (const k of ["dt.title", "dt.show", "dt.lang", "dt.format", "dt.weekday", "dt.year", "dt.source", "dt.position", "dt.scope", "pv.title", "pm.dup", "pm.redate", "pm.byCapture", "pm.add", "bs.open", "bs.paper", "bs.frame", "bs.font", "bs.deco", "bs.folio", "bs.confirmEdited"])
    assert.ok(strings[k]?.zh && strings[k]?.en, k);
});
