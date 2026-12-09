// Round 10 · 多日导入 / Multi-day Import (Founder product decision, 2026-12-08).
// CAP-E029 repositioned: one import of many days' photos and videos, grouped by
// the day they were taken, into a NEW journal or one you HAVE. Chromium, an
// emulated phone, synthetic photos and videos (tests/memory-fixtures.py) — not
// a real iPhone.
//  H  Home: 多日导入 · 一次记录好多天的生活 · the Founder's line · 开始导入
//     (zh) and the English card; the browse link to memory books stays.
//  M  开始导入 → 导入到哪里？ with the two choices before any picker; no
//     three-step intro; unfinished imports offered (继续没做完的新手帐).
//  A  创建新手帐: pick → pages on their capture dates (not today) → 完成.
//  B  导入已有手帐: choose the journal → pick → preview (journal, dates, new
//     pages) → 确认导入: exactly the previewed pages, on their dates, nothing
//     else changed.
//  D  the journal's own page: 多日导入 goes straight to the picker for that
//     journal (no question); a journal in its own order gets the new pages at
//     the end; four taps on 确认导入 add them once.
//  U  items with no capture date: their own group; 确认导入 waits; never put
//     on today; 和前后的照片同一天 / 选日期 / 这次不导入 (its files removed).
//  P  duplicates: the same photos again → 已经在《…》里了, skipped by default
//     (their files removed); 仍然导入 brings them; an undated file imported
//     before in this session is caught too.
//  F  a failure in the middle of the write: nothing of it is stored, the
//     preview stays; the next tap adds the pages once.
//  K  closed (reload) during the preview: nothing written, files cleaned up.
//  W  375 pt: the Home card and the 导入到哪里？ page are not clipped (zh, en).
const { chromium } = require("playwright");
const H = require("./memory-helpers.cjs");
const SS = require("./signed-in.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + String(detail).slice(0, 700) : ""}`);
  }
};
const wait = (page, ms = 400) => page.waitForTimeout(ms);
const fire = (page, action, data = {}) =>
  page.evaluate(
    ([action, data]) => {
      const b = document.createElement("button");
      b.dataset.action = action;
      Object.assign(b.dataset, data);
      document.body.append(b);
      b.click();
      b.remove();
    },
    [action, data],
  );
const raw = (page) => page.evaluate(() => localStorage.getItem("little-days.v1"));
const stored = async (page) => JSON.parse(await raw(page));
const importSession = (page) => page.evaluate(() => localStorage.getItem("little-days.memory-import"));
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const stable = (v) => JSON.stringify(canon(v));
const fingerprint = (s, skip = new Set()) =>
  stable({
    books: s.books,
    pages: s.entries
      .flatMap((e) => (e.moments || []).filter((m) => !skip.has(m.id)).map((m) => [e.date, m]))
      .sort((a, b) => (a[1].id < b[1].id ? -1 : 1)),
  });
const allIds = (s) => new Set(s.entries.flatMap((e) => (e.moments || []).map((m) => m.id)));
const freshPages = (s, ids0) => s.entries.flatMap((e) => (e.moments || []).filter((m) => !ids0.has(m.id)).map((m) => ({ date: e.date, m })));
const mediaIds = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const r = indexedDB.open("little-days-media");
        r.onsuccess = () => {
          const q = r.result.transaction("media").objectStore("media").getAllKeys();
          q.onsuccess = () => {
            resolve(q.result.map(String));
            r.result.close();
          };
        };
      }),
  );
