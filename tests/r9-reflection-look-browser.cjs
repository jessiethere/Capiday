// Round 9 · phase B (CAP-233, Founder's visual brief, 2026-12-07). Chromium
// with a fake microphone, an emulated phone — not a real iPhone. Synthetic
// data only. A page answering 今日灵感:
//  A · the question centred at the page's head, soft and readable (≥ 13 px on
//      a 375-wide phone), a light rule under it, the answer under that: the
//      page's subject, in the system 黑体 (PingFang / SF — the `hei` face, no
//      font fetched), short answers larger than long ones, long ones in more
//      generous line spacing; nothing overlaps, everything on the paper.
//  B · 9:16 is not a small group with big empty bands: the group is near the
//      optical centre and a short answer is large.
//  C · the day at the bottom (the page's date tag) in the app's language;
//      hidden for this page in 日期, the page is laid out again without it;
//      shown again, it comes back.
//  D · words + a voice note, a voice note alone, long words (on the paper;
//      every word kept).
//  E · a page made before round 9 (no promptSpot) keeps the small question
//      line at the top and its saved positions.
// Each shape: 9:16, 4:5, 1:1; Chinese and English; 375 and 390 wide.
// Screenshots go to $SHOTS (not the repo).
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
const path = require("node:path");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const SHOTS = process.env.SHOTS || "";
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
const LONG_ZH = "合成长回答：" + "今天下午去了湖边，风很大，我们沿着水走了很久，聊到小时候的夏天，又聊到明年想去的地方。".repeat(3);
const LONG_EN = "A synthetic long answer: " + "we walked along the lake in the wind for a long time, talking about summers when we were small and where we might go next year. ".repeat(3);

async function open(browser, { ratio, lang = "zh-CN", w = 390, h = 844 }) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(
    ([lang, day]) => {
      window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
      if (sessionStorage.getItem("r9l")) return;
      sessionStorage.setItem("r9l", "1");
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
  await SS.touchStore(page);
  await page.evaluate((ratio) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    s.books = s.books.slice(0, 1);
    if (ratio === "4:5") delete s.books[0].pageRatio;
    else s.books[0].pageRatio = ratio;
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, ratio);
  await page.reload();
  await page.waitForSelector(".hero");
  return { context, page, errors };
}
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
async function home(page) {
  if (!(await page.locator(".hero").count())) await fire(page, "nav", { page: "home" });
  await page.waitForSelector(".hero");
  await wait(page, 300);
}
async function recordVoice(page) {
  await page.locator('[data-action="take-start"][data-where="jot"]').click();
  await page.waitForSelector(".take.recording", { timeout: 8000 });
  await wait(page, 1300);
  await page.locator('[data-action="take-stop"]').click();
  await page.waitForSelector(".take.review", { timeout: 8000 });
  await page.locator('[data-action="take-keep"]').click();
  await page.waitForSelector(".take.kept", { timeout: 8000 });
  await wait(page, 300);
}
const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
const pageIds = async (page) => (await store(page)).entries.flatMap((e) => (e.moments || []).map((m) => m.id));
async function answer(page, { words = "", voice = false }) {
  await home(page);
  const before = await pageIds(page);
  await page.locator('.home-prompt [data-action="prompt-write"]').click();
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  if (words) await page.locator("#jot-text").fill(words);
  if (voice) await recordVoice(page);
  await page.locator('[data-action="jot-save"]').click();
  await wait(page, 600);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await page.waitForSelector("#phone.in-reader", { timeout: 10000 });
  await wait(page, 1000);
  const s = await store(page);
  return s.entries.flatMap((e) => e.moments || []).filter((m) => !before.includes(m.id));
}
// What the reader shows on the page in view, in % of the paper, and the type.
const shown = (page) =>
  page.evaluate(() => {
    const paper = [...document.querySelectorAll(".reader-page")].find((p) => {
      const r = p.getBoundingClientRect();
      return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
    });
    if (!paper) return null;
    const canvas = paper.querySelector(".journal-canvas") || paper;
    const P = canvas.getBoundingClientRect();
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: ((r.top - P.top) / P.height) * 100, bottom: ((r.bottom - P.top) / P.height) * 100, left: ((r.left - P.left) / P.width) * 100, right: ((r.right - P.left) / P.width) * 100, cx: ((r.left + r.width / 2 - P.left) / P.width) * 100, cy: ((r.top + r.height / 2 - P.top) / P.height) * 100 };
    };
    const q = canvas.querySelector(".canvas-prompt");
    const rule = canvas.querySelector(".canvas-prompt-rule");
    const text = canvas.querySelector('.layer-text[data-bind="title"]')?.closest(".text-layer");
    const date = canvas.querySelector('.layer-text[data-bind="date"]')?.closest(".text-layer");
    const audio = canvas.querySelector(".media-layer.audio-layer");
    const cs = (el) => (el ? getComputedStyle(el) : null);
    return {
      paperW: P.width,
      reflect: canvas.classList.contains("reflect-page"),
      q: box(q),
      qText: q?.textContent || "",
      qStyle: q && { px: parseFloat(cs(q).fontSize), align: cs(q).textAlign, color: cs(q).color, family: cs(q).fontFamily },
      rule: box(rule),
      text: box(text),
      textStyle: text && { px: parseFloat(cs(text).fontSize), line: parseFloat(cs(text).lineHeight) / parseFloat(cs(text).fontSize), family: cs(text).fontFamily, weight: cs(text).fontWeight },
      date: box(date),
      dateText: date?.innerText.trim() || "",
      audio: box(audio),
      stickers: canvas.querySelectorAll(".art-layer").length,
    };
  });
