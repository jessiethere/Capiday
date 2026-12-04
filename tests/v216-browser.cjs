// V10.111 · Global UI audit, round two (Founder decisions of 2026-12-04).
//  S · Shelf (CAP-055 / 056): one ＋ (top right), no dashed ＋ spine; an
//      empty book's spine shows no NO.00 / 0; a pulled-out book keeps only a
//      light 放回书架; 往前放 / 往后放 are in its ··· sheet (position line,
//      the sheet stays after a step, order saved); a tap on the shelf's empty
//      space puts the book back; an empty shelf says so once with one button.
//  T · Settings (CAP-057): four sections in order (个人空间 · 陪伴与偏好 ·
//      数据与隐私 · 帮助与关于); 测试记录 / 实验室 / the AI placeholder are
//      not in them; seven taps on the version show 内部开发, which can be
//      hidden again; backup, 最近删除, App 锁 and 隐私说明 stay.
//  D · Day page: the date and counts once (no 这一天的故事), "1 page ·
//      1 photo" in English, no 第 01 页 on a one-page day, no title above
//      the paper when the paper shows the same words; 编辑这一天 at the top.
//  V · CAP-045 with an iOS-like rule (a hidden <video> loads only during a
//      tap): an imported video gets no cover in the background; the try is
//      counted, not marked checked; 管理页面 shows ▶ + length instead of
//      blank paper; the next tap makes the cover; the video file is
//      unchanged.
// Chromium with an emulated phone and synthetic data — not an iPhone.
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
const H = require("./memory-helpers.cjs");
const assert = require("node:assert/strict");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

let passed = 0;
const check = (name, ok, detail = "") => {
  assert.ok(ok, `${name} ${detail}`);
  passed++;
  console.log(`✓ ${name}${detail ? "  " + detail : ""}`);
};
const wait = (page, ms = 300) => page.waitForTimeout(ms);
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1") || "null"));

async function phone(browser, lang = "zh", size = [390, 844], init = null) {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang === "en" ? "en-US" : "zh-CN" });
  await context.addInitScript(() => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
  });
  await context.addInitScript((l) => localStorage.setItem("little-days.language", l), lang === "en" ? "en" : "zh-CN");
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => {
    errors.push("system dialog: " + d.message());
    d.dismiss();
  });
  return { context, page, errors };
}

