// V2 · Behind the Moments (回忆背后的故事), in Chromium with synthetic photos
// and a fake microphone (Chromium's test tone). Not an iPhone. zh and en.
//  I1. After a book is made: one light question with two equal answers;
//      "the photos are enough" closes it, adds nothing, the book saves as is.
//  I2. "I'd like to keep a little story" → which part → whole book → a long
//      story: opening pages at the very start of the book, split over pages,
//      every word kept (nothing cut, no smaller type).
//  M.  A short line for one moment sits under that page's photos; a story record
//      keeps it (with the moment's id).
//  D.  A day story at the end of the day with a recording (start → pause →
//      resume → stop → save): a story page with the voice, the file stored.
//  L.  A later thought is a new story: the first keeps its words and dates.
//  R.  Reordering pages and reopening: every story page still knows its story;
//      the Reader / PDF list includes them in that order.
//  P.  给我一点灵感: one question at a time, 换一个 changes it, never inserted.
//  K.  9:16 → 4:5: the stories are paginated again, still complete.
//  X.  Microphone refused: a clear message, nothing saved, no system dialogs.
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
const bookState = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1") || "{}");
    const b = (s.books || []).find((x) => x.memory);
    const pages = [];
    for (const e of [...(s.entries || [])].sort((x, y) => (x.date < y.date ? -1 : 1))) for (const m of e.moments || []) if (m.bookId === b.id) pages.push({ ...m, date: e.date });
    return { book: b, pages };
  });
const readerKeys = (page) => page.evaluate(async () => (await import("./js/pages.mjs")) && null);

