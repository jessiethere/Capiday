// V10.120 · round 8 (2026-12-07). Chromium, synthetic data only.
//  A · CAP-247: a journal's page at 375 × 667 (iPhone SE / 8): 继续翻阅 is
//      fully touchable at every scroll position (Build 16: the 记录新的一页 /
//      分享 row was `position: sticky` — a rule meant for the new-book
//      dialog — and covered it completely); the dialog's row still sticks.
//  B · CAP-215 / F-02: more screens audited at 375 / 402 / 440 wide in
//      Chinese and English — Home, the shelf, a journal's page (top and end),
//      Settings, and 写一句 with the keyboard open (the visible height less
//      291): no control's middle is covered by a neighbour, all are at least
//      44 × 44 to touch, apart from the two listed in DEVICE_COMPAT_REVIEW
//      (Home's greeting line ≥ 40, the hidden version line in Settings).
//  C · CAP-228: warnings by how the words will read, not by how much they
//      shrink. 9:16 → 1:1 in one step: a 30 pt title (≈ 16.9 pt after) is
//      allowed with a plain note (bs-smaller), no warning; 16 pt words the
//      same; 10 pt words (≈ 6.7 pt as shown on a 390-wide phone) are warned
//      about (bs-unsafe). After
//      applying, the 30 pt title page changed and reads at ≥ 11 pt. Also
//      CAP-215: every control in the sheet is 44 × 44 to touch.
//  D · CAP-204 (the page's half, with a stand-in for the iPhone app's
//      `capidayBackupStream`): with 104 MiB of synthetic media a backup is
//      streamed (progress shown, blocks of at most 4 MB, each one a buffer of
//      its own), the file the "app" received reads back whole (every CRC and
//      SHA-256); 停止备份 stops it (cancel sent, nothing saved); the app's
//      "no space" / "check failed" / "busy" are said as such; in no case is
//      the old in-memory way tried (no big Blob handed out, no download);
//      a second tap on 备份 while one runs starts nothing.
//  E · CAP-215 with the keyboard open (F-03): a note's words being typed,
//      the iPhone app telling the page where the keyboard's top is
//      (window.capidayKeyboard, as LittleDaysKeyboard does) — 375 × 667 with
//      a 260 and a 305 pt keyboard, 402 × 874 (336) and 440 × 956 (346), in
//      Chinese and English: the typing bar sits wholly above the keyboard, no
//      key is covered, every key is at least 44 tall (and 44 wide, apart from
//      the one long row of a note's words on 375 – 402 wide phones: ≥ 37.5).
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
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
const wait = (page, ms = 300) => page.waitForTimeout(ms);
const fire = (page, action, data = {}) =>
  page.evaluate(
    ([a, d]) => {
      const x = document.createElement("button");
      x.dataset.action = a;
      Object.assign(x.dataset, d);
      document.body.append(x);
      x.click();
      x.remove();
    },
    [action, data],
  );

async function boot(browser, { seed = null, width = 390, height = 844, lang = "zh-CN", init = null } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript((lang) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    localStorage.setItem("little-days.language", lang);
    localStorage.setItem("test.keepJot", "1");
    localStorage.setItem("little-days.with-samples", "0");
  }, lang);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => {
    errors.push("system dialog: " + d.message());
    d.dismiss();
  });
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await SS.touchStore(page);
  if (seed) {
    await page.evaluate(seed);
    await page.reload();
    await page.waitForSelector(".hero");
  }
  return { context, page, errors };
}

