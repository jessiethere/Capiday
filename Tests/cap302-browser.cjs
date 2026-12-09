// CAP-302 · Round 11 (2026-12-08, Founder: P0, Build 20 Release Blocker).
// Whatever the app accepts can be backed up and restored. Multi-day Import
// keeps videos up to 200 MiB; a backup holding one over 50 MiB could be made
// but never restored (restore-safety refused the whole file). Now:
//   import (the app's own Multi-day Import) → the journal → the app's own
//   备份 → a new, empty phone (a fresh browser profile) → the app's own 恢复
//   → every video byte for byte (SHA-256 against the source file), the pages
//   and their order the same, the video plays.
// Synthetic, playable H.264 MP4s of noise, made at test time on macOS by
// tools/mac/make-synthetic-video.swift into $CAP302_DIR (default: the system
// temp folder); exact sizes in MiB (1 MiB = 1,048,576 bytes; docs/MEDIA_LIMITS.md).
//   N   49 + 50 MiB (exact) in a new journal: the JSON backup (≤ 100 MiB)
//   N51 51 MiB (refused by Build 19's restore): the JSON backup
//   A80 80 MiB added to a journal that already has pages
//   N199 / N200 199 MiB and exactly 200 MiB: the .capiday backup
//   OVER 200 MiB + 1 byte: not imported (and nothing kept)
//   MULTI 80 + 199 + 200 MiB in one backup
//   OLD  a backup made by Build 19 ($OLD_URL) through its own Multi-day Import
//        with an 80 MiB video: Build 19 itself refuses it (CAP-302 as found);
//        this build restores it
//   BAD  one byte changed in a large backup: refused, the journal unchanged
// Each step's time and the browser's peak memory (sum of its processes' RSS)
// are printed. Browser (Chromium) evidence only: not the iPhone app's
// streamed path, not a device. ONLY=N,A80,… runs some.
const { chromium } = require("playwright");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync, execSync } = require("node:child_process");
const H = require("./memory-helpers.cjs");
const SS = require("./signed-in.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const OLD = process.env.OLD_URL || "";
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const DIR = process.env.CAP302_DIR || path.join(os.tmpdir(), "capiday-cap302");
const MiB = 1024 * 1024;

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + String(detail).slice(0, 600) : ""}`);
  }
};
const note = (line) => console.log(`  · ${line}`);

// ---- synthetic videos ----
fs.mkdirSync(DIR, { recursive: true });
const tool = path.join(DIR, "make-synthetic-video");
function video(bytes) {
  const file = path.join(DIR, `synthetic-${bytes}.mp4`);
  if (fs.existsSync(file) && fs.statSync(file).size === bytes) return file;
  if (!fs.existsSync(tool)) execFileSync("swiftc", ["-O", path.join(__dirname, "../tools/mac/make-synthetic-video.swift"), "-o", tool], { stdio: "inherit" });
  execFileSync(tool, [file, String(bytes)], { stdio: "inherit" });
  return file;
}
const shaOfFile = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

// ---- the browser's memory (all its processes, RSS) ----
function treeRss(rootPid) {
  try {
    const rows = execSync("ps -A -o pid=,ppid=,rss=", { encoding: "utf8" }).trim().split("\n").map((r) => r.trim().split(/\s+/).map(Number));
    const kids = new Map();
    for (const [pid, ppid] of rows) kids.set(ppid, [...(kids.get(ppid) || []), pid]);
    const rss = new Map(rows.map(([pid, , kb]) => [pid, kb]));
    let total = 0;
    const stack = [rootPid];
    while (stack.length) {
      const p = stack.pop();
      total += rss.get(p) || 0;
      stack.push(...(kids.get(p) || []));
    }
    return total * 1024;
  } catch {
    return 0;
  }
}
// The browser this test launched: Chrome's processes under this Node process
// (Node itself, which reads the source files to hash them, is left out).
const browserRss = () => {
  try {
    const rows = execSync("ps -A -o pid=,ppid=", { encoding: "utf8" }).trim().split("\n").map((r) => r.trim().split(/\s+/).map(Number));
    return rows.filter(([, ppid]) => ppid === process.pid).reduce((n, [pid]) => n + treeRss(pid), 0);
  } catch {
    return 0;
  }
};
async function measured(browser, label, fn) {
  const pid = process.pid;
  let peak = 0;
  const timer = pid ? setInterval(() => (peak = Math.max(peak, browserRss())), 150) : null;
  const t0 = Date.now();
  try {
    return await fn();
  } finally {
    if (timer) clearInterval(timer);
    note(`${label}: ${((Date.now() - t0) / 1000).toFixed(1)} s, browser peak ${peak ? (peak / MiB).toFixed(0) + " MiB (all processes, RSS)" : "n/a"}`);
  }
}

// ---- a phone ----
// Each phone is its own browser profile on disk (a fresh folder): Playwright's
// default contexts keep storage in memory with a small quota, where saving a
// 199 MiB video to IndexedDB fails with UnknownError (Build 19 the same) — not
// what a phone does. Init scripts as tests/signed-in.cjs adds them.
let phones = 0;
async function phone(browser, url = base) {
  const dir = path.join(DIR, `profile-${process.pid}-${++phones}`);
  fs.rmSync(dir, { recursive: true, force: true });
  const context = await chromium.launchPersistentContext(dir, { executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--autoplay-policy=no-user-gesture-required"], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, acceptDownloads: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148" });
  for (const f of [SS.seed, SS.acceptGroups, SS.acceptBookPick, SS.acceptJot]) if (f) await context.addInitScript(f);
  await context.addInitScript(() => {
    if (localStorage.getItem("cap302.boot")) return;
    localStorage.setItem("cap302.boot", "1");
    localStorage.setItem("little-days.language", "zh");
    localStorage.setItem("little-days.with-samples", "0");
    localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
    localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
    localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
  });
  const page = context.pages()[0] || (await context.newPage());
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(url + "/");
  await page.waitForSelector(".hero");
  await SS.touchStore(page).catch(() => {});
  const close = context.close.bind(context);
  context.close = async () => {
    await close();
    fs.rmSync(dir, { recursive: true, force: true });
  };
  return { context, page, errors };
}
const journal = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
const toastText = (page) => page.locator("#toast").innerText().catch(() => "");
// The video files a journal uses, with their stored bytes' SHA-256 (in the page).
const storedVideos = (page) =>
  page.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const refs = [];
    for (const e of s.entries || []) for (const m of [e, ...(e.moments || [])]) for (const c of m.media || []) if (c.kind === "video" && /^media:/.test(c.source || "")) refs.push(c.source.slice(6));
    const db = await new Promise((r) => {
      const q = indexedDB.open("little-days-media");
      q.onsuccess = () => r(q.result);
    });
    const out = [];
    for (const id of refs) {
      const rec = await new Promise((r) => {
        const q = db.transaction("media").objectStore("media").get(id);
        q.onsuccess = () => r(q.result);
        q.onerror = () => r(null);
      });
      const bytes = rec?.bytes || (rec?.blob ? await rec.blob.arrayBuffer() : null);
      const sha = bytes ? [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("") : "";
      out.push({ id, size: bytes?.byteLength || 0, sha, mime: rec?.mime || "" });
    }
    db.close();
    return out;
  });
// Plays the stored file (its own bytes, its own type) for a moment.
const plays = (page, id) =>
  page.evaluate(async (id) => {
    const db = await new Promise((r) => {
      const q = indexedDB.open("little-days-media");
      q.onsuccess = () => r(q.result);
    });
    const rec = await new Promise((r) => {
      const q = db.transaction("media").objectStore("media").get(id);
      q.onsuccess = () => r(q.result);
    });
    db.close();
    const url = URL.createObjectURL(new Blob([rec.bytes || rec.blob], { type: rec.mime || "video/mp4" }));
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.src = url;
    document.body.append(v);
    try {
      await v.play();
      await new Promise((r, j) => {
        const t = setTimeout(() => j(new Error("no progress")), 8000);
        v.ontimeupdate = () => v.currentTime > 0.4 && (clearTimeout(t), r());
      });
      return { ok: true, duration: v.duration, w: v.videoWidth, h: v.videoHeight };
    } catch (e) {
      return { ok: false, err: String(e?.message || e), code: v.error?.code };
    } finally {
      v.remove();
      URL.revokeObjectURL(url);
    }
  }, id);
// Pages as a list (book, date, page ids in order, titles): the same before and after.
const shape = (s) => JSON.stringify((s.entries || []).filter((e) => !e.isDemo).map((e) => [e.bookId, e.date, (e.moments || []).map((m) => [m.id, m.title || "", (m.media || []).length, (m.layers || []).length])]).sort());

async function backup(page) {
  await page.evaluate(() => document.querySelector('[data-action="nav"][data-page="home"], #navigation [data-page="home"]')?.click());
  await page.waitForSelector(".hero");
  await page.locator(".settings-gear").first().click();
  await page.waitForSelector('[data-action="backup"]');
  // The file, or the App's own sheet when it does not make one (said in the failure).
  const failed = page.waitForSelector("#choose-dialog[open] .save-help, #choose-dialog[open] h2", { timeout: 600000 }).then(async () => {
    for (let i = 0; i < 1200; i++) {
      const text = await page.locator("#choose-dialog[open]").innerText().catch(() => "");
      if (/没有完成|失败|不能|太大|空间|failed|couldn/i.test(text)) return text;
      await page.waitForTimeout(500);
    }
    return null;
  });
  const [download] = await Promise.all([
    Promise.race([
      page.waitForEvent("download", { timeout: 600000 }),
      failed.then(async (text) => {
        if (!text) return new Promise(() => {});
        const events = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.events") || "[]").slice(-5)).catch(() => []);
        throw new Error("backup not made: " + text.replace(/\s+/g, " ").slice(0, 300) + " · " + JSON.stringify(events).slice(0, 600));
      }),
    ]),
    SS.backupGo(page),
  ]);
  const file = path.join(DIR, `backup-${Date.now()}-${download.suggestedFilename()}`);
  await download.saveAs(file);
  if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
  return { name: download.suggestedFilename(), file };
}
async function restore(page, file, { expectOk = true } = {}) {
  await page.evaluate(() => document.querySelector('#navigation [data-page="home"]')?.click());
  await page.waitForSelector(".hero");
  await page.locator(".settings-gear").first().click();
  await page.waitForSelector('[data-action="backup"]');
  await page.locator("#backup-input").setInputFiles(file);
  if (!expectOk) {
    await page.waitForSelector("#choose-dialog[open] [data-restore-problem]", { timeout: 300000 });
    return page.locator("#choose-dialog[open] [data-restore-problem]").getAttribute("data-restore-problem");
  }
  // restoreGo waits for the App's own 「恢复完成」 sheet (data-restore-done) and
  // closes it: that is the restore finished. (A 「恢复」 toast waited for after
  // it was a race: on a slow restore the toast had already gone — Round 11.)
  await SS.restoreGo(page, { timeout: 600000 });
  await page.waitForTimeout(1200);
  return "";
}
async function importVideos(page, files) {
  await H.openStudio(page);
  await H.pickFiles(page, files, { timeout: 600000, undated: "2026-11-03" });
}

// The whole chain for some videos: import → backup → a new phone → restore → check.
async function chain(browser, label, sizes, { into = false } = {}) {
  const files = sizes.map((b) => video(b));
  const want = files.map(shaOfFile);
  const a = await phone(browser);
  if (into) {
    // a journal with pages already (a small first import), then the videos
    // added to it through 加进已有手帐 (the preview, then 加进)
    await importVideos(a.page, [video(2 * MiB)]);
    const book = (await journal(a.page)).books.find((b) => b.memory);
    await measured(browser, `${label} import (into 《${book?.title}》)`, async () => {
      await H.openStudio(a.page);
      await a.page.locator('[data-action="memory-append-pick"]').tap();
      await a.page.waitForSelector(`#choose-dialog[open] .bp-book[data-book="${book.id}"]`);
      const [chooser] = await Promise.all([a.page.waitForEvent("filechooser"), a.page.locator(`#choose-dialog[open] .bp-book[data-book="${book.id}"]`).tap()]);
      await chooser.setFiles(files);
      await a.page.waitForSelector(".mem-append", { timeout: 600000 });
      if (await a.page.locator(".mem-append-undated:not(.is-set)").count()) {
        await a.page.locator("[data-append-undated-date]").fill("2026-11-04");
        await a.page.waitForSelector(".mem-append-undated.is-set", { timeout: 60000 });
      }
      await a.page.locator('[data-action="memory-append-confirm"]').tap();
      await a.page.waitForSelector("#phone.in-reader", { timeout: 600000 });
    });
    const s = await journal(a.page);
    check(`${label} the videos went into the journal that already had pages`, s.entries.some((e) => (e.moments || []).some((m) => m.bookId === book.id && (m.media || []).some((c) => c.kind === "video"))));
  } else await measured(browser, `${label} import`, () => importVideos(a.page, files));
  const before = await journal(a.page);
  const kept = await storedVideos(a.page);
  check(`${label} imported: every video kept byte for byte (${sizes.map((b) => (b / MiB).toFixed(b % MiB ? 6 : 0)).join(" + ")} MiB)`, want.every((s) => kept.some((k) => k.sha === s)), JSON.stringify(kept.map((k) => [k.size, k.sha.slice(0, 8)])));
  const made = await measured(browser, `${label} backup`, () => backup(a.page));
  note(`${label} backup file: ${made.name}, ${(fs.statSync(made.file).size / MiB).toFixed(1)} MiB`);
  check(`${label} the app's own backup is made (no failure sheet)`, fs.statSync(made.file).size > sizes.reduce((n, b) => n + b, 0) * 0.99, made.name);
  await a.context.close();
  const b = await phone(browser);
  const problem = await measured(browser, `${label} restore`, () => restore(b.page, made.file));
  const after = await journal(b.page);
  const back = await storedVideos(b.page);
  check(`${label} restored on a new phone: the same pages in the same order`, !problem && shape(after) === shape(before), problem || "");
  check(`${label} restored: every video byte for byte (SHA-256 = the source file)`, want.every((s) => back.some((k) => k.sha === s)) && back.length >= want.length, JSON.stringify(back.map((k) => [k.size, k.sha.slice(0, 8)])));
  for (const k of back.filter((k) => want.includes(k.sha))) {
    const p = await plays(b.page, k.id);
    check(`${label} restored ${(k.size / MiB).toFixed(1)} MiB video plays`, p.ok, JSON.stringify(p));
  }
  check(`${label} no page errors`, !a.errors.length && !b.errors.length, [...a.errors, ...b.errors].join(" | "));
  await b.context.close();
  fs.rmSync(made.file, { force: true });
}

