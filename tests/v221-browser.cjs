// V10.116 · QA round 3 (2026-12-05). Chromium, synthetic data only.
//  A · CAP-118 (P0): with 首页隐藏今天的内容 on, the drafts card on Home shows
//      no words of a draft, only how many there are
//  B · CAP-082 / CAP-078 / CAP-128 / CAP-129: a long 写一句 in pages — words
//      added to page 2, then A+ twice on page 3: one tap of 接到下一页 leaves
//      every page inside the paper, every word kept in order; one 撤销 per step
//  C · CAP-089: 随手写 with 120 and 200 characters does not say 放不下;
//      the words start near the top (an empty name line is small)
//  D · CAP-127: a finished day changed in the Studio says 有修改，还没点完成
//  E · CAP-136: deleting a page asks with a red 删除, both answers the same size
//  F · CAP-141: two stickers tapped in the sheet are two stickers, apart
//  G · CAP-135: controls hidden in the reader, a tap at the top brings them back
//      and does not turn the page; no page errors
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
const PARA = "今天的风很轻，街角的面包店飘出黄油的香味，我在路边站了好一会儿。";
const squash = (s) => String(s || "").replace(/\s+/g, "");

async function boot(browser, { lang = "zh-CN", width = 390, height = 844, seed = null } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript((l) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    localStorage.setItem("little-days.language", l);
    localStorage.setItem("test.keepJot", "1");
    localStorage.setItem("little-days.with-samples", "0");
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
// Every page of the Studio: its words' length and whether they run past the paper.
async function studioPages(page) {
  return page.evaluate(async () => {
    const out = [];
    const ids = [...new Set([...document.querySelectorAll('[data-action="select-moment"]')].map((b) => b.dataset.moment))].filter(Boolean);
    for (const id of ids) {
      document.querySelector(`[data-action="select-moment"][data-moment="${id}"]`).click();
      await new Promise((r) => setTimeout(r, 250));
      const c = document.querySelector("#journal-canvas");
      const el = c.querySelector('.layer-text[data-bind="title"]') || c.querySelector(".canvas-body");
      if (!el) continue;
      const cr = c.getBoundingClientRect(),
        r = el.getBoundingClientRect();
      out.push({ id, n: el.textContent.length, over: r.bottom > cr.bottom + 3 || r.top < cr.top - 3 });
    }
    return out;
  });
}
const pick = async (page, n) => {
  const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-action="select-moment"]')].map((b) => b.dataset.moment))]);
  await page.click(`[data-action="select-moment"][data-moment="${ids[n]}"]`);
  await wait(page, 400);
};

async function partA(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const d = new Date(); d.setDate(d.getDate() - 2);
    const date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    s.drafts = s.drafts || {};
    s.drafts[date] = { id: "e-draft", date, title: "", body: "", bookId: "daily", layers: [], media: [], isDemo: false, status: "draft", moments: [{ id: "m-d", time: "21:00", title: "", body: "今天下午去医院给老伴拿药", layoutTemplate: "text", layers: [], media: [], bookId: "daily" }] };
    localStorage.setItem("little-days.v1", JSON.stringify(s));
    localStorage.setItem("little-days.hide-today", "1");`);
  const { context, page, errors } = await boot(browser, { seed });
  await wait(page, 600);
  const home = await page.locator(".home-drafts").innerText().catch(() => "");
  check("A: CAP-118 · the drafts card is on Home", home.length > 0, home);
  check("A: CAP-118 · with 首页隐藏今天 on it names no words of the draft", !/医院|老伴|拿药/.test(home), home);
  await page.evaluate(() => localStorage.setItem("little-days.hide-today", "0"));
  await page.reload();
  await page.waitForSelector(".hero");
  await wait(page, 600);
  check("A: switched off, the card shows the draft again", /医院/.test(await page.locator(".home-drafts").innerText().catch(() => "")));
  check("A: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

async function partB(browser) {
  const { context, page, errors } = await boot(browser);
  const LONG = Array.from({ length: 26 }, (_, i) => `【${i + 1}】${PARA}`).join("");
  await fire(page, "today-write");
  await page.waitForSelector("#jot-text");
  await page.fill("#jot-text", LONG);
  await wait(page);
  await page.click('[data-action="jot-save"]');
  await wait(page, 800);
  const bp = page.locator('#choose-dialog[open] .bp-book[data-book="daily"]');
  if (await bp.count()) {
    await bp.first().click();
    await wait(page, 800);
  }
  await fire(page, "open-day", { date: today() });
  await wait(page, 800);
  await page.locator('[data-action="read-edit"]').first().click();
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  check("B: CAP-126 · the Studio's top bar names the day, not the first lines", !/【1】/.test(await page.locator("[data-studio-title]").innerText()));
  // Words added at the end of page 2, then 接到下一页.
  for (const add of [61, 150]) {
    await pick(page, 2);
    const L = page.locator('#journal-canvas .layer-text[data-bind="title"]');
    await L.click();
    await wait(page);
    await L.click().catch(() => {});
    await wait(page);
    await page.keyboard.press("End");
    await page.keyboard.insertText("加字" + "这是新增的一句话用来测试。".repeat(12).slice(0, add));
    await wait(page, 600);
    await page.click("#journal-canvas", { position: { x: 5, y: 5 } }).catch(() => {});
    await wait(page, 800);
    if (await page.locator(".words-over").count()) {
      await page.locator(".words-over").click();
      await wait(page, 2500);
    }
    const all = await studioPages(page);
    check(`B: CAP-082 · after +${add} and one tap, every page is inside the paper`, all.every((p) => !p.over), JSON.stringify(all));
  }
  // A+ twice on page 3: the whole chain takes the size; one tap re-flows it.
  await pick(page, 3);
  const L = page.locator('#journal-canvas .layer-text[data-bind="title"]');
  await L.click();
  await wait(page);
  await L.click();
  await wait(page);
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => document.querySelector('[data-type-size="2"]').click());
    await wait(page, 400);
  }
  await page.click("#journal-canvas", { position: { x: 5, y: 5 } }).catch(() => {});
  await wait(page, 800);
  if (await page.locator(".words-over").count()) {
    await page.locator(".words-over").click();
    await wait(page, 3500);
  }
  const after = await studioPages(page);
  check("B: CAP-082 / CAP-128 · after A+ ×2 and one tap, every page is inside the paper", after.every((p) => !p.over), JSON.stringify(after));
  await page.click('[data-action="save-entry"]');
  await wait(page, 1200);
  const s = await read(page);
  const day = s.entries.find((e) => e.date === today());
  const pages = (day.moments || []).filter((m) => m.layoutTemplate !== "text" || m.title);
  const joined = pages.map((m) => m.title || "").join("");
  check("B: every word kept, in order", squash(joined).startsWith(squash(LONG.slice(0, 60))) && Array.from({ length: 26 }, (_, i) => joined.indexOf(`【${i + 1}】`)).every((at, i, a) => at >= 0 && (!i || at > a[i - 1])), joined.slice(0, 80));
  const fonts = new Set(pages.map((m) => (m.layers || []).find((l) => l.bind === "title")?.fontSize).filter(Boolean));
  check("B: CAP-128 · the pages of one piece of writing have one size", fonts.size === 1, [...fonts].join(","));
  check("B: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

async function partBUndo(browser) {
  const body = Array(5).fill("闹钟响了三次才起来。窗外的天是那种很淡的灰蓝色，楼下早餐铺的蒸汽一阵一阵往上冒。我在阳台站了五分钟，想今天要交的三份稿子，有点慌。").join("\n");
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const d = new Date(); const date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const now = new Date().toISOString();
    s.entries.push({ id: "e-long", date, title: "", body: "", mood: "", bookId: "daily", photo: "", template: "cute", font: "serif", layers: [], media: [], fieldValues: {}, isDemo: false, visibility: "private", status: "completed", updatedAt: now,
      moments: [{ id: "m-long", title: "早晨", time: "08:10", body: ${JSON.stringify(body)}, mood: "", tags: [], layers: [], media: [], collapsed: false, layoutTemplate: "text", template: "minimal", font: "serif", bookId: "daily", visibility: "private", updatedAt: now }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  await fire(page, "open-day", { date: today() });
  await wait(page, 800);
  await page.locator('[data-action="read-edit"]').first().click();
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  const statusOf = () => page.locator("#draft-status .ds-status").innerText().catch(() => "");
  check("D: CAP-127 · a finished day, unchanged, says 已完成", /已完成/.test(await statusOf()), await statusOf());
  await page.waitForSelector(".words-over", { timeout: 4000 }).catch(() => {});
  await page.locator(".words-over").click();
  await wait(page, 1500);
  const snap = () => page.evaluate(() => ({ n: (document.querySelector("#journal-canvas .canvas-body")?.textContent || "").length, fs: getComputedStyle(document.querySelector("#journal-canvas .canvas-body") || document.body).fontSize }));
  const s0 = await snap();
  check("C: CAP-089 · a page that carries on the words has no name line", !(await page.locator("#journal-canvas .canvas-title").count()));
  await page.click("#journal-canvas .canvas-body");
  await page.keyboard.press("Control+End");
  await page.keyboard.insertText("打字".repeat(20));
  await wait(page, 500);
  const s1 = await snap();
  await page.evaluate(() => document.querySelector('[data-type-size="2"]').click());
  await wait(page, 400);
  const s2 = await snap();
  await page.evaluate(() => document.querySelector('[data-type-size="2"]').click());
  await wait(page, 400);
  const undo = async () => {
    await page.evaluate(() => document.querySelector('[data-action="undo"]').click());
    await wait(page, 500);
    return snap();
  };
  const u1 = await undo();
  const u2 = await undo();
  const u3 = await undo();
  check("B: CAP-129 · 撤销 takes back A+, A+, then the typing — one step each", u1.fs === s2.fs && u2.fs === s1.fs && u2.n === s1.n && u3.n === s0.n, JSON.stringify({ s0, s1, s2, u1, u2, u3 }));
  check("D: CAP-127 · changed and not finished, the Studio says so", /有修改/.test(await statusOf()), await statusOf());
  check("B/C/D: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

async function partC(browser) {
  const { context, page, errors } = await boot(browser);
  await page.locator("[data-action=nav]", { hasText: "创作" }).click();
  await wait(page, 900);
  await page.locator('[data-action=quick-way]', { hasText: "随手写" }).click();
  await wait(page);
  await page.locator('[data-action=quick-start]').click();
  await page.waitForSelector("#journal-canvas .canvas-body");
  await wait(page, 1200);
  const skip = page.getByText("跳过", { exact: true });
  if (await skip.isVisible().catch(() => false)) await skip.click();
  const P = "周末去了城西的旧书店，老板推荐了一本讲植物的小书。我坐在窗边翻了一下午，外面下着小雨，店里很安静。回家的路上买了两个热乎乎的烤红薯。";
  for (const n of [120, 200]) {
    await page.evaluate(() => {
      const b = document.querySelector("#journal-canvas .canvas-body");
      b.focus();
      document.getSelection().selectAllChildren(b);
    });
    await page.keyboard.insertText(P.repeat(5).slice(0, n));
    await wait(page, 900);
    const info = await page.evaluate(() => {
      const c = document.querySelector("#journal-canvas");
      const b = c.querySelector(".canvas-body");
      return { over: Boolean(document.querySelector(".words-over")), top: (b.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.getBoundingClientRect().height };
    });
    check(`C: CAP-089 · 随手写 ${n} 字: no 放不下, the words start near the top`, !info.over && info.top < 0.2, JSON.stringify(info));
  }
  // E · deleting a page asks in red, both answers the same size.
  await page.click("#journal-canvas", { position: { x: 5, y: 5 } }).catch(() => {});
  await wait(page, 400);
  const m = await page.evaluate(() => [...document.querySelectorAll('[data-action="select-moment"]')].map((b) => b.dataset.moment).filter(Boolean)[0]);
  await fire(page, "page-remove", { moment: m });
  await wait(page, 500);
  if (await page.locator("#confirm-dialog[open]").count()) {
    const look = await page.evaluate(() => {
      const ok = document.querySelector("#confirm-ok"),
        no = document.querySelector("#confirm-cancel");
      return { danger: ok.classList.contains("danger"), same: Math.abs(ok.getBoundingClientRect().width - no.getBoundingClientRect().width) < 2, h: Math.round(no.getBoundingClientRect().height), text: document.querySelector("#confirm-message").textContent };
    });
    check("E: CAP-136 · 删除 is red, 取消 is as large, 30 天 is said", look.danger && look.same && look.h >= 44 && /30 天/.test(look.text), JSON.stringify(look));
    await page.click("#confirm-cancel");
    await wait(page, 300);
  } else check("E: CAP-136 · deleting a page with words asks first", false, "no dialog");
  // F · two stickers from the sheet: both kept, apart.
  await page.click("#journal-canvas", { position: { x: 5, y: 5 } }).catch(() => {});
  await wait(page, 300);
  const assets = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-action="asset-sticker"]')].map((b) => b.dataset.sticker))]);
  if (!assets.length) {
    await fire(page, "tool", { tool: "stickers" });
    await wait(page, 500);
  }
  const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-action="asset-sticker"]')].map((b) => b.dataset.sticker))].slice(0, 2));
  for (const sticker of ids) {
    await fire(page, "asset-sticker", { sticker });
    await wait(page, 400);
  }
  const placed = await page.evaluate(() => [...document.querySelectorAll("#journal-canvas .layer")].filter((el) => el.querySelector("img") && !el.classList.contains("text-layer")).map((el) => el.getBoundingClientRect()).map((r) => [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]));
  check("F: CAP-141 · two stickers tapped are two stickers, not on top of each other", ids.length === 2 && placed.length >= 2 && Math.hypot(placed[0][0] - placed[1][0], placed[0][1] - placed[1][1]) > 30, JSON.stringify({ ids, placed }));
  check("C/E/F: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

async function partG(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    for (const [i, date] of ["2026-11-01", "2026-11-02", "2026-11-03"].entries())
      s.entries.push({ id: "e-r" + i, date, title: "", body: "", bookId: "daily", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
        moments: [{ id: "m-r" + i, time: "09:00", title: "第" + (i + 1) + "天", body: "一句话。", layoutTemplate: "text", layers: [], media: [], bookId: "daily" }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));
    localStorage.setItem("little-days.reader-controls", "0");`);
  const { context, page, errors } = await boot(browser, { seed });
  await fire(page, "reader-open", { book: "daily", at: "cover" });
  await page.waitForSelector(".reader");
  await wait(page, 600);
  await fire(page, "flip", { dir: "1" });
  await wait(page, 600);
  const count = () => page.locator(".reader-count").innerText().catch(() => "");
  const before = await count();
  // Hide the controls (a tap in the middle), then tap where ‹ 返回 sits.
  await page.evaluate(() => {
    const r = document.querySelector(".reader");
    if (!r.classList.contains("chrome-off")) document.querySelector('[data-action="reader-chrome"]')?.click();
  });
  const hidden = await page.evaluate(() => document.querySelector(".reader").classList.contains("chrome-off"));
  if (!hidden) {
    const stage = await page.locator("[data-reader-stage]").boundingBox();
    await page.mouse.click(stage.x + stage.width / 2, stage.y + stage.height / 2);
    await wait(page, 600);
  }
  const off = await page.evaluate(() => document.querySelector(".reader").classList.contains("chrome-off"));
  if (off) {
    const stage = await page.locator("[data-reader-stage]").boundingBox();
    await page.mouse.click(30, stage.y + 30);
    await wait(page, 600);
    const on = await page.evaluate(() => !document.querySelector(".reader").classList.contains("chrome-off"));
    check("G: CAP-135 · a tap at the top brings the controls back and keeps the page", on && (await count()) === before, `${before} → ${await count()}`);
  } else check("G: CAP-135 · the controls could be hidden for the check", false, "still showing");
  check("G: CAP-139 · the reader's page bar names the page's day", /11月2日|11月1日|11月3日/.test(await page.locator(".reader-date").innerText().catch(() => "")));
  check("G: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    for (const part of [partA, partB, partBUndo, partC, partG]) {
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
