// Round 10 · phase C — Share Branding (品牌标识). Chromium, an emulated phone
// with a fake microphone; not an iPhone. Synthetic words, pictures and a
// synthetic recording only.
//  A  the choice: 仅 Logo by default; the last choice is kept after a reload
//     (None stays None); the rows read the same in the reader ⋯ menu, the
//     brand sheet and Share & Create; every choice ≥ 44 × 44.
//  E  single-page pictures from the reader's brand sheet (text, photo, voice,
//     mixed, a dense page, light / dark / custom backgrounds; four modes):
//     the preview IS the exported picture (same size, every pixel); with None
//     the picture is exactly the plain page; with a mark the picture is the
//     None picture plus the mark only (0 changed pixels outside it), the mark
//     keeps its gap from every pixel of the person's content (measured
//     against the page drawn with its paper alone), in the bottom band.
//  F  a page with no free paper at the bottom: no mark, said in the preview,
//     the picture is the plain page (never over content).
//  C  Share & Create cards (原比例, 1:1, 3:4): preview = exported card.
//  P  the whole-book PDF: the mark on the last page only, the cover and the
//     other pages without it, no page added; the preview is that last page.
//  M  the film's closing card carries the mark (preview); not exported here.
//  S  Studio: 存成图片 = its preview; 分享到 Story with None has no mark.
//  D  nothing in the journal changes: the saved journal (byte for byte), the
//     media files (SHA-256), every page's layers and shape; no mark layer.
//  N  no request leaves this site while exporting.
//  B  a backup does not carry the choice (a device setting) and has the same
//     top-level fields as before.
// MATRIX=<dir> also runs every mode × content × background for one ratio
// (RATIO, LANG) and saves each exported file there (for the contact sheets).
const { chromium } = require("playwright");
const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const MATRIX = process.env.MATRIX || "";
const ONLY = process.env.ONLY || "";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const MODES = ["logo", "logo-en", "logo-zh", "none"];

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

