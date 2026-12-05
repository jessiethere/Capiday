// V10.113 · Persona feedback round (2026-12-04). Chromium, synthetic data only.
//  A · Words never cut off (CAP-065)
//   A1 写一句 with more words than a page: the preview says how many pages,
//      收进手帐 makes them in order, every word kept (4:5 journal)
//   A2 the same in a 9:16 journal: 9:16 pages, words never smaller than 12
//   A3 a text page of many words: 全文 when reading shows every word; in the
//      Studio 接到下一页 moves the rest onto pages right after it; 完成 keeps all
//   A4 Enter in a page's name goes on to its words (CAP-069)
//  B · Blank pages are not kept (CAP-068)
//  C · Page order (CAP-067): a new page goes after its own day; 按拍摄时间整理
//      keeps each page on its own date and pages with no time where they were
//  D · 整本书风格 (CAP-070): a choice keeps the sheet where it was scrolled;
//      the date tag example is a date of the book
//  E · Reader (CAP-072): controls hidden, a tap on a photo shows them first
//  F · a memory book's cover carries the trip's month (CAP-073); no errors
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
const { seedMixedBook } = require("./v217-seed.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + detail : ""}`);
  }
};
const wait = (page, ms = 300) => page.waitForTimeout(ms);
const read = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1") || "null"));
const fire = (page, action, data = {}) =>
  page.evaluate(
    ([a, d]) => {
      const x = document.createElement("button");
      x.dataset.action = a;
      Object.assign(x.dataset, d);
      document.body.append(x);
      x.click();
      x.remove();
    },
    [action, data],
  );
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const PARA = "地铁二号线，早上八点四十。车厢里一半的人在刷短视频，另一半闭着眼睛假装自己还在床上。我对面站着一个穿灰色 hoodie 的男生，耳机里漏出来的是 Lo-fi，节奏刚好和列车晃动的频率对上。";
const LONG = Array(6).fill(PARA).join("\n");
const squash = (s) => String(s || "").replace(/\s+/g, "");

async function boot(browser, { lang = "zh-CN", width = 390, height = 844, seed = null } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript((l) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    localStorage.setItem("little-days.language", l);
    localStorage.setItem("test.keepJot", "1");
    localStorage.setItem("little-days.with-samples", "0"); // no sample journal (it has a page of today)
  }, lang);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => {
    errors.push("system dialog: " + d.message());
    d.dismiss();
  });
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await SS.touchStore(page);
  if (seed) {
    await page.evaluate(seed);
    await page.reload();
    await page.waitForSelector(".hero");
  }
  return { context, page, errors };
}
const jotPages = (s, book) => s.entries.flatMap((e) => (e.moments || []).filter((m) => (m.bookId || e.bookId) === book && m.layoutTemplate === "scrapbook").map((m) => ({ ...m, _date: e.date })));

// 这页放进哪本手帐？ — answered as a person would, when it is asked.
async function pickBook(page, bookId) {
  await wait(page, 500);
  const choice = page.locator(`#choose-dialog[open] .bp-book[data-book="${bookId}"]`);
  if (!(await choice.count())) return;
  await choice.first().click();
  await wait(page, 500);
}
async function writeLong(page, label) {
  await fire(page, "today-write");
  await page.waitForSelector("#jot-text");
  await page.fill("#jot-text", LONG);
  await wait(page, 300);
  await page.click('[data-action="jot-preview"]');
  await page.waitForSelector("#jot-preview-dialog[open] .jpv-stage");
  await wait(page, 500);
  const preview = await page.evaluate(() => ({ note: document.querySelector(".jot-preview-pages")?.innerText || "", papers: document.querySelectorAll(".jpv-stage .jot-paper").length }));
  check(`${label}: the preview says the words continue (${preview.papers} pages shown)`, preview.papers >= 2 && /页|pages/.test(preview.note), JSON.stringify(preview));
  await page.click('#jot-preview-dialog [data-action="jot-preview-save"]');
  return preview.papers;
}

