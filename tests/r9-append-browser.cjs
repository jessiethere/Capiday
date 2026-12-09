// Round 9 · phase D (CAP-E029, Founder 2026-12-07): 把回忆加进已有手帐.
// D1 (a hidden staging book) was not approved; the new pages wait in memory
// only. D2 (their bookId on confirm) and D3 (keys at the end of customOrder)
// with atomicity, double-tap protection and recovery. Chromium, an emulated
// phone, synthetic trips (tests/memory-fixtures.py) — not a real iPhone.
//  N  normal save into a journal in date order (4:5): before 加进 the journal
//     (and so any backup, which is made from it) is exactly as it was; after,
//     only new pages, all owned by it, every file stored; nothing else moved.
//  R  rapid repeat taps on 加进 into a journal in its own order (1:1): the
//     pages once, their keys once at the end of customOrder, old keys as they were.
//  C  cancel: nothing written, the imported files gone.
//  Q  closed during the preview / closed right after 加进: never half a set;
//     unused files cleaned up at the next start.
//  G  the journal deleted while the preview is open: 加进 is not offered, the
//     pages are not put in another journal; another one can be chosen.
//  O  old builds: the saved journal opens in build 17 (frozen copy, $OLD_URL)
//     with the new pages in the journal.
//  T  (round 9 QA-R9-2) a second window of the App opens while the preview is
//     open: the preview's files are not tidied away; 加进 then saves pages
//     whose every photo is there.
//  L  (QA-R9-2) the files are gone by the time of 加进 (tidied by another
//     window): nothing is added, the journal is as it was, the person is told.
const { chromium } = require("playwright");
const H = require("./memory-helpers.cjs");
const SS = require("./signed-in.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const OLD = process.env.OLD_URL || "";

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
const raw = (page) => page.evaluate(() => localStorage.getItem("little-days.v1"));
const stored = async (page) => JSON.parse(await raw(page));
const importSession = (page) => page.evaluate(() => localStorage.getItem("little-days.memory-import"));
// Round 11 (QA-R10-2, Founder 2026-12-08): the preview is kept as the import
// draft (little-days-meta → kv → little-days.import-draft) until 加进 or 不导入了.
const draftKV = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const r = indexedDB.open("little-days-meta", 1);
        r.onsuccess = () => {
          const q = r.result.transaction("kv").objectStore("kv").get("little-days.import-draft");
          q.onsuccess = () => {
            r.result.close();
            resolve(typeof q.result === "string" ? JSON.parse(q.result) : null);
          };
        };
      }),
  );
// Everything of the journal except the new pages: books and every page that
// was there (keys sorted: a save may write a page's fields in another order).
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const fingerprint = (s, skip = new Set()) =>
  stable({
    books: s.books,
    pages: s.entries
      .flatMap((e) => (e.moments || []).filter((m) => !skip.has(m.id)).map((m) => [e.date, m]))
      .sort((a, b) => (a[1].id < b[1].id ? -1 : 1)),
  });
// What differs between two fingerprints (for the failure note).
const diff = (a, b) => {
  const A = JSON.parse(a),
    B = JSON.parse(b);
  const out = [];
  A.books.forEach((x, i) => Object.keys({ ...x, ...B.books[i] }).forEach((k) => JSON.stringify(x[k]) !== JSON.stringify(B.books[i]?.[k]) && out.push(`book ${x.id}.${k}: ${JSON.stringify(x[k])?.slice(0, 80)} → ${JSON.stringify(B.books[i]?.[k])?.slice(0, 80)}`)));
  A.pages.forEach(([d, m], i) => JSON.stringify(m) !== JSON.stringify(B.pages[i]?.[1]) && out.push(`page ${m.id}: ` + Object.keys({ ...m, ...B.pages[i]?.[1] }).filter((k) => JSON.stringify(m[k]) !== JSON.stringify(B.pages[i]?.[1]?.[k])).join(",")));
  if (A.pages.length !== B.pages.length) out.push(`pages ${A.pages.length} → ${B.pages.length}`);
  return out.join(" | ");
};
function stable(v) {
  return JSON.stringify(canon(v));
}
const allIds = (s) => new Set(s.entries.flatMap((e) => (e.moments || []).map((m) => m.id)));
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