async function open(browser, { ratio = "9:16", lang = "zh-CN", w = 390, h = 844 } = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang, acceptDownloads: true });
  await context.addInitScript(
    ([lang, day, data]) => {
      window.webkit = window.webkit || { messageHandlers: {} };
      window.webkit.messageHandlers.littleDaysHaptics = { postMessage() {} };
      window.__brandTest = {}; // the app keeps its last preview / export here for the checks
      // Files are saved (downloaded), not handed to the system share sheet.
      Object.defineProperty(navigator, "canShare", { value: () => false, configurable: true });
      if (sessionStorage.getItem("brand")) return;
      sessionStorage.setItem("brand", "1");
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
  const requests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(base + "/");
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
// 随手写 from Home (words, a photo and / or a voice note); the new pages.
async function jot(page, { words = "", photo = null, voice = false } = {}) {
  await home(page);
  const before = moments(await store(page)).map((m) => m.id);
  await page.locator('[data-action="today-write"]').first().click();
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  if (words) await page.locator("#jot-text").fill(words);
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
  await wait(page, 1000);
  return moments(await store(page)).filter((m) => !before.includes(m.id));
}
// Pages of every kind (made the way a person makes them), plus two set by
// hand: a dense page (words down to the bottom edge) and a page whose own
// photo fills the paper (no free paper anywhere).
const CONTENT = ["text", "photo", "voice", "mixed", "dense", "full"];
async function makePages(page, lang, ratio = "9:16") {
  const zh = !/^en/.test(lang);
  const ids = {};
  ids.text = (await jot(page, { words: zh ? "合成：今天下午的风很轻，坐在窗边喝了一杯热可可。" : "Synthetic: a light wind this afternoon; hot cocoa by the window." }))[0].id;
  ids.photo = (await jot(page, { photo: [1200, 900, "#8FA88A"] }))[0].id;
  ids.voice = (await jot(page, { voice: true }))[0].id;
  ids.mixed = (await jot(page, { words: zh ? "合成：公园散步，拍了一张，也录了一段鸟叫。" : "Synthetic: a walk in the park, a photo and some birdsong.", photo: [900, 1200, "#C9A27A"], voice: true }))[0].id;
  // dense + full: set into the saved journal (synthetic layers), then reload
  const fullBytes = await picture(page, 1080, { "9:16": 1920, "4:5": 1350, "1:1": 1080 }[ratio], "#5D7A8C");
  await page.evaluate(
    async ([ids, fullBytes, zh, ratio]) => {
      const { MediaStore } = await import("./js/media.mjs");
      const m = new MediaStore();
      const id = await m.put(new Blob([new Uint8Array(fullBytes)], { type: "image/png" }), { kind: "image", name: "synthetic-full" }, null);
      m.close?.();
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const day = s.entries.find((e) => (e.moments || []).some((x) => x.id === ids.text));
      const base = { time: "10:00", body: "", tags: [], mood: "", bookId: "daily", media: [], font: "serif", template: "minimal", layoutTemplate: "scrapbook", layoutEdited: true };
      const line = (id, y, text, w = 84, x = 50) => ({ id, kind: "text", text, x, y, w, scale: 1, rotation: 0, fontSize: 13.4, color: "#2F2A26", align: "left" });
      // Both go in the middle of the day: the book's FIRST page (the card check) and
      // LAST page (the PDF check) are ordinary pages with room for the mark.
      day.moments.splice(1, 0, { ...base, time: "23:58", pageRatio: ratio, id: "dense-page", title: "", layers: [line("d1", 8, zh ? "合成：上面一行" : "Synthetic: top line"), line("d2", 50, zh ? "合成：一段自己写的小字，放在整页上。" : "Synthetic: some words of my own across the page."), line("d3", 90, zh ? "合成：靠近底部的一行字，写满整行，一直到右边。" : "Synthetic: a line near the bottom, right across to the edge.", 92), line("d4", 96, zh ? "合成：最底下还有一行，也到右边。" : "Synthetic: and one more at the very bottom, to the edge.", 92)] });
      // the photo has the page's own shape, so it covers the whole paper
      day.moments.splice(2, 0, { ...base, time: "23:59", id: "full-page", title: "", layoutEdited: false, layoutTemplate: "text", pageRatio: ratio, backdrop: "media:" + id, layers: [] });
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    },
    [ids, fullBytes, zh, ratio],
  );
  ids.dense = "dense-page";
  ids.full = "full-page";
  return ids;
}
const BACKGROUNDS = { light: null, dark: "scene:color-midnight", custom: "scene:kaleido-garden" };
async function setBackground(page, bg) {
  await page.evaluate((backdrop) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    for (const e of s.entries) for (const m of e.moments || []) if (m.id !== "full-page") {
      if (backdrop) m.backdrop = backdrop;
      else delete m.backdrop;
    }
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, BACKGROUNDS[bg]);
}
async function reopen(page) {
  await page.reload();
  await page.waitForSelector(".hero");
}
// The reader at the page with this moment id (any page when id is empty).
async function readerAt(page, id) {
  await home(page);
  const s = await store(page);
  const entry = s.entries.find((e) => (e.moments || []).some((m) => m.id === id));
  await fire(page, "reader-open", entry ? { book: "daily", key: `${entry.date}|${id}` } : { book: "daily" });
  await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
  await wait(page, 700);
  if (!entry && (await page.locator(".reader-page.is-cover").count())) {
    await fire(page, "reader-go", { at: "1" });
    await wait(page, 500);
  }
}
async function brandSheet(page) {
  await fire(page, "reader-more");
  await page.waitForSelector('#choose-dialog[open] [data-action="brand-sheet"]');
  await page.locator('#choose-dialog [data-action="brand-sheet"]').click();
  await page.waitForSelector("#choose-dialog[open] .brand-sheet");
}
async function chooseMode(page, mode) {
  await page.evaluate(() => (window.__brandTest.preview = null));
  await page.locator(`#choose-dialog [data-action="brand-set"][data-mode="${mode}"]`).click();
  await page.waitForFunction((mode) => {
    const p = window.__brandTest.preview;
    const img = document.querySelector("#cs-preview img");
    return p && img && (p.brandMark?.mode === mode || (mode !== "none" && p.brandMark?.reason === "no-room" && p.brandMark.mode === mode) || (mode === "none" && p.brandMark?.mode === "none"));
  }, mode, { timeout: 30000 });
}
// In the page: compare two canvases kept on window.__brandTest.
const PIX = `
  window.__pix = (c) => c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  window.__diff = (a, b, t = 0) => { if (a.width !== b.width || a.height !== b.height) return { size: [a.width, a.height, b.width, b.height] }; const A = __pix(a), B = __pix(b); let n = 0, box = null; for (let i = 0; i < A.length; i += 4) { if (Math.abs(A[i]-B[i]) + Math.abs(A[i+1]-B[i+1]) + Math.abs(A[i+2]-B[i+2]) > t) { n++; const p = i / 4, x = p % a.width, y = (p / a.width) | 0; box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)] : [x, y, x, y]; } } return { n, box }; };
`;
// The picture just exported from the brand sheet (the file, and the canvas).
async function exportFromSheet(page, kind = "png") {
  await page.evaluate(() => (window.__brandTest.export = null));
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), page.locator(`#choose-dialog [data-action="page-export"][data-kind="${kind}"]`).click()]);
  await page.waitForFunction(() => window.__brandTest.export, null, { timeout: 30000 });
  const file = fs.readFileSync(await download.path());
  return { file, name: download.suggestedFilename() };
}
const pngSize = (buf) => ({ w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) });