const reopenReview = async (page) => {
  await page.evaluate(() => {
    const id = JSON.parse(localStorage.getItem("little-days.v1")).books.find((b) => b.memory)?.id;
    const b = Object.assign(document.createElement("button"), { hidden: true });
    b.dataset.action = "memory-resume";
    b.dataset.book = id;
    document.body.append(b);
    b.click();
    b.remove();
  });
  await page.waitForSelector(".mem-review");
};
(async () => {
  const trip = H.makeTrip("v207", { days: [["2026-11-24", 4], ["2026-11-25", 4], ["2026-11-26", 3]] });
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
  });
  const errors = [];
  for (const lang of ["zh", "en"]) {
    const zh = lang === "zh";
    const L = lang;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: zh ? "zh-CN" : "en", permissions: ["microphone"] });
    await context.addInitScript((l) => {
      if (localStorage.getItem("v207.boot") === null) {
        localStorage.setItem("v207.boot", "1");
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
    await H.pickFiles(page, trip, { invite: "keep" });

    // I1 · the invitation
    await page.waitForSelector("#choose-dialog[open] .story-invite", { timeout: 5000 }).catch(() => {});
    const inviteShown = await page.locator("#choose-dialog[open] .story-invite").count();
    const acts = await page.locator(".story-invite-acts button").evaluateAll((bs) => bs.map((b) => [b.className, b.getBoundingClientRect().height]));
    check(`I1 ${L}: one light question after the book is made, two equal answers`, inviteShown === 1 && acts.length === 2 && acts[0][0] === acts[1][0] && Math.abs(acts[0][1] - acts[1][1]) < 1, JSON.stringify(acts));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v207-invite-${L}.png` });
    const before = await bookState(page);
    await page.locator('[data-action="story-invite-no"]').tap();
    await wait(page, 300);
    const afterNo = await bookState(page);
    check(`I1 ${L}: "the photos are enough" closes it and adds nothing`, (await page.locator("#choose-dialog[open]").count()) === 0 && !(afterNo.book.stories || []).length && afterNo.pages.length === before.pages.length);
    const photoPages = afterNo.pages.length;

    // I2 · whole book, a long story (from the Reader's ⋯ later is also possible; here via the review page)
    await page.evaluate((id) => {
      const b = document.createElement("button");
      b.dataset.action = "story-invite-yes";
      b.dataset.book = id;
      document.body.append(b);
      b.click();
      b.remove();
    }, afterNo.book.id);
    await page.waitForSelector("#choose-dialog[open] .story-scopes");
    check(`I2 ${L}: three parts to choose from`, (await page.locator(".story-scope-opt").count()) === 3);
    await page.locator('.story-scope-opt[data-scope="book"]').tap();
    await page.waitForSelector("#choose-dialog[open] .story-sheet");
    await page.locator('[data-action="ss-mode"][data-mode="long"]').tap();
    const para = zh ? "这七天对我来说，不只是一次滑雪旅行，而是重新找回自己喜欢的生活。每天早上第一缆车上山，雪很软，风很冷，心里却很热。" : "These seven days were not just a ski trip; they were how I found my way back to a life I love. First lift every morning, soft snow, cold wind, a warm heart. ";
    const long = Array.from({ length: 9 }, (_, i) => `${i + 1}. ${para}`).join("\n");
    await page.locator("[data-story-text]").fill(long);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v207-sheet-${L}.png` });
    // P · inspiration, one question at a time
    await page.locator('[data-action="ss-prompt"]').tap();
    const q1 = await page.locator(".story-prompt p").innerText();
    await page.locator('[data-action="ss-prompt-next"]').tap();
    const q2 = await page.locator(".story-prompt p").innerText();
    const kept = await page.locator("[data-story-text]").inputValue();
    check(`P ${L}: one question, 换一个 changes it, my words untouched`, q1 && q2 && q1 !== q2 && (await page.locator(".story-prompt").count()) === 1 && kept === long, `${q1} / ${q2}`);
    await page.locator('[data-action="ss-prompt-off"]').tap();
    await page.locator('[data-action="ss-save"]').tap();
    await wait(page, 500);
    let st = await bookState(page);
    const story = (st.book.stories || [])[0];
    const sp = st.pages.filter((m) => m.storyId === story?.id).sort((a, b) => a.storyPart - b.storyPart);
    const words = sp.map((m) => m.layers.find((l) => l.storyRole === "words")?.text || "").join("\n");
    const norm = (x) => x.replace(/\s+/g, "");
    check(`I2 ${L}: a book story with the dates kept apart`, story?.scope === "book" && story.createdAt && story.editedAt && story.experienceDate === "2026-11-24", JSON.stringify(story && { ...story, text: story.text.length }));
    check(`I2 ${L}: ${sp.length} story pages, every word kept`, sp.length >= 2 && norm(words) === norm(long), `${sp.length} pages, ${norm(words).length}/${norm(long).length}`);
    check(`I2 ${L}: same type size on every page (never smaller to fit)`, new Set(sp.map((m) => m.layers.find((l) => l.storyRole === "words")?.fontSize)).size === 1);
    check(`I2 ${L}: phone pages, the book's shape`, sp.every((m) => m.pageRatio === "9:16"));
    // In reading order the story comes first (序言).
    await page.locator('[data-action="memory-read"]').tap();
    await page.waitForSelector(".reader .reader-page.is-cover");
    await page.keyboard.press("ArrowRight");
    await wait(page, 600);
    const first = await page.locator(".reader .reader-page:not(.is-cover) .journal-canvas").innerText();
    check(`I2 ${L}: page 1 in the Reader is the opening story`, first.includes(zh ? "写在前面" : "Before we begin") && first.includes("1."), first.slice(0, 60));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v207-reader-story-${L}.png` });
    // Overflow: the words fit inside the page.
    const fits = await page.evaluate(() => {
      const c = document.querySelector(".reader .reader-page:not(.is-cover) .journal-canvas");
      const box = c.getBoundingClientRect();
      return [...c.querySelectorAll(".text-layer")].every((t) => t.getBoundingClientRect().bottom <= box.bottom + 1);
    });
    check(`I2 ${L}: the words fit inside the page (not cut)`, fits);
    await page.locator(".reader-close, [data-action='reader-close']").first().click().catch(() => {});
    await page.goto(base);
    await page.waitForSelector("#navigation");
    // back to the review page of this book (Round 11, QA-R10-2: the book is
    // saved once made — there is no draft book to 继续整理, so it is opened by id)
    await page.locator('#navigation [data-page="books"]').click();
    await reopenReview(page);

    // M · a short line for one moment
    await page.locator(".mem-page").nth(sp.length + 1).tap();
    await page.waitForSelector("#choose-dialog[open] [data-mem-line]");
    const line = zh ? "今天终于找到卡宾上下身分离的感觉啦！" : "Finally found the carving feeling today!";
    await page.locator("[data-mem-line]").fill(line);
    await page.locator('[data-action="memory-line-save"]').tap();
    await wait(page, 400);
    st = await bookState(page);
    const ms = (st.book.stories || []).find((x) => x.scope === "moment");
    const lined = st.pages.find((m) => m.id === ms?.momentId);
    check(`M ${L}: the line is a moment story, shown under that page's photos`, ms?.text === line && lined?.title === line && lined.storyLine === ms.id && lined.layers.some((l) => l.bind === "title"));
    check(`M ${L}: no extra page for a short line`, st.pages.filter((m) => m.storyId).length === sp.length);

    // D · a day story at the end of 25 Nov, with a recording
    await page.evaluate((id) => {
      const b = document.createElement("button");
      Object.assign(b.dataset, { action: "story-open", book: id, scope: "day", date: "2026-11-25" });
      document.body.append(b);
      b.click();
      b.remove();
    }, st.book.id);
    await page.waitForSelector("#choose-dialog[open] .story-sheet");
    await page.locator('[data-action="ss-place"][data-place="end"]').tap();
    await page.locator('[data-action="ss-mode"][data-mode="voice"]').tap();
    await page.locator('[data-action="ss-rec-start"]').tap();
    await page.waitForSelector(".story-rec.recording", { timeout: 8000 }).catch(() => {});
    const recOn = await page.locator(".story-rec.recording").count();
    check(`D ${L}: recording shows clearly at once ("${zh ? "正在录音" : "Recording"}" + time)`, recOn === 1 && (await page.locator(".story-rec-time").count()) === 1);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v207-recording-${L}.png` });
    await wait(page, 1300);
    await page.locator('[data-action="ss-rec-pause"]').tap();
    await wait(page, 300);
    check(`D ${L}: pause`, (await page.locator(".story-rec.paused").count()) === 1);
    await page.locator('[data-action="ss-rec-resume"]').tap();
    await wait(page, 1200);
    await page.locator('[data-action="ss-rec-stop"]').tap();
    await page.waitForSelector(".story-rec.stopped audio", { timeout: 8000 }).catch(() => {});
    check(`D ${L}: stop → listen (a player for the take) and 重录`, (await page.locator(".story-rec.stopped audio").count()) === 1 && (await page.locator('[data-action="ss-rec-again"]').count()) === 1);
    await page.locator('[data-action="ss-save"]').tap();
    await wait(page, 600);
    st = await bookState(page);
    const ds = (st.book.stories || []).find((x) => x.scope === "day");
    const dp = st.pages.filter((m) => m.storyId === ds?.id);
    const n25 = st.pages.filter((m) => m.date === "2026-11-25");
    check(`D ${L}: a day story with one recording, its page at the end of 25 Nov`, ds?.place === "end" && ds.audio.length === 1 && dp.length === 1 && n25[n25.length - 1].id === dp[0].id && dp[0].media.some((c) => c.kind === "audio" && c.source === ds.audio[0].source));
    const stored = await page.evaluate(
      (id) =>
        new Promise((res) => {
          const r = indexedDB.open("little-days-media", 1);
          r.onsuccess = () => {
            const g = r.result.transaction("media").objectStore("media").get(id);
            g.onsuccess = () => res(Boolean(g.result) && (g.result.size || g.result.blob?.size || 1) > 0);
          };
        }),
      ds?.audio[0]?.source.slice(6),
    );
    check(`D ${L}: the voice is stored on this device`, stored);

    // L · a later thought for the whole book
    await page.evaluate((id) => {
      const b = document.createElement("button");
      Object.assign(b.dataset, { action: "story-open", book: id, scope: "book" });
      document.body.append(b);
      b.click();
      b.remove();
    }, st.book.id);
    await page.waitForSelector("#choose-dialog[open] .story-sheet");
    check(`L ${L}: the earlier story is listed (with when it was written)`, (await page.locator(".story-card").count()) === 1);
    await page.locator('[data-action="ss-place"][data-place="end"]').tap();
    const later = zh ? "一年后再看，还是会笑。" : "A year later, it still makes me smile.";
    await page.locator("[data-story-text]").fill(later);
    await page.locator('[data-action="ss-save"]').tap();
    await wait(page, 500);
    st = await bookState(page);
    const books = (st.book.stories || []).filter((x) => x.scope === "book");
    check(`L ${L}: two book stories; the first kept word for word, same dates`, books.length === 2 && books.some((x) => x.id === story.id && x.text === story.text && x.createdAt === story.createdAt) && books.some((x) => x.text === later && x.place === "end"));
    const last = st.pages[st.pages.length - 1];
    check(`L ${L}: the afterword is the book's last page`, last.storyId === books.find((x) => x.text === later)?.id);

    // R · reorder (custom), reopen: stories still linked
    await page.locator('.mem-tools [data-action="pm-open"]').tap();
    await page.waitForSelector("#page-manager[open]");
    const firstKey = await page.locator("#page-manager [data-pm-grid] .pm-card").first().getAttribute("data-key");
    await page.locator('#page-manager [data-order="custom"]').tap(); // V10.112: ↑ ↓ only in 自定义
    await page.locator('#page-manager [data-action="pm-move"][data-dir="1"]').first().tap();
    await page.locator('#page-manager [data-action="pm-done"]').tap();
    await wait(page, 400);
    await page.reload();
    await page.waitForSelector("#navigation");
    st = await bookState(page);
    const linked = st.pages.filter((m) => m.storyId).every((m) => (st.book.stories || []).some((x) => x.id === m.storyId));
    const order = await page.evaluate(async (id) => {
      const { orderPages, pageKey, visiblePages } = await import("./js/pages.mjs");
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const b = s.books.find((x) => x.id === id);
      return orderPages(visiblePages(s).filter((i) => (i.moment?.bookId || i.entry.bookId) === id), b).map((p) => (p.moment.storyId ? "S" : "P")).join("");
    }, st.book.id);
    check(`R ${L}: after reordering and reopening, every story page still knows its story`, st.book.pageOrder === "custom" && st.book.customOrder[1] === firstKey && linked && order.includes("S"), order);

    // K · 9:16 → 4:5: paginated again, complete
    await page.locator('#navigation [data-page="books"]').click();
    await reopenReview(page);
    await page.locator('[data-action="memory-ratio"][data-ratio="4:5"]').tap();
    await wait(page, 600);
    st = await bookState(page);
    const sp45 = st.pages.filter((m) => m.storyId === story.id).sort((a, b) => a.storyPart - b.storyPart);
    const words45 = sp45.map((m) => m.layers.find((l) => l.storyRole === "words")?.text || "").join("\n");
    check(`K ${L}: 4:5 pages hold fewer words: ${sp.length} → ${sp45.length} pages, still every word`, sp45.length > sp.length && sp45.every((m) => !m.pageRatio) && norm(words45) === norm(long));
    check(`K ${L}: the photo pages are unchanged in number`, st.pages.filter((m) => !m.storyId).length === photoPages);
    await context.close();
  }

  // X · the microphone refused
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "zh-CN" });
    await context.addInitScript(() => {
      if (localStorage.getItem("v207x.boot") === null) {
        localStorage.setItem("v207x.boot", "1");
        localStorage.setItem("little-days.with-samples", "0");
        localStorage.setItem("little-days.language", "zh-CN");
      }
      // A refused microphone (as on a phone where it was switched off).
      navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error("denied"), { name: "NotAllowedError" }));
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`X: ${e.message}`));
    await page.goto(base);
    await page.waitForSelector("#navigation");
    await H.openStudio(page);
    await H.pickFiles(page, trip.slice(0, 3), { invite: "keep" });
    await page.waitForSelector("#choose-dialog[open] .story-invite", { timeout: 5000 }).catch(() => {});
    await page.locator('[data-action="story-invite-yes"]').tap();
    await page.locator('.story-scope-opt[data-scope="book"]').tap();
    await page.locator('[data-action="ss-mode"][data-mode="voice"]').tap();
    await page.locator('[data-action="ss-rec-start"]').tap();
    await wait(page, 500);
    const msg = await page.locator(".story-rec-error").innerText().catch(() => "");
    check("X: microphone refused → a clear message (where to turn it on)", /麦克风/.test(msg) && /设置/.test(msg), msg);
    await page.locator('[data-action="ss-save"]').tap();
    await wait(page, 300);
    const st = await bookState(page);
    check("X: nothing saved with no words and no voice", !(st.book.stories || []).length);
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