const BOOKS = {
  A: { id: "r9-a", title: "合成：日常手帐", order: "date" },
  B: { id: "r9-b", title: "合成：旅行手帐", order: "custom", ratio: "1:1" },
  C: { id: "r9-c", title: "合成：要删掉的手帐", order: "date" },
};
async function open(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "zh-CN" });
  await context.addInitScript(() => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    if (localStorage.getItem("r9a.boot")) return;
    localStorage.setItem("r9a.boot", "1");
    localStorage.setItem("little-days.language", "zh-CN");
    localStorage.setItem("little-days.with-samples", "0");
    localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
    localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
    localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await SS.touchStore(page);
  // Three journals with pages of their own (synthetic, words only; with the
  // fields every saved page has, so a later save does not add them).
  await page.evaluate((BOOKS) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = "2026-12-01T09:00:00.000Z";
    const tpl = s.books[0];
    for (const b of Object.values(BOOKS)) {
      s.books.push({ ...structuredClone(tpl), id: b.id, title: b.title, description: "", coverImage: "", memory: undefined, pageOrder: b.order, ...(b.ratio ? { pageRatio: b.ratio } : {}) });
    }
    const page = (id, book, title, extra = {}) => ({ id, title, body: "", time: "10:00", mood: "", tags: [], media: [], collapsed: false, template: "minimal", font: "serif", bookId: book, visibility: "private", updatedAt: now, layers: [{ id: id + "-t", kind: "text", bind: "title", text: "", x: 50, y: 40, w: 80, fontSize: 20, align: "center", scale: 1, rotation: 0 }], ...extra });
    const day = (date, moments) => ({ id: "e-" + date, date, title: "", body: "", mood: "", bookId: moments[0].bookId, photo: "", template: "minimal", font: "serif", layers: [], media: [], fieldValues: {}, isDemo: false, visibility: "private", status: "completed", updatedAt: now, moments });
    s.entries.push(
      day("2026-11-21", [page("a1", BOOKS.A.id, "合成：A 的第一页"), page("b1", BOOKS.B.id, "合成：B 的一页", { pageRatio: "1:1" })]),
      day("2026-11-28", [page("a2", BOOKS.A.id, "合成：A 的第二页"), page("c1", BOOKS.C.id, "合成：C 的一页")]),
      day("2026-12-02", [page("b2", BOOKS.B.id, "合成：B 的另一页", { pageRatio: "1:1" }), page("b3", BOOKS.B.id, "合成：B 的第三页", { pageRatio: "1:1" })]),
    );
    // B in its own order: newest first, by hand.
    s.books.find((b) => b.id === BOOKS.B.id).customOrder = ["2026-12-02|b3", "2026-11-21|b1", "2026-12-02|b2"];
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, BOOKS);
  await page.reload();
  await page.waitForSelector(".hero");
  return { context, page, errors };
}
async function toPreview(page, book, files) {
  await H.openStudio(page);
  await page.locator('[data-action="memory-append-pick"]').tap();
  await page.waitForSelector(`#choose-dialog[open] .bp-book[data-book="${book.id}"]`);
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator(`#choose-dialog[open] .bp-book[data-book="${book.id}"]`).tap()]);
  await chooser.setFiles(files);
  await page.waitForSelector(".mem-append", { timeout: 120000 });
  await wait(page, 500);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  // Earlier dates (2026-11-22) and later ones (2026-12-05) than the journals' own pages.
  const trip = H.makeTrip("r9-append", { days: [["2026-11-22", 3], ["2026-12-05", 2]] });
  const tripB = H.makeTrip("r9-append-b", { days: [["2026-11-25", 2]] });

  // ---- N · normal save (date order) ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const before = fingerprint(s0);
    const media0 = await mediaIds(page);
    const ids0 = allIds(s0);
    await toPreview(page, BOOKS.A, trip);
    const head = await page.locator(".mem-append .mem-bar h1").innerText();
    const thumbs = await page.locator(".mem-append .mem-page-preview").count();
    check("N the preview says which journal (加进《合成：日常手帐》) and shows the pages", head.includes(BOOKS.A.title) && thumbs >= 2, `${head} · ${thumbs}`);
    check("N the preview says how this journal orders pages (by date)", /按日期排列/.test(await page.locator(".mem-append-head").innerText()));
    const sPrev = await stored(page);
    check("N before 加进: the journal is exactly as it was (no page, book or setting written; a backup made now is the same)", fingerprint(sPrev) === before && allIds(sPrev).size === ids0.size, "changed");
    check("N before 加进: no new or hidden book on the shelf", sPrev.books.length === s0.books.length && !sPrev.books.some((b) => b.memory?.appendTo));
    const media1 = await mediaIds(page);
    const imported = media1.filter((x) => !media0.includes(x));
    // Round 11 (QA-R10-2): the files are kept by the draft (not the import session) until 加进.
    const kept = await draftKV(page);
    check("N the imported files are kept by the import draft until 加进", imported.length >= trip.length && imported.every((x) => (kept?.preview?.written || []).includes(x)) && !(await importSession(page)), `${imported.length} files`);
    await page.locator('[data-action="memory-append-confirm"]').tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 800);
    const s1 = await stored(page);
    const fresh = s1.entries.flatMap((e) => (e.moments || []).filter((m) => !ids0.has(m.id)).map((m) => ({ date: e.date, m })));
    check(`N after 加进: ${thumbs} new pages, all in the journal (bookId)`, fresh.length === thumbs && fresh.every((x) => x.m.bookId === BOOKS.A.id), JSON.stringify(fresh.map((x) => [x.date, x.m.bookId])));
    check("N …on their own dates (2026-11-22 among the old pages, 2026-12-05 after them)", fresh.some((x) => x.date === "2026-11-22") && fresh.some((x) => x.date === "2026-12-05"));
    check("N …in the journal's shape (4:5: no pageRatio)", fresh.every((x) => !x.m.pageRatio));
    check("N nothing else changed: the journal's settings, its pages, the other journals", fingerprint(s1, new Set(fresh.map((x) => x.m.id))) === before, diff(before, fingerprint(s1, new Set(fresh.map((x) => x.m.id)))));
    const media2 = await mediaIds(page);
    const refs = [...new Set(JSON.stringify(fresh).match(/media:[a-f0-9-]{36}/g) || [])].map((r) => r.slice(6));
    check("N every file the new pages use is stored", refs.length >= trip.length - 1 && refs.every((r) => media2.includes(r)), `${refs.length} refs`);
    check("N nothing left to clean up (import session cleared)", !(await importSession(page)));
    check("N no new book, no draft left", s1.books.length === s0.books.length && !Object.values(s1.drafts || {}).some((d) => (d.moments || []).some((m) => !ids0.has(m.id) && m.bookId !== BOOKS.A.id)));
    // After a restart everything is still there (and nothing is cleaned up).
    await page.reload();
    await page.waitForSelector(".hero");
    await wait(page, 1500);
    const s2 = await stored(page);
    const media3 = await mediaIds(page);
    check("N after a restart: the pages and their files are all still there", fresh.every((x) => s2.entries.some((e) => (e.moments || []).some((m) => m.id === x.m.id))) && refs.every((r) => media3.includes(r)));
    check("N no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("N stopped: " + e.message.split("\n")[0], false);
  }

  // ---- R · rapid repeat taps (custom order, 1:1) ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const ids0 = allIds(s0);
    await toPreview(page, BOOKS.B, tripB);
    check("R the preview says the new pages go at the end (own order)", /最后/.test(await page.locator(".mem-append-head").innerText()));
    const n = await page.locator(".mem-append .mem-page-preview").count();
    await page.evaluate(() => {
      const b = document.querySelector('[data-action="memory-append-confirm"]');
      for (let i = 0; i < 4; i++) b.click();
    });
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    await wait(page, 800);
    const s1 = await stored(page);
    const fresh = s1.entries.flatMap((e) => (e.moments || []).filter((m) => !ids0.has(m.id)).map((m) => ({ date: e.date, m })));
    const book = s1.books.find((b) => b.id === BOOKS.B.id);
    check(`R four taps: the ${n} pages once`, fresh.length === n && new Set(fresh.map((x) => x.m.id)).size === n, String(fresh.length));
    check("R the old order kept, the new pages' keys once at the end of customOrder", JSON.stringify(book.customOrder.slice(0, 3)) === JSON.stringify(["2026-12-02|b3", "2026-11-21|b1", "2026-12-02|b2"]) && book.customOrder.length === 3 + n && fresh.every((x) => book.customOrder.indexOf(`${x.date}|${x.m.id}`) >= 3), JSON.stringify(book.customOrder));
    check("R the new pages take the journal's shape (1:1)", fresh.every((x) => x.m.pageRatio === "1:1"));
    const otherBooks = (s) => ({ ...s, books: s.books.filter((b) => b.id !== BOOKS.B.id) });
    const bookOnly = (b) => stable({ ...b, customOrder: (b.customOrder || []).slice(0, 3) });
    check("R the other journals and the old pages unchanged; this journal's other settings too", fingerprint(otherBooks(s1), new Set(fresh.map((x) => x.m.id))) === fingerprint(otherBooks(s0)) && bookOnly(book) === bookOnly(s0.books.find((b) => b.id === BOOKS.B.id)), diff(fingerprint(otherBooks(s0)), fingerprint(otherBooks(s1), new Set(fresh.map((x) => x.m.id)))));
    // The reader shows them last (custom order).
    check("R no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("R stopped: " + e.message.split("\n")[0], false);
  }

  // ---- C · cancel ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const media0 = await mediaIds(page);
    await toPreview(page, BOOKS.A, tripB);
    await page.locator('[data-action="memory-append-cancel"]').tap();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").tap();
    await wait(page, 1200);
    const s1 = await stored(page);
    const media1 = await mediaIds(page);
    check("C cancelled: the journal exactly as it was", fingerprint(s1) === fingerprint(s0) && allIds(s1).size === allIds(s0).size);
    check("C the imported files are gone, nothing else", media1.length === media0.length && media0.every((x) => media1.includes(x)), `${media0.length} → ${media1.length}`);
    check("C nothing left to clean up; back at the start", !(await importSession(page)) && (await page.locator(".mem-start").count()) === 1);
    // Round 11 (QA-R10-2): ‹ keeps the preview as the draft (nothing
    // written); 继续整理 brings it back; 不导入了 then removes it and its files.
    await toPreview(page, BOOKS.A, tripB);
    await page.locator('.mem-append [data-action="memory-close"]').tap();
    await wait(page, 600);
    check("C ‹ keeps the draft (nothing written, its files kept)", fingerprint(await stored(page)) === fingerprint(s0) && (await draftKV(page))?.status === "editing" && (await mediaIds(page)).length > media0.length);
    await H.openStudio(page);
    await page.locator('.mem-draft-resume [data-action="memory-draft-open"]').tap();
    await page.waitForSelector(".mem-append");
    await page.locator('[data-action="memory-append-cancel"]').tap();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").tap();
    await wait(page, 1200);
    check("C 继续整理 then 不导入了: nothing written, files gone, no draft", fingerprint(await stored(page)) === fingerprint(s0) && (await mediaIds(page)).length === media0.length && !(await draftKV(page)));
    check("C no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("C stopped: " + e.message.split("\n")[0], false);
  }

  // ---- Q · closed during the preview, and right after 加进 ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const media0 = await mediaIds(page);
    await toPreview(page, BOOKS.A, tripB);
    await page.reload(); // the app closed with the preview open
    await page.waitForSelector(".hero");
    await wait(page, 2500);
    const s1 = await stored(page);
    // Round 11 (QA-R10-2): the preview is kept as the draft: nothing in the
    // journal, its files kept (not tidied away), continued from 多日导入.
    const kept = await draftKV(page);
    check("Q closed during the preview: the journal as it was; the draft and its files kept for later", fingerprint(s1) === fingerprint(s0) && kept?.status === "editing" && (await mediaIds(page)).length > media0.length && !(await importSession(page)), `${media0.length} → ${(await mediaIds(page)).length}`);
    // Closed right after 加进 (the write is one step: all or nothing).
    await H.openStudio(page);
    await page.locator('.mem-draft-resume [data-action="memory-draft-open"]').tap();
    await page.waitForSelector(".mem-append");
    await wait(page, 500);
    const n = await page.locator(".mem-append .mem-page-preview").count();
    await page.evaluate(() => document.querySelector('[data-action="memory-append-confirm"]').click());
    await page.reload();
    await page.waitForSelector(".hero");
    await wait(page, 2500);
    const s2 = await stored(page);
    const fresh = s2.entries.flatMap((e) => (e.moments || []).filter((m) => !allIds(s0).has(m.id)));
    const media2 = await mediaIds(page);
    const refs = [...new Set(JSON.stringify(fresh).match(/media:[a-f0-9-]{36}/g) || [])].map((r) => r.slice(6));
    check(`Q closed right after 加进: all ${n} pages or none, never part (${fresh.length})`, fresh.length === 0 || fresh.length === n, String(fresh.length));
    // Round 11: written → the draft finished at the start (no file left
    // over); not written → still the draft, with its files.
    const left = await draftKV(page);
    check("Q …and the files match: every file a page uses is there; none left over (or the draft kept whole)", fresh.length ? refs.every((r) => media2.includes(r)) && media2.length === media0.length + refs.length && !left : left?.status === "editing" && left.preview.written.every((x) => media2.includes(x)), `${media0.length} + ${refs.length} vs ${media2.length} · draft ${left?.status}`);
    check("Q no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("Q stopped: " + e.message.split("\n")[0], false);
  }

  // ---- G · the journal deleted while the preview is open ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    await toPreview(page, BOOKS.C, tripB);
    await fire(page, "book-trash", { book: BOOKS.C.id });
    await wait(page, 800);
    if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-ok").tap();
    await wait(page, 600);
    const sDel = await stored(page);
    check("G (set-up) the journal is deleted", !sDel.books.some((b) => b.id === BOOKS.C.id));
    await fire(page, "memory-new");
    await page.waitForSelector(".mem-append");
    const gone = await page.locator(".mem-append-gone").count();
    const disabled = await page.locator('[data-action="memory-append-confirm"]').isDisabled();
    check("G the preview says the journal is gone; 加进 is not offered", gone === 1 && disabled);
    await page.evaluate(() => document.querySelector('[data-action="memory-append-confirm"]').click());
    await wait(page, 600);
    const s1 = await stored(page);
    check("G no page was put into another journal", allIds(s1).size === allIds(sDel).size);
    await page.locator('[data-action="memory-append-other"]').tap();
    await page.waitForSelector(`#choose-dialog[open] .bp-book[data-book="${BOOKS.A.id}"]`);
    await page.locator(`#choose-dialog[open] .bp-book[data-book="${BOOKS.A.id}"]`).tap();
    await wait(page, 500);
    check("G another journal chosen: the preview now says it", (await page.locator(".mem-append .mem-bar h1").innerText()).includes(BOOKS.A.title));
    await page.locator('[data-action="memory-append-confirm"]').tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    const s2 = await stored(page);
    const fresh = s2.entries.flatMap((e) => (e.moments || []).filter((m) => !allIds(s0).has(m.id)));
    check("G …and the pages go there", fresh.length >= 1 && fresh.every((m) => m.bookId === BOOKS.A.id), JSON.stringify(fresh.map((m) => m.bookId)));
    check("G no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("G stopped: " + e.message.split("\n")[0], false);
  }

  // ---- T · a second window opens while the preview is open (QA-R9-2) ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const media0 = await mediaIds(page);
    await toPreview(page, BOOKS.A, tripB);
    const media1 = await mediaIds(page);
    const other = await context.newPage();
    await other.goto(base + "/");
    await other.waitForSelector(".hero");
    await wait(other, 3000);
    const media2 = await mediaIds(page);
    check(`T a second window starting does not tidy away the preview's files (${media1.length - media0.length} imported)`, media1.length > media0.length && media2.length === media1.length && Boolean((await importSession(page)) || (await draftKV(page))), `${media0.length} → ${media1.length} → ${media2.length}`);
    await other.close();
    await page.locator('[data-action="memory-append-confirm"]').tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    const s1 = await stored(page);
    const fresh = s1.entries.flatMap((e) => (e.moments || []).filter((m) => !allIds(s0).has(m.id)));
    const media3 = await mediaIds(page);
    const refs = [...new Set(JSON.stringify(fresh).match(/media:[a-f0-9-]{36}/g) || [])].map((r) => r.slice(6));
    check("T …加进 saves pages whose every photo is stored", fresh.length >= 1 && refs.length >= 1 && refs.every((r) => media3.includes(r)), `${fresh.length} pages, ${refs.filter((r) => !media3.includes(r)).length} missing`);
    check("T no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("T stopped: " + e.message.split("\n")[0], false);
  }

  // ---- L · the files are gone by the time of 加进 (QA-R9-2) ----
  try {
    const { context, page, errors } = await open(browser);
    const s0 = await stored(page);
    const media0 = await mediaIds(page);
    await toPreview(page, BOOKS.A, tripB);
    // What another window's tidy-up did before round 9: the imported files deleted.
    // Round 11 (QA-R10-2): the files are listed in the draft now.
    const session = { ids: (await draftKV(page)).preview.written };
    await page.evaluate(
      (ids) =>
        new Promise((resolve) => {
          const r = indexedDB.open("little-days-media");
          r.onsuccess = () => {
            const tx = r.result.transaction("media", "readwrite");
            for (const id of ids) tx.objectStore("media").delete(id);
            tx.oncomplete = () => (r.result.close(), resolve());
          };
        }),
      session.ids,
    );
    await page.locator('[data-action="memory-append-confirm"]').tap();
    await wait(page, 1500);
    const s1 = await stored(page);
    const toast = await page.locator(".toast").innerText().catch(() => "");
    check("L files gone at 加进: nothing added, the journal exactly as it was", fingerprint(s1) === fingerprint(s0), diff(fingerprint(s0), fingerprint(s1)));
    // Round 11 (QA-R10-2): the draft stays, the pages that lost a file are
    // named (left out before confirming); 不导入了 then leaves nothing over.
    check("L …the person is told which pages; 加进 waits", /不在这台设备上/.test(toast) && (await page.locator(".mem-draft-lost").count()) === 1 && (await page.locator('[data-action="memory-append-confirm"]').isDisabled()), toast);
    await page.locator('[data-action="memory-append-cancel"]').tap();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").tap();
    await wait(page, 1000);
    check("L …不导入了: nothing left over", (await mediaIds(page)).length === media0.length && !(await importSession(page)) && !(await draftKV(page)));
    check("L no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("L stopped: " + e.message.split("\n")[0], false);
  }

  // ---- B · backups: one made during the preview, one after 加进, restored ----
  try {
    const { context, page, errors } = await open(browser);
    const ids0 = allIds(await stored(page));
    const backupNow = () =>
      page.evaluate(async () => {
        const { MediaStore } = await import("./js/media.mjs");
        const m = new MediaStore();
        const b = await m.backup(JSON.parse(localStorage.getItem("little-days.v1")));
        m.close();
        return JSON.stringify(b);
      });
    const before = JSON.parse(await backupNow());
    await toPreview(page, BOOKS.A, tripB);
    const during = JSON.parse(await backupNow());
    const pageIdsIn = (b) => (b.state || b.data || b).entries.flatMap((e) => (e.moments || []).map((m) => m.id));
    check("B a backup made during the preview holds none of its pages or files (the same as before)", pageIdsIn(during).length === pageIdsIn(before).length && (during.media || []).length === (before.media || []).length, `${pageIdsIn(before).length}/${(before.media || []).length} → ${pageIdsIn(during).length}/${(during.media || []).length}`);
    await page.locator('[data-action="memory-append-confirm"]').tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
    const s1 = await stored(page);
    const fresh = s1.entries.flatMap((e) => (e.moments || []).filter((m) => !ids0.has(m.id)));
    const after = await backupNow();
    check("B a backup made after 加进 holds the new pages and their files", fresh.every((m) => pageIdsIn(JSON.parse(after)).includes(m.id)) && (JSON.parse(after).media || []).length > (before.media || []).length);
    await context.close();
    // Restored on an empty device.
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "zh-CN" });
    await ctx.addInitScript(SS.seed);
    const pg = await ctx.newPage();
    const errs = [];
    pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto(base + "/");
    await pg.waitForSelector(".hero");
    await pg.locator("#backup-input").setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: Buffer.from(after) });
    await SS.restoreGo(pg);
    await pg.waitForFunction(() => /恢复/.test(document.querySelector("#toast")?.innerText || ""), null, { timeout: 30000 });
    await wait(pg, 1200);
    const r = await stored(pg);
    const media = await mediaIds(pg);
    const back = r.entries.flatMap((e) => (e.moments || []).filter((m) => fresh.some((f) => f.id === m.id)));
    const refs = [...new Set(JSON.stringify(back).match(/media:[a-f0-9-]{36}/g) || [])].map((x) => x.slice(6));
    check("B restored on an empty device: the new pages in the journal, every file there", back.length === fresh.length && back.every((m) => m.bookId === BOOKS.A.id) && refs.length && refs.every((x) => media.includes(x)), `${back.length}/${fresh.length} · ${refs.filter((x) => !media.includes(x)).length} missing`);
    check("B no page errors", !errors.length && !errs.length, [...errors, ...errs].join(" | "));
    await ctx.close();
  } catch (e) {
    check("B stopped: " + e.message.split("\n")[0], false);
  }

  // ---- O · the saved journal in build 17 ----
  if (OLD) {
    try {
      const { context, page } = await open(browser);
      const ids0 = allIds(await stored(page));
      await toPreview(page, BOOKS.A, tripB);
      await page.locator('[data-action="memory-append-confirm"]').tap();
      await page.waitForSelector("#phone.in-reader", { timeout: 15000 });
      const s1 = await stored(page);
      const fresh = s1.entries.flatMap((e) => (e.moments || []).filter((m) => !ids0.has(m.id)).map((m) => ({ date: e.date, id: m.id })));
      await context.close();
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "zh-CN" });
      await ctx.addInitScript((json) => {
        if (localStorage.getItem("r9o")) return;
        localStorage.setItem("r9o", "1");
        localStorage.setItem("little-days.v1", json);
        localStorage.setItem("little-days.language", "zh-CN");
        localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
        localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
      }, JSON.stringify(s1));
      const old = await ctx.newPage();
      const oldErrors = [];
      old.on("pageerror", (e) => oldErrors.push(e.message));
      await old.goto(OLD + "/");
      await old.waitForSelector(".hero", { timeout: 20000 });
      const kept = await old.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
      const there = fresh.every((x) => kept.entries.some((e) => e.date === x.date && (e.moments || []).some((m) => m.id === x.id && m.bookId === "r9-a")));
      check("O build 17 opens the journal with the new pages in it (same journal, nothing to convert)", there && kept.books.length === s1.books.length);
      await fire(old, "read-page", { date: fresh[0].date, moment: fresh[0].id });
      await old.waitForSelector("#phone.in-reader", { timeout: 10000 });
      check("O build 17 reads a new page in the journal, no page errors", !oldErrors.length, oldErrors.join(" | "));
      await ctx.close();
    } catch (e) {
      check("O stopped: " + e.message.split("\n")[0], false);
    }
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
