// Build 20 (Founder decision 3, 2026-12-09): the 1:1 pagination rule, on a
// NEW 今日灵感 page with a photo and a voice note (收进手帐 → the reader).
// Chromium with a fake microphone and an emulated phone — not a real iPhone.
// Synthetic data only.
//  · a short answer that does not fit whole beside the photo and the voice
//    note goes whole to page 2 (no smaller photo, no smaller words);
//  · page 1 never shows a single line or half a line of the answer;
//  · a long answer that runs over keeps at least two full lines on each page;
//  · every word kept, in order; no blank page; nothing overlaps on page 1.
// 4:5 is not changed by this rule (r11-vqa-f-browser.cjs covers it).
const { chromium } = require("playwright");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const ONLY = process.env.ONLY || "";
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
const journal = (ratio) => ({ schemaVersion: 1, habits: [], books: [{ id: "daily", title: "合成：我的手帐", category: "Daily Life", color: "blush", cover: "🌷", coverTemplate: "magazine-jp", coverRestyled: true, visibility: "private", description: "", coverDecoration: "tulip", coverFont: "elegant", fields: [], bookStyle: {}, ...(ratio === "4:5" ? {} : { pageRatio: ratio }) }], checks: [], drafts: {}, entries: [], reflections: [], recordedDays: {} });
const TWO_ZH = "合成：今天下班走回家，路过面包店买了一个可颂，边走边吃。";
const THREE_ZH = "合成：今天下班走回家，路过面包店买了一个可颂，边走边吃。风有点凉，但心情很好。";
const TWO_EN = "Synthetic: walked home after work and bought a croissant, then ate it on the way.";
const LONG_ZH = "合成：今天下班走回家，路过面包店买了一个可颂，边走边吃。风有点凉，但心情很好。到家后泡了一壶茶，把今天拍的照片翻了一遍，挑了这一张留下来。明天也要这样慢慢走。";
// Round 11 layout height review: the visual QA's own texts (VQA-F-A recheck).
// 30 characters just fill two lines; measured 4 % narrower they counted as
// three and were cut in a word on 1:1 (「…树叶都黄 | 了。…」).
// (The QA's exact words, 30 and 48 characters; synthetic.)
const QA_ZH2 = "今天去公园散步，看到湖边的树叶都黄了。风有点凉，但心情很好。";
const QA_ZH3 = "今天去公园散步，看到湖边的树叶都黄了。回来的路上买了一杯热可可，边走边喝。风有点凉，但心情很好。";
const LONGER_ZH = LONG_ZH + "睡前把明天要做的事写在小卡片上，夹进这本手帐里。周末想去看看海，带上相机和那本还没读完的书。";

async function open(browser, { ratio, lang = "zh-CN" }) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(
    ([lang, day, data]) => {
      window.webkit = window.webkit || { messageHandlers: {} };
      window.webkit.messageHandlers.littleDaysHaptics = { postMessage() {} };
      document.addEventListener("DOMContentLoaded", () => { const st = document.createElement("style"); st.textContent = "#toast{visibility:hidden!important}"; document.head.append(st); });
      if (sessionStorage.getItem("r11f")) return;
      sessionStorage.setItem("r11f", "1");
      localStorage.setItem("little-days.language", lang);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("little-days.celebrated", day);
      localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
      localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
      localStorage.setItem("little-days.v1", data);
    },
    [lang, today(), JSON.stringify(journal(ratio))],
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(base + "/");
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
  if (await page.locator("#phone.in-reader").count()) await fire(page, "reader-back");
  if (!(await page.locator(".hero").count())) await fire(page, "nav", { page: "home" });
  await page.waitForSelector(".hero");
  await wait(page, 300);
}
const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
const moments = (s) => s.entries.flatMap((e) => e.moments || []);
const titleOf = (m) => (m.layers || []).find((l) => l.kind === "text" && l.bind === "title");
const photoOf = (m) => (m.layers || []).find((l) => l.kind === "photo" && l.mediaRef);
const picture = (page, w, h, colour) =>
  page.evaluate(
    ([w, h, colour]) =>
      new Promise((r) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const g = c.getContext("2d");
        g.fillStyle = colour;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "rgba(255,255,255,.5)";
        g.beginPath();
        g.arc(w * 0.3, h * 0.35, Math.min(w, h) * 0.18, 0, Math.PI * 2);
        g.fill();
        c.toBlob((b) => b.arrayBuffer().then((a) => r(Array.from(new Uint8Array(a)))), "image/png");
      }),
    [w, h, colour],
  );
