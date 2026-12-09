// Round 11 · Capiday Originals / 开铺原创纸品. Chromium, an emulated phone with a
// fake microphone; not an iPhone. Synthetic words, pictures and a synthetic
// recording only.
//  A  the picker (zh / en): 原创纸品 in 背景与纸张 (sheet and the paper tool),
//     three series groups, 12 same-shape thumbnails, all free (no lock / price),
//     a tap previews at once (no confirm step), the choice is clearly selected,
//     every tile ≥ 44 pt; 应用 keeps "scene:orig-…" in the page's backdrop.
//  R  pages of the 7 kinds (短文字 · 长文字 · 单张照片 · 多张照片 · 纯录音 · 今日灵感 ·
//     混合媒体), made the way a person makes them, on papers of each series, in
//     9:16 / 4:5 / 1:1: the editor, the reader and the exported picture (and
//     PDF) show the same paper; the App's layout keeps every word, photo and
//     player clear of the paper's decorations (measured on screen, editor and
//     reader); the art is where the export draws it (same boxes); the share
//     mark never sits on a decoration; nothing is cut or removed.
//  E  a page arranged by hand: changing its paper moves nothing (every layer's
//     place byte for byte) and the sheet says it is over a decoration.
//  K  old pages: a journal of earlier kinds of pages (every old paper and
//     background) renders exactly as V10.125 did (every pixel of the export),
//     and opening it changes nothing saved.
//  B  a backup keeps the chosen paper; restored on an empty device, the page
//     shows the same paper.
//  O  build 19 (OLD_URL) opens a journal with an Original paper: no error,
//     the stored paper id is not changed, the page shows plain paper.
//  N  no request leaves this site; the paper's art is bundled (originals/…).
// EVIDENCE=<dir> saves the screenshots and exported files for the sheets.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const SS = require("./signed-in.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const BASELINE = process.env.BASELINE_URL || ""; // V10.125 (before Originals), for K
const OLD = process.env.OLD_URL || ""; // build 19, for O
const EVIDENCE = process.env.EVIDENCE || "";
const ONLY = process.env.ONLY || "";
const RATIOS = (process.env.RATIOS || "9:16,4:5,1:1").split(",");
const PAPERS = (process.env.PAPERS || "sig-stamp,cap-yarn,sea-autumn").split(",");
const KINDS = (process.env.KINDS || "short,long,photo,photos,voice,prompt,mixed").split(",");
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const ALL_PAPERS = ["sig-cream", "sig-letter", "sig-stamp", "sig-frame", "cap-yarn", "cap-reading", "cap-peek", "cap-night", "sea-spring", "sea-summer", "sea-autumn", "sea-winter"];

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
const journal = (ratio) => ({ schemaVersion: 1, habits: [], books: [{ id: "daily", title: "合成：我的手帐", category: "Daily Life", color: "blush", cover: "🌷", coverTemplate: "magazine-jp", coverRestyled: true, visibility: "private", description: "", coverDecoration: "tulip", coverFont: "elegant", fields: [], bookStyle: {}, ...(ratio === "4:5" ? {} : { pageRatio: ratio }) }], checks: [], drafts: {}, entries: [], reflections: [], recordedDays: {} });

async function open(browser, { ratio = "9:16", lang = "zh-CN", url = base, data = null } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang, acceptDownloads: true });
  await context.addInitScript(
    ([lang, day, data]) => {
      window.webkit = window.webkit || { messageHandlers: {} };
      window.webkit.messageHandlers.littleDaysHaptics = { postMessage() {} };
      window.__brandTest = {};
      // evidence pictures: no toast over the page (the toast is the App's, not the page's)
      document.addEventListener("DOMContentLoaded", () => { const st = document.createElement("style"); st.textContent = "#toast{visibility:hidden!important}"; document.head.append(st); });
      Object.defineProperty(navigator, "canShare", { value: () => false, configurable: true });
      if (sessionStorage.getItem("r11")) return;
      sessionStorage.setItem("r11", "1");
      localStorage.setItem("little-days.language", lang);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("little-days.celebrated", day);
      localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
      localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
      localStorage.setItem("little-days.v1", data);
    },
    [lang, today(), data || JSON.stringify(journal(ratio))],
  );
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(url + "/");
  await page.waitForSelector(".hero");
  return { context, page, errors, requests };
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
async function recordVoice(page, ms = 1500) {
  await page.locator('[data-action="take-start"][data-where="jot"]').click();
  await page.waitForSelector(".take.recording", { timeout: 8000 });
  await wait(page, ms);
  await page.locator('[data-action="take-stop"]').click();
  await page.waitForSelector(".take.review", { timeout: 8000 });
  await page.locator('[data-action="take-keep"]').click();
  await page.waitForSelector(".take.kept", { timeout: 8000 });
  await wait(page, 300);
}
// 随手写 / 今日灵感 from Home; returns the new pages.
async function jot(page, { words = "", photos = [], voice = false, prompt = false } = {}) {
  await home(page);
  const before = moments(await store(page)).map((m) => m.id);
  if (prompt) await fire(page, "prompt-write");
  else await page.locator('[data-action="today-write"]').first().click();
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
  await page.waitForSelector("#phone.in-reader", { timeout: 20000 });
  await wait(page, 800);
  return moments(await store(page)).filter((m) => !before.includes(m.id));
}
const LONG_ZH =
  "合成：今天把房间整理了一遍，旧的明信片一张一张收进盒子里。下午去了河边，风很大，树叶一直在响。回来的路上买了一袋橘子，剥开的时候整个手都是香的。晚上煮了一锅汤，打开窗户听楼下的人说话。想起去年这个时候还在另一座城市，日子过得很快，但是今天很慢，很好。睡前把明天要做的事写在小卡片上，夹进这本手帐里。";
const LONG_EN =
  "Synthetic: tidied the room today and put the old postcards into a box one by one. In the afternoon I walked by the river; the wind was strong and the leaves kept rustling. On the way back I bought a bag of oranges, and my hands smelled of them for hours. In the evening I made soup and opened the window to hear the street. A year ago I was in another city; the days go fast, but today was slow and good.";
async function makeKinds(page, lang) {
  const zh = !/^en/.test(lang);
  const ids = {};
  const want = (k) => KINDS.includes(k);
  if (want("short")) ids.short = (await jot(page, { words: zh ? "合成：今天的风很轻。" : "Synthetic: a light wind today." }))[0].id;
  if (want("long")) ids.long = (await jot(page, { words: zh ? LONG_ZH : LONG_EN }))[0].id;
  if (want("photo")) ids.photo = (await jot(page, { photos: [[1200, 900, "#8FA88A"]] }))[0].id;
  if (want("photos")) ids.photos = (await jot(page, { photos: [[1200, 900, "#8FA88A"], [900, 1200, "#C9A27A"], [1000, 1000, "#7D93A8"]] }))[0].id;
  if (want("voice")) ids.voice = (await jot(page, { voice: true }))[0].id;
  if (want("prompt")) ids.prompt = (await jot(page, { prompt: true, words: zh ? "合成：想念外婆做的汤。" : "Synthetic: I miss grandma's soup." }))[0].id;
  if (want("mixed")) ids.mixed = (await jot(page, { words: zh ? "合成：公园散步，拍了一张，也录了一段鸟叫。" : "Synthetic: a walk in the park, a photo and some birdsong.", photos: [[900, 1200, "#C9A27A"]], voice: true }))[0].id;
  return ids;
}
async function studio(page, id) {
  await home(page);
  const s = await store(page);
  const e = s.entries.find((x) => (x.moments || []).some((m) => m.id === id));
  await fire(page, "read-edit", { date: e.date, moment: id });
  await page.waitForSelector("#journal-canvas", { timeout: 15000 });
  await wait(page, 600);
}
async function saveStudio(page) {
  await page.locator('.studio-bar [data-action="save-entry"]').first().click();
  await page.waitForSelector("#phone.in-reader", { timeout: 20000 }).catch(() => null);
  await wait(page, 600);
}
async function readerAt(page, id) {
  await home(page);
  const s = await store(page);
  const entry = s.entries.find((e) => (e.moments || []).some((m) => m.id === id));
  await fire(page, "reader-open", { book: "daily", key: `${entry.date}|${id}` });
  await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
  await wait(page, 900);
}
async function openSheet(page) {
  await fire(page, "open-backdrops");
  await page.waitForSelector("#choose-dialog[open] .bg-sheet .orig-picker");
  await wait(page, 300);
}
// Waits until every <img> of the paper in `scope` has loaded.
const artLoaded = (page, scope) =>
  page.waitForFunction((scope) => [...document.querySelectorAll(`${scope} .orig-paper img`)].every((i) => i.complete && i.naturalWidth > 0), scope, { timeout: 15000 });
