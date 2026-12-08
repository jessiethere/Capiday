// Round 11 · Phase B (2026-12-08). Chromium, an emulated phone, synthetic
// photos (tests/memory-fixtures.py) and synthetic journals — not a real iPhone.
//  I  QA-R10-4: the 导入已有手帐 preview can be adjusted before anything is
//     written — 补一句 on a page, 这一页不导入 (and 放回) — with the same sheet
//     as a new journal; 确认导入 adds exactly the adjusted pages; the files of
//     a page left out are removed; the journal is untouched until then.
//  E  English copy (Founder's exact words): Multi-day Import · Turn your
//     memories into pages · Import Memories · Where would you like to add
//     your memories? · Create a New Journal · Add to an Existing Journal.
//     Chinese stays 多日导入.
//  P  SB-R10-10: the reader's ⋯ 「整本书做成 PDF」 opens 分享与创作 with PDF
//     chosen (it opened on 回忆卡片). SB-R10-13: the PDF button's count is the
//     file's pages, the cover included (and the file has that many pages).
//  N  SB-R10-12: share mark None → the PDF's name is the journal's title (no
//     Capiday) and the file has no Producer line; with the Logo: Capiday-….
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


const fs = require("fs");
const ONLY = process.env.ONLY || "";
const want = (g) => !ONLY || ONLY.includes(g);

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const trip = H.makeTrip("r11b-trip", { days: [["2026-11-22", 3], ["2026-12-05", 2]] });

  // ---- I · QA-R10-4 · the 导入已有手帐 preview can be adjusted ----
  if (want("I"))
    try {
      const { context, page, errors } = await open(browser);
      const s0 = await stored(page);
      const ids0 = allIds(s0);
      const media0 = await mediaIds(page);
      await toPreview(page, BOOKS.A, trip);
      const n = await page.locator(".mem-append .mem-day:not(.mem-append-out) .mem-page-preview").count();
      check(`I the preview's ${n} pages can be tapped (buttons, each at least 44 pt)`, n >= 2 && (await page.locator(".mem-append button.mem-page-preview").count()) === n && (await page.locator(".mem-append button.mem-page-preview").evaluateAll((els) => els.every((e) => e.getBoundingClientRect().height >= 44 && e.getBoundingClientRect().width >= 44))));
      // 补一句 on the first page
      await page.locator(".mem-append button.mem-page-preview").first().tap();
      await page.waitForSelector("#choose-dialog[open] .mem-append-sheet textarea[data-mem-line]");
      const sheet = await page.locator("#choose-dialog[open] .mem-append-sheet").innerText();
      check("I a page opens the same 补一句 sheet (给这一页添一句话 · 这一页不导入)", /给这一页添一句话/.test(sheet) && /这一页不导入/.test(sheet), sheet);
      await page.locator("#choose-dialog[open] textarea[data-mem-line]").fill("合成：河边的风很大");
      await page.locator('#choose-dialog[open] [data-action="memory-append-line"]').tap();
      await wait(page, 500);
      check("I the line shows on its page in the preview", /合成：河边的风很大/.test(await page.locator(".mem-append .mem-page-preview").first().innerText()));
      check("I nothing written yet (the journal is as it was)", fingerprint(await stored(page)) === fingerprint(s0));
      // 这一页不导入 on the last page
      await page.locator(".mem-append .mem-day:not(.mem-append-out) button.mem-page-preview").last().tap();
      await page.waitForSelector('#choose-dialog[open] [data-action="memory-append-drop"]');
      await page.locator('#choose-dialog[open] [data-action="memory-append-drop"]').tap();
      await wait(page, 500);
      const kept = await page.locator(".mem-append .mem-day:not(.mem-append-out) .mem-page-preview").count();
      const out = await page.locator(".mem-append .mem-append-out .mem-page-preview").count();
      check(`I 这一页不导入: ${kept} pages to add, 1 listed as left out; the summary says ${kept}`, kept === n - 1 && out === 1 && new RegExp(`${kept} 页`).test(await sumText(page)), await sumText(page));
      // 放回, then out again
      await page.locator(".mem-append .mem-append-out .mem-page-preview").first().tap();
      await page.waitForSelector('#choose-dialog[open] [data-action="memory-append-keep"]');
      await page.locator('#choose-dialog[open] [data-action="memory-append-keep"]').tap();
      await wait(page, 500);
      check("I 放回: every page is back, none left out", (await page.locator(".mem-append .mem-day:not(.mem-append-out) .mem-page-preview").count()) === n && !(await page.locator(".mem-append .mem-append-out").count()));
      check("I the line stayed on its page after the preview was made again", /合成：河边的风很大/.test(await page.locator(".mem-append .mem-page-preview").first().innerText()));
      await page.locator(".mem-append .mem-day:not(.mem-append-out) button.mem-page-preview").last().tap();
      await page.locator('#choose-dialog[open] [data-action="memory-append-drop"]').tap();
      await wait(page, 500);
      await confirmBtn(page).tap();
      await page.waitForFunction(() => !document.querySelector(".mem-append"), null, { timeout: 30000 }).catch(() => null);
      await wait(page, 1000);
      const s1 = await stored(page);
      const fresh = freshPages(s1, ids0);
      check(`I 确认导入: exactly the ${n - 1} kept pages are added to the journal`, fresh.length === n - 1 && fresh.every((p) => p.m.bookId === BOOKS.A.id), String(fresh.length));
      check("I the line is on its page in the journal", fresh.some((p) => p.m.title === "合成：河边的风很大"), JSON.stringify(fresh.map((p) => p.m.title)));
      const used = new Set(refsOf(fresh.map((p) => p.m)));
      const added = (await mediaIds(page)).filter((x) => !media0.includes(x));
      check("I the files of the page left out are removed (only the added pages' files remain)", added.every((x) => used.has(x)) && added.length === used.size, `${added.length} files, ${used.size} used`);
      check("I the journal's own pages are unchanged", fingerprint({ ...s1, books: s0.books }, new Set(fresh.map((p) => p.m.id))) === fingerprint(s0));
      check("I no page errors", !errors.length, errors.join(" | "));
      await context.close();
    } catch (e) {
      check("I stopped: " + e.message.split("\n")[0], false);
    }

  // ---- E · English copy ----
  if (want("E"))
    try {
      const { context, page, errors } = await open(browser, { lang: "en" });
      const card = await page.locator(".memory-hero").innerText();
      check("E Home: MULTI-DAY IMPORT · Turn your memories into pages · Import Memories", /MULTI-DAY IMPORT/i.test(card) && (await page.locator("#mh-title").innerText()).trim() === "Turn your memories into pages" && (await page.locator(".memory-hero .mh-go").innerText()).trim() === "Import Memories", card);
      await toMode(page);
      const mode = await page.locator(".mem-start").innerText();
      check("E Where would you like to add your memories? · Create a New Journal · Add to an Existing Journal", /Multi-day Import/.test(mode) && /Where would you like to add your memories\?/.test(mode) && /Create a New Journal/.test(mode) && /Add to an Existing Journal/.test(mode) && !/[一-鿿]/.test(mode), mode);
      check("E no page errors", !errors.length, errors.join(" | "));
      await context.close();
      const zh = await open(browser);
      check("E Chinese stays 多日导入", (await zh.page.locator(".memory-hero .v9-kicker").innerText()).trim() === "多日导入");
      await zh.context.close();
    } catch (e) {
      check("E stopped: " + e.message.split("\n")[0], false);
    }

  // ---- P / N · the reader's 整本书做成 PDF; the count; None and the file ----
  const pdfOf = async (page) => {
    const [d] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), page.locator('.cs-sheet [data-action="share-pdf"]').first().click()]).catch(async (e) => {
      if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
      console.log("  · toast: " + (await page.locator(".toast").allInnerTexts().catch(() => [])).join(" | "));
      throw e;
    });
    const bytes = fs.readFileSync(await d.path());
    const text = bytes.toString("latin1");
    return { name: d.suggestedFilename(), pages: Number((/\/Type \/Pages \/Count (\d+)/.exec(text) || [])[1] || 0), producer: /\/Producer/.test(text) };
  };
  if (want("P") || want("N"))
    try {
      const { context, page, errors } = await open(browser);
      // the reader of journal A, on its first page; ⋯ → 整本书做成 PDF
      await fire(page, "reader-open", { book: BOOKS.A.id });
      await page.waitForSelector(".reader-page", { timeout: 15000 });
      await wait(page, 500);
      await fire(page, "reader-more");
      await page.waitForSelector('#choose-dialog[open] [data-action="book-share"]');
      await page.locator('#choose-dialog[open] [data-action="book-share"]').click();
      await page.waitForSelector("#choose-dialog[open] .cs-sheet");
      await wait(page, 400);
      const pressed = await page.locator('.cs-sheet [data-action="share-out"][aria-pressed="true"]').getAttribute("data-out");
      check("P 整本书做成 PDF opens 分享与创作 with PDF chosen (SB-R10-10)", pressed === "pdf" && (await page.locator('.cs-sheet [data-action="share-pdf"]').count()) === 1, pressed);
      const label = (await page.locator('.cs-sheet [data-action="share-pdf"]').first().innerText()).trim();
      const pagesA = (await stored(page)).entries.flatMap((e) => (e.moments || []).filter((m) => m.bookId === BOOKS.A.id)).length;
      check(`P the button says the file's pages, the cover included: 共 ${pagesA + 1} 页（含封面） (SB-R10-13)`, label.includes(`共 ${pagesA + 1} 页（含封面）`), label);
      if (want("N")) {
        // (this emulated phone offers the system share sheet, which never
        // answers headless: the file is saved as a download instead)
        await page.evaluate(() => Object.defineProperty(navigator, "canShare", { value: () => false, configurable: true }));
        await page.evaluate(() => localStorage.setItem("little-days.brand-mark", "none"));
        const none = await pdfOf(page);
        check(`P the PDF has as many pages as the button said (${pagesA + 1})`, none.pages === pagesA + 1, String(none.pages));
        check("N None: the file is named after the journal (no Capiday), no Producer line (SB-R10-12)", !/capiday/i.test(none.name) && !none.producer, JSON.stringify(none));
        await page.keyboard.press("Escape").catch(() => {});
        await wait(page, 300);
        await page.evaluate(() => localStorage.setItem("little-days.brand-mark", "logo"));
        await fire(page, "book-share", { book: BOOKS.A.id, out: "pdf" });
        await page.waitForSelector("#choose-dialog[open] .cs-sheet");
        const logo = await pdfOf(page);
        check("N Logo: Capiday-… and the Producer line, as before", /^Capiday-/.test(logo.name) && logo.producer, JSON.stringify(logo));
      }
      check("P/N no page errors", !errors.length, errors.join(" | "));
      await context.close();
    } catch (e) {
      check("P/N stopped: " + e.message.split("\n")[0], false);
    }

  await browser.close();
  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    for (const f of failures) console.log(" - " + f);
    process.exitCode = 1;
  }
})();
