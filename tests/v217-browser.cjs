// V10.112 · CAP-063 / CAP-064 / CAP-E005 / CAP-E006 (Founder decisions,
// 2026-12-04). Chromium, synthetic data only (tests/v217-seed.cjs: a 23-page
// journal with auto-layout pages, pages arranged by hand, a photo
// background, a white text card, fonts and frames chosen by hand).
//  A · 管理页面与顺序 (CAP-E005 / CAP-064)
//   A1 only 正序 / 倒序 / 自定义; 按拍摄时间整理 is its own action (asks first)
//   A2 正序 / 倒序: no ↑↓, the hint says to choose 自定义; no "▢ 1" mark
//   A3 thumbnails say photo / words; 自定义: small ↑↓; reorder, 完成
//   A4 自定义 → 正序 keeps the custom order; back to 自定义 brings it back
//   A5 after a reload the Reader shows the custom order; dates and capture
//      times of the pages never change
//   A6 a tap opens the sheet without a focus ring on 取消; Tab shows one
//  B · 整本书风格 (CAP-063)
//   B1 real count; photo background kept; fonts / frames chosen by hand kept
//   B2 reopening after 应用 changes nothing (preview = result), 应用 off
//   B3 统一 asks first and then changes the chosen-by-hand looks too; 撤销
//      gives back exactly the pages as they were
//   B4 pages arranged by hand keep every position
//  C · 页面比例 (CAP-E006)
//   C1 new journal: 9:16 by default, 4:5 and 1:1 offered; the journal keeps it
//   C2 写一句 in it: a 9:16 page, long words stay on the page
//   C3 a new page from the journal (Studio) is 9:16
//   C4 an older journal (no pageRatio) stays 4:5 after reloads
//   C5 4:5 → 9:16 for the whole book: asks first; photos keep their shape,
//      nothing leaves the page, nothing lost; 撤销 exact
//   C6 9:16 → 1:1: pages whose words would get too small keep their shape,
//      can be chosen one by one
//   C7 Reader: each page in its own shape, inside the screen
//   C8 export heights 1920 / 1350 / 1080
//   C9 English, 375 / 430 wide
//  E  no page errors
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
const { seedMixedBook } = require("./v217-seed.cjs");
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
const mixPages = async (page) => {
  const s = await read(page);
  const out = [];
  for (const e of s.entries) for (const m of e.moments || []) if (m.bookId === "mix") out.push({ ...m, _date: e.date });
  return out.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
};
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
async function boot(browser, { lang = "zh-CN", width = 390, height = 844 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript((l) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    localStorage.setItem("little-days.language", l);
    localStorage.setItem("test.keepJot", "1"); // 写一句 stays 写一句 (tests/signed-in.cjs)
  }, lang);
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
  const kinds = await page.evaluate(seedMixedBook);
  await page.reload();
  await page.waitForSelector(".hero");
  return { context, page, errors, kinds };
}
// The App's own in-page confirm (never a system dialog).
async function answer(page, yes) {
  await page.waitForSelector("#confirm-dialog[open]");
  const d = page.locator("#confirm-dialog");
  const text = await d.innerText();
  if (yes) await d.locator("button.primary").last().click();
  else await d.locator("button:not(.primary)").last().click();
  await wait(page, 600);
  return text;
}
const closeSheets = (page) => page.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close()));