// On screen: the paper's art boxes and every content box (page-relative %).
const GEOM = `
window.__geom = (sel) => {
  const pageEl = document.querySelector(sel);
  if (!pageEl) return null;
  const P = pageEl.getBoundingClientRect();
  const rel = (r) => ({ l: (r.left - P.left) / P.width * 100, r: (r.right - P.left) / P.width * 100, t: (r.top - P.top) / P.height * 100, b: (r.bottom - P.top) / P.height * 100 });
  const art = [...pageEl.querySelectorAll(".orig-paper .op-art")].map((i) => ({ src: i.getAttribute("src"), ...rel(i.getBoundingClientRect()) }));
  const content = [];
  const visible = (el) => { const s = getComputedStyle(el); return s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0.05; };
  for (const el of pageEl.querySelectorAll(":scope > .layer, :scope > .canvas-prompt, :scope > .canvas-prompt-rule")) {
    if (el.classList.contains("folio-layer") || !visible(el)) continue;
    // a text layer: the lines themselves (its box may be wider than its words)
    const rects = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) { if (!n.textContent.trim()) continue; const range = document.createRange(); range.selectNodeContents(n); for (const r of range.getClientRects()) if (r.width && r.height) rects.push(r); }
    const box = el.classList.contains("text-layer") && rects.length ? rects.reduce((a, r) => ({ left: Math.min(a.left, r.left), right: Math.max(a.right, r.right), top: Math.min(a.top, r.top), bottom: Math.max(a.bottom, r.bottom) }), { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 }) : el.getBoundingClientRect();
    if (box.right - box.left < 1) continue;
    content.push({ what: el.className.split(" ").slice(0, 3).join("."), ...rel(box) });
  }
  return { art, content, w: P.width, h: P.height, paper: pageEl.querySelector(".orig-paper")?.dataset.paper || "" };
};`;
const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
// zones: the paper's keep-clear parts (its art, the letterhead rule, the
// frame's edges), as the App defines them (originals.mjs keepClear), in %.
function clashes(g, zones) {
  const out = [];
  for (const c of g.content) for (const a of zones) if (hit(c, a)) out.push(`${c.what} [${[c.l, c.t, c.r, c.b].map((n) => n.toFixed(1))}] × ${a.src} [${[a.l, a.t, a.r, a.b].map((n) => n.toFixed(1))}]`);
  return out;
}
async function applyPaper(page, ref, { shot = "" } = {}) {
  await openSheet(page);
  const t0 = Date.now();
  // (EXP-PAPER-TABS: on a page with another background the sheet opens on that tab)
  if (await page.locator('#choose-dialog [data-bg-panel="orig"][hidden]').count()) await page.locator('#choose-dialog .bg-tab[data-tab="orig"]').click();
  await page.locator(`#choose-dialog .orig-option[data-backdrop="${ref}"]`).click();
  await page.waitForFunction((id) => document.querySelector(`#choose-dialog .bg-paper .orig-paper[data-paper="${id}"]`), ref.replace("scene:orig-", ""), { timeout: 5000 });
  const ms = Date.now() - t0;
  await artLoaded(page, "#choose-dialog .bg-paper");
  if (shot) await page.screenshot({ path: shot });
  const selected = await page.evaluate((ref) => {
    const b = document.querySelector(`#choose-dialog .orig-option[data-backdrop="${ref}"]`);
    return { cls: b.classList.contains("selected"), aria: b.getAttribute("aria-pressed"), others: document.querySelectorAll("#choose-dialog .orig-option.selected").length, note: document.querySelector("#choose-dialog .bg-orig-note")?.hidden === false ? document.querySelector("#choose-dialog .bg-orig-note").textContent : "" };
  }, ref);
  await page.locator('#choose-dialog [data-action="bg-apply"]').click();
  await page.waitForFunction(() => !document.querySelector("#choose-dialog[open]"), null, { timeout: 5000 });
  await wait(page, 500);
  return { ms, selected };
}
async function brandSheet(page) {
  await fire(page, "reader-more");
  await page.waitForSelector('#choose-dialog[open] [data-action="brand-sheet"]');
  await page.locator('#choose-dialog [data-action="brand-sheet"]').click();
  await page.waitForSelector("#choose-dialog[open] .brand-sheet");
  await page.waitForFunction(() => window.__brandTest.preview, null, { timeout: 30000 });
}
async function exportFromSheet(page, kind = "png") {
  await page.evaluate(() => (window.__brandTest.export = null));
  const button = page.locator(`#choose-dialog [data-action="page-export"][data-kind="${kind}"]`);
  // (Round 11: once, in a run of four browsers at a time, this button was
  // "not stable" for 30 s. If it happens again, say where it was moving.)
  const moving = async () => {
    const boxes = [];
    for (let i = 0; i < 8; i++) {
      boxes.push(await button.boundingBox().catch(() => null));
      await wait(page, 120);
    }
    const info = await page.evaluate(() => {
      const d = document.querySelector("#choose-dialog");
      const s = d?.querySelector(".brand-sheet");
      return { open: d?.open, scrollTop: d?.scrollTop, sheetScroll: s?.scrollTop, h: d?.getBoundingClientRect().height, anims: document.getAnimations().map((a) => `${a.animationName || a.constructor.name}:${a.playState}:${a.effect?.target?.className || ""}`).slice(0, 8) };
    });
    if (EVIDENCE) await page.screenshot({ path: path.join(EVIDENCE, `unstable-${Date.now()}.png`) });
    return JSON.stringify({ boxes: boxes.map((b) => b && [b.x, b.y, b.width, b.height].map(Math.round)), info });
  };
  // Round 11 (9:16 export timeout, open): a file that never comes says at
  // which stage the export stopped (window.__exportDiag, local only).
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 60000 }).catch(async (error) => {
      const diag = await page.evaluate(() => JSON.stringify(window.__exportDiag || null)).catch(() => "?");
      const said = await page.locator("#toast").innerText().catch(() => "");
      throw new Error(`${error.message.split("\n")[0]} · export diagnostics: ${diag} · toast: ${said}`);
    }),
    button.click({ timeout: 30000 }).catch(async (error) => {
      throw new Error(`${error.message.split("\n")[0]} · button movement: ${await moving()}`);
    }),
  ]);
  if (kind === "png") await page.waitForFunction(() => window.__brandTest.export, null, { timeout: 30000 });
  return { file: fs.readFileSync(await download.path()), name: download.suggestedFilename() };
}
const pngSize = (buf) => ({ w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) });
const jpegsOf = (pdf) => {
  const text = pdf.toString("latin1");
  const out = [];
  for (const m of text.matchAll(/\/DCTDecode \/Length (\d+) >>\nstream\n/g)) out.push(pdf.subarray(m.index + m[0].length, m.index + m[0].length + Number(m[1])));
  return out;
};
const HEIGHT = { "9:16": 1920, "4:5": 1350, "1:1": 1080 };
const tag = (r) => r.replace(":", "x");

