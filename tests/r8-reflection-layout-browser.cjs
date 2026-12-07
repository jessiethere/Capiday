// V10.121 · round 8, phase 2 (2026-12-07). Chromium with a fake microphone
// (its test tone), an emulated phone — not a real iPhone. Synthetic data only.
// CAP-233 (Founder): a page answering 今日灵感 is laid out for what it holds.
// The question stays the small line at the top (context); the answer is the
// page's centre of attention. For each page shape (9:16, 4:5, 1:1):
//  A · short words only: larger, centred, in the middle part of the page
//      (not crowded at the top), under the question line, never over it.
//  B · words + a voice note: the voice card right under the words (not left
//      at the bottom with the middle empty); nothing overlaps.
//  C · a voice note only: the card in the middle part of the page.
//  D · long words keep the usual layout: every word kept, nothing over the
//      question line, nothing off the paper.
//  E · a page made before (or changed by hand) is never laid out again:
//      opening it leaves its saved positions as they were.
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
const LONG = "合成长回答：" + "今天下午去了湖边，风很大，我们沿着水走了很久，聊到小时候的夏天，又聊到明年想去的地方。".repeat(5);

async function open(browser, ratio, lang = "zh-CN") {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(
    ([lang, day]) => {
      window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
      if (sessionStorage.getItem("r8l")) return;
      sessionStorage.setItem("r8l", "1");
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
// Answer today's question with words and/or a voice note; returns the pages made.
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
  await wait(page, 900);
  const s = await store(page);
  return s.entries.flatMap((e) => e.moments || []).filter((m) => !before.includes(m.id));
}
const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
const pageIds = async (page) => (await store(page)).entries.flatMap((e) => (e.moments || []).map((m) => m.id));
const words = (m) => (m.layers || []).find((l) => l.kind === "text" && l.bind === "title");
const voiceOf = (m) => (m.layers || []).find((l) => l.kind === "audio");
// What the reader shows: boxes of the question line, the words and the voice
// card, in % of the paper (top/bottom).
const shown = (page) =>
  page.evaluate(() => {
    const paper = [...document.querySelectorAll(".reader-page")].find((p) => {
      const r = p.getBoundingClientRect();
      return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
    });
    if (!paper) return null;
    const any = paper.querySelector('.canvas-prompt, .layer-text[data-bind="title"], .media-layer.audio-layer');
    const canvas = (any?.classList.contains("layer-text") ? any.closest(".text-layer") : any)?.parentElement || paper;
    const P = canvas.getBoundingClientRect();
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: ((r.top - P.top) / P.height) * 100, bottom: ((r.bottom - P.top) / P.height) * 100, left: ((r.left - P.left) / P.width) * 100, right: ((r.right - P.left) / P.width) * 100 };
    };
    const text = canvas.querySelector('.layer-text[data-bind="title"]')?.closest(".text-layer");
    const audio = canvas.querySelector(".media-layer.audio-layer");
    return { prompt: box(paper.querySelector(".canvas-prompt")), text: box(text), audio: box(audio) };
  });
