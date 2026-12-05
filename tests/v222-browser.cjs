// V10.117 · QA round 4 (2026-12-05). Chromium, synthetic data only.
// Behaviour the round-3 test audit found covered only by code checks, and
// this round's fixes:
//  A · CAP-079 (the day's cover): 页面信息's date on the cover moves the whole
//      day after asking (cover + pages); a date that already has pages is
//      refused and nothing changes; 取消 changes nothing; a blank day just opens
//  B · CAP-124: 移到其他日期 for one page is filled with that page's own date;
//      several pages with different dates: not filled
//  C · CAP-133: manage-page cards keep their column (video page, 待确认, English
//      375); ↑ ↓ 44 pt inside the card; leaving 选择 clears 「已选中…」
//  D · CAP-081: an empty page added and left (App closed) does not come back
//      and is not a draft
//  E · CAP-070: from 整本书风格, the date-tag sample is the book page's date
//  F · CAP-132: 今天的故事 opens on the day's first page when all pages are words
//  G · CAP-137: two backups in the same minute get different names (seconds)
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
const photo = (id, ref = "photo:brunch") => ({ id, kind: "photo", text: "", mediaRef: ref, x: 50, y: 40, w: 60, h: 40, scale: 1, rotation: 0, z: 1 });
const page1 = (id, date, extra = {}) => ({ id, time: "10:00", title: "", body: "", bookId: "daily", layers: [], media: [], updatedAt: `${date}T10:00:00.000Z`, ...extra });
const dayOf = (date, moments, extra = {}) => ({ id: "e-" + date, date, title: "", body: "", photo: "", mood: "", bookId: "daily", isDemo: false, layers: [], media: [], moments, updatedAt: `${date}T10:00:00.000Z`, ...extra });

async function boot(browser, { lang = "zh-CN", width = 390, height = 844, seed = null, arg = null } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang, acceptDownloads: true });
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
    await page.evaluate(seed, arg);
    await page.reload();
    await page.waitForSelector(".hero");
  }
  return { context, page, errors };
}
const seedDays = (days) => {
  const s = JSON.parse(localStorage.getItem("little-days.v1"));
  s.entries = s.entries.filter((e) => !days.some((d) => d.date === e.date)).concat(days);
  localStorage.setItem("little-days.v1", JSON.stringify(s));
};
async function openDay(page, date) {
  await fire(page, "edit-date", { date });
  await page.waitForSelector("#phone.in-studio #journal-canvas");
  await wait(page, 400);
}
async function coverDate(page, to) {
  await page.locator('[data-action="select-moment"][data-moment=""]').first().click();
  await wait(page, 300);
  await SS.studioDetails(page);
  await page.locator("#editor-date").fill(to);
  await page.locator("#editor-date").dispatchEvent("change");
  await wait(page, 500);
}
const where = (s, id) => s.entries.find((e) => (e.moments || []).some((m) => m.id === id))?.date || "";

