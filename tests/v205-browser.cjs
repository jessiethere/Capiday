// V10.101 · Memory Book: Date Tag, Manage Pages, page arrangements, Book Style,
// in Chromium with synthetic photos (tests/memory-fixtures.py; needs Pillow),
// not an iPhone. zh and en.
//  D1. Each new page has a date tag: the photos' capture date, in the app's language.
//  D2. 整本书 · 日期标签: another language / format / year, on every page; the
//      photos' capture time and media are never changed.
//  D3. Hidden: the tag is gone and the photos move up into its space; shown again: back.
//  D4. A page's own date (自定义日期) wins over the book; a later book change asks
//      before touching it (保留 keeps it). 更换排版 rearranges a page.
//  M1. Manage Pages: long-press drag changes the order; saved; a reopen (reload)
//      keeps it; the Reader / Auto Play / PDF list is that same order.
//  M2. 复制 adds a page; 移到日期 moves a page to another day, its date tag still
//      the capture day; 按拍摄时间 sorts by day, then by time within the day (V10.113).
//  B1. Book Style: a preview; 应用 changes the pages laid out automatically and
//      keeps a hand-arranged page's content and places (V10.112: its look
//      follows the book too); 统一所有页 asks first.
//  B2. The book's CAPIDAY footer setting shows the footer in the Reader.
//  E.  Older pages untouched; no page errors or system dialogs.
const { chromium } = require("playwright");
require("./signed-in.cjs")(chromium);
const H = require("./memory-helpers.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const SHOTS = process.env.SHOTS_DIR || "";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}${detail && process.env.VERBOSE ? "  " + detail : ""}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + detail : ""}`);
  }
};
const wait = (page, ms = 250) => page.waitForTimeout(ms);
const act = (page, selector) => page.evaluate((s) => document.querySelector(s)?.click(), selector);
// A button for an action the screen has elsewhere (a menu we do not need to open).
const fire = (page, data) =>
  page.evaluate((d) => {
    const b = document.createElement("button");
    Object.assign(b.dataset, d);
    b.style.cssText = "position:fixed;left:0;top:0;opacity:0";
    document.body.append(b);
    b.click();
    b.remove();
  }, data);
const photoTop = (m) => Math.min(...m.layers.filter((l) => l.kind === "photo" && l.mediaRef && !l.gen && !l.deco).map((l) => l.y - l.h / 2));
// A book's pages as saved: the day's draft copy where there is one (Journal
// Studio keeps edits there), with the words its date tag shows now.
const readPages = (page, bookId) =>
  page.evaluate(async (id) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1") || "{}");
    const { boundText } = await import("./js/scrapbook-layout.mjs");
    const out = new Map();
    for (const e of [...(s.entries || [])].sort((x, y) => (x.date < y.date ? -1 : 1)))
      for (const m of e.moments || []) if ((m.bookId || e.bookId) === id) out.set(m.id, { ...m, date: e.date });
    for (const [date, d] of Object.entries(s.drafts || {}))
      for (const m of d.moments || []) if ((m.bookId || d.bookId) === id) out.set(m.id, { ...m, date });
    return [...out.values()].map((m) => ({ ...m, tagText: (m.layers || []).filter((l) => l.bind === "date").map((l) => boundText(l, m)).join("") }));
  }, bookId);
