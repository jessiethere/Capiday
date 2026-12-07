// V10.121 · round 8, phase 2 (2026-12-07). Chromium, synthetic data only.
// CAP-232 (Founder product decision): 每日一问 is now 今日灵感 / Daily
// Reflection — a way into writing, not a daily task.
//  A · Before anything is written: the card says 今日灵感 (Daily Reflection
//      in English), 写一句 / 说一句 / 换一题; no 「每日一问」 anywhere on Home.
//  B · Answer it (写一句 → words → 收进手帐 → pick a journal; with two
//      journals the picker asks, CAP-231): back on Home the card is still
//      there with the next question (not the one answered), 再答一题, a quiet
//      「今天写下了 1 个回答」; the heading reads 「今天留下了 1 个小瞬间」 (no
//      「今天已经记下来了」); no editor was opened by itself.
//  C · 再答一题: a second answer is its own page in the chosen journal; the
//      first page is unchanged; the two pages carry different questions;
//      「2 个回答」 and 「2 个小瞬间」.
//  D · 换一题 on Home shows another question; nothing is written.
//  E · 自己写: the suggested question has 换一题 beside it (44 pt to touch);
//      tapping it changes the suggestion and does not start answering it.
//  F · English: Daily Reflection, "Answer another", "2 little moments kept today".
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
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
const wait = (page, ms = 400) => page.waitForTimeout(ms);
const today = () => new Date().toLocaleDateString("sv");

async function open(browser, lang) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(
    ([lang, day]) => {
      window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
      if (sessionStorage.getItem("r8r")) return;
      sessionStorage.setItem("r8r", "1");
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
  // Two journals, so 收进手帐 has to ask which one (CAP-231).
  await SS.touchStore(page);
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const b = s.books[0];
    s.books = s.books.filter((x) => x.id !== "r8-second").concat({ ...structuredClone(b), id: "r8-second", title: "第二本合成手帐", description: "" });
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  });
  await page.reload();
  await page.waitForSelector(".hero");
  return { context, page, errors };
}
const card = (page) =>
  page.evaluate(() => {
    const c = document.querySelector(".home-prompt .daily-prompt");
    return c
      ? { id: c.dataset.prompt, kicker: c.querySelector(".v9-kicker")?.innerText || "", q: c.querySelector(".dp-q")?.innerText || "", write: c.querySelector(".dp-write")?.innerText || "", note: c.querySelector(".dp-note")?.innerText || "", next: !!c.querySelector(".dp-next") }
      : null;
  });
const heading = (page) => page.evaluate(() => document.querySelector(".today-prompt")?.innerText || "");
const todayPages = (page) =>
  page.evaluate((day) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    return s.entries.filter((e) => e.date === day).flatMap((e) => (e.moments || []).map((m) => ({ id: m.id, book: m.bookId || e.bookId, prompt: m.prompt?.id || "", text: (m.layers || []).filter((l) => l.kind === "text").map((l) => l.text || "").join("") + (m.title || "") + (m.body || "") })));
  }, today());

