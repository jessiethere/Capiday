// V10.108 · CAP-039: 写一句 / Write freely — typing on an iPhone.
// The Founder's iPhone screenshots: with the keyboard up the 保存 bar stopped
// in the middle of the screen over 说一句 / 加照片, and the page jumped while
// typing (the page preview was redrawn on every pause). Here: iPhone 17 size
// (402 × 874) inside the app (the shell's message handlers exist), the
// keyboard line from the shell at 477 (as measured in the Simulator).
// Chromium with an emulated phone — not an iPhone.
const { chromium } = require("playwright");
require("./signed-in.cjs")(chromium);
const assert = require("node:assert/strict");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
// (test.keepJot: signed-in.cjs otherwise sends 自己写 to the Studio for older tests.)
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const H = 874, W = 402, KB_LINE = 477;

function inShell() {
  window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
}
let passed = 0;
const check = (name, ok, detail = "") => {
  assert.ok(ok, `${name} ${detail}`);
  passed++;
  console.log(`✓ ${name}${detail ? "  " + detail : ""}`);
};
const box = (app, s) =>
  app.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const b = el.getBoundingClientRect();
    return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), height: Math.round(b.height), pos: getComputedStyle(el).position, vis: getComputedStyle(el).visibility, display: getComputedStyle(el).display };
  }, s);