async function recordVoice(page) {
  await page.locator('[data-action="take-start"][data-where="jot"]').click();
  await page.waitForSelector(".take.recording", { timeout: 8000 });
  await wait(page, 1500);
  await page.locator('[data-action="take-stop"]').click();
  await page.waitForSelector(".take.review", { timeout: 8000 });
  await page.locator('[data-action="take-keep"]').click();
  await page.waitForSelector(".take.kept", { timeout: 8000 });
  await wait(page, 300);
}
// 今日灵感 with words, one landscape photo and a voice note. `to`: "save"
// (收进手帐 → the reader) or "studio" (在工作室继续创作 → the Studio).
async function answer(page, words, to = "save", { voice = true, next = false, bigger = 0 } = {}) {
  await home(page);
  const before = moments(await store(page)).map((m) => m.id);
  await fire(page, "prompt-write");
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  await page.locator("#jot-text").fill(words);
  const chooser = page.waitForEvent("filechooser", { timeout: 6000 }).catch(() => null);
  await page.locator('[data-action="jot-photo"]').click();
  await wait(page);
  const lib = page.locator("#choose-dialog[open] button", { hasText: /相册|Library|照片|Photos/ });
  if (await lib.count()) await lib.first().click();
  const fc = await chooser;
  await fc.setFiles([{ name: "synthetic.png", mimeType: "image/png", buffer: Buffer.from(await picture(page, 1200, 800, "#8FA88A")) }]);
  await page.waitForFunction(() => document.querySelectorAll(".jot-photos:not(.jot-video) .jot-thumb").length >= 1, null, { timeout: 15000 });
  await wait(page, 400);
  if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
  if (voice) await recordVoice(page);
  await page.locator(to === "studio" ? '[data-action="jot-studio"]' : '[data-action="jot-save"]').click();
  await wait(page, 600);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  if (to === "studio") {
    await page.waitForSelector("#journal-canvas", { timeout: 15000 });
    await wait(page, 900);
    const draft = await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      return Object.values(s.drafts || {}).flatMap((d) => d.moments || []);
    });
    // A+ on the answer until its words run over (the person makes them larger)
    if (bigger) {
      await page.locator('#journal-canvas .bound-text').filter({ has: page.locator("[data-bind=title]") }).first().click();
      await wait(page, 500);
      await page.locator('[data-action="text-style"]').first().click();
      await wait(page, 600);
      for (let k = 0; k < bigger && !(await page.locator('.words-over[data-action="words-continue"]').count()); k++) {
        const plus = page.locator('[data-type-size="2"]:visible').first();
        if (!(await plus.count()) || (await plus.isDisabled())) break;
        await plus.click();
        await wait(page, 500);
      }
      await page.keyboard.press("Escape");
      await wait(page, 400);
      if (await page.locator('[data-action="layer-deselect"]').count()) await page.locator('[data-action="layer-deselect"]').click().catch(() => {});
      await wait(page, 500);
    }
    // 接到下一页 (the words-over button on the page), when asked
    if (next && (await page.locator(".words-over").count())) {
      await page.locator(".words-over").first().click();
      await wait(page, 1200);
    }
    const drafted = next
      ? await page.evaluate(() => {
          const s = JSON.parse(localStorage.getItem("little-days.v1"));
          return Object.values(s.drafts || {}).flatMap((d) => d.moments || []);
        })
      : draft;
    // 完成 → the reader (a question about words over the paper is a failure:
    // answered 直接完成 so the page can be measured)
    await page.locator('.studio-bar [data-action="save-entry"]').first().click();
    await wait(page, 1200);
    let asked = 0;
    for (let k = 0; k < 3 && (await page.locator("dialog[open]").count()); k++) {
      asked++;
      const done = page.locator("dialog[open] button", { hasText: /直接完成|Finish|Done|完成/ });
      if (await done.count()) await done.last().click();
      else await page.keyboard.press("Escape");
      await wait(page, 1200);
    }
    await page.waitForSelector("#phone.in-reader", { timeout: 20000 });
    await wait(page, 900);
    return { draft: drafted, asked, pages: moments(await store(page)).filter((m) => !before.includes(m.id)) };
  }
  await page.waitForSelector("#phone.in-reader", { timeout: 20000 });
  await wait(page, 900);
  return { pages: moments(await store(page)).filter((m) => !before.includes(m.id)) };
}
// The reader's first page: the question, words, photo, player and date in %
// of the paper.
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
      return { top: ((r.top - P.top) / P.height) * 100, bottom: ((r.bottom - P.top) / P.height) * 100 };
    };
    const text = canvas.querySelector('.layer-text[data-bind="title"]')?.closest(".text-layer");
    const date = canvas.querySelector('.layer-text[data-bind="date"]')?.closest(".text-layer");
    return { prompt: box(paper.querySelector(".canvas-prompt")), text: box(text), audio: box(canvas.querySelector(".media-layer.audio-layer")), date: box(date) };
  });