(async () => {
  const browser = null; // each phone launches its own profile (see phone())
  const run = async (name, fn) => {
    if (ONLY.length && !ONLY.includes(name)) return;
    console.log(`— ${name}`);
    try {
      await fn();
    } catch (error) {
      check(`${name} stopped`, false, error.stack || error.message);
    }
  };
  await run("N", () => chain(browser, "N 49 + 50", [49 * MiB, 50 * MiB]));
  await run("N51", () => chain(browser, "N 51", [51 * MiB]));
  await run("A80", () => chain(browser, "A 80 (into a journal)", [80 * MiB]));
  await run("N199", () => chain(browser, "N 199", [199 * MiB]));
  await run("N200", () => chain(browser, "N 200", [200 * MiB]));
  await run("MULTI", () => chain(browser, "MULTI 80 + 199 + 200", [80 * MiB + 3, 199 * MiB + 5, 200 * MiB]));
  await run("OVER", async () => {
    const a = await phone(browser);
    const file = video(200 * MiB + 1);
    await H.openStudio(a.page);
    const [chooser] = await Promise.all([a.page.waitForEvent("filechooser"), a.page.locator('[data-action="memory-pick"]').tap()]);
    await chooser.setFiles([file, video(2 * MiB)]);
    await a.page.waitForSelector(".mem-review", { timeout: 600000 });
    const kept = await a.page.evaluate(
      () =>
        new Promise((r) => {
          const q = indexedDB.open("little-days-media");
          q.onsuccess = () => {
            const all = q.result.transaction("media").objectStore("media").getAll();
            all.onsuccess = () => r(all.result.map((x) => x.size || x.bytes?.byteLength || 0));
          };
        }),
    );
    check("OVER 200 MiB + 1 byte: not kept (the 2 MiB one is)", !kept.some((n) => n > 200 * MiB) && kept.some((n) => n === 2 * MiB), JSON.stringify(kept));
    await a.context.close();
  });
  await run("OLD", async () => {
    if (!OLD) return note("(OLD skipped: OLD_URL not set)");
    const file = video(80 * MiB);
    const o = await phone(browser, OLD);
    await H.openStudio(o.page);
    await H.pickFiles(o.page, [file], { timeout: 600000, undated: "2026-11-03" });
    const before = await journal(o.page);
    const made = await backup(o.page);
    note(`Build 19 made ${made.name}, ${(fs.statSync(made.file).size / MiB).toFixed(1)} MiB`);
    const refused = await restore(o.page, made.file, { expectOk: false }).catch((e) => "error: " + e.message);
    check("OLD Build 19 refuses its own backup with an 80 MiB video (CAP-302 as found)", refused === "media-too-large", refused);
    await o.context.close();
    const n = await phone(browser);
    await measured(browser, "OLD restore on this build", () => restore(n.page, made.file));
    const back = await storedVideos(n.page);
    check("OLD this build restores Build 19's backup: the pages and the video byte for byte", shape(await journal(n.page)) === shape(before) && back.some((k) => k.sha === shaOfFile(file)), JSON.stringify(back));
    const p = await plays(n.page, back.find((k) => k.sha === shaOfFile(file))?.id);
    check("OLD the restored video plays", p.ok, JSON.stringify(p));
    await n.context.close();
    fs.rmSync(made.file, { force: true });
  });
  await run("BAD", async () => {
    const a = await phone(browser);
    await importVideos(a.page, [video(199 * MiB)]);
    const made = await backup(a.page);
    const bytes = fs.readFileSync(made.file);
    bytes[Math.floor(bytes.length / 2)] ^= 0xff; // inside the video
    const bad = path.join(DIR, "bad-" + made.name);
    fs.writeFileSync(bad, bytes);
    const b = await phone(browser);
    await importVideos(b.page, [video(2 * MiB)]);
    const mine = await journal(b.page);
    const code = await restore(b.page, bad, { expectOk: false });
    check("BAD one byte changed: refused before anything is written", code === "damaged" || code === "checksum", code);
    check("BAD the journal on this phone unchanged", shape(await journal(b.page)) === shape(mine));
    await a.context.close();
    await b.context.close();
    fs.rmSync(made.file, { force: true });
    fs.rmSync(bad, { force: true });
  });
  console.log(`\ncap302: ${passed} passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})();
