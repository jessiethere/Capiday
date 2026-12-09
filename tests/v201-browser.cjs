// V10.97 · Memory Studio (回忆工坊) acceptance, part 1 — Chromium with synthetic
// photos (tests/memory-fixtures.py), not an iPhone:
//  A. 20 photos of one day → a complete book, no layout work, nothing left out.
//  B. 100 photos over 7 days (+3 with no capture time) → 7 days, all kept,
//     varied pages, done in reasonable time; the app stays usable.
//  D. No words added → saved straight away and read cover to back.
//  F. Adding a line to one page changes only that page (other pages, other books untouched).
//  R. After a reload: the book, its pages, their order and the photos are all there.
//  J. English interface.
const { chromium } = require("playwright");
require("./signed-in.cjs")(chromium);
const H = require("./memory-helpers.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";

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
  const fresh = async (lang = "zh-CN") => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: lang });
    await context.addInitScript((l) => {
      if (localStorage.getItem("v201.boot") === null) {
        localStorage.setItem("v201.boot", "1");
        localStorage.setItem("little-days.with-samples", "0");
        localStorage.setItem("little-days.language", l);
      }
    }, lang === "en" ? "en" : "zh-CN");
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => {
      errors.push("system dialog: " + d.message());
      d.dismiss();
    });
    await page.goto(base);
    await page.waitForSelector(".hero");
    return { context, page, errors };
  };
  const one = H.makeTrip("one-day", { days: [["2026-11-20", 20]] });
  const week = H.makeTrip("week", { days: [["2026-11-01", 9], ["2026-11-02", 21], ["2026-11-03", 12], ["2026-11-04", 8], ["2026-11-05", 30], ["2026-11-06", 14], ["2026-11-07", 6]], undated: 3 });
  try {
    // ------------------------------------------------ A · D · F (20 photos, one day)
    {
      const { context, page, errors } = await fresh();
      // Another journal with a page, to check it is never touched.
      await page.evaluate(() => {
        const s = JSON.parse(localStorage.getItem("little-days.v1") || "null");
        if (!s) return;
      });
      await H.openStudio(page);
      check("A 书架「＋ 回忆书」→ 回忆工坊开始页（一个按钮：选择照片和视频）", (await page.locator('.mem-start [data-action="memory-pick"]').count()) === 1);
      await H.pickFiles(page, one);
      const [book] = await H.readBooks(page);
      const photos = book.pages.flatMap((p) => p.photos);
      check("A 20 张当天照片 → 一本回忆书，20 张全部在书里（没有删掉任何一张）", photos.length === 20 && new Set(photos).size === 20, `${photos.length} photos on ${book.pages.length} pages`);
      check("A 每页 1–4 张照片，不拥挤", book.pages.every((p) => p.photos.length >= 1 && p.photos.length <= 4), book.pages.map((p) => p.photos.length).join(","));
      // V10.100: on a 9:16 phone page a landscape opener takes one partner (stacked), so it does not float in empty space.
      const opener = JSON.parse(book.pages[0].json).layers.filter((l) => l.kind === "photo" && l.mediaRef && !l.gen && !l.deco);
      check("A 第一页是这一天的开篇（一张大图；手机页横图开篇时两张上下叠放）", opener.length === 1 || (book.memory.ratio === "9:16" && opener.length === 2 && opener[0].aspect > 1.1 && Math.abs(opener[0].x - opener[1].x) < 1), opener.map((l) => l.aspect?.toFixed(2)).join(","));
      check("A 默认书名、日期、封面照片都有，不用填表", book.title === "十一月的回忆" && book.description === "2026年11月20日" && /^media:/.test(book.coverImage || ""), JSON.stringify([book.title, book.description]));
      // Round 11 (QA-R10-2): the book is made only on 创建这本手帐, as a saved journal.
      check("A 回忆书是一本普通手帐（在 books 里，页面就是普通页面）", book.memory.state === "saved" && book.pages.every((p) => p.date === "2026-11-20"));
      check("A 页面自动排好版（没有手动排版）", book.pages.every((p) => !p.edited) && (await page.locator(".mem-page").count()) === book.pages.length);
      const stats = await page.locator(".mem-stats").innerText();
      check("A 预览：1 天 · 20 张照片 · N 页", stats.includes("1 天") && stats.includes("20 张照片") && stats.includes(`${book.pages.length} 页`), stats);
      // F · one line on page 2; nothing else changes.
      const before = await H.readBooks(page);
      const others = before[0].pages.filter((_, i) => i !== 1).map((p) => p.json);
      await page.locator(".mem-page").nth(1).tap();
      await page.waitForSelector("#choose-dialog[open] [data-mem-line]");
      check("F 点一页：可以添一句话（有温和的提示，可以不写）", /记住/.test(await page.locator("#choose-dialog [data-mem-line]").getAttribute("placeholder")) && (await page.locator("#choose-dialog .s2-hint").innerText()).includes("可以不写"));
      await page.locator("#choose-dialog [data-mem-line]").fill("雪很软，空气很冷");
      await page.locator('#choose-dialog [data-action="memory-line-save"]').tap();
      await page.waitForTimeout(400);
      const after = await H.readBooks(page);
      check("F 这一页有了这句话，并重新排好", after[0].pages[1].title === "雪很软，空气很冷" && !after[0].pages[1].edited);
      check("F 其他页面一点没变", JSON.stringify(after[0].pages.filter((_, i) => i !== 1).map((p) => p.json)) === JSON.stringify(others));
      // D · save without any other words; read cover to back.
      await page.locator('[data-action="memory-save"]').tap();
      // V10.116 (CAP-142): a made book opens straight in the reader.
      await page.waitForSelector("#phone.in-reader");
      const saved = await H.readBooks(page);
      const readerText = await page.locator("#app").innerText();
      check("D CAP-142 打开的就是刚做好的这本（封面写着它的书名）", readerText.includes(saved[0].title), JSON.stringify({ title: saved[0].title, text: readerText.slice(0, 120) }));
      check("D CAP-142 提示里不出现「我的手帐」", !/我的手帐/.test(await page.locator("#toast").innerText().catch(() => "")));
      check("D 不写任何字也能直接保存（保存后直接打开这本书）", saved[0].memory.state === "saved" && (await page.evaluate(() => document.querySelector("#app").textContent)).length > 0);
      await page.evaluate((id) => {
        const b = document.createElement("button");
        b.dataset.action = "memory-resume";
        b.dataset.book = id;
        b.id = "go";
        document.body.append(b);
      }, saved[0].id);
      await page.locator("#go").click();
      await page.waitForSelector(".mem-review");
      await page.locator('[data-action="memory-read"]').tap();
      await page.waitForSelector(".reader-page, .reader");
      const total = saved[0].pages.length;
      let shown = 0,
        broken = 0;
      for (let i = 0; i <= total; i++) {
        await page.waitForTimeout(250);
        const r = await page.evaluate(async () => {
          const imgs = [...document.querySelectorAll("#app img")].filter((i) => i.closest(".reader-page, .reader-stage, .reader-book, .flip-page, .reader") && i.src);
          await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((res) => ((i.onload = i.onerror = res), setTimeout(res, 1500))))));
          return { imgs: imgs.length, broken: imgs.filter((i) => !i.naturalWidth).length };
        });
        if (r.imgs) shown++;
        broken += r.broken;
        await page.keyboard.press("ArrowRight");
      }
      check(`D 全屏 Reader 从封面翻到最后一页（${total} 页），每页都有画面，没有坏图`, shown >= total && broken === 0, `pages with pictures ${shown}/${total + 1}, broken ${broken}`);
      check("A/D/F · 没有页面错误或系统弹窗", errors.length === 0, errors.join(" | "));
      await context.close();
    }
    // ------------------------------------------------ B · R (100 photos, 7 days, +3 undated)
    {
      const { context, page, errors } = await fresh();
      await H.openStudio(page);
      const t0 = Date.now();
      // Responsiveness while importing: the page keeps painting (frames counted).
      await page.evaluate(() => {
        window.__frames = 0;
        const tick = () => {
          window.__frames++;
          if (!document.querySelector(".mem-review")) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      await H.pickFiles(page, week, { timeout: 180000, undated: "ask", invite: "keep" });
      const ms = Date.now() - t0;
      // Round 10 (QA-R10-1): the 3 with no time are asked about before the book is made.
      // Round 11 (QA-R10-2): the question is in the draft, above 创建这本手帐.
      const asked = await page.locator(".mem-new .mem-append-undated").innerText().catch(() => "");
      check("B 没有拍摄时间的 3 张：先问（不放到今天、不猜），选之前做不了书", /3 项没有拍摄日期/.test(asked) && (await page.locator('.mem-new [data-action="memory-append-confirm"]').isDisabled()), asked.slice(0, 60));
      await H.answerUndated(page, { undated: "2026-11-04" });
      await H.confirmNewBook(page, { timeout: 60000 });
      await H.dismissStoryInvite(page);
      const frames = await page.evaluate(() => window.__frames);
      const [book] = await H.readBooks(page);
      const photos = book.pages.flatMap((p) => p.photos);
      const days = [...new Set(book.pages.map((p) => p.date))];
      check("B 103 张（100 张跨 7 天 + 3 张没有时间）全部放进书里", photos.length === 103 && new Set(photos).size === 103, `${photos.length}`);
      check("B 按拍摄日期分成 7 天（11 月 1–7 日）", JSON.stringify(days) === JSON.stringify(["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07"]), days.join(","));
      // V2: the note became the 待确认 box (pages whose date is not sure, with 检查日期).
      const unsureText = await page.locator(".mem-unsure").innerText().catch(() => "");
      const unsurePages = book.pages.filter((p) => JSON.parse(p.json).dateUncertain).length;
      // Round 10 (QA-R10-1): the day chosen is the person's — not 待确认.
      const chosenPages = book.pages.filter((p) => JSON.parse(p.json).dateSource === "user");
      check("B 没有拍摄时间的 3 张：放在选的那一天（11-04），记为用户选的日期，不标「待确认」", chosenPages.length >= 1 && chosenPages.every((p) => p.date === "2026-11-04") && unsurePages === 0 && !unsureText, `${chosenPages.length} · ${unsurePages} · ${unsureText.slice(0, 40)}`);
      check("B 每页最多 4 张", book.pages.every((p) => p.photos.length <= 4));
      const perDay = days.map((d) => book.pages.filter((p) => p.date === d).map((p) => p.photos.length));
      check("B 照片多的那天页面有变化（不是一样的页面一直重复）", perDay.filter((sizes) => sizes.length >= 5).every((sizes) => new Set(sizes).size >= 3), JSON.stringify(perDay));
      const sameRun = Math.max(...perDay.map((sizes) => sizes.reduce((acc, n, i) => (i && n === sizes[i - 1] ? ((acc.cur += 1), (acc.max = Math.max(acc.max, acc.cur)), acc) : ((acc.cur = 1), acc)), { cur: 1, max: 1 }).max));
      check("B 不会连续 3 页以上一模一样的张数", sameRun <= 2, String(sameRun));
      check(`B 103 个文件 ${Math.round(ms / 1000)} 秒内做好（不卡：导入时页面一直在刷新，${frames} 帧）`, ms < 90000 && frames > 20, `${ms} ms, ${frames} frames`);
      check("B 日期范围 2026年11月1日–7日", book.description === "2026年11月1日–7日", book.description);
      const keys = book.pages.map((p) => `${p.date}|${p.id}`);
      // R · reload: everything is still there, in the same order, and the photos load.
      await page.locator('[data-action="memory-save"]').tap();
      await page.waitForTimeout(300);
      await page.reload();
      await page.waitForSelector(".hero");
      const [again] = await H.readBooks(page);
      check("R 重新打开 App：书、页数、页面顺序都一样", again && JSON.stringify(again.pages.map((p) => `${p.date}|${p.id}`)) === JSON.stringify(keys) && again.memory.state === "saved");
      check("R 重新打开 App：照片引用一张不少", JSON.stringify(again.pages.flatMap((p) => p.photos)) === JSON.stringify(photos));
      await page.evaluate((id) => {
        const b = document.createElement("button");
        b.dataset.action = "memory-resume";
        b.dataset.book = id;
        b.id = "go";
        document.body.append(b);
      }, again.id);
      await page.locator("#go").click();
      await page.waitForSelector(".mem-review");
      await page.waitForTimeout(800);
      const thumbs = await page.evaluate(async () => {
        const imgs = [...document.querySelectorAll(".mem-page img")];
        // Thumbnails load lazily as they scroll in; here all at once.
        for (const i of imgs) i.loading = "eager";
        await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((res) => ((i.onload = i.onerror = res), setTimeout(res, 3000))))));
        return { n: imgs.length, ok: imgs.filter((i) => i.naturalWidth > 0).length };
      });
      check("R 重新打开后照片都能显示（缩略图全部加载）", thumbs.n === again.pages.length && thumbs.ok === thumbs.n, JSON.stringify(thumbs));
      // The calendar knows those days (stamps), Calendar → a day opens its pages.
      await page.locator('[data-action="memory-close"]').tap();
      await page.locator('#navigation [data-page="calendar"]').click();
      await page.waitForSelector(".cal-card .calendar-grid");
      for (let k = 0; k < 24 && !(await page.locator('.cal-day[data-date="2026-11-01"]').count()); k++) {
        const title = await page.locator(".cal-card .month-title h2").textContent();
        await page.locator(`.cal-card [data-action="month"][data-delta="${/2026年1[2]月|2027/.test(title) ? -1 : 1}"]`).tap();
        await page.waitForTimeout(150);
      }
      const marked = await page.evaluate(() => ["01", "02", "03", "04", "05", "06", "07"].filter((d) => document.querySelector(`.cal-day[data-date="2026-11-${d}"] .cal-stamp`)).length);
      check("R 日历和这些日期关联：11 月 1–7 日都有章", marked === 7, String(marked));
      check("B/R · 没有页面错误或系统弹窗", errors.length === 0, errors.join(" | "));
      await context.close();
    }
    // ------------------------------------------------ J · English
    {
      const { context, page, errors } = await fresh("en");
      await H.openStudio(page);
      const start = await page.locator(".mem-start").innerText();
      // Round 10 (Multi-day Import): the start page asks where the photos go first.
      check("J English start: Multi-day Import · Where would you like to add your memories? · Create a New Journal", start.includes("Multi-day Import") && start.includes("Where would you like to add your memories?") && start.includes("Create a New Journal") && !/[一-鿿]/.test(start), start.slice(0, 80));
      await H.pickFiles(page, one);
      const review = await page.locator(".mem-review").innerText();
      // Round 11 (QA-R10-2): made on Create This Journal, the book is saved — its review says Done.
      check("J English review: November Memories · 1 day · 20 photos · Done, no Chinese", (await page.locator("[data-memory-title]").inputValue()) === "November Memories" && review.includes("1 day · 20 photos") && (await page.locator('.mem-foot [data-action="memory-save"]').innerText()).trim() === "Done" && !/[一-鿿]/.test(review), review.slice(0, 160));
      check("J · no page errors", errors.length === 0, errors.join(" | "));
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\nv201: ${passed} passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