const clear = (v) => v && v.text && v.audio && v.date && (!v.prompt || v.text.top >= v.prompt.bottom - 0.5) && v.audio.top >= v.text.bottom - 0.5 && v.date.top >= v.audio.bottom - 0.5 && v.date.bottom <= 100.5;
const joined = (pages) => pages.map((m) => titleOf(m)?.text || "").join("").replace(/\s/g, "");


const EN_LONG = "Synthetic: walked home after work and bought a croissant, then ate it on the way. The wind was cool, but I felt good. At home I made a pot of tea and looked through today's photos, keeping this one. Tomorrow I want to walk slowly like this again, and maybe stop by the park.";
// lines of the answer on the page the reader shows now (0: no words)
const visibleLines = (page) =>
  page.evaluate(() => {
    const p = [...document.querySelectorAll(".reader-page")].find((x) => {
      const r = x.getBoundingClientRect();
      return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
    });
    const el = p?.querySelector('.layer-text[data-bind="title"]');
    if (!el || !el.textContent.trim()) return 0;
    // V10.137 (visual QA D2): FULL lines, by width — each paragraph on one
    // line over the measure; 「…树叶都 / 黄了。」 is ~1.2, not 2. (Counting by
    // height let the D2 pages pass here.)
    const box = el.closest(".layer") || el;
    const cs = getComputedStyle(box);
    const measure = box.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const span = document.createElement("span");
    span.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;white-space:pre";
    el.appendChild(span);
    let n = 0;
    for (const para of el.textContent.replace(span.textContent, "").split("\n")) {
      if (!para.trim()) continue;
      span.textContent = para;
      n += span.offsetWidth / (measure || 1);
    }
    span.remove();
    return Math.round(n * 100) / 100;
  });
