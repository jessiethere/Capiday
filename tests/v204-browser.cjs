// V10.99 · Phone memory books (9:16) and the Reader's full-screen media, in
// Chromium with synthetic photos (tests/memory-fixtures.py; needs Pillow), not
// an iPhone:
//  P1. A new memory book's pages are 9:16; the photos fill the page (no stickers,
//      no CAPIDAY footer); each photo keeps its own shape.
//  P2. The Reader shows a 9:16 page nearly as big as the screen.
//  P3. A tap on a photo opens it full screen; closing comes back to the same page;
//      the edges still turn pages.
//  P4. 纸本 4:5 in the review lays the book out again as 4:5 (and back to 9:16).
//  P5. Older pages stay 4:5 (nothing changed in them).
//  P6. The CAPIDAY footer is off by default and can be switched on (⋯ menu).
//  P7. A video, when reading, has its own full-screen button.
//  zh and en.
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

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const trip = H.makeTrip("phone", { days: [["2026-11-20", 7], ["2026-11-21", 5]] });
  try {
    for (const lang of ["zh-CN", "en"]) {
      const zh = lang !== "en";
      const L = zh ? "中文" : "English";
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: lang });
      await context.addInitScript((l) => {
        if (localStorage.getItem("v204.boot") === null) {
          localStorage.setItem("v204.boot", "1");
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
      // An older page (4:5) in the everyday journal, to check it is never touched.
      await page.evaluate(() => {
        const s = JSON.parse(localStorage.getItem("little-days.v1") || "null") || {};
        const book = (s.books || [])[0]?.id || "daily";
        s.entries ||= [];
        s.entries.push({ id: "e-old", date: "2026-10-02", title: "", body: "", bookId: book, layers: [], media: [], moments: [{ id: "m-old", bookId: book, title: "旧的一页", body: "", layoutTemplate: "text", layers: [{ id: "t1", kind: "text", text: "旧的一页", x: 50, y: 40, scale: 1, rotation: 0 }], media: [], createdAt: "2026-10-02T09:00:00.000Z" }], createdAt: "2026-10-02T09:00:00.000Z" });
        if (s.books?.length) localStorage.setItem("little-days.v1", JSON.stringify(s));
      });
      const oldBefore = await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("little-days.v1") || "{}").entries?.find((e) => e.id === "e-old") || null));

      await H.openStudio(page);
      await H.pickFiles(page, trip);
      const [book] = await H.readBooks(page);
      const moments = book.pages.map((p) => JSON.parse(p.json));
      check(`P1 ${L}: a new memory book is a phone book (9:16), every page`, book.memory.ratio === "9:16" && moments.every((m) => m.pageRatio === "9:16"), JSON.stringify(moments.map((m) => m.pageRatio)));
      // V10.101: the footer layer is there (tiny, bottom margin) but hidden unless turned on (P6).
      check(`P1 ${L}: no stickers on its pages; the CAPIDAY footer (if any) sits in the bottom margin`, moments.every((m) => !m.layers.some((l) => l.deco) && m.layers.filter((l) => l.gen && /CAPIDAY · NO\./.test(l.text || "")).every((l) => l.y > 97)));
      const shapes = moments.flatMap((m) => m.layers.filter((l) => l.kind === "photo" && l.mediaRef && !l.gen && !l.deco).map((l) => Math.abs(l.w / ((l.h * 16) / 9) - l.aspect)));
      check(`P1 ${L}: each photo keeps its own shape (nothing stretched)`, shapes.length === 12 && shapes.every((d) => d < 0.03), shapes.map((d) => d.toFixed(3)).join(","));
      const fill = moments.map((m) => m.layers.filter((l) => l.kind === "photo" && !l.gen && !l.deco).reduce((n, l) => n + l.w * l.h, 0) / 100);
      check(`P1 ${L}: the photos are the page (on average ≥ 45% of it)`, fill.reduce((a, b) => a + b, 0) / fill.length >= 45, fill.map((f) => f.toFixed(0)).join(","));
      const thumbs = await page.locator(".mem-page").count();
      check(`P1 ${L}: the review shows every page`, thumbs === book.pages.length);
      check(`P4 ${L}: the review has 手机 9:16 / 纸本 4:5, phone chosen`, (await page.locator('.mem-ratios [data-action="memory-ratio"][data-ratio="9:16"][aria-pressed="true"]').count()) === 1 && (await page.locator('.mem-ratios [data-action="memory-ratio"][data-ratio="4:5"]').count()) === 1);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/v204-review-${zh ? "zh" : "en"}.png` });

      // P2 · the Reader.
      await page.locator('[data-action="memory-read"]').tap();
      await page.waitForSelector(".reader");
      await page.waitForTimeout(300);
      // To the first page (from the cover).
      await page.evaluate(() => document.querySelector('[data-action="reader-go"][data-at="1"]')?.click());
      if (!(await page.locator(".reader-page .ratio-916").count())) {
        const box = await page.locator(".reader-page").boundingBox();
        await page.mouse.click(box.x + box.width * 0.92, box.y + box.height / 2);
      }
      await page.waitForSelector(".reader-page .journal-canvas.ratio-916");
      await page.waitForTimeout(400);
      const size = await page.evaluate(() => {
        const r = document.querySelector(".reader-page").getBoundingClientRect();
        const c = document.querySelector(".reader-page .journal-canvas").getBoundingClientRect();
        return { w: r.width, h: r.height, cw: c.width, ch: c.height, vw: innerWidth, vh: innerHeight };
      });
      check(`P2 ${L}: the Reader page is 9:16 and fills the screen (${Math.round(size.w)}×${Math.round(size.h)} of ${size.vw}×${size.vh})`, Math.abs(size.w / size.h - 0.5625) < 0.01 && size.w >= size.vw * 0.9 && size.h >= size.vh * 0.75 && Math.abs(size.ch - size.h) < 2, JSON.stringify(size));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/v204-reader-${zh ? "zh" : "en"}.png` });
      const pos = await page.evaluate(() => localStorage.getItem("little-days.reader-pos"));

      // P3 · tap a photo → full screen; close → the same page.
      const photo = page.locator(".reader-page .photo-layer").first();
      const pb = await photo.boundingBox();
      const keyBefore = await page.evaluate(() => document.querySelector(".reader-page")?.dataset.key || document.querySelector(".reader")?.dataset.key || "");
      await page.mouse.click(pb.x + pb.width / 2, pb.y + pb.height / 2);
      await page.waitForSelector("#lightbox[open]", { timeout: 3000 }).catch(() => {});
      const open = await page.evaluate(() => ({ open: document.querySelector("#lightbox")?.open, src: document.querySelector("#lightbox-image")?.getAttribute("src") || "" }));
      check(`P3 ${L}: a tap on a photo opens it full screen`, open.open && /LD-|media|blob:|data:/.test(open.src), JSON.stringify(open).slice(0, 120));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/v204-photo-full-${zh ? "zh" : "en"}.png` });
      await page.locator("#lightbox .lightbox-close").click();
      await page.waitForTimeout(300);
      const after = await page.evaluate(() => ({ open: document.querySelector("#lightbox")?.open, reader: Boolean(document.querySelector("#phone.in-reader, .reader")), pos: localStorage.getItem("little-days.reader-pos"), key: document.querySelector(".reader-page")?.dataset.key || document.querySelector(".reader")?.dataset.key || "" }));
      check(`P3 ${L}: closing comes back to the same Reader page`, !after.open && after.reader && after.pos === pos && after.key === keyBefore, JSON.stringify(after));
      const thumbBefore = await page.evaluate(() => localStorage.getItem("little-days.reader-pos"));
      const rb = await page.locator(".reader-page").boundingBox();
      await page.mouse.click(rb.x + rb.width * 0.95, rb.y + rb.height * 0.5);
      await page.waitForTimeout(700);
      const turned = await page.evaluate(() => ({ open: document.querySelector("#lightbox")?.open, pos: localStorage.getItem("little-days.reader-pos") }));
      check(`P3 ${L}: the page's edge still turns the page (not full screen)`, !turned.open && turned.pos !== thumbBefore, JSON.stringify(turned));

      // P6 · footer watermark: off by default; the ⋯ switch shows it.
      const folio = await page.evaluate(() => document.documentElement.dataset.folio);
      const shownFolio = await page.evaluate(() => [...document.querySelectorAll(".reader-page .folio-layer")].filter((el) => getComputedStyle(el).display !== "none").length);
      check(`P6 ${L}: the CAPIDAY footer is off by default (none shown)`, folio === "off" && shownFolio === 0);
      await page.evaluate(() => document.querySelector('[data-action="reader-more"]')?.click());
      await page.waitForSelector('#choose-dialog[open] [data-action="reader-folio"]');
      const row = await page.locator('#choose-dialog [data-action="reader-folio"]').innerText();
      check(`P6 ${L}: the ⋯ menu has the footer switch (${row.split("\n")[0]})`, zh ? /页脚/.test(row) : /footer/i.test(row));
      await page.locator('#choose-dialog [data-action="reader-folio"]').click();
      check(`P6 ${L}: switched on, kept`, (await page.evaluate(() => [document.documentElement.dataset.folio, localStorage.getItem("little-days.folio")].join())) === "on,on");
      await page.locator('#choose-dialog [data-action="reader-folio"]').click();
      await page.evaluate(() => document.querySelector("#choose-dialog")?.close());

      // P7 · a video layer on a read-only page has its own full-screen button.
      const video = await page.evaluate(async () => {
        const C = await import("./js/canvas.mjs");
        const ctx = { media: { resolve: (s) => (s ? "data:video/mp4;base64,AAAA" : "") }, t: (k) => k, catalog: { fonts: [], stickers: [] }, state: { checks: [] } };
        const pg = { id: "m", layoutTemplate: "scrapbook", pageRatio: "9:16", media: [{ id: "c1", kind: "video", name: "clip", source: "media:x" }], layers: [{ id: "v", kind: "video", clipId: "c1", x: 50, y: 50, w: 90, h: 80, scale: 1, rotation: 0 }] };
        const read = C.canvasHTML(pg, ctx, { readOnly: true });
        const edit = C.canvasHTML(pg, ctx, {});
        return { read: /data-action="video-full"/.test(read), edit: /data-action="video-full"/.test(edit), ratio: /ratio-916/.test(read) };
      });
      check(`P7 ${L}: a video has its own full-screen button when reading (not while editing)`, video.read && !video.edit && video.ratio, JSON.stringify(video));

      // P4 · 纸本 4:5 and back.
      await page.locator('.reader [data-action="reader-close"], .reader .reader-back').first().click().catch(() => {});
      await page.waitForTimeout(300);
      if (!(await page.locator(".mem-review").count())) {
        await page.evaluate((id) => {
          const b = document.createElement("button");
          b.dataset.action = "memory-resume";
          b.dataset.book = id;
          b.id = "go204";
          document.body.append(b);
        }, book.id);
        await page.locator("#go204").click();
      }
      await page.waitForSelector(".mem-review");
      await page.locator('.mem-ratios [data-action="memory-ratio"][data-ratio="4:5"]').tap();
      await page.waitForTimeout(300);
      const paper = await H.readBooks(page);
      const pm = paper[0].pages.map((p) => JSON.parse(p.json));
      check(`P4 ${L}: 纸本 4:5 lays the book out again as 4:5 pages`, paper[0].memory.ratio === "4:5" && pm.every((m) => !m.pageRatio) && pm.length === book.pages.length);
      await page.locator('.mem-ratios [data-action="memory-ratio"][data-ratio="9:16"]').tap();
      await page.waitForTimeout(300);
      const phone = await H.readBooks(page);
      check(`P4 ${L}: back to 手机 9:16, the same photos on the same pages`, phone[0].memory.ratio === "9:16" && phone[0].pages.every((p, i) => JSON.parse(p.json).pageRatio === "9:16" && JSON.stringify(p.photos) === JSON.stringify(book.pages[i].photos)));

      // P5 · the older page is untouched and renders 4:5.
      const oldAfter = await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("little-days.v1") || "{}").entries?.find((e) => e.id === "e-old") || null));
      check(`P5 ${L}: older pages are untouched (still 4:5)`, oldAfter === oldBefore && !/pageRatio/.test(oldAfter || ""));
      check(`${L}: no page errors`, errors.length === 0, errors.join(" | "));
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
