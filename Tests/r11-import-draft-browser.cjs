// Round 11 · QA-R10-2 (Founder 2026-12-08, docs/IMPORT_DRAFTS.md): 多日导入
// keeps an unconfirmed import as ONE draft record (IndexedDB little-days-meta
// → kv → "little-days.import-draft"), never in the journal, a backup, the
// shelf, the calendar, Home or recordedDays. Chromium, an emulated phone,
// synthetic trips (tests/memory-fixtures.py) — browser evidence, not a device.
//  N  创建新手帐: the draft only; the journal byte for byte as it was (LocalStorage
//     and IndexedDB); not on the shelf; a backup made through the app's own
//     备份 path holds none of it; closed (reload) and continued; the name
//     kept; two taps on 创建这本手帐 make one book; the draft then gone and no
//     file left over.
//  A  导入已有手帐: the same, into a journal: continued after a reload, the
//     journal's other pages untouched, the draft gone after 确认导入.
//  K  one at a time: a new import while a draft is there asks (continue /
//     discard), never replaces it; 不要了 removes it and its files.
//  Q  closed at each step: committing with nothing written → back to the
//     draft; committing with the journal written (the draft's removal cut
//     short) → finished at the next start, nothing twice; discarding → finished.
//  F  failures: the journal write refused (nothing changes, the draft stays);
//     no room for the draft (said on screen, the import's files listed for
//     clean-up, 创建 still works); 不导入了 (the files go); a file lost before
//     确认 (the pages named, left out, then confirmed); a draft that cannot
//     be read (kept, never overwritten, files kept, deletable).
//  R  restore a backup on this device: the draft kept; its journal gone → said,
//     another chosen (never put elsewhere by itself).
//  D  build 19 ($OLD_URL) and back: 20 → 19 → 20 → 19 → 20 with the journal
//     the same at every step (canonical JSON), the draft back in 20.
const { chromium } = require("playwright");
const fs = require("node:fs");
const H = require("./memory-helpers.cjs");
const SS = require("./signed-in.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const OLD = process.env.OLD_URL || "";
const ONLY = process.env.ONLY || "";
const KEY = "little-days.import-draft";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + String(detail).slice(0, 700) : ""}`);
  }
};
const wait = (page, ms = 400) => page.waitForTimeout(ms);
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
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const stable = (v) => JSON.stringify(canon(v));
const lsRaw = (page) => page.evaluate(() => localStorage.getItem("little-days.v1"));
const stored = async (page) => JSON.parse(await lsRaw(page));
const kv = (page, key) =>
  page.evaluate(
    (key) =>
      new Promise((resolve) => {
        const r = indexedDB.open("little-days-meta", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("kv");
        r.onsuccess = () => {
          const q = r.result.transaction("kv").objectStore("kv").get(key);
          q.onsuccess = () => {
            resolve(typeof q.result === "string" ? q.result : null);
            r.result.close();
          };
        };
      }),
    key,
  );
const kvPut = (page, key, value) =>
  page.evaluate(
    ([key, value]) =>
      new Promise((resolve) => {
        const r = indexedDB.open("little-days-meta", 1);
        r.onsuccess = () => {
          const tx = r.result.transaction("kv", "readwrite");
          tx.objectStore("kv").put(value, key);
          tx.oncomplete = () => {
            r.result.close();
            resolve(true);
          };
        };
      }),
    [key, value],
  );
const draftOf = async (page) => {
  const raw = await kv(page, KEY);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return { bad: raw };
  }
};
const journalIDB = (page) => kv(page, "little-days.v1");
const mediaIds = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const r = indexedDB.open("little-days-media");
        r.onsuccess = () => {
          const q = r.result.transaction("media").objectStore("media").getAllKeys();
          q.onsuccess = () => {
            resolve(q.result.map(String));
            r.result.close();
          };
        };
      }),
  );
const removeMedia = (page, id) =>
  page.evaluate(
    (id) =>
      new Promise((resolve) => {
        const r = indexedDB.open("little-days-media");
        r.onsuccess = () => {
          const tx = r.result.transaction("media", "readwrite");
          tx.objectStore("media").delete(id);
          tx.oncomplete = () => {
            r.result.close();
            resolve(true);
          };
        };
      }),
    id,
  );
const importSession = (page) => page.evaluate(() => localStorage.getItem("little-days.memory-import"));
const refsIn = (v) => [...new Set(JSON.stringify(v).match(/media:[A-Za-z0-9_-]{8,}/g) || [])].map((x) => x.slice(6));
const allIds = (s) => new Set(s.entries.flatMap((e) => (e.moments || []).map((m) => m.id)));
const toast = (page) => page.locator("#toast").innerText().catch(() => "");

const BOOKS = {
  A: { id: "d-a", title: "合成：日常手帐" },
  C: { id: "d-c", title: "合成：恢复后不在的手帐" },
};
// A journal with two pages of its own (synthetic words), in zh or en.
async function open(browser, { lang = "zh-CN", url = base, init = null } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: lang, acceptDownloads: true });
  await context.addInitScript((lang) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    if (localStorage.getItem("r11d.boot")) return;
    localStorage.setItem("r11d.boot", "1");
    localStorage.setItem("little-days.language", lang);
    localStorage.setItem("little-days.with-samples", "0");
    localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
    localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
    localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
  }, lang);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(url + "/");
  await page.waitForSelector(".hero");
  await SS.touchStore(page);
  await page.evaluate((BOOKS) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = "2026-12-01T09:00:00.000Z";
    const tpl = s.books[0];
    s.books.push({ ...structuredClone(tpl), id: BOOKS.A.id, title: BOOKS.A.title, description: "", coverImage: "", memory: undefined, pageOrder: "date" });
    const pg = (id, book, title) => ({ id, title, body: "", time: "10:00", mood: "", tags: [], media: [], collapsed: false, template: "minimal", font: "serif", bookId: book, visibility: "private", updatedAt: now, layers: [{ id: id + "-t", kind: "text", bind: "title", text: "", x: 50, y: 40, w: 80, fontSize: 20, align: "center", scale: 1, rotation: 0 }] });
    s.entries.push({ id: "e-2026-11-21", date: "2026-11-21", title: "", body: "", mood: "", bookId: BOOKS.A.id, photo: "", template: "minimal", font: "serif", layers: [], media: [], fieldValues: {}, isDemo: false, visibility: "private", status: "completed", updatedAt: now, moments: [pg("a1", BOOKS.A.id, "合成：A 的第一页"), pg("a2", BOOKS.A.id, "合成：A 的第二页")] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, BOOKS);
  await page.reload();
  await page.waitForSelector(".hero");
  await wait(page, 600);
  return { context, page, errors };
}
async function reopen(page) {
  await page.reload();
  await page.waitForSelector(".hero");
  await wait(page, 1800);
}
async function newDraft(page, trip, opts = {}) {
  await H.openStudio(page);
  await H.pickFiles(page, trip, { confirm: false, undated: "ask", ...opts });
  await page.waitForSelector(".mem-append.mem-new", { timeout: 120000 });
  await wait(page, 400);
}
async function appendDraft(page, book, files) {
  await H.openStudio(page);
  await page.locator('[data-action="memory-append-pick"]').tap();
  await page.waitForSelector(`#choose-dialog[open] .bp-book[data-book="${book.id}"]`);
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator(`#choose-dialog[open] .bp-book[data-book="${book.id}"]`).tap()]);
  await chooser.setFiles(files);
  await page.waitForSelector(".mem-append", { timeout: 120000 });
  await wait(page, 500);
}
async function resume(page) {
  await H.openStudio(page);
  await page.waitForSelector('.mem-draft-resume [data-action="memory-draft-open"]');
  await page.locator('.mem-draft-resume [data-action="memory-draft-open"]').tap();
  await page.waitForSelector(".mem-append", { timeout: 30000 });
  await wait(page, 500);
}
// The app's own 备份 (settings → 备份 → 下载备份文件): the file it makes.
async function realBackup(page) {
  await fire(page, "nav", { page: "home" });
  await page.waitForSelector(".hero");
  await page.locator(".settings-gear").first().click();
  await page.waitForSelector('[data-action="backup"]');
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), SS.backupGo(page)]);
  const file = fs.readFileSync(await download.path());
  if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
  return { name: download.suggestedFilename(), file };
}
const run = async (k, f) => {
  if (ONLY && !ONLY.split(",").includes(k)) return;
  try {
    await f();
  } catch (e) {
    check(`${k} stopped: ` + e.message.split("\n")[0], false);
  }
};

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const trip = H.makeTrip("r11-draft", { days: [["2026-11-22", 3], ["2026-11-24", 2]], undated: 1 });
  const small = H.makeTrip("r11-draft-s", { days: [["2026-11-25", 2]] });
  const oldTrip = H.makeTrip("r11-draft-old", { days: [["2026-11-27", 2]] });

  // ---- N · 创建新手帐 ----
  await run("N", async () => {
    const { context, page, errors } = await open(browser);
    const ls0 = await lsRaw(page);
    const idb0 = await journalIDB(page);
    const s0 = JSON.parse(ls0);
    const media0 = await mediaIds(page);
    await newDraft(page, trip);
    const d1 = await draftOf(page);
    check("N the import ends in the draft (the new journal's preview), not in a book", (await page.locator(".mem-new").count()) === 1 && d1?.format === 1 && d1.status === "editing" && d1.mode === "new", JSON.stringify(d1 && { status: d1.status, mode: d1.mode }));
    check("N the undated photo is asked about first; 创建 waits for it", (await page.locator(".mem-new .mem-append-undated:not(.is-set)").count()) === 1 && (await page.locator('.mem-new [data-action="memory-append-confirm"]').isDisabled()));
    check("N the page says the draft stays on this device and is not in a backup", /不会进备份/.test(await page.locator(".mem-new").innerText()));
    const ls1 = await lsRaw(page);
    const idb1 = await journalIDB(page);
    check("N before 创建: the journal byte for byte as it was (LocalStorage and IndexedDB): no book, page, day or recordedDays", ls1 === ls0 && idb1 === idb0, `${ls0?.length} → ${ls1?.length}`);
    check("N the import session's file list is cleared once the draft is stored (the draft keeps the files)", !(await importSession(page)));
    const draftFiles = refsIn(d1.preview.pages);
    const media1 = await mediaIds(page);
    check(`N the draft's ${draftFiles.length} files are in the media store`, draftFiles.length > 0 && draftFiles.every((x) => media1.includes(x)));
    // Left: the draft is kept; the shelf has no new book.
    await page.locator('.mem-bar [data-action="memory-close"]').tap();
    await wait(page, 500);
    check("N ‹ keeps the draft and says where it is", /接着整理/.test(await toast(page)) && (await draftOf(page))?.status === "editing");
    await fire(page, "nav", { page: "books" });
    await wait(page, 500);
    const shelf = await page.locator("#app-scroll").innerText();
    check("N not on the shelf (no draft book, no 「还没做完」)", !shelf.includes(d1.preview.book.title) && !/还没做完/.test(shelf));
    // The app's own backup.
    const b = await realBackup(page);
    const text = /\.json$/.test(b.name) ? b.file.toString("utf8") : b.file.toString("latin1");
    const leaked = [d1.preview.book.id, ...d1.preview.pages.map((p) => p.moment.id), ...draftFiles].filter((x) => text.includes(x));
    check(`N a backup made through 备份 (${b.name}) holds none of the draft: no book, page or file, no draft key`, !leaked.length && !text.includes(KEY), leaked.slice(0, 4).join(","));
    // Closed (the app quit) and continued.
    await reopen(page);
    check("N after a reload: the journal as it was, the draft's files still there", (await lsRaw(page)) === ls0 && draftFiles.every((x) => media1.includes(x)) && draftFiles.every(async () => true));
    const mediaR = await mediaIds(page);
    check("N after a reload: no file of the draft was tidied away", draftFiles.every((x) => mediaR.includes(x)), `${draftFiles.filter((x) => !mediaR.includes(x)).length} missing`);
    await resume(page);
    check("N 继续整理 opens the same draft (same pages)", (await page.locator(".mem-new .mem-page-preview").count()) === d1.preview.pages.length);
    await H.answerUndated(page, { undated: "near" });
    await page.locator(".mem-new [data-draft-title]").fill("合成：十一月的河边");
    await page.locator(".mem-new [data-draft-title]").press("Enter");
    await page.locator(".mem-new [data-draft-title]").evaluate((el) => el.blur());
    await wait(page, 600);
    await reopen(page);
    const d2 = await draftOf(page);
    check("N the name and the undated choice are kept in the draft (after a reload)", d2?.preview.book.title === "合成：十一月的河边" && d2.preview.choices.undated && d2.preview.ready === true, JSON.stringify(d2?.preview.choices.undated));
    check("N …still not in the journal", (await lsRaw(page)) === ls0);
    await resume(page);
    // Two taps at once on 创建这本手帐.
    const pagesN = d2.preview.pages.length;
    await page.evaluate(() => {
      const b = document.querySelector('.mem-new [data-action="memory-append-confirm"]');
      b.click();
      b.click();
    });
    await page.waitForSelector(".mem-review:not(.mem-append)", { timeout: 30000 });
    await wait(page, 1200);
    const s2 = await stored(page);
    const made = s2.books.filter((x) => x.memory && !s0.books.some((y) => y.id === x.id));
    const fresh = s2.entries.flatMap((e) => (e.moments || []).filter((m) => !allIds(s0).has(m.id)));
    check(`N two taps on 创建这本手帐: one book, its ${pagesN} pages once`, made.length === 1 && fresh.length === pagesN && new Set(fresh.map((m) => m.id)).size === pagesN, `${made.length} books · ${fresh.length} pages`);
    check("N the book: the chosen name, saved (not a draft book), no draft field in the journal", made[0]?.title === "合成：十一月的河边" && made[0].memory.state === "saved" && !("titleSet" in made[0]) && !JSON.stringify(s2).includes(KEY));
    check("N the draft is gone after the journal is stored", !(await draftOf(page)) && !(await importSession(page)));
    const media2 = await mediaIds(page);
    const used = refsIn(s2);
    const newFiles = media2.filter((x) => !media0.includes(x));
    check("N every file a page uses is there; none left over", used.every((x) => media2.includes(x)) && newFiles.every((x) => used.includes(x)), `${newFiles.filter((x) => !used.includes(x)).length} unused`);
    check("N the old pages untouched", stable(s0.entries.flatMap((e) => e.moments || [])) === stable(s2.entries.flatMap((e) => (e.moments || []).filter((m) => allIds(s0).has(m.id)))));
    check("N no page errors or system dialogs", !errors.length, errors.join(" | "));
    await context.close();
  });

  // ---- A · 导入已有手帐 (English) ----
  await run("A", async () => {
    const { context, page, errors } = await open(browser, { lang: "en" });
    const s0 = await stored(page);
    await appendDraft(page, BOOKS.A, small);
    const d = await draftOf(page);
    check("A the preview for a journal is kept as the draft (mode append)", d?.mode === "append" && d.preview.targetId === BOOKS.A.id && d.status === "editing");
    check("A it says it stays on this device, not in a backup", /isn't part of any backup/.test(await page.locator(".mem-append").innerText()));
    await reopen(page);
    check("A after a reload: the journal as it was", stable(await stored(page)) === stable(s0));
    await H.openStudio(page);
    const card = await page.locator(".mem-draft-resume").innerText();
    check("A Multi-day Import shows the unfinished import (where, how many pages)", card.includes(BOOKS.A.title) && /not imported yet/.test(card), card.slice(0, 120));
    await page.locator('.mem-draft-resume [data-action="memory-draft-open"]').tap();
    await page.waitForSelector(".mem-append");
    await page.locator('[data-action="memory-append-confirm"]').tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 20000 });
    await wait(page, 800);
    const s1 = await stored(page);
    const fresh = s1.entries.flatMap((e) => (e.moments || []).filter((m) => !allIds(s0).has(m.id)));
    check(`A Confirm Import: ${d.preview.pages.length} pages into the journal, the draft gone`, fresh.length === d.preview.pages.length && fresh.every((m) => m.bookId === BOOKS.A.id) && !(await draftOf(page)));
    check("A the journal's own pages and settings untouched", stable(s0.books) === stable(s1.books) && stable(s0.entries.flatMap((e) => e.moments || [])) === stable(s1.entries.flatMap((e) => (e.moments || []).filter((m) => allIds(s0).has(m.id)))));
    check("A no page errors", !errors.length, errors.join(" | "));
    await context.close();
  });

  // ---- K · one at a time ----
  await run("K", async () => {
    const { context, page, errors } = await open(browser);
    const media0 = await mediaIds(page);
    const ls0 = await lsRaw(page);
    await newDraft(page, small);
    const d = await draftOf(page);
    await page.locator('.mem-bar [data-action="memory-close"]').tap();
    await wait(page, 400);
    await H.openStudio(page);
    await page.locator('.mem-start [data-action="memory-pick"]').tap();
    await page.waitForSelector("#choose-dialog[open] .mem-draft-sheet");
    const ask = await page.locator("#choose-dialog .mem-draft-sheet").innerText();
    check("K a new import while one is unfinished: asked (continue / discard), no file picker", /一次只整理一份/.test(ask) && (await page.locator('#choose-dialog [data-action="memory-draft-open"]').count()) === 1 && (await page.locator('#choose-dialog [data-action="memory-draft-delete"]').count()) === 1);
    await page.locator('#choose-dialog [data-action="choose-close"]').tap();
    check("K …and the draft is the same (never replaced)", (await draftOf(page))?.updatedAt === d.updatedAt);
    await page.locator('.mem-draft-resume [data-action="memory-draft-delete"]').tap();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").tap();
    await wait(page, 1000);
    check("K 不要了: the draft and its files gone; the journal as it was", !(await draftOf(page)) && (await mediaIds(page)).length === media0.length && (await lsRaw(page)) === ls0, `${media0.length} → ${(await mediaIds(page)).length}`);
    check("K no page errors", !errors.length, errors.join(" | "));
    await context.close();
  });

  // ---- Q · closed at each step ----
  await run("Q", async () => {
    const { context, page, errors } = await open(browser);
    const ls0 = await lsRaw(page);
    const s0 = JSON.parse(ls0);
    const media0 = await mediaIds(page);
    await newDraft(page, small);
    const d = await draftOf(page);
    // Q1: committing, nothing written (closed between the mark and the write).
    await kvPut(page, KEY, JSON.stringify({ ...d, status: "committing" }));
    await reopen(page);
    check("Q1 closed after the mark, before the write: back to the draft, the journal as it was", (await draftOf(page))?.status === "editing" && (await lsRaw(page)) === ls0);
    // Q2: the journal written, the draft's removal cut short.
    await resume(page);
    await page.evaluate((KEY) => {
      const del = IDBObjectStore.prototype.delete;
      IDBObjectStore.prototype.delete = function (key) {
        if (key === KEY) throw new DOMException("test: closed", "AbortError");
        return del.call(this, key);
      };
    }, KEY);
    await page.locator('.mem-new [data-action="memory-append-confirm"]').tap();
    await page.waitForSelector(".mem-review:not(.mem-append)", { timeout: 30000 });
    await wait(page, 800);
    check("Q2 (set-up) the journal is written and the draft still says committing", (await draftOf(page))?.status === "committing");
    await reopen(page);
    const s2 = await stored(page);
    const fresh = s2.entries.flatMap((e) => (e.moments || []).filter((m) => !allIds(s0).has(m.id)));
    const books = s2.books.filter((b) => b.memory && !s0.books.some((y) => y.id === b.id));
    check(`Q2 next start: finished — the draft removed, the book once, its ${d.preview.pages.length} pages once`, !(await draftOf(page)) && books.length === 1 && fresh.length === d.preview.pages.length);
    const media2 = await mediaIds(page);
    check("Q2 every file the pages use is there", refsIn(s2).every((x) => media2.includes(x)));
    // Q3: discarding, cut short.
    const ls3 = await lsRaw(page);
    const media3 = await mediaIds(page);
    await newDraft(page, small);
    const d3 = await draftOf(page);
    await kvPut(page, KEY, JSON.stringify({ ...d3, status: "discarding" }));
    await reopen(page);
    check("Q3 closed while discarding: finished at the next start (draft and its files gone, journal as it was)", !(await draftOf(page)) && (await mediaIds(page)).length === media3.length && (await lsRaw(page)) === ls3);
    void media0;
    check("Q no page errors", !errors.length, errors.join(" | "));
    await context.close();
  });

  // ---- F · failures ----
  await run("F", async () => {
    const { context, page, errors } = await open(browser);
    const ls0 = await lsRaw(page);
    const idb0 = await journalIDB(page);
    const media0 = await mediaIds(page);
    // F1: the journal write refused (another window changed it: the store
    // refuses to write over it).
    await newDraft(page, small);
    await page.evaluate(() => localStorage.setItem("little-days.v1", localStorage.getItem("little-days.v1") + " "));
    await page.locator('.mem-new [data-action="memory-append-confirm"]').tap();
    await wait(page, 1200);
    check("F1 the write refused: said; the draft stays (editing); nothing in the journal (IndexedDB as it was)", /没有导入成功/.test(await toast(page)) && (await draftOf(page))?.status === "editing" && (await journalIDB(page)) === idb0 && (await page.locator(".mem-new").count()) === 1);
    await page.evaluate((raw) => localStorage.setItem("little-days.v1", raw), ls0);
    await reopen(page);
    // F3: 不导入了
    await resume(page);
    await page.locator('.mem-new [data-action="memory-append-cancel"]').tap();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").tap();
    await wait(page, 1000);
    check("F3 不导入了: the draft and its files gone; the journal as it was", !(await draftOf(page)) && (await mediaIds(page)).length === media0.length && (await lsRaw(page)) === ls0);
    // F4: a file lost before 创建.
    await newDraft(page, trip, { undated: "skip" });
    await H.answerUndated(page, { undated: "skip" });
    const d4 = await draftOf(page);
    const victim = refsIn(d4.preview.pages[0].moment)[0];
    await removeMedia(page, victim);
    await page.locator('.mem-new [data-action="memory-append-confirm"]').tap();
    await page.waitForSelector(".mem-draft-lost", { timeout: 15000 });
    check("F4 a file gone: the pages that used it are named; 创建 waits; the journal as it was", (await page.locator('.mem-new [data-action="memory-append-confirm"]').isDisabled()) && (await lsRaw(page)) === ls0 && (await draftOf(page))?.status === "editing");
    await page.locator('[data-action="memory-append-droplost"]').tap();
    await wait(page, 600);
    await page.locator('.mem-new [data-action="memory-append-confirm"]').tap();
    await page.waitForSelector(".mem-review:not(.mem-append)", { timeout: 30000 });
    await wait(page, 800);
    const s4 = await stored(page);
    const m4 = await mediaIds(page);
    check("F4 left out, then created: no page uses the lost file; every file there", !JSON.stringify(s4).includes(victim) && refsIn(s4).every((x) => m4.includes(x)));
    // F5: a draft that cannot be read.
    const ls5 = await lsRaw(page);
    await kvPut(page, KEY, "{not json");
    await page.evaluate(() => localStorage.setItem("little-days.memory-import", JSON.stringify({ ids: ["r11-not-a-file"], at: Date.now() })));
    await reopen(page);
    check("F5 unreadable: kept (never overwritten), the import session not tidied by guess", (await kv(page, KEY)) === "{not json" && Boolean(await importSession(page)) && (await lsRaw(page)) === ls5);
    await H.openStudio(page);
    check("F5 Multi-day Import says so and offers to delete it", /读不出来/.test(await page.locator(".mem-draft-resume").innerText()));
    await page.locator('.mem-draft-resume [data-action="memory-draft-bad-delete"]').tap();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").tap();
    await wait(page, 800);
    check("F5 deleted on request", !(await kv(page, KEY)));
    check("F no page errors", !errors.length, errors.join(" | "));
    await context.close();
    // F2: no room for the draft (the draft's write fails as if the device were full).
    const init = () => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (value, key) {
        if (key === "little-days.import-draft" && localStorage.getItem("r11d.full") === "1") throw new DOMException("test: full", "QuotaExceededError");
        return put.call(this, value, key);
      };
    };
    const f2 = await open(browser, { init });
    const lsF = await lsRaw(f2.page);
    await f2.page.evaluate(() => localStorage.setItem("r11d.full", "1"));
    await newDraft(f2.page, small);
    check("F2 no room for the draft: said on the page; the import session keeps the files listed; the journal as it was", (await f2.page.locator(".mem-draft-unsaved").count()) === 1 && Boolean(await importSession(f2.page)) && !(await draftOf(f2.page)) && (await lsRaw(f2.page)) === lsF);
    await f2.page.locator('.mem-bar [data-action="memory-close"]').tap();
    await f2.page.waitForSelector("#confirm-dialog[open]");
    await f2.page.locator("#confirm-cancel").tap();
    await wait(f2.page, 400);
    check("F2 ‹ asks first (it would be lost); 继续看 stays", (await f2.page.locator(".mem-new").count()) === 1);
    await f2.page.locator('.mem-new [data-action="memory-append-confirm"]').tap();
    await f2.page.waitForSelector(".mem-review:not(.mem-append)", { timeout: 30000 });
    await wait(f2.page, 800);
    const sF = await stored(f2.page);
    check("F2 创建 still works; the import session cleared", sF.books.some((b) => b.memory?.state === "saved") && !(await importSession(f2.page)));
    check("F2 no page errors", !f2.errors.length, f2.errors.join(" | "));
    await f2.context.close();
  });

  // ---- R · restore a backup on this device ----
  await run("R", async () => {
    const { context, page, errors } = await open(browser);
    const b0 = await realBackup(page);
    await page.evaluate((C) => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      s.books.push({ ...structuredClone(s.books.find((b) => b.id === "d-a")), id: C.id, title: C.title });
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    }, BOOKS.C);
    await reopen(page);
    await appendDraft(page, BOOKS.C, small);
    const d = await draftOf(page);
    const files = refsIn(d.preview.pages);
    await page.locator('.mem-bar [data-action="memory-close"]').tap();
    await wait(page, 400);
    await fire(page, "nav", { page: "home" });
    await page.locator(".settings-gear").first().click();
    await page.waitForSelector('[data-action="backup"]');
    await page.locator("#backup-input").setInputFiles({ name: b0.name, mimeType: "application/octet-stream", buffer: b0.file });
    await SS.restoreGo(page);
    await page.waitForFunction(() => /恢复/.test(document.querySelector("#toast")?.innerText || ""), null, { timeout: 30000 });
    await wait(page, 1500);
    const s1 = await stored(page);
    const m1 = await mediaIds(page);
    check("R restored: the journal is the backup's (its journal gone); the draft and its files kept", !s1.books.some((b) => b.id === BOOKS.C.id) && (await draftOf(page))?.id === d.id && files.every((x) => m1.includes(x)));
    await resume(page);
    check("R the draft says its journal is gone; nothing is put elsewhere by itself", (await page.locator(".mem-append-gone").count()) === 1 && (await page.locator('[data-action="memory-append-confirm"]').isDisabled()));
    await page.locator('.mem-append-gone [data-action="memory-append-other"]').tap();
    await page.waitForSelector(`#choose-dialog[open] .bp-book[data-book="${BOOKS.A.id}"]`);
    await page.locator(`#choose-dialog[open] .bp-book[data-book="${BOOKS.A.id}"]`).tap();
    await wait(page, 600);
    check("R another journal chosen: kept in the draft", (await draftOf(page))?.preview.targetId === BOOKS.A.id);
    await page.locator('[data-action="memory-append-confirm"]').tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 20000 });
    const s2 = await stored(page);
    check("R confirmed into it: the pages in that journal, the draft gone", s2.entries.some((e) => (e.moments || []).some((m) => m.bookId === BOOKS.A.id && d.preview.pages.length && refsIn(m).some((x) => files.includes(x)))) && !(await draftOf(page)));
    check("R no page errors", !errors.length, errors.join(" | "));
    await context.close();
  });

  // ---- D · build 19 and back ----
  await run("D", async () => {
    if (!OLD) return console.log("  (D skipped: OLD_URL not set)");
    // Everything an origin keeps (LocalStorage, the kv table, every media
    // record): carried between the two builds' origins as a device would.
    const dump = (page) =>
      page.evaluate(async () => {
        const all = (db, store) =>
          new Promise((resolve) => {
            const r = indexedDB.open(db);
            r.onsuccess = () => {
              const tx = r.result.transaction(store);
              const out = [];
              const c = tx.objectStore(store).openCursor();
              c.onsuccess = () => {
                const cur = c.result;
                if (!cur) {
                  r.result.close();
                  return resolve(out);
                }
                out.push([cur.key, cur.value]);
                cur.continue();
              };
            };
          });
        const enc = async (v) => {
          if (v instanceof Blob) return { __blob: [...new Uint8Array(await v.arrayBuffer())], type: v.type };
          if (v instanceof ArrayBuffer) return { __ab: [...new Uint8Array(v)] };
          if (v && typeof v === "object" && !Array.isArray(v)) {
            const o = {};
            for (const [k, x] of Object.entries(v)) o[k] = await enc(x);
            return o;
          }
          return v;
        };
        const media = [];
        for (const [k, v] of await all("little-days-media", "media")) media.push([k, await enc(v)]);
        return { ls: { ...localStorage }, kv: await all("little-days-meta", "kv"), media };
      });
    const load = (page, d) =>
      page.evaluate(async (d) => {
        const dec = (v) => {
          if (v && v.__blob) return new Blob([new Uint8Array(v.__blob)], { type: v.type });
          if (v && v.__ab) return new Uint8Array(v.__ab).buffer;
          if (v && typeof v === "object" && !Array.isArray(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)]));
          return v;
        };
        const put = (db, store, rows, keyed) =>
          new Promise((resolve) => {
            const r = indexedDB.open(db, 1);
            r.onupgradeneeded = () => (keyed ? r.result.createObjectStore(store, { keyPath: "id" }) : r.result.createObjectStore(store));
            r.onsuccess = () => {
              const tx = r.result.transaction(store, "readwrite");
              const os = tx.objectStore(store);
              os.clear();
              for (const [k, v] of rows) keyed ? os.put(dec(v)) : os.put(v, k);
              tx.oncomplete = () => {
                r.result.close();
                resolve();
              };
            };
          });
        localStorage.clear();
        for (const [k, v] of Object.entries(d.ls)) localStorage.setItem(k, v);
        await put("little-days-meta", "kv", d.kv, false);
        await put("little-days-media", "media", d.media, true);
      }, d);
    const journalOf = (d) => stable(JSON.parse(d.ls["little-days.v1"]));
    const { context, page, errors } = await open(browser);
    await newDraft(page, small);
    await page.locator('.mem-bar [data-action="memory-close"]').tap();
    await wait(page, 400);
    const d20 = await dump(page);
    const draft20 = d20.kv.find(([k]) => k === KEY)?.[1];
    const go = async (url, d) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "zh-CN" });
      const pg = await ctx.newPage();
      const errs = [];
      pg.on("pageerror", (e) => errs.push(e.message));
      await pg.goto(url + "/?blank=1");
      await pg.waitForLoadState("domcontentloaded");
      await load(pg, d);
      await pg.goto(url + "/");
      await pg.waitForSelector(".hero", { timeout: 30000 });
      await wait(pg, 2500);
      return { ctx, pg, errs };
    };
    const o1 = await go(OLD, d20);
    const d19 = await dump(o1.pg);
    const files = refsIn(JSON.parse(draft20).preview.pages);
    check("D 20 → 19: build 19 opens the journal (the same, canonical JSON); the draft record and its files untouched", journalOf(d19) === journalOf(d20) && d19.kv.find(([k]) => k === KEY)?.[1] === draft20 && files.every((x) => d19.media.some(([k]) => k === x)) && !o1.errs.length, o1.errs.join(" | "));
    const shelf19 = await o1.pg.locator("#app-scroll").innerText();
    check("D in build 19 the draft is not seen (accepted by the Founder) and no draft book appears", !shelf19.includes(JSON.parse(draft20).preview.book.title));
    await o1.ctx.close();
    const n1 = await go(base, d19);
    const d20b = await dump(n1.pg);
    check("D 19 → 20: the journal the same; the draft back", journalOf(d20b) === journalOf(d20) && (await draftOf(n1.pg))?.status === "editing");
    await resume(n1.pg);
    await n1.pg.locator('.mem-new [data-action="memory-append-confirm"]').tap();
    await n1.pg.waitForSelector(".mem-review:not(.mem-append)", { timeout: 30000 });
    await wait(n1.pg, 1000);
    const d20c = await dump(n1.pg);
    await n1.ctx.close();
    const o2 = await go(OLD, d20c);
    const d19b = await dump(o2.pg);
    const s19 = JSON.parse(d19b.ls["little-days.v1"]);
    const made = s19.books.find((b) => b.id === JSON.parse(draft20).preview.book.id);
    check("D the confirmed book opens in build 19 (same journal; the book saved, its pages there)", journalOf(d19b) === journalOf(d20c) && made?.memory?.state === "saved" && (await o2.pg.locator("#app-scroll").innerText()).length > 0 && !o2.errs.length, o2.errs.join(" | "));
    await o2.ctx.close();
    const n2 = await go(base, d19b);
    const d20d = await dump(n2.pg);
    check("D 19 → 20 again: the journal the same", journalOf(d20d) === journalOf(d20c) && !n2.errs.length, n2.errs.join(" | "));
    await n2.ctx.close();
    // A draft book left by build 19 (its own 创建新手帐 made the book first and
    // kept it as a draft): build 20 does not move it into the import draft; it
    // stays on the shelf and in 多日导入 (继续整理), and 不要这本 still removes
    // it, its pages and its files (Founder decision 1: not migrated, reachable).
    const o3 = await go(OLD, d20d);
    await H.openStudio(o3.pg);
    const [ch] = await Promise.all([o3.pg.waitForEvent("filechooser"), o3.pg.locator('[data-action="memory-pick"]').tap()]);
    await ch.setFiles(oldTrip);
    await o3.pg.waitForSelector(".mem-review", { timeout: 120000 });
    await H.dismissStoryInvite(o3.pg);
    await o3.pg.locator('.mem-review [data-action="memory-close"]').tap();
    await wait(o3.pg, 800);
    const d19c = await dump(o3.pg);
    const s19c = JSON.parse(d19c.ls["little-days.v1"]);
    const oldBook = s19c.books.find((b) => b.memory?.state === "draft");
    const oldFiles = refsIn(s19c.entries.flatMap((e) => (e.moments || []).filter((m) => m.bookId === oldBook?.id)));
    check("D-old build 19 leaves a draft book with its files", !!oldBook && oldFiles.length > 0 && oldFiles.every((x) => d19c.media.some(([k]) => k === x)), `${oldBook?.id} · ${oldFiles.length}`);
    await o3.ctx.close();
    const n3 = await go(base, d19c);
    const d20e = await dump(n3.pg);
    check("D-old 19 → 20: the journal the same, the draft book kept as it is (not turned into an import draft)", journalOf(d20e) === journalOf(d19c) && !(await draftOf(n3.pg)) && JSON.parse(d20e.ls["little-days.v1"]).books.find((b) => b.id === oldBook?.id)?.memory?.state === "draft");
    await H.openStudio(n3.pg);
    const res = n3.pg.locator(`.mem-resume [data-book="${oldBook?.id}"]`);
    check("D-old 多日导入 still offers 继续整理 for it", (await res.count()) === 1);
    await res.tap();
    await n3.pg.waitForSelector('.mem-review [data-action="memory-discard"]', { timeout: 30000 });
    await n3.pg.locator('[data-action="memory-discard"]').tap();
    await n3.pg.waitForSelector("#confirm-dialog[open]");
    await n3.pg.locator("#confirm-ok").tap();
    await n3.pg.waitForSelector(".mem-start", { timeout: 30000 });
    await wait(n3.pg, 800);
    const d20f = await dump(n3.pg);
    const s20f = JSON.parse(d20f.ls["little-days.v1"]);
    const others = (s) => stable({ ...s, books: s.books.filter((b) => b.id !== oldBook?.id), entries: s.entries.map((e) => ({ ...e, moments: (e.moments || []).filter((m) => m.bookId !== oldBook?.id) })).filter((e) => !(oldBook?.memory?.newDays || []).includes(e.date)), drafts: undefined, updatedAt: undefined });
    check("D-old 不要这本: the old draft book, its pages and its files are gone", !s20f.books.some((b) => b.id === oldBook?.id) && !s20f.entries.some((e) => (e.moments || []).some((m) => m.bookId === oldBook?.id)) && oldFiles.every((x) => !d20f.media.some(([k]) => k === x)));
    check("D-old …everything else as it was (the confirmed book, its files)", others(s20f) === others(JSON.parse(d20e.ls["little-days.v1"])) && refsIn(s20f.books).concat(refsIn(s20f.entries)).every((x) => d20f.media.some(([k]) => k === x)) && !n3.errs.length, n3.errs.join(" | "));
    await n3.ctx.close();
    check("D no page errors", !errors.length, errors.join(" | "));
    await context.close();
  });

  await browser.close();
  console.log(`\n${passed} passed, ${failures.length} failed`);
  for (const f of failures) console.log(" - " + f);
  process.exit(failures.length ? 1 : 0);
})();
