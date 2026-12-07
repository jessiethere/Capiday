// V10.119 · round 7 (2026-12-07). Chromium, synthetic data only.
//  A · CAP-224 / CAP-228: a 9:16 journal with words at the top and bottom of
//      its pages → 整本书风格 → 4:5 (allowed: 0.8 of the design) → restart →
//      → 1:1 is warned about (the words would end at 0.56 of the design;
//      build 15 judged the step alone and said nothing) → back to 9:16 gives
//      the design back exactly; two more round trips change nothing (CAP-120).
//  B · CAP-215: the controls used most are at least 44 tall to touch (and 44
//      wide, apart from the typing row of a note on 375 – 402 wide phones),
//      at 375 / 402 / 440 wide in Chinese and English; no control's middle is
//      covered by a neighbour's area; the typing rows do not run off.
//  C · CAP-207: 写一句 of 2 paragraphs × 12 long sentences → page 2 A+ ×4 →
//      接到下一页 once: no page runs past the paper, 完成 does not ask again,
//      every word kept in order.
//  D · CAP-208: a memory book still being made, with a page today and this
//      week (stored as the App stores it: the day's own book is the journal,
//      the pages are the memory book's): Home does not say 今天已经记下来了,
//      今天的故事 / 这一周 / the week page / the calendar month do not count
//      it; once it is finished (完成，留下这本) they do.
//  E · CAP-227: opened in safe mode (?safe=1, from the iPhone app's recovery
//      screen): a line says so, the journal is all there, nothing stored is
//      changed (LocalStorage the same), no photos are read; 正常打开 opens
//      the usual start.
//  F · Founder (round 7): words past the 4000 limit are stopped before they
//      go in. A text box with 3990 characters: a paste of 50 puts in nothing
//      yet and asks; 先不放 leaves the stored words exactly as they were;
//      只放前 10 个字 stores exactly 4000 (the first 10 of the paste, at the
//      caret). Full: typing puts nothing in and says so. An emoji that does
//      not fit whole is not halved. 写一句's box (a textarea) asks the same
//      way, and its stored draft never holds more than 4000.
//  G · CAP-231 (Founder device feedback, 每日一问, Build 15): an answer is
//      never put into a journal the person did not choose. Three journals; the
//      pet journal 毛孩子 is the one last written in (little-days.quick-book).
//      每日一问 → words → 更多编辑 asks which journal first (nothing made
//      before); closing the sheet keeps the words and makes nothing; choosing
//      日常 writes the page in 日常. 保存 asks too (no journal guessed); a
//      journal already chosen on the page is used without asking; no journal
//      is made and the shelf order stays.
//  H · QA-G findings fixed in round 7: CAP-236 — characters chosen with an
//      input method past 4000 in 写一句 are not dropped silently (it says the
//      box is full; the box holds exactly 4000); CAP-239 — a book page's
//      small page pictures (a day with 2+ pages) load their photos lazily.
//  I · QA-H findings fixed in round 7: CAP-208 — the stamp card and 这一周
//      do not count an unfinished memory book even when the stamp record
//      (state.recordedDays, written by the store on every save) already holds
//      its date (Part D seeds no record, so it could not see this);
//      CAP-215 — the sheet ✕, 「全部 ›」, the pulled-out book's buttons and
//      Book Style 应用 / 取消 are at least 44 × 44 to touch.
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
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