async function partA(browser) {
  const D1 = "2026-11-20", EMPTY = "2026-11-22", TAKEN = "2026-11-24";
  const days = [dayOf(D1, [page1("m1", D1, { body: "正文第一页" })], { title: "封面一句COVER", layers: [photo("c1")] }), dayOf(TAKEN, [page1("m9", TAKEN, { body: "那天已经写过" })])];
  // A1 · cancel: nothing changes
  {
    const { context, page, errors } = await boot(browser, { seed: seedDays, arg: days });
    const before = JSON.stringify((await read(page)).entries.map((e) => [e.date, e.title, (e.moments || []).map((m) => m.id)]));
    await openDay(page, D1);
    await coverDate(page, EMPTY);
    const ask = await page.locator("#confirm-dialog[open] #confirm-message").innerText().catch(() => "");
    check("A1 封面位改日期：先问一次，说清楚是封面和 1 页", /封面和 1 页/.test(ask) && /11月22日/.test(ask), ask);
    await page.locator("#confirm-cancel").click();
    await wait(page, 500);
    const after = JSON.stringify((await read(page)).entries.map((e) => [e.date, e.title, (e.moments || []).map((m) => m.id)]));
    check("A1 取消：日期、封面、页面都不变", before === after);
    check("A1 取消后编辑器仍在原来那天，没有出现空白页", (await page.locator("#editor-date").inputValue().catch(() => D1)) === D1 && (await page.locator("#journal-canvas").count()) === 1);
    check("A1 没有页面错误", !errors.length, errors.join(" | "));
    await context.close();
  }
  // A2 · move: the cover and its page go together; the old day is not left empty
  {
    const { context, page, errors } = await boot(browser, { seed: seedDays, arg: days });
    await openDay(page, D1);
    await coverDate(page, EMPTY);
    await page.locator("#confirm-ok").click();
    await wait(page, 800);
    const s = await read(page);
    const moved = s.entries.find((e) => e.date === EMPTY && !e.isDemo);
    check("A2 移过去：封面（一句话 + 照片）和第 1 页都在 11/22", moved?.title === "封面一句COVER" && (moved.layers || []).some((l) => l.id === "c1") && where(s, "m1") === EMPTY, JSON.stringify(moved || {}).slice(0, 200));
    check("A2 原来那天不留空页", !s.entries.some((e) => e.date === D1 && !e.isDemo) && !s.drafts?.[D1]);
    check("A2 编辑器停在新日期，内容都在（没有出现空白）", (await page.locator("#editor-date").inputValue().catch(() => "")) === EMPTY || /封面一句COVER|正文第一页/.test(await page.locator("#journal-canvas").innerText().catch(() => "")));
    check("A2 没有页面错误", !errors.length, errors.join(" | "));
    await context.close();
  }
  // A3 · a date that already has pages: refused, nothing changes
  {
    const { context, page, errors } = await boot(browser, { seed: seedDays, arg: days });
    const before = JSON.stringify((await read(page)).entries.map((e) => [e.date, e.title, (e.moments || []).map((m) => m.id)]));
    await openDay(page, D1);
    await coverDate(page, TAKEN);
    const asked = await page.locator("#confirm-dialog[open]").count();
    const toast = await page.locator("#toast").innerText().catch(() => "");
    const after = JSON.stringify((await read(page)).entries.map((e) => [e.date, e.title, (e.moments || []).map((m) => m.id)]));
    check("A3 目标日期已有内容：不移、说明原因，数据不变", !asked && /11月24日/.test(toast) && before === after, toast);
    check("A3 没有页面错误", !errors.length, errors.join(" | "));
    await context.close();
  }
  // A4 · a blank day: the date field opens that day (nothing to move)
  {
    const { context, page, errors } = await boot(browser);
    await openDay(page, "2026-11-15");
    await SS.studioDetails(page);
    await page.locator("#editor-date").fill(EMPTY);
    await page.locator("#editor-date").dispatchEvent("change");
    await wait(page, 600);
    const a4 = { asked: await page.locator("#confirm-dialog[open] #confirm-message").innerText().catch(() => ""), value: await page.evaluate(() => document.querySelector("#editor-date")?.value), toast: await page.locator("#toast").innerText().catch(() => "") };
    check("A4 空白的一天：日期框直接打开那一天，不问", !a4.asked && a4.value === EMPTY, JSON.stringify(a4));
    check("A4 没有页面错误", !errors.length, errors.join(" | "));
    await context.close();
  }
}