async function shelf(browser) {
  const { context, page, errors } = await phone(browser, "zh");
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await SS.touchStore(page);
  await SS.goTab(page, "books");
  await page.waitForSelector(".bookshelf .spine[data-book]");
  check("S1 书架上没有虚线 ＋ 书脊", (await page.locator(".spine.add").count()) === 0);
  check("S1 新建手帐只在右上角 ＋", (await page.locator('.page-top [data-action="new-book"]').count()) === 1 && (await page.locator('.bookshelf [data-action="new-book"]').count()) === 0);
  // An empty book: no NO.00 / 0 on its spine.
  const spines = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const pagesOf = (id) => s.entries.reduce((n, e) => n + (e.moments || []).filter((m) => (m.bookId || e.bookId) === id).length, 0);
    return [...document.querySelectorAll(".bookshelf .spine[data-book]")].map((el) => ({ id: el.dataset.book, small: el.querySelector("small")?.textContent || "", pages: pagesOf(el.dataset.book) }));
  });
  const empty = spines.filter((x) => x.pages === 0);
  check("S2 空书的书脊不显示 NO.00 / 0", empty.every((x) => x.small === ""), JSON.stringify(spines));
  check("S2 没有任何书脊写着 NO.00", spines.every((x) => !/NO\.00|^0$/.test(x.small)), JSON.stringify(spines));

  // Pull a book out: 打开这本 · 写一页 and a light 放回书架; no 往前 / 往后 on the card.
  const ids = spines.map((x) => x.id);
  await page.locator(`.bookshelf .spine[data-book="${ids[0]}"]`).click();
  await page.waitForSelector(".pulled-book");
  check("S3 抽出的书只留「放回书架」，往前 / 往后不在卡片上", (await page.locator('.pulled-book [data-action="book-step"]').count()) === 0 && (await page.locator('.pulled-book [data-action="put-back"]').count()) === 1);
  check("S3 空书的卡片写「还没有页面」，不写 0 天 · 0 页", /还没有页面/.test(await page.locator(".pulled-book .badge").innerText()) || spines[0].pages > 0, await page.locator(".pulled-book .badge").innerText());
  // A tap on the shelf's empty space (not a spine) puts it back.
  const blank = await page.evaluate(() => {
    const plank = document.querySelector(".bookshelf .shelf-plank").getBoundingClientRect();
    const row = document.querySelector(".bookshelf .shelf-books");
    const spinesR = [...row.querySelectorAll(".spine")].map((el) => el.getBoundingClientRect());
    const right = Math.max(...spinesR.map((r) => r.right));
    const r = row.getBoundingClientRect();
    return { x: Math.min(r.right - 8, right + 24), y: r.top + r.height / 2, plankY: plank.top + plank.height / 2 };
  });
  await page.mouse.click(blank.x, blank.y);
  await wait(page);
  check("S4 点书架空白处：书放回去", (await page.locator(".pulled-book").count()) === 0);
  // Tapping a spine still pulls it out (the blank-tap does not eat it).
  await page.locator(`.bookshelf .spine[data-book="${ids[0]}"]`).click();
  await page.waitForSelector(".pulled-book");
  check("S4 点书脊仍然抽出书", (await page.locator(`.spine.pulled[data-book="${ids[0]}"]`).count()) === 1);
  // ··· → 调整书架位置: position, 往前 disabled for the first, 往后 moves, the sheet stays.
  await page.locator(".pulled-book [data-action=shelf-menu]").click();
  await page.waitForSelector("#choose-dialog[open] .shelf-menu-move");
  const posText = await page.locator(".shelf-menu-move small").innerText();
  check("S5 菜单里有调整书架位置：第 1 本，共 N 本", new RegExp(`第 1 本，共 ${ids.length} 本`).test(posText), posText);
  check("S5 第一本「往前放」不可点", await page.locator('#choose-dialog [data-action="book-step"][data-dir="-1"]').isDisabled());
  await page.locator('#choose-dialog [data-action="book-step"][data-dir="1"]').click();
  await wait(page, 500);
  const order = (await stored(page)).books.map((b) => b.id);
  check("S5 往后放：存下的顺序里它排到第二", order.indexOf(ids[0]) === order.indexOf(ids[1]) + 1, JSON.stringify(order));
  check("S5 菜单留着，显示新位置", /第 2 本/.test(await page.locator("#choose-dialog[open] .shelf-menu-move small").innerText()));
  check("S5 书还是抽出来的", (await page.locator(".pulled-book").count()) === 1);
  await page.locator("#choose-dialog [data-action=choose-close]").click();
  await wait(page);
  // Delete order: put it back where it was (so the next checks read the same shelf).
  await page.evaluate((first) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const i = s.books.findIndex((b) => b.id === first);
    const [b] = s.books.splice(i, 1);
    s.books.unshift(b);
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, ids[0]);
  check("S · 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();

  // An empty shelf (no journals at all): one line and one button, on the plank.
  {
    const { context, page, errors } = await phone(browser, "zh");
    await page.goto(base + "/");
    await page.waitForSelector(".hero");
    await SS.touchStore(page);
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      s.books = [];
      s.entries = [];
      s.drafts = {};
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    });
    await page.reload();
    await page.waitForSelector("#navigation");
    await SS.goTab(page, "books");
    await wait(page, 500);
    const books = (await stored(page)).books.length;
    if (books === 0) {
      check("S6 没有手帐本：书架上一句话 + 一个创建按钮", (await page.locator('.shelf-empty [data-action="new-book"]').count()) === 1, await page.locator(".shelf-empty").innerText().catch(() => ""));
      check("S6 空书架不显示「轻点书脊」提示", (await page.locator(".shelf-hint").count()) === 0);
      await page.locator('.shelf-empty [data-action="new-book"]').click();
      await page.waitForSelector("#form-dialog[open]");
      check("S6 创建按钮打开新建手帐", true);
    } else check("S6 （应用自己补了一本手帐，空书架不出现）", true, `books=${books}`);
    check("S6 · 没有页面错误", !errors.length, errors.join(" | "));
    await context.close();
  }
}

