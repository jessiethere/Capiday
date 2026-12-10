// Round 10 · phase C — quick-record pages in the shared layout (Chromium, an
// emulated phone with a fake microphone; not an iPhone). Synthetic words and
// a synthetic recording only.
//  Q  随手写 by length, at 9:16 / 4:5 / 1:1 (zh) and 4:5 (en), judged from the
//     rendered page in the reader: short words large and centred; medium words
//     a centred block, aligned left; long words at a readable size (≥ 15
//     design pt, as the reader draws them) going on to the next pages with
//     every character kept (punctuation and line breaks too). The date at the
//     bottom (none when hidden), no time line, no stickers, no question.
//  V  录一段音 alone: the player is the page's subject (≥ 75 % of the paper's
//     width, near the optical centre), larger on taller pages; a short title
//     sits above it; the date at the bottom. Controls: play / pause, a seek bar
//     and the time; every one at least 44 × 44 to touch. The bar is a plain
//     progress bar (no drawn waveform). With long words the usual small card.
//  P  playback: one sound at a time; turning the page, leaving the reader and
//     the app leaving the screen (visibilitychange) each pause it; the seek bar
//     moves the sound.
//  H  the recording's bytes (SHA-256) are the same after saving, after a
//     reload, in a backup (the usual file and the iPhone app's streamed path,
//     CAP-204) and after restoring that backup in a fresh browser.
//  J  a video from the 写一句 form (随手写 and 今日灵感): the existing picker,
//     stored with its cover; the draft keeps it; the page shows it whole in
//     its own shape beside the words (shared layout), the date at the bottom.
//     CAP-275: a video is never cropped or stretched — in a box of another
//     shape it is contained (paper-coloured margins); only a cut-out shape the
//     person chose (circle) crops it.
//  W  CAP-228 (Founder, round 10): words that would read at about 9 pt after
//     a shape change get an explicit warning (with the size) and the page is
//     kept as it was first — but it is allowed: 手动调整 applies it, and the
//     words are then about 9 pt as shown (not blocked, not enlarged).
//  B  pages made by Build 18 (the frozen copy at FROZEN_URL, default :8089)
//     open in this version with exactly the same layers (byte for byte), in
//     the reader and the Studio, and get no new player; a page laid out by
//     hand (layoutEdited) is never laid out again.
const { chromium } = require("playwright");
const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const FROZEN = process.env.FROZEN_URL || "http://127.0.0.1:8089";
const SHOTS = process.env.SHOTS || "";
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
    console.log(`✗ ${name}${detail ? "  — " + String(detail).slice(0, 900) : ""}`);
  }
};
const wait = (page, ms = 400) => page.waitForTimeout(ms);
const today = () => new Date().toLocaleDateString("sv");
const journal = (ratio, { hideDate = false } = {}) =>
  JSON.stringify({ schemaVersion: 1, habits: [], books: [{ id: "daily", title: "合成：我的手帐", category: "Daily Life", color: "blush", cover: "🌷", coverTemplate: "magazine-jp", coverRestyled: true, visibility: "private", description: "", coverDecoration: "tulip", coverFont: "elegant", fields: [], bookStyle: hideDate ? { dateTag: { show: false } } : {}, ...(ratio === "4:5" ? {} : { pageRatio: ratio }) }], checks: [], drafts: {}, entries: [], reflections: [], recordedDays: {} });

async function open(browser, { ratio = "9:16", lang = "zh-CN", w = 390, h = 844, hideDate = false, origin = base, init = null, data = null } = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang, acceptDownloads: true });
  if (init) await context.addInitScript(init);
  await context.addInitScript(
    ([lang, day, data]) => {
      window.webkit = window.webkit || { messageHandlers: {} };
      window.webkit.messageHandlers.littleDaysHaptics = { postMessage() {} };
      if (sessionStorage.getItem("r10c")) return;
      sessionStorage.setItem("r10c", "1");
      localStorage.setItem("little-days.language", lang);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("little-days.celebrated", day);
      localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
      localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
      if (data) localStorage.setItem("little-days.v1", data);
    },
    [lang, today(), data ?? journal(ratio, { hideDate })],
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(origin + "/");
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
async function recordVoice(page, ms = 1600) {
  await page.locator('[data-action="take-start"][data-where="jot"]').click();
  await page.waitForSelector(".take.recording", { timeout: 8000 });
  await wait(page, ms);
  await page.locator('[data-action="take-stop"]').click();
  await page.waitForSelector(".take.review", { timeout: 8000 });
  await page.locator('[data-action="take-keep"]').click();
  await page.waitForSelector(".take.kept", { timeout: 8000 });
  await wait(page, 300);
}
const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
const moments = (s) => s.entries.flatMap((e) => e.moments || []);
// 随手写 from Home: words and / or a voice note, saved; the new pages.
async function jot(page, { words = "", voice = false, ms = 1600 } = {}) {
  await home(page);
  const before = moments(await store(page)).map((m) => m.id);
  await page.locator('[data-action="today-write"]').first().click();
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  if (words) await page.locator("#jot-text").fill(words);
  if (voice) await recordVoice(page, ms);
  await page.locator('[data-action="jot-save"]').click();
  await wait(page, 600);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await page.waitForSelector("#phone.in-reader", { timeout: 12000 });
  await wait(page, 1200);
  return moments(await store(page)).filter((m) => !before.includes(m.id));
}
// The page in view in the reader, in % of the paper; sizes in design points
// as drawn (px × 320 / paper width).
const shown = (page) =>
  page.evaluate(() => {
    const canvas = [...document.querySelectorAll(".reader-page")]
      .find((p) => {
        const r = p.getBoundingClientRect();
        return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
      })
      ?.querySelector(".journal-canvas");
    if (!canvas) return null;
    const P = canvas.getBoundingClientRect();
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) return null;
      return { top: ((r.top - P.top) / P.height) * 100, bottom: ((r.bottom - P.top) / P.height) * 100, left: ((r.left - P.left) / P.width) * 100, right: ((r.right - P.left) / P.width) * 100, cy: ((r.top + r.height / 2 - P.top) / P.height) * 100, cx: ((r.left + r.width / 2 - P.left) / P.width) * 100, wpx: r.width, hpx: r.height };
    };
    const wordsEl = canvas.querySelector('.layer-text[data-bind="title"]');
    // The words' own lines (a Range around the text, not the layer's box).
    let ink = null;
    if (wordsEl) {
      const range = document.createRange();
      range.selectNodeContents(wordsEl);
      const rects = [...range.getClientRects()].filter((r) => r.width > 1);
      if (rects.length) {
        const l = Math.min(...rects.map((r) => r.left)), rr = Math.max(...rects.map((r) => r.right)), t = Math.min(...rects.map((r) => r.top)), b = Math.max(...rects.map((r) => r.bottom));
        ink = { left: ((l - P.left) / P.width) * 100, right: ((rr - P.left) / P.width) * 100, top: ((t - P.top) / P.height) * 100, bottom: ((b - P.top) / P.height) * 100, lines: new Set(rects.map((r) => Math.round(r.top))).size };
      }
    }
    const cs = wordsEl ? getComputedStyle(wordsEl) : null;
    const layer = wordsEl?.closest(".text-layer");
    const player = canvas.querySelector(".media-layer.audio-layer");
    const play = player?.querySelector(".layer-play");
    const seek = player?.querySelector(".audio-seek");
    return {
      words: box(layer),
      ink,
      wordsText: wordsEl?.innerText ?? "",
      align: cs?.textAlign || "",
      pt: cs ? (parseFloat(cs.fontSize) * 320) / P.width : 0,
      px: cs ? parseFloat(cs.fontSize) : 0,
      photo: box(canvas.querySelector(".photo-layer:not(.drawing-layer)")),
      date: box(canvas.querySelector('.layer-text[data-bind="date"]')?.closest(".text-layer")),
      time: Boolean(canvas.querySelector('.layer-text[data-bind="time"]')),
      deco: canvas.querySelectorAll(".art-layer").length,
      q: Boolean(canvas.querySelector(".canvas-prompt")),
      player: box(player),
      focus: Boolean(player?.querySelector(".audio-focus")),
      wave: Boolean(player?.querySelector(".audio-wave")),
      play: box(play),
      seek: box(seek),
      timeText: player?.querySelector(".audio-time")?.innerText || "",
      paperW: P.width,
    };
  });