const refsOf = (pages) => [...new Set(JSON.stringify(pages).match(/media:[A-Za-z0-9_-]{8,}/g) || [])].map((r) => r.slice(6));
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const BOOKS = {
  A: { id: "r10-a", title: "合成：日常手帐", order: "date" },
  B: { id: "r10-b", title: "合成：旅行手帐", order: "custom", ratio: "1:1" },
};
async function open(browser, { lang = "zh-CN", width = 390, height = 844 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: lang });
  await context.addInitScript((lang) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    if (localStorage.getItem("r10.boot")) return;
    localStorage.setItem("r10.boot", "1");
    localStorage.setItem("little-days.language", lang);
    localStorage.setItem("little-days.with-samples", "0");
    localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
    localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
    localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
  }, lang);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await SS.touchStore(page);
  // Two journals with pages of their own (synthetic, words only).
  await page.evaluate((BOOKS) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = "2026-12-01T09:00:00.000Z";
    const tpl = s.books[0];
    for (const b of Object.values(BOOKS)) s.books.push({ ...structuredClone(tpl), id: b.id, title: b.title, description: "", coverImage: "", memory: undefined, pageOrder: b.order, ...(b.ratio ? { pageRatio: b.ratio } : {}) });
    const page = (id, book, title, extra = {}) => ({ id, title, body: "", time: "10:00", mood: "", tags: [], media: [], collapsed: false, template: "minimal", font: "serif", bookId: book, visibility: "private", updatedAt: now, layers: [{ id: id + "-t", kind: "text", bind: "title", text: "", x: 50, y: 40, w: 80, fontSize: 20, align: "center", scale: 1, rotation: 0 }], ...extra });
    const day = (date, moments) => ({ id: "e-" + date, date, title: "", body: "", mood: "", bookId: moments[0].bookId, photo: "", template: "minimal", font: "serif", layers: [], media: [], fieldValues: {}, isDemo: false, visibility: "private", status: "completed", updatedAt: now, moments });
    s.entries.push(
      day("2026-11-21", [page("a1", BOOKS.A.id, "合成：A 的第一页"), page("b1", BOOKS.B.id, "合成：B 的一页", { pageRatio: "1:1" })]),
      day("2026-11-28", [page("a2", BOOKS.A.id, "合成：A 的第二页")]),
      day("2026-12-02", [page("b2", BOOKS.B.id, "合成：B 的另一页", { pageRatio: "1:1" })]),
    );
    s.books.find((b) => b.id === BOOKS.B.id).customOrder = ["2026-12-02|b2", "2026-11-21|b1"];
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, BOOKS);
  await page.reload();
  await page.waitForSelector(".hero");
  return { context, page, errors };
}
async function draftKV(page) {
  return page.evaluate(() => new Promise((resolve) => {
    const r = indexedDB.open("little-days-meta");
    r.onsuccess = () => {
      const q = r.result.transaction("kv").objectStore("kv").get("little-days.import-draft");
      q.onsuccess = () => {
        r.result.close();
        resolve(typeof q.result === "string" ? JSON.parse(q.result) : null); // stored as JSON text
      };
    };
  }));
}
async function toMode(page) {
  await page.locator('#navigation [data-page="home"]').click().catch(() => fire(page, "nav", { page: "home" }));
  await page.waitForSelector(".memory-hero .mh-go");
  await page.locator(".memory-hero .mh-go").tap();
  await page.waitForSelector(".mem-start");
}
async function toPreview(page, book, files) {
  await toMode(page);
  await page.locator('.mem-mode-option[data-action="memory-append-pick"]').tap();
  await page.waitForSelector(`#choose-dialog[open] .bp-book[data-book="${book.id}"]`);
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator(`#choose-dialog[open] .bp-book[data-book="${book.id}"]`).tap()]);
  await chooser.setFiles(files);
  await page.waitForSelector(".mem-append", { timeout: 120000 });
  await wait(page, 500);
}
async function fromDetail(page, book, files) {
  await fire(page, "book", { book: book.id });
  await page.waitForSelector(`.book-import[data-book="${book.id}"]`);
  const [chooser] = await Promise.all([page.waitForEvent("filechooser", { timeout: 8000 }), page.locator(`.book-import[data-book="${book.id}"]`).tap()]);
  await chooser.setFiles(files);
  await page.waitForSelector(".mem-append", { timeout: 120000 });
  await wait(page, 500);
}
const sumText = (page) => page.locator(".mem-append-sum").innerText();
const confirmBtn = (page) => page.locator('[data-action="memory-append-confirm"]');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const trip = H.makeTrip("r10-trip", { days: [["2026-11-22", 3], ["2026-12-05", 2]] });
  const tripB = H.makeTrip("r10-trip-b", { days: [["2026-11-25", 2]] });
  const tripU = H.makeTrip("r10-trip-u", { days: [["2026-11-24", 2]], undated: 2 });
  const tripOnlyU = H.makeTrip("r10-trip-ou", { undated: 1 });
  const tripNew = H.makeTrip("r10-trip-new", { days: [["2026-11-30", 2]] });

  // ---- H / M · Home card and 导入到哪里？ (zh) ----
  try {
    const { context, page, errors } = await open(browser);
    const card = await page.locator(".memory-hero").innerText();
    check("H 中文首页：标签 多日导入", (await page.locator(".memory-hero .v9-kicker").innerText()).trim() === "多日导入");
    check("H 主标题 一次记录好多天的生活", (await page.locator("#mh-title").innerText()).trim() === "一次记录好多天的生活");
    check("H 说明是 Founder 的原文", (await page.locator(".memory-hero .mh-copy p").innerText()).trim() === "一次选择多天的照片和视频，自动按拍摄日期分组、排版，加入已有手帐或生成一本新的回忆书。");
    check("H 主按钮 开始导入；没有「整理回忆」「创建回忆书」", (await page.locator(".memory-hero .mh-go").innerText()).trim() === "开始导入" && !/整理回忆|创建回忆书/.test(card), card);
    check("H the illustration is still there", (await page.locator(".memory-hero .mh-art .mh-cover").count()) === 1);
    let picker = false;
    page.on("filechooser", () => (picker = true));
    await toMode(page);
    const mode = await page.locator(".mem-start").innerText();
    check("M 开始导入 → 导入到哪里？", /导入到哪里？/.test(mode), mode);
    check("M two choices: 创建新手帐 / 导入已有手帐, with their one-line hints", (await page.locator(".mem-mode-option").count()) === 2 && /创建新手帐[\s\S]*将这次导入的内容生成一本新书。[\s\S]*导入已有手帐[\s\S]*为已有手帐添加新的生活记录。/.test(mode), mode);
    check("M no picker before a choice", !picker);
    check("M the long intro and the three steps are gone", !(await page.locator(".mem-steps").count()) && !/先尽情生活/.test(mode));
    await fire(page, "nav", { page: "books" });
    await page.waitForSelector(".memory-pill");
    check("M the shelf's pill says 多日导入", /多日导入/.test(await page.locator(".memory-pill").innerText()));
    check("M no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("H/M stopped: " + e.message.split("\n")[0], false);
  }

  // ---- A · 创建新手帐 ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    await toMode(page);
    const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator('.mem-mode-option[data-action="memory-pick"]').tap()]);
    await chooser.setFiles(trip);
    // Round 11 (QA-R10-2): the import draft first; nothing is written until 创建这本手帐.
    await page.waitForSelector(".mem-new", { timeout: 120000 });
    await H.answerUndated(page);
    {
      const sA = await stored(page);
      const dA = await draftKV(page);
      check("A the preview first: nothing written yet", fingerprint(sA) === fingerprint(s0) && dA?.mode === "new", JSON.stringify({ same: fingerprint(sA) === fingerprint(s0), books: sA.books.length - s0.books.length, entries: sA.entries.length - s0.entries.length, mode: dA?.mode, status: dA?.status }));
    }
    await H.confirmNewBook(page);
    await H.dismissStoryInvite(page);
    const books = await H.readBooks(page);
    const book = books.at(-1);
    const dates = [...new Set(book.pages.map((p) => p.date))];
    check("A 创建新手帐: a new book, pages on the capture dates (11-22, 12-05)", books.length === 1 && JSON.stringify(dates) === JSON.stringify(["2026-11-22", "2026-12-05"]), JSON.stringify(dates));
    check("A nothing put on today", !dates.includes(today()));
    check("A the other journals untouched", fingerprint({ ...s0, books: s0.books }) === fingerprint({ ...(await stored(page)), books: (await stored(page)).books.filter((b) => !b.memory) }, new Set(book.pages.map((p) => p.id))));
    await page.locator('[data-action="memory-save"]').tap();
    await wait(page, 800);
    check("A 完成: the book is kept (saved)", (await H.readBooks(page)).at(-1).memory.state === "saved");
    // An unfinished one is offered on the mode page.
    await toMode(page);
    const [ch2] = await Promise.all([page.waitForEvent("filechooser"), page.locator('.mem-mode-option[data-action="memory-pick"]').tap()]);
    await ch2.setFiles(tripB);
    await page.waitForSelector(".mem-new", { timeout: 120000 });
    await page.locator('.mem-new [data-action="memory-close"]').tap();
    await wait(page, 600);
    await toMode(page);
    check("M an unfinished import is offered: 上次没完成的导入 · 继续整理", /上次没完成的导入/.test(await page.locator(".mem-start").innerText()) && (await page.locator('.mem-draft-resume [data-action="memory-draft-open"]').count()) === 1);
    check("A no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("A stopped: " + e.message.split("\n")[0], false);
  }

  // ---- N · 创建新手帐 with items that have no capture date (QA-R10-1, P1) ----
  // They were put on today with one tap. Now the same question as 导入已有手帐
  // comes first, before anything is written. Round 11 (QA-R10-2): it is in
  // the import draft (.mem-new), above 创建这本手帐.
  const toDates = async (page, files) => {
    await toMode(page);
    const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator('.mem-mode-option[data-action="memory-pick"]').tap()]);
    await chooser.setFiles(files);
    await page.waitForSelector(".mem-new", { timeout: 120000 });
    await wait(page, 400);
  };
  const goBtn = (page) => page.locator('.mem-new [data-action="memory-append-confirm"]');
  const newBook = async (page) => {
    await page.waitForSelector(".mem-review:not(.mem-append)", { timeout: 30000 });
    await H.dismissStoryInvite(page);
    return (await H.readBooks(page)).at(-1);
  };
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const media0 = await mediaIds(page);
    await toDates(page, tripU);
    check("N 创建新手帐 + 2 undated: the question comes first (not the book)", (await page.locator(".mem-new .mem-append-undated").count()) === 1 && !(await page.locator(".mem-review:not(.mem-append)").count()));
    const group = await page.locator(".mem-new .mem-append-undated").innerText();
    check("N 2 项没有拍摄日期 · 不会自动把它们放到今天 · 放在 11月24日 offered", /2 项没有拍摄日期/.test(group) && /不会自动把它们放到今天/.test(group) && /11月24日/.test(group), group);
    check("N 继续 waits for a choice", (await goBtn(page).isDisabled()) && /先给没有日期的 2 项选日期/.test(await goBtn(page).innerText()));
    check("N nothing written yet (no book, no pages)", fingerprint(await stored(page)) === fingerprint(s0));
    // Closed here: nothing kept, the files removed.
    await page.locator('.mem-new [data-action="memory-append-cancel"]').tap();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").tap();
    await wait(page, 800);
    check("N 取消: nothing kept, every file removed, no import session", fingerprint(await stored(page)) === fingerprint(s0) && JSON.stringify((await mediaIds(page)).sort()) === JSON.stringify([...media0].sort()) && !(await importSession(page)));
    // 和前后的照片同一天 → the book.
    await toDates(page, tripU);
    await page.locator('.mem-new [data-action="memory-append-undated"][data-how="near"]').tap();
    await wait(page, 400);
    check("N chosen: 已放在 11月24日, 继续 ready", /已放在 11月24日/.test(await page.locator(".mem-new .mem-append-undated").innerText()) && !(await goBtn(page).isDisabled()));
    await goBtn(page).tap();
    const book = await newBook(page);
    const dates = [...new Set(book.pages.map((p) => p.date))];
    const s1 = await stored(page);
    const pages = s1.entries.flatMap((e) => (e.moments || []).filter((m) => m.bookId === book.id).map((m) => ({ date: e.date, m })));
    const chosen = pages.filter((x) => x.m.dateSource === "user");
    check("N the book's pages are all on 11-24, none on today", JSON.stringify(dates) === JSON.stringify(["2026-11-24"]) && !dates.includes(today()), JSON.stringify(dates));
    check("N the undated photos' pages are marked as the person's date (not 待确认)", chosen.length >= 1 && chosen.every((x) => !x.m.dateUncertain && x.m.captureDate === "2026-11-24"), JSON.stringify(pages.map((x) => [x.date, x.m.dateSource, x.m.dateUncertain])));
    check("N every photo is in the book (4)", refsOf(pages.map((x) => x.m)).length >= 4);
    await context.close();
    check("N no page errors", !errors.length, errors.join(" | "));
  } catch (e) {
    check("N stopped: " + e.message.split("\n")[0], false);
  }
  try {
    const { context, page, errors } = await open(browser);
    const media0 = await mediaIds(page);
    // Only undated items: no 和前后, no 这次不导入 (nothing would be left); a day after today is refused.
    await toDates(page, tripOnlyU);
    check("N only undated: no 和前后 offer, no 这次不导入, 继续 waits", !(await page.locator('.mem-new [data-how="near"]').count()) && !(await page.locator('.mem-new [data-how="skip"]').count()) && (await goBtn(page).isDisabled()));
    await page.locator(".mem-new [data-append-undated-date]").fill("2027-05-01"); // fill sends change too
    await wait(page, 500);
    check("N a day after today is not taken (QA-R10-5)", (await goBtn(page).isDisabled()) && /不能选今天以后的日期/.test(await page.locator(".toast").innerText().catch(() => "")));
    await page.locator(".mem-new [data-append-undated-date]").fill("2026-11-10"); // fill sends change too
    await wait(page, 500);
    await goBtn(page).tap();
    const book = await newBook(page);
    check("N only undated, 选日期 11-10: the book is on 11-10 (not today)", JSON.stringify([...new Set(book.pages.map((p) => p.date))]) === JSON.stringify(["2026-11-10"]), JSON.stringify(book.pages.map((p) => p.date)));
    await page.locator('[data-action="memory-save"]').tap();
    await wait(page, 600);
    // 这次不导入: only the dated ones; the left-out files are removed.
    await toDates(page, tripU);
    await page.locator('.mem-new [data-action="memory-append-undated"][data-how="skip"]').tap();
    await wait(page, 300);
    await goBtn(page).tap();
    const b2 = await newBook(page);
    const s2 = await stored(page);
    const used = refsOf(s2.entries.flatMap((e) => e.moments || []));
    const extra = (await mediaIds(page)).filter((x) => !media0.includes(x));
    check("N 这次不导入: the book has only the dated pages (11-24)", JSON.stringify([...new Set(b2.pages.map((p) => p.date))]) === JSON.stringify(["2026-11-24"]));
    check("N …the left-out files are removed (every new file is used by a page)", extra.every((x) => used.includes(x)) && !(await importSession(page)), `${extra.length} new files`);
    check("N no page errors (2)", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("N stopped (2): " + e.message.split("\n")[0], false);
  }

  // ---- B · 导入已有手帐 (date order, 4:5) ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const before = fingerprint(s0);
    const ids0 = allIds(s0);
    await toPreview(page, BOOKS.A, trip);
    const sum = await sumText(page);
    const n = await page.locator(".mem-append .mem-page-preview").count();
    check("B the preview names the journal, the dates and the new pages", sum.includes(BOOKS.A.title) && /11月22日/.test(sum) && /12月5日/.test(sum) && new RegExp(`${n}\\s*页`).test(sum), sum);
    check("B nothing written before 确认导入", fingerprint(await stored(page)) === before);
    check("B 确认导入 is the button", (await confirmBtn(page).innerText()).trim() === "确认导入");
    await confirmBtn(page).tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 800);
    const s1 = await stored(page);
    const fresh = freshPages(s1, ids0);
    check(`B exactly the ${n} previewed pages, all in the journal`, fresh.length === n && fresh.every((x) => x.m.bookId === BOOKS.A.id));
    check("B on their capture dates, none on today", fresh.every((x) => ["2026-11-22", "2026-12-05"].includes(x.date)));
    check("B nothing else changed", fingerprint(s1, new Set(fresh.map((x) => x.m.id))) === before);
    check("B toast 已导入《…》", /已导入《合成：日常手帐》/.test(await page.locator("#toast").innerText()));
    check("B no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("B stopped: " + e.message.split("\n")[0], false);
  }

  // ---- D · from the journal's own page (own order, 1:1), four taps ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const ids0 = allIds(s0);
    await fromDetail(page, BOOKS.B, tripB);
    check("D 多日导入 on the journal's page goes straight to the picker and the preview for it", (await page.locator(".mem-append .mem-bar h1").innerText()).includes(BOOKS.B.title));
    check("D the preview says the new pages go at the end (own order)", /最后/.test(await page.locator(".mem-append-head").innerText()));
    const n = await page.locator(".mem-append .mem-page-preview").count();
    await page.evaluate(() => {
      const b = document.querySelector('[data-action="memory-append-confirm"]');
      for (let i = 0; i < 4; i++) b.click();
    });
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 800);
    const s1 = await stored(page);
    const fresh = freshPages(s1, ids0);
    const book = s1.books.find((b) => b.id === BOOKS.B.id);
    check(`D four taps: the ${n} pages once`, fresh.length === n && new Set(fresh.map((x) => x.m.id)).size === n);
    check("D the old order kept; the new keys once, at the end", JSON.stringify(book.customOrder.slice(0, 2)) === JSON.stringify(["2026-12-02|b2", "2026-11-21|b1"]) && book.customOrder.length === 2 + n && fresh.every((x) => book.customOrder.indexOf(`${x.date}|${x.m.id}`) >= 2), JSON.stringify(book.customOrder));
    check("D …in the journal's shape (1:1)", fresh.every((x) => x.m.pageRatio === "1:1"));
    // A picker put away (web: no files chosen) leaves 导入到《…》 with its own button.
    await fire(page, "book", { book: BOOKS.A.id });
    await page.waitForSelector(`.book-import[data-book="${BOOKS.A.id}"]`);
    const [ch] = await Promise.all([page.waitForEvent("filechooser"), page.locator(`.book-import[data-book="${BOOKS.A.id}"]`).tap()]);
    await ch.setFiles([]);
    await wait(page, 500);
    const into = await page.locator(".mem-into").innerText().catch(() => "");
    check("D a picker put away: 导入到《合成：日常手帐》 with 选择照片和视频 and 换一种导入方式", /导入到《合成：日常手帐》/.test(into) && /选择照片和视频/.test(into) && /换一种导入方式/.test(into), into);
    await page.locator('[data-action="memory-into-clear"]').tap();
    await wait(page, 300);
    check("D 换一种导入方式 → 导入到哪里？", /导入到哪里？/.test(await page.locator(".mem-start").innerText()));
    check("D no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("D stopped: " + e.message.split("\n")[0], false);
  }

  // ---- U · no capture date ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const ids0 = allIds(s0);
    const media0 = await mediaIds(page);
    await toPreview(page, BOOKS.A, tripU);
    const group = await page.locator(".mem-append-undated").innerText();
    check("U the undated items have their own group: 2 项没有拍摄日期, never today", /2 项没有拍摄日期/.test(group) && /不会自动把它们放到今天/.test(group), group);
    check("U 确认导入 waits for a choice (先给没有日期的 2 项选日期)", (await confirmBtn(page).isDisabled()) && /先给没有日期的 2 项选日期/.test(await confirmBtn(page).innerText()));
    check("U the preview pages are only the dated ones (11-24)", (await page.locator(".mem-append .mem-day").count()) === 1 && /11月24日/.test(await page.locator(".mem-append .mem-day").innerText()));
    check("U 和前后的照片同一天 is offered (11-24)", /放在 11月24日/.test(group));
    await page.locator('[data-action="memory-append-undated"][data-how="near"]').tap();
    await wait(page, 300);
    check("U chosen: 已放在 11月24日, 确认导入 ready", /已放在 11月24日/.test(await page.locator(".mem-append-undated").innerText()) && !(await confirmBtn(page).isDisabled()));
    // 选日期 instead (改 → a date of one's own).
    await page.locator('.mem-append-undated [data-how="reset"]').tap();
    await wait(page, 300);
    await page.locator("[data-append-undated-date]").fill("2026-11-10");
    await wait(page, 400);
    const sum = await sumText(page);
    check("U 选日期 2026-11-10: the summary's dates now start on 11月10日 (to the 24th)", /11月10日/.test(sum) && /24日/.test(sum), sum);
    const nPrev = await page.locator(".mem-append .mem-page-preview").count();
    check("U nothing written yet", fingerprint(await stored(page)) === fingerprint(s0));
    await confirmBtn(page).tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 800);
    const s1 = await stored(page);
    const fresh = freshPages(s1, ids0);
    const chosen = fresh.filter((x) => x.date === "2026-11-10");
    check(`U the undated photos are on 11-10, marked as the person's date (${chosen.length} page)`, chosen.length >= 1 && chosen.every((x) => x.m.dateSource === "user" && !x.m.dateUncertain) && fresh.length === nPrev, JSON.stringify(fresh.map((x) => [x.date, x.m.dateSource])));
    check("U nothing on today", !fresh.some((x) => x.date === today()));
    await context.close();
    // 这次不导入: left out, their files removed.
    const second = await open(browser);
    const t0 = await stored(second.page);
    const tIds = allIds(t0);
    const m0 = await mediaIds(second.page);
    await toPreview(second.page, BOOKS.A, tripU);
    await second.page.locator('[data-action="memory-append-undated"][data-how="skip"]').tap();
    await wait(second.page, 300);
    check("U 这次不导入: 这些这次不导入。", /这些这次不导入/.test(await second.page.locator(".mem-append-undated").innerText()));
    await confirmBtn(second.page).tap();
    await second.page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(second.page, 1000);
    const t1 = await stored(second.page);
    const tf = freshPages(t1, tIds);
    const m1 = await mediaIds(second.page);
    const added = m1.filter((x) => !m0.includes(x));
    check("U …only the dated pages are added", tf.length >= 1 && tf.every((x) => x.date === "2026-11-24"));
    check("U …the left-out files are removed (every new file is used by a page)", added.every((x) => refsOf(tf).includes(x)) && !(await importSession(second.page)), `${added.length} new files, ${refsOf(tf).length} used`);
    // Only undated items, left out: nothing to import.
    await toPreview(second.page, BOOKS.A, tripOnlyU);
    check("U only undated items: no 和前后 offer, 确认导入 waits", !(await second.page.locator('[data-how="near"]').count()) && (await confirmBtn(second.page).isDisabled()));
    await second.page.locator('[data-action="memory-append-undated"][data-how="skip"]').tap();
    await wait(second.page, 300);
    check("U …left out: 没有要导入的页, still not possible", (await confirmBtn(second.page).isDisabled()) && /没有要导入的页/.test(await confirmBtn(second.page).innerText()));
    check("U no page errors", !errors.length && !second.errors.length, [...errors, ...second.errors].join(" | "));
    await second.context.close();
  } catch (e) {
    check("U stopped: " + e.message.split("\n")[0], false);
  }

  // ---- P · duplicates ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const ids0 = allIds(s0);
    await toPreview(page, BOOKS.A, tripB);
    await confirmBtn(page).tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 800);
    const s1 = await stored(page);
    const first = freshPages(s1, ids0);
    const ids1 = allIds(s1);
    const m1 = await mediaIds(page);
    // The same two photos again, with two new ones.
    await fire(page, "reader-close").catch(() => {});
    await toPreview(page, BOOKS.A, [...tripB, ...tripNew]);
    const dup = await page.locator(".mem-append-dup").innerText().catch(() => "");
    check("P the same photos again: 2 项已经在《合成：日常手帐》里了", /2 项已经在《合成：日常手帐》里了/.test(dup), dup);
    check("P skipped by default (跳过（推荐） pressed); the preview holds only the new day", (await page.locator('[data-action="memory-append-dup"][data-how="skip"]').getAttribute("aria-pressed")) === "true" && (await page.locator(".mem-append .mem-day").count()) === 1 && /11月30日/.test(await page.locator(".mem-append .mem-day").innerText()));
    await confirmBtn(page).tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 1000);
    const s2 = await stored(page);
    const second = freshPages(s2, ids1);
    const m2 = await mediaIds(page);
    const added = m2.filter((x) => !m1.includes(x));
    check("P …only the new photos are added (11-30)", second.length >= 1 && second.every((x) => x.date === "2026-11-30"), JSON.stringify(second.map((x) => x.date)));
    check("P …the skipped copies' files are removed", added.every((x) => refsOf(second).includes(x)), `${added.length} new files`);
    check("P the first pages are as they were", first.every((x) => JSON.stringify(s2.entries.flatMap((e) => e.moments || []).find((m) => m.id === x.m.id)) === JSON.stringify(x.m)));
    // 仍然导入 brings them.
    const ids2 = allIds(s2);
    await toPreview(page, BOOKS.A, tripB);
    await page.locator('[data-action="memory-append-dup"][data-how="import"]').tap();
    await wait(page, 300);
    check("P 仍然导入: the preview holds them again", (await page.locator(".mem-append .mem-page-preview").count()) >= 1 && !(await confirmBtn(page).isDisabled()));
    await confirmBtn(page).tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 800);
    check("P …and they are added (a second copy, as asked)", freshPages(await stored(page), ids2).length >= 1);
    // An undated file imported before in this session is caught too.
    await toPreview(page, BOOKS.A, tripOnlyU);
    await page.locator("[data-append-undated-date]").fill("2026-11-12");
    await wait(page, 300);
    await confirmBtn(page).tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 600);
    await toPreview(page, BOOKS.A, tripOnlyU);
    check("P an undated file imported earlier this session: 1 项已经在…里了", /1 项已经在《合成：日常手帐》里了/.test(await page.locator(".mem-append-dup").innerText().catch(() => "")));
    await page.locator('[data-action="memory-append-cancel"]').tap();
    await page.locator("#confirm-ok").tap();
    check("P no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("P stopped: " + e.message.split("\n")[0], false);
  }

  // ---- F · a failure in the middle of the write ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const r0 = await raw(page);
    const ids0 = allIds(s0);
    await toPreview(page, BOOKS.A, trip);
    const n = await page.locator(".mem-append .mem-page-preview").count();
    // The second page copied inside the write throws (after the first was put in).
    await page.evaluate((bookId) => {
      const orig = window.structuredClone;
      let k = 0;
      window.__armed = true;
      window.structuredClone = (v, o) => {
        if (window.__armed && v && Array.isArray(v.layers) && v.bookId === bookId && v.importedAt) {
          k++;
          if (k === 2) {
            window.__armed = false;
            throw new Error("injected failure");
          }
        }
        return orig(v, o);
      };
    }, BOOKS.A.id);
    await confirmBtn(page).tap();
    await wait(page, 1200);
    check("F the write failed part-way: storage exactly as before", (await raw(page)) === r0);
    check("F …the preview stays, the person is told (没有导入成功，手帐没有改动)", (await page.locator(".mem-append").count()) === 1 && /没有导入成功/.test(await page.locator("#toast").innerText()));
    await page.reload();
    await page.waitForSelector(".hero");
    await wait(page, 1500);
    check("F after a restart nothing of it is in the journal", fingerprint(await stored(page)) === fingerprint(s0) && allIds(await stored(page)).size === ids0.size);
    // Round 11 (QA-R10-2): the preview is kept as the import draft; 继续整理, then again without the failure: the pages once.
    check("F …the preview is kept as the draft (editing)", (await draftKV(page))?.status === "editing");
    await toMode(page);
    await page.locator('.mem-draft-resume [data-action="memory-draft-open"]').tap();
    await page.waitForSelector(".mem-append", { timeout: 30000 });
    await confirmBtn(page).tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 800);
    const fresh = freshPages(await stored(page), ids0);
    check(`F the next try adds the ${n} pages once`, fresh.length === n && new Set(fresh.map((x) => x.m.id)).size === n);
    check("F no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("F stopped: " + e.message.split("\n")[0], false);
  }

  // ---- K · closed during the preview (from the journal's page) ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const media0 = await mediaIds(page);
    await fromDetail(page, BOOKS.B, tripU);
    await page.locator('[data-action="memory-append-undated"][data-how="near"]').tap();
    await wait(page, 300);
    await page.reload();
    await page.waitForSelector(".hero");
    await wait(page, 2000);
    check("K reloaded during the preview: nothing written", fingerprint(await stored(page)) === fingerprint(s0));
    // Round 11 (QA-R10-2): the preview is the import draft — kept with its files
    // (the choice made too); 不导入了 then removes them.
    const kept = await draftKV(page);
    const media1 = await mediaIds(page);
    check("K …the draft and its files are kept for later (the date choice too)", kept?.status === "editing" && kept.preview?.choices?.undated?.how === "near" && media1.length > media0.length && !(await importSession(page)), `${media0.length} → ${media1.length}`);
    await toMode(page);
    await page.locator('.mem-draft-resume [data-action="memory-draft-open"]').tap();
    await page.waitForSelector(".mem-append", { timeout: 30000 });
    await page.locator('[data-action="memory-append-cancel"]').tap();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").tap();
    await wait(page, 1200);
    const media2 = await mediaIds(page);
    check("K 不导入了: the files gone, no draft, the journal as it was", media2.length === media0.length && !(await draftKV(page)) && fingerprint(await stored(page)) === fingerprint(s0), `${media0.length} → ${media2.length}`);
    check("K no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("K stopped: " + e.message.split("\n")[0], false);
  }

  // ---- W · 375 pt, zh and en: nothing clipped; the English copy ----
  for (const lang of ["zh-CN", "en"]) {
    try {
      const { context, page, errors } = await open(browser, { lang, width: 375, height: 812 });
      const fit = (sel) =>
        page.evaluate((sel) => {
          const out = [];
          for (const el of document.querySelectorAll(sel)) {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1 || r.right > innerWidth + 0.5 || r.left < -0.5 || cs.textOverflow === "ellipsis") out.push(`${el.className || el.tagName}: ${el.scrollWidth}/${el.clientWidth} ${el.scrollHeight}/${el.clientHeight} r=${r.right.toFixed(0)}`);
          }
          return out;
        }, sel);
      const home = await fit(".memory-hero .mh-copy, .memory-hero .mh-copy p, .memory-hero h2, .memory-hero .mh-go, .memory-hero .v9-kicker");
      check(`W ${lang} 375: the Home card is not clipped`, !home.length, home.join(" | "));
      if (lang === "en") {
        const card = await page.locator(".memory-hero").innerText();
        check("W en: MULTI-DAY IMPORT · Turn your memories into pages · Import Memories (Round 11 copy)", /MULTI-DAY IMPORT/i.test(card) && /Turn your memories into pages/.test(card) && /Import Memories/.test(card), card);
      }
      await toMode(page);
      const mode = await fit(".mem-mode-option, .mem-mode-copy b, .mem-mode-copy small, .mem-mode h2");
      check(`W ${lang} 375: 导入到哪里？ is not clipped`, !mode.length, mode.join(" | "));
      if (lang === "en") check("W en: Where would you like to add your memories? · Create a New Journal / Add to an Existing Journal (Round 11 copy)", /Where would you like to add your memories\?/.test(await page.locator(".mem-start").innerText()) && /Create a New Journal/.test(await page.locator(".mem-start").innerText()) && /Add to an Existing Journal/.test(await page.locator(".mem-start").innerText()));
      check(`W ${lang} no page errors`, !errors.length, errors.join(" | "));
      await context.close();
    } catch (e) {
      check(`W ${lang} stopped: ` + e.message.split("\n")[0], false);
    }
  }

  await browser.close();
  console.log(`\n${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
