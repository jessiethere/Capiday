// V10.110 · 每日一问 / 写一句 as a journal page, and one brand palette.
//  A · Layout (zh / en; 402 × 874, 375 × 667, 430 × 932): the question is a
//      heading with 换一题 / 自由写 links; one lined sheet with a small toolbar
//      (说一句, 加照片) and no emoji; two settings rows (收藏至 → 选择手帐
//      when none is chosen, 记录日期 in the local long format); a
//      「预览手帐效果」 link instead of an inline preview; Studio + 收进手帐
//      side by side, both whole on screen, no 「不要了」; no sideways scroll.
//  B · Behaviour (zh): 换一题 keeps the words; the preview opens near full
//      screen, matches the page and creates nothing; back with changes asks
//      完成手帐 / 保存草稿 / 放弃 / 继续编辑; 继续编辑 stays; 保存草稿 keeps
//      one draft; discarding changes to an older draft keeps that draft as it
//      was; back with no changes leaves quietly; discarding a new record
//      never touches pages already saved; 收进手帐 saves one page.
//  C · Themes archived: a stored theme (e.g. sakura) is kept as it was but
//      the app shows the Soft palette, Settings has no 主题颜色, and the tour
//      has no theme step.
// Chromium with an emulated phone — not an iPhone.
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
const assert = require("node:assert/strict");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

let passed = 0;
const check = (name, ok, detail = "") => {
  assert.ok(ok, `${name} ${detail}`);
  passed++;
  console.log(`✓ ${name}${detail ? "  " + detail : ""}`);
};
function inShell() {
  window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
}
const drafts = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.jot-drafts") || "[]"));
const pages = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1") || "null") || { entries: [] };
    return (s.entries || []).filter((e) => !e.isDemo).reduce((n, e) => n + (e.moments?.length || 0) + (e.layers?.length || e.body ? 1 : 0), 0);
  });
const EMOJI = /\p{Extended_Pictographic}/u;

async function openJot(page) {
  await page.locator("[data-action=prompt-write]").first().click();
  await page.waitForTimeout(300);
  if (await page.locator("#choose-dialog[open] [data-action=jot-choice-new]").count()) await page.locator("[data-action=jot-choice-new]").click();
  await page.waitForSelector(".jot-page");
}

async function layout(browser, lang, [w, h]) {
  const label = `${lang} ${w}×${h}`;
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang === "en" ? "en-US" : "zh-CN" });
  await context.addInitScript(inShell);
  await context.addInitScript((l) => localStorage.setItem("little-days.language", l), lang === "en" ? "en" : "zh-CN");
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await openJot(page);
  const r = await page.evaluate(() => {
    const box = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, sw: el.scrollWidth, cw: el.clientWidth, text: el.innerText.trim() };
    };
    const scroller = document.querySelector("#app-scroll") || document.scrollingElement;
    scroller.scrollTop = 99999;
    return {
      q: box(".jot-q"),
      links: [...document.querySelectorAll(".jot-head-acts .jot-link")].map((b) => b.dataset.action),
      tools: [...document.querySelectorAll(".jot-sheet .jot-tools .jot-tool")].map((b) => b.dataset.action),
      toolText: document.querySelector(".jot-sheet .jot-tools")?.innerText || "",
      inlinePreview: document.querySelectorAll(".jot-page .reader-thumb-paper").length,
      discard: document.querySelectorAll('.jot-page [data-action="jot-discard"]').length,
      rows: [...document.querySelectorAll(".jot-settings .jot-row")].map((row) => row.querySelector(".jr-value")?.innerText.trim()),
      bookEmpty: Boolean(document.querySelector(".jot-book-row .jr-value.is-empty")),
      previewLink: document.querySelector('[data-action="jot-preview"]')?.disabled,
      studio: box('.jot-actions [data-action="jot-studio"]'),
      save: box('.jot-actions [data-action="jot-save"]'),
      saveDisabled: document.querySelector('.jot-actions [data-action="jot-save"]')?.disabled,
      wide: Math.max(document.documentElement.scrollWidth, document.querySelector("#app")?.scrollWidth || 0),
      vw: innerWidth,
      vh: innerHeight,
      today: new Date().toLocaleDateString(document.documentElement.lang || undefined, { year: "numeric", month: "long", day: "numeric" }),
    };
  });
  check(`A · ${label}: the question is a heading`, r.q && r.q.text.length > 4 && r.q.top < 260, r.q?.text.slice(0, 24));
  check(`A · ${label}: 换一题 and 自由写 links`, r.links.join() === "jot-prompt-next,jot-prompt-off");
  // Round 10 (phase C, Founder): the form also takes a video (加视频).
  check(`A · ${label}: one toolbar in the sheet (说一句, 加照片, 加视频), no emoji`, r.tools.join() === "take-start,jot-photo,jot-video" && !EMOJI.test(r.toolText), r.toolText.replace(/\s+/g, " "));
  check(`A · ${label}: no inline preview, no 不要了`, r.inlinePreview === 0 && r.discard === 0);
  check(`A · ${label}: 收藏至 says ${lang === "en" ? "Choose a journal" : "选择手帐"}; 记录日期 is the long local date`, r.bookEmpty && r.rows[0] === (lang === "en" ? "Choose a journal" : "选择手帐") && r.rows[1] === r.today, r.rows.join(" | "));
  check(`A · ${label}: nothing written → 预览 and 收进手帐 wait`, r.previewLink === true && r.saveDisabled === true);
  check(
    `A · ${label}: Studio and 收进手帐 side by side, whole, on screen`,
    r.studio && r.save && r.studio.right <= r.save.left + 1 && r.save.bottom <= r.vh && r.studio.sw <= r.studio.cw + 1 && r.save.sw <= r.save.cw + 1,
    `${r.studio?.text} | ${r.save?.text}`,
  );
  check(`A · ${label}: no sideways scroll`, r.wide <= r.vw + 1, `${r.wide}/${r.vw}`);
  check(`A · ${label}: no page errors`, errors.length === 0, errors.join(" "));
  await context.close();
}