async function partA(browser) {
  // A1 · 4:5 (the one journal)
  {
    const { context, page, errors } = await boot(browser);
    const shown = await writeLong(page, "A1 写一句 4:5");
    await pickBook(page, "daily");
    await page.waitForSelector(".reader", { timeout: 5000 });
    await wait(page, 600);
    const pages = jotPages(await read(page), "daily");
    check("A1: 收进手帐 makes as many pages as the preview showed", pages.length === shown, `${pages.length} vs ${shown}`);
    check("A1: every word kept, in order", squash(pages.map((m) => m.title).join("")) === squash(LONG));
    check("A1: all on the same day, 4:5", pages.every((m) => m._date === today() && !m.pageRatio));
    const toast = await page.evaluate(() => [...document.querySelectorAll(".toast, [role=status]")].map((x) => x.innerText).join(" "));
    check("A1: the toast says how many pages", /接着写成了 \d+ 页/.test(toast), toast);
    check("A1: no page errors", !errors.length, errors.join(" | "));
    await context.close();
  }
  // A2 · a 9:16 journal
  {
    const { context, page, errors } = await boot(browser, {
      seed: () => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        const daily = s.books.find((b) => b.id === "daily") || s.books[0];
        s.books.push({ ...JSON.parse(JSON.stringify(daily)), id: "commute", title: "通勤观察", pageRatio: "9:16", createdAt: new Date().toISOString() });
        localStorage.setItem("little-days.v1", JSON.stringify(s));
        localStorage.setItem("little-days.quick-book", "commute");
      },
    });
    await fire(page, "today-write");
    await page.waitForSelector("#jot-text");
    // choose 通勤观察 the way a person does
    await page.click('[data-action="jot-book"]');
    await page.waitForSelector("#choose-dialog[open]");
    await page.locator('#choose-dialog[open] .bp-book[data-book="commute"]').click();
    await wait(page, 300);
    await page.fill("#jot-text", LONG);
    await page.click('[data-action="jot-save"]');
    await pickBook(page, "commute");
    await page.waitForSelector(".reader", { timeout: 5000 });
    await wait(page, 500);
    const pages = jotPages(await read(page), "commute");
    check("A2: 9:16 journal · several 9:16 pages", pages.length >= 2 && pages.every((m) => m.pageRatio === "9:16"), JSON.stringify(pages.map((m) => m.pageRatio)));
    const sizes = pages.map((m) => (m.layers || []).find((l) => l.bind === "title")?.fontSize || 0);
    check("A2: the words are never smaller than 12 (they continue instead)", sizes.every((x) => x >= 12), sizes.join(","));
    check("A2: every word kept, in order", squash(pages.map((m) => m.title).join("")) === squash(LONG));
    check("A2: no page errors", !errors.length, errors.join(" | "));
    await context.close();
  }
  // A3 / A4 · a text page of many words
  {
    const body = Array(5).fill("闹钟响了三次才起来。窗外的天是那种很淡的灰蓝色，楼下早餐铺的蒸汽一阵一阵往上冒。我在阳台站了五分钟，想今天要交的三份稿子，有点慌，但先允许自己慢慢喝完这杯咖啡。").join("\n");
    const { context, page, errors } = await boot(browser, {
      seed: new Function(
        `const s = JSON.parse(localStorage.getItem("little-days.v1"));
        const d = new Date(); const date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        const now = new Date().toISOString();
        s.entries.push({ id: "e-long", date, title: "", body: "", mood: "", bookId: "daily", photo: "", template: "cute", font: "serif", layers: [], media: [], fieldValues: {}, isDemo: false, visibility: "private", status: "completed", updatedAt: now,
          moments: [{ id: "m-long", title: "早晨的第一杯咖啡", time: "08:10", body: ${JSON.stringify(body)}, mood: "", tags: [], layers: [], media: [], collapsed: false, layoutTemplate: "text", template: "minimal", font: "serif", bookId: "daily", visibility: "private", updatedAt: now }] });
        localStorage.setItem("little-days.v1", JSON.stringify(s));`,
      ),
    });
    await fire(page, "open-day", { date: today() });
    await page.waitForSelector(".words-more", { timeout: 4000 }).catch(() => {});
    check("A3: reading · a page whose words run past it shows 全文", (await page.locator(".words-more").count()) === 1);
    await page.locator(".words-more").first().click();
    await page.waitForSelector("#choose-dialog[open] .words-full-text");
    const full = await page.locator(".words-full-text").innerText();
    check("A3: 全文 shows every word", squash(full).includes(squash(body)), `${squash(full).length} / ${squash(body).length}`);
    await page.click('#choose-dialog [data-action="choose-close"]');
    await wait(page);
    await page.locator('[data-action="read-edit"]').first().click();
    await page.waitForSelector("#journal-canvas");
    await page.waitForSelector(".words-over", { timeout: 4000 }).catch(() => {});
    check("A3: Studio · 字放不下了 · 接到下一页 is offered", (await page.locator(".words-over").count()) === 1);
    // A4 · Enter in the name goes on to the words
    await page.click('#journal-canvas [data-inline="title"]');
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    const focus = await page.evaluate(() => document.activeElement?.dataset?.inline || "");
    const title = await page.evaluate(() => document.querySelector('#journal-canvas [data-inline="title"]').innerText);
    check("A4: Enter in a page's name moves to its words (no new line in the name)", focus === "body" && !/\n/.test(title.trim()), `${focus} / ${JSON.stringify(title)}`);
    await page.locator(".words-over").click();
    await wait(page, 1200);
    await page.click('[data-action="save-entry"]');
    await wait(page, 900);
    const day = (await read(page)).entries.find((e) => e.id === "e-long");
    const ms = day.moments;
    check("A3: 接到下一页 · new pages right after it, in the same journal", ms.length >= 2 && ms[0].id === "m-long" && ms.slice(1).every((m) => m.layoutTemplate === "text" && m.bookId === "daily"), JSON.stringify(ms.map((m) => [m.id, m.layoutTemplate, (m.body || "").length])));
    check("A3: every word kept, in order, after 完成", squash(ms.map((m) => m.body).join("")) === squash(body) && ms[0].title === "早晨的第一杯咖啡");
    check("A3: no page errors", !errors.length, errors.join(" | "));
    await context.close();
  }
}