// ---------------------------------------------------------------- A
async function pageManager(browser) {
  const { context, page, errors } = await boot(browser);
  const before = await mixPages(page);
  await page.evaluate(() => {
    // A real tap opens it: the pointer comes first.
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  });
  await fire(page, "pm-open", { book: "mix" });
  await page.waitForSelector("#page-manager[open] .pm-card");
  const orders = await page.locator("#page-manager .pm-order button").evaluateAll((b) => b.map((x) => x.dataset.order));
  check("A1 排序只有 正序 / 倒序 / 自定义", JSON.stringify(orders) === JSON.stringify(["date", "date-desc", "custom"]), orders.join());
  check("A1 按拍摄时间整理 是单独的文字操作", (await page.locator("#page-manager .pm-order .pm-bycapture").count()) === 0 && (await page.locator("#page-manager .pm-bycapture").count()) === 1);
  // A6 focus after a tap: the sheet itself, no ring on 取消.
  const focus = await page.evaluate(() => {
    const a = document.activeElement;
    return { tag: a?.tagName, id: a?.id, cls: a?.className, outline: getComputedStyle(a).outlineStyle, cancelFocused: a?.dataset?.action === "pm-cancel" };
  });
  check("A6 轻点打开后 取消 没有焦点框", !focus.cancelFocused && (focus.id === "page-manager" ? focus.outline === "none" : true), JSON.stringify(focus));
  await page.keyboard.press("Tab");
  const keyFocus = await page.evaluate(() => {
    const a = document.activeElement;
    return { action: a?.dataset?.action, visible: a?.matches?.(":focus-visible"), outline: getComputedStyle(a).outlineStyle };
  });
  check("A6 用键盘时仍有可见焦点", keyFocus.visible === true && keyFocus.outline !== "none", JSON.stringify(keyFocus));
  check("A2 正序：没有 ↑↓", (await page.locator("#page-manager .pm-moves").count()) === 0);
  const hint = await page.locator("#page-manager .pm-hint").innerText();
  check("A2 提示选择自定义来调整顺序", /自定义/.test(hint), hint);
  const cardText = await page.locator("#page-manager [data-pm-grid]").innerText();
  check("A2 没有重复的 ▢ 1", !/▢/.test(cardText));
  check("A3 缩略图标出照片 / 文字", (await page.locator("#page-manager .pm-kind svg").count()) >= 15);
  // A1 按拍摄时间整理 asks first; 取消 changes nothing.
  await page.locator("#page-manager .pm-bycapture").click();
  const ask = await answer(page, false);
  check("A1 按拍摄时间整理 先确认", /拍摄时间/.test(ask), ask.slice(0, 60));
  // A3 自定义: small arrows; move the first page down twice.
  await page.locator('#page-manager [data-order="custom"]').click();
  await wait(page);
  check("A3 自定义：小 ↑↓ 出现", (await page.locator("#page-manager .pm-moves.pm-moves-mini").count()) >= 20);
  const keys0 = await page.locator("#page-manager [data-pm-grid] .pm-card").evaluateAll((c) => c.map((x) => x.dataset.key));
  await page.locator(`#page-manager .pm-card[data-key="${keys0[0]}"] [data-dir="1"]`).click();
  await page.locator(`#page-manager .pm-card[data-key="${keys0[0]}"] [data-dir="1"]`).click();
  const keys1 = await page.locator("#page-manager [data-pm-grid] .pm-card").evaluateAll((c) => c.map((x) => x.dataset.key));
  check("A3 ↓ 移动页面", keys1[2] === keys0[0] && keys1[0] === keys0[1], keys1.slice(0, 3).join());
  await page.locator('#page-manager [data-action="pm-done"]').click();
  await wait(page, 600);
  let s = await read(page);
  let book = s.books.find((b) => b.id === "mix");
  check("A3 完成后保存自定义顺序", book.pageOrder === "custom" && JSON.stringify(book.customOrder) === JSON.stringify(keys1), String(book.pageOrder));
  // A4 自定义 → 正序 keeps the custom order.
  await fire(page, "pm-open", { book: "mix" });
  await page.waitForSelector("#page-manager[open] .pm-card");
  await page.locator('#page-manager [data-order="date"]').click();
  await page.locator('#page-manager [data-action="pm-done"]').click();
  await wait(page, 600);
  s = await read(page);
  book = s.books.find((b) => b.id === "mix");
  check("A4 切到正序后自定义顺序仍保留", book.pageOrder === "date" && JSON.stringify(book.customOrder) === JSON.stringify(keys1), String(book.pageOrder));
  await fire(page, "pm-open", { book: "mix" });
  await page.waitForSelector("#page-manager[open] .pm-card");
  await page.locator('#page-manager [data-order="custom"]').click();
  await wait(page);
  const keys2 = await page.locator("#page-manager [data-pm-grid] .pm-card").evaluateAll((c) => c.map((x) => x.dataset.key));
  check("A4 再选自定义，之前的顺序回来", JSON.stringify(keys2) === JSON.stringify(keys1));
  await page.locator('#page-manager [data-action="pm-done"]').click();
  await wait(page, 600);
  // A5 reload → Reader in the custom order.
  await page.reload();
  await page.waitForSelector(".hero");
  await fire(page, "reader-open", { book: "mix" });
  await page.waitForSelector("#phone.in-reader");
  await fire(page, "reader-thumbs");
  await page.waitForSelector("#choose-dialog[open] .reader-thumbs");
  const labels = await page.locator("#choose-dialog .reader-thumb small").allInnerTexts();
  const expected = await page.evaluate((keys) => keys.map((k, i) => `${i + 1} · ${new Date(`${k.split("|")[0]}T12:00:00`).toLocaleDateString(document.documentElement.lang || "zh-CN", { month: "short", day: "numeric" })}`), keys1);
  const got = labels.slice(1, 23).map((x) => x.replace(/\s+草稿.*$/, "").trim());
  check("A5 重启后阅读顺序 = 自定义顺序", JSON.stringify(got.slice(0, 5)) === JSON.stringify(expected.slice(0, 5)), `${got.slice(0, 3)} vs ${expected.slice(0, 3)}`);
  const after = await mixPages(page);
  const same = before.every((m) => {
    const a = after.find((x) => x.id === m.id);
    return a && a._date === m._date && (a.capturedAt || "") === (m.capturedAt || "") && (a.time || "") === (m.time || "");
  });
  check("A5 调整顺序不改记录日期、拍摄时间、页面时间", same);
  check("A · 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();
}

// ---------------------------------------------------------------- B
async function bookStyle(browser) {
  const { context, page, errors, kinds } = await boot(browser);
  const kindOf = (id) => kinds.find((k) => k.id === id)?.kind;
  // The seed's auto pages were never laid out by the App: lay them out once
  // (as the App would have), so B counts only what a style choice changes.
  await fire(page, "book-style-open", { book: "mix" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  if (!(await page.locator("[data-action=bs-apply]").isDisabled())) {
    await page.locator("[data-action=bs-apply]").click();
    await wait(page, 700);
    await fire(page, "book-style-open", { book: "mix" });
    await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  }
  check("B2 没选任何东西：应用不可点，说明不会改变", (await page.locator("[data-action=bs-apply]").isDisabled()) && /不会改变/.test(await page.locator(".bs-summary").innerText()));
  const before = await mixPages(page);
  await page.locator('.bs-sheet [data-key=frame][data-value=bare]').click();
  await page.locator('.bs-sheet [data-key=font][data-value="zh-wenkai"]').click();
  await page.locator('.bs-sheet [data-key=paper][data-value=minimal]').click().catch(() => {});
  await wait(page);
  const summary = await page.locator(".bs-summary").innerText();
  const said = Number((summary.match(/将更新 (\d+) 页/) || [])[1]);
  check("B1 保留个人调整 是默认", (await page.locator('.bs-scope [data-value="false"]').getAttribute("aria-pressed")) === "true");
  await page.locator("[data-action=bs-apply]").click();
  await wait(page, 800);
  const after = await mixPages(page);
  const changed = after.filter((m) => {
    const b = before.find((x) => x.id === m.id);
    const strip = (p) => JSON.stringify([p.template || "", p.backdrop || "", p.font || "", p.pageRatio || "", (p.layers || []).map((l) => (l.gen || l.deco ? { ...l, id: "" } : l))]);
    return strip(b) !== strip(m);
  });
  check("B1 「将更新 X 页」= 实际改动的页数", said === changed.length, `${said} vs ${changed.length}`);
  const own = (kind, test) => after.filter((m) => kindOf(m.id) === kind).every(test);
  check("B1 照片背景保留", own("photoBg", (m) => m.backdrop === "photo:cherry-blossom"));
  check("B1 自己选的楷体保留", own("ownFont", (m) => m.layers.some((l) => l.kind === "text" && l.fontId === "kai")));
  check("B1 标记过的宋体保留", own("marked", (m) => m.layers.some((l) => l.fontId === "song")));
  check("B1 自己选的拍立得边框保留", own("ownFrame", (m) => m.layers.some((l) => l.kind === "photo" && l.frame === "polaroid")));
  check("B1 白色文字卡保留", own("card", (m) => m.layers.some((l) => l.kind === "text" && l.box?.color === "#FFFFFF")));
  const positions = (m) => JSON.stringify(m.layers.filter((l) => !l.gen && !l.deco).map((l) => [l.id, l.x, l.y, l.w, l.h, l.scale]));
  check("B4 自由排版页位置不变", ["card", "arranged", "ownFont", "ownFrame", "photoBg", "marked"].every((k) => after.filter((m) => kindOf(m.id) === k).every((m) => positions(m) === positions(before.find((x) => x.id === m.id)))));
  await fire(page, "book-style-open", { book: "mix" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  check("B2 应用后再打开：没有页面会变（预览 = 结果）", await page.locator("[data-action=bs-apply]").isDisabled(), await page.locator(".bs-summary").innerText());
  // B3 统一.
  const kept = await mixPages(page);
  await page.locator('.bs-scope [data-value="true"]').click();
  await wait(page);
  await page.locator("[data-action=bs-apply]").click();
  const ask = await answer(page, true);
  check("B3 统一 先确认", /统一/.test(ask), ask.slice(0, 40));
  const unified = await mixPages(page);
  check("B3 统一后：自己选的楷体也换成整本书字体", unified.filter((m) => kindOf(m.id) === "ownFont").every((m) => m.layers.some((l) => l.kind === "text" && l.fontId === "zh-wenkai")));
  check("B3 统一后：照片背景仍不被纸张替换", unified.filter((m) => kindOf(m.id) === "photoBg").every((m) => m.backdrop === "photo:cherry-blossom"));
  await fire(page, "bs-undo");
  await wait(page, 700);
  const undone = await mixPages(page);
  check("B3 撤销后与之前完全一致", JSON.stringify(undone) === JSON.stringify(kept));
  check("B · 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();
}

// ---------------------------------------------------------------- C
async function ratio(browser) {
  const { context, page, errors, kinds } = await boot(browser);
  const kindOf = (id) => kinds.find((k) => k.id === id)?.kind;
  // C1 new journal.
  await fire(page, "new-book");
  await page.waitForSelector("#form-dialog[open] input[name=title]");
  const radios = await page.locator('#dialog-form input[name="pageRatio"]').evaluateAll((r) => r.map((x) => [x.value, x.checked]));
  check("C1 新手帐：9:16 默认，提供 4:5 / 1:1", JSON.stringify(radios) === JSON.stringify([["9:16", true], ["4:5", false], ["1:1", false]]), JSON.stringify(radios));
  check("C1 比例选项在高级设置（手帐设置）里", (await page.locator('#dialog-form details[data-book-section="settings"] input[name="pageRatio"]').count()) === 3);
  await page.locator("#dialog-form input[name=title]").fill("竖屏新手帐");
  await page.locator("#dialog-form .book-submit").click();
  await page.waitForFunction(() => !document.querySelector("#form-dialog")?.open, null, { timeout: 10000 });
  let s = await read(page);
  const fresh = s.books.find((b) => b.title === "竖屏新手帐");
  check("C1 新手帐保存为 9:16", fresh?.pageRatio === "9:16", String(fresh?.pageRatio));
  // C2 写一句 into it, long words.
  await closeSheets(page);
  await page.evaluate((id) => localStorage.setItem("little-days.picked-book", id), fresh.id);
  await fire(page, "today-write");
  await page.waitForSelector(".jot-page");
  const long = "今天去了很远的地方，走了很久的路，看到很多以前没注意过的小店和街角。".repeat(6);
  await page.locator("#jot-text").fill(long);
  await wait(page, 900);
  await page.locator(".jot-save").tap();
  const pickerUp = await page.waitForSelector("#choose-dialog[open] .book-pick", { timeout: 2500 }).catch(() => null);
  if (pickerUp) await page.locator(`#choose-dialog [data-action="book-pick"][data-book="${fresh.id}"]`).click();
  await page.waitForSelector("#phone.in-reader", { timeout: 10000 });
  await wait(page, 600);
  s = await read(page);
  const jotPage = s.entries.flatMap((e) => e.moments || []).find((m) => m.bookId === fresh.id && String(m.title).startsWith("今天去了很远"));
  check("C2 写一句 存成 9:16 页", jotPage?.pageRatio === "9:16", String(jotPage?.pageRatio));
  const inPage = await page.evaluate(() => {
    const canvas = [...document.querySelectorAll(".reader .journal-canvas.ratio-916")].find((c) => c.offsetParent);
    if (!canvas) return { ok: false, why: "no 9:16 canvas" };
    const r = canvas.getBoundingClientRect();
    const words = [...canvas.querySelectorAll(".text-layer")].map((el) => el.getBoundingClientRect()).filter((w) => w.height > 0);
    return { ok: words.length > 0 && words.every((w) => w.bottom <= r.bottom + 2 && w.top >= r.top - 2), aspect: r.width / r.height, n: words.length };
  });
  check("C2 长文字在 9:16 页内（不出页）", inPage.ok, JSON.stringify(inPage));
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + "/c2-jot.png" });
  check("C7 阅读器按 9:16 显示", Math.abs((inPage.aspect || 0) - 0.5625) < 0.02, String(inPage.aspect));
  await SS.leaveReader(page);
  // C3 a new page from the journal (Studio): 9:16 too.
  await fire(page, "book-write", { book: fresh.id });
  // 记录新的一页 asks how (the quick sheet, this journal chosen): 随手写.
  await page.waitForSelector("#choose-dialog[open] .quick-sheet");
  const bookBtn = page.locator(`#choose-dialog [data-book="${fresh.id}"]`).first();
  if ((await bookBtn.count()) && (await bookBtn.getAttribute("aria-pressed")) !== "true") await bookBtn.click();
  await page.locator('#choose-dialog [data-action="quick-way"][data-way="write"]').click();
  await page.locator("#choose-dialog .quick-start").click();
  await page.waitForSelector("#phone.in-studio #journal-canvas", { timeout: 10000 });
  await wait(page, 500);
  check("C3 从这本手帐新建的 Studio 页是 9:16", await page.evaluate(() => document.querySelector("#journal-canvas")?.classList.contains("ratio-916")));
  await SS.leaveStudio(page);
  await closeSheets(page);
  // C4 the older journal stays 4:5.
  await page.reload();
  await page.waitForSelector(".hero");
  let mix = await mixPages(page);
  s = await read(page);
  // The one page made in 9:16 (seed "tall", V10.117) keeps its own shape.
  const isTall = (m) => (m.layers || []).some((l) => l.text === "最上面的一行字");
  check("C4 旧手帐升级后仍是 4:5（不自动改比例）", !s.books.find((b) => b.id === "mix").pageRatio && mix.filter((m) => !isTall(m)).every((m) => !m.pageRatio) && mix.filter(isTall).every((m) => m.pageRatio === "9:16"));
  // C5 4:5 → 9:16.
  const before = mix;
  await fire(page, "book-style-open", { book: "mix" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  const shapes = await page.locator(".bs-ratio button").evaluateAll((b) => b.map((x) => [x.dataset.value, x.getAttribute("aria-pressed"), Boolean(x.querySelector("svg.ratio-thumb"))]));
  check("C5 整本书风格里有页面比例（带比例图）", JSON.stringify(shapes) === JSON.stringify([["9:16", "false", true], ["4:5", "true", true], ["1:1", "false", true]]), JSON.stringify(shapes));
  await page.locator('.bs-ratio [data-value="9:16"]').click();
  await wait(page);
  check("C5 预览立即变成 9:16", (await page.locator(".bs-preview .journal-canvas.ratio-916").count()) === 1);
  await page.locator("[data-action=bs-apply]").click();
  const ask = await answer(page, true);
  check("C5 改比例先确认，说明照片不变形、可撤销", /9:16/.test(ask) && /撤销/.test(ask), ask.slice(0, 60));
  mix = await mixPages(page);
  const problems = [];
  for (const m of mix) {
    const was = before.find((x) => x.id === m.id);
    if (m.pageRatio !== "9:16") problems.push(`ratio ${m.id}`);
    const auto = was.layoutTemplate === "scrapbook" && !was.layoutEdited;
    for (const l of m.layers) {
      const w0 = was.layers.find((x) => x.id === l.id);
      if (!auto && w0 && (l.kind === "photo" || l.kind === "video") && Math.abs((w0.w / w0.h) * 0.8 - (l.w / l.h) * (9 / 16)) > 0.02) problems.push(`aspect ${m.id}`);
      if ((l.kind === "photo" || l.kind === "video") && (l.y - l.h / 2 < -0.5 || l.y + l.h / 2 > 100.5 || l.x - l.w / 2 < -0.5 || l.x + l.w / 2 > 100.5)) problems.push(`out ${m.id}`);
      if (l.kind === "text" && (l.y < 0 || l.y > 100)) problems.push(`text out ${m.id}`);
    }
    const ids = (p) => p.layers.filter((l) => !l.gen && !l.deco).map((l) => l.id).sort().join();
    if (ids(m) !== ids(was)) problems.push(`lost ${m.id}`);
  }
  check("C5 改为 9:16：照片不变形、不出页、不丢元素", !problems.length, problems.slice(0, 5).join(", "));
  s = await read(page);
  check("C5 手帐记住新比例", s.books.find((b) => b.id === "mix").pageRatio === "9:16");
  await fire(page, "bs-undo");
  await wait(page, 700);
  const undone = await mixPages(page);
  s = await read(page);
  check("C5 撤销：页面和比例完全回到原样", JSON.stringify(undone) === JSON.stringify(before) && !s.books.find((b) => b.id === "mix").pageRatio);
  // C6 9:16 → 1:1.
  await fire(page, "book-style-open", { book: "mix" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  await page.locator('.bs-ratio [data-value="9:16"]').click();
  await page.locator("[data-action=bs-apply]").click();
  await answer(page, true);
  await fire(page, "book-style-open", { book: "mix" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  await page.locator('.bs-ratio [data-value="1:1"]').click();
  await wait(page);
  const unsafeText = (await page.locator(".bs-unsafe").count()) ? await page.locator(".bs-unsafe").innerText() : "";
  const unsafeN = Number((unsafeText.match(/(\d+) 页/) || [])[1] || 0);
  check("C6 字会太小的页先保持原比例，并说明", unsafeN > 0, unsafeText);
  await page.locator(".bs-unsafe-next").click();
  await wait(page, 200);
  // Round 9 (CAP-228): 「先保持原排版」 and three choices (保持原排版 / 自动优化排版 / 手动调整).
  check("C6 可以逐页查看", /保持原排版/.test(await page.locator(".bs-notes").innerText()) && (await page.locator(".bs-choice button").count()) === 3);
  await page.locator('.bs-choice [data-value="fit"]').click();
  await wait(page, 200);
  check("C6 可以单独选择这一页也改", /也会整页缩小/.test(await page.locator(".bs-notes").innerText()));
  await page.locator("[data-action=bs-apply]").click();
  await answer(page, true);
  mix = await mixPages(page);
  const squares = mix.filter((m) => m.pageRatio === "1:1").length;
  check("C6 应用：安全的页 + 单独选的页变 1:1，其余保持", squares > 0 && mix.length - squares === unsafeN - 1, `${squares} square, ${unsafeN} unsafe`);
  // C7 Reader: square pages fit the screen.
  await fire(page, "reader-open", { book: "mix" });
  await page.waitForSelector("#phone.in-reader");
  const fit = [];
  for (let i = 0; i < 23; i++) {
    const one = await page.evaluate(() => {
      const c = [...document.querySelectorAll(".reader .flip-page .journal-canvas")].find((x) => x.offsetParent && x.getBoundingClientRect().width > 50);
      if (!c) return null;
      const r = c.getBoundingClientRect();
      return { a: Math.round((r.width / r.height) * 100) / 100, inside: r.width <= innerWidth + 1 && r.height <= innerHeight + 1, cls: c.classList.contains("ratio-11") ? "1:1" : c.classList.contains("ratio-916") ? "9:16" : "4:5" };
    });
    if (one) fit.push(one);
    const next = page.locator('.reader-nav [data-action="flip"][data-dir="1"]');
    if (!(await next.count()) || (await next.isDisabled())) break;
    await next.click();
    await wait(page, 250);
  }
  const want = { "9:16": 0.56, "4:5": 0.8, "1:1": 1 };
  check("C7 阅读器每页按自己的比例、在屏幕内", fit.length >= 20 && fit.some((f) => f.cls === "1:1") && fit.every((f) => f.inside && Math.abs(f.a - want[f.cls]) < 0.03), JSON.stringify(fit.slice(0, 4)) + ` (${fit.length})`);
  await SS.leaveReader(page);
  // C8 export heights.
  const heights = await page.evaluate(async () => {
    const ex = await import("./js/export.mjs");
    return [ex.pageHeightOf({ pageRatio: "9:16" }), ex.pageHeightOf({}), ex.pageHeightOf({ pageRatio: "1:1" })];
  });
  check("C8 导出高度 1920 / 1350 / 1080", JSON.stringify(heights) === "[1920,1350,1080]", JSON.stringify(heights));
  const sq = mix.find((m) => m.pageRatio === "1:1");
  const drawn = await page.evaluate(async (m) => {
    const ex = await import("./js/export.mjs");
    const c = await ex.renderJournalCanvas(m, { dayPage: false });
    return [c.width, c.height];
  }, sq);
  check("C8 方形页导出为正方形图片", drawn[0] === drawn[1], JSON.stringify(drawn));
  check("C · 没有页面错误", !errors.length, errors.join(" | "));
  await context.close();
}

// ---------------------------------------------------------------- C9
async function english(browser) {
  for (const width of [375, 430]) {
    const { context, page, errors } = await boot(browser, { lang: "en", width, height: width === 375 ? 667 : 932 });
    await fire(page, "new-book");
    await page.waitForSelector("#form-dialog[open] input[name=title]");
    const text = await page.locator('#dialog-form details[data-book-section="settings"]').evaluate((d) => {
      d.open = true;
      return d.innerText;
    });
    check(`C9 ${width} 英文新手帐比例说明`, /Page shape/.test(text) && /Classic journal paper/.test(text), text.slice(0, 80));
    const overflow = await page.locator(".ratio-choices").evaluate((el) => el.scrollWidth > el.clientWidth + 1);
    check(`C9 ${width} 比例选项不溢出`, !overflow);
    await closeSheets(page);
    await fire(page, "book-style-open", { book: "mix" });
    await page.waitForSelector("#choose-dialog[open] .bs-sheet");
    await page.locator('.bs-ratio [data-value="9:16"]').click();
    await wait(page);
    const sheet = await page.locator(".bs-sheet").evaluate((el) => ({ over: el.scrollWidth > el.clientWidth + 1, text: el.innerText }));
    check(`C9 ${width} 英文整本书风格：比例和说明`, !sheet.over && /Page shape/.test(sheet.text) && /pages will change/.test(sheet.text), sheet.text.slice(0, 80));
    check(`C9 ${width} 没有页面错误`, !errors.length, errors.join(" | "));
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const only = process.env.ONLY || "";
    if (!only || only.includes("A")) await pageManager(browser);
    if (!only || only.includes("B")) await bookStyle(browser);
    if (!only || only.includes("C")) await ratio(browser);
    if (!only || only.includes("E")) await english(browser);
    console.log(`\nv217: ${passed} checks passed${failures.length ? `, ${failures.length} failed` : ""}`);
    if (failures.length) process.exitCode = 1;
  } catch (error) {
    console.error(error);
    console.log(`v217: ${passed} checks passed, 1 failed`);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