// ---------------------------------------------------------------- A
async function picker(browser, lang) {
  const L = `A ${lang.slice(0, 2)}`;
  const { context, page, errors, requests } = await open(browser, { ratio: "9:16", lang });
  const [m] = await jot(page, { words: /^en/.test(lang) ? "Synthetic: one line." : "合成：一句话。" });
  await studio(page, m.id);
  await openSheet(page);
  const info = await page.evaluate(() => {
    const root = document.querySelector("#choose-dialog .orig-picker");
    const tiles = [...root.querySelectorAll(".orig-option")];
    return {
      head: root.querySelector("h4")?.innerText || "",
      series: [...root.querySelectorAll("h5")].map((h) => h.innerText.trim()),
      count: tiles.length,
      refs: tiles.map((b) => b.dataset.backdrop),
      shapes: tiles.map((b) => { const r = b.querySelector(".orig-thumb").getBoundingClientRect(); return Math.round((r.width / r.height) * 1000) / 1000; }),
      widths: tiles.map((b) => Math.round(b.querySelector(".orig-thumb").getBoundingClientRect().width)),
      sizes: tiles.map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }),
      names: tiles.map((b) => b.querySelector(".orig-name").innerText.trim()),
      text: root.innerText,
      // Round 11 (EXP-PAPER-TABS): 原创纸品 is the first of five tabs, open on a page with no background
      first: !!document.querySelector('#choose-dialog .bg-tab:first-child[data-tab="orig"][aria-selected="true"]') && !!document.querySelector('#choose-dialog [data-bg-panel="orig"]:not([hidden]) .orig-picker'),
      tabs: [...document.querySelectorAll("#choose-dialog .bg-tab")].map((b) => b.innerText.trim()),
    };
  });
  const zh = !/^en/.test(lang);
  check(`${L}: 原创纸品 is the first of the five tabs (and open), headed ${info.head.split("\n")[0]}`, info.first && (zh ? /原创纸品/.test(info.head) : /Capiday Originals/.test(info.head)), info.head);
  check(`${L}: five tabs in order (EXP-PAPER-TABS)`, JSON.stringify(info.tabs) === JSON.stringify(zh ? ["原创纸品", "基础纸张", "纯色", "渐变", "图片"] : ["Originals", "Paper", "Solid Colors", "Gradients", "Images"]), info.tabs.join(" / "));
  check(`${L}: three series in order`, JSON.stringify(info.series) === JSON.stringify(zh ? ["品牌经典", "Captain 陪伴", "四季小记"] : ["Signature", "Captain's Company", "Little Seasons"]), info.series.join(" / "));
  check(`${L}: all 12 papers, 4 per series`, info.count === 12 && JSON.stringify(info.refs) === JSON.stringify(ALL_PAPERS.map((p) => "scene:orig-" + p)), info.refs.join(","));
  check(`${L}: same-shape thumbnails (4:5, all the same width)`, info.shapes.every((s) => Math.abs(s - 0.8) < 0.02) && new Set(info.widths).size === 1, `${info.shapes.join(",")} · ${[...new Set(info.widths)].join(",")}`);
  check(`${L}: every tile at least 44 × 44`, info.sizes.every(([w, h]) => w >= 44 && h >= 44), JSON.stringify(info.sizes));
  check(`${L}: named in this language, free, no lock / price / points`, info.names.every(Boolean) && (zh ? /免费/.test(info.text) : /free/i.test(info.text)) && !/解锁|购买|积分|付费|会员|🔒|unlock|buy|price|points|premium|\bpro\b/i.test(info.text), info.names.join(" | "));
  if (EVIDENCE) await page.screenshot({ path: path.join(EVIDENCE, `picker-${lang.slice(0, 2)}.png`), fullPage: false });
  // scroll the picker into view for the evidence of all 12
  if (EVIDENCE) {
    await page.locator("#choose-dialog .orig-picker").scrollIntoViewIfNeeded();
    await page.locator("#choose-dialog .orig-picker").screenshot({ path: path.join(EVIDENCE, `picker-${lang.slice(0, 2)}-grid.png`) });
  }
  // a tap previews at once
  const t0 = Date.now();
  await page.locator('#choose-dialog .orig-option[data-backdrop="scene:orig-cap-reading"]').click();
  await page.waitForSelector('#choose-dialog .bg-paper .orig-paper[data-paper="cap-reading"]', { timeout: 3000 });
  const ms = Date.now() - t0;
  check(`${L}: a tap previews the paper at once (${ms} ms), no confirm step`, ms < 1500 && !(await page.locator("#confirm-dialog[open]").count()));
  const sel = await page.evaluate(() => [...document.querySelectorAll("#choose-dialog .orig-option.selected")].map((b) => [b.dataset.backdrop, b.getAttribute("aria-pressed"), getComputedStyle(b, "::after").content]));
  check(`${L}: the chosen paper is clearly selected (ring, ✓, aria-pressed), only it`, sel.length === 1 && sel[0][0] === "scene:orig-cap-reading" && sel[0][1] === "true" && /✓/.test(sel[0][2]), JSON.stringify(sel));
  if (EVIDENCE) {
    await artLoaded(page, "#choose-dialog .bg-paper");
    await page.screenshot({ path: path.join(EVIDENCE, `picker-${lang.slice(0, 2)}-selected.png`) });
  }
  await page.locator('#choose-dialog [data-action="bg-apply"]').click();
  await wait(page, 500);
  await saveStudio(page);
  const saved = moments(await store(page)).find((x) => x.id === m.id);
  check(`${L}: 应用 keeps the paper in the page's own backdrop field ("scene:orig-cap-reading"), no new field`, saved.backdrop === "scene:orig-cap-reading" && !Object.keys(saved).some((k) => /orig|paperId/i.test(k)), saved.backdrop);
  // the paper tool (更多 → 背景与纸张 in the dock) lists the same group
  await studio(page, m.id);
  await fire(page, "studio-tool", { tool: "paper" }).catch(() => {});
  await wait(page, 500);
  const inDock = await page.evaluate(() => document.querySelectorAll(".orig-picker .orig-option").length);
  if (inDock) check(`${L}: the paper tool lists the same 12 (${inDock})`, inDock === 12);
  const outside = requests.filter((u) => !u.startsWith(base) && !/^(data|blob):/.test(u));
  check(`${L} N: no request leaves this site`, outside.length === 0, outside.join(" "));
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------------------------------------------------------------- R
async function renders(browser, ratio, lang = "zh-CN") {
  const L = `R ${ratio}`;
  const { context, page, errors, requests } = await open(browser, { ratio, lang });
  await page.addScriptTag({ content: GEOM });
  const ids = await makeKinds(page, lang);
  const H = HEIGHT[ratio];
  // PAPERS_9x16 / PAPERS_4x5 / PAPERS_1x1: the papers of one ratio (the evidence run: all 12, 4 per ratio)
  for (const paper of (process.env["PAPERS_" + tag(ratio)] || "").split(",").filter(Boolean).length ? process.env["PAPERS_" + tag(ratio)].split(",") : PAPERS) {
    const ref = "scene:orig-" + paper;
    for (const kind of KINDS) {
      const id = ids[kind];
      const where = `${L} ${paper} ${kind}`;
      const before = moments(await store(page)).find((x) => x.id === id);
      // Build 20 (1:1 rule): the answer may already go on to a page made with
      // this one (wordsFrom). Changing a page's paper changes that page only
      // (as before; CAP-315), so those pages are counted for the words, not
      // for the paper.
      const beforeAll = moments(await store(page));
      const beforeChain = [before];
      for (let next = beforeAll.find((x) => x.wordsFrom === before.id); next; next = beforeAll.find((x) => x.wordsFrom === beforeChain.at(-1).id)) beforeChain.push(next);
      const madeBefore = new Set(beforeChain.slice(1).map((m) => m.id));
      const mediaBefore = JSON.stringify((before.layers || []).filter((l) => l.mediaRef || l.kind === "audio").map((l) => [l.kind, l.mediaRef || l.clipId || ""]));
      await studio(page, id);
      await page.addScriptTag({ content: GEOM });
      const { ms, selected: picked } = await applyPaper(page, ref, { shot: EVIDENCE && kind === "short" ? path.join(EVIDENCE, `sheet-${tag(ratio)}-${paper}.png`) : "" });
      await artLoaded(page, "#journal-canvas");
      await wait(page, 700);
      // Words that no longer fit the paper's room: the App says so on the page
      // (后面还有字 · 接到下一页 ›) and one tap carries them on to the next page.
      let carried = 0;
      if (await page.locator('.words-over[data-action="words-continue"]').count()) {
        const n0 = moments(await store(page)).length;
        await page.locator('.words-over[data-action="words-continue"]').click();
        await wait(page, 900);
        if (process.env.DUMP) await page.screenshot({ path: path.join(EVIDENCE || ".", `trace-continue-${tag(ratio)}-${paper}-${kind}.png`) });
        if (await page.locator("#confirm-dialog[open] #confirm-ok").count()) await page.locator("#confirm-dialog[open] #confirm-ok").click();
        await wait(page, 600);
        carried = 1;
        check(`${where}: words that no longer fit the paper's room: 接到下一页 offered and done (no word lost)`, !(await page.locator('.words-over[data-action="words-continue"]').count()));
        // the Studio now shows the new page: back to this one (saved first)
        await saveStudio(page);
        await studio(page, id);
        await page.addScriptTag({ content: GEOM });
        await artLoaded(page, "#journal-canvas");
        await wait(page, 500);
        void n0;
      }
      const ge = await page.evaluate(() => window.__geom("#journal-canvas"));
      if (EVIDENCE) await page.locator("#journal-canvas").screenshot({ path: path.join(EVIDENCE, `${tag(ratio)}-${paper}-${kind}-editor.png`) });
      await saveStudio(page);
      const after = moments(await store(page)).find((x) => x.id === id);
      // Visual QA, Round 11 (P1): on 1:1 summer a 混合媒体 photo shrank to an
      // icon (7.5 % of the width) while its words stayed large. A photo the
      // App lays out on a paper is never smaller than 9 % of the width and
      // 12 % of the height (the words go smaller first).
      if (kind === "mixed" || kind === "photo") {
        const ph = after.layers.filter((l) => l.kind === "photo" && l.mediaRef);
        check(`${where}: the App-laid photo is not a thumbnail (≥ 9 % wide, ≥ 12 % tall)`, ph.length > 0 && ph.every((l) => l.w >= 9 && l.h >= 12), ph.map((l) => `${l.w}×${l.h}`).join(", "));
      }
      if (process.env.DUMP) console.log(JSON.stringify({ kind, all: moments(await store(page)).length, t: after.layoutTemplate, edited: after.layoutEdited, spot: after.promptSpot, ratio: after.pageRatio, from: after.wordsFrom, layers: after.layers.map((l) => [l.kind, l.bind, l.x, l.y, l.w, l.h, l.fontSize, l.scale, String(l.text || "").length]) }));
      await readerAt(page, id);
      await page.addScriptTag({ content: GEOM });
      const readerSel = ".reader-page.is-current .journal-canvas, .reader-page.current .journal-canvas, .reader-stage .journal-canvas";
      await page.waitForFunction((s) => document.querySelector(s)?.querySelector(".orig-paper"), readerSel, { timeout: 10000 }).catch(() => null);
      const rsel = await page.evaluate((s) => {
        const all = [...document.querySelectorAll(s)].filter((el) => el.querySelector(".orig-paper"));
        const vis = all.find((el) => { const r = el.getBoundingClientRect(); return r.left >= -2 && r.right <= innerWidth + 2 && r.width > 100; }) || all[0];
        if (!vis) return "";
        vis.setAttribute("data-r11", "1");
        return '[data-r11="1"]';
      }, readerSel);
      let gr = null;
      if (rsel) {
        await artLoaded(page, rsel);
        gr = await page.evaluate((s) => window.__geom(s), rsel);
        if (EVIDENCE) await page.locator(rsel).screenshot({ path: path.join(EVIDENCE, `${tag(ratio)}-${paper}-${kind}-reader.png`) });
      }
      check(`${where}: preview in ${ms} ms; saved as ${ref}; editor and reader draw this paper`, after.backdrop === ref && ge?.paper === paper && gr?.paper === paper, `${after.backdrop} · ${ge?.paper} · ${gr?.paper}`);
      const zones = await page.evaluate(
        async ([paper, aspect]) => {
          const O = await import("./js/originals.mjs");
          const H = O.pageHeight(aspect);
          return O.keepClear(O.ORIGINALS.find((x) => x.id === paper), H).map((z) => ({ src: "keep", l: (z.x / 1080) * 100, r: ((z.x + z.w) / 1080) * 100, t: (z.y / H) * 100, b: ((z.y + z.h) / H) * 100 }));
        },
        [paper, { "9:16": 9 / 16, "4:5": 0.8, "1:1": 1 }[ratio]],
      );
      if (process.env.DUMP) console.log(JSON.stringify({ e: ge?.content.map((c) => [c.what, ...[c.l, c.t, c.r, c.b].map((n) => +n.toFixed(1))]), r: gr?.content.map((c) => [c.what, ...[c.l, c.t, c.r, c.b].map((n) => +n.toFixed(1))]) }));
      // (The Studio draws the voice player larger than the page does, for the
      // finger: it already reached the words and the date on plain paper in
      // V10.125 (CAP-300, pre-existing). In the editor the player is left out;
      // the reader shows the page as it is saved and exported.)
      const pairs = (g, editor = false) => {
        const out = [];
        const c = (g?.content || []).filter((x) => !/canvas-prompt-rule/.test(x.what) && !(editor && /audio-layer/.test(x.what)));
        for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (hit({ ...c[i], b: c[i].b - 0.3, t: c[i].t + 0.3 }, c[j])) out.push(`${c[i].what} × ${c[j].what}`);
        return out;
      };
      check(`${where}: words, photos, players and the date never sit on each other (editor and reader)`, !pairs(ge, true).length && !pairs(gr).length, [...pairs(ge, true), ...pairs(gr)].join(" ; "));
      const ce = ge ? clashes(ge, zones) : ["no editor page"];
      const cr = gr ? clashes(gr, zones) : ["no reader page"];
      check(`${where}: words, photos and players clear of the paper's art (editor ${ge?.content.length} items, reader ${gr?.content.length})`, !ce.length && !cr.length, [...ce, ...cr].join(" ; "));
      // Functional QA P2-1 (Round 11): the sheet said 「内容压在装饰上」 on the
      // App's own long pages where nothing touched the art. A page that needed
      // no carrying on and is clear of the art gets no such note.
      if (!carried && !ce.length) check(`${where}: no false "over the paper's art" note in the sheet`, !picked.note, picked.note);
      const mediaAfter = JSON.stringify((after.layers || []).filter((l) => l.mediaRef || l.kind === "audio").map((l) => [l.kind, l.mediaRef || l.clipId || ""]));
      const all = moments(await store(page));
      const chain = [after];
      for (let next = all.find((x) => x.wordsFrom === after.id); next; next = all.find((x) => x.wordsFrom === chain.at(-1).id)) chain.push(next);
      // the words a page shows: its title (the words' layer is bound to it), else the layer's own text
      const wordsOf = (m) => String(m.title || "").trim() || (m.layers || []).find((l) => l.kind === "text" && l.bind === "title")?.text || "";
      const squash = (t) => String(t).replace(/\s+/g, "");
      if (chain.length > 1) {
        if (process.env.DUMP) console.log("CHAIN", JSON.stringify(chain.map((m) => ({ t: m.layoutTemplate, spot: m.promptSpot, from: m.wordsFrom, layers: m.layers.map((l) => [l.kind, l.bind, l.x, l.y, l.w, l.fontSize, l.fontId, l.weight]) }))));
        check(`${where}: the page(s) the words carry on to have the same paper`, chain.every((m) => madeBefore.has(m.id) || m.backdrop === ref), chain.map((m) => m.backdrop).join(","));
        for (const [i, next] of chain.slice(1).entries()) {
          if (madeBefore.has(next.id)) continue;
          await readerAt(page, next.id);
          await page.addScriptTag({ content: GEOM });
          const sel = await page.evaluate((id) => {
            const all = [...document.querySelectorAll(".journal-canvas")].filter((el) => el.querySelector(".orig-paper"));
            const vis = all.find((el) => { const r = el.getBoundingClientRect(); return r.left >= -2 && r.right <= innerWidth + 2 && r.width > 100; });
            document.querySelectorAll("[data-r11]").forEach((x) => x.removeAttribute("data-r11"));
            if (!vis) return "";
            vis.setAttribute("data-r11", "1");
            return '[data-r11="1"]';
          }, next.id);
          const gn = sel ? (await artLoaded(page, sel), await page.evaluate((s) => window.__geom(s), sel)) : null;
          const cn = gn ? clashes(gn, zones) : ["no page"];
          check(`${where}: page ${i + 2} (the words carried on) is clear of the paper's art too`, gn?.paper === paper && !cn.length, cn.join(" ; "));
          if (EVIDENCE && sel) await page.locator(sel).screenshot({ path: path.join(EVIDENCE, `${tag(ratio)}-${paper}-${kind}-reader-p${i + 2}.png`) });
        }
        await readerAt(page, id);
      }
      check(`${where}: nothing removed (photos, video, voice the same; every word kept${carried ? `, ${chain.length} pages` : ""})`, mediaAfter === mediaBefore && squash(chain.map(wordsOf).join("")) === squash(beforeChain.map(wordsOf).join("")), `${squash(beforeChain.map(wordsOf).join("")).length} → ${chain.map((m) => squash(wordsOf(m)).length).join("+")}`);
      // the same art boxes on screen (editor = reader) as the export draws
      const boxes = await page.evaluate(
        async ([paper, aspect]) => {
          const O = await import("./js/originals.mjs");
          const p = O.ORIGINALS.find((x) => x.id === paper);
          const H = O.pageHeight(aspect);
          return O.decoBoxes(p, H).map((b) => ({ l: (b.x / 1080) * 100, r: ((b.x + b.w) / 1080) * 100, t: (b.y / H) * 100, b: ((b.y + b.h) / H) * 100 }));
        },
        [paper, { "9:16": 9 / 16, "4:5": 0.8, "1:1": 1 }[ratio]],
      );
      const near = (a, b) => ["l", "r", "t", "b"].every((k) => Math.abs(a[k] - b[k]) < 0.8);
      check(`${where}: the art sits in the same place in the editor, the reader and the export`, ge && gr && boxes.length === ge.art.length && boxes.every((b, i) => near(b, ge.art[i]) && near(b, gr.art[i])), JSON.stringify({ boxes, e: ge?.art, r: gr?.art }).slice(0, 600));
      // export: the picture (default 仅 Logo) and the single-page PDF
      await brandSheet(page);
      const png = await exportFromSheet(page, "png");
      const sz = pngSize(png.file);
      const bm = await page.evaluate(() => window.__brandTest.export?.brandMark || null);
      const keep = await page.evaluate(
        async ([paper, H]) => {
          const O = await import("./js/originals.mjs");
          return O.keepClear(O.ORIGINALS.find((x) => x.id === paper), H);
        },
        [paper, H],
      );
      const k = sz.w / 1080;
      const markOk = !bm?.placed || keep.every((z) => !(bm.rect[0] < (z.x + z.w) * k && bm.rect[0] + bm.rect[2] > z.x * k && bm.rect[1] < (z.y + z.h) * k && bm.rect[1] + bm.rect[3] > z.y * k));
      check(`${where}: exported picture ${sz.w}×${sz.h}; the share mark ${bm?.placed ? "placed clear of the paper's art" : "not placed (" + (bm?.reason || "none") + ")"}`, sz.w / sz.h > 0 && Math.abs(sz.h / sz.w - H / 1080) < 0.01 && markOk, JSON.stringify(bm));
      // the art is in the export: each decoration's box is painted as much as
      // the paper drawn on its own (originals.mjs drawPaper) paints it
      const artIn = await page.evaluate(
        async ([paper, H]) => {
          const O = await import("./js/originals.mjs");
          const c = window.__brandTest.export;
          const k = c.width / 1080;
          const p = O.ORIGINALS.find((x) => x.id === paper);
          const ref = document.createElement("canvas");
          ref.width = c.width;
          ref.height = c.height;
          const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
          await O.drawPaper(ref.getContext("2d"), p, c.width, c.height, load);
          const tone = [1, 3, 5].map((i) => parseInt(p.tone.slice(i, i + 2), 16));
          const painted = (g, b) => {
            const d = g.getImageData(Math.max(0, Math.round(b.x * k)), Math.max(0, Math.round(b.y * k)), Math.max(1, Math.round(b.w * k)), Math.max(1, Math.round(Math.min(b.h, H - b.y) * k))).data;
            let n = 0;
            for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - tone[0]) + Math.abs(d[i + 1] - tone[1]) + Math.abs(d[i + 2] - tone[2]) > 14) n++;
            return n / (d.length / 4);
          };
          return O.decoBoxes(p, H).map((b) => [painted(c.getContext("2d"), b), painted(ref.getContext("2d"), b)]);
        },
        [paper, H],
      );
      check(`${where}: the export draws the paper's art (${artIn.map(([e, r]) => `${Math.round(e * 100)}% / ${Math.round(r * 100)}%`).join(", ")} of its boxes painted, export / the paper alone)`, artIn.some(([, r]) => r > 0.005) && artIn.every(([e, r]) => e >= r * 0.5), JSON.stringify(artIn));
      if (EVIDENCE) fs.writeFileSync(path.join(EVIDENCE, `${tag(ratio)}-${paper}-${kind}-export.png`), png.file);
      if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
      await wait(page, 300);
      await brandSheet(page);
      const pdf = await exportFromSheet(page, "pdf");
      const jp = jpegsOf(pdf.file);
      check(`${where}: single-page PDF with the page`, jp.length >= 1, `${jp.length} images`);
      if (EVIDENCE && jp.length) fs.writeFileSync(path.join(EVIDENCE, `${tag(ratio)}-${paper}-${kind}-pdf.jpg`), jp.at(-1));
      if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
      await wait(page, 300);
    }
  }
  const outside = requests.filter((u) => !u.startsWith(base) && !/^(data|blob):/.test(u));
  check(`${L} N: no request leaves this site (${requests.length} requests); the art is bundled`, outside.length === 0 && requests.some((u) => /\/originals\/.+\.png$/.test(u)), outside.join(" "));
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------------------------------------------------------------- E
async function edited(browser) {
  const L = "E";
  const { context, page, errors } = await open(browser, { ratio: "9:16" });
  const [m] = await jot(page, { words: "合成：自己摆的一页。", photos: [[1000, 800, "#8FA88A"]] });
  // the person moved things by hand: a photo and words down in the bottom-right corner
  await page.evaluate((id) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    for (const e of s.entries)
      for (const x of e.moments || [])
        if (x.id === id) {
          x.layoutEdited = true;
          for (const l of x.layers) {
            if (l.kind === "photo") Object.assign(l, { x: 72, y: 78, w: 40, h: 16 });
            if (l.kind === "text" && l.bind === "title") Object.assign(l, { x: 64, y: 90, w: 60, fontSize: 18 });
          }
        }
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, m.id);
  await page.reload();
  await page.waitForSelector(".hero");
  const before = moments(await store(page)).find((x) => x.id === m.id);
  const place = (p) => JSON.stringify(p.layers.map((l) => [l.id, l.x, l.y, l.w, l.h, l.scale, l.rotation, l.fontSize]));
  await studio(page, m.id);
  const { selected } = await applyPaper(page, "scene:orig-cap-yarn", { shot: EVIDENCE ? path.join(EVIDENCE, "edited-sheet.png") : "" });
  check(`${L}: the sheet says the page is over the paper's decoration and nothing will move`, /不会被移动|nothing is moved/.test(selected.note), selected.note);
  if (EVIDENCE) await page.locator("#journal-canvas").screenshot({ path: path.join(EVIDENCE, "edited-editor.png") });
  await saveStudio(page);
  const after = moments(await store(page)).find((x) => x.id === m.id);
  if (process.env.DUMP) console.log(JSON.stringify((await store(page)).entries.map((e) => ({ bd: e.backdrop, n: (e.moments || []).length, m: (e.moments || []).map((x) => [x.id === m.id, x.backdrop, x.layoutTemplate, x.layoutEdited]) }))));
  check(`${L}: a page arranged by hand: changing its paper moves nothing (every layer's place, byte for byte)`, place(after) === place(before) && after.layoutEdited === true && after.backdrop === "scene:orig-cap-yarn", `${place(before)} → ${place(after)} · edited ${after.layoutEdited} · ${after.backdrop}`);
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------------------------------------------------------------- K
// Earlier kinds of pages (synthetic, the fields older versions save).
function oldJournal() {
  const j = journal("4:5");
  const day = today();
  const scenes = ["color-peach", "color-mint", "color-midnight", "pattern-flowers", "kaleido-garden", "sky-moon", "coffee-morning"];
  const papers = ["minimal", "cute", "vintage", "grid", "lined", "kraft", "gingham", "berry", "watercolor"];
  const pages = [];
  papers.forEach((tp, i) => pages.push({ id: `old-p${i}`, time: `0${i}:00`.slice(-5), title: `合成：纸 ${tp}`, body: "合成：旧的一页，一些字。", tags: [], mood: "", bookId: "daily", media: [], font: "serif", template: tp, layoutTemplate: "text", layers: [] }));
  scenes.forEach((sc, i) => pages.push({ id: `old-s${i}`, time: `1${i}:00`, title: `合成：背景 ${sc}`, body: "", tags: [], mood: "", bookId: "daily", media: [], font: "serif", template: "minimal", backdrop: `scene:${sc}`, layoutTemplate: "scrapbook", layoutEdited: true, pageRatio: i % 2 ? "9:16" : "4:5", layers: [{ id: `t${i}`, kind: "text", text: "合成：一行字", x: 50, y: 40, w: 70, scale: 1, rotation: 0, fontSize: 16, color: "#2F2A26", align: "center" }] }));
  pages.push({ id: "old-photo", time: "20:00", title: "", body: "", tags: [], mood: "", bookId: "daily", media: [], font: "serif", template: "minimal", backdrop: "photo:latte-art", layoutTemplate: "line", layers: [] });
  j.entries.push({ id: "old-day", date: day, title: "", body: "", photo: "", mood: "", tags: [], bookId: "daily", moments: pages, layers: [], media: [] });
  return j;
}
async function exportAll(browser, url) {
  const { context, page, errors } = await open(browser, { ratio: "4:5", url, data: JSON.stringify(oldJournal()) });
  await page.evaluate(() => localStorage.setItem("little-days.brand-mark", "none"));
  const stored0 = await page.evaluate(() => localStorage.getItem("little-days.v1"));
  const out = {};
  for (const m of oldJournal().entries[0].moments) {
    await readerAt(page, m.id);
    await page.evaluate(() => (window.__brandTest = {}));
    await brandSheet(page);
    out[m.id] = (await exportFromSheet(page, "png")).file;
    await page.keyboard.press("Escape");
    await wait(page, 200);
  }
  const stored1 = await page.evaluate(() => localStorage.getItem("little-days.v1"));
  await context.close();
  return { out, unchanged: stored0 === stored1, errors };
}
async function oldPages(browser) {
  const L = "K";
  if (!BASELINE) return console.log("  (K skipped: BASELINE_URL not set)");
  const now = await exportAll(browser, base);
  const then = await exportAll(browser, BASELINE);
  const { PNG } = (() => { try { return require("pngjs"); } catch { return {}; } })();
  let same = 0;
  const differ = [];
  for (const id of Object.keys(then.out)) {
    if (Buffer.compare(now.out[id], then.out[id]) === 0) same++;
    else if (PNG) {
      const a = PNG.sync.read(now.out[id]),
        b = PNG.sync.read(then.out[id]);
      let n = 0;
      if (a.width === b.width && a.height === b.height) for (let i = 0; i < a.data.length; i += 4) if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2]) n++;
      if (n === 0 && a.width === b.width) same++;
      else differ.push(`${id}: ${n} px`);
    } else differ.push(id);
  }
  check(`${L}: ${Object.keys(then.out).length} pages of earlier kinds (9 papers, 7 backgrounds incl. retired art, a library photo page) export exactly as V10.125 (every pixel)`, same === Object.keys(then.out).length, differ.join(", "));
  check(`${L}: opening, reading and exporting them changes nothing saved`, now.unchanged && then.unchanged);
  check(`${L}: no page errors`, !now.errors.length, now.errors.join(" | "));
}

