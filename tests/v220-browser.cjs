// V10.115 · QA round 2 (four persona testers + QA, 2026-12-04). Chromium,
// emulated phones, synthetic data only — not a real iPhone.
//  A  CAP-065 reopened · a 写一句 longer than 8 pages keeps every word, the
//     pages after the first carry on (no time line again)
//  B  CAP-087 · pasting more than a box holds says how much did not fit
//  C  CAP-081 · Studio changes not put away: Home 继续创作, 全部草稿, search;
//     继续编辑 opens the changed page
//  D  CAP-085 / CAP-102 · a blank day opens on 「12月1日 · 第 1 页」; 完成 with
//     nothing keeps the page; words written are a real page (not the cover)
//  E  CAP-082 / CAP-101 · A+ on a 写一句 page → 接到下一页 → no word lost,
//     one 撤销 goes back
//  F  CAP-077 · a 珍藏 PDF with a share sheet that never answers: the App is
//     not stuck afterwards
//  G  CAP-079 / CAP-067 · 页面信息 → this page's date moves the page; in a
//     custom order a re-dated page goes with its new day, list refreshed
//  H  CAP-093 · the drawing board has the page's shape on an SE
//  I  CAP-094 · 最近删除: 恢复 and 永久删除 apart, both 44 pt
//  J  CAP-092 · videos picked where photos are asked for are named as videos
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
const read = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1") || "null"));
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
const squash = (s) => String(s || "").replace(/\s+/g, "");
const toastText = (page) => page.evaluate(() => [...document.querySelectorAll("#toast, .toast, [role=status]")].map((x) => x.innerText).join(" "));
const PARA = "地铁二号线，早上八点四十。车厢里一半的人在刷短视频，另一半闭着眼睛假装自己还在床上。我对面站着一个穿灰色 hoodie 的男生，耳机里漏出来的是 Lo-fi，节奏刚好和列车晃动的频率对上。";
const now = () => new Date().toISOString();