// ---------- A · CAP-247 ----------
async function partA(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const book = { ...structuredClone(s.books[0]), id: "tb", title: "Synthetic book with a fairly long title", description: "" };
    for (const k of ["memory", "stories"]) delete book[k];
    s.books = [book, ...s.books.filter((b) => b.id !== "tb")];
    for (let i = 1; i <= 4; i++) {
      const date = "2025-05-0" + i;
      s.entries.push({ id: "d" + i, date, title: "", body: "", mood: "", bookId: "tb", photo: "", layers: [], media: [], isDemo: false, moments: [{ id: "rp" + i, time: "09:00", title: "合成 " + i, body: "合成正文", bookId: "tb", layers: [], media: [] }] });
    }
    localStorage.setItem("little-days.v1", JSON.stringify(s));
    localStorage.setItem("little-days.reader-pos", JSON.stringify({ tb: { key: "2025-05-03|rp3", at: new Date().toISOString() } }));`);
  for (const lang of ["zh-CN", "en"]) {
    const { context, page, errors } = await boot(browser, { seed, width: 375, height: 667, lang });
    await fire(page, "book", { book: "tb" });
    await wait(page, 600);
    if (!(await page.$(".reader-start"))) {
      await fire(page, "select-book", { book: "tb" });
      await wait(page, 600);
    }
    const r = await page.evaluate(() => {
      const el = document.querySelector(".reader-start");
      if (!el) return null;
      const sc = document.querySelector(".app-scroll") || document.scrollingElement;
      const view = () => (sc === document.scrollingElement ? { top: 0, bottom: innerHeight } : sc.getBoundingClientRect());
      const hitAt = () => {
        const rect = el.getBoundingClientRect();
        const v = view();
        if (rect.top < v.top || rect.bottom > v.bottom) return null;
        let hit = 0, total = 0;
        for (let y = rect.top + 2; y < rect.bottom - 1; y += 2) for (let x = rect.left + 4; x < rect.right - 3; x += 8) { total++; const t = document.elementFromPoint(x, y); if (t && el.contains(t)) hit++; }
        return Math.round((hit / total) * 100);
      };
      const seen = [];
      for (let y = 0; y <= sc.scrollHeight; y += 12) {
        sc.scrollTop = y;
        if (sc.scrollTop < y - 12) break;
        const h = hitAt();
        if (h != null) seen.push(h);
      }
      return { seen: seen.length, worst: Math.min(...seen), sticky: getComputedStyle(document.querySelector(".book-actions:not(.dialog-actions)")).position };
    });
    const tag = lang.slice(0, 2);
    check(`A ${tag}: 继续翻阅 is on the page`, Boolean(r && r.seen), JSON.stringify(r));
    check(`A ${tag}: 继续翻阅 is fully touchable at every scroll position where it shows (${r?.seen})`, r && r.worst === 100, JSON.stringify(r));
    check(`A ${tag}: the page's 记录新的一页 / 分享 row is not sticky`, r && r.sticky !== "sticky", JSON.stringify(r));
    if (lang === "zh-CN") {
      // The new-book dialog keeps its sticky 取消 / 创建 row.
      const dialogRow = await page.evaluate(() => {
        const f = document.createElement("form");
        f.id = "x-test";
        f.innerHTML = '<div class="dialog-actions book-actions"><button type="button">a</button></div>';
        document.body.append(f);
        const p = getComputedStyle(f.firstElementChild).position;
        f.remove();
        return p;
      });
      check("A: the new-book dialog's 取消 / 创建 row still sticks to the bottom", dialogRow === "sticky", dialogRow);
    }
    check(`A ${tag}: no page errors`, !errors.length, errors.join(" | "));
    await context.close();
  }
}