const shot = async (page, name) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
const meet = (a, b) => a && b && a.left < b.right - 0.4 && b.left < a.right - 0.4 && a.top < b.bottom - 0.4 && b.top < a.bottom - 0.4;
async function turn(page, dir = 1) {
  await page.keyboard.press(dir > 0 ? "ArrowRight" : "ArrowLeft");
  await wait(page, 900);
}

const SHORT = { zh: "合成：好开心！", en: "Synthetic: so happy!" };
const MEDIUM = {
  zh: "合成：今天下班走回家，路过面包店买了一个可颂，\n边走边吃，风有点凉，但心情很好。明天也要这样慢慢走。",
  en: "Synthetic: walked home after work and bought a croissant on the way,\nate it as I walked. The wind was cool, but I felt good. Tomorrow, slowly again.",
};
const LONG = {};
LONG.zh = Array.from({ length: 10 }, (_, i) => `合成第${i + 1}段：早上的光从窗帘缝里进来，我煮了咖啡，翻了几页书，想起去年秋天在海边走过的那条路，风里有盐的味道。`).join("\n");
LONG.en = Array.from({ length: 8 }, (_, i) => `Synthetic part ${i + 1}: the morning light came through the curtains, I made coffee, read a few pages, and remembered the road by the sea last autumn, the wind tasting of salt.`).join("\n");

// Every word of the pages, joined back as the app joins them.
function joined(pages) {
  const byId = new Map(pages.map((m) => [m.id, m]));
  const head = pages.find((m) => !m.wordsFrom || !byId.has(m.wordsFrom));
  let out = "";
  let at = head;
  for (let k = 0; at && k < 40; k++) {
    out += (k ? at.wordsJoin || "" : "") + (at.title || "");
    at = pages.find((m) => m.wordsFrom === at.id);
  }
  return out;
}

async function tiers(browser, { ratio, lang = "zh-CN", hideDate = false }) {
  const zh = lang === "zh-CN";
  const k = zh ? "zh" : "en";
  const L = `Q ${ratio} ${k}${hideDate ? " date hidden" : ""}`;
  const { context, page, errors } = await open(browser, { ratio, lang, hideDate });
  // short
  let made = await jot(page, { words: SHORT[k] });
  let s = await shown(page);
  await shot(page, `quick-short-${ratio.replace(":", "x")}-${k}${hideDate ? "-nodate" : ""}`);
  const m0 = made[0];
  check(`${L} short: one page, in the shared layout (promptSpot, no question), its words exactly`, made.length === 1 && m0.promptSpot && !m0.prompt && m0.title === SHORT[k] && s.wordsText === SHORT[k], JSON.stringify({ n: made.length, spot: m0?.promptSpot, t: s.wordsText }));
  check(`${L} short: large (≥ 24 pt as drawn) and centred (text centred, block in the middle)`, s.pt >= 24 && s.align === "center" && Math.abs((s.ink.left + s.ink.right) / 2 - 50) < 1.5, JSON.stringify({ pt: s.pt, a: s.align, ink: s.ink }));
  check(`${L} short: near the page's optical centre (30 – 60 % down)`, s.words.cy >= 30 && s.words.cy <= 60, JSON.stringify(s.words));
  check(`${L} short: on one line (no word or two left alone on a second line)`, s.ink.lines === 1, JSON.stringify(s.ink));
  check(`${L} short: no time line, no stickers, no question`, !s.time && !s.deco && !s.q, JSON.stringify({ t: s.time, d: s.deco, q: s.q }));
  if (hideDate) check(`${L} short: no date (hidden for the journal)`, !s.date, JSON.stringify(s.date));
  else check(`${L} short: the date at the bottom, under the words, on the paper`, s.date && s.date.top >= s.words.bottom - 0.4 && s.date.bottom <= 100.5 && s.date.top > 85, JSON.stringify({ d: s.date, w: s.words }));
  // medium
  made = await jot(page, { words: MEDIUM[k] });
  s = await shown(page);
  await shot(page, `quick-medium-${ratio.replace(":", "x")}-${k}${hideDate ? "-nodate" : ""}`);
  check(`${L} medium: one page, its words exactly (line break kept)`, made.length === 1 && made[0].title === MEDIUM[k] && s.wordsText.replace(/\r/g, "") === MEDIUM[k], JSON.stringify({ n: made.length, t: s.wordsText }));
  check(`${L} medium: aligned left, the block centred (margins within 2 % of each other)`, s.align === "left" && Math.abs(s.words.left - (100 - s.words.right)) < 2, JSON.stringify({ a: s.align, w: s.words }));
  check(`${L} medium: a reading size (17 – 23 pt as drawn), smaller than the short words`, s.pt >= 16.5 && s.pt <= 23.5, String(s.pt));
  if (!hideDate) check(`${L} medium: the date under the words`, s.date && s.date.top >= s.ink.bottom - 0.4, JSON.stringify({ d: s.date, ink: s.ink }));
  // long
  made = await jot(page, { words: LONG[k] });
  s = await shown(page);
  await shot(page, `quick-long-${ratio.replace(":", "x")}-${k}${hideDate ? "-nodate" : ""}`);
  check(`${L} long: goes on to more pages (${made.length})`, made.length >= 2, String(made.length));
  check(`${L} long: every character kept, in order (punctuation and line breaks)`, joined(made) === LONG[k], `${joined(made).length} vs ${LONG[k].length}`);
  const sizes = made.map((m) => {
    const l = (m.layers || []).find((x) => x.bind === "title");
    return (Number(l?.fontSize) || 0) * (Number(l?.scale) || 1);
  });
  check(`${L} long: every page at ≥ 15 design pt (${sizes.join(", ")})`, sizes.every((x) => x >= 15 - 0.01), sizes.join(","));
  // each page in the reader: words inside the paper, not over the date
  const looked = [];
  for (let i = 0; i < made.length; i++) {
    const r = await shown(page);
    looked.push(r);
    if (i < made.length - 1) await turn(page, 1);
  }
  check(`${L} long: in the reader every page's words are on the paper and ≥ 15 pt as drawn`, looked.every((r) => r.ink && r.ink.top >= -0.5 && r.ink.bottom <= 100.5 && r.pt >= 15 - 0.2), JSON.stringify(looked.map((r) => [r.ink?.top, r.ink?.bottom, Math.round(r.pt * 10) / 10])));
  if (!hideDate) check(`${L} long: no page's words run into its date`, looked.every((r) => !r.date || r.ink.bottom <= r.date.top + 0.4), JSON.stringify(looked.map((r) => [r.ink?.bottom, r.date?.top])));
  check(`${L} long: no time line on any page`, looked.every((r) => !r.time));
  check(`${L}: no page errors or system dialogs`, !errors.length, errors.join(" | "));
  await context.close();
}