const overlap = (a, b) => a && b && a.top < b.bottom && b.top < a.bottom && a.left < b.right && b.left < a.right;

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  const errors = [];
  const dialogs = [];
  for (const lang of ["zh", "en"]) {
    const context = await browser.newContext({ viewport: { width: W, height: H }, screen: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, locale: lang === "zh" ? "zh-CN" : "en-US", userAgent: IPHONE });
    await context.addInitScript(inShell);
    await context.addInitScript((l) => {
      localStorage.setItem("little-days.language", l);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("test.keepJot", "1");
    }, lang);
    const app = await context.newPage();
    app.on("pageerror", (e) => errors.push(e.message));
    app.on("dialog", (d) => (dialogs.push(d.message()), d.dismiss()));
    await app.goto(base);
    await app.waitForSelector(".hero");
    await app.locator('.home-small [data-action="today-write"]').tap();
    await app.waitForSelector(".jot-page #jot-text");
    await app.waitForTimeout(400);

    // 1 · Opening the page on a phone does not put the caret in the field
    // (no keyboard comes up for it; the page must not be laid out for one).
    const opened = await app.evaluate(() => ({ focused: document.activeElement?.id === "jot-text", open: document.documentElement.classList.contains("kb-open") }));
    check(`${lang}: opening 写一句 on a phone does not lay the page out for a keyboard that is not there`, !opened.focused && !opened.open, JSON.stringify(opened));
    const restBar = await box(app, ".jot-actions");
    check(`${lang}: no keyboard: the save bar is not floating`, restBar.pos !== "fixed", restBar.pos);
    const discardOff = await box(app, ".jot-discard");
    check(`${lang}: 不要了 keeps its place, unseen, before anything is written`, discardOff && discardOff.vis === "hidden", JSON.stringify(discardOff));

    // 2 · Tap the field; the keyboard comes up (the shell reports its line).
    await app.locator("#jot-text").tap();
    await app.waitForTimeout(150);
    await app.evaluate((top) => window.capidayKeyboard(top), KB_LINE);
    await app.waitForTimeout(400);
    let bar = await box(app, ".jot-actions");
    check(`${lang}: keyboard up: the save bar sits right on the keyboard`, bar.pos === "fixed" && Math.abs(bar.bottom - KB_LINE) <= 1, JSON.stringify(bar));
    check(`${lang}: the save bar is one short row`, bar.height <= 64, String(bar.height));
    const field = await box(app, "#jot-text");
    check(`${lang}: the field is above the save bar`, field.top >= 0 && Math.min(field.bottom, field.top + 48) <= bar.top, JSON.stringify({ field, bar: bar.top }));
    const say = await box(app, ".take-start");
    check(`${lang}: 说一句 is not under the save bar`, !overlap(say, bar), JSON.stringify({ say, bar }));
    const save = await box(app, ".jot-save");
    const studio = await box(app, ".jot-studio");
    check(`${lang}: 保存 and 到工作室 both fit on the row`, save.right <= W && studio.right <= save.left && studio.left >= 0, JSON.stringify({ save, studio }));

    // 3 · Typing: nothing on the page moves; the preview is not redrawn.
    const before = await app.evaluate(() => ({ scroll: document.querySelector("#app-scroll").scrollTop, preview: document.querySelector(".jot-preview").innerHTML, ph: Math.round(document.querySelector(".jot-preview").getBoundingClientRect().height), say: Math.round(document.querySelector(".take-start").getBoundingClientRect().top) }));
    await app.locator("#jot-text").pressSequentially(lang === "zh" ? "今天下雨了，在咖啡店写了一会儿" : "A slow rainy morning at the cafe", { delay: 40 });
    await app.waitForTimeout(700);
    const after = await app.evaluate(() => ({ scroll: document.querySelector("#app-scroll").scrollTop, preview: document.querySelector(".jot-preview").innerHTML, ph: Math.round(document.querySelector(".jot-preview").getBoundingClientRect().height), say: Math.round(document.querySelector(".take-start").getBoundingClientRect().top), saveOn: !document.querySelector(".jot-save").disabled }));
    check(`${lang}: typing does not scroll the page`, after.scroll === before.scroll, `${before.scroll} → ${after.scroll}`);
    check(`${lang}: typing does not move 说一句`, after.say === before.say, `${before.say} → ${after.say}`);
    check(`${lang}: the preview is not redrawn while typing (no page drawn, same height)`, !after.preview.includes("jot-paper") && after.ph === before.ph, `${before.ph} → ${after.ph}`);
    check(`${lang}: 保存 turns on as soon as there are words`, after.saveOn);
    bar = await box(app, ".jot-actions");
    check(`${lang}: after typing the save bar is still right on the keyboard`, bar.pos === "fixed" && Math.abs(bar.bottom - KB_LINE) <= 1, JSON.stringify(bar));
    const discardTyping = await box(app, ".jot-discard");
    check(`${lang}: 不要了 stays out of the short row while typing`, discardTyping.display === "none", discardTyping.display);

    // 4 · The draft is kept a moment after the last key, not on every key.
    const draft = await app.evaluate(() => (JSON.parse(localStorage.getItem("little-days.jot-drafts") || "[]")[0]?.text || "") /* V10.109: drafts list */);
    check(`${lang}: the draft holds every word typed`, draft === (lang === "zh" ? "今天下雨了，在咖啡店写了一会儿" : "A slow rainy morning at the cafe"), draft);

    // 5 · Keyboard down (✓): the bar goes back to the foot of the page, the
    // preview shows the page, 不要了 is offered.
    await app.evaluate(() => document.activeElement.blur());
    await app.evaluate(() => window.capidayKeyboard(0));
    await app.waitForTimeout(600);
    const done = await app.evaluate(() => ({ open: document.documentElement.classList.contains("kb-open"), paper: Boolean(document.querySelector(".jot-preview .jot-paper")), pos: getComputedStyle(document.querySelector(".jot-actions")).position, discard: getComputedStyle(document.querySelector(".jot-discard")).visibility }));
    check(`${lang}: keyboard down: the bar is back at the foot, the preview shows the page, 不要了 is there`, !done.open && done.paper && done.pos !== "fixed" && done.discard === "visible", JSON.stringify(done));

    // 6 · Typing again into a long text: the line being typed stays above the bar.
    await app.locator("#jot-text").tap();
    await app.waitForTimeout(150);
    await app.evaluate((top) => window.capidayKeyboard(top), KB_LINE);
    await app.waitForTimeout(400);
    await app.locator("#jot-text").press("End");
    for (let i = 0; i < 6; i++) await app.locator("#jot-text").press("Enter"), await app.locator("#jot-text").pressSequentially("line " + i, { delay: 10 });
    await app.waitForTimeout(500);
    const long = { field: await box(app, "#jot-text"), bar: await box(app, ".jot-actions") };
    check(`${lang}: a long text: the field is still above the save bar`, long.field.top < long.bar.top, JSON.stringify(long));

    // 7 · Save works from the floating bar.
    await app.locator(".jot-save").tap();
    await app.waitForTimeout(600);
    const picker = await app.evaluate(() => Boolean(document.querySelector("#choose-dialog[open]")));
    if (picker) {
      await app.locator("#choose-dialog[open] [data-book]").first().click().catch(() => {});
      await app.waitForTimeout(800);
    }
    const saved = await app.evaluate(() => ({ page: document.querySelector(".jot-page") ? "jot" : "other", draft: localStorage.getItem("little-days.jot-drafts") /* V10.109 */ }));
    check(`${lang}: 保存 from the bar saves the page and the draft is gone`, saved.page === "other" && !saved.draft, JSON.stringify(saved));
    await context.close();
  }

  // 9 · Customer pass: answering 每日一问 on smaller phones — the question card
  // is taller; 说一句 must still be above the bar. Plus the discard question,
  // the counter near the limit and 加照片 fitting its tile.
  for (const [w, h, kbTop, lang] of [[402, 874, 477, "zh"], [390, 844, 455, "en"]]) {
    const context = await browser.newContext({ viewport: { width: w, height: h }, screen: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, locale: lang === "zh" ? "zh-CN" : "en-US", userAgent: IPHONE });
    await context.addInitScript(inShell);
    await context.addInitScript((l) => {
      localStorage.setItem("little-days.language", l);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("test.keepJot", "1");
    }, lang);
    const app = await context.newPage();
    app.on("pageerror", (e) => errors.push(e.message));
    app.on("dialog", (d) => (dialogs.push(d.message()), d.dismiss()));
    await app.goto(base);
    await app.waitForSelector(".hero");
    await app.evaluate(() => document.querySelector('[data-action="prompt-write"]').click());
    await app.waitForSelector(".jot-page .jot-prompt");
    await app.waitForTimeout(300);
    await app.locator("#jot-text").tap();
    await app.waitForTimeout(150);
    await app.evaluate((top) => window.capidayKeyboard(top), kbTop);
    await app.waitForTimeout(400);
    await app.locator("#jot-text").pressSequentially(lang === "zh" ? "想到了外婆" : "I thought of my grandma", { delay: 20 });
    await app.waitForTimeout(500);
    const bar = await box(app, ".jot-actions");
    const say = await box(app, ".take-start");
    const q = await box(app, ".jot-prompt p");
    check(`${lang} ${w}×${h}: answering the daily question, 说一句 is above the bar`, say.bottom <= bar.top && bar.pos === "fixed", JSON.stringify({ say, bar: bar.top }));
    check(`${lang} ${w}×${h}: the question is still shown while typing`, q && q.height > 0 && q.top >= 0, JSON.stringify(q));
    const add = await box(app, ".jot-add-photo");
    check(`${lang} ${w}×${h}: 加照片 sits next to 说一句, above the bar`, add.bottom <= bar.top && Math.abs(add.top - say.top) <= 2, JSON.stringify({ add, say: say.top, bar: bar.top }));
    const later = await app.evaluate(() => document.querySelector(".jot-preview-empty")?.textContent || "");
    check(`${lang}: while typing, the empty preview says the page shows when the keyboard closes`, /收起键盘|Close the keyboard/.test(later), later);
    // the counter appears near the limit
    await app.evaluate(() => {
      const f = document.querySelector("#jot-text");
      f.value = "字".repeat(3700);
      f.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await app.waitForTimeout(100);
    const count = await app.evaluate(() => { const c = document.querySelector(".jot-count"); return c && !c.hidden ? c.textContent : ""; });
    check(`${lang}: near the 4000 limit the page says how much is used`, /3,?700/.test(count) && /4,?000/.test(count), count);
    // keyboard down; 不要了 asks plainly, with a red answer
    await app.evaluate(() => document.activeElement.blur());
    await app.evaluate(() => window.capidayKeyboard(0));
    await app.waitForTimeout(500);
    await app.locator(".jot-discard").tap();
    await app.waitForSelector("#confirm-dialog[open]");
    const ask = await app.evaluate(() => ({ text: document.querySelector("#confirm-message").textContent, danger: document.querySelector("#confirm-ok").classList.contains("danger") }));
    check(`${lang}: 不要了 asks without mentioning a voice note that isn't there, and its answer looks like throwing away`, ask.danger && !/声音|voice/i.test(ask.text), JSON.stringify(ask));
    await app.locator("#confirm-cancel").tap();
    const tile = await app.evaluate(() => { const b = document.querySelector(".jot-add-photo"); return { sw: b.scrollWidth, cw: b.clientWidth }; });
    check(`${lang}: 加照片 fits its tile`, tile.sw <= tile.cw, JSON.stringify(tile));
    await context.close();
  }

  // 10 · iPhone SE (375 × 667, keyboard top ≈ 260): the tiny visible area.
  {
    const context = await browser.newContext({ viewport: { width: 375, height: 667 }, screen: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, locale: "zh-CN", userAgent: IPHONE });
    await context.addInitScript(inShell);
    await context.addInitScript(() => {
      localStorage.setItem("little-days.language", "zh-CN");
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("test.keepJot", "1");
    });
    const app = await context.newPage();
    app.on("pageerror", (e) => errors.push(e.message));
    app.on("dialog", (d) => (dialogs.push(d.message()), d.dismiss()));
    await app.goto(base);
    await app.waitForSelector(".hero");
    await app.locator('.home-small [data-action="today-write"]').tap();
    await app.waitForSelector(".jot-page #jot-text");
    await app.waitForTimeout(300);
    const rest = await box(app, ".jot-actions");
    check("SE: no keyboard: the save bar is one row", rest.height <= 72, String(rest.height));
    await app.locator("#jot-text").tap();
    await app.waitForTimeout(150);
    await app.evaluate(() => window.capidayKeyboard(260));
    await app.waitForTimeout(400);
    await app.locator("#jot-text").pressSequentially("地铁上看完了一本小说的最后一章。", { delay: 15 });
    for (let i = 0; i < 4; i++) await app.locator("#jot-text").press("Enter"), await app.locator("#jot-text").pressSequentially("第" + i + "行", { delay: 10 });
    await app.waitForTimeout(500);
    const f = await box(app, "#jot-text");
    const bar = await box(app, ".jot-actions");
    check("SE: the line being typed is above the save bar", f.bottom <= bar.top + 1 && f.top >= -40, JSON.stringify({ f, bar: bar.top }));
    await context.close();
  }

  // 8 · A computer (mouse): the caret is put in the field as before.
  const desk = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await desk.addInitScript(() => {
    localStorage.setItem("little-days.language", "en");
    localStorage.setItem("little-days.with-samples", "0");
    localStorage.setItem("test.keepJot", "1");
  });
  const dp = await desk.newPage();
  dp.on("pageerror", (e) => errors.push(e.message));
  await dp.goto(base);
  await dp.waitForSelector(".hero");
  await dp.locator('.home-small [data-action="today-write"]').click();
  await dp.waitForSelector(".jot-page #jot-text");
  await dp.waitForTimeout(300);
  check("computer: the caret goes into the field on opening", await dp.evaluate(() => document.activeElement?.id === "jot-text"));
  await dp.keyboard.type("hello");
  await dp.waitForTimeout(500);
  check("computer: the preview follows the words (no keyboard mode)", await dp.evaluate(() => Boolean(document.querySelector(".jot-preview .jot-paper"))));
  await desk.close();

  check("no page errors", errors.length === 0, errors.join(" | "));
  check("no system dialogs", dialogs.length === 0, dialogs.join(" | "));
  await browser.close();
  console.log(`\nV10.108 写一句 typing: ${passed} passed`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
