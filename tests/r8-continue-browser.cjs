// V10.120 · round 8 (2026-12-07). Chromium, synthetic data only.
// Found by the round-8 independent QA (QA-A, N1); both parts also fail on
// Build 15 and 16 (old problems, not regressions).
//  A · CAP-207 follow-up: 自己写 → 在工作室继续创作 with one long piece of
//      words (481 / 601 / 745 characters at 390 wide, Chinese; 1,600+ in
//      English at 375). The page lays the box out from near the top of the
//      paper, so its middle sits near the bottom edge; 接到下一页 measured the
//      room as twice the space below that middle (a few pixels), moved
//      nothing and said 「这一页的字已经放得下」 while 完成 said the words ran
//      past the paper. Now one tap: every page inside the paper, no 接到下一页
//      left, 完成 asks nothing, every sentence saved in order.
//  B · Typing into a free text box taller than the paper scrolled the paper
//      itself (it clips; it should never scroll) and it stayed scrolled: every
//      layer sat off the paper, the page's own words looked cut off and the
//      Studio offered 接到下一页 (which then did nothing). After the typing the
//      paper is back in place and the box offers 看全文 (its words all kept).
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
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
async function open(browser, { w, h, lang }) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(
    ([lang, day]) => {
      window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
      if (sessionStorage.getItem("r8c")) return;
      sessionStorage.setItem("r8c", "1");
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
// Every words box on the paper: how far it runs past the paper's bottom / top.
const overPaper = (page) =>
  page.evaluate(() => {
    const c = document.querySelector("#journal-canvas");
    const cr = c.getBoundingClientRect();
    return [...c.querySelectorAll(".layer-text")]
      .filter((e) => !e.closest(".folio-layer") && e.innerText.trim().length > 20)
      .map((e) => {
        const r = e.getBoundingClientRect();
        return Math.max(r.bottom - cr.bottom, cr.top - r.top);
      });
  });

async function partA(browser, { w, h, lang, text, sentences, label }) {
  const { context, page, errors } = await open(browser, { w, h, lang });
  await page.locator('[data-action="today-write"]').first().click();
  await page.locator("textarea").first().fill(text);
  await page.locator('[data-action="jot-studio"]').click();
  await page.waitForTimeout(2500);
  const before = await overPaper(page);
  check(`A ${label}: the words run past the paper before (the case)`, before.some((x) => x > 100), JSON.stringify(before));
  await page.evaluate(() => {
    window.__said = [];
    new MutationObserver((ms) => {
      for (const m of ms) for (const x of m.addedNodes) window.__said.push(String(x.textContent || "").trim());
    }).observe(document.body, { childList: true, subtree: true });
  });
  await page.locator('[data-action="words-continue"]').click();
  await page.waitForTimeout(2500);
  const said = (await page.evaluate(() => window.__said.join(" / "))) || "";
  check(`A ${label}: one tap does not say the words already fit`, !/已经放得下|already fit/.test(said), said.slice(0, 200));
  const thumbs = await page.locator('[data-action="select-moment"]').count();
  const per = [];
  for (let i = 0; i < thumbs; i++) {
    await page.locator('[data-action="select-moment"]').nth(i).click();
    await page.waitForTimeout(600);
    per.push({ over: await overPaper(page), chip: await page.locator('[data-action="words-continue"]').count() });
  }
  const pages = per.filter((p) => p.over.length);
  check(`A ${label}: the words went on to more pages`, pages.length >= 2, JSON.stringify(per));
  check(`A ${label}: every page's words inside the paper, no 接到下一页 left`, per.every((p) => p.over.every((x) => x <= 3) && !p.chip), JSON.stringify(per));
  await page.locator('[data-action="save-entry"]').click();
  await page.waitForTimeout(1500);
  const asked = await page.locator("#choose-dialog[open], #confirm-dialog[open]").count();
  check(`A ${label}: 完成 asks nothing`, !asked);
  if (!asked) {
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
    const ms = s.entries.filter((e) => e.date === new Date().toLocaleDateString("sv")).flatMap((e) => e.moments || []);
    // What a reader sees: each page's own words, in page order.
    const shown = ms.map((m) => (m.layers || []).filter((l) => l.kind === "text" && l.bind === "title").map((l) => l.text || "").join("") || m.title || "").join("‖");
    let last = -1,
      order = true,
      all = true;
    for (const x of sentences) {
      const k = shown.indexOf(x);
      if (k < 0) all = false;
      if (k < last) order = false;
      last = k;
    }
    // V10.138 (CAP-320): page 1's own text layer used to keep the WHOLE
    // answer, so every sentence was found on page 1 and this passed even
    // though the stored journal held the words twice. Now each page keeps
    // its own words: they are joined in page order (a sentence may run from
    // one page to the next) and must equal the words written — nothing
    // missing, nothing doubled.
    const squash = (x) => String(x).replace(/\s+/g, "");
    const own = ms.map((m) => (m.layers || []).filter((l) => l.kind === "text" && l.bind === "title").map((l) => l.text || "").join("") || m.title || "");
    const exact = squash(own.join("")) === squash(sentences.join(""));
    check(`A ${label}: every sentence saved, in order, once (each page its own words)`, exact, `pages ${ms.length}: ${own.map((x) => squash(x).length).join(" + ")} vs ${squash(sentences.join("")).length}`);
  }
  check(`A ${label}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

async function partB(browser) {
  const { context, page, errors } = await open(browser, { w: 390, h: 844, lang: "zh-CN" });
  await page.locator('[data-action="today-write"]').first().click();
  await page.locator("textarea").first().fill("短");
  await page.locator('[data-action="jot-studio"]').click();
  await page.waitForTimeout(2000);
  await page.locator('[data-action="add-text-layer"]').click();
  await page.waitForTimeout(800);
  const S = Array.from({ length: 24 }, (_, i) => `第${String(i + 1).padStart(2, "0")}句合成的长句子用来测试接到下一页的功能是否保留每一个字。`);
  await page.keyboard.insertText(S.slice(0, 12).join("") + "\n" + S.slice(12).join(""));
  await page.waitForTimeout(500);
  await page.evaluate(() => document.activeElement.blur());
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const c = document.querySelector("#journal-canvas");
    const cr = c.getBoundingClientRect();
    const b = c.querySelector('.layer-text[data-bind="title"]').getBoundingClientRect();
    return { scroll: c.scrollTop, boundInside: b.top >= cr.top - 3 && b.bottom <= cr.bottom + 3, chips: [...document.querySelectorAll(".words-over")].map((x) => x.dataset.action) };
  });
  check("B after typing, the paper is not left scrolled", r.scroll === 0, JSON.stringify(r));
  check("B the page's own words stay on the paper", r.boundInside, JSON.stringify(r));
  check("B the long free box offers 看全文, not 接到下一页", r.chips.length === 1 && r.chips[0] === "words-full-studio", JSON.stringify(r));
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1") || "{}").drafts || {});
  const kept = JSON.stringify(s).includes(S[23]);
  check("B the box's words are all kept (draft)", kept);
  check("B no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const pad = "合成句子内容填充测试用文字甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥";
    for (const len of [20, 25, 31]) {
      const S = Array.from({ length: 24 }, (_, i) => `第${String(i + 1).padStart(2, "0")}句` + pad.slice(0, len - 5) + "。");
      const text = S.slice(0, 12).join("") + "\n" + S.slice(12).join("");
      await partA(browser, { w: 390, h: 844, lang: "zh-CN", text, sentences: S, label: `zh ${text.length}` });
    }
    const E = Array.from({ length: 24 }, (_, i) => `Sentence ${String(i + 1).padStart(2, "0")} is a synthetic line to test continuing on the next page.`);
    await partA(browser, { w: 375, h: 667, lang: "en", text: E.slice(0, 12).join(" ") + "\n" + E.slice(12).join(" "), sentences: E, label: "en 375" });
    await partB(browser);
  } catch (e) {
    check("stopped: " + e.message.split("\n")[0], false);
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