async function answer(page, words) {
  await page.locator('.home-prompt [data-action="prompt-write"]').click();
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  await page.locator("#jot-text").fill(words);
  await page.locator('[data-action="jot-save"]').click();
  await page.waitForSelector('#choose-dialog[open] [data-action="book-pick"]');
  const asked = await page.locator('#choose-dialog[open] [data-action="book-pick"]').count();
  await page.locator('#choose-dialog[open] [data-action="book-pick"][data-book="r8-second"]').click();
  await wait(page, 600);
  // Some flows confirm the choice with a button.
  const ok = page.locator('#choose-dialog[open] [data-action="book-pick-ok"], #choose-dialog[open] .primary');
  if (await ok.count()) await ok.first().click();
  await wait(page, 1200);
  return asked;
}
// After 收进手帐 the reader shows the new page (no editor opens by itself);
// then back to Home (the reader's controls fade, so the nav action is sent
// the way the other browser tests do).
async function home(page) {
  if (!(await page.locator(".hero").count()))
    await page.evaluate(() => {
      const b = document.createElement("button");
      b.dataset.action = "nav";
      b.dataset.page = "home";
      document.body.append(b);
      b.click();
      b.remove();
    });
  await page.waitForSelector(".hero");
  await wait(page, 400);
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    let { context, page, errors } = await open(browser, "zh-CN");
    // A
    const a = await card(page);
    check("A the card is 今日灵感 with 写一句 / 换一题", a && a.kicker === "今日灵感" && a.write === "写一句" && a.next && !a.note, JSON.stringify(a));
    check("A no 「每日一问」 on Home", !(await page.locator("body").innerText()).includes("每日一问"));
    // B
    const asked1 = await answer(page, "合成回答一：今天的风很软。");
    check("B 收进手帐 asks which journal (two journals)", asked1 >= 2, String(asked1));
    check("B after saving, no editor opened by itself (the new page is shown)", !(await page.locator("#jot-text, #journal-canvas:not(.read-only)").count()));
    await home(page);
    const b = await card(page);
    check("B the card stays on Home after answering", !!b, JSON.stringify(b));
    check("B it shows another question, not the one answered", b && b.id !== a.id && b.q !== a.q, JSON.stringify([a?.id, b?.id]));
    check("B 再答一题 and a quiet 「今天写下了 1 个回答」", b && b.write === "再答一题" && /1 个回答/.test(b.note), JSON.stringify(b));
    const h1 = await heading(page);
    check("B heading 「今天留下了 1 个小瞬间」, not 「今天已经记下来了」", /今天留下了 1 个小瞬间/.test(h1) && !(await page.locator("body").innerText()).includes("今天已经记下来了"), h1);
    let pages = await todayPages(page);
    check("B the answer is a page in the chosen journal, carrying its question", pages.length === 1 && pages[0].book === "r8-second" && pages[0].prompt === a.id, JSON.stringify(pages));

    // C
    await answer(page, "合成回答二：晚饭吃了面。");
    await home(page);
    pages = await todayPages(page);
    const c = await card(page);
    check("C a second answer is its own page; the first is unchanged", pages.length === 2 && pages.some((p) => p.text.includes("合成回答一")) && pages.some((p) => p.text.includes("合成回答二")) && pages.every((p) => p.book === "r8-second"), JSON.stringify(pages));
    check("C the two pages carry different questions", pages.length === 2 && pages[0].prompt && pages[1].prompt && pages[0].prompt !== pages[1].prompt, JSON.stringify(pages.map((p) => p.prompt)));
    check("C 「2 个回答」, 「今天留下了 2 个小瞬间」, and a third question offered", c && /2 个回答/.test(c.note) && /今天留下了 2 个小瞬间/.test(await heading(page)) && !pages.some((p) => p.prompt === c.id), JSON.stringify(c));
    // D
    const before = await todayPages(page);
    await page.locator('.home-prompt [data-action="prompt-next"]').click();
    await wait(page);
    const d = await card(page);
    check("D 换一题 shows another question and writes nothing", d && d.id !== c.id && JSON.stringify(await todayPages(page)) === JSON.stringify(before), JSON.stringify([c?.id, d?.id]));
    // E
    await page.locator('[data-action="today-write"]').first().click();
    await page.waitForSelector("#jot-text");
    if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
    const e1 = await page.evaluate(() => {
      const b = document.querySelector(".jot-suggest-next");
      if (!b) return null;
      const r = b.getBoundingClientRect();
      return { h: r.height, w: r.width, text: document.querySelector(".jot-suggest b")?.innerText };
    });
    check("E 自己写: 换一题 beside the suggested question, ≥ 44 tall", e1 && e1.h >= 44 && e1.w >= 44, JSON.stringify(e1));
    await page.locator('[data-action="jot-suggest-next"]').click();
    await wait(page);
    const e2 = await page.evaluate(() => ({ text: document.querySelector(".jot-suggest b")?.innerText, free: !!document.querySelector(".jot-head.is-free"), asking: !!document.querySelector(".jot-q") }));
    check("E 换一题 changes the suggestion and does not start answering it", e1 && e2.text && e2.text !== e1.text && e2.free && !e2.asking, JSON.stringify([e1?.text, e2]));
    check("E no 「每日一问」 in 自己写", !(await page.locator("body").innerText()).includes("每日一问"));
    check("zh: no page errors", !errors.length, errors.join(" | "));
    await context.close();

    // F
    ({ context, page, errors } = await open(browser, "en"));
    const f0 = await card(page);
    check("F English: Daily Reflection / Write a line", f0 && f0.kicker.toLowerCase() === "daily reflection" && f0.write === "Write a line", JSON.stringify(f0));
    await answer(page, "Synthetic answer one.");
    await home(page);
    await answer(page, "Synthetic answer two.");
    await home(page);
    const f = await card(page);
    check("F English: Answer another · 2 answers written today", f && f.write === "Answer another" && /2 answers written today/.test(f.note), JSON.stringify(f));
    check("F English heading: 2 little moments kept today", /2 little moments kept today/.test(await heading(page)), await heading(page));
    check("en: no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("stopped: " + e.message.split("\n")[0], false);
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