async function behaviour(browser) {
  const context = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: "zh-CN" });
  await context.addInitScript(inShell);
  await context.addInitScript(() => localStorage.setItem("little-days.language", "zh-CN"));
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  const before = await pages(page);
  await openJot(page);
  await page.locator("#jot-text").fill("河边散步，风很软。");
  const q1 = await page.locator(".jot-q").innerText();
  await page.locator('[data-action="jot-prompt-next"]').click();
  await page.waitForTimeout(200);
  check("B · 换一题 changes the question and keeps the words", (await page.locator(".jot-q").innerText()) !== q1 && (await page.locator("#jot-text").inputValue()) === "河边散步，风很软。");

  await page.locator('[data-action="jot-preview"]').click();
  await page.waitForSelector("#jot-preview-dialog[open] .jot-paper");
  const pv = await page.evaluate(() => {
    const d = document.querySelector("#jot-preview-dialog[open]");
    const b = d.getBoundingClientRect();
    return { h: b.height / innerHeight, text: d.querySelector(".jpv-stage")?.innerText || "" };
  });
  check("B · 预览手帐效果 opens near full screen with the words on the page", pv.h > 0.85 && pv.text.includes("河边散步"), `${Math.round(pv.h * 100)}%`);
  await page.locator('#jot-preview-dialog [data-action="jot-preview-close"]').first().click();
  await page.waitForFunction(() => !document.querySelector("#jot-preview-dialog[open]"));
  check("B · back from the preview: words kept, no page made", (await page.locator("#jot-text").inputValue()) === "河边散步，风很软。" && (await pages(page)) === before);

  await page.locator('[data-action="jot-back"]').click();
  await page.waitForSelector("#choose-dialog[open] .jot-exit");
  const acts = await page.locator("#choose-dialog[open] .jot-exit button[data-action]").evaluateAll((list) => list.map((b) => b.dataset.action));
  check("B · back with changes asks 完成手帐 / 保存草稿 / 放弃 / 继续编辑", ["jot-exit-save", "jot-exit-draft", "jot-exit-discard"].every((a) => acts.includes(a)) && (await page.locator("#choose-dialog[open] .jot-exit .choose-cancel").count()) === 1, acts.join(","));
  await page.locator("#choose-dialog[open] .jot-exit .choose-cancel").click();
  await page.waitForTimeout(300);
  check("B · 继续编辑 stays on the page with the words", (await page.locator(".jot-page").count()) === 1 && (await page.locator("#jot-text").inputValue()) === "河边散步，风很软。");

  await page.locator('[data-action="jot-back"]').click();
  await page.waitForSelector("#choose-dialog[open] .jot-exit");
  await page.locator('[data-action="jot-exit-draft"]').click();
  await page.waitForSelector(".hero");
  const d1 = await drafts(page);
  check("B · 保存草稿 goes Home and keeps one draft", d1.length === 1 && d1[0].text === "河边散步，风很软。");

  await page.locator('[data-action="jotdraft-continue"]').first().click();
  await page.waitForSelector(".jot-page");
  await page.locator("#jot-text").fill("改过的字");
  await page.locator('[data-action="jot-back"]').click();
  await page.waitForSelector("#choose-dialog[open] .jot-exit");
  await page.locator('[data-action="jot-exit-discard"]').click();
  await page.waitForSelector(".hero");
  const d2 = await drafts(page);
  check("B · 放弃这次的修改 keeps the older draft as it was", d2.length === 1 && d2[0].text === "河边散步，风很软。", d2.map((d) => d.text).join(","));

  await page.locator('[data-action="jotdraft-continue"]').first().click();
  await page.waitForSelector(".jot-page");
  await page.locator('[data-action="jot-back"]').click();
  await page.waitForSelector(".hero");
  check("B · back with no changes leaves quietly", (await page.locator("#choose-dialog[open]").count()) === 0 && (await drafts(page)).length === 1);

  // A new record, discarded: saved pages stay as they were.
  await openJot(page);
  await page.locator("#jot-text").fill("不要这一句");
  await page.locator('[data-action="jot-back"]').click();
  await page.waitForSelector("#choose-dialog[open] .jot-exit");
  await page.locator('[data-action="jot-exit-discard"]').click();
  await page.waitForSelector(".hero");
  const d3 = await drafts(page);
  check("B · discarding a new record drops only it (older draft and pages kept)", d3.length === 1 && d3[0].text === "河边散步，风很软。" && (await pages(page)) === before);

  // Save: from the exit sheet, choosing a journal.
  await page.locator('[data-action="jotdraft-continue"]').first().click();
  await page.waitForSelector(".jot-page");
  await page.locator("#jot-text").fill("要收进手帐的一句");
  await page.locator('[data-action="jot-back"]').click();
  await page.waitForSelector("#choose-dialog[open] .jot-exit");
  await page.locator('[data-action="jot-exit-save"]').click();
  await page.waitForTimeout(500);
  if (await page.locator("#choose-dialog[open] .bp-book").count()) await page.locator("#choose-dialog[open] .bp-book").first().click();
  await page.waitForSelector("#phone.in-reader", { timeout: 8000 });
  await page.waitForTimeout(400);
  const toast = await page.locator("#toast").innerText().catch(() => "");
  check("B · 收进手帐 saves one page, opens it, says where; the draft is done", (await pages(page)) === before + 1 && /已收进/.test(toast) && (await drafts(page)).length === 0, toast);
  check("B · no page errors", errors.length === 0, errors.join(" "));
  await context.close();
}