// ---------------------------------------------------------------- B
async function backup(browser) {
  const L = "B";
  const { context, page, errors } = await open(browser, { ratio: "1:1" });
  const [m] = await jot(page, { words: "合成：备份里的一页。" });
  await studio(page, m.id);
  await applyPaper(page, "scene:orig-sea-winter");
  await saveStudio(page);
  const text = await page.evaluate(async () => {
    const { MediaStore } = await import("./js/media.mjs");
    const s = new MediaStore();
    const b = await s.backup(JSON.parse(localStorage.getItem("little-days.v1")));
    s.close();
    return JSON.stringify(b);
  });
  check(`${L}: the backup keeps the page's paper ("scene:orig-sea-winter")`, text.includes('"backdrop":"scene:orig-sea-winter"'));
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "zh-CN" });
  await ctx.addInitScript(SS.seed);
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", (e) => errs.push(e.message));
  await pg.goto(base + "/");
  await pg.waitForSelector(".hero");
  await pg.locator("#backup-input").setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: Buffer.from(text) });
  await SS.restoreGo(pg);
  await pg.waitForFunction(() => /恢复/.test(document.querySelector("#toast")?.innerText || ""), null, { timeout: 30000 });
  await wait(pg, 1000);
  const back = moments(await store(pg)).find((x) => x.id === m.id);
  check(`${L}: restored on an empty device, the page has the same paper`, back?.backdrop === "scene:orig-sea-winter", back?.backdrop);
  await readerAt(pg, m.id);
  const shown = await pg.evaluate(() => [...document.querySelectorAll(".orig-paper")].map((x) => x.dataset.paper));
  check(`${L}: and the reader draws it`, shown.includes("sea-winter"), shown.join(","));
  check(`${L}: no page errors`, !errors.length && !errs.length, [...errors, ...errs].join(" | "));
  await ctx.close();
  await context.close();
}