async function boot(browser, { lang = "zh-CN", width = 390, height = 844, seed = null, init = null } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript((l) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    localStorage.setItem("little-days.language", l);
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
async function pickBook(page, bookId = "daily") {
  await wait(page, 500);
  const choice = page.locator(`#choose-dialog[open] .bp-book[data-book="${bookId}"]`);
  if (await choice.count()) {
    await choice.first().click();
    await wait(page, 500);
  }
}
async function confirmAsk(page) {
  await page.waitForSelector("#confirm-dialog[open] #confirm-ok", { timeout: 4000 }).catch(() => {});
  const ok = page.locator("#confirm-dialog[open] #confirm-ok");
  if (await ok.count()) await ok.click();
  await wait(page, 500);
}
const ownDays = (s) => s.entries.filter((e) => !e.isDemo);

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    // ---------- A · more than 8 pages of words ----------
    {
      const { context, page, errors } = await boot(browser);
      const long = Array(40).fill(PARA).join("\n").slice(0, 3900);
      await fire(page, "today-write");
      await page.waitForSelector("#jot-text");
      await page.fill("#jot-text", long);
      await page.click('[data-action="jot-save"]');
      await pickBook(page);
      await page.waitForSelector(".reader", { timeout: 15000 });
      await wait(page, 600);
      const pages = ownDays(await read(page)).flatMap((e) => e.moments || []);
      check(`A: 3,900 characters make more than 8 pages (${pages.length})`, pages.length > 8);
      check("A: every word kept, in order", squash(pages.map((m) => m.title).join("")) === squash(long));
      check("A: the pages after the first carry on the words (wordsFrom chain)", pages.slice(1).every((m, i) => m.wordsFrom === pages[i].id));
      // Round 10 (phase C): a 随手写 page shows its day as the date tag at the
      // bottom (the shared layout), no longer a time line at the top.
      check("A: no time line repeated on the pages after the first; the first shows its day (date tag)", pages.slice(1).every((m) => !(m.layers || []).some((l) => l.bind === "time")) && ((pages[0].layers || []).some((l) => l.bind === "time") || ((pages[0].layers || []).some((l) => l.bind === "date") && pages[0].captureDate)));
      check("A: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
    // ---------- B · pasting too much ----------
    {
      const { context, page, errors } = await boot(browser);
      await fire(page, "today-write");
      await page.waitForSelector("#jot-text");
      await page.locator("#jot-text").focus();
      // Round 7 (2026-12-07) · changed with the Founder's rule of 2026-12-07:
      // 「对于超过4000字的粘贴或输入，优先在输入阶段明确阻止超限，不能先让用户认为内容已经被
      // 接受，再通过提示解释内容被截断。」 The old check was
      //   "pasting 5,000 characters into 4,000 says 1,000 did not fit" (a toast
      //   AFTER 4,000 went in). Now a paste that does not fit is asked about
      //   BEFORE anything goes in. A real paste fires `paste` and then
      //   `beforeinput` (insertFromPaste); both are sent here, in that order.
      // Not loosened: the numbers (5,000 / 4,000) must still be said, and the
      // box must stay empty until the person chooses; 先不放 leaves it empty.
      await page.evaluate((text) => {
        const el = document.querySelector("#jot-text");
        const data = new DataTransfer();
        data.setData("text/plain", text);
        const go = el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
        if (go) el.dispatchEvent(new InputEvent("beforeinput", { inputType: "insertFromPaste", dataTransfer: data, bubbles: true, cancelable: true }));
      }, "字".repeat(5000));
      await wait(page, 400);
      const asked = (await page.locator("#confirm-dialog[open]").count()) ? await page.locator("#confirm-message").innerText() : "";
      const before = await page.locator("#jot-text").inputValue();
      check("B: pasting 5,000 characters into 4,000 is asked about first (5,000 / 4,000 named, nothing in yet)", /5,?000/.test(asked) && /4,?000/.test(asked) && before === "", `${asked} | in the box: ${before.length}`);
      await page.locator("#confirm-cancel").click();
      await wait(page, 400);
      check("B: 先不放 puts nothing in", (await page.locator("#jot-text").inputValue()) === "");
      check("B: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
    // ---------- C · Studio changes not put away ----------
    {
      const { context, page, errors } = await boot(browser, {
        seed: new Function(`
          const s = JSON.parse(localStorage.getItem("little-days.v1"));
          const at = new Date().toISOString();
          const mk = (id, title) => ({ id, time: "21:00", title, body: "", layers: [], media: [], layoutTemplate: "text", createdAt: at });
          const e = { id: "e1", date: "2026-12-03", title: "", body: "", mood: "", bookId: "daily", photo: "", template: "cute", font: "serif", layers: [], media: [], fieldValues: {}, moments: [mk("p1", "第一页"), mk("p2", "第二页"), mk("p3", "第三页")], isDemo: false, status: "completed", visibility: "private", updatedAt: at };
          s.entries.push(e);
          const dr = JSON.parse(JSON.stringify(e));
          dr.moments[2].title = "周五的碎碎念";
          dr.moments[2].body = "Norah 的歌一直在循环。";
          s.drafts["2026-12-03"] = dr;
          localStorage.setItem("little-days.v1", JSON.stringify(s));
          localStorage.setItem("little-days.draft-page", JSON.stringify({ date: "2026-12-03", moment: "p1" }));
        `),
      });
      await wait(page, 500);
      const home = await page.evaluate(() => document.querySelector(".home-drafts")?.innerText || "");
      check("C: Home 继续创作 shows the Studio change", /周五的碎碎念/.test(home) && /全部草稿 · 1/.test(home), home);
      await fire(page, "jotdrafts-open");
      await wait(page, 400);
      const list = await page.evaluate(() => document.querySelector(".drafts-sheet")?.innerText || "");
      check("C: 全部草稿 lists it with 继续编辑", /周五的碎碎念/.test(list) && /继续编辑/.test(list), list);
      await fire(page, "choose-close");
      await fire(page, "open-search");
      await page.waitForSelector("[data-search-input]");
      await page.fill("[data-search-input]", "碎碎念");
      await wait(page, 500);
      const hit = page.locator('#search-results .search-hit[data-action="draft-continue"]');
      check("C: search finds it, marked 草稿", (await hit.count()) === 1 && /草稿/.test(await hit.first().innerText()));
      await hit.first().click();
      await wait(page, 800);
      const head = await page.evaluate(() => document.querySelector("#journal-canvas .canvas-title")?.innerText || "");
      check("C: opening it shows the changed page (not the first)", head === "周五的碎碎念", head);
      check("C: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
    // ---------- D · a blank day ----------
    {
      const { context, page, errors } = await boot(browser);
      await fire(page, "edit-date", { date: "2026-12-01" });
      await wait(page, 800);
      const top = await page.evaluate(() => document.querySelector(".studio-head, .editor-top, header")?.innerText || "");
      check("D: a blank day opens on 「12月1日 · 第 1 页」, not 封面", /12月1日/.test(top) && /第 1 页/.test(top) && !/封面/.test(top), top);
      await fire(page, "save-entry");
      await wait(page, 500);
      const said = await toastText(page);
      const still = await page.evaluate(() => Boolean(document.querySelector("#journal-canvas")));
      check("D: 完成 with nothing written says so and keeps the page (no template)", /先留下一张照片/.test(said) && still && !(await page.locator("#journal-canvas .photo-layer").count()), said);
      const words = "补记一下：那天下午去了图书馆，借了两本书，回来路上买了烤红薯，很甜。晚上早早睡了。";
      await page.locator("#journal-canvas .canvas-body").click();
      await page.keyboard.type(words);
      await wait(page, 400);
      await fire(page, "save-entry");
      await wait(page, 1200);
      const s = await read(page);
      const e = s.entries.find((x) => x.date === "2026-12-01");
      check("D: the words are a page of 12月1日 (a moment), not the cover", e && (e.moments || []).length === 1 && squash(e.moments[0].body).includes(squash(words)) && !String(e.body || "").trim(), JSON.stringify(e && { body: e.body, m: (e.moments || []).map((m) => m.body) }));
      check("D: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
    // ---------- E · A+ on a 写一句 page ----------
    {
      const { context, page, errors } = await boot(browser);
      const long = Array(6).fill(PARA).join("\n");
      await fire(page, "today-write");
      await page.waitForSelector("#jot-text");
      await page.fill("#jot-text", long);
      await page.click('[data-action="jot-save"]');
      await pickBook(page);
      await page.waitForSelector(".reader", { timeout: 15000 });
      let e = ownDays(await read(page)).find((x) => x.moments?.length);
      const before = e.moments.length;
      await fire(page, "read-edit", { date: e.date, moment: e.moments[0].id });
      await wait(page, 800);
      await page.locator('#journal-canvas .layer-text[data-bind="title"]').first().click();
      await wait(page, 300);
      const fontTool = page.locator('button:has-text("字体"):visible').first();
      if (await fontTool.count()) await fontTool.click();
      await wait(page, 300);
      for (let i = 0; i < 4; i++) {
        const plus = page.locator('[data-type-size="2"]:visible').first();
        if (await plus.count()) await plus.click();
        await wait(page, 200);
      }
      await wait(page, 600);
      check("E: A+ that pushes the words off the paper offers 接到下一页", (await page.locator(".words-over").count()) === 1);
      await page.locator(".words-over").click();
      await wait(page, 1800);
      const undoOn = await page.evaluate(() => !document.querySelector('[data-action="undo"]')?.disabled);
      check("E: 撤销 is there right after", undoOn);
      await fire(page, "save-entry");
      await wait(page, 1200);
      e = ownDays(await read(page)).find((x) => x.moments?.length);
      check(`E: no word lost (${before} → ${e.moments.length} pages)`, squash(e.moments.map((m) => m.title).join("")) === squash(long) && e.moments.length >= before);
      check("E: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
    // ---------- F · PDF with a share sheet that never answers ----------
    {
      const { context, page, errors } = await boot(browser, {
        init: () => {
          Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true });
          Object.defineProperty(navigator, "share", { value: () => new Promise(() => {}), configurable: true });
        },
        seed: new Function(`
          const s = JSON.parse(localStorage.getItem("little-days.v1"));
          const at = new Date().toISOString();
          const mk = (id, title) => ({ id, time: "10:00", title, body: "一页字。", layers: [], media: [], layoutTemplate: "text", createdAt: at });
          s.entries.push({ id: "e1", date: "2026-11-20", title: "", body: "", mood: "", bookId: "daily", photo: "", template: "cute", font: "serif", layers: [], media: [], fieldValues: {}, moments: [mk("p1", "一"), mk("p2", "二")], isDemo: false, status: "completed", visibility: "private", updatedAt: at });
          localStorage.setItem("little-days.v1", JSON.stringify(s));
        `),
      });
      await fire(page, "book-share", { book: "daily" });
      await page.waitForSelector('#choose-dialog .cs-out[data-out="pdf"]');
      await page.locator('#choose-dialog .cs-out[data-out="pdf"]').click();
      await page.locator('#choose-dialog [data-action="share-pdf"]').click();
      await wait(page, 6000);
      await fire(page, "nav", { page: "calendar" });
      await wait(page, 600);
      const where = await page.evaluate(() => document.querySelector("#navigation .nav-item.active")?.className || "");
      const said = await toastText(page);
      check("F: after the PDF the App moves on (not stuck on 媒体正在保存)", /calendar/.test(where) && !/媒体正在保存/.test(said), `${where} | ${said}`);
      check("F: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
    // ---------- G · page date from the Studio; custom order ----------
    {
      const { context, page, errors } = await boot(browser, {
        seed: new Function(`
          const s = JSON.parse(localStorage.getItem("little-days.v1"));
          const at = new Date().toISOString();
          const mk = (id, title, time) => ({ id, time, title, body: title + "的字。", layers: [], media: [], layoutTemplate: "text", createdAt: at });
          const day = (date, ms) => ({ id: "e" + date, date, title: "", body: "", mood: "", bookId: "daily", photo: "", template: "cute", font: "serif", layers: [], media: [], fieldValues: {}, moments: ms, isDemo: false, status: "completed", visibility: "private", updatedAt: at });
          s.entries.push(day("2026-11-19", [mk("a", "十九号", "09:00")]), day("2026-11-20", [mk("b", "二十号", "09:00")]), day("2026-11-22", [mk("c", "二十二号", "09:00")]));
          const book = s.books.find((b) => b.id === "daily");
          book.pageOrder = "custom";
          book.customOrder = ["2026-11-22|c", "2026-11-19|a", "2026-11-20|b"];
          localStorage.setItem("little-days.v1", JSON.stringify(s));
        `),
      });
      // 页面信息 → this page's date (CAP-079)
      await fire(page, "read-edit", { date: "2026-11-20", moment: "b" });
      await wait(page, 800);
      await fire(page, "mood-open"); // More → 页面信息
      await page.waitForSelector("#editor-date", { timeout: 4000 }).catch(() => {});
      await page.evaluate(() => {
        const input = document.querySelector("#editor-date");
        if (!input) return;
        input.value = "2026-11-21";
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await confirmAsk(page);
      await wait(page, 800);
      let s = await read(page);
      const moved = s.entries.find((e) => e.date === "2026-11-21");
      check("G: 页面信息 → date moves the page to that day", moved && moved.moments.some((m) => m.id === "b" && m.dateSource === "user") && !s.entries.find((e) => e.date === "2026-11-20")?.moments?.some((m) => m.id === "b"));
      await fire(page, "save-entry");
      await wait(page, 800);
      // 管理页面 · custom order · 移到其他日期 (CAP-067 reopened)
      await fire(page, "pm-open", { book: "daily" });
      await page.waitForSelector("#page-manager[open]");
      await fire(page, "pm-select");
      await page.locator('#page-manager .pm-card[data-key="2026-11-22|c"] .pm-open').click();
      await fire(page, "pm-redate");
      await wait(page, 300);
      await page.evaluate(() => {
        const input = document.querySelector("#page-manager [data-pm-date]");
        input.value = "2026-11-18";
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await fire(page, "pm-redate-go");
      await wait(page, 600);
      const keys = await page.evaluate(() => [...document.querySelectorAll("#page-manager [data-pm-grid] .pm-card")].map((c) => c.dataset.key));
      check("G: a re-dated page in a custom order goes with its new day, at once", keys[0] === "2026-11-18|c", keys.join(" "));
      await fire(page, "pm-done");
      await wait(page, 500);
      s = await read(page);
      check("G: the saved order has it there too", s.books.find((b) => b.id === "daily").customOrder?.[0] === "2026-11-18|c", JSON.stringify(s.books.find((b) => b.id === "daily").customOrder));
      check("G: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
    // ---------- H · drawing board shape on an SE ----------
    {
      const { context, page, errors } = await boot(browser, { width: 375, height: 667 });
      await fire(page, "edit-date", { date: "2026-12-02" });
      await wait(page, 700);
      await fire(page, "draw-new");
      await page.waitForSelector("#draw-dialog[open] .draw-page", { timeout: 5000 }).catch(() => {});
      await wait(page, 400);
      const r = await page.evaluate(() => {
        const el = document.querySelector("#draw-dialog .draw-page");
        if (!el) return null;
        const b = el.getBoundingClientRect();
        return b.width / b.height;
      });
      check(`H: the drawing board is 4:5 like the page (${r && r.toFixed(3)})`, r && Math.abs(r - 0.8) < 0.02);
      check("H: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
    // ---------- I · 最近删除 ----------
    {
      const { context, page, errors } = await boot(browser, {
        seed: new Function(`
          const s = JSON.parse(localStorage.getItem("little-days.v1"));
          const at = new Date().toISOString();
          s.entries.push({ id: "e1", date: "2026-11-20", title: "", body: "", mood: "", bookId: "daily", photo: "", template: "cute", font: "serif", layers: [], media: [], fieldValues: {}, moments: [{ id: "p1", time: "10:00", title: "要删的一页", body: "字", layers: [], media: [], layoutTemplate: "text" }, { id: "p2", time: "11:00", title: "留下的一页", body: "字", layers: [], media: [], layoutTemplate: "text" }], isDemo: false, status: "completed", visibility: "private", updatedAt: at });
          localStorage.setItem("little-days.v1", JSON.stringify(s));
        `),
      });
      await fire(page, "pm-open", { book: "daily" });
      await page.waitForSelector("#page-manager[open]");
      await fire(page, "pm-select");
      await page.locator('#page-manager .pm-card[data-key="2026-11-20|p1"] .pm-open').click();
      await fire(page, "pm-delete");
      await confirmAsk(page);
      await page.evaluate(() => document.querySelector("#page-manager")?.open && document.querySelector("#page-manager").close());
      await fire(page, "trash-open");
      await page.waitForSelector(".trash-sheet .tr-item", { timeout: 5000 }).catch(() => {});
      const box = await page.evaluate(() => {
        const r = (sel) => document.querySelector(sel)?.getBoundingClientRect();
        const a = r('.trash-sheet [data-action="trash-restore"]'),
          b = r('.trash-sheet [data-action="trash-forever"]');
        return a && b ? { gap: b.left - a.right, ah: a.height, bh: b.height, same: Math.abs(a.top - b.top) < 4 } : null;
      });
      check("I: 恢复 and 永久删除 sit apart on one row, both 44 pt", box && box.same && box.gap >= 24 && box.ah >= 44 && box.bh >= 44, JSON.stringify(box));
      check("I: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
    // ---------- J · videos where photos are asked for ----------
    {
      const { context, page, errors } = await boot(browser);
      await fire(page, "today-write");
      await page.waitForSelector("#jot-text");
      const input = page.locator('input[type="file"][accept*="image"]').first();
      if (await input.count()) {
        await input.setInputFiles([{ name: "clip.mov", mimeType: "video/quicktime", buffer: Buffer.from([0, 0, 0, 20, 102, 116, 121, 112]) }]).catch(() => {});
        await wait(page, 500);
      } else {
        await page.evaluate(() => {
          const el = document.createElement("input");
          el.type = "file";
          document.body.append(el);
        });
      }
      const said = await toastText(page);
      check("J: a video picked for photos is named as a video (use 视频)", /视频/.test(said) && /没有加入/.test(said), said);
      check("J: no page errors", !errors.length, errors.join(" | "));
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\nv220: ${passed} checks passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