// ---------- B · CAP-215 (more screens) ----------
const MEASURE = (scope) => {
  const out = [];
  for (const el of document.querySelectorAll(`${scope} button, ${scope} [role=button], ${scope} a[href]`)) {
    if (!el.getClientRects().length || el.closest("[hidden]")) continue;
    if (!el.closest(".bottom-nav, .phone-status, #type-bar, dialog")) el.scrollIntoView({ block: "center", inline: "nearest" });
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
    if (getComputedStyle(el).visibility === "hidden") continue;
    const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const hit = (x, y) => { if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false; const e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e)); };
    const reach = (dx, dy) => { let k = 0; while (k < 40 && hit(cx + dx * (k + 0.25), cy + dy * (k + 0.25))) k += 0.25; return k; };
    const covered = !hit(cx, cy);
    out.push({ key: el.dataset.action || "", cls: String(el.className).split(" ")[0], text: (el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 14), covered, w: covered ? 0 : reach(-1, 0) + reach(1, 0), h: covered ? 0 : reach(0, -1) + reach(0, 1) });
  }
  return out;
};
// Listed in DEVICE_COMPAT_REVIEW (round 8): the greeting line on Home (a
// heading one can tap to set one's name, ≥ 40 tall) and the version line in
// Settings (a hidden developer tap, 32.5 tall by design).
const LISTED = { "greeting-name": 40, "dev-tap": 32 };
async function partB(browser) {
  for (const [w, h] of [[375, 667], [402, 874], [440, 956]]) {
    for (const lang of ["zh-CN", "en"]) {
      const tag = `${w}/${lang.slice(0, 2)}`;
      const { context, page, errors } = await boot(browser, { width: w, height: h, lang, seed: new Function(`
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        const now = new Date().toISOString();
        for (let i = 1; i <= 4; i++) s.entries.push({ id: "e" + i, date: "2026-11-1" + i, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
          moments: [{ id: "m" + i, time: "21:00", title: "合成 " + i, body: "合成正文", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", media: [], layers: [] }] });
        localStorage.setItem("little-days.v1", JSON.stringify(s));
        localStorage.setItem("little-days.reader-pos", JSON.stringify({ daily: { key: "2026-11-13|m3", at: now } }));`) });
      const res = [];
      const take = async (state) => {
        await wait(page, 700);
        res.push(...(await page.evaluate(MEASURE, "#app")).map((e) => ({ ...e, state })));
      };
      await take("home");
      await fire(page, "nav", { page: "books" });
      await take("shelf");
      await fire(page, "book", { book: "daily" });
      await wait(page, 500);
      if (!(await page.$(".reader-start"))) await fire(page, "select-book", { book: "daily" });
      await take("book");
      await page.evaluate(() => { const sc = document.querySelector(".app-scroll"); if (sc) sc.scrollTop = sc.scrollHeight; });
      await take("book-end");
      await fire(page, "nav", { page: "settings" });
      await take("settings");
      await page.setViewportSize({ width: w, height: h - 291 });
      await fire(page, "nav", { page: "home" });
      await page.evaluate(() => localStorage.setItem("little-days.jot-drafts", "[]"));
      await fire(page, "today-write");
      await page.waitForSelector("#jot-text").catch(() => {});
      await page.focus("#jot-text").catch(() => {});
      await take("jot-keyboard");
      const states = new Set(res.map((e) => e.state));
      check(`B ${tag}: measured home, shelf, a journal's page, settings and 写一句 with the keyboard (${res.length} controls)`, ["home", "shelf", "book", "settings", "jot-keyboard"].every((s) => states.has(s)), [...states].join(","));
      const covered = res.filter((e) => e.covered);
      const small = res.filter((e) => !e.covered && (e.w < 43.5 || e.h < 43.5) && !(LISTED[e.key] != null && Math.min(e.w, e.h) >= LISTED[e.key]));
      check(`B ${tag}: no control's middle is covered by a neighbour`, !covered.length, JSON.stringify(covered.map((e) => [e.state, e.key, e.text])));
      check(`B ${tag}: every control is at least 44 × 44 to touch (two listed exceptions)`, !small.length, JSON.stringify(small.map((e) => [e.state, e.key, e.text, e.w, e.h])));
      check(`B ${tag}: no page errors`, !errors.length, errors.join(" | "));
      await context.close();
    }
  }
}

