// V10.118 · round 6 (2026-12-06) fixes. Chromium, synthetic data only.
//  A · CAP-158: a text box takes up to 4000 characters. Typing past that
//      keeps exactly 4000, the paper shows only what is stored, and a note
//      says how many did not go in; an emoji at the limit is never cut in
//      half; exactly 4000 says nothing. Kept after reopening. Typing at the
//      start of full words never pushes out their end (QA-C QC-2).
//  B · CAP-189: the Studio's page strip with 11 pages starts at the cover
//      (封 / 1 / 2 are not hidden under 撤销 / 重做) and scrolls to the end.
//  C · CAP-191: a day changed on pages of two journals — the 继续创作 card
//      shows the words of the page it opens (that journal's), not the
//      other journal's.
//  D · CAP-185 / 186: leaving the Studio says where the page went — a new
//      day: kept as a draft in its journal (《我的手帐》), marked 草稿; a 补记
//      page on a finished day: 已收进《我的手帐》.
//  E · QA-C QC-1 / QA-D R1: a 9:16 journal whose pages have a words box of
//      7 lines near the top or the bottom → 整本书风格 → 4:5: every box stays
//      on the paper in the reader; → 1:1 says the words get smaller — warned,
//      or since round 8 (CAP-228 tiers) a plain note when they still read
//      well (both broke in 0.3.0 (14): every box was counted as one line).
// (CAP-172, the font-failure loop, needs a memory story on a year of data:
// checked on the synthetic 陈阿姨 profile and the simulator, see agent.md.)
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

async function boot(browser, { seed = null } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: "zh-CN" });
  await context.addInitScript(() => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    localStorage.setItem("little-days.language", "zh-CN");
    localStorage.setItem("test.keepJot", "1");
    localStorage.setItem("little-days.with-samples", "0");
    window.__toasts = [];
    document.addEventListener("DOMContentLoaded", () => {
      const box = document.querySelector("#toast");
      if (box) new MutationObserver(() => box.textContent && window.__toasts.push(box.textContent)).observe(box, { childList: true, characterData: true, subtree: true });
    });
  });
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