// ---------------------------------------------------------------- N
// Functional QA N1 (P1, Round 11): on 墨夜蓝 (a solid colour marked dark) the
// words were drawn in the dark ink (1.24 : 1). Now the App's dark inks show
// light on a dark background — in the reader and in the exported picture;
// the stored colours stay as they were.
async function darkInk(browser) {
  const L = "N";
  const contrast = (a, b) => {
    const lum = ([r, g, b]) => [r, g, b].map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const j = journal("9:16");
  const pg = { id: "n1", time: "09:00", title: "合成：深色背景上的一句话，要看得清楚。", body: "", tags: [], mood: "", bookId: "daily", media: [], font: "serif", template: "minimal", backdrop: "scene:solid-ink", layoutTemplate: "scrapbook", pageRatio: "9:16", promptSpot: null,
    layers: [{ id: "n1-t", kind: "text", bind: "title", text: "", x: 50, y: 45, w: 80, scale: 1, rotation: 0, fontSize: 20, color: "#2F2A26", align: "center" }, { id: "n1-d", kind: "text", bind: "date", text: "", x: 50, y: 92, w: 70, scale: 1, rotation: 0, fontSize: 10, color: "#6F675D", align: "center" }] };
  j.entries.push({ id: "n-d", date: today(), title: "", body: "", photo: "", mood: "", tags: [], bookId: "daily", moments: [pg], layers: [], media: [] });
  const { context, page, errors } = await open(browser, { ratio: "9:16", data: JSON.stringify(j) });
  await readerAt(page, "n1");
  const seen = await page.evaluate(() => {
    const el = [...document.querySelectorAll(".reader-page .journal-canvas .layer-text[data-bind='title']")].find((e) => e.getBoundingClientRect().width > 0);
    if (!el) return null;
    const rgb = (s) => (s.match(/\d+/g) || []).slice(0, 3).map(Number);
    return { ink: rgb(getComputedStyle(el).color), dark: Boolean(el.closest(".dark-backdrop")) };
  });
  const bg = [0x2e, 0x3a, 0x50];
  check(`${L}: on 墨夜蓝 the words read in the reader (contrast ≥ 4.5 : 1)`, seen && contrast(seen.ink, bg) >= 4.5, JSON.stringify(seen));
  await brandSheet(page);
  const png = await exportFromSheet(page, "png");
  const light = await page.evaluate(() => {
    const c = window.__brandTest.export;
    const g = c.getContext("2d");
    const d = g.getImageData(0, Math.round(c.height * 0.4), c.width, Math.round(c.height * 0.1)).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2] > 180) n++;
    return n;
  });
  check(`${L}: …and in the exported picture (${light} light pixels where the words are; file ${png.name})`, light > 500, String(light));
  const s = JSON.parse(await page.evaluate(() => localStorage.getItem("little-days.v1")));
  check(`${L}: the stored colour is unchanged`, s.entries[0].moments[0].layers[0].color === "#2F2A26");
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------------------------------------------------------------- O
async function oldApp(browser) {
  const L = "O";
  if (!OLD) return console.log("  (O skipped: OLD_URL not set)");
  const j = journal("9:16");
  const pageWith = (id, ref) => ({ id, time: "09:00", title: "合成：新纸上的一页", body: "", tags: [], mood: "", bookId: "daily", media: [], font: "serif", template: "minimal", backdrop: ref, layoutTemplate: "scrapbook", pageRatio: "9:16", promptSpot: null, layers: [{ id: id + "-t", kind: "text", bind: "title", text: "合成：新纸上的一页", x: 50, y: 40, w: 80, scale: 1, rotation: 0, fontSize: 24, color: "#2F2A26", align: "center" }] });
  j.entries.push({ id: "d1", date: today(), title: "", body: "", photo: "", mood: "", tags: [], bookId: "daily", moments: [pageWith("o1", "scene:orig-cap-yarn"), pageWith("o2", "scene:orig-sig-stamp")], layers: [], media: [] });
  const data = JSON.stringify(j);
  const { context, page, errors } = await open(browser, { ratio: "9:16", url: OLD, data });
  await readerAt(page, "o1");
  if (EVIDENCE) await page.screenshot({ path: path.join(EVIDENCE, "build19-reader.png") });
  const s = await store(page);
  check(`${L}: build 19 opens the journal and reads the page (no error)`, !errors.length, errors.join(" | "));
  check(`${L}: build 19 keeps the stored paper ids as they are`, JSON.stringify(moments(s).map((m) => m.backdrop)) === JSON.stringify(["scene:orig-cap-yarn", "scene:orig-sig-stamp"]), moments(s).map((m) => m.backdrop).join(","));
  const words = await page.evaluate(() => document.querySelector("#phone")?.innerText || "");
  check(`${L}: build 19 still shows the page's words (on its plain paper)`, /新纸上的一页/.test(words));
  await context.close();
}