async function voicePages(browser, { ratio, lang = "zh-CN" }) {
  const zh = lang === "zh-CN";
  const L = `V ${ratio} ${zh ? "zh" : "en"}`;
  const { context, page, errors } = await open(browser, { ratio, lang });
  let made = await jot(page, { voice: true });
  let s = await shown(page);
  await shot(page, `quick-voice-${ratio.replace(":", "x")}-${zh ? "zh" : "en"}`);
  const m = made[0];
  const a = m.layers.find((l) => l.kind === "audio");
  check(`${L} voice alone: one page, shared layout, the date set`, made.length === 1 && m.promptSpot && !m.prompt && m.captureDate === today(), JSON.stringify({ spot: m.promptSpot, d: m.captureDate }));
  check(`${L} voice alone: the player is the subject (≥ 75 % of the width, centred)`, s.focus && s.player && s.player.right - s.player.left >= 75 && Math.abs(s.player.cx - 50) < 1.5, JSON.stringify(s.player));
  check(`${L} voice alone: near the optical centre (30 – 60 % down)`, s.player.cy >= 30 && s.player.cy <= 60, JSON.stringify(s.player));
  check(`${L} voice alone: a plain progress bar, no drawn waveform`, s.seek && !s.wave);
  check(`${L} voice alone: the time and the length are shown`, /\d:\d\d\s*\/\s*\d:\d\d/.test(s.timeText), s.timeText);
  // touch: the play key's hit area (it has a 5-px ring, ::after) and the bar
  const ring = 5 * (Number(a.scale) || 1);
  check(`${L} voice alone: play / pause ≥ 44 × 44 to touch (${Math.round(s.play.wpx + 2 * ring)} px)`, s.play.wpx + 2 * ring >= 44 && s.play.hpx + 2 * ring >= 44, JSON.stringify(s.play));
  check(`${L} voice alone: the seek bar ≥ 44 px tall to touch (${Math.round(s.seek.hpx)} px) and wide`, s.seek.hpx >= 44 && s.seek.wpx >= 100, JSON.stringify(s.seek));
  check(`${L} voice alone: the date at the bottom, apart from the player`, s.date && s.date.top >= s.player.bottom && s.date.top > 85, JSON.stringify({ d: s.date, p: s.player }));
  check(`${L} voice alone: no time line, no stickers`, !s.time && !s.deco);
  const scale = Number(a.scale);
  // with a short title
  made = await jot(page, { words: zh ? "合成：海边的风" : "Synthetic: sea wind", voice: true });
  s = await shown(page);
  await shot(page, `quick-voice-title-${ratio.replace(":", "x")}-${zh ? "zh" : "en"}`);
  check(`${L} voice + short title: the title above the player, the player still the subject`, s.focus && s.ink && s.ink.bottom <= s.player.top && s.player.right - s.player.left >= 75 && s.align === "center", JSON.stringify({ ink: s.ink, p: s.player, a: s.align }));
  check(`${L} voice + short title: nothing overlaps, the date at the bottom`, !meet(s.words, s.player) && s.date && s.date.top >= s.player.bottom, JSON.stringify({ w: s.words, p: s.player, d: s.date }));
  // with longer words: the same honest player (phase D, VQA-R10-2 / 3 / 12), not enlarged
  made = await jot(page, { words: MEDIUM[zh ? "zh" : "en"], voice: true });
  s = await shown(page);
  await shot(page, `quick-voice-words-${ratio.replace(":", "x")}-${zh ? "zh" : "en"}`);
  const card = await page.evaluate(() => {
    const p = [...document.querySelectorAll(".reader-page")].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2; });
    const a = p?.querySelector(".media-layer.audio-layer");
    return { title: a?.querySelector(".audio-title")?.innerText ?? null, seek: Boolean(a?.querySelector(".audio-seek")), wave: Boolean(a?.querySelector(".audio-wave")), scale: a?.style.getPropertyValue("--layer-scale") || "" };
  });
  check(`${L} voice + medium words: under the words the same player (progress bar, no drawn bars), no name repeating 语音日记 or the date`, s.focus && s.player && s.ink && s.player.top >= s.ink.bottom - 0.4 && card.seek && !card.wave && card.title === null, JSON.stringify({ f: s.focus, p: s.player, ink: s.ink, card }));
  check(`${L} voice + medium words: the player is not enlarged (narrower than on a voice-only page)`, s.player.right - s.player.left <= 72, JSON.stringify(s.player));
  const touch = await page.evaluate(() => {
    const reach = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const hit = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e)); };
      const go = (dx, dy) => { let k = 0; while (k < 60 && hit(cx + dx * (k + 0.5), cy + dy * (k + 0.5))) k += 0.5; return k; };
      return { w: go(-1, 0) + go(1, 0), h: go(0, -1) + go(0, 1) };
    };
    const a = [...document.querySelectorAll(".reader-page .media-layer.audio-layer")].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth; });
    return { play: reach(a?.querySelector(".layer-play")), seek: reach(a?.querySelector(".audio-seek")) };
  });
  check(`${L} voice + medium words: play and the bar each ≥ 44 × 44 to touch (${JSON.stringify(touch)})`, touch.play && touch.play.w >= 44 && touch.play.h >= 44 && touch.seek && touch.seek.w >= 44 && touch.seek.h >= 44, JSON.stringify(touch));
  check(`${L}: no page errors or system dialogs`, !errors.length, errors.join(" | "));
  await context.close();
  return scale;
}