async function partB(browser) {
  const { context, page, errors } = await boot(browser);
  await fire(page, "today-write");
  await page.waitForSelector("#jot-text");
  await page.fill("#jot-text", "今天下雨，在窗边看了一会儿书。");
  await page.click('[data-action="jot-save"]');
  await pickBook(page, "daily");
  await page.waitForSelector(".reader");
  await wait(page, 400);
  const before = (await read(page)).entries.find((e) => e.date === today()).moments.length;
  await fire(page, "open-day", { date: today() });
  await wait(page, 400);
  await page.locator('[data-action="read-edit"]').first().click();
  await page.waitForSelector("#journal-canvas");
  await fire(page, "add-moment");
  await wait(page, 400);
  await fire(page, "add-moment");
  await wait(page, 400);
  const inEditor = await page.evaluate(() => document.querySelectorAll(".page-strip [data-moment], .pstrip [data-moment], [data-action='select-moment']").length);
  await page.click('[data-action="save-entry"]');
  await wait(page, 900);
  const after = (await read(page)).entries.find((e) => e.date === today()).moments;
  check("B: two pages added and left blank are not kept by 完成", after.length === before, `${before} → ${after.length} (strip ${inEditor})`);
  check("B: the page with words is still there", after.some((m) => /下雨/.test(m.title || "")));
  check("B: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

async function partC(browser) {
  const { context, page, errors } = await boot(browser, { seed: seedMixedBook });
  // custom order: the last page first
  const s0 = await read(page);
  const keysOf = (s) => {
    const out = [];
    for (const e of s.entries) for (const m of e.moments || []) if (m.bookId === "mix") out.push({ key: `${e.date}|${m.id}`, date: e.date, m });
    return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  };
  const all = keysOf(s0);
  const custom = [all.at(-1).key, ...all.slice(0, -1).map((x) => x.key)];
  const day2 = all.find((x) => x.date !== all[0].date)?.date || all[0].date;
  await page.evaluate(
    ([order, date]) => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const b = s.books.find((x) => x.id === "mix");
      b.pageOrder = "custom";
      b.customOrder = order;
      // a page added later (not in the order) on the book's second day
      const e = s.entries.find((x) => x.date === date);
      e.moments.push({ id: "m-new", title: "后来加的一页", time: "", body: "", mood: "", tags: [], layers: [], media: [], collapsed: false, layoutTemplate: "text", template: "minimal", font: "serif", bookId: "mix", visibility: "private", updatedAt: new Date().toISOString() });
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    },
    [custom, day2],
  );
  await page.reload();
  await page.waitForSelector(".hero");
  await fire(page, "pm-open", { book: "mix" });
  await page.waitForSelector("#page-manager[open] .pm-card");
  const keys = await page.evaluate(() => [...document.querySelectorAll("#page-manager [data-pm-grid] .pm-card")].map((c) => c.dataset.key));
  const at = keys.indexOf(`${day2}|m-new`);
  const lastOfDay = Math.max(...keys.map((k, i) => (k.startsWith(day2 + "|") && k !== `${day2}|m-new` ? i : -1)));
  check("C: a page not in the custom order goes after the last page of its day (not the end)", at === lastOfDay + 1 && at < keys.length - 1, `${at} / ${lastOfDay} / ${keys.length}`);
  // 按拍摄时间整理
  await page.click('[data-action="pm-bycapture"]');
  await page.waitForSelector("#confirm-dialog[open]");
  const ask = await page.locator("#confirm-dialog[open]").innerText();
  check("C: the question says pages with no time stay where they are", /留在原来的位置/.test(ask), ask.slice(0, 80));
  await page.click("#confirm-dialog[open] #confirm-ok");
  await wait(page, 400);
  const arranged = await page.evaluate(() => [...document.querySelectorAll("#page-manager [data-pm-grid] .pm-card")].map((c) => c.dataset.key));
  const dates = arranged.map((k) => k.split("|")[0]);
  check("C: 按拍摄时间整理 · every page stays in its own date order", dates.join() === [...dates].sort().join(), dates.join(","));
  const words = arranged.indexOf(`${day2}|m-new`);
  check("C: a page with no time keeps its place in its day", words >= 0 && arranged[words - 1]?.startsWith(day2), `${words}`);
  check("C: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

async function partDEF(browser) {
  const { context, page, errors } = await boot(browser, { seed: seedMixedBook });
  // D · Book Style sheet
  await fire(page, "book-style-open", { book: "mix" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  await wait(page, 500);
  await page.evaluate(() => (document.querySelector("#choose-dialog .bs-sheet").scrollTop = 420));
  await wait(page);
  const before = await page.evaluate(() => document.querySelector("#choose-dialog .bs-sheet").scrollTop);
  await page.locator('[data-action="bs-set"][data-key="frame"][data-value="polaroid"]').click();
  await wait(page, 500);
  const after = await page.evaluate(() => document.querySelector("#choose-dialog .bs-sheet").scrollTop);
  check("D: a choice keeps the sheet where it was scrolled", before > 100 && Math.abs(after - before) < 4, `${before} → ${after}`);
  check("D: the choice is the one tapped", (await page.locator('[data-action="bs-set"][data-key="frame"][aria-pressed="true"]').getAttribute("data-value")) === "polaroid");
  const sticky = await page.evaluate(() => {
    const p = document.querySelector(".bs-sheet .bs-preview").getBoundingClientRect();
    const sheet = document.querySelector(".bs-sheet").getBoundingClientRect();
    return p.top >= sheet.top - 1 && p.top < sheet.top + 120;
  });
  check("D: the preview stays in view while the choices are scrolled", sticky);
  const s = await read(page);
  const mixDates = s.entries.filter((e) => (e.moments || []).some((m) => m.bookId === "mix")).map((e) => e.date);
  const dateRow = await page.locator(".bs-date small").innerText();
  const md = (k) => `${Number(k.slice(5, 7))}月${Number(k.slice(8, 10))}日`;
  check("D: the date tag example is a date of the book (not today)", mixDates.some((d) => dateRow.includes(md(d))), dateRow);
  await page.click('#choose-dialog [data-action="choose-close"]');
  await wait(page);
  // E · Reader: controls hidden, a tap on a photo shows them
  await page.evaluate(() => localStorage.setItem("little-days.reader-controls", "auto"));
  await fire(page, "reader-open", { book: "mix", at: "cover" });
  await page.waitForSelector(".reader");
  await page.keyboard.press("ArrowRight");
  await wait(page, 700);
  const off = await page.evaluate(() => document.querySelector(".reader")?.classList.contains("chrome-off"));
  const photo = page.locator(".reader-page .photo-layer").first();
  if (off && (await photo.count())) {
    const box = await photo.boundingBox();
    const vw = 390;
    const x = Math.min(Math.max(box.x + box.width / 2, vw * 0.3), vw * 0.7);
    await page.touchscreen.tap(x, box.y + Math.min(box.height / 2, 60));
    await wait(page, 600);
    const state = await page.evaluate(() => ({ off: document.querySelector(".reader")?.classList.contains("chrome-off"), light: Boolean(document.querySelector("#lightbox")?.open) }));
    check("E: controls hidden · a tap on a photo shows the controls (no full-screen photo yet)", !state.off && !state.light, JSON.stringify(state));
  } else check("E: the reader opened with its controls hidden on a page with photos", false, `off=${off}`);
  await page.evaluate(() => localStorage.setItem("little-days.reader-controls", "always"));
  // F · a memory book's cover carries the trip's month
  const cover = await page.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const b = s.books.find((x) => x.id === "mix");
    b.memory = { ...(b.memory || {}), from: "2026-11-20", to: "2026-11-22" };
    b.coverTemplate = "magazine-mono";
    localStorage.setItem("little-days.v1", JSON.stringify(s));
    // V10.115: the cover shows when the memories happened — the book's earliest page
    // (the range it was made from only when it has no pages).
    const first = s.entries.filter((e) => (e.moments || []).some((m) => m.bookId === "mix")).map((e) => e.date).sort()[0] || "2026-11-20";
    const d = new Date(`${first}T12:00:00`);
    return { issue: d.toLocaleDateString("en", { month: "short", year: "numeric" }).toUpperCase(), no: String(d.getMonth() + 1).padStart(2, "0") };
  });
  await page.reload();
  await page.waitForSelector(".hero");
  await fire(page, "nav", { page: "books" });
  await wait(page, 600);
  await fire(page, "reader-open", { book: "mix", at: "cover" });
  await page.waitForSelector(".reader .reader-cover-art");
  await wait(page, 500);
  const text = await page.evaluate(() => [...document.querySelectorAll(".reader-cover-art .book-cover")].map((c) => c.className + " :: " + c.innerText.replace(/\s+/g, " ")).join(" | "));
  check(`F: a memory book's magazine cover shows the month of its earliest page (${cover.issue})`, text.includes(cover.issue) && text.includes(`NO.${cover.no}`), text.slice(0, 120));
  check("F: no page errors or system dialogs", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    await partA(browser);
    await partB(browser);
    await partC(browser);
    await partDEF(browser);
  } catch (error) {
    failures.push("crash: " + error.message);
    console.log("✗ crash", error);
  } finally {
    await browser.close();
  }
  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})();