// ---------------------------------------------------------------- X
// Round 11 functional QA (P1-1, P1-2): in a 回忆卡片 (original / 1:1) and in
// the book's PDF the share mark sat on Captain, the seal or the frame (only the
// page picture kept clear of them); the optional CAPIDAY · NO. footer sat on
// Captain / the leaves / the frame. Now: the mark avoids the paper's art in
// every export, and the footer is drawn only where it is clear of it.
async function chooseMode(page, mode) {
  await page.evaluate(() => (window.__brandTest.preview = null));
  await page.locator(`#choose-dialog [data-action="brand-set"][data-mode="${mode}"]`).click();
  await page.waitForFunction((mode) => { const p = window.__brandTest.preview; return p && (p.brandMark?.mode === mode || p.brandMark?.reason === "no-room"); }, mode, { timeout: 30000 });
}
async function shareMarks(browser) {
  const folio = (id) => ({ id: id + "-f", kind: "text", gen: true, text: "CAPIDAY · NO. 08", x: 66, y: 97.6, w: 50, scale: 0.8, rotation: 0, fontSize: 6.5, color: "#6F675D", align: "right" });
  const pageOn = (id, ref) => ({ id, time: "09:00", title: "合成：纸上的一句", body: "", tags: [], mood: "", bookId: "daily", media: [], font: "serif", template: "minimal", backdrop: ref, layoutTemplate: "scrapbook", pageRatio: "9:16", promptSpot: null,
    layers: [{ id: id + "-t", kind: "text", bind: "title", text: "合成：纸上的一句", x: 50, y: 40, w: 70, scale: 1, rotation: 0, fontSize: 22, color: "#2F2A26", align: "center" }, folio(id)] });
  for (const [paper, footerShown] of [["cap-peek", false], ["sig-stamp", false], ["sig-cream", true]]) {
    const L = `X ${paper}`;
    const j = journal("9:16");
    j.books[0].bookStyle = { folio: "on" };
    j.entries.push({ id: "x-d", date: today(), title: "", body: "", photo: "", mood: "", tags: [], bookId: "daily", moments: [pageOn("x1", `scene:orig-${paper}`)], layers: [], media: [] });
    const { context, page, errors } = await open(browser, { ratio: "9:16", data: JSON.stringify(j) });
    await readerAt(page, "x1");
    const f = await page.evaluate(() => document.querySelectorAll(".reader-page .journal-canvas .folio-layer").length);
    check(`${L}: the CAPIDAY · NO. footer is ${footerShown ? "shown (clear of the art)" : "not drawn on the paper's art"}`, footerShown ? f > 0 : f === 0, String(f));
    const over = (zones, r) => zones.some((z) => r.x < z.x + z.w && r.x + r.w > z.x && r.y < z.y + z.h && r.y + r.h > z.y);
    const zonesOf = (canvas, rect) => page.evaluate(async ([paper, rect, w, h]) => {
      const O = await import("./js/originals.mjs");
      const p = O.originalOf("scene:orig-" + paper);
      const r = rect || { x: 0, y: 0, w, h };
      const k = r.w / 1080;
      return O.keepClear(p, O.pageHeight(9 / 16)).map((z) => ({ x: r.x + z.x * k, y: r.y + z.y * k, w: z.w * k, h: z.h * k }));
    }, [paper, canvas.pageRect || null, canvas.w, canvas.h]);
    for (const ratio of ["original", "1:1"]) {
      if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
      await fire(page, "book-share", { book: "daily" });
      await page.waitForSelector("#choose-dialog[open] .cs-sheet");
      await page.locator('.cs-sheet [data-action="share-out"][data-out="cards"]').click();
      await page.locator(`.cs-sheet [data-action="share-opt"][data-key="ratio"][data-value="${ratio}"]`).click();
      await chooseMode(page, "logo-zh");
      await page.evaluate(() => (window.__brandTest.export = null));
      await page.locator('.cs-sheet [data-action="share-go"]').click();
      await page.waitForFunction(() => window.__brandTest.export, null, { timeout: 60000 });
      const c = await page.evaluate(() => { const e = window.__brandTest.export; return { w: e.width, h: e.height, pageRect: e.pageRect || null, mark: e.brandMark }; });
      const zones = await zonesOf(c, c.pageRect);
      check(`${L} 回忆卡片 ${ratio}: the mark is placed clear of the paper's art (or left out when there is no room)`, !c.mark.placed ? c.mark.reason === "no-room" : !over(zones, c.mark.rect), JSON.stringify({ mark: c.mark, zones: zones.map((z) => [z.x, z.y, z.w, z.h].map(Math.round)) }));
      await wait(page, 1200);
      if (await page.locator("#export-dialog[open]").count()) await page.keyboard.press("Escape");
    }
    if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
    await fire(page, "book-share", { book: "daily" });
    await page.waitForSelector("#choose-dialog[open] .cs-sheet");
    await page.locator('.cs-sheet [data-action="share-out"][data-out="pdf"]').click();
    await chooseMode(page, "logo");
    await Promise.all([page.waitForEvent("download", { timeout: 120000 }), page.locator('.cs-sheet [data-action="share-pdf"]').first().click()]);
    const pdf = await page.evaluate(() => { const c = window.__brandTest.pdfLast; const m = window.__brandTest.pdfMarks.at(-1); return { w: c.width, h: c.height, mark: m }; });
    const pz = await zonesOf(pdf, null);
    check(`${L} PDF: the last page's mark is clear of the paper's art (or left out when there is no room)`, !pdf.mark.placed ? pdf.mark.reason === "no-room" : !over(pz, pdf.mark.rect), JSON.stringify(pdf.mark));
    check(`${L}: no page errors`, !errors.length, errors.join(" | "));
    await context.close();
  }
}

