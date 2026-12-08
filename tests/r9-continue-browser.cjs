// Round 9 · CAP-267 / CAP-268 / CAP-269 (found by the round-8 independent QA,
// QA-L N1–N3). Chromium, synthetic words only. Each part also fails on Build
// 17 (PREVIEW_URL=<a Build 17 copy> shows it).
//  A · CAP-267: 接到下一页 after A+ made many mostly empty pages (290
//      characters at A+ ×4 → 5 pages; pages 2–5 held 35–52 characters, about
//      60 % of each page blank). A page that only carries on the words was
//      laid out again at the usual size, its box came out half above the
//      paper, and the second look cut it again and again. Now: 3 pages, each
//      page but the last well filled, every word inside the paper, in order,
//      and page 1's words start under the date line (A+ had put them on it).
//  B · CAP-268: 撤销 right after 接到下一页 left the Studio on the cover, and
//      完成 from there saved words running past the paper without asking.
//      Now 撤销 comes back to the page (its words, its chip), and 完成 from
//      another page still asks (去那一页接上 → that page's words carry on).
//  C · CAP-269: in English at 375 wide the chips' own words were cut ("See
//      all" could not be seen), and page 1's words started about 100 px
//      lower than in Chinese.
const { chromium } = require("playwright");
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
const today = () => new Date().toLocaleDateString("sv");
async function open(browser, { w = 375, h = 667, lang = "zh-CN" } = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(
    ([lang, day]) => {
      window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
      if (sessionStorage.getItem("r9c")) return;
      sessionStorage.setItem("r9c", "1");
      localStorage.setItem("little-days.language", lang);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("little-days.celebrated", day);
      localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
      localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
    },
    [lang, today()],
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  return { context, page, errors };
}
// 第N句 sentences (Chinese) / SN sentences (English), cut to `n` characters.
const zh = (n) => {
  let s = "",
    i = 1;
  while (s.length < n) s += `第${i}句今天下午我们在小区花园里散步看到落叶`.slice(0, 13 + (i++ % 5)) + "。";
  return s.slice(0, n);
};
const en = (n) => {
  const w = ["we", "walked", "along", "the", "quiet", "river", "and", "watched", "small", "boats", "drift", "past", "old", "bridges"];
  let s = "",
    i = 1;
  while (s.length < n) s += `S${i} ` + w.slice(0, 6 + (i++ % 8)).join(" ") + ". ";
  return s.slice(0, n).trim();
};
async function write(page, text) {
  await page.locator('[data-action="today-write"]').first().click();
  await page.locator("textarea").first().fill(text);
  await page.locator('[data-action="jot-studio"]').click();
  await page.waitForTimeout(2200);
}
// A button by its words or label (the last one shown).
const tap = (page, label) =>
  page.evaluate((label) => {
    const b = [...document.querySelectorAll("button")].filter((x) => x.offsetParent && (x.innerText.trim() === label || x.getAttribute("aria-label") === label)).pop();
    if (!b || b.disabled) return false;
    b.click();
    return true;
  }, label);
async function bigger(page, times) {
  await page.locator('#journal-canvas .layer-text[data-bind="title"]').first().click({ position: { x: 40, y: 30 } });
  await page.waitForTimeout(500);
  await tap(page, "字体");
  await page.waitForTimeout(300);
  for (let i = 0; i < times; i++) {
    await page.locator('button[data-type-size="2"]').last().click();
    await page.waitForTimeout(250);
  }
  await tap(page, "×");
  await page.waitForTimeout(500);
}
// Each page of the day: its words box (top / bottom from the paper's top, characters), the date line, the chip.
async function pages(page) {
  const n = await page.locator('[data-action="select-moment"]').count();
  const out = [];
  for (let i = 0; i < n; i++) {
    await page.locator('[data-action="select-moment"]').nth(i).click();
    await page.waitForTimeout(600);
    out.push(
      await page.evaluate(() => {
        const c = document.querySelector("#journal-canvas");
        const cr = c.getBoundingClientRect();
        const box = [...c.querySelectorAll('.layer-text[data-bind="title"]')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0);
        const words = c.querySelector('.layer-text[data-bind="title"]');
        const r = words?.getBoundingClientRect();
        const lines = [...c.querySelectorAll(".layer-text")].filter((e) => e !== words && !e.closest(".folio-layer") && e.getBoundingClientRect().height > 0).map((e) => Math.round(e.getBoundingClientRect().bottom - cr.top));
        const tops = [...c.querySelectorAll(".layer-text")].filter((e) => e !== words && !e.closest(".folio-layer") && e.getBoundingClientRect().height > 0).map((e) => Math.round(e.getBoundingClientRect().top - cr.top));
        const pt = words ? (parseFloat(getComputedStyle(words).fontSize) * 320) / cr.width : 0;
        return { H: Math.round(cr.height), top: r ? Math.round(r.top - cr.top) : null, bottom: r ? Math.round(r.bottom - cr.top) : null, len: (words?.innerText || "").length, dateBottom: lines.length ? Math.max(...lines) : null, dateTop: tops.length ? Math.min(...tops) : null, pt, chip: !!document.querySelector(".words-over"), boxes: box.length };
      }),
    );
  }
  return out;
}
const shownWords = (page) =>
  page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem("little-days.v1") || "{}").drafts || {};
    const e = Object.values(d)[0] || {};
    return (e.moments || []).map((m) => (m.layers || []).filter((l) => l.kind === "text" && l.bind === "title").map((l) => l.text || "").join("") || m.title || "").join("‖");
  });