async function themes(browser) {
  const context = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: "zh-CN" });
  await context.addInitScript(inShell);
  await context.addInitScript(() => {
    localStorage.setItem("little-days.language", "zh-CN");
    if (!sessionStorage.getItem("v215.theme")) {
      sessionStorage.setItem("v215.theme", "1");
      localStorage.setItem("little-days.theme", "sakura");
    }
  });
  const page = await context.newPage();
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  const t = await page.evaluate(() => ({ attr: document.documentElement.dataset.theme || "", stored: localStorage.getItem("little-days.theme") }));
  check("C · a stored theme is kept but the app shows the Soft palette", t.attr === "" && t.stored === "sakura", JSON.stringify(t));
  await page.locator(".settings-gear").click();
  await page.waitForTimeout(500);
  check("C · Settings has no 主题颜色", (await page.locator('[data-action="theme"]').count()) === 0 && !(await page.locator("#app").innerText()).includes("主题颜色"));
  await page.reload();
  await page.waitForSelector(".hero");
  check("C · after a reload: still Soft, preference still stored", (await page.evaluate(() => [document.documentElement.dataset.theme || "", localStorage.getItem("little-days.theme")].join())) === ",sakura");
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    for (const lang of ["zh", "en"]) for (const size of [[402, 874], [375, 667], [430, 932]]) await layout(browser, lang, size);
    await behaviour(browser);
    await themes(browser);
    console.log(`\nv215: ${passed} checks passed`);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