// W · Round 11 (visual QA F1, P1): the 背景与纸张 sheet never grows wider
// than the screen, on every tab, at 375 / 390 / 430, in Chinese and English
// (纯色 / 渐变 / 图片 stretched it to 454 – 742 pt; the back arrow and the
// title went off the left edge in English).
async function pickerWidth(browser, lang) {
  const { context, page, errors } = await open(browser, { ratio: "9:16", lang });
  const [m] = await jot(page, { words: /^en/.test(lang) ? "Synthetic: one line." : "合成：一句话。" });
  for (const w of [375, 390, 430]) {
    await page.setViewportSize({ width: w, height: 812 });
    await page.reload();
    await page.waitForSelector(".hero");
    await studio(page, m.id);
    // the way a person opens it: 更多 → 背景与纸张 (the Studio's tool sheet)
    await fire(page, "tool", { tool: "paper" });
    await page.waitForSelector(".backdrop-picker .bg-tabs", { state: "visible", timeout: 10000 });
    await wait(page, 400);
    const tabs = await page.locator(".backdrop-picker .bg-tab").filter({ visible: true }).count();
    const bad = [];
    for (let i = 0; i < tabs; i++) {
      await page.locator(".backdrop-picker .bg-tab").filter({ visible: true }).nth(i).click();
      await wait(page, 500);
      const r = await page.evaluate(() => {
        const W = innerWidth;
        const pick = [...document.querySelectorAll(".backdrop-picker")].find((x) => x.getClientRects().length);
        const pk = pick.getBoundingClientRect();
        // every box around the picker: none scrolled sideways, none wider than the screen
        const around = [];
        for (let a = pick; a && a !== document.documentElement; a = a.parentElement) {
          const ab = a.getBoundingClientRect();
          if (a.scrollLeft > 0 || ab.left < -0.5 || ab.right > W + 0.5) around.push(`${a.tagName}.${a.className.toString().slice(0, 24)} [${Math.round(ab.left)}..${Math.round(ab.right)}] sl=${a.scrollLeft}`);
        }
        // anything in it drawn past the screen's edge that no sideways-scrolling box inside the screen clips
        const over = [...pick.querySelectorAll("*")].filter((e) => {
          const b = e.getBoundingClientRect();
          if (!b.width || !b.height || (b.right <= W + 0.5 && b.left >= -0.5)) return false;
          for (let a = e.parentElement; a; a = a.parentElement) {
            if (getComputedStyle(a).overflowX !== "visible") {
              const ab = a.getBoundingClientRect();
              if (ab.right <= W + 0.5 && ab.left >= -0.5) return false;
            }
            if (a === pick) break;
          }
          return true;
        });
        const tab = pick.querySelector('.bg-tab[aria-selected="true"]');
        return { W, pick: [Math.round(pk.left), Math.round(pk.right)], around, over: over.slice(0, 4).map((e) => e.className.toString().slice(0, 30)), tab: tab?.innerText.trim(), docW: document.documentElement.scrollWidth };
      });
      if (process.env.DEBUG_W) console.log("   ", w, JSON.stringify(r));
      if (r.pick[0] < -0.5 || r.pick[1] > r.W + 0.5 || r.around.length || r.over.length || r.docW > r.W) bad.push(JSON.stringify(r));
    }
    await fire(page, "tool-close");
    check(`W ${lang} ${w}: 更多 → 背景与纸张 stays inside the screen on all ${tabs} tabs (nothing scrolled sideways, nothing cut at the edge)`, tabs === 5 && !bad.length, bad.join(" | "));
    await page.setViewportSize({ width: 390, height: 844 });
  }
  check(`W ${lang}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  if (EVIDENCE) fs.mkdirSync(EVIDENCE, { recursive: true });
  try {
    const run = async (k, f) => (!ONLY || ONLY.split(",").includes(k)) && (await f());
    await run("A", () => picker(browser, "zh-CN"));
    await run("A", () => picker(browser, "en"));
    await run("W", () => pickerWidth(browser, "zh-CN"));
    await run("W", () => pickerWidth(browser, "en"));
    for (const r of RATIOS) await run("R", () => renders(browser, r, process.env.LANG_UI || "zh-CN"));
    await run("E", () => edited(browser));
    await run("K", () => oldPages(browser));
    await run("B", () => backup(browser));
    await run("O", () => oldApp(browser));
    await run("N", () => darkInk(browser));
    await run("X", () => shareMarks(browser));
  } catch (error) {
    failures.push("crash: " + error.message);
    console.log("✗ crash:", error.stack);
  } finally {
    await browser.close();
  }
  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log(failures.map((f) => " - " + f).join("\n"));
    process.exit(1);
  }
})();
