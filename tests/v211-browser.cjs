// V10.105 · Deleting journals, moving their pages, 最近删除 / Recently Deleted.
// Chromium, synthetic journal with real files in the media store (a photo
// made on a canvas, a short recorded video, a short WAV). zh and en.
//  M1. The ··· menu: 编辑书本资料 · 管理页面与顺序 · 整本书风格 · 调整书架位置 ·
//      删除手帐本 (last, quiet); never a red block; a long name stays inside.
//  T1. A truly empty journal: one light question → 最近删除; 撤销 brings it back.
//  T2. P0 (看看): a journal that shows 0 天 0 页 while a day still names it
//      (its pages are in another journal) is deletable; that day's pages stay.
//  T3. 转到另一本，再删除: count shown, picker without the book itself, one
//      confirm; pages appended after the target's own (its custom order
//      kept), the target's cover untouched; the empty book → 最近删除.
//  T4. A move that fails (the journal changed under it): nothing moved,
//      nothing duplicated, the book still there.
//  T5. Whole journal → 最近删除: hidden from the shelf, Calendar, search,
//      photo wall and Home; its files still in the media store.
//  T6. After a reload (force close) it is still in 最近删除, still hidden.
//  T7. 最近删除 from Settings: title, kind, pages, date, days left; restore:
//      same place on the shelf, pages, order, draft, cover; video and audio
//      play after the restore.
//  T8. A page deleted in 管理页面与顺序 → 最近删除; its journal then deleted
//      too: restoring the page offers to restore the journal, or another
//      journal; restoring the journal later does not take the page back.
//  T9. Batch move in 管理页面与顺序 into a new journal.
//  T10. 永久删除 (two questions): files nothing else uses are removed; a
//      photo another journal uses stays.
//  T11. 30 days: an item older than 30 days is gone at launch, one at 29 days
//      shows "1 天".
//  T12. Batch restore, 清空 (two questions); an older journal without `trash`.
//  E.  No page errors, no system dialogs.
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
const path = require("node:path");
const fs = require("node:fs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const SHOTS = process.env.SHOTS_DIR || "";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}${detail && process.env.VERBOSE ? "  " + detail : ""}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + detail : ""}`);
  }
};
const wait = (page, ms = 300) => page.waitForTimeout(ms);
const read = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1") || "null"));
const shot = async (page, name) => {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
};

// Media store helpers (IndexedDB "little-days-media", store "media").
const mediaIds = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("little-days-media", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("media", { keyPath: "id" });
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const keys = db.transaction("media").objectStore("media").getAllKeys();
          keys.onsuccess = () => {
            resolve(keys.result);
            db.close();
          };
        };
      }),
  );