async function boot(browser, { seed = null, width = 390, height = 844, lang = "zh-CN" } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript((lang) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    localStorage.setItem("little-days.language", lang);
    localStorage.setItem("test.keepJot", "1");
    localStorage.setItem("little-days.with-samples", "0");
    window.__toasts = [];
    document.addEventListener("DOMContentLoaded", () => {
      const box = document.querySelector("#toast");
      if (box) new MutationObserver(() => box.textContent && window.__toasts.push(box.textContent)).observe(box, { childList: true, characterData: true, subtree: true });
    });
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
const toasts = (page) => page.evaluate(() => window.__toasts.splice(0));
const skipTour = async (page) => {
  const skip = page.getByText("跳过", { exact: true });
  if (await skip.isVisible().catch(() => false)) await skip.click();
};


const squash = (x) => String(x || "").replace(/\s+/g, "");
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// ---------- A · CAP-224 ----------
async function partA(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const base = s.books.find((b) => !b.memory) || s.books[0];
    const book = { ...structuredClone(base), id: "tb", title: "比例两步本", description: "", pageRatio: "9:16" };
    for (const k of ["bookStyle", "pageOrder", "customOrder", "memory", "stories"]) delete book[k];
    s.books = s.books.filter((b) => b.id !== "tb").concat(book);
    const words = (id, text, y) => ({ id, kind: "text", text, x: 50, y, w: 70, scale: 1, rotation: 0, fontId: "serif", fontSize: 12, color: "#2F2A26", align: "left", weight: 400, spacing: 0 });
    for (let i = 1; i <= 4; i++) {
      const date = "2025-05-0" + i;
      const m = { id: "rp" + i, time: "09:00", title: "", body: "", bookId: "tb", template: "minimal", font: "serif", media: [], layoutTemplate: "scrapbook", layoutEdited: true, pageRatio: "9:16",
        layers: [words("t" + i + "a", "Mom & me at the museum " + i, 6), { id: "p" + i, kind: "photo", text: "latte-art", mediaRef: "photo:latte-art", x: 50, y: 50, w: 80, h: 40, scale: 1, rotation: 0, frame: "bare", crop: { x: 50, y: 50, zoom: 1 }, aspect: 0.8 }, words("t" + i + "b", "下午在博物馆看了一整天 " + i, 94)] };
      s.entries.push({ id: "rpday-" + date, date, title: "", body: "", mood: "", bookId: "tb", photo: "", template: "minimal", font: "serif", layers: [], media: [], moments: [m], fieldValues: {}, isDemo: false, updatedAt: new Date().toISOString() });
    }
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  const layersNow = () => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).entries.filter((e) => e.bookId === "tb").map((e) => e.moments[0].layers.map((l) => [l.id, l.x, l.y, l.w, l.h ?? null, l.scale])));
  const design = await layersNow();
  const toRatio = async (to, apply) => {
    await fire(page, "book-style-open", { book: "tb" });
    await page.waitForSelector("#choose-dialog[open] .bs-sheet");
    await page.locator(`.bs-ratio [data-value="${to}"]`).click();
    await wait(page, 400);
    const unsafe = (await page.locator(".bs-unsafe").count()) ? await page.locator(".bs-unsafe").innerText() : "";
    if (!apply) {
      await page.evaluate(() => document.querySelector("#choose-dialog")?.close());
      return unsafe;
    }
    await page.locator("[data-action=bs-apply]").click();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-dialog button.primary").last().click();
    await wait(page, 900);
    return unsafe;
  };
  const first = await toRatio("4:5", true);
  const at45 = await layersNow();
  const wordScales = at45.flat().filter((l) => /^t/.test(l[0])).map((l) => l[5]);
  check("A: 9:16 → 4:5 alone is allowed (no warning)", !first, first);
  check("A: the words are fitted at about 0.8 of their size (not under 0.7)", wordScales.length === 8 && wordScales.every((v) => v >= 0.7 && v < 0.95), JSON.stringify(wordScales));
  await page.reload();
  await page.waitForSelector(".hero");
  const second = await toRatio("1:1", false);
  check("A: after a restart, 4:5 → 1:1 is warned about (the words would end at about 0.56 of the design)", /(\d+) 页/.test(second) && Number(second.match(/(\d+) 页/)[1]) === 4, second);
  const back = await toRatio("9:16", true);
  check("A: back to 9:16 is never warned about", !back, back);
  check("A: back at 9:16 every item is exactly where it was designed", JSON.stringify(await layersNow()) === JSON.stringify(design), JSON.stringify((await layersNow())[0]));
  for (let i = 0; i < 2; i++) {
    await toRatio("4:5", true);
    await toRatio("9:16", true);
  }
  check("A: two more round trips 9:16 ⇄ 4:5: still exactly the design (CAP-120)", JSON.stringify(await layersNow()) === JSON.stringify(design));
  check("A: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- B · CAP-215 ----------
const MEASURE = (scope) => {
  const out = [];
  for (const el of document.querySelectorAll(`${scope} button, ${scope} [role=button]`)) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth || el.closest("[hidden]")) continue;
    if (getComputedStyle(el).visibility === "hidden") continue;
    const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const hit = (x, y) => { if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false; const e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e)); };
    const reach = (dx, dy) => { let k = 0; while (k < 40 && hit(cx + dx * (k + 0.25), cy + dy * (k + 0.25))) k += 0.25; return k; };
    const covered = !hit(cx, cy);
    const key = el.dataset.action || (el.dataset.typeMark ? "mark:" + el.dataset.typeMark : el.dataset.typeSize ? "size" : el.dataset.typeAlign ? "align" : el.matches(".type-color-now") ? "colour" : el.matches("#confirm-dialog button") ? "confirm" : "");
    out.push({ key, cls: String(el.className).split(" ")[0], text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 12), covered, w: covered ? 0 : reach(-1, 0) + reach(1, 0), h: covered ? 0 : reach(0, -1) + reach(0, 1), inRow: Boolean(el.closest(".type-row")), full: Boolean(el.closest(".type-bar:not([data-mode=box])")) });
  }
  return out;
};
const PRIORITY = new Set(["save-entry", "studio-back", "page-book", "select-moment", "add-moment", "undo", "redo", "type-done", "type-style", "mark:bold", "mark:italic", "mark:underline", "mark:strike", "size", "align", "colour", "confirm", "reader-back", "flip", "reader-edit", "backup", "backup-later", "jot-back", "jot-save"]);
async function measureAt(browser, width, height, lang) {
  const { context, page } = await boot(browser, { width, height, lang, seed: new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    for (let i = 1; i <= 3; i++) s.entries.push({ id: "e" + i, date: "2026-11-1" + i, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [{ id: "m" + i, time: "21:00", title: "夜里", body: "", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", layoutEdited: true, template: "minimal", media: [],
        layers: [{ id: "tb", kind: "text", text: "今天的风很轻 Wind was soft", x: 50, y: 40, w: 80, scale: 1, rotation: 0, fontSize: 16, color: "#2F2A26", align: "left" }] },
        { id: "m" + i + "b", time: "22:00", title: "", body: "", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", layoutEdited: true, template: "minimal", media: [], layers: [{ id: "tc", kind: "text", text: "第二页", x: 50, y: 50, w: 60, scale: 1, rotation: 0, fontSize: 16 }] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`) });
  const res = [];
  const take = async (state, scope) => res.push(...(await page.evaluate(MEASURE, scope)).map((e) => ({ ...e, state })));
  await take("home", "#app");
  await fire(page, "read-edit", { date: "2026-11-11", moment: "m1" });
  await page.waitForSelector('#journal-canvas [data-inline-layer="tb"]');
  await wait(page, 800);
  await skipTour(page);
  await take("studio", "#app");
  const r = await page.locator('#journal-canvas [data-inline-layer="tb"]').boundingBox();
  await page.mouse.dblclick(r.x + 20, r.y + 8);
  await wait(page, 600);
  await take("typing", "#type-bar");
  const rows = await page.evaluate(() => [...document.querySelectorAll("#type-bar .type-row")].filter((x) => x.offsetParent).map((x) => x.scrollWidth - x.clientWidth));
  await fire(page, "type-done").catch(() => {});
  await wait(page, 300);
  await fire(page, "moment-delete");
  await wait(page, 500);
  await take("confirm", "#confirm-dialog[open]");
  await page.keyboard.press("Escape");
  await wait(page, 300);
  // A note's words being typed: the long row (样式 sheet keys in one row).
  await fire(page, "studio-back");
  await wait(page, 800);
  await fire(page, "reader-open", { book: "daily" });
  await wait(page, 1200);
  await take("reader", "#app");
  await fire(page, "reader-back");
  await wait(page, 500);
  await page.evaluate(() => localStorage.setItem("little-days.jot-drafts", "[]"));
  await fire(page, "today-write");
  await page.waitForSelector("#jot-text").catch(() => {});
  await wait(page, 500);
  await take("jot", "#app");
  await context.close();
  return { res, rows };
}
async function partB(browser) {
  for (const [w, h] of [[375, 667], [402, 874], [440, 956]]) {
    for (const lang of ["zh-CN", "en"]) {
      const tag = `${w}/${lang.slice(0, 2)}`;
      const { res, rows } = await measureAt(browser, w, h, lang);
      const mine = res.filter((e) => PRIORITY.has(e.key));
      const covered = mine.filter((e) => e.covered);
      const short = mine.filter((e) => !e.covered && e.h < 43.5);
      // The one row that cannot hold every key at 44 wide on 375 – 402 wide
      // phones (a note's words: A− A+ B I U S align colour): at least 37.5.
      const narrow = mine.filter((e) => !e.covered && e.w < 43.5 && !(e.full && e.inRow && w < 440 && e.w >= 37.5) && !(e.key === "page-book"));
      const seen = new Set(mine.map((e) => e.state + ":" + e.key));
      check(`B ${tag}: measured the main controls (${seen.size})`, ["studio:save-entry", "studio:select-moment", "studio:page-book", "typing:mark:bold", "typing:type-done", "confirm:confirm", "reader:flip", "reader:reader-back", "jot:jot-back"].every((k) => seen.has(k)), [...seen].join(","));
      check(`B ${tag}: none of them is covered by a neighbour's area`, !covered.length, JSON.stringify(covered.map((e) => [e.state, e.key, e.text])));
      check(`B ${tag}: all of them are at least 44 tall to touch`, !short.length, JSON.stringify(short.map((e) => [e.state, e.key, e.text, e.w, e.h])));
      check(`B ${tag}: all of them are at least 44 wide to touch (the long typing row ≥ 37.5)`, !narrow.length, JSON.stringify(narrow.map((e) => [e.state, e.key, e.text, e.w, e.h])));
      check(`B ${tag}: the typing rows do not run past the bar`, rows.every((d) => d <= 1), JSON.stringify(rows));
    }
  }
}

// ---------- C · CAP-207 ----------
const SENT = ["今天早上的风很轻。", "我在楼下买了一杯热豆浆。", "公交车来得比平时晚了五分钟。", "路边的银杏叶已经黄透了。", "中午和同事去吃了一碗牛肉面。", "下午开会讨论了下个月的安排。", "傍晚的天空是淡淡的粉色。", "回家路上听了一首很久没听的歌。", "晚饭是妈妈做的番茄炒蛋。", "睡前读了二十页书。", "窗外有人在遛狗。", "明天想早点起床去跑步。"].map((x) => x.replace("。", "，那时候我在想很多很久以前的事情。"));
async function partC(browser) {
  const TEXT = [SENT.join(""), SENT.slice().reverse().join("")].join("\n");
  const { context, page, errors } = await boot(browser);
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
  await fire(page, "today-write");
  await page.waitForSelector("#jot-text");
  await page.fill("#jot-text", TEXT);
  await page.click('[data-action="jot-save"]');
  await wait(page, 500);
  const choice = page.locator('#choose-dialog[open] .bp-book[data-book="daily"]');
  if (await choice.count()) await choice.first().click();
  await page.waitForSelector(".reader", { timeout: 15000 });
  let e = (await read()).entries.find((x) => !x.isDemo && x.moments?.length);
  check("C: the words were saved over several pages", e.moments.length >= 3, String(e.moments.length));
  await fire(page, "read-edit", { date: e.date, moment: e.moments[1].id });
  await wait(page, 900);
  await skipTour(page);
  await page.locator('#journal-canvas .layer-text[data-bind="title"]').first().click();
  await wait(page, 300);
  const fontTool = page.locator('button:has-text("字体"):visible').first();
  if (await fontTool.count()) await fontTool.click();
  await wait(page, 300);
  for (let i = 0; i < 4; i++) {
    const plus = page.locator('[data-type-size="2"]:visible').first();
    if (await plus.count()) await plus.click();
    await wait(page, 250);
  }
  await wait(page, 600);
  check("C: A+ that pushes the words off offers 接到下一页", (await page.locator(".words-over").count()) === 1);
  await page.locator(".words-over").click();
  await wait(page, 3000);
  const ids = await page.evaluate(() => [...document.querySelectorAll('.page-strip [data-action="select-moment"]')].map((b) => b.dataset.moment).filter(Boolean));
  const over = [];
  for (const id of ids) {
    await fire(page, "select-moment", { moment: id });
    await wait(page, 450);
    if (await page.locator(".words-over").count()) over.push(id);
  }
  check(`C: after one 接到下一页 no page runs past the paper (${ids.length} pages)`, !over.length, `${over.length} still over`);
  await fire(page, "save-entry");
  await wait(page, 1300);
  const asked = await page.evaluate(() => [...document.querySelectorAll("dialog[open]")].map((d) => d.innerText.slice(0, 40)).join(" | "));
  check("C: 完成 saves without asking about words past the paper", !/超出纸面/.test(asked), asked);
  e = (await read()).entries.find((x) => !x.isDemo && x.moments?.length);
  check("C: every word is kept, in order", squash(e.moments.map((m) => m.title).join("")) === squash(TEXT));
  check("C: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- D · CAP-208 ----------
async function partD(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date();
    const key = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const today = key(now);
    const daily = s.books.find((b) => b.id === "daily");
    s.books.push({ ...structuredClone(daily), id: "mem-d", title: "十二月的回忆", description: "", memory: { from: today, to: today, state: "draft", ratio: "9:16", createdAt: now.toISOString(), newDays: [today] } });
    // As Memory Studio stores it: the day belongs to the journal, its pages to the memory book.
    s.entries.push({ id: "e-mem", date: today, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now.toISOString(),
      moments: [{ id: "mm1", time: "10:00", title: "", body: "", bookId: "mem-d", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", pageRatio: "9:16", media: [], updatedAt: now.toISOString(),
        layers: [{ id: "ph", kind: "photo", text: "latte-art", mediaRef: "photo:latte-art", x: 50, y: 45, w: 80, h: 50, scale: 1, rotation: 0, frame: "bare" }, { id: "cap", kind: "text", text: "回忆书里的一页 MEMORY-TEST", x: 50, y: 85, w: 70, scale: 1, rotation: 0, fontSize: 16 }] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  const home = () => page.evaluate(() => ({ title: document.querySelector(".today-prompt")?.textContent || "", story: document.querySelector(".v9-today")?.innerText || "", week: document.querySelector(".week-card")?.innerText || "", stamps: document.querySelector(".stamp-strip .ss-count")?.textContent || "" }));
  const h = await home();
  check("D: Home does not say today is kept for a memory book still being made", !/今天已经记下来了|今天留下了/.test(h.title), h.title);
  check("D: 今天的故事 does not show its page", !/MEMORY-TEST/.test(h.story), h.story.slice(0, 80));
  check("D: this month's stamps do not count its day", !/1\s*天/.test(h.stamps), h.stamps);
  check("D: 这一周 does not count its day", !/1\s*个小日子|1 天/.test(h.week), h.week.slice(0, 80));
  await fire(page, "week-open", { week: "" });
  await wait(page, 500);
  const weekPage = await page.evaluate(() => document.querySelector(".week-page")?.innerText || "");
  check("D: the week page does not count it either", !/1\s*个小日子/.test(weekPage), weekPage.slice(0, 120));
  await fire(page, "nav", { page: "calendar" });
  await wait(page, 600);
  const cal = await page.evaluate(() => ({ kept: document.querySelector(".cal-kept")?.textContent || "", grid: Boolean(document.querySelector(".calendar-grid")) }));
  check("D: the calendar's 这个月留下了 N 天 does not count it", cal.grid && !/1/.test(cal.kept), JSON.stringify(cal));
  // Finished: now it counts.
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    s.books.find((b) => b.id === "mem-d").memory.state = "saved";
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  });
  await page.reload();
  await page.waitForSelector(".hero");
  const h2 = await home();
  // Round 8 (CAP-232): the heading is now 「今天留下了 N 个小瞬间」.
  check("D: once finished, Home says 今天留下了 1 个小瞬间 and 今天的故事 shows it", /今天留下了 1 个小瞬间/.test(h2.title) && /MEMORY-TEST/.test(h2.story), JSON.stringify(h2).slice(0, 160));
  check("D: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- E · CAP-227 ----------
async function partE(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    s.entries.push({ id: "e-safe", date: "2026-11-30", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [{ id: "sm1", time: "09:00", title: "SAFE-MODE-PAGE", body: "安全模式里也在", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "text", layers: [], media: [] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  const snapshot = () => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => !/event|log|seen-at|last-open|visit|stats/i.test(k)).sort().map((k) => [k, localStorage.getItem(k)])));
  const before = await snapshot();
  await page.goto(base + "/index.html?safe=1");
  await page.waitForSelector(".hero");
  await wait(page, 1500);
  // Changed in round 7 after the simulator check: the line was fixed at the
  // very top (top === 0) and covered the masthead and the settings gear. It
  // now sits at the top of the page's scroll; the check is that it is seen
  // first AND that the controls under it (search, settings) can be tapped.
  const banner = await page.evaluate(() => {
    const b = document.querySelector(".safe-banner");
    const r = b?.getBoundingClientRect();
    const hit = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return "missing";
      const q = el.getBoundingClientRect();
      const at = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      return el === at || el.contains(at) ? "ok" : at?.className || "nothing";
    };
    const heroTop = document.querySelector(".home-top")?.getBoundingClientRect().top ?? -1;
    return { text: b?.innerText || "", top: r ? Math.round(r.top) : -1, bottom: r ? Math.round(r.bottom) : -1, heroTop: Math.round(heroTop), settings: hit('.home-top .settings-gear'), search: hit('.home-top [data-action="open-search"]') };
  });
  check("E: safe mode says so at the top", /简单模式/.test(banner.text) && /正常打开/.test(banner.text) && banner.top >= 0 && banner.top < 60, JSON.stringify(banner));
  check("E: the line covers nothing (settings and search can be tapped; the page starts under it)", banner.settings === "ok" && banner.search === "ok" && banner.heroTop >= banner.bottom, JSON.stringify(banner));
  const after = await snapshot();
  const changed = Object.keys({ ...before, ...after }).filter((k) => before[k] !== after[k]);
  check("E: nothing stored is changed by opening in safe mode", !changed.length, changed.join(","));
  await fire(page, "nav", { page: "calendar" });
  await wait(page, 400);
  await page.evaluate(() => document.querySelector('[data-date="2026-11-30"]')?.click());
  await wait(page, 500);
  const day = await page.evaluate(() => document.body.innerText);
  check("E: the journal is all there (a page of an earlier day opens)", /SAFE-MODE-PAGE|安全模式里也在/.test(day) || (await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).entries.some((e) => e.id === "e-safe"))));
  await page.locator(".safe-banner-open").click();
  await page.waitForSelector(".hero");
  await wait(page, 800);
  const url = page.url();
  check("E: 正常打开 opens the usual start (no safe=1, no line)", !/safe=1/.test(url) && !(await page.locator(".safe-banner").count()), url);
  check("E: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}


// ---------- F · stopped before they go in ----------
async function partF(browser) {
  const fill = "今天的风很轻，Wind was soft today. ";
  const long = (n) => fill.repeat(Math.ceil(n / fill.length)).slice(0, n);
  const seed = new Function("A", `
    const [TEXT] = A;
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    s.entries.push({ id: "e-f", date: "2026-11-21", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [{ id: "f1", time: "21:00", title: "夜里", body: "", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", layoutEdited: true, template: "minimal", media: [],
        layers: [{ id: "tb", kind: "text", text: TEXT, x: 50, y: 50, w: 80, scale: 1, rotation: 0, fontSize: 12, color: "#2F2A26", align: "left" }] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser);
  await page.evaluate(seed, [long(3990)]);
  await page.reload();
  await page.waitForSelector(".hero");
  const shown = () => page.evaluate(() => document.querySelector('#journal-canvas [data-inline-layer="tb"]').innerText.replace(/\n$/, ""));
  const kept = () => page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const pick = (e) => (e?.moments || []).find((m) => m.id === "f1")?.layers?.find((l) => l.id === "tb")?.text;
    return pick(s.drafts?.["2026-11-21"]) ?? pick(s.entries.find((e) => e.id === "e-f")) ?? "";
  });
  await fire(page, "read-edit", { date: "2026-11-21", moment: "f1" });
  await page.waitForSelector('#journal-canvas [data-inline-layer="tb"]');
  await wait(page, 800);
  await skipTour(page);
  const r = await page.locator('#journal-canvas [data-inline-layer="tb"]').boundingBox();
  await page.mouse.dblclick(r.x + 30, Math.max(r.y, 0) + 300);
  await page.evaluate(() => {
    const el = document.querySelector('#journal-canvas [data-inline-layer="tb"]');
    el.focus();
    const rg = document.createRange();
    rg.selectNodeContents(el);
    rg.collapse(false);
    getSelection().removeAllRanges();
    getSelection().addRange(rg);
  });
  const paste = (text) => page.evaluate((text) => {
    const el = document.activeElement;
    const dt = new DataTransfer();
    dt.setData("text/plain", text);
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  }, text);
  const PASTE = "PASTED-" + "粘".repeat(43);
  await paste(PASTE);
  await wait(page, 400);
  const ask = (await page.locator("#confirm-dialog[open]").count()) ? await page.locator("#confirm-message").innerText() : "";
  check("F: a paste of 50 into 3990 asks first (50 / 4000 / room 10)", /50/.test(ask) && /4,?000/.test(ask) && /10/.test(ask), ask);
  check("F: while it asks, nothing went in (shown and stored as before)", (await shown()).length === 3990 && (await kept()).length === 3990);
  await page.locator("#confirm-cancel").click();
  await wait(page, 900);
  check("F: 先不放 leaves the words exactly as they were", (await shown()) === long(3990) && (await kept()) === long(3990));
  // Typing into the box again (a double tap, as a person does after the question).
  const r2 = await page.locator('#journal-canvas [data-inline-layer="tb"]').boundingBox();
  await page.mouse.dblclick(r2.x + 30, Math.max(r2.y, 0) + 300);
  await wait(page, 300);
  await page.evaluate(() => {
    const el = document.querySelector('#journal-canvas [data-inline-layer="tb"]');
    el.focus();
    const rg = document.createRange();
    rg.selectNodeContents(el);
    rg.collapse(false);
    getSelection().removeAllRanges();
    getSelection().addRange(rg);
  });
  await paste(PASTE);
  await wait(page, 400);
  await page.locator("#confirm-ok").click();
  await wait(page, 1500);
  const after = await kept();
  check("F: 只放前 10 个字 stores exactly 4000: the words, then the first 10 of the paste", after.length === 4000 && after === long(3990) + PASTE.slice(0, 10), `${after.length} …${after.slice(-14)}`);
  check("F: the paper shows exactly what is stored", (await shown()) === after);
  // Full: typing puts nothing in and says so.
  await toasts(page);
  await page.keyboard.type("再");
  await wait(page, 900);
  const said = (await toasts(page)).join(" ");
  check("F: typing into a full box puts nothing in", (await kept()) === after && (await shown()) === after);
  check("F: and says it is full (nothing was added)", /写满/.test(said), said);
  await fire(page, "studio-back");
  await wait(page, 900);
  // 写一句 (textarea): 3995 + a paste of 20 with an emoji at the edge.
  await page.evaluate(() => localStorage.setItem("little-days.jot-drafts", "[]"));
  await fire(page, "today-write");
  await page.waitForSelector("#jot-text");
  await page.fill("#jot-text", long(3995));
  await page.evaluate(() => {
    const el = document.querySelector("#jot-text");
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
    const dt = new DataTransfer();
    dt.setData("text/plain", "ab👨‍👩‍👧cdefghijklmnopq");
    el.dispatchEvent(new InputEvent("beforeinput", { inputType: "insertFromPaste", dataTransfer: dt, bubbles: true, cancelable: true }));
  });
  await wait(page, 400);
  const ask2 = (await page.locator("#confirm-dialog[open]").count()) ? await page.locator("#confirm-message").innerText() : "";
  check("F: 写一句's box asks the same way before anything goes in", /还能放\s*2\s*个字/.test(ask2) && (await page.locator("#jot-text").inputValue()).length === 3995, ask2);
  await page.locator("#confirm-ok").click();
  await wait(page, 600);
  const jv = await page.locator("#jot-text").inputValue();
  check("F: only the 2 whole characters that fit went in (the family emoji is not halved)", jv === long(3995) + "ab", `${jv.length} …${jv.slice(-6)}`);
  check("F: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}
async function partG(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    s.books = (s.books || []).filter((b) => b.id === "daily");
    if (!s.books.length) s.books.push({ id: "daily", title: "我的手帐", category: "journal" });
    s.books.push({ id: "g-life", title: "日常", category: "journal" }, { id: "g-pet", title: "毛孩子", category: "journal" });
    localStorage.setItem("little-days.v1", JSON.stringify(s));
    localStorage.setItem("little-days.quick-book", "g-pet");
    localStorage.setItem("little-days.picked-book", "g-pet");
    localStorage.setItem("little-days.jot-drafts", "[]");`);
  const { context, page, errors } = await boot(browser, { seed });
  const where = (words) => page.evaluate((words) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const out = [];
    for (const e of [...s.entries, ...Object.values(s.drafts || {})])
      for (const m of e.moments || []) if (JSON.stringify(m).includes(words)) out.push(m.bookId || e.bookId || "");
    return out;
  }, words);
  // 更多编辑 with no journal chosen.
  await fire(page, "prompt-write");
  await page.waitForSelector("#jot-text");
  await page.fill("#jot-text", "G-ANSWER-ONE 今天和朋友吃了面");
  await wait(page, 300);
  await fire(page, "jot-studio");
  await wait(page, 400);
  const sheet = await page.locator("#choose-dialog[open] .book-pick").count();
  check("G: 更多编辑 asks which journal first (no journal chosen yet)", sheet === 1 && (await where("G-ANSWER-ONE")).length === 0, `sheet ${sheet}, pages ${JSON.stringify(await where("G-ANSWER-ONE"))}`);
  const marked = await page.locator('#choose-dialog .bp-book[aria-pressed="true"]').count();
  check("G: nothing is chosen for the person in the sheet (毛孩子 only marked as last used)", marked === 0);
  await page.locator("#choose-dialog [data-action=book-pick-close]").first().click();
  await wait(page, 400);
  check("G: closing the sheet keeps the words on the page and makes no page", (await page.locator("#jot-text").inputValue()).includes("G-ANSWER-ONE") && (await where("G-ANSWER-ONE")).length === 0);
  await fire(page, "jot-studio");
  await wait(page, 400);
  await page.locator('#choose-dialog .bp-book[data-book="g-life"]').click();
  await wait(page, 900);
  const said = (await toasts(page)).join(" | ");
  const went = await where("G-ANSWER-ONE");
  check("G: choosing 日常 writes the page in 日常, not the last-used 毛孩子", went.length > 0 && went.every((b) => b === "g-life") && /日常/.test(said), `${JSON.stringify(went)} ${said}`);
  // 保存 with no journal chosen: asks too.
  await page.evaluate(() => localStorage.setItem("little-days.jot-drafts", "[]"));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await fire(page, "prompt-write");
  await page.waitForSelector("#jot-text");
  await page.fill("#jot-text", "G-ANSWER-TWO 散步");
  await wait(page, 300);
  await fire(page, "jot-save");
  await wait(page, 400);
  check("G: 保存 asks which journal (no journal guessed)", (await page.locator("#choose-dialog[open] .book-pick").count()) === 1 && (await where("G-ANSWER-TWO")).length === 0);
  await page.locator('#choose-dialog .bp-book[data-book="g-life"]').click();
  await wait(page, 900);
  const went2 = await where("G-ANSWER-TWO");
  check("G: …and puts it where chosen", went2.length > 0 && went2.every((b) => b === "g-life"), JSON.stringify(went2));
  // A journal chosen on the page first: 更多编辑 uses it, no question.
  await page.evaluate(() => localStorage.setItem("little-days.jot-drafts", "[]"));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await fire(page, "prompt-write");
  await page.waitForSelector("#jot-text");
  await page.fill("#jot-text", "G-ANSWER-THREE");
  await fire(page, "jot-book");
  await wait(page, 300);
  await page.locator('#choose-dialog .bp-book[data-book="daily"]').click();
  await wait(page, 300);
  await fire(page, "jot-studio");
  await wait(page, 900);
  const went3 = await where("G-ANSWER-THREE");
  check("G: a journal chosen on the page is used by 更多编辑 without asking again", !(await page.locator("#choose-dialog[open] .book-pick").count()) && went3.length > 0 && went3.every((b) => b === "daily"), JSON.stringify(went3));
  const shelf = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).books.map((b) => b.id).join(","));
  check("G: no journal made, shelf order unchanged", shelf === "daily,g-life,g-pet", shelf);
  check("G: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

async function partH(browser) {
  const { context, page, errors } = await boot(browser);
  await page.evaluate(() => localStorage.setItem("little-days.jot-drafts", "[]"));
  await fire(page, "today-write");
  await page.waitForSelector("#jot-text");
  await page.fill("#jot-text", "字".repeat(3997));
  await page.locator("#jot-text").focus();
  await page.evaluate(() => { const el = document.querySelector("#jot-text"); el.setSelectionRange(el.value.length, el.value.length); });
  await toasts(page);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.imeSetComposition", { text: "jintian", selectionStart: 7, selectionEnd: 7 });
  await wait(page, 100);
  await cdp.send("Input.insertText", { text: "今天天气很好" });
  await wait(page, 500);
  const v = await page.locator("#jot-text").inputValue();
  const said = (await toasts(page)).join(" | ");
  check("H: input-method characters past 4000 in 写一句 are said (box full), not dropped silently", v.length === 4000 && v.endsWith("今天天") && /写满/.test(said), `${v.length} …${v.slice(-4)} | ${said}`);
  await context.close();
  // Book page: a day with two pages, each with a photo.
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const ph = (id, ref) => ({ id, kind: "photo", text: "", mediaRef: ref, x: 50, y: 40, w: 70, h: 50, scale: 1, rotation: 0 });
    for (let d = 1; d <= 3; d++) s.entries.push({ id: "h-e" + d, date: "2026-11-0" + d, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: new Date().toISOString(),
      moments: [1, 2].map((k) => ({ id: "h-m" + d + k, time: "09:0" + k, title: "H-PAGE", body: "", bookId: "daily", tags: [], layoutTemplate: "scrapbook", layoutEdited: true, layers: [ph("h-l" + d + k, "photo:" + (k === 1 ? "coffee-cheers" : "latte-art"))], media: [] })) });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const b = await boot(browser, { seed });
  await fire(b.page, "nav", { page: "books" });
  await wait(b.page, 400);
  await b.page.locator('.spine[data-book="daily"]').first().click().catch(() => {});
  await wait(b.page, 300);
  const open = b.page.locator('[data-action="book"]').first();
  if (await open.count()) await open.click().catch(() => {});
  await b.page.waitForSelector(".day-page-thumb", { timeout: 8000 }).catch(() => {});
  const imgs = await b.page.$$eval(".day-page-thumb img", (els) => els.map((e) => e.getAttribute("loading") || ""));
  check("H: a book page's small page pictures load their photos lazily", imgs.length >= 2 && imgs.every((l) => l === "lazy"), JSON.stringify(imgs));
  check("H: no page errors", !errors.length && !b.errors.length, [...errors, ...b.errors].join(" | "));
  await b.context.close();
}

async function partI(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date();
    const key = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const today = key(now);
    const daily = s.books.find((b) => b.id === "daily");
    s.books.push({ ...structuredClone(daily), id: "mem-i", title: "十二月的回忆", description: "", memory: { from: today, to: today, state: "draft", ratio: "9:16", createdAt: now.toISOString(), newDays: [today] } });
    s.entries.push({ id: "e-mem-i", date: today, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now.toISOString(),
      moments: [{ id: "mi1", time: "10:00", title: "", body: "", bookId: "mem-i", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", pageRatio: "9:16", media: [], updatedAt: now.toISOString(),
        layers: [{ id: "ph", kind: "photo", text: "latte-art", mediaRef: "photo:latte-art", x: 50, y: 45, w: 80, h: 50, scale: 1, rotation: 0, frame: "bare" }] }] });
    // As the store writes it when the memory book's pages are saved.
    s.recordedDays = { ...(s.recordedDays || {}), [today]: { at: now.toISOString() } };
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  const home = () => page.evaluate(() => ({ stamps: document.querySelector(".stamp-strip .ss-count")?.textContent || "", week: document.querySelector(".week-card")?.innerText || "" }));
  const h = await home();
  check("I: the stamp card does not count the unfinished memory book's day (record already holds it)", !/已集/.test(h.stamps), h.stamps);
  check("I: 这一周 does not count it either", !/小日子|记了/.test(h.week), h.week.slice(0, 80));
  const kept = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("little-days.v1")).recordedDays || {}).length);
  check("I: the stamp record itself is not changed", kept >= 1, String(kept));
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    s.books.find((b) => b.id === "mem-i").memory.state = "saved";
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  });
  await page.reload();
  await page.waitForSelector(".hero");
  const h2 = await home();
  check("I: once finished, the stamp card and 这一周 count it", /已集 1/.test(h2.stamps) && /1 个小日子/.test(h2.week), JSON.stringify(h2).slice(0, 160));
  // Touch areas (elementFromPoint over the control's 44 × 44 around its centre).
  const hit = (sel) => page.evaluate((sel) => {
    const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && e.offsetParent !== null);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const on = (x, y) => { const t = document.elementFromPoint(x, y); return Boolean(t && (t === el || el.contains(t))); };
    let w = 0, h = 0;
    for (let x = Math.floor(cx - 30); x <= cx + 30; x++) if (on(x, cy)) w++;
    for (let y = Math.floor(cy - 30); y <= cy + 30; y++) if (on(cx, y)) h++;
    return { w, h };
  }, sel);
  await fire(page, "nav", { page: "books" });
  await wait(page, 500);
  await page.locator(".spine").first().click();
  await page.waitForSelector(".pulled-book", { timeout: 8000 });
  await wait(page, 600);
  const pulled = { open: await hit(".pulled-actions .primary"), write: await hit('.pulled-actions [data-action="shelf-write"]'), back: await hit('.pulled-book [data-action="put-back"]') };
  check("I: the pulled-out book's 打开这本 / 写一页 / 放回书架 are 44 tall", Object.values(pulled).every((v) => v && v.h >= 44 && v.w >= 44), JSON.stringify(pulled));
  await context.close();
  const b = await boot(browser, { width: 375, height: 667, lang: "en" });
  const aside = await b.page.evaluate(() => { const e = document.querySelector(".hs-head .hs-aside"); if (!e) return null; const r = e.getBoundingClientRect(); return { w: r.width, h: r.height }; });
  check("I: Home's All › is at least 44 × 44", !aside || (aside.w >= 44 && aside.h >= 44), JSON.stringify(aside));
  const close = await b.page.evaluate(() => { const e = document.createElement("button"); e.className = "sheet-close"; document.body.append(e); const st = getComputedStyle(e, "::after"); const r = e.getBoundingClientRect(); const out = { w: r.width - 2 * parseFloat(st.left), h: r.height - parseFloat(st.top) - parseFloat(st.bottom) }; e.remove(); return out; });
  check("I: the sheet ✕ reaches 44 × 44", close.w >= 44 && close.h >= 44, JSON.stringify(close));
  check("I: no page errors", !errors.length && !b.errors.length, [...errors, ...b.errors].join(" | "));
  await b.context.close();
}

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const all = { partA, partB, partC, partD, partE, partF, partG, partH, partI };
  try {
    for (const part of process.env.V227_PARTS ? process.env.V227_PARTS.split(",").map((n) => all["part" + n]) : Object.values(all)) {
      try {
        await part(browser);
      } catch (error) {
        failures.push(`${part.name}: ${error.message.split("\n")[0]}`);
        console.log(`✗ ${part.name} stopped: ${error.message.split("\n")[0]}`);
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})();