// each new page in turn (the reader opens on the first of them)
async function readerLines(page, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    if (i) {
      await page.keyboard.press("ArrowRight");
      await wait(page, 700);
    }
    out.push(await visibleLines(page));
  }
  return out;
}
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  try {
    const CASES = [
      ["zh-CN", TWO_ZH, "zh two lines", true],
      ["zh-CN", QA_ZH2, "zh 30 characters", true],
      ["zh-CN", THREE_ZH, "zh three lines", true],
      ["en-US", TWO_EN, "en short", true],
      ["zh-CN", LONG_ZH, "zh long", false],
      ["zh-CN", LONGER_ZH, "zh longer", false],
      ["en-US", EN_LONG, "en long", false],
    ];
    for (const [lang, words, label, short] of CASES) {
      if (ONLY && !ONLY.split(",").some((x) => label.includes(x))) continue;
      const { context, page, errors } = await open(browser, { ratio: "1:1", lang });
      const { pages } = await answer(page, words);
      const texts = pages.map((m) => String(titleOf(m)?.text || ""));
      const want = words.replace(/\s/g, "");
      check(`1:1 ${label}: every word kept, in order`, joined(pages) === want, texts.join(" | "));
      check(`1:1 ${label}: page 1 keeps the photo; no page after it without words`, Boolean(photoOf(pages[0])) && texts.slice(1).every((t) => t.trim()), texts.join(" | "));
      const ph = photoOf(pages[0]);
      check(`1:1 ${label}: the photo is not made smaller to fit the words (at least 65 % of the content's width)`, ph && Number(ph.w) >= 0.65 * 84 - 0.5, String(ph?.w));
      const sizes = pages.map((m) => Number(titleOf(m)?.fontSize) || 0).filter(Boolean);
      check(`1:1 ${label}: the words are not made smaller than the reading size beside pictures (≥ 15 design pt, 16/15 only as the split answer's size)`, sizes.every((x) => x >= 15), JSON.stringify(sizes));
      if (short) check(`1:1 ${label}: short — one page with the whole answer, or the whole answer on page 2`, (pages.length === 1 && texts[0].replace(/\s/g, "") === want) || (pages.length === 2 && !texts[0].trim() && texts[1].replace(/\s/g, "") === want), texts.join(" | "));
      const v = await shown(page);
      const lines = await readerLines(page, pages.length);
      check(`1:1 ${label}: page 1 holds no words or at least two full lines`, lines.length && (lines[0] === 0 || lines[0] >= 1.9), JSON.stringify(lines));
      check(`1:1 ${label}: every page with words has at least two full lines (or the whole answer is one short line)`, lines.every((n, i) => n === 0 || n >= 1.9 || (pages.length - (lines[0] ? 0 : 1) === 1 && texts.filter((t) => t.trim()).length === 1 && n >= 0.9)), JSON.stringify(lines));
      check(`1:1 ${label}: page 1 — question, words, player and date do not overlap; all on the paper`, v && v.audio && v.date && v.date.top >= v.audio.bottom - 0.5 && v.date.bottom <= 100.5 && (!v.text || clear(v)), JSON.stringify(v));
      check(`1:1 ${label}: no page errors`, !errors.length, errors.join(" | "));
      await context.close();
    }
    // V10.137 visual re-QA (N1 / N2): the Studio routes on 1:1, photo only.
    //  N2 · 在工作室继续创作 → 完成: the same pages as 收进手帐 (before, only
    //       page 1 was built: a short answer smaller beside a smaller photo,
    //       a long one off the paper);
    //  N1 · 接到下一页 after A+: page 1 never keeps one line or half a line
    //       (the check measured an inline span 0 px wide and never ran).
    const STUDIO = [
      ["zh-CN", QA_ZH3, "studio photo zh 48", { voice: false }],
      ["zh-CN", LONG_ZH, "studio photo zh long", { voice: false }],
      ["zh-CN", "今天去公园散步，但心情很好。", "studio 接到下一页 zh 14 after A+", { voice: false, next: true, bigger: 8 }],
      ["en-US", "Walked to the park after lunch and watched the leaves fall by the lake.", "studio 接到下一页 en after A+", { voice: false, next: true, bigger: 8 }],
    ];
    for (const [lang, words, label, how] of STUDIO) {
      if (ONLY && !ONLY.split(",").some((x) => label.includes(x))) continue;
      const { context, page, errors } = await open(browser, { ratio: "1:1", lang });
      const { pages, asked } = await answer(page, words, "studio", how);
      const texts = pages.map((m) => String(titleOf(m)?.text || ""));
      check(`1:1 ${label}: every word kept, in order`, joined(pages) === words.replace(/\s/g, ""), texts.join(" | "));
      if (!how.next) check(`1:1 ${label}: 完成 did not have to ask about words over the paper`, !asked, String(asked));
      const v = await shown(page);
      const lines = await readerLines(page, pages.length);
      check(`1:1 ${label}: page 1 holds no words or at least two full lines (by width)`, lines.length && (lines[0] === 0 || lines[0] >= 1.9), JSON.stringify(lines));
      if (!how.next) {
        const ph = photoOf(pages[0]);
        check(`1:1 ${label}: the photo not made smaller (≥ 65 % of the content's width)`, ph && Number(ph.w) >= 0.65 * 84 - 0.5, String(ph?.w));
        check(`1:1 ${label}: the words at a reading size (≥ 15 design pt)`, pages.every((m) => !titleOf(m)?.text?.trim() || Number(titleOf(m).fontSize) >= 15), JSON.stringify(pages.map((m) => titleOf(m)?.fontSize)));
        check(`1:1 ${label}: page 1 — the words (if any) clear of the question and the date, on the paper`, v && v.date && v.date.bottom <= 100.5 && (!v.text || ((!v.prompt || v.text.top >= v.prompt.bottom - 0.5) && v.text.bottom <= v.date.top + 0.5)), JSON.stringify(v));
      }
      check(`1:1 ${label}: no page errors`, !errors.length, errors.join(" | "));
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\nb20-pagination: ${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