// The synthetic journal and its files. Ids are fixed so checks can name them.
const F = { p1: "11111111-1111-4111-8111-111111111111", p2: "22222222-2222-4222-8222-222222222222", vid: "33333333-3333-4333-8333-333333333333", poster: "44444444-4444-4444-8444-444444444444", aud: "55555555-5555-4555-8555-555555555555" };
async function putFiles(page) {
  await page.evaluate(async (F) => {
    const png = (hue) =>
      new Promise((res) => {
        const c = document.createElement("canvas");
        c.width = 300;
        c.height = 400;
        const g = c.getContext("2d");
        g.fillStyle = `hsl(${hue},55%,70%)`;
        g.fillRect(0, 0, 300, 400);
        g.fillStyle = "#fff";
        g.fillRect(60, 80, 180, 120);
        c.toBlob(res, "image/png");
      });
    const webm = () =>
      new Promise((res) => {
        const c = document.createElement("canvas");
        c.width = 160;
        c.height = 120;
        const g = c.getContext("2d");
        const rec = new MediaRecorder(c.captureStream(15), { mimeType: "video/webm" });
        const parts = [];
        rec.ondataavailable = (e) => parts.push(e.data);
        rec.onstop = () => res(new Blob(parts, { type: "video/webm" }));
        let i = 0;
        const tick = setInterval(() => {
          g.fillStyle = `hsl(${(i += 20) % 360},60%,60%)`;
          g.fillRect(0, 0, 160, 120);
        }, 60);
        rec.start();
        setTimeout(() => {
          clearInterval(tick);
          rec.stop();
        }, 900);
      });
    const wav = () => {
      const rate = 8000,
        n = rate; // one second
      const buf = new ArrayBuffer(44 + n * 2);
      const v = new DataView(buf);
      const s = (o, t) => [...t].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
      s(0, "RIFF");
      v.setUint32(4, 36 + n * 2, true);
      s(8, "WAVEfmt ");
      v.setUint32(16, 16, true);
      v.setUint16(20, 1, true);
      v.setUint16(22, 1, true);
      v.setUint32(24, rate, true);
      v.setUint32(28, rate * 2, true);
      v.setUint16(32, 2, true);
      v.setUint16(34, 16, true);
      s(36, "data");
      v.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin((i / rate) * 2 * Math.PI * 440) * 8000, true);
      return new Blob([buf], { type: "audio/wav" });
    };
    const files = [
      [F.p1, await png(20), "photo"],
      [F.p2, await png(200), "photo"],
      [F.vid, await webm(), "video"],
      [F.poster, await png(120), "photo"],
      [F.aud, wav(), "audio"],
    ];
    const db = await new Promise((res, rej) => {
      const req = indexedDB.open("little-days-media", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("media", { keyPath: "id" });
      req.onerror = () => rej(req.error);
      req.onsuccess = () => res(req.result);
    });
    for (const [id, blob, kind] of files) {
      const bytes = await blob.arrayBuffer();
      await new Promise((res, rej) => {
        const tx = db.transaction("media", "readwrite");
        tx.objectStore("media").put({ id, kind, name: `${kind}-${id.slice(0, 4)}`, bytes, mime: blob.type, size: bytes.byteLength, createdAt: new Date().toISOString(), duration: kind === "photo" ? 0 : 1 });
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
    }
    db.close();
  }, F);
}

const LONG = "如果我的名字非常长非常长，长到一行放不下，书架上也要好好地显示出来";
function journal(F, LONG) {
  const mk = (id, title, extra = {}) => ({ id, title, description: "", category: "Daily Life", color: "blush", cover: "", coverTemplate: "floral-notebook", coverFont: "hei", coverDecoration: "tulip", coverImage: "", fields: [], visibility: "private", tags: [], ...extra });
  const photo = (ref, extra = {}) => ({ id: `l-${ref.slice(0, 4)}-${Math.random().toString(36).slice(2, 7)}`, kind: "photo", text: "", mediaRef: `media:${ref}`, x: 50, y: 45, w: 70, h: 52, rotation: 0, scale: 1, ...extra });
  const mom = (id, bookId, title, extra = {}) => ({ id, time: "", title, body: "", tags: [], bookId, layers: [], media: [], ...extra });
  const day = (id, date, bookId, moments, extra = {}) => ({ id, date, title: "", body: "", photo: "", bookId, mood: "", layers: [], media: [], fieldValues: {}, isDemo: false, moments, ...extra });
  return {
    books: [
      mk("bKeep", "日常小事", { pageOrder: "custom", coverImage: `media:${F.p2}` }),
      mk("bTrip", LONG, { tags: ["旅行"] }),
      mk("bLook", "看看"),
      mk("bMove", "搬走的本"),
      mk("bFail", "转移失败测试"),
      mk("bEmpty", "空本"),
    ],
    entries: [
      day("e1", "2026-11-01", "bKeep", [mom("k1", "bKeep", "早餐", { layers: [photo(F.p2)] }), mom("k2", "bKeep", "散步")]),
      day("e2", "2026-11-10", "bTrip", [mom("t1", "bTrip", "海边的照片", { layers: [photo(F.p1)] }), mom("t2", "bTrip", "海浪的视频", { media: [{ id: "c-vid", kind: "video", name: "wave", mime: "video/webm", size: 1, duration: 1, source: `media:${F.vid}`, poster: `media:${F.poster}` }] })], { title: "旅行第一天" }),
      day("e3", "2026-11-11", "bTrip", [mom("t3", "bTrip", "海风的声音", { media: [{ id: "c-aud", kind: "audio", name: "wind", mime: "audio/wav", size: 1, duration: 1, source: `media:${F.aud}`, poster: "", origin: "recording" }] })]),
      // 看看: the day still names it, both its pages are in other journals.
      day("e4", "2026-11-20", "bLook", [mom("x1", "bKeep", "咖啡"), mom("x2", "bTrip", "车票")]),
      day("e5", "2026-11-05", "bMove", [mom("v1", "bMove", "搬家一"), mom("v2", "bMove", "搬家二")]),
      day("e6", "2026-11-06", "bFail", [mom("f1", "bFail", "不能丢的一页")]),
    ],
    drafts: { "2026-11-12": day("e7", "2026-11-12", "bTrip", [mom("t4", "bTrip", "还没写完的草稿")]) },
    customOrder: ["2026-11-20|x1", "2026-11-01|k2", "2026-11-01|k1", "2026-11-01|"],
  };
}

async function fresh(browser, lang) {
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: lang === "en" ? "en-US" : "zh-CN" });
  await context.addInitScript((l) => {
    try {
      localStorage.setItem("little-days.language", l);
      if (!sessionStorage.getItem("v211")) {
        sessionStorage.setItem("v211", "1");
        localStorage.setItem("little-days.with-samples", "0");
      }
    } catch {}
  }, lang);
  const page = await context.newPage();
  const errors = [];
  const dialogs = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => {
    dialogs.push(d.type());
    d.dismiss().catch(() => {});
  });
  await page.goto(base);
  await page.waitForSelector(".hero");
  await SS.touchStore(page);
  await putFiles(page);
  await page.evaluate(
    ({ code, F, LONG }) => {
      const j = new Function("F", "LONG", `return (${code})(F, LONG)`)(F, LONG);
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      s.books = j.books;
      s.books[0].customOrder = j.customOrder;
      s.entries = j.entries;
      s.drafts = j.drafts;
      delete s.trash; // an older journal: no 最近删除 yet
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    },
    { code: journal.toString(), F, LONG },
  );
  await page.reload();
  await page.waitForSelector(".hero", { timeout: 8000 }).catch(async (e) => {
    console.log("DEBUG", errors, (await page.locator("body").innerText()).slice(0, 600));
    throw e;
  });
  return { page, errors, dialogs, context };
}
async function shelf(page) {
  await SS.goTab(page, "books");
  if (await page.locator('[data-action="all-books"]').count()) await page.locator('[data-action="all-books"]').first().click();
  await page.waitForSelector(".bookshelf");
}
async function menuOf(page, id) {
  await shelf(page);
  if (!(await page.locator(`.pulled-book [data-action="shelf-menu"][data-book="${id}"]`).count())) await page.locator(`.bookshelf .spine[data-book="${id}"]`).click();
  await page.locator(`.pulled-book [data-action="shelf-menu"][data-book="${id}"]`).click();
  await page.waitForSelector("#choose-dialog[open] .shelf-menu");
}
const confirmOk = async (page) => {
  await page.waitForSelector("#confirm-dialog[open]");
  const text = await page.locator("#confirm-message").innerText();
  await page.locator("#confirm-dialog[open] #confirm-ok").click();
  await wait(page, 350);
  return text;
};
const confirmCancel = async (page) => {
  await page.waitForSelector("#confirm-dialog[open]");
  await page.locator("#confirm-dialog[open] #confirm-cancel").click();
  await wait(page, 250);
};
const trashItems = (s) => s?.trash || [];
const pageIds = (s) => [...s.entries, ...Object.values(s.drafts || {})].flatMap((d) => (d.moments || []).map((m) => m.id));
const countsIn = (page, id) =>
  page.evaluate(async (id) => {
    const { bookCounts } = await import("./js/pages.mjs");
    return bookCounts(JSON.parse(localStorage.getItem("little-days.v1")), id);
  }, id);