async function settings(browser) {
  for (const lang of ["zh", "en"]) {
    const { context, page, errors } = await phone(browser, lang, [375, 667], () => {
      if (!sessionStorage.getItem("v216.labs")) {
        sessionStorage.setItem("v216.labs", "1");
        localStorage.setItem("little-days.labs", "0");
      }
    });
    await page.goto(base + "/");
    await page.waitForSelector(".hero");
    await SS.touchStore(page);
    await page.locator(".settings-gear").first().click();
    await page.waitForSelector(".s2");
    const heads = await page.$$eval(".s2 .s2-h h2", (els) => els.map((e) => e.textContent.trim()));
    const want = lang === "zh" ? ["个人空间", "陪伴与偏好", "数据与隐私", "帮助与关于"] : ["Your Space", "Companion & Preferences", "Data & Privacy", "Help & About"];
    check(`T1 [${lang}] 设置是四个部分，顺序对`, JSON.stringify(heads) === JSON.stringify(want), JSON.stringify(heads));
    const text = await page.locator(".s2").innerText();
    check(`T1 [${lang}] 日常设置里没有测试记录 / 实验室 / AI 占位`, (await page.locator('.s2 [data-sheet="testlog"], .s2 [data-sheet="labs"], .s2 [data-key="aiConsent"]').count()) === 0);
    check(`T1 [${lang}] 备份、最近删除、App 锁、隐私说明都还在`, (await page.locator('.s2 [data-action="backup"]').count()) === 1 && (await page.locator('.s2 [data-action="trash-open"]').count()) === 1 && (await page.locator('.s2 [data-action="lock-toggle"]').count()) === 1 && (await page.locator('.s2 [data-sheet="privacy"]').count()) === 1);
    check(`T1 [${lang}] 没有旧名字 Little Days`, !/Little Days/i.test(text));
    check(`T1 [${lang}] 没有横向滚动`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    // Seven taps on the version line: 内部开发.
    const version = page.locator('.s2 [data-action="dev-tap"]');
    for (let i = 0; i < 6; i++) await version.click();
    check(`T2 [${lang}] 点六下还不出现`, (await page.locator(".s2-dev").count()) === 0);
    await version.click();
    await page.waitForSelector(".s2-dev");
    check(`T2 [${lang}] 点七下：内部开发（测试记录 · 实验室 · AI 占位）`, (await page.locator('.s2-dev [data-sheet="testlog"]').count()) === 1 && (await page.locator('.s2-dev [data-sheet="labs"]').count()) === 1 && (await page.locator('.s2-dev [data-key="aiConsent"]').isDisabled()));
    const before = JSON.stringify((await stored(page)).entries);
    await page.locator('.s2-dev [data-action="dev-mode-off"]').click();
    await wait(page);
    check(`T2 [${lang}] 收起内部开发；手帐数据没有变`, (await page.locator(".s2-dev").count()) === 0 && JSON.stringify((await stored(page)).entries) === before);
    check(`T · [${lang}] 没有页面错误`, !errors.length, errors.join(" | "));
    await context.close();
  }
}

async function day(browser) {
  for (const lang of ["zh", "en"]) {
    const { context, page, errors } = await phone(browser, lang);
    await page.goto(base + "/");
    await page.waitForSelector(".hero");
    await SS.touchStore(page);
    const date = await page.evaluate(() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    });
    // One page made with 写一句: words on the paper and one photo.
    await page.locator("[data-action=prompt-write]").first().click();
    await wait(page);
    if (await page.locator("#choose-dialog[open] [data-action=jot-choice-new]").count()) await page.locator("[data-action=jot-choice-new]").click();
    await page.waitForSelector(".jot-page");
    await page.locator("#jot-text").fill("河边散步，风很软。");
    const bytes = await page.evaluate(() => new Promise((r) => {
      const c = document.createElement("canvas");
      c.width = 600; c.height = 450;
      const g = c.getContext("2d");
      g.fillStyle = "#8aa07a"; g.fillRect(0, 0, 600, 450);
      c.toBlob((b) => b.arrayBuffer().then((a) => r(Array.from(new Uint8Array(a)))), "image/png");
    }));
    const chooser = page.waitForEvent("filechooser", { timeout: 5000 }).catch(() => null);
    await page.locator("[data-action=jot-photo]").click();
    await wait(page);
    const lib = page.locator("#choose-dialog[open] button", { hasText: /相册|Library|照片|Photos/ });
    if (await lib.count()) await lib.first().click();
    const fc = await chooser;
    if (fc) await fc.setFiles({ name: "synthetic.png", mimeType: "image/png", buffer: Buffer.from(bytes) });
    await wait(page, 1500);
    if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
    await page.locator("[data-action=jot-save]").click();
    await wait(page, 700);
    if (await page.locator("#choose-dialog[open] .bp-book").count()) await page.locator("#choose-dialog[open] .bp-book").first().click();
    await page.waitForSelector("#phone.in-reader", { timeout: 8000 });
    await page.goto(base + "/");
    await page.waitForSelector(".hero");
    await SS.goTab(page, "calendar");
    await page.locator(`[data-action="select-date"][data-date="${date}"]`).first().click();
    await page.waitForSelector(".day-detail .moment-chapter");
    check(`D1 [${lang}] 没有「这一天的故事」`, (await page.locator(".day-story-title").count()) === 0);
    const stats = await page.locator(".day-stats").innerText();
    check(`D1 [${lang}] 数量只写一次${lang === "en" ? "，单数 1 page · 1 photo" : ""}`, lang === "en" ? /^1 page · 1 photo$/.test(stats.trim()) : /^1 页 · 1 张照片$/.test(stats.trim()), stats);
    check(`D2 [${lang}] 只有一页：不写「第 01 页」`, (await page.locator(".day-detail .chapter-no").count()) === 0);
    check(`D2 [${lang}] 纸上已经有同样的字：上面不再重复标题`, (await page.locator(".day-detail .moment-chapter .chapter-title").count()) === 0);
    check(`D3 [${lang}] 顶部是「编辑这一天」，和每页的「编辑」分开`, (await page.locator(".day-edit-all").innerText()).trim() === (lang === "en" ? "Edit day" : "编辑这一天"));
    const saved = (await stored(page)).entries.find((e) => e.date === date).moments.at(-1);
    check(`D · [${lang}] 用户的字没有被改`, saved.title === "河边散步，风很软。" || (saved.layers || []).some((l) => l.text === "河边散步，风很软。"), JSON.stringify({ title: saved.title }));
    check(`D · [${lang}] 没有页面错误`, !errors.length, errors.join(" | "));
    await context.close();
  }
}