// A · CAP-158
async function partA(browser) {
  const box = (id, date, text) => `s.entries.push({ id: "e-${id}", date: "${date}", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [{ id: "${id}", time: "21:00", title: "夜里", body: "", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", layoutEdited: true, template: "minimal", media: [],
        layers: [{ id: "tb", kind: "text", text: ${JSON.stringify(text)}, x: 50, y: 50, w: 80, scale: 1, rotation: 0, fontSize: 12, color: "#2F2A26", align: "left" }] }] });`;
  const fill = "今天的风很轻，Wind was soft today. ";
  const long = (n) => fill.repeat(Math.ceil(n / fill.length)).slice(0, n);
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    ${box("b1", "2026-11-10", long(3990))}
    ${box("b2", "2026-11-11", long(3999))}
    ${box("b3", "2026-11-12", long(3989))}
    ${box("b4", "2026-11-13", long(3995) )}
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  const stored = (id, date) =>
    page.evaluate(
      ([id, date]) => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        const pick = (e) => (e?.moments || []).find((m) => m.id === id)?.layers?.find((l) => l.id === "tb")?.text;
        const d = pick(s.drafts?.[date]);
        return d ?? pick(s.entries.find((e) => e.date === date)) ?? "";
      },
      [id, date],
    );
  const typeAtEnd = async (id, date, text, atStart = false) => {
    await fire(page, "read-edit", { date, moment: id });
    await page.waitForSelector('#journal-canvas [data-inline-layer="tb"]');
    await wait(page, 800);
    await skipTour(page);
    // (The box is far taller than the screen: tap twice where it shows.)
    const r = await page.locator('#journal-canvas [data-inline-layer="tb"]').boundingBox();
    await page.mouse.dblclick(r.x + 30, Math.max(r.y, 0) + 420);
    await page.evaluate((s) => (window.__atStart = s), atStart);
    await page.evaluate(() => {
      const el = document.querySelector('#journal-canvas [data-inline-layer="tb"]');
      el.focus();
      const r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(!!window.__atStart);
      getSelection().removeAllRanges();
      getSelection().addRange(r);
    });
    await toasts(page);
    await page.keyboard.insertText(text);
    await wait(page, 500);
    // Round 7 (Founder, 2026-12-07): words past the limit are stopped before
    // they go in; more than there is room for is asked about first. The
    // tests below answer 只放前 N 个字 (what round 6 did by itself).
    const ask = (await page.locator("#confirm-dialog[open]").count()) ? await page.locator("#confirm-message").innerText() : "";
    if (ask) await page.locator("#confirm-ok").click();
    await wait(page, 1200);
    return {
      shown: await page.evaluate(() => document.querySelector('#journal-canvas [data-inline-layer="tb"]').innerText.replace(/\n$/, "")),
      notes: await toasts(page),
      ask,
    };
  };
  const lone = (s) => /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(s);

  // 3990 + 20 typed → 4000 kept, 10 not, said so.
  const a = await typeAtEnd("b1", "2026-11-10", "一二三四五六七八九十ABCDEFGHIJ");
  const a1 = await stored("b1", "2026-11-10");
  check("A: 3990 + 20 typed: exactly 4000 kept", a1.length === 4000, String(a1.length));
  check("A: the paper shows only what is kept (no 4010 on screen)", a.shown.length === 4000 && a.shown === a1, `${a.shown.length}`);
  // Round 7 change (was: "a note says 10 characters did not go in" after they
  // were cut). Founder 2026-12-07: stop before they go in — asked first, with
  // the count, the limit and the room; nothing went in until answered (v227 F).
  check("A: asked first: 20 to paste, up to 4,000, room for 10", /20/.test(a.ask) && /4,000/.test(a.ask) && /10/.test(a.ask), JSON.stringify(a.ask));
  // QA-E: after words were left out, the 看全文 button no longer says 字都在.
  await wait(page, 600);
  const overText = await page.evaluate(() => document.querySelector(".words-over")?.textContent || "");
  check("A: QA-E · after the cut, the 看全文 button does not say 字都在", /看全文/.test(overText) && !/字都在/.test(overText), JSON.stringify(overText));
  await fire(page, "save-entry");
  await wait(page, 1200);
  if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-dialog[open] #confirm-cancel").click();
  await wait(page, 600);
  await page.reload();
  await page.waitForSelector(".hero");
  check("A: and after 完成 + reopening, still 4000 and the same words", (await stored("b1", "2026-11-10")) === a1);

  // 3999 + an emoji (two code units) → never half an emoji.
  const b = await typeAtEnd("b2", "2026-11-11", "😀🌼");
  const b1 = await stored("b2", "2026-11-11");
  check("A: an emoji at the limit is not cut in half (no lone surrogate)", !lone(b1) && !lone(b.shown), `${b1.length} ${JSON.stringify(b1.slice(-3))}`);
  // Round 7 change (was: the note "还有 N 个字没放进来" after the cut): no whole
  // character fits, so nothing goes in and the box says it is full.
  check("A: 3999 + emoji keeps the 3999 and says nothing went in", b1.length === 3999 && !b.ask && b.notes.some((n) => /写满/.test(n) && /没有放进来/.test(n)), `${b1.length} ${JSON.stringify(b.notes)}`);
  await fire(page, "studio-back");
  await wait(page, 1500);

  // exactly 4000: nothing said.
  const c = await typeAtEnd("b3", "2026-11-12", "中文English🙂");
  const c1 = await stored("b3", "2026-11-12");
  check("A: exactly up to 4000 (中文 + English + emoji): all kept, no note", c1.length === 4000 && c1.endsWith("中文English🙂") && !c.notes.some((n) => /还有/.test(n)), `${c1.length} ${JSON.stringify(c.notes)}`);
  await fire(page, "studio-back");
  await wait(page, 1500);

  // QA-C QC-2: 3995 written, 13 typed at the very start → the end of what
  // was written stays; only 5 of the 13 go in, at the start.
  const before = await stored("b4", "2026-11-13");
  const d = await typeAtEnd("b4", "2026-11-13", "开头加上十三个字一二三四五", true);
  const d1 = await stored("b4", "2026-11-13");
  check("A: QC-2 · typing at the start never pushes out the end of what was written", d1.length === 4000 && d1.endsWith(before) && d1.startsWith("开头加上十"), `${d1.length} start ${JSON.stringify(d1.slice(0, 8))} end ok ${d1.endsWith(before)}`);
  // Round 7 change (was: a note "还有 8 个字" after the cut): asked first (13, room 5).
  check("A: QC-2 · the paper shows the same, and it asked first (13 to put in, room for 5)", d.shown === d1 && /13/.test(d.ask) && /5/.test(d.ask), JSON.stringify(d.ask));
  check("A: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// B · CAP-189
async function partB(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    const moments = Array.from({ length: 11 }, (_, i) => ({ id: "m" + i, time: "10:" + String(i).padStart(2, "0"), title: "第" + (i + 1) + "页", body: "一些字。", bookId: "daily", tags: [], mood: "", font: "serif", layers: [], media: [], template: "minimal" }));
    s.entries.push({ id: "e189", date: "2026-11-21", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now, moments });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  await fire(page, "read-edit", { date: "2026-11-21", moment: "m0" });
  await page.waitForSelector(".stage-bar .chapter-chips");
  await wait(page, 1200);
  await skipTour(page);
  const strip = () =>
    page.evaluate(() => {
      const c = document.querySelector(".stage-bar .chapter-chips");
      const r = c.getBoundingClientRect();
      const kids = [...c.children].filter((k) => k.getBoundingClientRect().width > 0);
      const tools = [...document.querySelectorAll(".stage-bar > *")].filter((x) => !x.contains(c)).map((x) => x.getBoundingClientRect().right);
      return { left: r.left, right: r.right, first: kids[0].getBoundingClientRect().left, last: kids[kids.length - 1].getBoundingClientRect().right, scroll: c.scrollWidth - c.clientWidth, toolsRight: Math.max(0, ...tools) };
    });
  const s0 = await strip();
  check("B: the cover chip is in sight, right of 撤销 / 重做", s0.first >= s0.left - 0.5 && s0.first >= s0.toolsRight - 0.5, JSON.stringify(s0));
  check("B: 11 pages: the strip can scroll", s0.scroll > 0, JSON.stringify(s0));
  await page.locator(".stage-bar .chapter-chips").evaluate((el) => (el.scrollLeft = el.scrollWidth));
  await wait(page);
  const s1 = await strip();
  check("B: scrolled to the end, the last chip (＋) is in sight", s1.last <= s1.right + 0.5, JSON.stringify(s1));
  check("B: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// C · CAP-191
async function partC(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    const daily = s.books.find((b) => b.id === "daily");
    s.books.push({ ...structuredClone(daily), id: "trip", title: "旅行手帐", memory: undefined });
    const date = "2026-11-25";
    const page = (id, book, title, body, extra = {}) => ({ id, time: "10:00", title, body, bookId: book, tags: [], mood: "", font: "serif", template: "minimal", layers: [], media: [], ...extra });
    const saved = { id: "e191", date, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [page("d1", "daily", "早饭", "日常这页的字"), page("t1", "trip", "海边", "旅行这页的字")] };
    s.entries.push(saved);
    const draft = structuredClone(saved);
    draft.moments[0].body = "日常这页改过的字";
    draft.moments[1].layers = [{ id: "st", kind: "sticker", text: "🌼", x: 80, y: 20, scale: 1, rotation: 0 }];
    s.drafts = { ...(s.drafts || {}), [date]: draft };
    localStorage.setItem("little-days.v1", JSON.stringify(s));
    localStorage.setItem("little-days.draft-page", JSON.stringify({ date, moment: "t1" }));
    localStorage.setItem("little-days.day-draft-at", JSON.stringify({ [date]: now }));`);
  const { context, page, errors } = await boot(browser, { seed });
  const card = await page.evaluate(() => {
    const b = document.querySelector('.home-drafts [data-action="draft-continue"]');
    return b ? { moment: b.dataset.moment, line: b.querySelector(".hd-line")?.textContent || "", meta: b.querySelector(".hd-meta")?.textContent || "" } : null;
  });
  check("C: 继续创作 opens the page worked on last (旅行手帐's)", card?.moment === "t1", JSON.stringify(card));
  check("C: its words are that page's (旅行), not the other journal's", card && /旅行这页的字|海边/.test(card.line) && !/日常/.test(card.line), JSON.stringify(card));
  check("C: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// D · CAP-185 / CAP-186
async function partD(browser) {
  const date = today();
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    s.entries.push({ id: "e186", date: "2026-11-26", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [{ id: "k1", time: "09:00", title: "早上", body: "已经写好的一页", bookId: "daily", tags: [], mood: "", font: "serif", template: "minimal", layers: [], media: [] }] });
    s.entries = s.entries.filter((e) => e.date !== "${date}" || e.isDemo);
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  // A new day, left with 返回: a draft, kept in 《日常》.
  await page.locator("[data-action=nav]", { hasText: "创作" }).click();
  await wait(page, 900);
  await page.locator("[data-action=quick-way]", { hasText: "随手写" }).click();
  await wait(page);
  await page.locator("[data-action=quick-start]").click();
  await page.waitForSelector("#journal-canvas .canvas-title");
  await wait(page, 1000);
  await skipTour(page);
  await page.evaluate(() => document.querySelector("#journal-canvas .canvas-title").focus());
  await page.keyboard.insertText("下午的咖啡");
  await wait(page, 900);
  await toasts(page);
  await fire(page, "studio-back");
  await wait(page, 1500);
  const t1 = await toasts(page);
  check("D: a new day left with 返回 says: a draft, in 《我的手帐》, marked 草稿", t1.some((n) => /已保存为草稿/.test(n) && /《我的手帐》/.test(n) && /「草稿」/.test(n)), JSON.stringify(t1));
  // A finished day, one more page added, left with 返回: 已收进《日常》.
  // (CAP-185: 补记 — one more page on a day already in the journal.)
  await fire(page, "quick-moment", { date: "2026-11-26" });
  await page.waitForSelector("#journal-canvas .canvas-title");
  await wait(page, 1000);
  await skipTour(page);
  await page.evaluate(() => document.querySelector("#journal-canvas .canvas-title").focus());
  await page.keyboard.insertText("晚上又写一页");
  await wait(page, 900);
  await toasts(page);
  await fire(page, "studio-back");
  await wait(page, 1500);
  const t2 = await toasts(page);
  const pages = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).entries.find((e) => e.date === "2026-11-26")?.moments?.length || 0);
  check("D: a page added to a finished day says 已收进《我的手帐》", t2.some((n) => /修改已保存/.test(n) && /已收进《我的手帐》/.test(n)), `${JSON.stringify(t2)} pages=${pages}`);
  check("D: and it is in the journal (2 pages)", pages === 2, String(pages));
  check("D: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// E · QA-C QC-1 / QA-D R1 (adapted from QA-D's probe)
async function partE(browser, o = { tag: "E", lines: Array.from({ length: 7 }, (_, i) => `第${i + 1}行 今天在路上走了很久`).join("\n"), size: 14, w: 80, ys: [84, 14, 50, 15, 85] }) {
  const LINES = o.lines;
  const seed = new Function("A", `
    const [LINES, O] = A;
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const base = s.books.find((b) => !b.memory) || s.books[0];
    const book = { ...structuredClone(base), id: "tb", title: "比例探针本", description: "", pageRatio: "9:16" };
    for (const k of ["bookStyle", "pageOrder", "customOrder", "memory", "stories"]) delete book[k];
    s.books = s.books.filter((b) => b.id !== "tb").concat(book);
    const words = (id, y) => ({ id, kind: "text", text: LINES, x: 50, y, w: O.w, scale: 1, rotation: 0, fontId: "serif", fontSize: O.size, color: "#2F2A26", align: "left", weight: O.weight || 400, spacing: 0 });
    const photo = (id, y) => ({ id, kind: "photo", text: "latte-art", mediaRef: "photo:latte-art", x: 50, y, w: 70, h: 30, scale: 1, rotation: 0, frame: "bare", crop: { x: 50, y: 50, zoom: 1 }, aspect: 0.8 });
    const Y = O.ys;
    const pages = [["low", [photo("pl", 35), words("tl", Y[0])]], ["high", [words("th", Y[1]), photo("ph", 60)]], ["mid", [words("tm", Y[2])]], ["both", [words("tb1", Y[3]), words("tb2", Y[4])]]];
    pages.forEach(([id, layers], i) => {
      const date = "2025-04-0" + (i + 1);
      const m = { id: "rp-" + id, time: "09:00", title: "", body: "", bookId: "tb", template: "minimal", font: "serif", media: [], layoutTemplate: "scrapbook", layoutEdited: true, layers, pageRatio: "9:16" };
      s.entries.push({ id: "rpday-" + date, date, title: "", body: "", mood: "", bookId: "tb", photo: "", template: "minimal", font: "serif", layers: [], media: [], moments: [m], fieldValues: {}, isDemo: false, updatedAt: new Date().toISOString() });
    });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser);
  await page.evaluate(() => localStorage.setItem("little-days.reader-controls", "always"));
  await page.evaluate(seed, [LINES, o]);
  await page.reload();
  await page.waitForSelector(".hero");
  const measure = async () => {
    await fire(page, "reader-open", { book: "tb" });
    await page.waitForSelector("#phone.in-reader");
    await wait(page, 600);
    for (let k = 0; k < 10; k++) {
      const prev = page.locator('.reader-nav [data-action="flip"][data-dir="-1"]');
      if (!(await prev.count()) || (await prev.isDisabled())) break;
      await prev.click();
      await wait(page, 250);
    }
    const over = [];
    let seen = 0;
    for (let i = 0; i < 8; i++) {
      const one = await page.evaluate(() => {
        const c = [...document.querySelectorAll(".reader .flip-page .journal-canvas")].find((x) => x.offsetParent && x.getBoundingClientRect().width > 50);
        if (!c) return null;
        const r = c.getBoundingClientRect();
        return [...c.querySelectorAll(".text-layer")].map((el) => {
          const b = el.getBoundingClientRect();
          return { id: el.querySelector("[data-inline-layer]")?.dataset.inlineLayer, top: Math.round(r.top - b.top), bottom: Math.round(b.bottom - r.bottom) };
        });
      });
      if (one?.length) {
        seen += one.length;
        for (const t of one) if (t.top > 1 || t.bottom > 1) over.push(t);
      }
      const next = page.locator('.reader-nav [data-action="flip"][data-dir="1"]');
      if (!(await next.count()) || (await next.isDisabled())) break;
      await next.click();
      await wait(page, 300);
    }
    await page.locator('[data-action="reader-back"]').first().click().catch(() => {});
    await wait(page, 500);
    return { over, seen };
  };
  const start = await measure();
  check(`${o.tag}: in 9:16 every words box is on the paper (the test pages are sound)`, start.seen >= 5 && !start.over.length, JSON.stringify(start));
  const toRatio = async (to, apply) => {
    await fire(page, "book-style-open", { book: "tb" });
    await page.waitForSelector("#choose-dialog[open] .bs-sheet");
    await page.locator(`.bs-ratio [data-value="${to}"]`).click();
    await wait(page, 400);
    let unsafe = (await page.locator(".bs-unsafe").count()) ? await page.locator(".bs-unsafe").innerText() : "";
    // Round 8 (CAP-228 tiers): words that get smaller but still read well
    // are named in a plain note (bs-smaller) instead of the warning; both
    // count as "these pages' words get smaller" (Build 14 named none).
    if (!apply && (await page.locator(".bs-smaller").count())) unsafe += " | " + (await page.locator(".bs-smaller").innerText());
    // Round 9 (CAP-228): the light (12 – 16 pt) and strong (cut / lost) rows name pages too.
    for (const sel of [".bs-light", ".bs-blocked"]) if (!apply && (await page.locator(sel).count())) unsafe += " | " + (await page.locator(sel).innerText());
    if (!apply) {
      await page.evaluate(() => document.querySelector("#choose-dialog")?.close());
      return unsafe;
    }
    await page.locator("[data-action=bs-apply]").click();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-dialog button.primary").last().click();
    await wait(page, 800);
    return unsafe;
  };
  const square = await toRatio("1:1", false);
  const named = [...square.matchAll(/(\d+) 页/g)].reduce((n, m) => n + Number(m[1]), 0);
  check(`${o.tag}: 9:16 → 1:1 says the words of these pages get smaller (warned, or noted when they still read well)`, named >= 3, square);
  await toRatio("4:5", true);
  const after = await measure();
  check(`${o.tag}: 9:16 → 4:5: every words box of several lines stays on the paper`, after.seen >= 5 && !after.over.length, JSON.stringify(after.over));
  check(`${o.tag}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// F · QA-E (CAP-196 remainder): the same with English words — capitals,
//     "MEMORIES", "WWII" — 3 lines of 18 pt, top edge at about 11% / bottom
//     edge at about 89% of the 9:16 paper. They were counted a line short
//     each and ran above the paper after 9:16 → 4:5.
const partF = (browser) =>
  partE(browser, { tag: "F", lines: Array.from({ length: 3 }, (_, i) => `Mom & me — MEMORIES of WWII museum ${i + 1}`).join("\n"), size: 18, w: 65, weight: 600, ys: [70, 30, 50, 30, 70] });

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const all = { partA, partB, partC, partD, partE, partF };
  try {
    for (const part of process.env.V226_PARTS ? process.env.V226_PARTS.split(",").map((n) => all["part" + n]) : Object.values(all)) {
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