const visibleKeys = (page, id) =>
  page.evaluate(async (id) => {
    const { visiblePages } = await import("./js/pages.mjs");
    return visiblePages(JSON.parse(localStorage.getItem("little-days.v1")), { bookId: id }).map((x) => `${x.date}|${x.moment?.id || ""}`);
  }, id);
const shelfIds = (page) => page.evaluate(() => [...document.querySelectorAll(".bookshelf .spine[data-book]")].map((s) => s.dataset.book));
async function openTrashFromSettings(page) {
  await SS.goTab(page, "home");
  await page.locator('.settings-gear[data-action="nav"]').first().click();
  await page.waitForSelector('[data-action="trash-open"]');
  await page.locator('[data-action="trash-open"]').first().click();
  await page.waitForSelector("#choose-dialog[open] .trash-sheet");
}
const trashRows = (page) => page.evaluate(() => [...document.querySelectorAll(".trash-sheet .tr-item")].map((li) => ({ title: li.querySelector(".tr-copy b")?.textContent || "", text: li.querySelector(".tr-copy")?.innerText || "", id: li.querySelector("[data-id]")?.dataset.id || "" })));
async function closeSheet(page) {
  if (await page.locator("#choose-dialog[open]").count()) await page.evaluate(() => document.querySelector("#choose-dialog").close());
  await wait(page, 150);
}
async function search(page, q) {
  await SS.goTab(page, "calendar");
  await page.locator('[data-action="open-search"]').first().click();
  await page.locator("[data-search-input]").fill(q);
  await wait(page, 500);
  const text = await page.locator("#search-results").innerText();
  await page.locator('[data-action="search-back"]').click();
  return text;
}