const shotOf = (ms) => JSON.stringify(ms.map((m) => [m.id, m.captureDate, m.layers.filter((l) => l.kind === "photo" && !l.gen && !l.deco).map((l) => [l.mediaRef, l.capturedAt || ""])]));

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const trip = H.makeTrip("datetag", { days: [["2026-11-20", 4], ["2026-11-21", 4]] });
  try {
    for (const lang of ["zh-CN", "en"]) {
      const zh = lang !== "en";
      const L = zh ? "中文" : "English";
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: lang });
      await context.addInitScript((l) => {
        if (localStorage.getItem("v205.boot") === null) {
          localStorage.setItem("v205.boot", "1");
          localStorage.setItem("little-days.with-samples", "0");
          localStorage.setItem("little-days.language", l);
        }
      }, zh ? "zh-CN" : "en");
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("dialog", (d) => {
        errors.push("system dialog: " + d.message());
        d.dismiss();
      });
      await page.goto(base);
      await page.waitForSelector(".hero");
      await page.evaluate(() => {
        const s = JSON.parse(localStorage.getItem("little-days.v1") || "null") || {};
        const book = (s.books || [])[0]?.id || "daily";
        s.entries ||= [];
        s.entries.push({ id: "e-old", date: "2026-10-02", title: "", body: "", bookId: book, layers: [], media: [], moments: [{ id: "m-old", bookId: book, title: "旧的一页", body: "", layoutTemplate: "text", layers: [{ id: "t1", kind: "text", text: "旧的一页", x: 50, y: 40, scale: 1, rotation: 0 }], media: [], createdAt: "2026-10-02T09:00:00.000Z" }], createdAt: "2026-10-02T09:00:00.000Z" });
        if (s.books?.length) localStorage.setItem("little-days.v1", JSON.stringify(s));
      });
      const oldBefore = await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("little-days.v1") || "{}").entries?.find((e) => e.id === "e-old") || null));
      const tags = () => ms.map((m) => m.tagText).join(" | ");
      const toReview = async (bookId) => {
        if (await page.locator(".mem-review").count()) return;
        await fire(page, { action: "memory-resume", book: bookId });
        await page.waitForSelector(".mem-review");
        await wait(page);
      };

      await H.openStudio(page);
      await H.pickFiles(page, trip);
      let [book] = await H.readBooks(page);
      let ms = await readPages(page, book.id);
      const start = ms;
      const media0 = shotOf(ms);

      // D1 · a date tag on every page: the capture day, in the app's language.
      check(`D1 ${L}: every page keeps its capture date and has a date tag`, start.every((m) => m.captureDate === m.date && m.layers.some((l) => l.bind === "date" && l.dateTag && l.fontId === "hei")), JSON.stringify(start.map((m) => [m.date, m.captureDate])));
      let text = tags();
      const fri = zh ? "11月20日 · 周五" : "Nov 20 · Friday";
      const sat = zh ? "11月21日 · 周六" : "Nov 21 · Saturday";
      check(`D1 ${L}: the tag reads "${fri}" / "${sat}"`, text.includes(fri) && text.includes(sat), text.slice(0, 160));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/v205-review-${zh ? "zh" : "en"}.png` });

      // D2 · the whole book: the other language, long format, with the year.
      await page.locator('.mem-tools [data-action="book-style-open"]').tap();
      await page.waitForSelector("#choose-dialog[open] .bs-sheet");
      check(`B1 ${L}: Book Style shows a preview page first`, (await page.locator(".bs-preview .journal-canvas").count()) === 1);
      await page.locator(".bs-sheet .bs-date").tap();
      await page.waitForSelector("#choose-dialog[open] .dt-sheet:not(.bs-sheet)");
      const other = zh ? "en" : "zh";
      await page.locator(`.dt-sheet [data-action="dt-set"][data-key="lang"][data-value="${other}"]`).tap();
      await page.locator('.dt-sheet [data-action="dt-set"][data-key="format"][data-value="long"]').tap();
      await page.locator('.dt-sheet [data-action="dt-toggle"][data-key="year"]').tap();
      const preview = await page.locator(".dt-preview").innerText();
      check(`D2 ${L}: the sheet previews the tag (${preview})`, zh ? /^[A-Z][a-z]+day, [A-Z][a-z]+ \d+, \d{4}$/.test(preview) : /^\d{4}年\d+月\d+日 星期.$/.test(preview));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/v205-datetag-sheet-${zh ? "zh" : "en"}.png` });
      await page.locator('.dt-sheet [data-action="dt-save"]').tap();
      await wait(page, 400);
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
            const st = await page.evaluate((id) => JSON.parse(localStorage.getItem("little-days.v1")).books.find((b) => b.id === id).bookStyle, book.id);
      check(`D2 ${L}: bookStyle.dateTag = ${JSON.stringify(st?.dateTag)}`, st?.dateTag?.lang === other && st.dateTag.format === "long" && st.dateTag.year === true);
      text = tags();
      const friLong = zh ? "Friday, November 20, 2026" : "2026年11月20日 星期五";
      check(`D2 ${L}: every page now reads "${friLong}" (independent of the app language)`, text.includes(friLong) && !text.includes(fri), text.slice(0, 160));
      check(`D2 ${L}: capture dates and the photos (with their capture times) unchanged`, shotOf(ms) === media0);

      // D3 · hidden: the space goes to the photos; shown: back.
      const tops = ms.map(photoTop);
      await page.locator('.mem-tools [data-action="book-style-open"]').tap();
      await page.waitForSelector("#choose-dialog[open] .bs-sheet");
      await page.locator(".bs-sheet .bs-date").tap();
      await page.waitForSelector("#choose-dialog[open] .dt-sheet:not(.bs-sheet)");
      await page.locator('.dt-sheet [data-action="dt-toggle"][data-key="show"]').tap();
      check(`D3 ${L}: hidden, the sheet says so`, (await page.locator(".dt-preview.off").count()) === 1 && (await page.locator('.dt-sheet [data-key="format"]').count()) === 0);
      await page.locator('.dt-sheet [data-action="dt-save"]').tap();
      await wait(page, 400);
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      const hidden = ms;
      check(`D3 ${L}: no date tag on any page`, hidden.every((m) => !m.layers.some((l) => l.bind === "date")) && !(tags()).includes(friLong));
      const up = hidden.map((m, i) => tops[i] - photoTop(m));
      check(`D3 ${L}: the photos take the freed space (move up)`, up.every((d) => d > 1), up.map((d) => d.toFixed(1)).join(","));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/v205-hidden-${zh ? "zh" : "en"}.png` });
      await page.locator('.mem-tools [data-action="book-style-open"]').tap();
      await page.waitForSelector("#choose-dialog[open] .bs-sheet");
      await page.locator(".bs-sheet .bs-date").tap();
      await page.waitForSelector("#choose-dialog[open] .dt-sheet:not(.bs-sheet)");
      await page.locator('.dt-sheet [data-action="dt-toggle"][data-key="show"]').tap();
      await page.locator('.dt-sheet [data-action="dt-save"]').tap();
      await wait(page, 400);
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      const back = ms.map(photoTop);
      check(`D3 ${L}: shown again, the tag and the layout are back`, (tags()).includes(friLong) && back.every((v, i) => Math.abs(v - tops[i]) < 0.05));

      // D4 · a page's own date, in Journal Studio.
      const first = ms[0];
      await page.locator('.mem-tools [data-action="pm-open"]').tap();
      await page.waitForSelector("#page-manager[open] .pm-card");
      await page.locator(`#page-manager .pm-card[data-key="${first.date}|${first.id}"] [data-action="pm-edit"]`).tap();
      await page.waitForSelector("#studio, .studio-shell, .canvas-wrap", { timeout: 8000 }).catch(() => {});
      await wait(page, 500);
      await fire(page, { action: "date-tag-open", scope: "page" });
      await page.waitForSelector("#choose-dialog[open] .dt-sheet");
      check(`D4 ${L}: in Journal Studio the sheet offers 当前页面 / 整本书, this page chosen`, (await page.locator('.dt-sheet [data-action="dt-scope"][data-scope="page"][aria-pressed="true"]').count()) === 1 && (await page.locator('.dt-sheet [data-action="dt-scope"][data-scope="book"]').count()) === 1);
      await page.locator('.dt-sheet [data-action="dt-set"][data-key="source"][data-value="custom"]').tap();
      await page.locator(".dt-sheet [data-dt-custom]").fill("2026-12-25");
      await page.locator(".dt-sheet [data-dt-custom]").dispatchEvent("change");
      await page.locator('.dt-sheet [data-action="dt-save"]').tap();
      // Journal Studio saves its draft a moment later.
      await page.waitForFunction((mid) => /"dateTag":\{"source":"custom"/.test(JSON.stringify(Object.values(JSON.parse(localStorage.getItem("little-days.v1")).drafts || {}).flatMap((d) => d.moments || []).find((m) => m.id === mid) || {})), first.id, { timeout: 5000 }).catch(() => {});
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      let own = ms.find((m) => m.id === first.id);
      check(`D4 ${L}: the page keeps only what differs (${JSON.stringify(own.dateTag)})`, own.dateTag?.source === "custom" && own.dateTag.custom === "2026-12-25" && Object.keys(own.dateTag).length === 2 && own.captureDate === first.captureDate);
      const studioText = await page.evaluate(() => document.querySelector(".canvas-wrap .journal-canvas, .journal-canvas")?.innerText || "");
      check(`D4 ${L}: the page shows its own date`, zh ? studioText.includes("December 25, 2026") : studioText.includes("2026年12月25日"), studioText.slice(0, 80));
      // 更换排版 (one per row) on this page.
      await fire(page, { action: "phone-variant", variant: "1" });
      await page.waitForFunction((mid) => /"phoneVariant":1/.test(JSON.stringify(Object.values(JSON.parse(localStorage.getItem("little-days.v1")).drafts || {}).flatMap((d) => d.moments || []).find((m) => m.id === mid) || {})), first.id, { timeout: 5000 }).catch(() => {});
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      own = ms.find((m) => m.id === first.id);
      const xs = own.layers.filter((l) => l.kind === "photo" && l.mediaRef && !l.gen && !l.deco).map((l) => l.x);
      check(`D4 ${L}: 更换排版 · one per row (${xs.length} photos centred)`, own.phoneVariant === 1 && xs.length >= 1 && xs.every((x) => Math.abs(x - 50) < 0.6), JSON.stringify(xs));
      // A later book-wide change asks first; 保留 keeps the page's own date.
      await fire(page, { action: "date-tag-open", scope: "page" });
      await page.waitForSelector("#choose-dialog[open] .dt-sheet");
      await page.locator('.dt-sheet [data-action="dt-scope"][data-scope="book"]').tap();
      await page.locator('.dt-sheet [data-action="dt-set"][data-key="format"][data-value="numeric"]').tap();
      await page.locator('.dt-sheet [data-action="dt-save"]').tap();
      await page.waitForSelector("#confirm-dialog[open]", { timeout: 3000 }).catch(() => {});
      const asked = await page.evaluate(() => (document.querySelector("#confirm-dialog")?.open ? document.querySelector("#confirm-message").textContent : ""));
      check(`D4 ${L}: the book change asks about the page with its own date`, /1/.test(asked), asked);
      await page.locator("#confirm-cancel").click();
      await wait(page, 400);
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      const st2 = await page.evaluate((id) => JSON.parse(localStorage.getItem("little-days.v1")).books.find((b) => b.id === id).bookStyle.dateTag, book.id);
      own = ms.find((m) => m.id === first.id);
      check(`D4 ${L}: 保留 · the book is numeric, the page keeps its own date`, st2.format === "numeric" && own.dateTag?.custom === "2026-12-25");

      // M1 · Manage Pages: drag to reorder, saved, reopen keeps it; one order everywhere.
      // (V2: the PDF and the other Share & Create outputs read it through shareablePages.)
      await toReview(book.id);
      await page.locator('.mem-tools [data-action="pm-open"]').tap();
      await page.waitForSelector("#page-manager[open] .pm-card");
      // V10.112 (CAP-E005): moving pages by hand is 自定义's (↑ ↓ and drag only there).
      await page.locator('#page-manager [data-order="custom"]').tap();
      await wait(page, 150);
      const keysBefore = await page.evaluate(() => [...document.querySelectorAll("#page-manager [data-pm-grid] .pm-card")].map((c) => c.dataset.key));
      const a = await page.locator("#page-manager [data-pm-grid] .pm-card").nth(0).boundingBox();
      const b = await page.locator("#page-manager [data-pm-grid] .pm-card").nth(2).boundingBox();
      await page.mouse.move(a.x + a.width / 2, a.y + 30);
      await page.mouse.down();
      await wait(page, 520);
      for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + a.width / 2 + ((b.x + b.width * 0.8 - a.x - a.width / 2) * i) / 8, a.y + 30 + ((b.y - a.y) * i) / 8);
      await page.mouse.up();
      await wait(page, 300);
      const keysAfter = await page.evaluate(() => [...document.querySelectorAll("#page-manager [data-pm-grid] .pm-card")].map((c) => c.dataset.key));
      check(`M1 ${L}: long-press drag moves the first page after the third`, keysAfter[2] === keysBefore[0] && keysAfter.length === keysBefore.length, JSON.stringify([keysBefore, keysAfter]));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/v205-manage-${zh ? "zh" : "en"}.png` });
      await page.locator('#page-manager [data-action="pm-done"]').tap();
      await wait(page, 300);
      await page.reload();
      await page.waitForSelector(".hero, .mem-review, .reader", { timeout: 15000 });
      const order = await page.evaluate(async (id) => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        const { bookSharePages } = await import("./js/book-share.mjs");
        const b = s.books.find((x) => x.id === id);
        return { kind: b.pageOrder, saved: b.customOrder, list: bookSharePages(s, id).filter((p) => p.moment).map((p) => `${p.date}|${p.moment.id}`) };
      }, book.id);
      check(`M1 ${L}: after a reopen the order is kept (custom)`, order.kind === "custom" && JSON.stringify(order.saved) === JSON.stringify(keysAfter), JSON.stringify(order.saved));
      check(`M1 ${L}: Reader / Auto Play / PDF read that same order`, JSON.stringify(order.list) === JSON.stringify(keysAfter), JSON.stringify(order.list));
      await fire(page, { action: "memory-read-book", book: book.id }).catch(() => {});
      const app = await page.evaluate(async () => (await fetch("./app.js")).text());
      check(`M1 ${L}: the Reader and the PDF take their pages from that list`, /function flipPages\(bookId\) \{[^}]*bookSharePages\(state\(\), bookId\)/.test(app) && /function shareablePages\(bookId, o\) \{\s*return bookSharePages\(state\(\), bookId\)/.test(app) && /const all = shareablePages\(bookId, o\)/.test(app));

      // M2 · copy, move to another day, sort by capture.
      await toReview(book.id);
      await page.locator('.mem-tools [data-action="pm-open"]').tap();
      await page.waitForSelector("#page-manager[open] .pm-card");
      const n0 = await page.locator("#page-manager [data-pm-grid] .pm-card").count();
      await page.locator('#page-manager [data-action="pm-select"]').tap();
      await page.locator("#page-manager [data-pm-grid] .pm-card").nth(1).locator('[data-action="pm-pick"]').tap();
      await page.locator('#page-manager [data-action="pm-dup"]').tap();
      await wait(page, 300);
      check(`M2 ${L}: 复制 adds a page`, (await page.locator("#page-manager [data-pm-grid] .pm-card").count()) === n0 + 1);
      // Move a 11-20 page to 11-22.
      const k20 = (await page.evaluate(() => [...document.querySelectorAll("#page-manager [data-pm-grid] .pm-card")].map((c) => c.dataset.key))).find((k) => k.startsWith("2026-11-20|"));
      await page.locator('#page-manager [data-action="pm-select"]').tap();
      await page.locator(`#page-manager .pm-card[data-key="${k20}"] [data-action="pm-pick"]`).tap();
      await page.locator('#page-manager [data-action="pm-redate"]').tap();
      await page.locator("#page-manager [data-pm-date]").fill("2026-11-22");
      await page.locator('#page-manager [data-action="pm-redate-go"]').tap();
      await wait(page, 400);
      const movedId = k20.split("|")[1];
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      const moved = ms.find((m) => m.id === movedId);
      check(`M2 ${L}: 移到日期 · the page is on 11-22, its capture date still 11-20`, moved?.date === "2026-11-22" && moved.captureDate === "2026-11-20", JSON.stringify(moved && [moved.date, moved.captureDate]));
      await page.locator('#page-manager [data-action="pm-bycapture"]').tap();
      // V10.112 (CAP-E005): 按拍摄时间整理 is its own action and asks first.
      await page.locator("#confirm-dialog[open] #confirm-ok").click();
      await wait(page, 200);
      const sorted = await page.evaluate(() => [...document.querySelectorAll("#page-manager [data-pm-grid] .pm-card")].map((c) => c.dataset.key));
      await page.locator('#page-manager [data-action="pm-done"]').tap();
      await wait(page, 300);
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      // V10.113 (CAP-067): 按拍摄时间整理 keeps each page on its own day (the day is
      // the person's choice) and sorts by time within the day; the page moved to
      // 11-22 stays on 11-22, after the 11-21 pages, though it was taken on 11-20.
      const rows = sorted.map((k) => ms.find((m) => m.id === k.split("|")[1]) || {});
      const dates = rows.map((m) => m.date || "");
      const sameDay = rows.filter((m) => m.captureDate === m.date);
      const inDayOrder = sameDay.every((m, i) => !i || sameDay[i - 1].date !== m.date || (sameDay[i - 1].captureDate || "") <= (m.captureDate || ""));
      check(`M2 ${L}: 按拍摄时间 · by day, then by time taken; the re-dated page stays on its day (${dates.join(",")})`, dates.every((d, i) => !i || dates[i - 1] <= d) && inDayOrder && dates.at(-1) === "2026-11-22" && rows.at(-1).id === movedId && rows.length === n0 + 1);

      // B1 · Book Style on a book with one page arranged by hand.
      const handId = ms[1].id;
      await page.evaluate((mid) => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        for (const e of s.entries) for (const m of e.moments || []) if (m.id === mid) m.layoutEdited = true;
        for (const d of Object.values(s.drafts || {})) for (const m of d.moments || []) if (m.id === mid) m.layoutEdited = true;
        localStorage.setItem("little-days.v1", JSON.stringify(s));
      }, handId);
      await page.reload();
      await page.waitForSelector(".hero, .mem-review", { timeout: 15000 });
      await toReview(book.id);
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      const handBefore = ms.find((m) => m.id === handId);
      await page.locator('.mem-tools [data-action="book-style-open"]').tap();
      await page.waitForSelector("#choose-dialog[open] .bs-sheet");
      await page.locator('.bs-sheet [data-action="bs-set"][data-key="frame"][data-value="border"]').tap();
      await page.locator('.bs-sheet [data-action="bs-set"][data-key="folio"][data-value="on"]').tap();
      const sheet = await page.evaluate(() => ({ summary: document.querySelector(".bs-summary")?.textContent || "", include: Boolean(document.querySelector('.bs-sheet [data-action="bs-unify"][data-value="true"]')), framed: document.querySelector(".bs-preview .journal-canvas")?.innerHTML.includes("frame-border") }));
      // V10.112 (CAP-063): no page here has a paper / frame / font of its own, so there is nothing to keep apart (保留个人修改 / 统一所有页 shows when there is).
      check(`B1 ${L}: the sheet counts the pages it will change and the preview shows the border`, /\d/.test(sheet.summary) && sheet.framed, JSON.stringify(sheet));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/v205-bookstyle-${zh ? "zh" : "en"}.png` });
      await page.locator('.bs-sheet [data-action="bs-apply"]').tap();
      await wait(page, 500);
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      const after = ms;
      const frames = (m) => m.layers.filter((l) => l.kind === "photo" && l.mediaRef && !l.gen && !l.deco).map((l) => l.frame || "bare");
      check(`B1 ${L}: 应用 · automatic pages get the border`, after.filter((m) => m.id !== handId).every((m) => frames(m).every((f) => f === "border")));
      // V10.112 (CAP-063): the style reaches hand-arranged pages too, but keeps
      // their content, positions, sizes and layers (保留个人修改).
      // A photo's box is fitted inside its old box so the new frame does not stretch the picture.
      const place = (m) => JSON.stringify((m.layers || []).filter((l) => !l.gen && !l.deco).map((l) => [l.id, l.kind, l.x, l.y, l.rotation || 0, l.mediaRef || "", l.text || ""]));
      const handAfter = after.find((m) => m.id === handId);
      const inside = handBefore.layers.filter((l) => l.kind === "photo").every((l) => { const n = handAfter.layers.find((x) => x.id === l.id); return n && Number(n.w) <= Number(l.w) + 0.5 && Number(n.h) <= Number(l.h) + 0.5; });
      check(`B1 ${L}: the hand-arranged page keeps its content and places; photos stay inside their boxes`, place(handAfter) === place(handBefore) && inside, JSON.stringify([place(handBefore), place(handAfter)]).slice(0, 400));
      // 统一所有页 (V10.112) asks first; 取消 changes nothing. (One photo
      // with a frame the person chose in the studio — styleOwn — is what
      // 保留个人修改 keeps and 统一 would change.)
      await page.evaluate((mid) => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        for (const d of [...s.entries, ...Object.values(s.drafts || {})]) for (const m of d.moments || []) if (m.id === mid) { const ph = (m.layers || []).find((l) => l.kind === "photo" && l.mediaRef && !l.gen && !l.deco); if (ph) ph.styleOwn = { frame: true }; }
        localStorage.setItem("little-days.v1", JSON.stringify(s));
      }, handId);
      await page.reload();
      await page.waitForSelector(".hero, .mem-review", { timeout: 15000 });
      await toReview(book.id);
      ms = await readPages(page, book.id);
      const owned = ms.map((m) => m.layers);
      await page.locator('.mem-tools [data-action="book-style-open"]').tap();
      await page.waitForSelector("#choose-dialog[open] .bs-sheet");
      await page.locator('.bs-sheet [data-action="bs-set"][data-key="frame"][data-value="polaroid"]').tap();
      await page.locator('.bs-sheet [data-action="bs-unify"][data-value="true"]').tap();
      await page.locator('.bs-sheet [data-action="bs-apply"]').tap();
      await page.waitForSelector("#confirm-dialog[open]", { timeout: 3000 }).catch(() => {});
      const ask2 = await page.evaluate(() => document.querySelector("#confirm-dialog")?.open);
      await page.locator("#confirm-cancel").click();
      await wait(page, 300);
      [book] = await H.readBooks(page);
      ms = await readPages(page, book.id);
      check(`B1 ${L}: 统一所有页 asks first; 取消 changes nothing`, ask2 && JSON.stringify(ms.map((m) => m.layers)) === JSON.stringify(owned));
      await page.evaluate(() => document.querySelector("#choose-dialog")?.open && document.querySelector("#choose-dialog").close());

      // B2 · the book's footer setting in the Reader.
      await page.locator('[data-action="memory-read"]').tap();
      await page.waitForSelector(".reader");
      await wait(page, 300);
      await page.evaluate(() => document.querySelector('[data-action="reader-go"][data-at="1"]')?.click());
      if (!(await page.locator(".reader-page .journal-canvas").count())) {
        const box = await page.locator(".reader-page").boundingBox();
        await page.mouse.click(box.x + box.width * 0.95, box.y + box.height / 2);
      }
      await page.waitForSelector(".reader-page .journal-canvas", { timeout: 5000 }).catch(() => {});
      await wait(page, 400);
      const folio = await page.evaluate(() => {
        const c = document.querySelector(".reader-page .journal-canvas");
        const f = c?.querySelector(".folio-layer");
        return { show: c?.classList.contains("folio-show"), visible: f ? getComputedStyle(f).display !== "none" : false };
      });
      check(`B2 ${L}: the book's CAPIDAY footer setting (on) shows it in the Reader`, folio.show && folio.visible, JSON.stringify(folio));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/v205-reader-${zh ? "zh" : "en"}.png` });

      const oldAfter = await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("little-days.v1") || "{}").entries?.find((e) => e.id === "e-old") || null));
      check(`E ${L}: older pages are untouched`, oldAfter === oldBefore && !/dateTag|captureDate|pageRatio/.test(oldAfter || ""));
      check(`E ${L}: no page errors or system dialogs`, errors.length === 0, errors.join(" | "));
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
