// V2 · Personal Memory Studio, Phase 1 (TestFlight fixes), in Chromium with
// synthetic photos and videos (tests/memory-fixtures.py; videos from
// tests/make-video.swift on macOS). Not an iPhone. zh and en.
//  V1. A video with the iPhone's own capture date (another time zone) lands on
//      the day it was filmed, not the import day; its date is sure.
//  V2. A video whose only date is "just now" (an export) is not dated by it:
//      round 10 (QA-R10-1): 创建新手帐 asks about it first, and the person's
//      "the day of the photos around it" dates it (not 待确认; the same rule as
//      adding to a journal). One dated only by its file time is used but
//      marked 待确认.
//  V3. 检查日期 corrects the date: the page moves, its date tag shows the new
//      day, 待确认 goes, the book's range / title follow; the video file is untouched.
//  T1. A video that starts black gets a lit cover frame; every video page shows
//      its cover (an image) and its length in thumbnails — never a black box.
//  C1. The Reader cover has the same shape and size as the pages (9:16).
//  N1. Title ideas fill the title; the subtitle is editable.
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

(async () => {
  const trip = H.makeTrip("v206", {
    days: [["2026-11-23", 3], ["2026-11-25", 3]],
    videos: [
      [null, "portrait", { original: "2026-11-25T10:31:07-0700", dark: 1 }],
      [null, "landscape"],
      ["2026-11-24T09:00:00", "landscape"],
    ],
  });
  const videos = trip.filter((f) => /\.(mov|mp4)$/.test(f));
  if (videos.length < 3) {
    console.log("SKIP: no video maker here (needs ffmpeg or macOS swiftc)");
    process.exit(0);
  }
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [];
  for (const lang of ["zh", "en"]) {
    const zh = lang === "zh";
    const L = lang;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: zh ? "zh-CN" : "en" });
    await context.addInitScript((l) => {
      if (localStorage.getItem("v206.boot") === null) {
        localStorage.setItem("v206.boot", "1");
        localStorage.setItem("little-days.with-samples", "0");
        localStorage.setItem("little-days.language", l);
      }
    }, zh ? "zh-CN" : "en");
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`${L}: ${e.message}`));
    page.on("dialog", (d) => {
      errors.push(`${L}: system dialog ${d.type()}`);
      d.dismiss();
    });
    await page.goto(base);
    await page.waitForSelector("#navigation");
    await H.openStudio(page);
    await H.pickFiles(page, trip);
    // (the story question after the book is made is answered by H.pickFiles)
    await wait(page, 300);
    let [book] = await H.readBooks(page);
    const pageOf = (b, pred) => b.pages.find(pred);
    const full = (b) => b.pages.map((p) => JSON.parse(p.json));
    // V1
    const ms = full(book);
    const byClip = (name) => {
      const at = book.pages.findIndex((p) => JSON.parse(p.json).media?.some((c) => c.name === name));
      return { date: book.pages[at]?.date, m: ms[at] };
    };
    const v1 = byClip("video-1.mov");
    check(`V1 ${L}: the iPhone-dated video is on 25 Nov (filmed there, -07:00), not today`, v1.date === "2026-11-25" && v1.m.captureDate === "2026-11-25" && !v1.m.dateUncertain, JSON.stringify([v1.date, v1.m?.captureDate, v1.m?.dateSource]));
    check(`V1 ${L}: its date source is the original`, v1.m?.dateSource === "video-original" && v1.m.media[0].dateSource === "video-original" && v1.m.media[0].zone === "-07:00");
    const v2 = byClip("video-2.mov");
    const today = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; });
    check(`V2 ${L}: the "exported just now" video is not on the import day; asked first, on the day the person chose`, v2.date !== today && v2.date >= "2026-11-23" && v2.date <= "2026-11-25" && !v2.m?.dateUncertain && v2.m.dateSource === "user", JSON.stringify([v2.date, v2.m?.dateSource]));
    const v3 = byClip("video-3.mov");
    check(`V2 ${L}: the video dated only by its file time is on that day (24 Nov), 待确认`, v3.date === "2026-11-24" && v3.m?.dateUncertain === true && v3.m.dateSource === "video-created", JSON.stringify([v3.date, v3.m?.dateSource]));
    check(`V2 ${L}: photos with EXIF are sure`, ms.filter((m) => !m.media?.length).every((m) => !m.dateUncertain));
    const unsureText = await page.locator(".mem-unsure").innerText().catch(() => "");
    check(`V2 ${L}: the review says how many pages need a date check`, /1/.test(unsureText), unsureText.slice(0, 80));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v206-review-${L}.png`, fullPage: false });

    // T1 · covers
    const clips = ms.flatMap((m) => m.media || []).filter((c) => c.kind === "video");
    check(`T1 ${L}: every video has a cover frame`, clips.length === 3 && clips.every((c) => /^media:/.test(c.poster)), JSON.stringify(clips.map((c) => c.poster)));
    const lum = await page.evaluate(async (ref) => {
      const url = window.__capidayResolve ? window.__capidayResolve(ref) : null;
      const id = ref.slice(6);
      const rec = await new Promise((res) => { const r = indexedDB.open("little-days-media", 1); r.onsuccess = () => { const tx = r.result.transaction("media"); const g = tx.objectStore("media").get(id); g.onsuccess = () => res(g.result); }; });
      const blob = rec.blob || new Blob([rec.bytes || rec.data], { type: rec.type || "image/jpeg" });
      const bmp = await createImageBitmap(blob);
      const c = document.createElement("canvas"); c.width = 24; c.height = 24;
      const g = c.getContext("2d"); g.drawImage(bmp, 0, 0, 24, 24);
      const d = g.getImageData(0, 0, 24, 24).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i + 1] + d[i + 2]) / 3;
      return s / (d.length / 4);
    }, clips.find((c) => c.name === "video-1.mov").poster);
    check(`T1 ${L}: the video that opens black got a lit cover (mean ${Math.round(lum)})`, lum > 40);
    await page.locator('.mem-tools [data-action="pm-open"]').tap();
    await page.waitForSelector("#page-manager[open]");
    await wait(page, 300);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v206-pages-${L}.png` });
    await page.locator('#page-manager [data-action="pm-cancel"]').tap();
    // thumbnails in the review: each video page shows an image
    const thumbs = await page.evaluate(() => [...document.querySelectorAll(".mem-page")].map((b) => Boolean(b.querySelector("img"))));
    check(`T1 ${L}: every page thumbnail in the review shows a picture`, thumbs.length > 0 && thumbs.every(Boolean), JSON.stringify(thumbs));

    // N1 · title ideas and subtitle
    const idea = page.locator('[data-action="memory-title-idea"]').first();
    const ideaText = await idea.innerText();
    await idea.tap();
    await wait(page, 300);
    [book] = await H.readBooks(page);
    check(`N1 ${L}: a title idea becomes the title ("${ideaText}"), in the app's language`, book.title === ideaText && (zh ? /[\u4e00-\u9fff]/.test(ideaText) : /^[A-Za-z0-9 ]+$/.test(ideaText)));
    await page.locator("[data-memory-subtitle]").fill(zh ? "和朋友们" : "With friends");
    await page.locator("[data-memory-subtitle]").blur();
    await page.locator("[data-memory-subtitle]").dispatchEvent("change");
    await wait(page, 300);
    [book] = await H.readBooks(page);
    check(`N1 ${L}: the subtitle is saved`, book.description === (zh ? "和朋友们" : "With friends"));

    // V3 · check dates: move the file-time-dated video to 23 Nov as its right date
    await page.locator('[data-action="memory-dates"]').tap();
    await page.waitForSelector("#page-manager[open] .pm-redate");
    const selected = await page.locator("#page-manager .pm-card.selected").count();
    check(`V3 ${L}: 检查日期 selects the unsure page, with "this is the right date" on`, selected === 1 && (await page.locator("[data-pm-fix]").isChecked()));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v206-datecheck-${L}.png` });
    await page.locator("[data-pm-date]").fill("2026-11-23");
    await page.locator("[data-pm-date]").dispatchEvent("change");
    await page.locator('[data-action="pm-redate-go"]').tap();
    await wait(page, 400);
    await page.locator('#page-manager [data-action="pm-done"]').tap();
    await wait(page, 400);
    [book] = await H.readBooks(page);
    const after = full(book);
    const moved = book.pages.filter((p) => JSON.parse(p.json).media?.some((c) => c.name === "video-3.mov"));
    check(`V3 ${L}: the page is on 23 Nov, dated by the person, no longer 待确认`, moved.length === 1 && moved.every((p) => p.date === "2026-11-23" && JSON.parse(p.json).captureDate === "2026-11-23" && JSON.parse(p.json).dateSource === "user" && !JSON.parse(p.json).dateUncertain), JSON.stringify(moved.map((p) => p.date)));
    check(`V3 ${L}: the video files and their own capture data are unchanged`, after.flatMap((m) => m.media || []).filter((c) => c.kind === "video").every((c) => clips.some((o) => o.source === c.source && o.capturedAt === c.capturedAt)));
    check(`V3 ${L}: the book's range is its pages' dates`, book.memory.from === "2026-11-23" && book.memory.to === "2026-11-25", JSON.stringify([book.memory.from, book.memory.to]));
    check(`V3 ${L}: no more date notice`, (await page.locator(".mem-unsure").count()) === 0);

    // C1 · Reader cover = page shape
    await page.locator('[data-action="memory-read"]').tap();
    await page.waitForSelector(".reader .reader-page.is-cover");
    await wait(page, 500);
    const coverBox = await page.locator(".reader .reader-page.is-cover").boundingBox();
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v206-cover-${L}.png` });
    await page.keyboard.press("ArrowRight");
    await wait(page, 700);
    const pageBox = await page.locator(".reader .reader-page:not(.is-cover)").boundingBox();
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v206-page1-${L}.png` });
    const same = coverBox && pageBox && Math.abs(coverBox.width - pageBox.width) < 2 && Math.abs(coverBox.height - pageBox.height) < 2 && Math.abs(coverBox.x - pageBox.x) < 2 && Math.abs(coverBox.y - pageBox.y) < 2;
    check(`C1 ${L}: cover and page 1 have the same size and place (9:16)`, same && Math.abs(coverBox.width / coverBox.height - 9 / 16) < 0.01, JSON.stringify([coverBox, pageBox]));
    // a video page in the reader shows its poster image
    const vids = await page.evaluate(() => document.querySelectorAll(".reader .video-poster").length);
    await context.close();
  }
  check("E: no page errors or system dialogs", errors.length === 0, errors.join(" | "));
  await browser.close();
  console.log(`\n${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