async function run(browser, lang) {
  const zh = lang === "zh";
  const L = (a, b) => (zh ? a : b);
  const { page, errors, dialogs, context } = await fresh(browser, lang);
  const files0 = await mediaIds(page);
  check(`[${lang}] 合成手帐与 5 个媒体文件已就位`, Object.values(F).every((id) => files0.includes(id)), JSON.stringify(files0));

  // ---- M1. The ··· menu, long name.
  await menuOf(page, "bTrip");
  const menu = await page.evaluate(() => {
    const sheet = document.querySelector("#choose-dialog .shelf-menu");
    const actions = [...sheet.querySelectorAll("[data-action]")].map((b) => b.dataset.action);
    const title = sheet.querySelector(".shelf-menu-title");
    const r = title.getBoundingClientRect();
    const del = sheet.querySelector('[data-action="book-delete"]');
    return { actions, danger: !!sheet.querySelector(".shelf-menu-danger"), inside: r.right <= innerWidth + 1 && r.left >= -1 && document.documentElement.scrollWidth <= innerWidth + 1, lines: Math.round(r.height / parseFloat(getComputedStyle(title).lineHeight)), delColor: getComputedStyle(del).color, delBg: getComputedStyle(del).backgroundColor };
  });
  check(`[${lang}] M1 菜单：编辑 · 管理页面 · 整本书风格 · 调整书架位置 · 删除（最后）`, JSON.stringify(menu.actions.filter((a) => a !== "choose-close")) === JSON.stringify(["edit-book", "pm-open", "book-style-open", "book-step", "book-step", "book-delete"]), JSON.stringify(menu.actions));
  check(`[${lang}] M1 没有红色阻止说明；删除是安静的文字按钮`, !menu.danger && /rgba\(0, 0, 0, 0\)|transparent/.test(menu.delBg), JSON.stringify(menu));
  check(`[${lang}] M1 很长的书名换行（最多两行），不超出屏幕`, menu.inside && menu.lines <= 2, JSON.stringify(menu));
  await shot(page, `${lang}-1-menu-long-title`);
  // V10.111 (CAP-056): 往前放 / 往后放 are in the sheet; the card keeps only 放回书架.
  check(`[${lang}] M1 调整书架位置在菜单里：往前放 · 往后放`, (await page.locator('#choose-dialog .shelf-menu-move [data-action="book-step"][data-book="bTrip"]').count()) === 2);
  check(`[${lang}] M1 抽出的书只留「放回书架」`, (await page.locator('.pulled-book [data-action="book-step"]').count()) === 0 && (await page.locator('.pulled-book [data-action="put-back"]').count()) === 1);
  await page.locator('#choose-dialog [data-action="choose-close"]').click();
  await wait(page, 300);

  // ---- T1. A truly empty journal.
  await menuOf(page, "bEmpty");
  await page.locator('#choose-dialog [data-action="book-delete"]').click();
  const ask1 = await page.locator("#confirm-message").innerText({ timeout: 3000 }).catch(() => "");
  check(`[${lang}] T1 空手帐：只问一句（会放进最近删除）`, new RegExp(L("最近删除", "Recently Deleted")).test(ask1) && !(await page.locator(".delete-sheet").count()), ask1);
  await confirmOk(page);
  let s = await read(page);
  check(`[${lang}] T1 空本已离开书架，在最近删除里`, !s.books.some((b) => b.id === "bEmpty") && trashItems(s).some((x) => x.kind === "book" && x.bookId === "bEmpty"));
  check(`[${lang}] T1 提示带「撤销」`, (await page.locator('#toast [data-action="trash-undo"]').count()) === 1, await page.locator("#toast").innerText());
  await page.locator('#toast [data-action="trash-undo"]').click();
  await wait(page, 500);
  s = await read(page);
  check(`[${lang}] T1 撤销：空本回到书架原来的位置`, s.books.map((b) => b.id).indexOf("bEmpty") === 5 && !trashItems(s).length);
  // Delete it again (stays in the trash for later checks).
  await menuOf(page, "bEmpty");
  await page.locator('#choose-dialog [data-action="book-delete"]').click();
  await confirmOk(page);

  // ---- T2. P0 · 看看 (0 天 0 页, a day still names it).
  await shelf(page);
  await page.locator('.bookshelf .spine[data-book="bLook"]').click();
  const lookCard = await page.locator(".pulled-book").innerText();
  check(`[${lang}] T2 「看看」书架上写「还没有页面」（V10.111 CAP-055：空书不写 0 页）`, L(/还没有页面/, /No pages yet/i).test(lookCard), lookCard.replace(/\s+/g, " ").slice(0, 120));
  const keepBefore = await countsIn(page, "bKeep");
  const tripBefore = await countsIn(page, "bTrip");
  await menuOf(page, "bLook");
  await page.locator('#choose-dialog [data-action="book-delete"]').click();
  const ask2 = await confirmOk(page);
  s = await read(page);
  const e4 = s.entries.find((e) => e.date === "2026-11-20");
  check(`[${lang}] T2 「看看」可以删除（轻确认，不是阻止）`, !s.books.some((b) => b.id === "bLook") && new RegExp(L("最近删除", "Recently Deleted")).test(ask2), ask2);
  check(`[${lang}] T2 那天的两页还在原来的手帐里`, e4 && JSON.stringify(e4.moments.map((m) => m.id)) === '["x1","x2"]' && JSON.stringify(await countsIn(page, "bKeep")) === JSON.stringify(keepBefore) && JSON.stringify(await countsIn(page, "bTrip")) === JSON.stringify(tripBefore), JSON.stringify({ e4: e4?.bookId, keepBefore, tripBefore }));
  check(`[${lang}] T2 那天不再指向已删除的书`, e4 && s.books.some((b) => b.id === e4.bookId), e4?.bookId);

  // ---- T3. 转到另一本，再删除 (bMove → bKeep, custom order).
  const keepOrder0 = await visibleKeys(page, "bKeep");
  const keepBook0 = JSON.stringify(s.books.find((b) => b.id === "bKeep").coverImage);
  await menuOf(page, "bMove");
  await page.locator('#choose-dialog [data-action="book-delete"]').click();
  await page.waitForSelector("#choose-dialog[open] .delete-sheet");
  const sheet = await page.evaluate(() => ({ what: document.querySelector(".delete-sheet .del-what")?.textContent || "", actions: [...document.querySelectorAll(".delete-sheet [data-action]")].map((b) => b.dataset.action), recommended: document.querySelector('.delete-sheet [data-action="book-trash"] em')?.textContent || "" }));
  check(`[${lang}] T3 删除方式：最近删除（推荐）· 转到另一本 · 永久删除`, JSON.stringify(sheet.actions) === JSON.stringify(["book-trash", "book-move", "book-forever", "choose-close"]) && sheet.recommended, JSON.stringify(sheet));
  check(`[${lang}] T3 写明内容：2 页`, L(/2 页/, /2 pages/).test(sheet.what), sheet.what);
  await shot(page, `${lang}-2-delete-choices`);
  await page.locator('#choose-dialog [data-action="book-move"]').click();
  await page.waitForSelector('#choose-dialog[open] .book-pick[data-kind="move"]');
  const pickIds = await page.evaluate(() => [...document.querySelectorAll('.book-pick [data-action="book-pick"]')].map((b) => b.dataset.book));
  check(`[${lang}] T3 选目标：没有这本书自己；可以新建`, !pickIds.includes("bMove") && pickIds.includes("bKeep") && (await page.locator('.book-pick [data-action="book-pick-new"]').count()) === 1, JSON.stringify(pickIds));
  await shot(page, `${lang}-3-move-pick`);
  await page.locator('.book-pick [data-action="book-pick"][data-book="bKeep"]').click();
  const ask3 = await confirmOk(page);
  check(`[${lang}] T3 确认里写明 2 页、从哪本到哪本`, L(/2 页/, /2 pages/).test(ask3) && /搬走的本/.test(ask3) && /日常小事/.test(ask3), ask3);
  s = await read(page);
  const keepOrder1 = await visibleKeys(page, "bKeep");
  check(`[${lang}] T3 2 页接在「日常小事」自己的页面后面（自定义顺序保持）`, JSON.stringify(keepOrder1) === JSON.stringify([...keepOrder0, "2026-11-05|", "2026-11-05|v1", "2026-11-05|v2"].filter((k) => keepOrder1.includes(k))) && keepOrder1.slice(0, keepOrder0.length).join() === keepOrder0.join() && keepOrder1.includes("2026-11-05|v1") && keepOrder1.includes("2026-11-05|v2"), JSON.stringify(keepOrder1));
  check(`[${lang}] T3 页面的日期、标题、id 不变；目标封面没被覆盖`, s.entries.find((e) => e.date === "2026-11-05")?.moments.map((m) => `${m.id}:${m.title}`).join() === "v1:搬家一,v2:搬家二" && JSON.stringify(s.books.find((b) => b.id === "bKeep").coverImage) === keepBook0);
  check(`[${lang}] T3 原书进了最近删除（空的）`, !s.books.some((b) => b.id === "bMove") && trashItems(s).some((x) => x.bookId === "bMove" && x.pages.length === 0));
  check(`[${lang}] T3 书架：现在拉出的是「日常小事」`, (await page.locator('.pulled-book [data-action="shelf-menu"][data-book="bKeep"]').count()) === 1);

  // ---- T4. A move that fails part way: nothing moved, nothing doubled.
  const before4 = await read(page);
  await menuOf(page, "bFail");
  await page.locator('#choose-dialog [data-action="book-delete"]').click();
  await page.locator('#choose-dialog [data-action="book-move"]').click();
  await page.locator('.book-pick [data-action="book-pick"][data-book="bKeep"]').click();
  await page.waitForSelector("#confirm-dialog[open]");
  // The journal changes under the move (another window wrote it): the store refuses.
  await page.evaluate(() => localStorage.setItem("little-days.v1", localStorage.getItem("little-days.v1") + " "));
  await page.locator("#confirm-dialog[open] #confirm-ok").click();
  await wait(page, 500);
  const failToast = await page.locator("#toast").innerText();
  await page.reload();
  await page.waitForSelector(".hero");
  s = await read(page);
  check(`[${lang}] T4 失败时说明，没有移动任何一页`, new RegExp(L("没有转成功", "couldn't be moved")).test(failToast) && s.books.some((b) => b.id === "bFail") && s.entries.find((e) => e.date === "2026-11-06")?.moments[0]?.bookId === "bFail", failToast);
  check(`[${lang}] T4 没有重复的页面，最近删除不变`, pageIds(s).length === new Set(pageIds(s)).size && JSON.stringify(pageIds(s).sort()) === JSON.stringify(pageIds(before4).sort()) && trashItems(s).length === trashItems(before4).length);

  // ---- T5. Whole journal (long name, photo, video, audio, draft) → 最近删除.
  await menuOf(page, "bTrip");
  await page.locator('#choose-dialog [data-action="book-delete"]').click();
  await page.waitForSelector("#choose-dialog[open] .delete-sheet");
  const what5 = await page.locator(".delete-sheet .del-what").innerText();
  check(`[${lang}] T5 写明：页（含只存成草稿的那天）、照片、视频、声音`, L(/6 页 · 1 张照片 · 1 段视频 · 1 段声音/, /6 pages · 1 photo · 1 video · 1 sound/).test(what5), what5);
  await page.locator('#choose-dialog [data-action="book-trash"]').click();
  await wait(page, 600);
  s = await read(page);
  const tripItem = trashItems(s).find((x) => x.bookId === "bTrip");
  check(`[${lang}] T5 书离开书架，进最近删除`, !s.books.some((b) => b.id === "bTrip") && !(await shelfIds(page)).includes("bTrip") && tripItem);
  check(`[${lang}] T5 页面（含 11-20 那天的车票页）和草稿都从手帐里拿走`, !pageIds(s).some((id) => ["t1", "t2", "t3", "t4", "x2"].includes(id)) && !s.drafts["2026-11-12"]);
  check(`[${lang}] T5 文件没有删除`, Object.values(F).every((id) => true) && (await mediaIds(page)).filter((id) => Object.values(F).includes(id)).length === 5);
  await SS.goTab(page, "calendar");
  const cal = await page.evaluate(() => Object.fromEntries(["2026-11-10", "2026-11-11", "2026-11-12"].map((d) => [d, document.querySelector(`[data-date="${d}"]`)?.dataset.hasContent || "none"])));
  check(`[${lang}] T5 日历：那几天不再显示内容`, Object.values(cal).every((v) => v !== "true"), JSON.stringify(cal));
  const found = await search(page, "海边");
  check(`[${lang}] T5 搜索不到`, !/海边的照片/.test(found), found.slice(0, 80));
  const wall = await page.evaluate(async () => {
    const { wallPhotos } = await import("./js/photo-wall.mjs");
    return wallPhotos(JSON.parse(localStorage.getItem("little-days.v1"))).map((x) => x.ref);
  });
  check(`[${lang}] T5 照片墙里没有它的照片`, !wall.some((r) => String(r).includes(F.p1)), JSON.stringify(wall));
  await SS.goTab(page, "home");
  check(`[${lang}] T5 首页没有它`, !(await page.locator("#app").innerText()).includes(LONG.slice(0, 12)));

  // ---- T6. Force close + reopen.
  await page.reload();
  await page.waitForSelector(".hero");
  s = await read(page);
  check(`[${lang}] T6 重新打开：仍在最近删除，仍然隐藏`, trashItems(s).some((x) => x.bookId === "bTrip") && !s.books.some((b) => b.id === "bTrip"));

  // ---- T7. 最近删除 from Settings; restore.
  await openTrashFromSettings(page);
  let rows = await trashRows(page);
  const tripRow = rows.find((r) => r.title === LONG);
  check(`[${lang}] T7 设置 → 最近删除：每项有名称、类型、页数、日期、剩余天数`, tripRow && L(/手帐本/, /Journal/).test(tripRow.text) && L(/6 页/, /6 pages/).test(tripRow.text) && L(/还可恢复 30 天/, /30 days left/).test(tripRow.text), JSON.stringify(rows.map((r) => r.text.replace(/\s+/g, " "))));
  check(`[${lang}] T7 里面有：长名字的书、空本、看看、搬走的本`, rows.length === 4, JSON.stringify(rows.map((r) => r.title)));
  await shot(page, `${lang}-4-recently-deleted`);
  await page.locator(`.trash-sheet [data-action="trash-restore"][data-id="${tripRow.id}"]`).click();
  await wait(page, 700);
  s = await read(page);
  check(`[${lang}] T7 恢复：回到书架原来的位置`, s.books.map((b) => b.id).indexOf("bTrip") === 1, JSON.stringify(s.books.map((b) => b.id)));
  check(`[${lang}] T7 页面、草稿、标签都回来了`, ["t1", "t2", "t3", "x2"].every((id) => pageIds(s).includes(id)) && s.drafts["2026-11-12"]?.moments?.[0]?.id === "t4" && s.books.find((b) => b.id === "bTrip").tags[0] === "旅行" && s.entries.find((e) => e.date === "2026-11-10")?.title === "旅行第一天");
  check(`[${lang}] T7 没有重复`, pageIds(s).length === new Set(pageIds(s)).size);
  await closeSheet(page);
  // Video and audio play from the store after the restore (and a reload).
  await page.reload();
  await page.waitForSelector(".hero");
  const plays = await page.evaluate(async (F) => {
    const { MediaStore } = await import("./js/media.mjs");
    const m = new MediaStore();
    const out = {};
    for (const [k, tag] of [["vid", "video"], ["aud", "audio"]]) {
      const url = await m.url(F[k], "v211");
      const el = document.createElement(tag);
      el.muted = true;
      el.src = url;
      out[k] = await new Promise((res) => {
        el.onloadedmetadata = () => res(el.duration > 0);
        el.onerror = () => res(false);
        setTimeout(() => res(false), 5000);
      });
    }
    m.release("v211");
    return out;
  }, F);
  check(`[${lang}] T7 恢复后视频、录音可以播放`, plays.vid && plays.aud, JSON.stringify(plays));
  await SS.openBookPage(page, "bTrip");
  await wait(page, 500);
  check(`[${lang}] T7 书本页显示 6 页`, L(/6 页/, /6 pages/).test(await page.locator("#app").innerText()));

  // ---- T8. A page from 管理页面与顺序, then its journal; restore the page.
  await menuOf(page, "bTrip");
  await page.locator('#choose-dialog [data-action="pm-open"]').click();
  await page.waitForSelector('[data-action="pm-select"]');
  await page.locator('.pm-sub [data-action="pm-select"]').click();
  await page.locator('[data-action="pm-pick"][data-key="2026-11-11|t3"]').click();
  await page.locator('[data-action="pm-delete"]').click();
  const ask8 = await confirmOk(page);
  check(`[${lang}] T8 删除页面的确认提到最近删除`, new RegExp(L("最近删除", "Recently Deleted")).test(ask8), ask8);
  await page.locator('[data-action="pm-done"]').click().catch(() => {});
  await wait(page, 400);
  s = await read(page);
  const t3Item = trashItems(s).find((x) => x.kind === "page" && x.pages?.[0]?.entry?.id === "t3");
  check(`[${lang}] T8 这一页进了最近删除`, t3Item && !pageIds(s).includes("t3"));
  // Now the journal itself.
  await menuOf(page, "bTrip");
  await page.locator('#choose-dialog [data-action="book-delete"]').click();
  await page.locator('#choose-dialog [data-action="book-trash"]').click();
  await wait(page, 500);
  await openTrashFromSettings(page);
  rows = await trashRows(page);
  const t3Row = rows.find((r) => r.id === t3Item.id);
  check(`[${lang}] T8 页面一项写着「页面」和它所在的书`, t3Row && L(/页面/, /Page/).test(t3Row.text), t3Row?.text);
  await page.locator(`.trash-sheet [data-action="trash-restore"][data-id="${t3Item.id}"]`).click();
  await page.waitForSelector("#confirm-dialog[open]", { timeout: 4000 }).catch(() => {});
  const ask8b = await page.locator("#confirm-message").innerText();
  check(`[${lang}] T8 原书也在最近删除：问要不要一起恢复`, ask8b.includes(LONG.slice(0, 6)), ask8b);
  await confirmCancel(page); // → pick another journal
  await page.waitForSelector('#choose-dialog[open] .book-pick[data-kind="restore"]');
  await shot(page, `${lang}-5-restore-where`);
  await page.locator('.book-pick [data-action="book-pick"][data-book="bKeep"]').click();
  await wait(page, 700);
  s = await read(page);
  const t3Day = s.entries.find((e) => (e.moments || []).some((m) => m.id === "t3"));
  check(`[${lang}] T8 页面恢复到「日常小事」，原书仍在最近删除`, t3Day && t3Day.moments.find((m) => m.id === "t3").bookId === "bKeep" && !s.books.some((b) => b.id === "bTrip"), JSON.stringify(t3Day?.moments?.map((m) => m.bookId)));
  rows = await trashRows(page);
  const tripRow2 = rows.find((r) => r.title === LONG);
  await page.locator(`.trash-sheet [data-action="trash-restore"][data-id="${tripRow2.id}"]`).click();
  await wait(page, 700);
  s = await read(page);
  check(`[${lang}] T8 之后恢复原书：不会把那一页拿回去`, s.books.some((b) => b.id === "bTrip") && s.entries.flatMap((e) => e.moments || []).filter((m) => m.id === "t3").length === 1 && s.entries.flatMap((e) => e.moments || []).find((m) => m.id === "t3").bookId === "bKeep");
  await closeSheet(page);

  // ---- T9. Batch move (管理页面与顺序 → 移到其他手帐 → a new journal).
  await menuOf(page, "bKeep");
  await page.locator('#choose-dialog [data-action="pm-open"]').click();
  await page.waitForSelector('.pm-sub [data-action="pm-select"]');
  await page.locator('.pm-sub [data-action="pm-select"]').click();
  await page.locator('[data-action="pm-pick"][data-key="2026-11-05|v1"]').click();
  await page.locator('[data-action="pm-pick"][data-key="2026-11-05|v2"]').click();
  await page.locator('[data-action="pm-tobook"]').click();
  await page.waitForSelector('#choose-dialog[open] .book-pick[data-kind="pm-move"]');
  await page.locator('.book-pick [data-action="book-pick-new"]').click();
  await page.waitForSelector("#form-dialog[open]");
  await page.locator('#form-dialog input[name="title"]').fill(L("新家", "New home"));
  await page.locator('#form-dialog button[type="submit"]').first().click();
  await page.waitForFunction(() => !document.querySelector("#form-dialog[open]"), null, { timeout: 10000 });
  await wait(page, 600);
  s = await read(page);
  const home = s.books.find((b) => b.title === L("新家", "New home"));
  check(`[${lang}] T9 选中的 2 页一起移到新建的手帐`, home && JSON.stringify(await visibleKeys(page, home.id)) === '["2026-11-05|v1","2026-11-05|v2"]', JSON.stringify(home && (await visibleKeys(page, home.id))));
  check(`[${lang}] T9 原手帐里没有它们了`, !(await visibleKeys(page, "bKeep")).some((k) => /v1|v2/.test(k)));
  await page.locator('[data-action="pm-done"]').click().catch(() => {});
  await wait(page, 300);

  // ---- T10. 永久删除 (two questions); shared files stay.
  await menuOf(page, "bTrip");
  await page.locator('#choose-dialog [data-action="book-delete"]').click();
  await page.locator('#choose-dialog [data-action="book-forever"]').click();
  const f1 = await confirmOk(page);
  check(`[${lang}] T10 第一次确认：书名、内容、无法恢复`, f1.includes(LONG.slice(0, 6)) && L(/页/, /page/).test(f1) && L(/不能.*恢复/, /can't be restored/i).test(f1), f1);
  const f2 = await confirmOk(page);
  check(`[${lang}] T10 第二次确认`, f2.length > 0 && f2 !== f1, f2);
  await wait(page, 800);
  s = await read(page);
  const left = await mediaIds(page);
  check(`[${lang}] T10 书和它的页都不在了（最近删除里也没有）`, !s.books.some((b) => b.id === "bTrip") && !trashItems(s).some((x) => x.bookId === "bTrip") && !pageIds(s).some((id) => ["t1", "t2", "x2"].includes(id)));
  check(`[${lang}] T10 只有它自己用的文件被删除（照片、视频、封面）`, !left.includes(F.p1) && !left.includes(F.vid) && !left.includes(F.poster), JSON.stringify(left));
  check(`[${lang}] T10 别的手帐还在用的照片、录音保留`, left.includes(F.p2) && left.includes(F.aud), JSON.stringify(left));

  // ---- T11. 30 days.
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const ago = (d) => new Date(Date.now() - d * 86400000).toISOString();
    for (const x of s.trash) {
      if (x.bookId === "bLook") x.deletedAt = ago(31);
      if (x.bookId === "bMove") x.deletedAt = ago(29.2);
    }
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  });
  await page.reload();
  await page.waitForSelector(".hero");
  await wait(page, 600);
  s = await read(page);
  check(`[${lang}] T11 超过 30 天的一项在打开时清理`, !trashItems(s).some((x) => x.bookId === "bLook") && trashItems(s).some((x) => x.bookId === "bMove"));
  await openTrashFromSettings(page);
  rows = await trashRows(page);
  check(`[${lang}] T11 29 天前删除的显示「还可恢复 1 天」`, L(/还可恢复 1 天/, /1 day left/).test(rows.find((r) => r.title === "搬走的本")?.text || ""), JSON.stringify(rows.map((r) => r.text.replace(/\s+/g, " "))));

  // ---- T12. Batch restore, then 清空 (two questions).
  await page.locator('.trash-sheet [data-action="trash-select"]').click();
  await page.locator(".trash-sheet .tr-pick").first().click();
  await page.locator(".trash-sheet .tr-pick").nth(1).click();
  await shot(page, `${lang}-6-trash-select`);
  const chosen = await page.evaluate(() => [...document.querySelectorAll(".trash-sheet .tr-item.selected .tr-copy b")].map((b) => b.textContent));
  await page.locator('.trash-sheet [data-action="trash-restore-chosen"]').click();
  await wait(page, 700);
  s = await read(page);
  check(`[${lang}] T12 批量恢复两本`, chosen.length === 2 && chosen.every((title) => s.books.some((b) => b.title === title)), JSON.stringify(chosen));
  // Two more into the trash, then empty it.
  await closeSheet(page);
  for (const id of ["bEmpty", "bMove"]) {
    if (!s.books.some((b) => b.id === id)) continue;
    await menuOf(page, id);
    await page.locator('#choose-dialog [data-action="book-delete"]').click();
    await confirmOk(page);
  }
  await openTrashFromSettings(page);
  await page.locator('.trash-sheet [data-action="trash-empty"]').click();
  await confirmOk(page);
  await confirmOk(page);
  await wait(page, 600);
  s = await read(page);
  check(`[${lang}] T12 清空（两次确认）：最近删除没有了`, !trashItems(s).length && (await page.locator(".trash-sheet .tr-none").count()) === 1);
  check(`[${lang}] T12 留下的手帐一页没少`, ["k1", "k2", "x1", "t3", "v1", "v2", "f1"].every((id) => pageIds(s).includes(id)), JSON.stringify(pageIds(s)));
  await closeSheet(page);

  check(`[${lang}] E 没有页面错误`, !errors.length, errors.join(" | "));
  check(`[${lang}] E 没有系统弹窗（alert/confirm/prompt）`, !dialogs.length, JSON.stringify(dialogs));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    for (const lang of ["zh", "en"]) await run(browser, lang);
  } catch (error) {
    failures.push(String(error?.stack || error));
    console.log(error);
  } finally {
    await browser.close();
  }
  console.log(`\nv211: ${passed} checks passed${failures.length ? `, ${failures.length} failed` : ""}`);
  process.exit(failures.length ? 1 : 0);
})();