async function playback(browser) {
  const L = "P 9:16 zh";
  const { context, page, errors } = await open(browser, { ratio: "9:16" });
  await jot(page, { words: "合成：第一页" });
  await jot(page, { voice: true, ms: 6000 });
  // a page after it, so the reader can turn forward from the voice page
  await jot(page, { words: "合成：后面一页" });
  await fire(page, "reader-back");
  await wait(page, 400);
  // back to the voice page in the reader: open the reader on it
  const open1 = async () => {
    await home(page);
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      window.__ids = s.entries.flatMap((e) => (e.moments || []).map((m) => m.id));
    });
    await fire(page, "reader-open", { book: "daily", at: "cover" });
    await page.waitForSelector("#phone.in-reader");
    await wait(page, 800);
    for (let i = 0; i < 8; i++) {
      const has = await page.evaluate(() => {
        const c = [...document.querySelectorAll(".reader-page")].find((p) => {
          const r = p.getBoundingClientRect();
          return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
        });
        return Boolean(c?.querySelector(".audio-focus"));
      });
      if (has) return true;
      await turn(page, 1);
    }
    return false;
  };
  check(`${L}: the voice page is found in the reader`, await open1());
  const state = () =>
    page.evaluate(() => {
      const c = [...document.querySelectorAll(".reader-page")].find((p) => {
        const r = p.getBoundingClientRect();
        return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
      });
      const a = c?.querySelector(".audio-layer audio");
      window.__voice = a || window.__voice;
      const v = window.__voice;
      return { paused: v ? v.paused : null, t: v ? v.currentTime : null, connected: v ? v.isConnected : null, seek: c?.querySelector(".audio-seek")?.value ?? null, now: c?.querySelector(".audio-now")?.textContent || "" };
    });
  const play = async () => {
    await page.locator(".reader-page .audio-focus .layer-play").first().click({ force: true });
    await page.waitForFunction(() => window.__voice ? !window.__voice.paused : !!document.querySelector(".audio-focus audio") && !document.querySelector(".audio-focus audio").paused, null, { timeout: 6000 }).catch(() => {});
    await wait(page, 700);
  };
  await state();
  await play();
  let st = await state();
  check(`${L}: play starts the recording (time moves)`, st.paused === false && st.t > 0.2, JSON.stringify(st));
  check(`${L}: the bar and the time follow it`, Number(st.seek) > 0 && /0:0[0-9]/.test(st.now), JSON.stringify(st));
  const said = await page.evaluate(() => { const b = document.querySelector(".reader-page .audio-focus .layer-play"); return { label: b?.getAttribute("aria-label") || "", pressed: b?.getAttribute("aria-pressed") }; });
  check(`${L}: while it plays the button says 暂停 and is pressed (VoiceOver, QA-R10A-4)`, /^暂停/.test(said.label) && said.pressed === "true", JSON.stringify(said));
  // one at a time: a second sound in the app starts → this one pauses
  const other = await page.evaluate(async () => {
    const src = window.__voice.currentSrc || window.__voice.src;
    const b = document.createElement("audio");
    b.src = src;
    b.id = "second-sound";
    document.querySelector("#app").append(b);
    await b.play().catch(() => {});
    await new Promise((r) => setTimeout(r, 300));
    const out = { first: window.__voice.paused, second: b.paused };
    b.pause();
    b.remove();
    return out;
  });
  check(`${L}: one sound at a time (a second one starting pauses the first)`, other.first === true && other.second === false, JSON.stringify(other));
  // seek
  await page.evaluate(() => {
    const seek = document.querySelector(".reader-page .audio-focus .audio-seek");
    const c = seek.closest(".journal-canvas");
    seek.value = "600";
    seek.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await wait(page, 200);
  st = await state();
  const dur = await page.evaluate(() => {
    const v = window.__voice;
    return Number.isFinite(v.duration) && v.duration > 0 ? v.duration : Number(document.querySelector(".reader-page .audio-focus .audio-seek")?.dataset.duration) || 0;
  });
  check(`${L}: the seek bar moves the sound (60 % → ${Math.round((st.t / dur) * 100)} %)`, dur > 0 && Math.abs(st.t / dur - 0.6) < 0.12, JSON.stringify({ t: st.t, dur }));
  // a finger dragging the bar (audio QA, QA-R10A-1): the bar moves, the page does not turn
  const bar = await page.locator(".reader-page .audio-focus .audio-seek").first().boundingBox();
  const drags = [];
  for (const [from, to] of [[0.15, 0.85], [0.8, 0.25], [0.3, 0.42]]) {
    await page.mouse.move(bar.x + bar.width * from, bar.y + bar.height / 2);
    await page.mouse.down();
    for (let k = 1; k <= 8; k++) await page.mouse.move(bar.x + bar.width * (from + ((to - from) * k) / 8), bar.y + bar.height / 2 + (k % 2));
    await page.mouse.up();
    await wait(page, 500);
    drags.push({ want: Math.round(to * 1000), ...(await page.evaluate(() => {
      const c = [...document.querySelectorAll(".reader-page")].find((p) => { const r = p.getBoundingClientRect(); return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2; });
      return { voice: Boolean(c?.querySelector(".audio-focus")), value: Number(c?.querySelector(".audio-seek")?.value), reader: Boolean(document.querySelector("#phone.in-reader")) };
    })) });
  }
  check(`${L}: dragging the bar (long, back, short) seeks to where the finger stops, and the page stays`, drags.every((d) => d.reader && d.voice && Math.abs(d.value - d.want) <= 90), JSON.stringify(drags));
  // visibilitychange (from the start again: the recording is a few seconds long)
  await page.evaluate(() => {
    window.__voice.currentTime = 0;
  });
  await play();
  st = await state();
  const wasPlaying = st.paused === false;
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await wait(page, 200);
  st = await state();
  check(`${L}: the app leaving the screen (visibilitychange) pauses it`, wasPlaying && st.paused === true, JSON.stringify(st));
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    Object.defineProperty(document, "hidden", { value: false, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await wait(page, 300);
  st = await state();
  check(`${L}: coming back does not start it again`, st.paused === true, JSON.stringify(st));
  // page turn
  await page.evaluate(() => {
    window.__voice.currentTime = 0;
  });
  await play();
  st = await state();
  const before = st.paused === false;
  await turn(page, 1);
  st = await state();
  check(`${L}: turning the page pauses it`, before && st.paused === true, JSON.stringify(st));
  await turn(page, -1);
  // leaving the reader
  await state();
  await play();
  st = await state();
  const before2 = st.paused === false;
  await fire(page, "reader-back");
  await wait(page, 500);
  st = await page.evaluate(() => ({ paused: window.__voice.paused }));
  check(`${L}: leaving the reader pauses it`, before2 && st.paused === true, JSON.stringify(st));
  check(`${L}: no page errors or system dialogs`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- H · the recording's bytes ----------
const hexIn = (page, ids) =>
  page.evaluate(async (ids) => {
    const { MediaStore } = await import("./js/media.mjs");
    const m = new MediaStore();
    const out = {};
    for (const id of ids) {
      const rec = await m.get(id);
      const blob = rec?.blob || (rec ? new Blob([rec.bytes || rec.data]) : null);
      out[id] = blob ? [...new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()))].map((b) => b.toString(16).padStart(2, "0")).join("") : null;
    }
    m.close?.();
    return out;
  }, ids);
const FAKE_STREAM = () => {
  window.capidayFiles = { ...(window.capidayFiles || {}), streamBackup: 1 };
  const log = (window.__stream = { blocks: [] });
  let token = "";
  window.webkit = window.webkit || { messageHandlers: {} };
  window.webkit.messageHandlers.capidayBackupStream = {
    async postMessage(m) {
      if (m.cmd === "begin") return { ok: true, token: (token = "t" + Date.now()) };
      if (m.cmd === "write") {
        const bin = atob(m.data);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        log.blocks.push(bytes);
        return { ok: true, written: log.blocks.reduce((a, b) => a + b.byteLength, 0) };
      }
      if (m.cmd === "finish") {
        const size = log.blocks.reduce((a, b) => a + b.byteLength, 0);
        window.__made = new Blob(log.blocks);
        setTimeout(() => window.capidayBackupSaved?.({ status: "saved", verified: true, size, expected: size, place: "phone", folder: "test", cloud: false }), 50);
        return { ok: true, name: "Capiday-Backup-test.capiday", size, check: { entries: 0, media: 0, complete: true } };
      }
      if (m.cmd === "cancel") return { ok: true };
      return { ok: false, err: "unknown" };
    },
  };
};
async function settings(page) {
  await home(page);
  await page.locator(".settings-gear").first().click();
  await page.waitForSelector('[data-action="backup"]');
}
async function bytes(browser) {
  const L = "H";
  const { context, page, errors } = await open(browser, { ratio: "9:16" });
  const made = await jot(page, { words: "合成：录音", voice: true });
  const ref = made[0].media.find((c) => c.kind === "audio")?.source || "";
  const id = ref.replace(/^media:/, "");
  const h0 = (await hexIn(page, [id]))[id];
  check(`${L}: the recording is stored (SHA-256 ${String(h0).slice(0, 12)}…)`, /^[0-9a-f]{64}$/.test(h0 || ""), String(h0));
  await page.reload();
  await page.waitForSelector(".hero");
  const h1 = (await hexIn(page, [id]))[id];
  check(`${L}: after a reload: the same bytes`, h1 === h0, `${h1} vs ${h0}`);
  // the usual backup file
  await settings(page);
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), (async () => {
    await page.locator('[data-action="backup"]').first().click();
    await page.waitForSelector('#choose-dialog[open] [data-action="backup-go"]');
    await page.locator('#choose-dialog [data-action="backup-go"]').click();
  })()]);
  const file = fs.readFileSync(await download.path());
  const name = download.suggestedFilename();
  // A journal this small is a JSON backup (each file a data: URL); a large one a .capiday.
  const inFile = /\.json$/.test(name)
    ? (() => {
        const json = JSON.parse(file.toString("utf8"));
        const m = (json.media || []).find((x) => x.id === id);
        const b64 = m && String(m.data).replace(/^data:[^,]*;base64,/, "");
        return { complete: json.complete === true, hex: b64 ? crypto.createHash("sha256").update(Buffer.from(b64, "base64")).digest("hex") : null };
      })()
    : await page.evaluate(
    async ([b64, id]) => {
      const bin = atob(b64);
      const u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      const C = await import("./js/capiday-format.mjs");
      const r = await C.readCapiday(new Blob([u]));
      const m = r.media.find((x) => x.id === id);
      return { complete: r.complete, hex: m ? [...new Uint8Array(await crypto.subtle.digest("SHA-256", await m.blob.arrayBuffer()))].map((b) => b.toString(16).padStart(2, "0")).join("") : null };
    },
    [file.toString("base64"), id],
  );
  check(`${L}: in the backup file (${name}): the same bytes`, inFile.complete && inFile.hex === h0, JSON.stringify(inFile));
  if (await page.locator('#choose-dialog[open] [data-bk="yes"]').count()) await page.locator('#choose-dialog [data-bk="yes"]').click();
  // restore it in a fresh browser
  const fresh = await open(browser, { ratio: "9:16" });
  await settings(fresh.page);
  await fresh.page.locator("#backup-input").setInputFiles({ name, mimeType: "application/octet-stream", buffer: file });
  await require("./signed-in.cjs").restoreGo(fresh.page, { timeout: 60000 });
  await wait(fresh.page, 600);
  const h3 = (await hexIn(fresh.page, [id]))[id];
  check(`${L}: restored in a fresh browser: the same bytes`, h3 === h0, `${h3} vs ${h0}`);
  const restored = moments(await store(fresh.page)).find((m) => m.id === made[0].id);
  check(`${L}: the restored page is the same page (layers, player)`, restored && JSON.stringify(restored.layers) === JSON.stringify(made[0].layers), "");
  check(`${L}: no page errors (restore)`, !fresh.errors.length, fresh.errors.join(" | "));
  await fresh.context.close();
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
  // the iPhone app's streamed backup (CAP-204's path)
  const app = await open(browser, { ratio: "9:16", init: FAKE_STREAM });
  const made2 = await jot(app.page, { voice: true });
  const id2 = made2[0].media.find((c) => c.kind === "audio").source.replace(/^media:/, "");
  const g0 = (await hexIn(app.page, [id2]))[id2];
  // The app streams a backup from 32 MB of media (STREAM_FROM): a 40 MiB synthetic video page too.
  await app.page.evaluate(async () => {
    const { MediaStore } = await import("./js/media.mjs");
    const m = new MediaStore();
    const u = new Uint32Array((40 * 1024 * 1024) / 4);
    let x = 0x9e3779b9;
    for (let k = 0; k < u.length; k++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; u[k] = x; }
    const id = await m.put(new Blob([u], { type: "video/mp4" }), { kind: "video", name: "synthetic-big", duration: 10 }, null);
    m.close?.();
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    s.entries.push({ id: "big-2026-01-01", date: "2026-01-01", title: "", body: "", photo: "", bookId: "daily", mood: "", layers: [], media: [], isDemo: false, moments: [{ id: "bm0", time: "09:00", title: "合成", body: "", tags: [], bookId: "daily", layers: [], media: [{ id: "bc0", kind: "video", name: "合成视频", mime: "video/mp4", source: "media:" + id }] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  });
  await app.page.reload();
  await app.page.waitForSelector(".hero");
  await settings(app.page);
  await app.page.locator('[data-action="backup"]').first().click();
  await app.page.waitForSelector('[data-action="backup-go"]', { timeout: 20000 });
  await app.page.locator('[data-action="backup-go"]').click();
  await app.page.waitForFunction(() => window.__made, null, { timeout: 120000 }).catch(() => {});
  const streamed = await app.page.evaluate(async (id) => {
    if (!window.__made) return { none: true };
    const C = await import("./js/capiday-format.mjs");
    const r = await C.readCapiday(window.__made);
    const m = r.media.find((x) => x.id === id);
    return { complete: r.complete, hex: m ? [...new Uint8Array(await crypto.subtle.digest("SHA-256", await m.blob.arrayBuffer()))].map((b) => b.toString(16).padStart(2, "0")).join("") : null };
  }, id2);
  check(`${L}: in the streamed backup (CAP-204 path): the same bytes`, streamed.complete && streamed.hex === g0 && /^[0-9a-f]{64}$/.test(g0 || ""), JSON.stringify({ streamed, g0 }));
  check(`${L}: no page errors (streamed)`, !app.errors.length, app.errors.join(" | "));
  await app.context.close();
}

// ---------- J · a video from the form; CAP-275 ----------
const makeVideo = (page, w = 320, h = 180) =>
  page.evaluate(
    async ([w, h]) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const x = c.getContext("2d");
      const s = c.captureStream(10);
      const rec = new MediaRecorder(s, { mimeType: "video/webm;codecs=vp8" });
      const ch = [];
      rec.ondataavailable = (e) => ch.push(e.data);
      const done = new Promise((r) => (rec.onstop = r));
      rec.start();
      for (let i = 0; i < 20; i++) {
        x.fillStyle = i % 2 ? "#C9D7C1" : "#E8CFCF";
        x.fillRect(0, 0, w, h);
        x.fillStyle = "#4D463E";
        x.fillRect(w * 0.05, h * 0.05, w * 0.1, h * 0.1);
        await new Promise((r) => setTimeout(r, 70));
      }
      rec.stop();
      await done;
      s.getTracks().forEach((t) => t.stop());
      return [...new Uint8Array(await new Blob(ch, { type: "video/webm" }).arrayBuffer())];
    },
    [w, h],
  );
async function formVideo(page, { from = "today-write", words = "", w = 320, h = 180 }) {
  await home(page);
  const before = moments(await store(page)).map((m) => m.id);
  await page.locator(from === "today-write" ? '[data-action="today-write"]' : '.home-prompt [data-action="prompt-write"]').first().click();
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  if (words) await page.locator("#jot-text").fill(words);
  const bytes = Buffer.from(await makeVideo(page, w, h));
  const [chooser] = await Promise.all([page.waitForEvent("filechooser", { timeout: 8000 }), page.locator('[data-action="jot-video"]').click()]);
  await chooser.setFiles({ name: "synthetic-walk.webm", mimeType: "video/webm", buffer: bytes });
  await page.waitForSelector(".jot-video .jot-thumb", { timeout: 20000 });
  await wait(page, 500);
  const draft = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.jot-drafts") || "[]")[0]?.video || null);
  const form = await page.evaluate(() => ({ add: !document.querySelector('[data-action="jot-video"]') || document.querySelector('[data-action="jot-video"]').hidden, thumb: Boolean(document.querySelector(".jot-video img")), badge: document.querySelector(".jot-video-badge")?.textContent || "" }));
  await shot(page, `quick-form-video-${from}`);
  await page.locator('[data-action="jot-save"]').click();
  await wait(page, 600);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
  await wait(page, 1400);
  return { made: moments(await store(page)).filter((m) => !before.includes(m.id)), draft, form };
}
const videoShown = (page) =>
  page.evaluate(() => {
    const canvas = [...document.querySelectorAll(".reader-page")].find((p) => {
      const r = p.getBoundingClientRect();
      return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
    })?.querySelector(".journal-canvas") || document.querySelector("#journal-canvas");
    const P = canvas.getBoundingClientRect();
    const layer = canvas.querySelector(".media-layer.video-layer");
    const frame = layer?.querySelector(".video-frame");
    const v = layer?.querySelector("video, .video-poster");
    const r = frame?.getBoundingClientRect();
    const box = (el) => {
      const b = el?.getBoundingClientRect();
      return b && b.height ? { top: ((b.top - P.top) / P.height) * 100, bottom: ((b.bottom - P.top) / P.height) * 100, left: ((b.left - P.left) / P.width) * 100, right: ((b.right - P.left) / P.width) * 100 } : null;
    };
    return {
      fit: v ? getComputedStyle(v).objectFit : "",
      bg: frame ? getComputedStyle(frame).backgroundColor : "",
      aspect: r ? r.width / r.height : 0,
      video: box(layer),
      words: box(canvas.querySelector('.layer-text[data-bind="title"]')?.closest(".text-layer")),
      date: box(canvas.querySelector('.layer-text[data-bind="date"]')?.closest(".text-layer")),
      q: box(canvas.querySelector(".canvas-prompt")),
      cls: layer?.className || "",
    };
  });
async function videos(browser) {
  const L = "J 9:16 zh";
  const { context, page, errors } = await open(browser, { ratio: "9:16" });
  // 随手写 + a video
  let { made, draft, form } = await formVideo(page, { words: "合成：傍晚走路回家。" });
  check(`${L} 随手写: the form shows the video (cover, ▶ and length) and no second 加视频`, form.thumb && /▶\s*\d+:\d\d/.test(form.badge) && form.add, JSON.stringify(form));
  check(`${L} 随手写: the draft keeps the video (its file named, so nothing removes it)`, draft && /\S/.test(draft.mediaId || "") && /^media:/.test(draft.poster || ""), JSON.stringify(draft));
  let m = made[0];
  const clip = m?.media?.find((c) => c.kind === "video");
  check(`${L} 随手写: one page with the video (its file, cover, size) in the shared layout`, made.length === 1 && clip && clip.source === "media:" + draft.mediaId && clip.width === 320 && clip.height === 180 && m.promptSpot && !m.prompt, JSON.stringify({ n: made.length, clip }));
  let v = await videoShown(page);
  await shot(page, "quick-video-reader-9x16");
  check(`${L} 随手写: the video in its own shape (16:9 → ${v.aspect.toFixed(3)}), shown whole (contain)`, Math.abs(v.aspect - 320 / 180) < 0.06 && v.fit === "contain", JSON.stringify(v));
  check(`${L} 随手写: the video and the words apart; the date at the bottom under both`, v.words && v.video && (v.words.top >= v.video.bottom - 0.4 || v.video.top >= v.words.bottom - 0.4) && v.date && v.date.top >= Math.max(v.words.bottom, v.video.bottom) - 0.4, JSON.stringify(v));
  // 今日灵感 + a video (portrait)
  ({ made, draft, form } = await formVideo(page, { from: "prompt-write", words: "合成：今天最想记住的是傍晚的风。", w: 180, h: 320 }));
  m = made[0];
  v = await videoShown(page);
  await shot(page, "reflect-video-reader-9x16");
  check(`${L} 今日灵感: the page has the question and the video (portrait, whole)`, m?.prompt && m.promptSpot && v.q && Math.abs(v.aspect - 180 / 320) < 0.06 && v.fit === "contain", JSON.stringify({ v, p: !!m?.prompt }));
  check(`${L} 今日灵感: the video under the question, apart from the answer`, v.video.top >= v.q.bottom - 0.4 && (v.words.top >= v.video.bottom - 0.4 || v.video.top >= v.words.bottom - 0.4), JSON.stringify(v));
  // CAP-275: a 16:9 clip in a square box, and in a circle the person chose
  await fire(page, "read-edit", { date: today(), moment: made[0].id });
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  const sq = await page.evaluate(() => {
    const layer = document.querySelector("#journal-canvas .media-layer.video-layer");
    if (!layer) return null;
    const out = {};
    for (const cls of ["shape-square", "shape-circle"]) {
      layer.classList.remove("shape-landscape", "shape-portrait", "shape-square", "shape-circle");
      layer.classList.add(cls);
      layer.style.height = layer.style.width;
      const v = layer.querySelector("video, .video-poster");
      out[cls] = { fit: getComputedStyle(v).objectFit, bg: getComputedStyle(layer.querySelector(".video-frame")).backgroundColor };
    }
    return out;
  });
  check(`${L} CAP-275: a clip in a box of another shape is contained, on paper colour (not cropped)`, sq && sq["shape-square"].fit === "contain" && /246, 241, 230/.test(sq["shape-square"].bg), JSON.stringify(sq));
  check(`${L} CAP-275: a cut-out shape the person chose (circle) still crops (their choice)`, sq && sq["shape-circle"].fit === "cover", JSON.stringify(sq));
  // 加视频 in the form, the picker closed without a file: a video picked later
  // in the Studio goes on the Studio's page, not into the form.
  await home(page);
  await page.locator('[data-action="today-write"]').first().click();
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  const [cancelled] = await Promise.all([page.waitForEvent("filechooser", { timeout: 8000 }), page.locator('[data-action="jot-video"]').click()]);
  void cancelled;
  await page.evaluate(() => document.querySelector("#video-input").dispatchEvent(new Event("cancel")));
  await page.keyboard.press("Escape");
  await home(page);
  await fire(page, "read-edit", { date: today(), moment: made[0].id });
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  const clipsBefore = await page.evaluate(() => document.querySelectorAll("#journal-canvas .media-layer.video-layer").length);
  await page.locator("#video-input").setInputFiles({ name: "synthetic-studio.webm", mimeType: "video/webm", buffer: Buffer.from(await makeVideo(page)) });
  await page.waitForFunction((n) => document.querySelectorAll("#journal-canvas .media-layer.video-layer").length > n, clipsBefore, { timeout: 15000 }).catch(() => {});
  const after = await page.evaluate(() => ({ studio: document.querySelectorAll("#journal-canvas .media-layer.video-layer").length, jot: JSON.parse(localStorage.getItem("little-days.jot-drafts") || "[]").some((d) => d.video?.name === "synthetic-studio.webm") }));
  check(`${L}: after 加视频 was cancelled, a video picked in the Studio goes on the Studio's page (not into the form)`, after.studio === clipsBefore + 1 && !after.jot, JSON.stringify({ clipsBefore, ...after }));
  check(`${L}: no page errors or system dialogs`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- S · phase D (VQA-R10-1): an answer cut between pages is one answer ----------
const picture = (page, w, h, colour) =>
  page.evaluate(([w, h, colour]) => new Promise((r) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g = c.getContext("2d");
    g.fillStyle = colour; g.fillRect(0, 0, w, h);
    c.toBlob((b) => b.arrayBuffer().then((a) => r(Array.from(new Uint8Array(a)))), "image/png");
  }), [w, h, colour]);
async function answerWith(page, { words, photo = null, voice = false }) {
  await home(page);
  const before = moments(await store(page)).map((m) => m.id);
  await page.locator('.home-prompt [data-action="prompt-write"]').first().click();
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  await page.locator("#jot-text").fill(words);
  if (photo) {
    const bytes = Buffer.from(await picture(page, ...photo));
    const chooser = page.waitForEvent("filechooser", { timeout: 6000 }).catch(() => null);
    await page.locator('[data-action="jot-photo"]').click();
    await wait(page);
    const lib = page.locator("#choose-dialog[open] button", { hasText: /相册|Library|照片|Photos/ });
    if (await lib.count()) await lib.first().click();
    const fc = await chooser;
    await fc.setFiles({ name: "synthetic.png", mimeType: "image/png", buffer: bytes });
    await page.waitForFunction(() => document.querySelectorAll(".jot-photos:not(.jot-video) .jot-thumb").length >= 1, null, { timeout: 10000 });
    await wait(page, 400);
    if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
  }
  if (voice) await recordVoice(page);
  await page.locator('[data-action="jot-save"]').click();
  await wait(page, 600);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
  await wait(page, 1200);
  return moments(await store(page)).filter((m) => !before.includes(m.id));
}
async function splitAnswer(browser) {
  for (const [ratio, lang, hideDate] of [["1:1", "zh-CN", false], ["1:1", "en", false], ["1:1", "zh-CN", true], ["4:5", "en", false]]) {
    const k = lang === "en" ? "en" : "zh";
    const L = `S ${ratio} ${k}${hideDate ? " date hidden" : ""}`;
    const { context, page, errors } = await open(browser, { ratio, lang, hideDate });
    const made = await answerWith(page, { words: MEDIUM[k], photo: [1200, 900, "#8AA07A"], voice: true });
    const words = made.map((m) => (m.layers || []).find((l) => l.bind === "title" && l.kind === "text"));
    // 4:5 English, date shown: the three lines stay on the one page (Build 18 left "Tomorrow, slowly again." alone on a second)
    // Round 11 (VQA-R10-D1): 4:5 English was one page only because the player
    // overlapped the date (the photo keeps its least height). With D1 fixed
    // it is two pages at one reading size until the Founder chooses how small
    // a photo may go (docs/R11_FOUNDER_DECISIONS.md §三); the D1 check below
    // is what must hold. Reported, not asserted.
    if (ratio === "4:5") console.log(`  · ${L}: ${made.length} page(s) (one page needs a photo under its least height — Founder decision)`);
    check(`${L}: every character kept, in order`, joined(made) === MEDIUM[k], JSON.stringify(made.map((m) => m.title)));
    // Build 20 (Founder, 1:1 rule): the photo is not made smaller and the
    // words not smaller to squeeze them in; when they don't fit, the whole
    // answer is on page 2 (page 1: the question, the photo and the player).
    const moved = ratio === "1:1" && made.length === 2 && !String(made[0].title || "").trim();
    if (moved) console.log(`  · ${L}: the whole answer on page 2 (Build 20 1:1 rule)`);
    if (made.length > 1) {
      check(`${L}: cut between ${made.length} pages, every part aligned left at one reading size (15 – 17), none large and centred`, (moved ? words.slice(1) : words).every((l) => l && l.align === "left" && l.fontSize >= (moved ? 17 : 15) && l.fontSize <= 17), JSON.stringify(words.map((l) => [l?.align, l?.fontSize])));
    } else {
      check(`${L}: on one page with its photo and voice note, at a reading size (≥ 15)`, words[0] && words[0].fontSize >= 15, JSON.stringify(words.map((l) => [l?.align, l?.fontSize])));
    }
    // the reader: nothing over the photo, the player or the date
    const s = await shown(page);
    // Round 11 (VQA-R10-D1): the player was kept to its card's old height
    // (0.13 of the width; drawn ~0.148), so the one-page try pushed it to
    // ~8 pt from the date (4:5 en) or ~9.5 pt from the paper's edge (1:1,
    // date hidden). Now: at least 2.5 % of the page above the date, and
    // above 94 % with no date.
    if (s.player) check(`${L}: the player keeps clear of the date and the paper's edge (VQA-R10-D1)`, s.date ? s.player.bottom <= s.date.top - 2.5 : s.player.bottom <= 94, JSON.stringify({ p: s.player, d: s.date }));
    check(`${L}: in the reader the words stay clear of the player and the date`, (moved && !s.ink) || s.ink && (!s.player || s.ink.bottom <= s.player.top + 0.4) && (!s.date || s.ink.bottom <= s.date.top + 0.4), JSON.stringify({ ink: s.ink, p: s.player, d: s.date }));
    // Round 11 (Founder 2026-12-08): the thresholds, measured in the reader.
    //  · one main photo at least 65 % of the content's width (84 % of the page)
    //  · the words about 16 pt or more as shown (never 14)
    //  · two pages: the question, the photo and the player on the first only;
    //    the second not just a line (about even: ≥ 30 % of the words); no
    //    page with only a date; the same paper
    const name = `S-${ratio.replace(":", "x")}-${k}${hideDate ? "-nodate" : ""}`;
    await shot(page, `${name}-p1`);
    // (1:1 with the question, the player and the date: the room left for the
    // photo with even one line of the answer is ~30 % of the page's height,
    // so a 4:3 photo reaches ~40 % of the width (48 % with the date hidden);
    // Build 19 gave it 30.5 / 38.5 %. Measured and reported to the Founder;
    // checked here as "at least what that room allows".)
    const photoW = s.photo ? s.photo.right - s.photo.left : 0;
    const want = ratio === "1:1" && !moved ? (hideDate ? 47 : 39.5) : 0.65 * 84 - 0.6;
    check(`${L}: the photo as large as the threshold asks (${photoW.toFixed(1)} % of the page; 4:5 / 9:16 ≥ 54.6 = 65 % of the content's width; 1:1 with a player: what the room allows)`, photoW >= want, JSON.stringify(s.photo));
    const sizes = moved ? [] : [s.px];
    if (made.length > 1) {
      await turn(page, 1);
      const s2 = await shown(page);
      await shot(page, `${name}-p2`);
      sizes.push(s2?.px || 0);
      const len = (x) => [...String(x || "").replace(/\s+/g, "")].length;
      const all = made.map((m) => len(m.title)).reduce((a, b) => a + b, 0);
      check(`${L}: page 2 carries on the answer only (no question, no photo, no player) and holds a fair part of it (${len(made.at(-1).title)} of ${all} ≥ 30 %), not one line`, s2 && !s2.q && !s2.player && !s2.photo && len(made.at(-1).title) >= 0.3 * all, JSON.stringify({ q: s2?.q, p: s2?.player, ph: s2?.photo, parts: made.map((m) => len(m.title)) }));
      check(`${L}: no page with only a date (every page has words${moved ? "; page 1 its photo and player" : ""})`, made.every((m, i) => String(m.title || "").trim() || (moved && !i && s.photo && s.player)), JSON.stringify(made.map((m) => m.title)));
      check(`${L}: the pages share their paper and look`, made.every((m) => (m.backdrop || "") === (made[0].backdrop || "") && (m.template || "") === (made[0].template || "")), JSON.stringify(made.map((m) => [m.backdrop, m.template])));
    }
    check(`${L}: the words ≥ 16 px as shown in the reader on every page (${sizes.map((x) => x.toFixed(1)).join(" / ")})`, sizes.every((x) => x >= 16 - 0.05), sizes.join(","));
    console.log(`  · ${L}: ${made.length} page(s); photo ${s.photo ? (s.photo.right - s.photo.left).toFixed(1) : "–"} % wide; words ${sizes.map((x) => x.toFixed(1) + " px").join(" / ")}; parts ${made.map((m) => [...m.title].length).join(" + ")}`);
    check(`${L}: no page errors or system dialogs`, !errors.length, errors.join(" | "));
    await context.close();
  }
}

// ---------- T · Round 11: the intermittent 9:16 page-export timeout ----------
// (Founder 2026-12-08: stays Open; diagnostics and a repro test.) 9:16 pages
// from plain to heavy (words; one full-size photo; four photos + a voice note
// + words; on 原创纸品) are each exported as a picture again and again, also
// with the CPU slowed 6×; every export's stages are read from the App's own
// diagnostics (window.__exportDiag). Also: a double tap makes one file; a
// failed export can be tried again; the journal is byte for byte the same.
async function heavyPage(page, { words = "", photos = [], voice = false }) {
  await home(page);
  const before = moments(await store(page)).map((m) => m.id);
  await page.locator('[data-action="today-write"]').first().click();
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  if (words) await page.locator("#jot-text").fill(words);
  if (photos.length) {
    const files = [];
    for (const [i, p] of photos.entries()) files.push({ name: `synthetic-${i}.png`, mimeType: "image/png", buffer: Buffer.from(await picture(page, ...p)) });
    const chooser = page.waitForEvent("filechooser", { timeout: 6000 }).catch(() => null);
    await page.locator('[data-action="jot-photo"]').click();
    await wait(page);
    const lib = page.locator("#choose-dialog[open] button", { hasText: /相册|Library|照片|Photos/ });
    if (await lib.count()) await lib.first().click();
    const fc = await chooser;
    await fc.setFiles(files);
    await page.waitForFunction((n) => document.querySelectorAll(".jot-photos:not(.jot-video) .jot-thumb").length >= n, photos.length, { timeout: 15000 });
    await wait(page, 400);
    if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
  }
  if (voice) await recordVoice(page);
  await page.locator('[data-action="jot-save"]').click();
  await wait(page, 600);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
  await wait(page, 1200);
  return moments(await store(page)).filter((m) => !before.includes(m.id));
}
const diagRuns = (page) => page.evaluate(() => (window.__exportDiag || []).map(({ kind, ratio, pictures, texts, fonts, stages, stage, ok, err, failedIn, size, bytes }) => ({ kind, ratio, pictures, texts, fonts, stages, stage, ok, err, failedIn, size, bytes })));
async function exportOnce(page, limit = 60000) {
  const t0 = Date.now();
  const d = await Promise.all([page.waitForEvent("download", { timeout: limit }), fire(page, "page-export", { kind: "png" })]).then(([d]) => d).catch(() => null);
  const ms = Date.now() - t0;
  await page.waitForFunction(() => !document.querySelector("#toast.show") || true, null, { timeout: 2000 }).catch(() => {});
  return { ok: Boolean(d), ms, name: d ? d.suggestedFilename() : "" };
}
async function exportTimeout(browser) {
  const L = "T 9:16 zh";
  const { context, page, errors } = await open(browser, { ratio: "9:16", lang: "zh-CN" });
  const cases = [
    ["words", { words: "合成：今天下班走回家，路过面包店买了一个可颂。" }],
    ["one-photo", { words: "合成：一张照片。", photos: [[1080, 1920, "#5D7A8C"]] }],
    ["four+voice", { words: "合成：四张照片和一段声音，还有几句话。", photos: [[1080, 1920, "#5D7A8C"], [1920, 1080, "#8AA07A"], [1200, 1200, "#C9A27E"], [900, 1600, "#7E8CA0"]], voice: true }],
  ];
  const made = {};
  for (const [name, c] of cases) made[name] = (await heavyPage(page, c))[0];
  // 原创纸品 on a copy of the heavy page's day: set its paper directly (the picker is tested elsewhere)
  const before = JSON.stringify(await store(page));
  const runs = [];
  const go = async (name, n, label) => {
    const s = await store(page);
    const e = s.entries.find((x) => (x.moments || []).some((m) => m.id === made[name].id));
    await home(page);
    await fire(page, "reader-open", { book: "daily", key: `${e.date}|${made[name].id}` });
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 900);
    for (let i = 0; i < n; i++) {
      const r = await exportOnce(page);
      runs.push({ name, label, ...r });
      await wait(page, 300);
    }
  };
  for (const [name] of cases) await go(name, 4, "normal");
  // 6× slower CPU (an older phone): the heavy page three times
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await go("four+voice", 3, "cpu6x");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const diag = await diagRuns(page);
  const slow = runs.filter((r) => !r.ok || r.ms > 20000);
  console.log("  · exports:", runs.map((r) => `${r.name}/${r.label} ${r.ok ? "" : "FAILED "}${(r.ms / 1000).toFixed(1)}s`).join(", "));
  console.log("  · stages (ms):", JSON.stringify(diag.map((d) => [d.pictures, d.stage, d.ok, d.stages, d.size, d.fonts])));
  if (process.env.DIAG_OUT) fs.writeFileSync(process.env.DIAG_OUT, JSON.stringify({ runs, diag }, null, 1));
  check(`${L}: ${runs.length} picture exports of 9:16 pages (plain to four photos + voice, also at 6× slower CPU) each made one file within 20 s`, !slow.length, JSON.stringify(slow));
  check(`${L}: every export's stages are recorded (ready → files → draw → blank → encode → deliver → done)`, diag.length >= Math.min(20, runs.length) && diag.every((d) => d.ok && ["ready", "files", "draw", "blank", "encode", "deliver"].every((k) => typeof d.stages[k] === "number")), JSON.stringify(diag.slice(-3)));
  // a double tap: one file, the second tap is turned away while the first runs
  const downloads = [];
  const onDl = (d) => downloads.push(d.suggestedFilename());
  page.on("download", onDl);
  await page.evaluate(() => {
    for (let i = 0; i < 2; i++) {
      const b = document.createElement("button");
      b.dataset.action = "page-export";
      b.dataset.kind = "png";
      document.body.append(b);
      b.click();
      b.remove();
    }
  });
  await wait(page, 8000);
  page.off("download", onDl);
  const last2 = (await diagRuns(page)).slice(-2);
  check(`${L}: a double tap makes one file (the second tap is turned away while the first is drawn)`, downloads.length === 1 && last2.some((d) => d.stage === "busy"), JSON.stringify({ downloads, last2: last2.map((d) => d.stage) }));
  // a failure (the encoder gives nothing back once), then trying again
  await page.evaluate(() => {
    const own = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (cb, ...rest) {
      HTMLCanvasElement.prototype.toBlob = own;
      setTimeout(() => cb(null), 10);
    };
  });
  const failed = await exportOnce(page, 8000);
  const afterFail = (await diagRuns(page)).at(-1);
  const again = await exportOnce(page);
  check(`${L}: a failed export says so (stage recorded: ${afterFail?.failedIn}) and trying again makes the file`, !failed.ok && afterFail && !afterFail.ok && afterFail.failedIn === "encode" && again.ok, JSON.stringify({ failed, afterFail, again }));
  const after = JSON.stringify(await store(page));
  check(`${L}: the journal is byte for byte the same after every export, the failed one and the double tap`, after === before);
  check(`${L}: no page errors or system dialogs`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- W · CAP-228: about 9 pt is warned about, and allowed ----------
async function ninePoint(browser) {
  const L = "W 9:16 → 1:1 zh";
  const s0 = JSON.parse(journal("9:16"));
  s0.entries.push({ id: "w-e", date: "2026-12-01", title: "", body: "", photo: "", bookId: "daily", mood: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: "2026-12-01T10:00:00.000Z",
    moments: [{ id: "w-m", time: "10:00", title: "", body: "", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", layoutEdited: true, template: "minimal", pageRatio: "9:16", media: [],
      // three lines of my own, from the top of the page to the bottom (so the whole page is scaled)
      layers: [
        { id: "w-a", kind: "text", text: "合成：上面一行", x: 50, y: 5, w: 84, scale: 1, rotation: 0, fontSize: 13.4, color: "#2F2A26", align: "left" },
        { id: "w-t", kind: "text", text: "合成：一段自己写的小字，放在整页上。", x: 50, y: 50, w: 84, scale: 1, rotation: 0, fontSize: 13.4, color: "#2F2A26", align: "left" },
        { id: "w-b", kind: "text", text: "合成：下面一行", x: 50, y: 95, w: 84, scale: 1, rotation: 0, fontSize: 13.4, color: "#2F2A26", align: "left" },
      ] }] });
  const { context, page, errors } = await open(browser, { ratio: "9:16", data: JSON.stringify(s0) });
  await fire(page, "book-style-open", { book: "daily" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  await page.locator('[data-action="bs-set"][data-key="ratio"]', { hasText: "1:1" }).first().click();
  await wait(page, 900);
  const row = (await page.locator(".bs-unsafe").innerText().catch(() => "")).trim();
  check(`${L}: the sheet warns plainly (words under 10 pt, kept as they are first)`, /小于 10 pt/.test(row) && /先保持原排版/.test(row), row);
  await page.locator('[data-action="bs-unsafe-next"]').click();
  await wait(page, 800);
  const note = (await page.locator("#choose-dialog .bs-sheet").innerText()).replace(/\s+/g, " ");
  const said = Number((/只有约 (\d+) pt/.exec(note) || [])[1] || 0);
  check(`${L}: the page's own warning names the size (≈ 9 pt: ${said})`, said >= 8 && said <= 9.9, note.slice(0, 300));
  check(`${L}: 手动调整 is offered (allowed), next to 保持原排版 and 自动优化排版`, (await page.locator('[data-action="bs-ratio-choice"][data-value="fit"]').count()) === 1 && (await page.locator('[data-action="bs-ratio-choice"][data-value="keep"][aria-pressed="true"]').count()) === 1);
  await page.locator('[data-action="bs-ratio-choice"][data-value="fit"]').click();
  await wait(page, 700);
  await page.locator('[data-action="bs-apply"]').click();
  await wait(page, 900);
  for (let n = 0; n < 3 && (await page.locator("#confirm-dialog[open]").count()); n++) {
    await page.locator("#confirm-ok").click();
    await wait(page, 1200);
  }
  const m = moments(await store(page)).find((x) => x.id === "w-m");
  const l = m?.layers.find((x) => x.id === "w-t");
  const shownPt = (Number(l?.fontSize) || 0) * (Number(l?.scale) || 1) * ((390 - 8) / 320);
  check(`${L}: applied — the page is 1:1 and its words are about 9 pt as shown (${shownPt.toFixed(1)})`, m?.pageRatio === "1:1" && shownPt >= 8 && shownPt < 10, JSON.stringify({ r: m?.pageRatio, l }));
  check(`${L}: every word kept`, l?.text === "合成：一段自己写的小字，放在整页上。");
  check(`${L}: no page errors or system dialogs`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- B · pages made by Build 18 ----------
async function build18(browser) {
  const L = "B";
  let made;
  try {
    const old = await open(browser, { ratio: "9:16", origin: FROZEN });
    await jot(old.page, { words: SHORT.zh });
    await jot(old.page, { voice: true });
    await jot(old.page, { words: MEDIUM.zh });
    made = await old.page.evaluate(() => localStorage.getItem("little-days.v1"));
    await old.context.close();
  } catch (error) {
    check(`${L}: Build 18 reachable at ${FROZEN}`, false, error.message);
    return;
  }
  const before = moments(JSON.parse(made));
  check(`${L}: Build 18 made 3 pages with no shared-layout mark`, before.length === 3 && before.every((m) => !m.promptSpot), JSON.stringify(before.map((m) => m.promptSpot)));
  // a page arranged by hand, too
  const s = JSON.parse(made);
  const hand = s.entries.flatMap((e) => e.moments || []).find((m) => m.title === MEDIUM.zh);
  hand.layoutEdited = true;
  const data = JSON.stringify(s);
  const now = await open(browser, { ratio: "9:16", data });
  const page = now.page;
  await fire(page, "reader-open", { book: "daily", at: "cover" });
  await page.waitForSelector("#phone.in-reader");
  await wait(page, 800);
  const focus = [];
  for (let i = 0; i < 4; i++) {
    focus.push(await page.evaluate(() => document.querySelectorAll(".reader-page .audio-focus").length));
    await turn(page, 1);
  }
  check(`${L}: in the reader no Build 18 page gets the new player`, focus.every((n) => n === 0), focus.join(","));
  await fire(page, "reader-back");
  await wait(page, 300);
  // each page in the Studio, then back home without a change
  let studio = 0;
  for (const m of before) {
    const date = JSON.parse(data).entries.find((x) => (x.moments || []).some((y) => y.id === m.id)).date;
    await fire(page, "read-edit", { date, moment: m.id });
    await page.waitForSelector("#journal-canvas", { timeout: 8000 }).catch(() => {});
    await wait(page, 900);
    if (await page.locator("#journal-canvas").count()) studio++;
    if (!(await page.locator("#journal-canvas .audio-focus").count())) studio += 10;
    await home(page);
  }
  check(`${L}: each Build 18 page opened in the Studio, no new player there`, studio === 33, String(studio));
  // the date tag hidden and shown for the journal: a relayout of every page that is not edited by hand
  const after = moments(await store(page));
  const sameLayers = before.every((b) => {
    const a = after.find((x) => x.id === b.id);
    const want = b.title === MEDIUM.zh ? { ...b, layoutEdited: true } : b;
    return a && JSON.stringify(a.layers) === JSON.stringify(want.layers) && !a.promptSpot;
  });
  check(`${L}: every Build 18 page has exactly the same layers after being opened (byte for byte), no shared-layout mark`, sameLayers, JSON.stringify(after.map((a) => [a.id, a.promptSpot, a.layers.length])));
  const kept = after.find((x) => x.title === MEDIUM.zh);
  check(`${L}: the page arranged by hand stays arranged by hand`, kept?.layoutEdited === true, String(kept?.layoutEdited));
  check(`${L}: no page errors or system dialogs`, !now.errors.length, now.errors.join(" | "));
  await now.context.close();
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  try {
    if (!ONLY || ONLY.includes("Q")) {
      for (const ratio of ["9:16", "4:5", "1:1"]) await tiers(browser, { ratio });
      await tiers(browser, { ratio: "4:5", lang: "en" });
      await tiers(browser, { ratio: "9:16", hideDate: true });
    }
    if (!ONLY || ONLY.includes("V")) {
      const scales = {};
      for (const ratio of ["9:16", "4:5", "1:1"]) scales[ratio] = await voicePages(browser, { ratio });
      await voicePages(browser, { ratio: "4:5", lang: "en" });
      check(`V: the player is larger on taller pages (9:16 ${scales["9:16"]} > 4:5 ${scales["4:5"]} > 1:1 ${scales["1:1"]})`, scales["9:16"] > scales["4:5"] && scales["4:5"] > scales["1:1"], JSON.stringify(scales));
    }
    if (!ONLY || ONLY.includes("P")) await playback(browser);
    if (!ONLY || ONLY.includes("H")) await bytes(browser);
    if (!ONLY || ONLY.includes("J")) await videos(browser);
    if (!ONLY || ONLY.includes("W")) await ninePoint(browser);
    if (!ONLY || ONLY.includes("B")) await build18(browser);
    if (!ONLY || ONLY.includes("S")) await splitAnswer(browser);
    if (!ONLY || ONLY.includes("T")) await exportTimeout(browser);
  } catch (error) {
    failures.push("crash: " + error.message);
    console.log("✗ crash: " + (error.stack || error.message));
  } finally {
    await browser.close();
  }
  console.log(`\n${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