// One page, four modes: preview = export; None = plain; mark only in its box,
// clear of content, in the bottom band. Saves the files when `save` is set.
async function pageModes(page, L, { save = "" } = {}) {
  await page.addScriptTag({ content: PIX });
  const results = {};
  for (const mode of ["none", "logo", "logo-en", "logo-zh"]) {
    await brandSheet(page);
    await chooseMode(page, mode);
    const { file, name } = await exportFromSheet(page, "png");
    const r = await page.evaluate((mode) => {
      const T = window.__brandTest;
      T[mode] = T.export;
      const same = __diff(T.preview, T.export);
      return { mark: T.export.brandMark, same, w: T.export.width, h: T.export.height };
    }, mode);
    const size = pngSize(file);
    check(`${L} ${mode}: the preview is the exported picture (same size, 0 pixels differ)`, r.same.n === 0, JSON.stringify(r.same));
    check(`${L} ${mode}: the saved file is the picture (${size.w} × ${size.h}, .png)`, size.w === r.w && size.h === r.h && /\.png$/.test(name), JSON.stringify({ size, r: [r.w, r.h], name }));
    if (save) fs.writeFileSync(`${save}__${mode}.png`, file);
    results[mode] = r.mark;
  }
  const v = await page.evaluate(() => {
    const T = window.__brandTest;
    const out = {};
    const none = T.none;
    for (const mode of ["logo", "logo-en", "logo-zh"]) {
      const c = T[mode];
      const m = c.brandMark;
      if (!m.placed) {
        out[mode] = { placed: false, reason: m.reason, plain: __diff(c, none).n };
        continue;
      }
      // outside the mark: exactly the None picture
      const d = __diff(c, none);
      const inside = d.box && d.box[0] >= m.rect.x && d.box[1] >= m.rect.y && d.box[2] < m.rect.x + m.rect.w && d.box[3] < m.rect.y + m.rect.h;
      // the person's content = None picture vs the paper alone
      const paper = c.brandPaper;
      const u = c.width / 1080;
      const gap = Math.round(14 * u) - 1;
      let touching = 0;
      if (paper) {
        const N = __pix(none), P = __pix(paper);
        for (let y = Math.max(0, m.rect.y - gap); y < Math.min(c.height, m.rect.y + m.rect.h + gap); y++)
          for (let x = Math.max(0, m.rect.x - gap); x < Math.min(c.width, m.rect.x + m.rect.w + gap); x++) {
            const i = (y * c.width + x) * 4;
            if (Math.abs(N[i] - P[i]) + Math.abs(N[i + 1] - P[i + 1]) + Math.abs(N[i + 2] - P[i + 2]) > 18) touching++;
          }
      }
      out[mode] = { placed: true, rect: m.rect, dark: m.dark, textOnly: Boolean(m.textOnly), bandLum: m.bandLum, changed: d.n, inside, paper: Boolean(paper), touching, band: m.rect.y >= c.height * 0.84 - 1, h: c.height, w: c.width };
    }
    return out;
  });
  check(`${L} none: no mark at all (the plain page)`, results.none?.mode === "none" && !results.none.placed, JSON.stringify(results.none));
  for (const mode of ["logo", "logo-en", "logo-zh"]) {
    const x = v[mode];
    if (!x.placed) {
      check(`${L} ${mode}: no free paper → no mark, the picture is the plain page`, x.reason === "no-room" && x.plain === 0, JSON.stringify(x));
      continue;
    }
    check(`${L} ${mode}: only the mark's box changes (${x.changed} px, all inside ${JSON.stringify(x.rect)})`, x.changed > 0 && x.inside, JSON.stringify(x));
    check(`${L} ${mode}: the mark keeps its gap from every pixel of the content (measured against the paper)`, x.paper && x.touching === 0, JSON.stringify(x));
    check(`${L} ${mode}: in the bottom band, inside the picture`, x.band && x.rect.x >= 0 && x.rect.x + x.rect.w <= x.w && x.rect.y + x.rect.h <= x.h, JSON.stringify(x));
  }
  return { results, v };
}