const inOrder = (all, marks) => {
  let last = -1;
  for (const x of marks) {
    const k = all.indexOf(x);
    if (k < 0 || k < last) return false;
    last = k;
  }
  return true;
};

async function partA(browser) {
  // A1 · 290 characters, A+ ×4, then the chip.
  {
    const { context, page, errors } = await open(browser);
    const text = zh(290);
    await write(page, text);
    await bigger(page, 4);
    check("A1 A+ ×4 made the words run past the paper (the case)", (await page.locator(".words-over").count()) === 1);
    await page.locator('.words-over[data-action="words-continue"]').click();
    await page.waitForTimeout(2500);
    const ps = await pages(page);
    const fill = ps.filter((p) => p.len > 5);
    check("A1 290 characters at A+ ×4 go over 3 pages, not 5", fill.length === 3, JSON.stringify(fill));
    check("A1 every page but the last holds 90 characters or more (each well filled)", fill.slice(0, -1).every((p) => p.len >= 90), JSON.stringify(fill.map((p) => p.len)));
    check("A1 every page but the last uses most of the paper's height", fill.slice(0, -1).every((p) => p.bottom - p.top >= p.H * 0.7), JSON.stringify(fill.map((p) => [p.top, p.bottom, p.H])));
    check("A1 every page's words inside the paper, no 接到下一页 left", fill.every((p) => p.top >= -2 && p.bottom <= p.H + 2 && !p.chip), JSON.stringify(fill));
    // Round 10 (phase C): 随手写 pages show their date at the bottom (the
    // shared layout); before, the date line was at the top and A+ had put
    // the words on it. Now: the words end above the date.
    check("A1 page 1's words stay clear of its date (at the bottom since round 10)", fill[0].dateTop != null && fill[0].bottom <= fill[0].dateTop, JSON.stringify(fill[0]));
    const marks = (text.match(/第\d+句/g) || []).slice(0, 20);
    check("A1 every sentence kept, in order", inOrder(await shownWords(page), marks));
    check("A1 no page errors", !errors.length, errors.join(" | "));
    await context.close();
  }
  // A2 · 600 characters carried on first, then A+ ×3 on page 1, then the chip again.
  {
    const { context, page, errors } = await open(browser);
    const text = zh(600);
    await write(page, text);
    await page.locator('.words-over[data-action="words-continue"]').click();
    await page.waitForTimeout(2500);
    await page.locator('[data-action="select-moment"]').nth(1).click();
    await page.waitForTimeout(600);
    await bigger(page, 3);
    await page.locator('.words-over[data-action="words-continue"]').click();
    await page.waitForTimeout(3000);
    const fill = (await pages(page)).filter((p) => p.len > 5);
    check("A2 600 characters, carried on, then A+ ×3: 6 pages or fewer (Build 17: 9)", fill.length <= 6, JSON.stringify(fill.map((p) => p.len)));
    check("A2 every page but the last holds 80 characters or more", fill.slice(0, -1).every((p) => p.len >= 80), JSON.stringify(fill.map((p) => p.len)));
    check("A2 every page's words inside the paper, no 接到下一页 left", fill.every((p) => p.top >= -2 && p.bottom <= p.H + 2 && !p.chip), JSON.stringify(fill));
    check("A2 every sentence kept, in order", inOrder(await shownWords(page), (text.match(/第\d+句/g) || []).slice(0, 40)));
    check("A2 no page errors", !errors.length, errors.join(" | "));
    await context.close();
  }
  // A3 · the usual size is unchanged (no A+): 290 characters → 2 pages.
  // Round 10 (phase C): a 随手写 page has its date at the bottom (the shared
  // layout); words that reach it run over too (接到下一页 shows), and are cut
  // above it.
  {
    const { context, page, errors } = await open(browser);
    await write(page, zh(290));
    await page.locator('.words-over[data-action="words-continue"]').click();
    await page.waitForTimeout(2500);
    const fill = (await pages(page)).filter((p) => p.len > 5);
    check("A3 the usual size: 290 characters on 2 pages, as before", fill.length === 2 && fill[0].len >= 200, JSON.stringify(fill.map((p) => p.len)));
    check("A3 every page's words inside the paper and clear of its date, no 接到下一页 left", fill.every((p) => p.top >= -2 && p.bottom <= (p.dateTop ?? p.H + 2) && !p.chip), JSON.stringify(fill));
    check("A3 no page errors", !errors.length, errors.join(" | "));
    await context.close();
  }
}