const shot = async (page, name) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
const inside = (b) => b && b.top >= -0.5 && b.bottom <= 100.5 && b.left >= -0.5 && b.right <= 100.5;
const apart = (a, b) => !a || !b || a.bottom <= b.top + 0.3;

async function shapeRun(browser, ratio, lang, w, h) {
  const { context, page, errors } = await open(browser, { ratio, lang, w, h });
  const en = lang === "en";
  const tag = `${ratio.replace(":", "x")}-${en ? "en" : "zh"}-${w}`;
  const label = `${ratio} ${en ? "en" : "zh"} ${w}`;
  // A / B / C · a short answer
  const [m] = await answer(page, { words: en ? "Missing grandma's soup." : "合成：想念外婆的汤。" });
  const v = await shown(page);
  await shot(page, `${tag}-short`);
  check(`${label} A the page has the round-9 look (promptSpot saved)`, m.promptSpot && Number.isFinite(m.promptSpot.y) && v.reflect, JSON.stringify(m.promptSpot));
  check(`${label} A the question is centred and readable (≥ 13 px), soft`, v.q && Math.abs(v.q.cx - 50) < 2 && v.qStyle.align === "center" && v.qStyle.px >= 13 && v.qStyle.color !== "rgb(0, 0, 0)", JSON.stringify(v.qStyle));
  check(`${label} A a light rule between the question and the answer`, v.rule && v.q && v.text && v.rule.top >= v.q.bottom - 0.3 && v.rule.bottom <= v.text.top + 0.3 && v.rule.right - v.rule.left < 15, JSON.stringify({ q: v.q, rule: v.rule, text: v.text }));
  check(`${label} A the answer in the system 黑体 (PingFang first)`, /PingFang/.test(v.textStyle?.family || ""), v.textStyle?.family);
  check(`${label} A a short answer is the page's subject: larger than the question, centred`, v.textStyle && v.textStyle.px >= v.qStyle.px * 1.6 && Math.abs(v.text.cx - 50) < 2, JSON.stringify({ a: v.textStyle?.px, q: v.qStyle?.px }));
  check(`${label} A nothing overlaps; all on the paper; no stickers`, inside(v.q) && inside(v.text) && inside(v.date) && apart(v.q, v.text) && apart(v.text, v.date) && !v.stickers, JSON.stringify(v));
  const cy = v.q && v.text ? (v.q.top + v.text.bottom) / 2 : 0;
  check(`${label} B the question and answer sit near the optical centre (not crowded at the top)`, cy >= 32 && cy <= 56 && v.q.top >= 15, `centre ${cy.toFixed(1)} · question top ${v.q?.top.toFixed(1)}`);
  if (ratio === "9:16") check(`${label} B on 9:16 a short answer is large (≥ 30 px on screen)`, v.textStyle.px >= 30, String(v.textStyle.px));
  const dateRe = en ? /^[A-Z][a-z]{2} \d{1,2} · [A-Z][a-z]+day$/ : /^\d{1,2}月\d{1,2}日 · 周[日一二三四五六]$/;
  check(`${label} C the day at the bottom, in the app's language`, v.date && v.date.top >= 85 && dateRe.test(v.dateText) && Math.abs(v.date.cx - 50) < 3, JSON.stringify({ date: v.date, text: v.dateText }));
  // C · hidden for this page (日期 in the Studio), then shown again
  await fire(page, "read-edit", { date: today(), moment: m.id });
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  await fire(page, "date-tag-open", { scope: "page" });
  await page.waitForSelector("#choose-dialog[open] .dt-sheet");
  await page.locator('#choose-dialog [data-action="dt-toggle"][data-key="show"]').click();
  await page.locator('#choose-dialog [data-action="dt-scope"][data-scope="page"]').click().catch(() => {});
  await page.locator('#choose-dialog [data-action="dt-save"]').click();
  await wait(page, 700);
  const hidden = await page.evaluate(() => ({ date: !!document.querySelector('#journal-canvas .layer-text[data-bind="date"]'), reflect: document.querySelector("#journal-canvas")?.classList.contains("reflect-page"), q: !!document.querySelector("#journal-canvas .canvas-prompt.is-reflect") }));
  check(`${label} C hidden for this page: no date, the page keeps its look`, !hidden.date && hidden.reflect && hidden.q, JSON.stringify(hidden));
  await fire(page, "date-tag-open", { scope: "page" });
  await page.waitForSelector("#choose-dialog[open] .dt-sheet");
  await page.locator('#choose-dialog [data-action="dt-toggle"][data-key="show"]').click();
  await page.locator('#choose-dialog [data-action="dt-save"]').click();
  await wait(page, 700);
  check(`${label} C shown again: the date is back`, await page.locator('#journal-canvas .layer-text[data-bind="date"]').count());
  await page.locator('[data-action="save-entry"]').click();
  await wait(page, 1000);
  if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-cancel").click();
  await wait(page, 600);
  if (w === 390) {
    // D · words + voice, voice only, long words
    await answer(page, { words: en ? "The sunset looked like orange soda." : "合成：今天的晚霞像橘子汽水。", voice: true });
    const b = await shown(page);
    await shot(page, `${tag}-voice-words`);
    check(`${label} D words + voice: the card right under the words; nothing overlaps; on the paper`, b.audio && b.text && apart(b.q, b.text) && apart(b.text, b.audio) && b.audio.top - b.text.bottom < 12 && inside(b.audio) && apart(b.audio, b.date), JSON.stringify(b));
    await answer(page, { voice: true });
    const c = await shown(page);
    await shot(page, `${tag}-voice`);
    check(`${label} D a voice note alone: under the question, near the middle`, c.audio && apart(c.q, c.audio) && c.audio.cy >= 30 && c.audio.cy <= 62, JSON.stringify(c));
    const long = en ? LONG_EN : LONG_ZH;
    const ms = await answer(page, { words: long });
    const d = await shown(page);
    await shot(page, `${tag}-long`);
    const all = ms.map((x) => x.title).join("");
    check(`${label} D long words: every word kept (${ms.length} page(s))`, all.replace(/\s/g, "") === long.replace(/\s/g, ""), `${all.length} vs ${long.length}`);
    check(`${label} D long words: comfortable size (≥ 15 px) and line spacing (≥ 1.5), under the rule, on the paper`, d.textStyle && d.textStyle.px >= 15 && d.textStyle.line >= 1.5 && apart(d.q, d.text) && inside(d.text) && apart(d.text, d.date), JSON.stringify({ t: d.textStyle, text: d.text, q: d.q, date: d.date }));
  }
  check(`${label} no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

async function partE(browser) {
  // A page answered before round 9: no promptSpot. It keeps the small line at
  // the top and its saved positions.
  const { context, page, errors } = await open(browser, { ratio: "9:16" });
  const date = today();
  await page.evaluate((date) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    const bookId = s.books[0].id;
    s.entries.push({ id: "e-old", date, title: "", body: "", mood: "", bookId, photo: "", template: "minimal", font: "serif", layers: [], media: [], fieldValues: {}, isDemo: false, visibility: "private", status: "completed", updatedAt: now,
      moments: [{ id: "m-old", title: "合成：旧的回答。", body: "", time: "09:00", mood: "", tags: [], media: [], collapsed: false, layoutTemplate: "scrapbook", layoutStyle: "editorial", pageRatio: "9:16", bookId, prompt: { id: "nonexistent", text: "旧的问题？" }, visibility: "private", updatedAt: now,
        layers: [{ id: "t-old", kind: "text", bind: "title", text: "", x: 50, y: 31, w: 80, fontSize: 24, align: "center", scale: 1, rotation: 0 }] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, date);
  await page.reload();
  await page.waitForSelector(".hero");
  await fire(page, "read-page", { date, moment: "m-old" });
  await page.waitForSelector("#phone.in-reader", { timeout: 8000 });
  await wait(page, 900);
  const v = await shown(page);
  check("E a page made before: the small question line at the top, no rule, no new look", v.q && v.q.top < 6 && !v.rule && !v.reflect, JSON.stringify({ q: v.q, rule: v.rule, reflect: v.reflect }));
  const s = await store(page);
  const m = s.entries.find((e) => e.id === "e-old").moments[0];
  check("E …its saved positions are as they were (never laid out again)", !m.promptSpot && m.layers[0].y === 31 && m.layers[0].fontSize === 24, JSON.stringify(m.layers[0]));
  check("E no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  const runs = [];
  for (const ratio of ["9:16", "4:5", "1:1"]) for (const lang of ["zh-CN", "en"]) runs.push([ratio, lang, 390, 844]);
  runs.push(["9:16", "zh-CN", 375, 667], ["9:16", "en", 375, 667], ["1:1", "zh-CN", 375, 667]);
  for (const [ratio, lang, w, h] of process.env.ONLY ? runs.filter((r) => r[0] === process.env.ONLY) : runs) {
    try {
      await shapeRun(browser, ratio, lang, w, h);
    } catch (e) {
      check(`${ratio} ${lang} ${w} stopped: ` + e.message.split("\n")[0], false);
    }
  }
  try {
    await partE(browser);
  } catch (e) {
    check("E stopped: " + e.message.split("\n")[0], false);
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