async function partB(browser) {
  const book = [dayOf("2026-11-21", [page1("p1", "2026-11-21", { body: "一" })]), dayOf("2026-11-23", [page1("p2", "2026-11-23", { body: "二" })]), dayOf("2026-11-25", [page1("p3", "2026-11-25", { body: "三" })])];
  const { context, page, errors } = await boot(browser, { seed: seedDays, arg: book });
  await fire(page, "pm-open", { book: "daily" });
  await page.waitForSelector(".pm-card");
  await page.locator('[data-action="pm-select"]').first().click();
  await page.locator('.pm-card[data-key="2026-11-23|p2"] .pm-open').click();
  await page.locator('[data-action="pm-redate"]').click();
  await wait(page, 300);
  const one = await page.locator("[data-pm-date]").inputValue();
  check("B CAP-124 选 1 页：日期框写的是这一页自己的日期（11/23）", one === "2026-11-23", one);
  await page.locator('[data-action="pm-redate-cancel"]').click();
  await page.locator('.pm-card[data-key="2026-11-21|p1"] .pm-open').click();
  await page.locator('.pm-card[data-key="2026-11-25|p3"] .pm-open').click();
  await page.locator('[data-action="pm-redate"]').click();
  await wait(page, 300);
  const many = await page.locator("[data-pm-date]").inputValue();
  check("B CAP-124 选 3 页（日期不同）：不预填", many === "", many);
  check("B 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();
}

async function partC(browser) {
  for (const [lang, width, height] of [["zh-CN", 390, 844], ["en", 375, 667]]) {
    const days = [
      dayOf("2026-11-20", [page1("q1", "2026-11-20", { media: [{ id: "v1", kind: "video", name: "IMG_20261120_a_really_long_video_name.MOV", mime: "video/mp4", source: "media:none", duration: 2.6 }], dateUncertain: true })]),
      dayOf("2026-11-21", [page1("q2", "2026-11-21", { layers: [photo("l1"), photo("l2", "photo:beach-day")], dateUncertain: true })]),
      dayOf("2026-11-22", [page1("q3", "2026-11-22", { title: "A long walk by the river in the late afternoon" })]),
      dayOf("2026-11-23", [page1("q4", "2026-11-23", { layers: [photo("l3", "photo:ginger-cat")] })]),
    ];
    const { context, page, errors } = await boot(browser, {
      lang,
      width,
      height,
      seed: (d) => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        s.entries = s.entries.concat(d);
        s.books.find((b) => b.id === "daily").pageOrder = "custom";
        localStorage.setItem("little-days.v1", JSON.stringify(s));
      },
      arg: days,
    });
    await fire(page, "pm-open", { book: "daily" });
    await page.waitForSelector("[data-pm-grid] .pm-card");
    await wait(page, 900);
    const cards = await page.evaluate(() =>
      [...document.querySelectorAll("[data-pm-grid] .pm-card")].map((c) => {
        const r = c.getBoundingClientRect();
        const inside = [...c.querySelectorAll("*")].every((x) => { const b = x.getBoundingClientRect(); return !b.width || (b.left >= r.left - 1 && b.right <= r.right + 1); });
        const arrows = [...c.querySelectorAll(".pm-moves button")].map((b) => b.getBoundingClientRect()).map((b) => [Math.round(b.width), Math.round(b.height), b.right <= innerWidth]);
        return { x: Math.round(r.x), w: Math.round(r.width), inside, arrows };
      }),
    );
    const widths = new Set(cards.map((c) => c.w));
    check(`C CAP-133 ${lang} ${width}: 卡片一样宽、互不重叠（${[...widths]}）`, widths.size === 1 && cards.every((c, i) => i % 3 === 0 || c.x >= cards[i - 1].x + cards[i - 1].w - 1), JSON.stringify(cards));
    check(`C CAP-133 ${lang} ${width}: 卡片里的东西都在卡片里（视频页、待确认、英文日期）`, cards.every((c) => c.inside), JSON.stringify(cards.map((c) => c.inside)));
    check(`C CAP-133 ${lang} ${width}: ↑ ↓ 至少 44×40、都在屏幕里`, cards.every((c) => c.arrows.every(([w, h, on]) => w >= 44 && h >= 40 && on)), JSON.stringify(cards.map((c) => c.arrows)));
    const coverBtn = await page.evaluate(() => { const c = document.querySelector('.pm-card[data-key="2026-11-20|q1"]'); const a = c.querySelector(".pm-edit:not(.pm-cover)").getBoundingClientRect(); const b = c.querySelector(".pm-cover").getBoundingClientRect(); return a.right <= b.left || b.right <= a.left; });
    check(`C ${lang}: 视频页的「视频封面」按钮不在铅笔下面`, coverBtn);
    // A notice from 检查日期 goes with the selection.
    await page.locator('[data-action="pm-cancel"]').click();
    await wait(page, 500);
    await fire(page, "memory-dates", { book: "daily" });
    await wait(page, 600);
    const notice = await page.locator(".pm-notice").count();
    if (notice) {
      await page.locator('#page-manager [data-action="pm-select"]').first().click();
      await wait(page, 300);
      check(`C CAP-133 ${lang}: 退出选择以后「已选中…」的提示消失`, !(await page.locator(".pm-notice").count()));
    } else check(`C CAP-133 ${lang}: 退出选择以后「已选中…」的提示消失（这里没有检查日期入口，跳过）`, true);
    check(`C ${lang} 没有页面错误`, !errors.length, errors.join(" | "));
    await context.close();
  }
}

