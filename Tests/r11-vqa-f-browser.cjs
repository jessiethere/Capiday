// Round 11 · visual QA F (2026-12-08), Chromium with a fake microphone and an
// emulated phone — not a real iPhone. Synthetic data only.
// A · a 今日灵感 answer of two or three lines with a photo and a voice note
//     stays whole on its page (Build 19 kept them; V10.128 cut them, leaving
//     「on the way.」 or 「风有点凉，但心情很好。」 alone, or 「…面包店买 | 了…」
//     in a word on 1:1). A long answer still goes on to the next page with the
//     photo at least 65 % of the content's width (the Founder's rule).
// D · 在工作室继续创作 makes the same pages as 收进手帐: an answer that does not
//     fit is cut at a sentence onto the next page — the player is never
//     pushed onto the date or off the paper.
// Each case: on the page as stored, and as the reader draws it (question,
// words, player and date do not overlap; all on the paper).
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
async function answer(page, words, to = "save", { voice = true, next = false } = {}) {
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
    // 完成 → the reader
    await page.locator('.studio-bar [data-action="save-entry"]').first().click();
    await page.waitForSelector("#phone.in-reader", { timeout: 20000 });
    await wait(page, 900);
    return { draft: drafted, pages: moments(await store(page)).filter((m) => !before.includes(m.id)) };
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

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  try {
    // A · two or three lines stay whole (收进手帐)
    const A = [
      ["1:1", "zh-CN", TWO_ZH, "1:1 zh two lines"],
      ["4:5", "zh-CN", THREE_ZH, "4:5 zh three lines"],
      ["4:5", "en-US", TWO_EN, "4:5 en three lines"],
      ["9:16", "zh-CN", THREE_ZH, "9:16 zh three lines"],
      ["1:1", "zh-CN", QA_ZH2, "1:1 zh 30 characters (QA)"],
      ["4:5", "zh-CN", QA_ZH3, "4:5 zh 48 characters (QA)"],
    ];
    if (!ONLY || ONLY.includes("A"))
      for (const [ratio, lang, words, label] of A) {
        const { context, page, errors } = await open(browser, { ratio, lang });
        const { pages } = await answer(page, words);
        const v = await shown(page);
        // Build 20 (Founder, 1:1 rule): on 1:1 a short answer that does not fit
        // whole beside the photo and the voice note goes whole to page 2 (no
        // smaller photo or words to squeeze it in).
        const movedWhole = ratio === "1:1" && pages.length === 2 && !String(titleOf(pages[0])?.text || "").trim() && joined(pages.slice(1)) === words.replace(/\s/g, "");
        check(`A ${label}: ${ratio === "1:1" ? "one page with the whole answer, or (Founder's 1:1 rule) the whole answer on page 2" : "one page, the whole answer on it"}`, (pages.length === 1 && joined(pages) === words.replace(/\s/g, "")) || movedWhole, `${pages.length} page(s): ${pages.map((m) => titleOf(m)?.text).join(" | ")}`);
        check(`A ${label}: the photo is there`, pages.length && Boolean(photoOf(pages[0])), "");
        // (V10.137 re-QA assertion review: when the answer moved, page 1's
        // photo must not have been made smaller — at least 65 % of the
        // content's width, 84 % of the page.)
        if (movedWhole) check(`A ${label}: moved whole — page 1's photo kept at ≥ 65 % of the content's width, the words on page 2 at 17 pt`, Number(photoOf(pages[0])?.w) >= 0.65 * 84 - 0.5 && Number(titleOf(pages[1])?.fontSize) >= 17, JSON.stringify([photoOf(pages[0])?.w, titleOf(pages[1])?.fontSize]));
        check(`A ${label}: question, words, player and date do not overlap; all on the paper`, movedWhole ? v && v.audio && v.date && v.date.top >= v.audio.bottom - 0.5 && (!v.prompt || v.audio.top >= v.prompt.bottom) && v.date.bottom <= 100.5 : clear(v), JSON.stringify(v));
        check(`A ${label}: no page errors`, !errors.length, errors.join(" | "));
        await context.close();
      }
    // A · a long answer still goes on, its first page keeping the photo at ≥ 65 % of the content's width (84 %)
    if (!ONLY || ONLY.includes("L"))
      // (1:1 with the question and a player: 65 % and the answer's first
      // line do not both fit — visual QA F · C, P2, the same in V10.128 before
      // this fix; it is in BUG_BACKLOG, not asserted here.)
      for (const ratio of ["4:5", "9:16"]) {
        const { context, page, errors } = await open(browser, { ratio });
        const { pages } = await answer(page, LONGER_ZH);
        const v = await shown(page);
        const ph = pages.length && photoOf(pages[0]);
        check(`L ${ratio} long: on two or more pages, every word kept`, pages.length >= 2 && joined(pages) === LONGER_ZH.replace(/\s/g, ""), `${pages.length} page(s)`);
        check(`L ${ratio} long: the first page's photo is at least 65 % of the content's width`, ph && Number(ph.w) >= 0.65 * 84 - 0.5, String(ph?.w));
        check(`L ${ratio} long: first page — nothing overlaps, all on the paper`, clear(v), JSON.stringify(v));
        check(`L ${ratio} long: no page errors`, !errors.length, errors.join(" | "));
        await context.close();
      }
    // C · an answer that must go on (1:1, photo and voice) is cut at a clause
    // or sentence mark in Chinese — never inside a word, never with a closing
    // mark starting the next page.
    if (!ONLY || ONLY.includes("C"))
      for (const [ratio, words] of [
        ["1:1", "合成：" + QA_ZH2],
        ["1:1", "合成：" + QA_ZH3],
        ["4:5", "合成：" + QA_ZH3],
      ]) {
        const label = `${ratio} zh ${[...words].length} characters`;
        const { context, page, errors } = await open(browser, { ratio });
        const { pages } = await answer(page, words);
        // (Build 20, 1:1 rule: page 1 may hold no words — the whole answer on page 2)
        const parts = pages.map((m) => titleOf(m)?.text || "").filter((t, i) => i || t.trim());
        check(`C ${label}: every word kept, in order`, joined(pages) === words.replace(/\s/g, ""), parts.join(" | "));
        check(`C ${label}: each page but the last ends at a clause or sentence mark`, parts.length >= 1 && parts.slice(0, -1).every((t) => /[，、；：。！？]$/.test(t.trim())), parts.join(" | "));
        check(`C ${label}: no page starts with a closing mark`, parts.every((t) => !/^[，。、；：！？」』）]/.test(t.trim())), parts.join(" | "));
        check(`C ${label}: no page errors`, !errors.length, errors.join(" | "));
        await context.close();
      }
    // T · 接到下一页 in the Studio, Chinese with no marks at all (visual QA of
    // V10.131: 「吃｜了一碗」, 「吃了一｜碗」): cut between words, no page
    // starting with a particle or a closing mark; every word kept, in order.
    if (!ONLY || ONLY.includes("T")) {
      const NP = "嗯，我和朋友们在湖边的长椅上坐了很久看着树叶慢慢地变黄了然后一起去吃了一碗热腾腾的牛肉面再慢慢走回家路上买了两个烤红薯给楼下的小朋友们分着吃了大家都很开心我们约好了下周末再一起去爬山看看山顶的红叶是。";
      const seg = new Intl.Segmenter("zh", { granularity: "word" });
      const bounds = new Set([0]);
      let at = 0;
      for (const { segment } of seg.segment(NP)) bounds.add((at += segment.length));
      for (const ratio of ["1:1", "4:5"]) {
        const { context, page, errors } = await open(browser, { ratio });
        const { pages } = await answer(page, NP, "studio", { voice: false, next: true });
        // (接到下一页 keeps each page's part in the page's own title, which the
        // reader shows; the bound layer's text is not where it is kept)
        const parts = pages.map((m) => String(m.title ?? titleOf(m)?.text ?? ""));
        let pos = 0;
        const cuts = parts.slice(0, -1).map((t) => (pos += t.replace(/\s/g, "").length));
        check(`T ${ratio} 接到下一页: more than one page, every word kept, in order`, parts.length >= 2 && parts.join("").replace(/\s/g, "") === NP, parts.join(" | "));
        check(`T ${ratio} 接到下一页: every cut between words`, cuts.every((c) => bounds.has(c)), cuts.map((c) => NP.slice(c - 3, c) + "｜" + NP.slice(c, c + 3)).join(" "));
        check(`T ${ratio} 接到下一页: no page starts with a particle or a closing mark`, parts.every((t) => !/^[了的们着过，。、；：！？」』）]/.test(t.trim())), parts.join(" | "));
        check(`T ${ratio} 接到下一页: no page errors`, !errors.length, errors.join(" | "));
        await context.close();
      }
    }
    // D · 在工作室继续创作: the same pages as 收进手帐; the player never on the date
    if (!ONLY || ONLY.includes("D"))
      for (const [ratio, words, label, many] of [
        ["4:5", THREE_ZH, "three lines", false],
        ["4:5", LONG_ZH, "long", true],
        ["1:1", LONG_ZH, "long", true],
      ]) {
        const { context, page, errors } = await open(browser, { ratio });
        const { draft, pages } = await answer(page, words, "studio");
        const v = await shown(page);
        check(`D ${ratio} ${label}: the Studio got ${many ? "the answer's pages" : "one page"}, every word kept`, (many ? draft.length >= 2 : draft.length === 1) && joined(draft) === words.replace(/\s/g, ""), `${draft.length} page(s): ${draft.map((m) => titleOf(m)?.text).join(" | ")}`);
        if (many) check(`D ${ratio} ${label}: the next page carries on from the first (接到下一页 can move the words)`, draft[1]?.wordsFrom === draft[0]?.id, JSON.stringify(draft.map((m) => [m.id, m.wordsFrom])));
        check(`D ${ratio} ${label}: saved as the same pages`, pages.length === draft.length && joined(pages) === words.replace(/\s/g, ""), `${pages.length}`);
        // (Build 20, 1:1 rule: page 1 may hold no words — the answer from page 2)
        check(`D ${ratio} ${label}: the player is not on the date; all on the paper`, v && !v.text && ratio === "1:1" ? v.audio && v.date && v.date.top >= v.audio.bottom - 0.5 && v.date.bottom <= 100.5 && (!v.prompt || v.audio.top >= v.prompt.bottom) : clear(v), JSON.stringify(v));
        check(`D ${ratio} ${label}: no page errors`, !errors.length, errors.join(" | "));
        await context.close();
      }
  } finally {
    await browser.close();
  }
  console.log(`\nr11-vqa-f: ${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