const shot = async (page, name) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${name}.png`) });

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  try {
    for (const ratio of process.env.ONLY_E ? [] : ["9:16", "4:5", "1:1"]) {
      const { context, page, errors } = await open(browser, ratio);
      const tag = ratio.replace(":", "x");
      // A
      let [m] = await answer(page, { words: "合成：想念外婆的汤。" });
      let w = words(m);
      let v = shown(page);
      v = await v;
      await shot(page, `${tag}-A-words`);
      check(`${ratio} A short words: centred and larger`, w && w.x === 50 && w.align === "center" && Number(w.fontSize) > 18, JSON.stringify(w && { x: w.x, y: w.y, fs: w.fontSize, align: w.align }));
      check(`${ratio} A short words sit in the middle part of the page, not at the top`, w && w.y >= 30 && w.y <= 62, String(w?.y));
      check(`${ratio} A on screen: words under the question line`, v && v.prompt && v.text && v.text.top >= v.prompt.bottom && v.text.bottom <= 95, JSON.stringify(v));
      // B
      [m] = await answer(page, { words: "合成：今天的晚霞像橘子汽水。", voice: true });
      w = words(m);
      const a = voiceOf(m);
      v = await shown(page);
      await shot(page, `${tag}-B-words-voice`);
      check(`${ratio} B the voice card is right under the words`, w && a && a.x === 50 && a.y > w.y && a.y - w.y <= 30, JSON.stringify({ w: w?.y, a: a?.y }));
      check(`${ratio} B the group is not left at the top: the voice card is below the upper third`, a && a.y >= 38 && a.y <= 80, String(a?.y));
      check(`${ratio} B on screen: question, words, voice card do not overlap; all on the paper`, v && v.prompt && v.text && v.audio && v.text.top >= v.prompt.bottom && v.audio.top >= v.text.bottom - 0.5 && v.audio.bottom <= 98, JSON.stringify(v));
      // C
      [m] = await answer(page, { voice: true });
      const c = voiceOf(m);
      v = await shown(page);
      await shot(page, `${tag}-C-voice`);
      check(`${ratio} C a voice note alone sits in the middle part of the page`, c && c.x === 50 && c.y >= 35 && c.y <= 62, String(c?.y));
      check(`${ratio} C on screen: the voice card is under the question line`, v && v.audio && (!v.prompt || v.audio.top >= v.prompt.bottom), JSON.stringify(v));
      // D
      const ms = await answer(page, { words: LONG });
      const all = ms.map((x) => words(x)?.text || "").join("");
      v = await shown(page);
      await shot(page, `${tag}-D-long`);
      check(`${ratio} D long words: every word kept (${ms.length} page(s))`, all.replace(/\s/g, "") === LONG.replace(/\s/g, ""), `${all.length} vs ${LONG.length}`);
      check(`${ratio} D long words: under the question line and on the paper`, v && v.text && (!v.prompt || v.text.top >= v.prompt.bottom - 0.5) && v.text.bottom <= 100.5, JSON.stringify(v));
      check(`${ratio} no page errors`, !errors.length, errors.join(" | "));
      await context.close();
    }
    // E: a page made before this version (positions saved, and one changed by hand) is not laid out again.
    {
      const { context, page, errors } = await open(browser, "9:16");
      // A real answer page, then its words moved (as a person would in the
      // Studio, or as an earlier version placed them).
      const [made] = await answer(page, { words: "合成旧回答。" });
      await home(page);
      await page.evaluate((id) => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        const m = s.entries.flatMap((e) => e.moments || []).find((x) => x.id === id);
        const l = m.layers.find((x) => x.kind === "text" && x.bind === "title");
        Object.assign(l, { x: 31, y: 71, fontSize: 17, align: "left" });
        m.layoutEdited = true;
        localStorage.setItem("little-days.v1", JSON.stringify(s));
      }, made.id);
      await page.reload();
      await page.waitForSelector(".hero");
      const keep = async () => {
        const m = (await store(page)).entries.flatMap((e) => e.moments || []).find((x) => x.id === made.id);
        const l = m && words(m);
        return l && [l.x, l.y, l.fontSize, l.align];
      };
      const k0 = JSON.stringify(await keep());
      // Open the day's pages in the reader (through the calendar → today), then come back.
      await page.locator('#navigation [data-page="calendar"]').click();
      await wait(page, 600);
      const cell = page.locator(`[data-date="${today()}"]`).first();
      if (await cell.count()) {
        await cell.click();
        await wait(page, 900);
      }
      await home(page);
      check("E earlier answer pages keep their saved positions (also one changed by hand)", JSON.stringify(await keep()) === k0 && k0 === JSON.stringify([31, 71, 17, "left"]), k0);
      check("E no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
  } catch (e) {
    check("stopped: " + e.message.split("\n")[0], false, (e.stack || "").split("\n").find((l) => l.includes("r8-reflection-layout")) || "");
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