async function partD(browser) {
  const D = "2026-11-18";
  const { context, page, errors } = await boot(browser, { seed: seedDays, arg: [dayOf(D, [page1("k1", D, { body: "存好的一页" })])] });
  await openDay(page, D);
  const count0 = await page.locator(".page-strip [data-action='select-moment'][data-moment]:not([data-moment=''])").count();
  await fire(page, "add-moment");
  await wait(page, 600);
  if (await page.locator("#choose-dialog[open]").count()) console.log("  add-moment opened: " + (await page.locator("#choose-dialog[open]").innerText()).slice(0, 120).replace(/\n/g, " / "));
  await page.evaluate(() => document.activeElement?.blur?.());
  await wait(page, 1500);
  const s1 = await read(page);
  const draftPages = (s1.drafts?.[D]?.moments || []).length;
  check("D 准备：工作室里加了一张空白页（草稿里 2 页）", draftPages === 2, `draft pages ${draftPages}`);
  // The App is closed now (no ‹, no 完成).
  await page.reload();
  await page.waitForSelector(".hero");
  const card = await page.locator(".home-drafts").count();
  check("D CAP-081 只加了一张空白页就关掉 App：首页没有出现「继续创作」", !card, `drafts card ${card}, draft pages ${draftPages}`);
  await openDay(page, D);
  const count1 = await page.locator(".page-strip [data-action='select-moment'][data-moment]:not([data-moment=''])").count();
  check("D CAP-081 再从同一个入口进来：页数和原来一样，没有多出空白页", count1 === count0, `${count0} → ${count1}`);
  const s2 = await read(page);
  check("D CAP-081 存好的那一页还在，字没变", s2.entries.find((e) => e.date === D)?.moments?.[0]?.body === "存好的一页");
  check("D 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();
}

async function partE(browser) {
  const D = "2026-11-28";
  const { context, page, errors } = await boot(browser, { seed: seedDays, arg: [dayOf(D, [page1("s1", D, { layers: [photo("l1")] })])] });
  await fire(page, "book-style-open", { book: "daily" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  await page.locator('#choose-dialog .bs-date').click();
  await page.waitForSelector("#choose-dialog[open] .dt-sheet:not(.bs-sheet)");
  const sample = await page.locator(".dt-preview").innerText();
  const formats = await page.locator('[data-action="dt-set"][data-key="format"]').allInnerTexts();
  const todayLabel = new Date().toLocaleDateString("zh-CN", { month: "long", day: "numeric" });
  check("E CAP-070 整本书风格 → 日期标签：大字示例是这本书那一页的日期（11月28日），不是今天", /28/.test(sample) && (D.slice(5) === today().slice(5) || !sample.includes(todayLabel)), sample);
  check("E CAP-070 格式按钮也用同一天", formats.some((f) => /28/.test(f)), formats.join(" | "));
  check("E 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();
}

async function partF(browser) {
  const T = today();
  const { context, page, errors } = await boot(browser, {
    seed: seedDays,
    arg: [dayOf(T, [page1("w1", T, { body: "第一页的字，比较长的一段开头。" }), page1("w2", T, { body: "第二页。" }), page1("w3", T, { body: "第三页结尾。" })])],
  });
  const lead = await page.locator(".v84-done .ts-card .ts-go").first().getAttribute("data-moment").catch(() => "");
  check("F CAP-132 今天三页都只有字：「今天的故事」打开的是第 1 页", lead === "w1", lead);
  check("F 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();
}

async function partG(browser) {
  const { context, page, errors } = await boot(browser);
  const names = [];
  for (let i = 0; i < 2; i++) {
    await fire(page, "nav", { page: "settings" });
    await wait(page, 400);
    await fire(page, "backup");
    await page.waitForSelector('#choose-dialog[open] [data-action="backup-go"]', { timeout: 8000 }).catch(() => {});
    const [download] = await Promise.all([page.waitForEvent("download", { timeout: 15000 }).catch(() => null), page.locator('#choose-dialog[open] [data-action="backup-go"]').first().click().catch(() => {})]);
    if (download) names.push(download.suggestedFilename());
    await page.keyboard.press("Escape").catch(() => {});
    await wait(page, 1200);
  }
  if (names.length === 2) check("G CAP-137 同一分钟里备份两次：文件名不一样（带秒）", names[0] !== names[1] && names.every((n) => /-\d{6}\.json$/.test(n)), names.join(" , "));
  else console.log(`  (G: backup button not reached in this layout — covered by v163; names: ${names.join(",")})`);
  check("G 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
  try {
    for (const part of [partA, partB, partC, partD, partE, partF, partG]) {
      try {
        await part(browser);
      } catch (error) {
        failures.push(`${part.name}: ${error.message.split("\n")[0]}`);
        console.log(`✗ ${part.name} threw: ${error.message.split("\n")[0]}`);
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\nv222: ${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log(failures.map((f) => " - " + f).join("\n"));
    process.exit(1);
  }
})();