// ---------- A · the choice ----------
async function choice(browser) {
  const L = "A";
  const { context, page, errors } = await open(browser, { w: 375, h: 667 });
  await jot(page, { words: "合成：一句话。" });
  await brandSheet(page);
  const def = await page.evaluate(() => [...document.querySelectorAll('#choose-dialog [data-action="brand-set"]')].map((b) => [b.dataset.mode, b.getAttribute("aria-checked"), b.innerText.trim(), b.getBoundingClientRect().height, b.getBoundingClientRect().width]));
  check(`${L}: four choices, 仅 Logo chosen by default`, def.length === 4 && def.filter((d) => d[1] === "true").map((d) => d[0]).join() === "logo", JSON.stringify(def));
  check(`${L}: the labels 仅 Logo / Logo + Capiday / Logo + 开铺手帐 / 不显示`, def.map((d) => d[2]).join("|") === "仅 Logo|Logo + Capiday|Logo + 开铺手帐|不显示", JSON.stringify(def.map((d) => d[2])));
  check(`${L}: every choice at least 44 × 44 (375 wide)`, def.every((d) => d[3] >= 44 && d[4] >= 44), JSON.stringify(def));
  await chooseMode(page, "none");
  await page.keyboard.press("Escape");
  await reopen(page);
  check(`${L}: None is kept after a reload`, (await page.evaluate(() => localStorage.getItem("little-days.brand-mark"))) === "none");
  await readerAt(page, "");
  await fire(page, "reader-more");
  await page.waitForSelector('#choose-dialog[open] [data-action="brand-sheet"]');
  const row = await page.locator('#choose-dialog [data-action="brand-sheet"]').innerText();
  check(`${L}: the reader ⋯ row says 不显示 after the reload`, /不显示/.test(row), row);
  await page.locator('#choose-dialog [data-action="brand-sheet"]').click();
  await page.waitForFunction(() => window.__brandTest.preview, null, { timeout: 30000 });
  const after = await page.evaluate(() => ({ on: document.querySelector('#choose-dialog [data-action="brand-set"][aria-checked="true"]')?.dataset.mode, mark: window.__brandTest.preview.brandMark }));
  check(`${L}: None is still chosen next time (not switched back on), the preview without a mark`, after.on === "none" && !after.mark.placed, JSON.stringify(after));
  // Share & Create shows the same choice
  await page.keyboard.press("Escape");
  await fire(page, "book-share", { book: "daily" });
  await page.waitForSelector("#choose-dialog[open] .cs-sheet");
  const cs = await page.evaluate(() => ({ on: document.querySelector('.cs-sheet [data-action="brand-set"][aria-checked="true"]')?.dataset.mode, old: Boolean(document.querySelector('.cs-sheet [data-key="sign"]')) }));
  check(`${L}: Share & Create shows the same choice (None); the old watermark switch is gone`, cs.on === "none" && !cs.old, JSON.stringify(cs));
  await page.locator('.cs-sheet [data-action="brand-set"][data-mode="logo-zh"]').click();
  await wait(page, 600);
  await reopen(page);
  check(`${L}: a choice made in Share & Create is kept too (Logo + 开铺手帐)`, (await page.evaluate(() => localStorage.getItem("little-days.brand-mark"))) === "logo-zh");
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- E / F / D / N · single pages ----------
async function singles(browser, { ratio = "9:16", lang = "zh-CN", bgs = ["light", "dark", "custom"], content = CONTENT, save = "" } = {}) {
  const L0 = `E ${ratio} ${lang}`;
  const { context, page, errors, requests } = await open(browser, { ratio, lang });
  const ids = await makePages(page, lang, ratio);
  await reopen(page);
  const before = await page.evaluate(() => localStorage.getItem("little-days.v1"));
  const s0 = JSON.parse(before);
  const mediaIds = [...new Set([...before.matchAll(/media:([0-9a-f-]{8,})/g)].map((x) => x[1]))];
  const hash = () =>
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
    }, mediaIds);
  const h0 = await hash();
  const reqFrom = requests.length;
  let saved = before;
  for (const bg of bgs) {
    await setBackground(page, bg);
    await reopen(page);
    saved = await page.evaluate(() => localStorage.getItem("little-days.v1"));
    for (const kind of content) {
      if (bg !== "light" && kind === "full") continue; // its own photo is its background
      const L = `${L0} ${bg} ${kind}`;
      await readerAt(page, ids[kind]);
      const { results } = await pageModes(page, L, { save: save && `${save}/${ratio.replace(":", "x")}-${lang.slice(0, 2)}-${bg}-${kind}` });
      if (kind === "full") check(`${L}: a page its own photo fills has no free paper: no mark, the preview says so`, ["logo", "logo-en", "logo-zh"].every((m) => results[m]?.reason === "no-room"), JSON.stringify(results));
      if (kind === "full") {
        await brandSheet(page);
        await chooseMode(page, "logo");
        const said = await page.locator("#cs-preview .brand-no-room").innerText().catch(() => "");
        check(`${L}: the brand sheet says there is no room (and adds nothing)`, /没有空白|No empty spot/.test(said), said);
        await page.keyboard.press("Escape");
      }
      if (bg === "dark" && kind === "text") check(`${L}: on a dark background the words follow (light words)`, results["logo-en"]?.dark === true && results["logo-zh"]?.dark === true, JSON.stringify(results));
      if (bg === "light" && kind === "text") check(`${L}: on light paper the words are the brand's dark green`, results["logo-en"]?.dark === false, JSON.stringify(results));
      // Round 11 (SB-R10-1): on a dark page the mark is the words alone, in
      // cream (the logo's red frame hardly shows there); on light paper, the logo.
      const placedModes = ["logo", "logo-en", "logo-zh"].filter((m) => results[m]?.placed);
      if (bg === "dark" && placedModes.length) check(`${L}: on a dark page every mark is the words alone, light (SB-R10-1)`, placedModes.every((m) => results[m].textOnly && results[m].dark), JSON.stringify(placedModes.map((m) => [m, results[m].textOnly, results[m].dark, results[m].bandLum])));
      if (bg === "light" && placedModes.length) check(`${L}: on light paper the logo is drawn (no words-only fallback)`, placedModes.every((m) => !results[m].textOnly), JSON.stringify(placedModes.map((m) => results[m].bandLum)));
    }
    const after = await page.evaluate(() => localStorage.getItem("little-days.v1"));
    check(`${L0} ${bg} D: the saved journal is byte for byte the same after every export`, after === saved, after.length + " vs " + saved.length);
  }
  const s1 = await store(page);
  const allLayers = moments(s1).flatMap((m) => m.layers || []);
  check(`${L0} D: no mark layer (or any new layer) was added to any page`, moments(s1).every((m) => JSON.stringify(m.layers) === JSON.stringify((moments(s0).find((x) => x.id === m.id) || {}).layers)) && !allLayers.some((l) => /brand|capiday-mark/i.test(JSON.stringify(l))), "");
  check(`${L0} D: every page keeps its shape`, moments(s1).every((m) => m.pageRatio === (moments(s0).find((x) => x.id === m.id) || {}).pageRatio));
  const h1 = await hash();
  check(`${L0} D: the media files are the same (SHA-256, ${Object.keys(h0).length} files)`, Object.keys(h0).length >= 4 && JSON.stringify(h1) === JSON.stringify(h0) && Object.values(h0).every(Boolean), JSON.stringify({ h0, h1 }));
  if (save) {
    // The whole-book PDF, per mode: its last page, taken from the file itself.
    for (const bg of bgs) {
      await setBackground(page, bg);
      await reopen(page);
      for (const mode of MODES) {
        if (process.env.TRACE) console.log(`  · PDF ${bg} ${mode}: open`);
        await fire(page, "book-share", { book: "daily" });
        await page.waitForSelector("#choose-dialog[open] .cs-sheet");
        await page.locator('.cs-sheet [data-action="share-out"][data-out="pdf"]').click();
        await page.waitForSelector(".cs-sheet #cs-preview");
        if (process.env.TRACE) console.log(`  · PDF ${bg} ${mode}: choose`);
        await chooseMode(page, mode);
        if (process.env.TRACE) console.log(`  · PDF ${bg} ${mode}: export`);
        const [d] = await Promise.all([page.waitForEvent("download", { timeout: 120000 }), page.locator('.cs-sheet [data-action="share-pdf"]').first().click()]);
        const pdf = fs.readFileSync(await d.path());
        // Each image object says how long it is: "/Length N >>\nstream\n" then N bytes.
        const jpegs = [];
        const text = pdf.toString("latin1");
        for (const m of text.matchAll(/\/DCTDecode \/Length (\d+) >>\nstream\n/g)) {
          const start = m.index + m[0].length;
          jpegs.push(pdf.subarray(start, start + Number(m[1])));
        }
        const marks = await page.evaluate(() => window.__brandTest.pdfMarks.map((m) => (m.placed ? "mark" : "-")));
        check(`${L0} ${bg} PDF ${mode}: ${jpegs.length} pages in the file (cover + pages), the mark ${mode === "none" ? "nowhere" : "on the last page only"}`, jpegs.length === marks.length + 1 && marks.slice(0, -1).every((m) => m === "-") && (mode === "none" ? marks.at(-1) === "-" : marks.at(-1) === "mark"), marks.join(""));
        fs.writeFileSync(`${save}/${ratio.replace(":", "x")}-${lang.slice(0, 2)}-${bg}-pdf-last__${mode}.jpg`, jpegs.at(-1));
        await wait(page, 300);
      }
    }
  }
  const outside = requests.slice(reqFrom).filter((u) => !u.startsWith(base) && !/^(data|blob):/.test(u));
  check(`${L0} N: no request leaves this site while exporting (${requests.length - reqFrom} requests, all here)`, outside.length === 0, outside.join(" "));
  const assets = requests.slice(reqFrom).filter((u) => /brand\/|LD-vintage-serif|LD-zh-wenkai/.test(u)).map((u) => u.replace(base, ""));
  console.log(`  (brand files read: ${[...new Set(assets)].join(", ")})`);
  check(`${L0}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- C / P / M · Share & Create ----------
async function shareCreate(browser) {
  const L = "C/P/M";
  const { context, page, errors } = await open(browser, { ratio: "9:16" });
  await makePages(page, "zh-CN");
  await reopen(page);
  await page.addScriptTag({ content: PIX });
  let before = null; // taken after the first save (the app writes its own defaults for the hand-made pages then)
  const openShare = async () => {
    if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
    await fire(page, "book-share", { book: "daily" });
    await page.waitForSelector("#choose-dialog[open] .cs-sheet");
  };
  // cards
  for (const ratio of ["original", "1:1", "3:4"]) {
    await openShare();
    await page.locator('.cs-sheet [data-action="share-out"][data-out="cards"]').click();
    await page.waitForSelector(".cs-sheet");
    await page.locator(`.cs-sheet [data-action="share-opt"][data-key="ratio"][data-value="${ratio}"]`).click();
    await chooseMode(page, "logo-en");
    await page.evaluate(() => (window.__brandTest.export = null));
    await page.locator('.cs-sheet [data-action="share-go"]').click();
    await page.waitForFunction(() => window.__brandTest.export, null, { timeout: 60000 });
    const r = await page.evaluate(() => ({ same: __diff(window.__brandTest.preview, window.__brandTest.export), mark: window.__brandTest.export.brandMark, w: window.__brandTest.export.width, h: window.__brandTest.export.height }));
    check(`${L} card ${ratio}: the preview is the exported card (0 pixels differ), the mark placed`, r.same.n === 0 && r.mark.placed, JSON.stringify(r));
    await wait(page, 1500);
    if (await page.locator("#export-dialog[open]").count()) await page.keyboard.press("Escape");
    if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
    await wait(page, 300);
    before ??= await page.evaluate(() => localStorage.getItem("little-days.v1"));
  }
  // PDF: last page only
  await openShare();
  await page.locator('.cs-sheet [data-action="share-out"][data-out="pdf"]').click();
  await page.waitForSelector(".cs-sheet #cs-preview");
  await chooseMode(page, "logo");
  const pdfPreview = await page.evaluate(() => ({ mark: window.__brandTest.preview.brandMark, label: document.querySelector("#cs-preview small")?.innerText }));
  check(`${L} PDF: the preview is the last page, with the mark`, pdfPreview.mark.placed && /最后一页/.test(pdfPreview.label), JSON.stringify(pdfPreview));
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 120000 }), page.locator('.cs-sheet [data-action="share-pdf"]').first().click()]);
  const pdf = fs.readFileSync(await download.path()).toString("latin1");
  const count = Number(/\/Type \/Pages \/Count (\d+)/.exec(pdf)?.[1]);
  const marks = await page.evaluate(() => window.__brandTest.pdfMarks.map((m) => m.placed));
  const pages = moments(await store(page)).length;
  check(`${L} PDF: the mark on the last page only (${marks.length} pages)`, marks.length === pages && marks.slice(0, -1).every((p) => !p) && marks[marks.length - 1] === true, JSON.stringify(marks));
  check(`${L} PDF: no page added (the cover + ${pages} pages = ${count})`, count === pages + 1, String(count));
  const lastSame = await page.evaluate(() => __diff(window.__brandTest.preview, window.__brandTest.pdfLast));
  if (process.env.DUMP) fs.writeFileSync(`${process.env.DUMP}/c-pdf-last.png`, Buffer.from((await page.evaluate(() => window.__brandTest.pdfLast.toDataURL("image/png"))).split(",")[1], "base64"));
  check(`${L} PDF: the preview is that last page (0 pixels differ)`, lastSame.n === 0, JSON.stringify(lastSame));
  // the PDF with None: the last page without a mark
  await openShare();
  await page.locator('.cs-sheet [data-action="share-out"][data-out="pdf"]').click();
  await chooseMode(page, "none");
  const keep = await page.evaluate(() => (window.__brandTest.keep = window.__brandTest.pdfLast));
  await Promise.all([page.waitForEvent("download", { timeout: 120000 }), page.locator('.cs-sheet [data-action="share-pdf"]').first().click()]);
  const none = await page.evaluate(() => ({ marks: window.__brandTest.pdfMarks.map((m) => m.placed), d: __diff(window.__brandTest.keep, window.__brandTest.pdfLast), r: window.__brandTest.keep.brandMark.rect }));
  const inBox = none.d.box && none.d.box[0] >= none.r.x && none.d.box[1] >= none.r.y && none.d.box[2] < none.r.x + none.r.w && none.d.box[3] < none.r.y + none.r.h;
  check(`${L} PDF None: no page has a mark; the last page differs from the marked one only inside the mark`, none.marks.every((p) => !p) && none.d.n > 0 && inBox, JSON.stringify(none));
  // film closing card (preview)
  await openShare();
  await page.locator('.cs-sheet [data-action="share-out"][data-out="film"]').click();
  await page.waitForSelector(".cs-sheet #cs-preview");
  await chooseMode(page, "logo-zh");
  const film = await page.evaluate(() => ({ mark: window.__brandTest.preview.brandMark, h: window.__brandTest.preview.height, label: document.querySelector("#cs-preview small")?.innerText }));
  check(`${L} film: the closing card carries the mark (preview), at the bottom`, film.mark.placed && film.mark.rect.y > film.h * 0.84 && /片尾/.test(film.label), JSON.stringify(film));
  const after = await page.evaluate(() => localStorage.getItem("little-days.v1"));
  const strip = (s) => { const j = JSON.parse(s); for (const b of j.books) delete b.share; return JSON.stringify(j); };
  const diffKeys = (a, b, at = "") => (JSON.stringify(a) === JSON.stringify(b) ? [] : a && b && typeof a === "object" && typeof b === "object" ? [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => diffKeys(a[k], b[k], `${at}.${k}`)) : [`${at}: ${JSON.stringify(a)?.slice(0, 80)} → ${JSON.stringify(b)?.slice(0, 80)}`]);
  check(`${L} D: the journal is unchanged by sharing (apart from the book's remembered share options, as before)`, strip(after) === strip(before), diffKeys(JSON.parse(strip(before)), JSON.parse(strip(after))).join(" | "));
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- S · Studio ----------
async function studio(browser) {
  const L = "S";
  const { context, page, errors } = await open(browser, { ratio: "4:5", w: 375, h: 667 });
  const made = await jot(page, { words: "合成：Studio 里的一页。" });
  await page.addScriptTag({ content: PIX });
  await fire(page, "read-edit", { date: today(), moment: made[0].id });
  await page.waitForSelector('.sv-top [data-action="studio-preview"]', { timeout: 15000 });
  await wait(page, 600);
  await page.locator('.sv-top [data-action="studio-preview"]').click();
  await page.waitForSelector(".sv-brand", { timeout: 15000 });
  const row = await page.locator(".sv-brand").evaluate((b) => ({ t: b.innerText, h: b.getBoundingClientRect().height }));
  check(`${L}: Studio's preview shows the brand row (≥ 44 high)`, /品牌标识/.test(row.t) && row.h >= 44, JSON.stringify(row));
  await page.locator(".sv-brand").click();
  await page.waitForSelector("#choose-dialog[open] .brand-sheet");
  await chooseMode(page, "logo");
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), (async () => {
    await page.evaluate(() => (window.__brandTest.export = null));
    await page.locator('#choose-dialog [data-action="export"]').click();
  })()]);
  await page.waitForFunction(() => window.__brandTest.export, null, { timeout: 30000 });
  const r = await page.evaluate(() => ({ same: __diff(window.__brandTest.preview, window.__brandTest.export), mark: window.__brandTest.export.brandMark }));
  check(`${L}: 存成图片 is its preview (0 pixels differ), with the mark`, r.same.n === 0 && r.mark.placed, JSON.stringify(r));
  check(`${L}: the brand sheet closed for the export`, !(await page.locator("#choose-dialog[open]").count()));
  // Story: with a mark vs None — only the bottom area differs
  const story = async (mode) => {
    await page.locator(".sv-brand").click();
    await page.waitForSelector("#choose-dialog[open] .brand-sheet");
    await chooseMode(page, mode);
    const label = await page.locator(".sv-brand").evaluate((b) => b.textContent);
    const want = await page.locator(`#choose-dialog [data-action="brand-set"][data-mode="${mode}"]`).evaluate((b) => b.textContent);
    check(`${L}: the Studio row shows the new choice at once (${mode}) — QA P2-1`, label.includes(want), JSON.stringify({ label, want }));
    const [d] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), page.locator('#choose-dialog [data-action="share-story"]').click()]);
    return fs.readFileSync(await d.path()).toString("base64");
  };
  const withMark = await story("logo-en");
  const without = await story("none");
  const sd = await page.evaluate(async ([a, b]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); r(c); }; i.src = "data:image/png;base64," + s; });
    const A = await load(a), B = await load(b);
    return { d: __diff(A, B), h: A.height, w: A.width };
  }, [withMark, without]);
  // The Story is the page (4:5 → 960 × 1200 at y 320) set into 9:16: the mark is on the page's
  // own bottom band, exactly where the preview shows it (QA P2-2), not under the page.
  check(`${L}: 分享到 Story — the mark (Logo + Capiday) is the only difference from None, inside the page's bottom band (as in the preview); None has no "made with Capiday" line`, sd.d.n > 0 && sd.d.box[1] > 320 + 1200 * 0.84 && sd.d.box[3] <= 1520 && sd.w === 1080 && sd.h === 1920, JSON.stringify(sd));
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- F · the reading screen's CAPIDAY footer (functional QA P1-1) ----------
async function footer(browser) {
  const L = "F";
  const { context, page, errors } = await open(browser, { ratio: "4:5" });
  await page.addScriptTag({ content: PIX });
  const made = await jot(page, { words: "合成：页脚设置打开时导出的一页。" });
  let n = 0;
  const exportWith = async (folio, mode) => {
    await page.evaluate((f) => localStorage.setItem("little-days.folio", f), folio);
    await readerAt(page, made[0].id);
    await brandSheet(page);
    await chooseMode(page, mode);
    await page.evaluate(() => (window.__brandTest.export = null));
    const [d] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), page.locator('#choose-dialog [data-action="page-export"][data-kind="png"]').click()]);
    await d.path();
    await page.waitForFunction(() => window.__brandTest.export, null, { timeout: 30000 });
    const key = "kept" + n++;
    await page.evaluate((k) => (window.__brandTest[k] = window.__brandTest.export), key);
    return key;
  };
  await exportWith("off", "none"); // warm-up: every font loaded before the pictures compared
  const onNone = await exportWith("on", "none");
  const offNone = await exportWith("off", "none");
  const onLogo = await exportWith("on", "logo");
  const offLogo = await exportWith("off", "logo");
  const offAgain = await exportWith("off", "none");
  const noise = await page.evaluate(([a, b]) => __diff(window.__brandTest[a], window.__brandTest[b]), [offNone, offAgain]);
  // Two exports with the same settings already differ by a few anti-aliased
  // text pixels (GPU text drawing); the footer would be in the bottom band, so
  // that band must have no difference at all.
  const H = await page.evaluate((k) => window.__brandTest[k].height, offNone);
  const clearBottom = (d) => d.n === 0 || d.box[3] < H * 0.84;
  console.log("  (same settings twice:", JSON.stringify(noise), ")");
  const r = await page.evaluate(([a, b, c, d]) => ({ none: __diff(window.__brandTest[a], window.__brandTest[b]), logo: __diff(window.__brandTest[c], window.__brandTest[d]), marks: [window.__brandTest[c].brandMark.placed, window.__brandTest[d].brandMark.placed] }), [onNone, offNone, onLogo, offLogo]);
  check(`${L}: footer setting on + None → nothing different in the bottom band (no CAPIDAY footer in the file)`, clearBottom(r.none) && r.none.n < 200, JSON.stringify(r.none));
  check(`${L}: footer setting on + Logo → one mark, nothing else different in the bottom band`, clearBottom(r.logo) && r.logo.n < 200 && r.marks.every(Boolean), JSON.stringify(r));
  await page.evaluate(() => localStorage.setItem("little-days.folio", "on"));
  await reopen(page);
  await readerAt(page, made[0].id);
  check(`${L}: the reading screen still shows the footer when the setting is on`, (await page.evaluate(() => document.documentElement.dataset.folio)) === "on");
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- B · backups ----------
async function backup(browser) {
  const L = "B";
  const { context, page, errors } = await open(browser, { ratio: "9:16" });
  await jot(page, { words: "合成：备份里的一页。" });
  await page.evaluate(() => localStorage.setItem("little-days.brand-mark", "logo-zh"));
  await home(page);
  await page.locator(".settings-gear").first().click();
  await page.waitForSelector('[data-action="backup"]');
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), (async () => {
    await page.locator('[data-action="backup"]').first().click();
    await page.waitForSelector('#choose-dialog[open] [data-action="backup-go"]');
    await page.locator('#choose-dialog [data-action="backup-go"]').click();
  })()]);
  const text = fs.readFileSync(await download.path()).toString("utf8");
  const json = JSON.parse(text);
  check(`${L}: the backup does not carry the brand choice (a setting of this device)`, !/brand-mark|brandMark|logo-zh/.test(text));
  const top = Object.keys(json.state || json.data || json).sort();
  console.log(`  (backup top level: ${Object.keys(json).sort().join(", ")})`);
  check(`${L}: the backup's journal has no new field (schemaVersion, books, entries … as before)`, !top.some((k) => /brand/i.test(k)), top.join(","));
  check(`${L}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  try {
    if (MATRIX) {
      fs.mkdirSync(MATRIX, { recursive: true });
      await singles(browser, { ratio: process.env.RATIO || "9:16", lang: process.env.LANG_UI || "zh-CN", save: MATRIX });
    } else {
      const run = async (k, f) => (!ONLY || ONLY.includes(k)) && (await f());
      await run("A", () => choice(browser));
      await run("E", () => singles(browser, { ratio: "9:16", lang: "zh-CN" }));
      await run("E", () => singles(browser, { ratio: "4:5", lang: "en", bgs: ["light"], content: ["text", "dense", "mixed"] }));
      await run("E", () => singles(browser, { ratio: "1:1", lang: "zh-CN", bgs: ["light", "dark"], content: ["text", "voice", "dense"] }));
      await run("C", () => shareCreate(browser));
      await run("S", () => studio(browser));
      await run("F", () => footer(browser));
      await run("B", () => backup(browser));
    }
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