// iOS-like: a <video> that is not on the page loads only when load() runs
// during a tap (touchend / click); otherwise it never gets its data.
function iosVideoRule() {
  let tapping = false;
  for (const type of ["touchend", "click"])
    document.addEventListener(
      type,
      () => {
        tapping = true;
        setTimeout(() => (tapping = false), 0);
      },
      true,
    );
  const src = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  Object.defineProperty(HTMLMediaElement.prototype, "src", {
    configurable: true,
    get() {
      return this.__heldSrc ?? src.get.call(this);
    },
    set(value) {
      if (this.isConnected || this.tagName !== "VIDEO") return src.set.call(this, value);
      this.__heldSrc = value;
    },
  });
  const load = HTMLMediaElement.prototype.load;
  HTMLMediaElement.prototype.load = function () {
    if (this.__heldSrc !== undefined) {
      if (!tapping) return;
      src.set.call(this, this.__heldSrc);
      this.__heldSrc = undefined;
    }
    return load.call(this);
  };
  window.__v216Taps = () => tapping;
}

async function videoCovers(browser) {
  const trip = H.makeTrip("v216", { days: [["2026-11-20", 1]], videos: [["2026-11-21T10:00:00", "landscape"]] });
  const { context, page, errors } = await phone(browser, "zh", [390, 844], iosVideoRule);
  await context.addInitScript(() => {
    if (localStorage.getItem("v216.boot") === null) {
      localStorage.setItem("v216.boot", "1");
      localStorage.setItem("little-days.with-samples", "0");
    }
  });
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await H.openStudio(page);
  await H.pickFiles(page, trip);
  const clipOf = async () => {
    const s = await stored(page);
    for (const e of s.entries) for (const pg of [e, ...(e.moments || [])]) for (const c of pg.media || []) if (c.kind === "video") return c;
    for (const d of Object.values(s.drafts || {})) for (const pg of [d, ...(d.moments || [])]) for (const c of pg.media || []) if (c.kind === "video") return c;
    return null;
  };
  let clip = await clipOf();
  check("V1 导入了一段视频", Boolean(clip?.source), JSON.stringify(clip));
  check("V1 像 iPhone 网页一样：后台没有取到封面", !clip.poster, JSON.stringify(clip));
  const fileBefore = await page.evaluate(
    (id) =>
      new Promise((resolve) => {
        const r = indexedDB.open("little-days-media");
        r.onsuccess = () => {
          const g = r.result.transaction("media").objectStore("media").get(id);
          g.onsuccess = () => resolve({ size: g.result?.blob?.size ?? g.result?.data?.size ?? g.result?.size ?? 0, type: g.result?.blob?.type || g.result?.type || "" });
        };
      }),
    clip.source.slice(6),
  );
  // 管理页面 before any cover: ▶ + length, not blank paper.
  await page.locator('.mem-tools [data-action="pm-open"]').click();
  await page.waitForSelector("#choose-dialog[open] .pm-card, .pm-card");
  await wait(page, 400);
  const tile = await page.evaluate(() => {
    const t = document.querySelector(".pm-thumb.video-nocover");
    return t ? { time: t.querySelector(".vnc-time")?.textContent, play: Boolean(t.querySelector(".vnc-play")), img: Boolean(t.querySelector("img")) } : null;
  });
  check("V2 管理页面：没有封面的视频页显示 ▶ 和时长（不是空白纸）", tile && tile.play && /^\d+:\d\d$/.test(tile.time || ""), JSON.stringify(tile));
  await page.keyboard.press("Escape");
  await wait(page, 300);

  // Start again: the background pass cannot load it either — counted, not marked checked.
  await page.reload();
  await page.waitForSelector(".hero");
  await page.waitForFunction(
    () => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      for (const e of s.entries) for (const pg of [e, ...(e.moments || [])]) for (const c of pg.media || []) if (c.kind === "video") return (c.posterTries || 0) >= 1 || c.poster;
      return false;
    },
    null,
    { timeout: 40000 },
  );
  clip = await clipOf();
  check("V3 后台取封面失败：记一次（posterTries），不标记为已检查", clip.posterTries === 1 && !clip.posterChecked && !clip.poster, JSON.stringify(clip));
  // The next tap makes it.
  await wait(page, 1200);
  await SS.goTab(page, "books");
  await page.waitForFunction(
    () => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      for (const e of s.entries) for (const pg of [e, ...(e.moments || [])]) for (const c of pg.media || []) if (c.kind === "video") return Boolean(c.poster);
      return false;
    },
    null,
    { timeout: 20000 },
  );
  clip = await clipOf();
  check("V4 下一次点按时补上了封面，并标记为已检查", /^media:/.test(clip.poster) && clip.posterChecked === true && clip.posterTries === undefined, JSON.stringify(clip));
  const fileAfter = await page.evaluate(
    (id) =>
      new Promise((resolve) => {
        const r = indexedDB.open("little-days-media");
        r.onsuccess = () => {
          const g = r.result.transaction("media").objectStore("media").get(id);
          g.onsuccess = () => resolve({ size: g.result?.blob?.size ?? g.result?.data?.size ?? g.result?.size ?? 0, type: g.result?.blob?.type || g.result?.type || "" });
        };
      }),
    clip.source.slice(6),
  );
  check("V5 原视频文件没有变（大小、类型相同）", fileBefore.size > 0 && JSON.stringify(fileBefore) === JSON.stringify(fileAfter), `${JSON.stringify(fileBefore)} → ${JSON.stringify(fileAfter)}`);
  // 管理页面 now shows the frame.
  const bookId = (await stored(page)).books.find((b) => b.memory)?.id;
  await page.locator(`.bookshelf .spine[data-book="${bookId}"]`).click();
  await page.locator(".pulled-book [data-action=shelf-menu]").click();
  await page.locator('#choose-dialog [data-action="pm-open"]').click();
  await page.waitForSelector(".pm-card");
  await wait(page, 500);
  check("V6 管理页面：视频页显示封面图", (await page.locator(".pm-card .pm-thumb img").count()) >= 1 && (await page.locator(".pm-thumb.video-nocover").count()) === 0);
  check("V · 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const only = process.env.ONLY || "";
    if (!only || only.includes("S")) await shelf(browser);
    if (!only || only.includes("T")) await settings(browser);
    if (!only || only.includes("D")) await day(browser);
    if (!only || only.includes("V")) await videoCovers(browser);
    console.log(`\nv216: ${passed} checks passed`);
  } catch (error) {
    console.error(error);
    console.log(`v216: ${passed} checks passed, 1 failed`);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