// ---------- C · CAP-228 ----------
async function partC(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const base = s.books.find((b) => !b.memory) || s.books[0];
    const words = (id, text, y, size) => ({ id, kind: "text", text, x: 50, y, w: 70, scale: 1, rotation: 0, fontId: "serif", fontSize: size, color: "#2F2A26", align: "left", weight: 400, spacing: 0 });
    for (const [bid, size] of [["t30", 30], ["t16", 16], ["t10", 10]]) {
      const book = { ...structuredClone(base), id: bid, title: "比例 " + size, description: "", pageRatio: "9:16" };
      for (const k of ["bookStyle", "pageOrder", "customOrder", "memory", "stories"]) delete book[k];
      s.books = s.books.filter((b) => b.id !== bid).concat(book);
      for (let i = 1; i <= 3; i++) {
        const date = "2025-0" + (size === 30 ? 6 : size === 16 ? 7 : 8) + "-0" + i;
        const m = { id: bid + "m" + i, time: "09:00", title: "", body: "", bookId: bid, template: "minimal", font: "serif", media: [], layoutTemplate: "scrapbook", layoutEdited: true, pageRatio: "9:16",
          layers: [words(bid + "w" + i, "Synthetic title " + i, 8, size), { id: bid + "p" + i, kind: "photo", text: "latte-art", mediaRef: "photo:latte-art", x: 50, y: 55, w: 80, h: 40, scale: 1, rotation: 0, frame: "bare", crop: { x: 50, y: 50, zoom: 1 }, aspect: 0.8 }] };
        s.entries.push({ id: bid + "-" + date, date, title: "", body: "", mood: "", bookId: bid, photo: "", template: "minimal", font: "serif", layers: [], media: [], moments: [m], fieldValues: {}, isDemo: false, updatedAt: new Date().toISOString() });
      }
    }
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  const sheet = async (bid) => {
    await fire(page, "book-style-open", { book: bid });
    await page.waitForSelector("#choose-dialog[open] .bs-sheet");
    await page.locator('.bs-ratio [data-value="1:1"]').click();
    await wait(page, 400);
    return page.evaluate(() => ({ light: document.querySelector(".bs-light")?.innerText || "", unsafe: document.querySelector(".bs-unsafe")?.innerText || "", smaller: document.querySelector(".bs-smaller")?.innerText || "", blocked: document.querySelector(".bs-blocked")?.innerText || "", notes: [...document.querySelectorAll(".bs-notes li")].map((x) => x.innerText).join(" | "), apply: !document.querySelector("[data-action=bs-apply]")?.disabled }));
  };
  const s30 = await sheet("t30");
  check("C: a 30 pt title, 9:16 → 1:1 (≈ 16.9 pt after): no warning", !s30.unsafe && !s30.blocked, JSON.stringify(s30));
  // Round 9 (CAP-228 · Founder tiers by the size shown): ≈ 16.9 pt × 382/320 ≈ 20 pt in the reader on this 390-wide phone — clear, no note needed.
  check("C: …≈ 20 pt as shown in the reader: clear, no smaller-words row (round 9 tiers)", !s30.smaller && !s30.light, JSON.stringify(s30));
  // CAP-215 (round 8): every choice in the sheet is 44 × 44 to touch (the tiles were 36 tall).
  const small = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("#choose-dialog button")) {
      el.scrollIntoView({ block: "center" });
      const q = el.getBoundingClientRect();
      if (!q.width) continue;
      const cx = q.left + q.width / 2, cy = q.top + q.height / 2;
      const hit = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e)); };
      const reach = (dx, dy) => { let k = 0; while (k < 40 && hit(cx + dx * (k + 0.25), cy + dy * (k + 0.25))) k += 0.25; return k; };
      const W = hit(cx, cy) ? reach(-1, 0) + reach(1, 0) : 0, H = hit(cx, cy) ? reach(0, -1) + reach(0, 1) : 0;
      if (W < 43.5 || H < 43.5) out.push([el.dataset.action, el.dataset.key || "", (el.textContent || "").trim().slice(0, 8), W, H]);
    }
    document.querySelector(".bs-sheet").scrollTop = 0;
    return out;
  });
  check("C: every control in 整本书风格 is at least 44 × 44 to touch (the choice tiles were 36 tall)", !small.length, JSON.stringify(small));
  await page.locator("[data-action=bs-apply]").click();
  await page.waitForSelector("#confirm-dialog[open]");
  await page.locator("#confirm-dialog button.primary").last().click();
  await wait(page, 900);
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).entries.filter((e) => e.bookId === "t30").map((e) => ({ ratio: e.moments[0].pageRatio, size: e.moments[0].layers[0].fontSize * (e.moments[0].layers[0].scale || 1) })));
  check("C: after 应用 the three pages are 1:1 and the title reads at ≥ 11 pt", after.length === 3 && after.every((p) => p.ratio === "1:1" && p.size >= 11), JSON.stringify(after));
  const s16 = await sheet("t16");
  // Round 9: 16 × 0.56 ≈ 9 design points, shown at ≈ 10.7 pt on this 390-wide phone: the readability note (10 – 12 pt), changed, no warning.
  check("C: 16 pt words, 9:16 → 1:1 (≈ 10.7 pt shown): a readability note, no warning", !s16.unsafe && !s16.blocked && /会吃力一些/.test(s16.smaller), JSON.stringify(s16));
  await page.evaluate(() => document.querySelector("#choose-dialog")?.close());
  const s10 = await sheet("t10");
  check("C: 10 pt words, 9:16 → 1:1 (≈ 6.7 pt shown): an explicit warning", /3 页/.test(s10.unsafe), JSON.stringify(s10));
  await page.evaluate(() => document.querySelector("#choose-dialog")?.close());
  check("C: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- D · CAP-204 (streamed backup, the page's half) ----------
// A stand-in for LittleDaysBackupStream.swift: keeps the blocks in memory,
// answers like the app (a mode chosen per run in localStorage "test.stream").
const FAKE_APP = () => {
  window.capidayFiles = { ...(window.capidayFiles || {}), streamBackup: 1 };
  const log = (window.__stream = { msgs: [], blocks: [], own: true, maxBlock: 0, saved: null, bigBlobs: 0, downloads: 0 });
  const mode = () => localStorage.getItem("test.stream") || "ok";
  const later = (ms) => new Promise((r) => setTimeout(r, ms));
  let token = "";
  window.webkit = window.webkit || { messageHandlers: {} };
  window.webkit.messageHandlers.capidayBackupStream = {
    async postMessage(m) {
      log.msgs.push(m.cmd);
      if (m.cmd === "begin") {
        if (mode() === "space") return { ok: false, err: "space", detail: "need 120 MB" };
        if (token) return { ok: false, err: "busy" };
        token = "t" + Date.now();
        return { ok: true, token };
      }
      if (m.cmd === "write") {
        if (m.token !== token) return { ok: false, err: "cancelled" };
        if (mode() === "slow") await later(120);
        const bin = atob(m.data);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        log.blocks.push(bytes);
        log.maxBlock = Math.max(log.maxBlock, bytes.byteLength);
        return { ok: true, written: log.blocks.reduce((a, b) => a + b.byteLength, 0) };
      }
      if (m.cmd === "finish") {
        token = "";
        if (mode() === "verify") return { ok: false, err: "verify", detail: "crc media/1" };
        const size = log.blocks.reduce((a, b) => a + b.byteLength, 0);
        if (size !== m.total) return { ok: false, err: "size" };
        window.__made = new Blob(log.blocks);
        setTimeout(() => window.capidayBackupSaved?.({ status: "saved", verified: true, size, expected: size, place: "phone", folder: "test", cloud: false }), 50);
        return { ok: true, name: "Capiday-Backup-test.capiday", size, check: { entries: 0, media: 0, complete: true } };
      }
      if (m.cmd === "cancel") {
        token = "";
        return { ok: true };
      }
      return { ok: false, err: "unknown" };
    },
  };
  // The old in-memory way would hand out one big Blob (an object URL) or a download.
  const make = URL.createObjectURL;
  URL.createObjectURL = (b) => {
    if (b && b.size > 50 * 1024 * 1024) log.bigBlobs++;
    return make.call(URL, b);
  };
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download) log.downloads++;
    return click.call(this);
  };
};
async function seedMedia(page) {
  return page.evaluate(async () => {
    const { MediaStore } = await import("./js/media.mjs");
    const m = new MediaStore();
    const FILE = 26 * 1024 * 1024;
    const ids = [];
    const hex = async (buf) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", buf))].map((b) => b.toString(16).padStart(2, "0")).join("");
    const expect = {};
    for (let i = 0; i < 4; i++) {
      const u = new Uint32Array(FILE / 4);
      let x = (0x9e3779b9 ^ ((i + 1) * 2654435761)) >>> 0 || 1;
      for (let k = 0; k < u.length; k++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; u[k] = x; }
      const id = await m.put(new Blob([u], { type: "video/mp4" }), { kind: "video", name: "synthetic-" + i, duration: 10 }, null);
      expect[id] = await hex(u.buffer);
      ids.push(id);
    }
    m.close?.();
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    ids.forEach((id, i) => {
      const date = "2026-01-0" + (i + 1);
      s.entries.push({ id: "big-" + date, date, title: "", body: "", photo: "", bookId: "daily", mood: "", layers: [], media: [], isDemo: false, moments: [{ id: "bm" + i, time: "09:00", title: "合成 " + i, body: "合成正文", tags: [], bookId: "daily", layers: [], media: [{ id: "bc" + i, kind: "video", name: "合成视频 " + i, mime: "video/mp4", source: "media:" + id }] }] });
    });
    localStorage.setItem("little-days.v1", JSON.stringify(s));
    localStorage.setItem("test.expect", JSON.stringify(expect));
    return ids.length;
  });
}
async function partD(browser) {
  const { context, page, errors } = await boot(browser, { init: FAKE_APP });
  check("D: 4 synthetic videos of 26 MiB stored (104 MiB, over the 100 MiB JSON limit)", (await seedMedia(page)) === 4);
  await page.reload();
  await page.waitForSelector(".hero");
  const run = async (mode, { stopAfter = 0, doubleTap = false } = {}) => {
    await page.evaluate((mode) => {
      localStorage.setItem("test.stream", mode);
      Object.assign(window.__stream, { msgs: [], blocks: [], maxBlock: 0, bigBlobs: 0, downloads: 0 });
      window.__made = null;
    }, mode);
    await fire(page, "backup");
    await page.waitForSelector('[data-action="backup-go"]', { timeout: 20000 });
    await wait(page, 300);
    await page.locator('[data-action="backup-go"]').click();
    if (doubleTap) {
      await wait(page, 200);
      await fire(page, "backup");
      await fire(page, "backup-go").catch(() => {});
    }
    const steps = new Set();
    let sawProgress = "";
    const t0 = Date.now();
    while (Date.now() - t0 < 90000) {
      const now = await page.evaluate(() => ({ step: document.querySelector("#choose-dialog [data-bk2]")?.dataset.bk2 || "", line: document.querySelector('#choose-dialog [data-bk2="streaming"] .vr-line b')?.textContent || "", blocks: window.__stream.blocks.length }));
      if (now.step) steps.add(now.step);
      if (now.step === "streaming" && /\d/.test(now.line)) sawProgress = now.line;
      if (stopAfter && now.step === "streaming" && now.blocks >= stopAfter) {
        await page.locator('[data-bk="stop"]').click();
        stopAfter = 0;
      }
      if (["saved", "failed", "stopped"].includes(now.step)) break;
      await wait(page, 100);
    }
    const out = await page.evaluate(() => ({ text: document.querySelector("#choose-dialog .choose-sheet")?.innerText.replace(/\s+/g, " ").slice(0, 200) || "", s: { msgs: window.__stream.msgs, blocks: window.__stream.blocks.length, maxBlock: window.__stream.maxBlock, bigBlobs: window.__stream.bigBlobs, downloads: window.__stream.downloads } }));
    await page.evaluate(() => document.querySelector("#choose-dialog")?.close());
    await wait(page, 200);
    return { steps: [...steps], sawProgress, ...out };
  };
  const ok = await run("ok");
  check("D ok: streamed (step 'streaming', progress shown) and saved", ok.steps.includes("streaming") && ok.steps.includes("saved") && /\d/.test(ok.sawProgress), JSON.stringify({ steps: ok.steps, p: ok.sawProgress }));
  check("D ok: sent in blocks of at most 4 MB", ok.s.blocks >= 26 && ok.s.maxBlock <= 4 * 1024 * 1024, JSON.stringify(ok.s));
  check("D ok: one begin, writes, one finish — no cancel", ok.s.msgs[0] === "begin" && ok.s.msgs.at(-1) === "finish" && ok.s.msgs.filter((x) => x === "begin").length === 1 && !ok.s.msgs.includes("cancel"), ok.s.msgs.slice(-3).join(","));
  const read = await page.evaluate(async () => {
    const C = await import("./js/capiday-format.mjs");
    const r = await C.readCapiday(window.__made);
    const expect = JSON.parse(localStorage.getItem("test.expect"));
    const hex = async (b) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", await b.arrayBuffer()))].map((x) => x.toString(16).padStart(2, "0")).join("");
    let same = 0;
    for (const m of r.media) if (expect[m.id] && (await hex(m.blob)) === expect[m.id]) same++;
    return { complete: r.complete, media: r.media.length, same, entries: r.state.entries.filter((e) => String(e.id).startsWith("big-")).length, size: window.__made.size };
  });
  check("D ok: the file the app received reads back whole — every CRC and SHA-256, 4/4 videos the same bytes", read.complete && read.same === 4 && read.entries === 4, JSON.stringify(read));
  check("D ok: the old in-memory way was not used (no big Blob, no download)", !ok.s.bigBlobs && !ok.s.downloads, JSON.stringify(ok.s));
  const stopped = await run("slow", { stopAfter: 3 });
  check("D stop: 停止备份 ends it: '已停止' step, the app told to cancel, no finish", stopped.steps.includes("stopped") && stopped.s.msgs.includes("cancel") && !stopped.s.msgs.includes("finish"), JSON.stringify({ steps: stopped.steps, msgs: stopped.s.msgs.slice(-3) }));
  check("D stop: it says the half-written file was deleted, not counted as a backup", /删掉|没有当成备份/.test(stopped.text), stopped.text);
  const space = await run("space");
  check("D space: 'not enough space' is said; nothing else tried", space.steps.includes("failed") && /空间/.test(space.text) && space.s.msgs.join() === "begin" && !space.s.bigBlobs && !space.s.downloads, JSON.stringify({ t: space.text, s: space.s }));
  const verify = await run("verify");
  check("D verify: a failed check is said as such; no fallback", verify.steps.includes("failed") && /检查|校验/.test(verify.text) && !verify.s.bigBlobs && !verify.s.downloads, JSON.stringify({ t: verify.text, s: verify.s }));
  const twice = await run("slow", { doubleTap: true });
  check("D double tap: a second 备份 while one runs starts nothing (one begin)", twice.s.msgs.filter((x) => x === "begin").length === 1 && twice.steps.includes("saved"), JSON.stringify({ steps: twice.steps, begins: twice.s.msgs.filter((x) => x === "begin").length }));
  const journal = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).entries.filter((e) => String(e.id).startsWith("big-")).length);
  check("D: the journal is unchanged after all of it (4 pages with videos)", journal === 4, String(journal));
  check("D: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// ---------- E · CAP-215 / F-03 · keyboard open ----------
async function partE(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    s.entries.push({ id: "ek", date: "2026-11-11", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [{ id: "mk", time: "21:00", title: "", body: "", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", layoutEdited: true, template: "minimal", media: [],
        layers: [{ id: "tb", kind: "text", text: "今天的风很轻 Wind was soft", x: 50, y: 40, w: 80, scale: 1, rotation: 0, fontSize: 16, color: "#2F2A26", align: "left" }] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  for (const [w, h, keyboards] of [[375, 667, [260, 305]], [402, 874, [336]], [440, 956, [346]]]) {
    for (const lang of ["zh-CN", "en"]) {
      const { context, page, errors } = await boot(browser, { width: w, height: h, lang, seed });
      await fire(page, "read-edit", { date: "2026-11-11", moment: "mk" });
      await page.waitForSelector('#journal-canvas [data-inline-layer="tb"]');
      await wait(page, 800);
      const skip = page.getByText(lang === "en" ? "Skip" : "跳过", { exact: true });
      if (await skip.isVisible().catch(() => false)) await skip.click();
      const r = await page.locator('#journal-canvas [data-inline-layer="tb"]').boundingBox();
      await page.mouse.dblclick(r.x + 20, r.y + 8);
      await wait(page, 600);
      for (const kb of keyboards) {
        const top = h - kb;
        await page.evaluate((top) => window.capidayKeyboard?.(top), top);
        await wait(page, 500);
        const res = await page.evaluate((top) => {
          const bar = document.querySelector("#type-bar");
          if (!bar || !bar.getClientRects().length || bar.hidden) return { missing: true, html: document.activeElement?.className || "" };
          const br = bar.getBoundingClientRect();
          const keys = [];
          for (const el of bar.querySelectorAll("button")) {
            const q = el.getBoundingClientRect();
            if (!q.width || !q.height || el.closest("[hidden]") || getComputedStyle(el).visibility === "hidden") continue;
            const cx = q.left + q.width / 2, cy = q.top + q.height / 2;
            const hit = (x, y) => { if (x < 0 || y < 0 || x >= innerWidth || y >= top) return false; const e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e)); };
            const reach = (dx, dy) => { let k = 0; while (k < 40 && hit(cx + dx * (k + 0.25), cy + dy * (k + 0.25))) k += 0.25; return k; };
            const covered = !hit(cx, cy);
            keys.push({ text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 8), covered, w: covered ? 0 : reach(-1, 0) + reach(1, 0), h: covered ? 0 : reach(0, -1) + reach(0, 1), row: Boolean(el.closest(".type-row")), bottom: Math.round(q.bottom) });
          }
          return { barBottom: Math.round(br.bottom), keys };
        }, top);
        const tag = `${w}/${lang.slice(0, 2)}/kb${kb}`;
        if (res.missing) {
          check(`E ${tag}: the typing bar is showing`, false);
          continue;
        }
        const covered = res.keys.filter((k) => k.covered);
        const short = res.keys.filter((k) => !k.covered && k.h < 43.5);
        const narrow = res.keys.filter((k) => !k.covered && k.w < 43.5 && !(k.row && w < 440 && k.w >= 37.5));
        check(`E ${tag}: the typing bar sits above the keyboard (bar ends at ${res.barBottom}, keyboard at ${top})`, res.barBottom <= top + 1 && res.keys.length >= 6, JSON.stringify({ bar: res.barBottom, keys: res.keys.length }));
        check(`E ${tag}: no key covered`, !covered.length, JSON.stringify(covered));
        check(`E ${tag}: every key ≥ 44 tall, ≥ 44 wide (the long row ≥ 37.5 on 375 – 402)`, !short.length && !narrow.length, JSON.stringify([...short, ...narrow]));
      }
      await page.evaluate(() => window.capidayKeyboard?.(0));
      check(`E ${w}/${lang.slice(0, 2)}: no page errors`, !errors.length, errors.join(" | "));
      await context.close();
    }
  }
}

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const all = { partA, partB, partC, partD, partE };
  try {
    for (const part of process.env.V228_PARTS ? process.env.V228_PARTS.split(",").map((n) => all["part" + n]) : Object.values(all)) {
      try {
        await part(browser);
      } catch (error) {
        failures.push(`${part.name}: ${error.message.split("\n")[0]}`);
        console.log(`✗ ${part.name} stopped: ${error.message.split("\n")[0]}`);
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})();