async function partB(browser) {
  const { context, page, errors } = await open(browser);
  await write(page, zh(600));
  await page.locator('.words-over[data-action="words-continue"]').click();
  await page.waitForTimeout(2500);
  const made = await page.locator('[data-action="select-moment"]').count();
  check("B the words went on to more pages", made >= 3, String(made));
  await page.locator('[data-action="undo"]').click();
  await page.waitForTimeout(1200);
  const after = await page.evaluate(() => ({
    head: document.querySelector(".studio-bar")?.innerText.replace(/\s+/g, " ") || "",
    chip: !!document.querySelector('.words-over[data-action="words-continue"]'),
    active: document.querySelector('.chapter-chip.active, [data-action="select-moment"].active, [aria-current="true"]')?.innerText.trim() || "",
  }));
  check("B 撤销 comes back to page 1 (not the cover)", /第 1 页|Page 1/.test(after.head) && !/封面/.test(after.head), JSON.stringify(after));
  check("B page 1's words run past the paper again (its chip shows)", after.chip, JSON.stringify(after));
  // 完成 from the cover still asks about page 1.
  await page.locator('[data-action="select-moment"]').first().click();
  await page.waitForTimeout(800);
  check("B (the cover is in view, no chip on it)", !(await page.locator(".words-over").count()));
  await page.locator('[data-action="save-entry"]').click();
  await page.waitForTimeout(700);
  const asked = await page.evaluate(() => (document.querySelector("#confirm-dialog[open]") ? document.querySelector("#confirm-message").textContent : ""));
  check("B 完成 from the cover asks about the other page's words", /另一页|一页的字超出纸面|another page/.test(asked), asked);
  if (asked) {
    await page.locator("#confirm-ok").click();
    await page.waitForTimeout(3000);
    const fill = (await pages(page)).filter((p) => p.len > 5);
    check("B 去那一页接上: that page's words carry on, every page inside the paper", fill.length >= 3 && fill.every((p) => p.bottom <= p.H + 2 && !p.chip), JSON.stringify(fill));
    await page.locator('[data-action="save-entry"]').click();
    await page.waitForTimeout(1500);
    check("B then 完成 asks nothing and saves", !(await page.locator("#confirm-dialog[open], #choose-dialog[open]").count()));
  }
  // 直接完成 keeps everything (the person chose it).
  {
    const second = await open(browser);
    await write(second.page, zh(600));
    await second.page.locator('.words-over[data-action="words-continue"]').click();
    await second.page.waitForTimeout(2500);
    await second.page.locator('[data-action="undo"]').click();
    await second.page.waitForTimeout(1000);
    await second.page.locator('[data-action="select-moment"]').first().click();
    await second.page.waitForTimeout(800);
    await second.page.locator('[data-action="save-entry"]').click();
    await second.page.waitForTimeout(700);
    await second.page.locator("#confirm-cancel").click();
    await second.page.waitForTimeout(1500);
    const saved = await second.page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).entries.flatMap((e) => e.moments || []).map((m) => (m.layers || []).filter((l) => l.bind === "title").map((l) => l.text).join("")).join(""));
    check("B 直接完成 saves the page with all its words (nothing lost)", saved.length >= 590, String(saved.length));
    check("B (second Studio) no page errors", !second.errors.length, second.errors.join(" | "));
    await second.context.close();
  }
  check("B no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

async function partC(browser) {
  for (const [w, h] of [
    [375, 667],
    [390, 844],
  ]) {
    const { context, page, errors } = await open(browser, { w, h, lang: "en" });
    await write(page, en(1600));
    const chip = () =>
      page.evaluate(() => {
        const b = document.querySelector(".words-over");
        if (!b) return null;
        const r = b.getBoundingClientRect();
        return { text: b.innerText.replace(/\s+/g, " "), cut: b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1, inside: r.left >= 0 && r.right <= innerWidth };
      });
    const one = await chip();
    check(`C ${w}: "Next page" chip shows all its words`, one && !one.cut && one.inside && /Next page/.test(one.text), JSON.stringify(one));
    await page.locator('.words-over[data-action="words-continue"]').click();
    await page.waitForTimeout(2500);
    const ps = (await pages(page)).filter((p) => p.len > 5);
    check(`C ${w}: page 1's English words start just under the date line (not about 100 px lower)`, ps[0].top - ps[0].dateBottom <= 24, JSON.stringify(ps[0]));
    check(`C ${w}: every page's words inside the paper`, ps.every((p) => p.top >= -2 && p.bottom <= p.H + 2 && !p.chip), JSON.stringify(ps));
    // A free text box taller than the paper: "See all" can be seen.
    await page.locator('[data-action="select-moment"]').nth(1).click();
    await page.waitForTimeout(600);
    await page.locator('[data-action="add-text-layer"]').click();
    await page.waitForTimeout(800);
    await page.keyboard.insertText(en(1600));
    await page.waitForTimeout(400);
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForTimeout(1500);
    const two = await chip();
    check(`C ${w}: the free box's chip shows all its words, "See all" included`, two && !two.cut && two.inside && /See all/.test(two.text), JSON.stringify(two));
    check(`C ${w}: no page errors`, !errors.length, errors.join(" | "));
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  for (const part of [partA, partB, partC]) {
    try {
      await part(browser);
    } catch (e) {
      check(`${part.name} stopped: ` + e.message.split("\n")[0], false);
    }
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
