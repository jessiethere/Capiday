// V10.97 · Memory Studio (回忆工坊) acceptance, part 2 — Chromium with synthetic
// media (tests/memory-fixtures.py; videos are VP9 MP4s with a capture time in
// the header), not an iPhone:
//  C. Photos and videos → video pages play in the full-screen Reader.
//  E. Cancel mid-import → nothing made, no file left behind. The app closed
//     mid-import → its files are removed the next time it opens.
//  G. 不要这本 (a draft) → the book, its pages, the days made for it and its files go.
//  H. A day that already has a page and an unsaved draft → both keep theirs and get the new pages.
//  I. Leaving the preview keeps the draft book; Memory Studio offers to continue it.
//  K. The iPhone app's photo library (a stand-in shell): one pick of photos and
//     videos, "n / total" while copying, an item iCloud could not give is counted.
const { chromium } = require("playwright");
require("./signed-in.cjs")(chromium);
const SS = require("./signed-in.cjs");
const H = require("./memory-helpers.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";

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
const go = (page, action, data = {}) =>
  page.evaluate(
    ({ action, data }) => {
      const b = document.createElement("button");
      b.dataset.action = action;
      Object.assign(b.dataset, data);
      b.id = "go-" + Math.random().toString(36).slice(2);
      document.body.append(b);
      b.click();
      b.remove();
    },
    { action, data },
  );

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const fresh = async ({ shell = false } = {}) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "zh-CN" });
    await context.addInitScript(() => {
      if (localStorage.getItem("v202.boot") === null) {
        localStorage.setItem("v202.boot", "1");
        localStorage.setItem("little-days.with-samples", "0");
        localStorage.setItem("little-days.language", "zh-CN");
      }
    });
    if (shell)
      await context.addInitScript(() => {
        window.__picks = [];
        window.capidayFiles = { ...(window.capidayFiles || {}), photos: true };
        window.webkit = { messageHandlers: { littleDaysPhotos: { postMessage: (m) => window.__picks.push(m) }, littleDaysHaptics: { postMessage() {} } } };
      });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => {
      errors.push("system dialog: " + d.message());
      d.dismiss();
    });
    await page.goto(base);
    await page.waitForSelector(".hero");
    await SS.touchStore(page);
    return { context, page, errors };
  };
  const mixed = H.makeTrip("mixed", { days: [["2026-11-23", 5], ["2026-11-24", 4]], videos: [["2026-11-24T15:30:00", "portrait"], ["2026-11-23T11:00:00", "landscape"]] });
  const many = H.makeTrip("many", { days: [["2026-10-10", 40], ["2026-10-11", 40]] });
  const small = H.makeTrip("small", { days: [["2026-11-20", 6]] });
  try {
    // ------------------------------------------------ C · photos and videos
    {
      const { context, page, errors } = await fresh();
      await H.openStudio(page);
      await H.pickFiles(page, mixed);
      const [book] = await H.readBooks(page);
      const vpages = book.pages.filter((p) => p.videos);
      check("C 9 张照片 + 2 段视频 → 视频各占一页，照片全部在", vpages.length === 2 && vpages.every((p) => p.videos === 1 && p.photos.length === 0) && book.pages.flatMap((p) => p.photos).length === 9);
      check("C 视频按拍摄时间放在对的那天（11:00 在 23 日，15:30 在 24 日）", vpages.map((p) => p.date).sort().join(",") === "2026-11-23,2026-11-24");
      check("C 视频有封面画面（从视频里取的一帧）和文件", vpages.every((p) => p.clips.every((c) => c.kind === "video" && /^media:/.test(c.source) && /^media:/.test(c.poster))));
      const stats = await page.locator(".mem-stats").innerText();
      check("C 预览写着 2 段视频", stats.includes("2 段视频"), stats);
      const target = vpages[0];
      await go(page, "memory-page", { date: target.date, moment: target.id });
      await page.waitForSelector("#choose-dialog[open]");
      await page.locator('#choose-dialog [data-action="memory-page-read"]').tap();
      await page.waitForTimeout(1200);
      const played = await page.evaluate(async () => {
        const v = document.querySelector("#app video");
        if (!v) return { video: false };
        // As a tap on ▶ would: the Reader loads the clip on demand.
        const play = document.querySelector('#app [data-action="play-clip"], #app .layer-play, #app .video-play, #app video + button');
        if (play) play.click();
        await new Promise((r) => setTimeout(r, 800));
        try {
          if (v.paused) await v.play();
        } catch {}
        await new Promise((r) => setTimeout(r, 1200));
        return { video: true, src: Boolean(v.currentSrc || v.src), time: v.currentTime, error: v.error?.code || 0 };
      });
      check("C 视频在全屏 Reader 里可以播放", played.video && played.src && played.time > 0.2 && !played.error, JSON.stringify(played));
      check("C · 没有页面错误或系统弹窗", errors.length === 0, errors.join(" | "));
      await context.close();
    }
    // ------------------------------------------------ E · cancel mid-import; closed mid-import
    {
      const { context, page, errors } = await fresh();
      const baseline = await H.mediaCount(page);
      await H.openStudio(page);
      // A slower phone: the import takes long enough to be cancelled half way.
      const cdp = await context.newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 12 });
      await H.pickFiles(page, many, { wait: false });
      await page.waitForFunction(() => /正在整理 ([3-9]|\d\d) \//.test(document.querySelector(".mem-progress")?.textContent || ""), null, { timeout: 60000 });
      await page.evaluate(() => document.querySelector('[data-action="memory-cancel"]').click());
      await page.waitForSelector(".mem-start", { timeout: 30000 });
      const books = await H.readBooks(page);
      await page.waitForTimeout(300);
      const after = await H.mediaCount(page);
      check("E 导入中途取消：回到开始页，没有做出半本书", books.length === 0 && (await page.locator("#toast").innerText()).includes("已取消"));
      check("E 取消后没有留下孤立的照片文件", after === baseline, `${baseline} → ${after}`);
      check("E 取消后日历上没有多出空日子", (await page.evaluate(() => (JSON.parse(localStorage.getItem("little-days.v1")).entries || []).filter((e) => e.date.startsWith("2026-10-1")).length)) === 0);
      // Closed mid-import: reload while it runs.
      await H.pickFiles(page, many, { wait: false });
      await page.waitForFunction(() => /正在整理 ([5-9]|\d\d) \//.test(document.querySelector(".mem-progress")?.textContent || ""), null, { timeout: 60000 });
      const during = await H.mediaCount(page);
      const pending = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.memory-import") || "null")?.ids?.length || 0);
      // The app is closed (the page goes away mid-import) and opened again.
      await page.close({ runBeforeUnload: false });
      const again = await context.newPage();
      again.on("pageerror", (e) => errors.push(e.message));
      await again.goto(base);
      await again.waitForSelector(".hero", { timeout: 60000 });
      await again.waitForFunction(() => localStorage.getItem("little-days.memory-import") === null, null, { timeout: 15000 });
      await again.waitForTimeout(300);
      const cleaned = await H.mediaCount(again);
      check("E App 在导入中途被关掉：下次打开时把那次导入的文件清掉", pending > 0 && during > baseline && cleaned === baseline && (await H.readBooks(again)).length === 0, `${baseline} → ${during} (${pending} listed) → ${cleaned}`);
      check("E · 没有页面错误或系统弹窗", errors.length === 0, errors.join(" | "));
      await context.close();
    }
    // ------------------------------------------------ H · a day with a page and an unsaved draft; G · discard
    {
      const { context, page, errors } = await fresh();
      // 20 Nov already has my own page (saved) and an unsaved draft with a second page.
      await page.evaluate(() => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        const book = s.books[0].id;
        const L = (id, text) => ({ id, kind: "text", text, x: 50, y: 40, scale: 1, rotation: 0 });
        const entry = { id: "e-1120", date: "2026-11-20", title: "", body: "", bookId: book, layers: [], media: [], moments: [{ id: "m-mine", title: "我自己的一页", body: "", layers: [L("l1", "早上去了湖边")], media: [], bookId: book, createdAt: "2026-11-20T09:00:00.000Z" }], createdAt: "2026-11-20T09:00:00.000Z" };
        s.entries.push(entry);
        s.drafts = s.drafts || {};
        s.drafts["2026-11-20"] = { ...structuredClone(entry), moments: [...structuredClone(entry.moments), { id: "m-draft", title: "还没保存的一页", body: "", layers: [], media: [], bookId: book }] };
        localStorage.setItem("little-days.v1", JSON.stringify(s));
      });
      await page.reload();
      await page.waitForSelector(".hero");
      const baseline = await H.mediaCount(page);
      await H.openStudio(page);
      await H.pickFiles(page, small);
      const [book] = await H.readBooks(page);
      const state = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
      const day = state.entries.find((e) => e.date === "2026-11-20");
      const draft = state.drafts["2026-11-20"];
      check("H 那天原来的页面还在，回忆书的页面加在后面", day.moments[0].id === "m-mine" && day.moments.slice(1).every((m) => m.bookId === book.id) && day.moments.length === 1 + book.pages.length);
      check("H 那天没保存的草稿也有这些新页面（打开那天不会把它们丢掉）", draft.moments.some((m) => m.id === "m-draft") && draft.moments.filter((m) => m.bookId === book.id).length === book.pages.length);
      check("H 已有的日子不算回忆书新建的日子", !(book.memory.newDays || []).includes("2026-11-20"));
      // Open that day in the editor and save it: the memory pages stay.
      await go(page, "memory-page-edit", { date: "2026-11-20", moment: book.pages[0].id });
      await page.waitForSelector("#phone.in-studio, .studio-stage", { timeout: 10000 });
      await SS.leaveStudio(page);
      await page.waitForTimeout(500);
      const kept = await page.evaluate((id) => JSON.parse(localStorage.getItem("little-days.v1")).entries.find((e) => e.date === "2026-11-20").moments.filter((m) => m.bookId === id).length, book.id);
      check("H 在编辑器里打开那天再离开（自动保存）：回忆书的页面都还在", kept === book.pages.length, `${kept} / ${book.pages.length}`);
      // G · Round 11 (QA-R10-2): the book is made only on 创建这本手帐; before
      // that, 不导入了 on the import draft leaves the journal as it was.
      const journal = () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem("little-days.v1")); return JSON.stringify([s.books, s.entries, s.drafts]); });
      const draftKV = () => page.evaluate(() => new Promise((resolve) => { const r = indexedDB.open("little-days-meta"); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("little-days.import-draft"); q.onsuccess = () => { r.result.close(); resolve(typeof q.result === "string" ? JSON.parse(q.result) : null); }; }; }));
      const j0 = await journal();
      const m0 = await H.mediaCount(page);
      await H.openStudio(page);
      await H.pickFiles(page, mixed, { confirm: false });
      check("G 预览（草稿）时还没有做出书：书、日子、草稿都没变；导入的文件先留着", (await journal()) === j0 && (await H.mediaCount(page)) > m0 && !!(await draftKV()));
      await page.locator('.mem-new [data-action="memory-append-cancel"]').tap();
      await page.waitForSelector("#confirm-dialog[open]");
      check("G 不导入了：先确认，说清楚手帐不会有任何改动", /手帐不会有任何改动/.test(await page.locator("#confirm-message").innerText()));
      await page.locator("#confirm-ok").click();
      await page.waitForSelector(".mem-start");
      await page.waitForTimeout(400);
      const gone = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
      check("G 书架、我自己的页面和草稿原样保留（上面那本也还在）", (await journal()) === j0 && gone.books.some((b) => b.id === book.id));
      check("G 不留空白日子（11-23、11-24 没有出现）", !gone.entries.some((e) => ["2026-11-23", "2026-11-24"].includes(e.date)));
      check("G 为这次导入的照片、视频和封面帧都删掉了，草稿也没了", (await H.mediaCount(page)) === m0 && !(await draftKV()), `${m0} → ${await H.mediaCount(page)}`);
      check("G/H · 没有页面错误或系统弹窗", errors.length === 0, errors.join(" | "));
      await context.close();
    }
    // ------------------------------------------------ I · leave the preview, come back
    {
      const { context, page, errors } = await fresh();
      await H.openStudio(page);
      // Round 11 (QA-R10-2): leaving the preview keeps it as the import draft
      // (on this device; no book yet); 继续整理 brings it back.
      await H.pickFiles(page, small, { confirm: false });
      const title0 = await page.locator("[data-draft-title]").inputValue();
      await page.locator('.mem-new [data-action="memory-close"]').tap();
      await page.waitForTimeout(300);
      check("I 离开预览：存成这台设备上的草稿（还没有书），有一句说明", (await page.locator("#toast").innerText()).includes("多日导入") && (await H.readBooks(page)).length === 0);
      await page.locator('.memory-pill[data-action="memory-new"]').tap();
      await page.waitForSelector(".mem-start");
      const resume = page.locator('.mem-draft-resume [data-action="memory-draft-open"]');
      check("I 多日导入开始页：可以「继续整理」上次的导入", (await resume.count()) === 1);
      await resume.tap();
      await page.waitForSelector(".mem-new");
      check("I 继续整理：回到同一次导入的预览", (await page.locator("[data-draft-title]").inputValue()) === title0 && !!title0);
      // The title can be changed before the book is made.
      await page.locator("[data-draft-title]").fill("湖边的周末");
      await page.locator("[data-draft-title]").blur();
      await page.waitForTimeout(300);
      await H.confirmNewBook(page);
      await H.dismissStoryInvite(page);
      const [book] = await H.readBooks(page);
      check("I 书名可以直接改", book?.title === "湖边的周末" && (await page.locator("[data-memory-title]").inputValue()) === "湖边的周末");
      // The look of the whole book.
      await page.locator('.mem-styles [data-style="cozy"]').tap();
      await page.waitForTimeout(400);
      const looks = await page.evaluate((id) => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        return s.entries.flatMap((e) => e.moments || []).filter((m) => m.bookId === id).map((m) => m.layoutStyle);
      }, book.id);
      check("I 换整体风格：整本书的页面一起换", looks.length && looks.every((s) => s === "cozy"), looks.join(","));
      check("I · 没有页面错误或系统弹窗", errors.length === 0, errors.join(" | "));
      await context.close();
    }
    // ------------------------------------------------ K · the iPhone app's photo library (stand-in)
    {
      const { context, page, errors } = await fresh({ shell: true });
      await H.openStudio(page);
      await page.locator('[data-action="memory-pick"]').tap();
      await page.waitForFunction(() => window.__picks.length === 1);
      const req = await page.evaluate(() => window.__picks[0]);
      check("K App 里：直接打开系统相册，照片和视频一起选、不限张数", req.type === "pick" && req.media === "all" && req.limit === 0, JSON.stringify(req));
      check("K 不会再弹出系统的「照片图库 / 拍照 / 选取文件」菜单", !(await page.evaluate(() => document.querySelector("#memory-input")?.matches(":focus"))));
      await page.evaluate((id) => window.capidayPhotosProgress({ id, done: 3, total: 6 }), req.id);
      check("K 从相册取文件时显示进度（iCloud 的会先下载）", (await page.locator(".mem-progress").innerText()).includes("3 / 6"));
      const bytes = require("node:fs").readFileSync(small[0]).toString("base64");
      await page.evaluate(
        ({ id, b64 }) => {
          const data = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
          const files = Array.from({ length: 5 }, (_, i) => ({ url: URL.createObjectURL(new Blob([data.slice()], { type: "image/jpeg" })), name: `IMG_${i}.JPG`, type: "image/jpeg" }));
          // The same picture five times with the same name would be one file; give each its own name and size.
          files.forEach((f, i) => (f.name = `IMG_${i}.JPG`));
          window.capidayPhotosPicked({ id, ok: true, files, missing: 1 });
        },
        { id: req.id, b64: bytes },
      );
      await page.waitForSelector(".mem-review", { timeout: 30000 });
      const notes = await page.locator(".mem-notes").innerText();
      check("K 有 1 个文件没能从 iCloud 取下来：照样做好这本书，并说明一句", notes.includes("1 个文件没能从 iCloud 取下来"), notes);
      check("K 用完后告诉 App 清掉临时文件", await page.evaluate((id) => window.__picks.some((m) => m.type === "done" && m.id === id), req.id));
      check("K · 没有页面错误或系统弹窗", errors.length === 0, errors.join(" | "));
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\nv202: ${passed} passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
