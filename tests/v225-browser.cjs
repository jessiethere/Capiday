// V10.118 · QA round 4 small P2 / P3 fixes (2026-12-05). Chromium, synthetic data only.
//  A · CAP-136 / C12 / X6: deleting a page, a whole day and 永久删除 in
//      最近删除 ask with a red button named for what it does (删除 /
//      永久删除); the first 永久删除 question names the page by its first
//      words, not all 150 characters
//  B · Z4-5 / C8: two pages of a day ticked in 第 X 页 ▾ and deleted say
//      「删除这 2 页…」 (English: these 2 pages); Z4-6 / C9: the month's
//      「这个月留下了 N 天」 counts one day fewer after; C13: 恢复刚删除的这一天
//      is a real button
//  C · CAP-111 / C7 / N5: a toast goes when another page opens, and when its
//      time is up its words are gone from the page too
//  D · CAP-127 / C6 / X7: a page made with 自己写, opened with 编辑 and not
//      touched, says 已完成 (not 有修改，还没点完成); typing says it
//  E · C11: with 首页隐藏今天的内容 on, 自己写 on Home says how many drafts
//      and their journal, not their words
//  F · QA-B N5: the Reader's hint shows the first 3 times only, and once
//      faded it is gone from the page
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
const fs = require("fs");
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
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const PARA = "今天的风很轻，街角的面包店飘出黄油的香味，我在路边站了好一会儿。";
const squash = (s) => String(s || "").replace(/\s+/g, "");

async function boot(browser, { lang = "zh-CN", width = 390, height = 844, seed = null } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript((l) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    localStorage.setItem("little-days.language", l);
    localStorage.setItem("test.keepJot", "1");
    localStorage.setItem("little-days.with-samples", "0");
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
  if (seed) {
    await page.evaluate(seed);
    await page.reload();
    await page.waitForSelector(".hero");
  }
  return { context, page, errors };
}
const dialogNow = (page) =>
  page.evaluate(() => {
    const d = document.querySelector("#confirm-dialog[open]");
    if (!d) return null;
    return { text: d.querySelector("#confirm-message")?.textContent || "", ok: d.querySelector("#confirm-ok")?.textContent || "", danger: d.querySelector("#confirm-ok")?.classList.contains("danger") || false };
  });
const answer = async (page, ok = true) => {
  await page.locator(`#confirm-dialog[open] #confirm-${ok ? "ok" : "cancel"}`).click();
  await wait(page, 600);
};
const LONG = "今天下午去了城西的旧书店，老板推荐了一本讲植物的小书，我坐在窗边翻了一下午，外面下着小雨，店里很安静，只有翻书的声音。回家的路上买了两个热乎乎的烤红薯，一边走一边吃，觉得这样的周末真好。晚上又把那本小书翻出来看了几页，里面讲到苔藓怎样在石头缝里慢慢长大，不着急，也不停下。";

// A · danger buttons: a page, a whole day, 永久删除 (both questions).
async function partA(browser) {
  const title = LONG.slice(0, 150);
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    s.entries.push({ id: "e-del", date: "2026-11-18", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [{ id: "long1", time: "15:00", title: ${JSON.stringify(title)}, body: "", bookId: "daily", tags: [], mood: "", layers: [], media: [] },
                { id: "short1", time: "20:00", title: "烤红薯", body: "两个。", bookId: "daily", tags: [], mood: "", layers: [], media: [] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  await fire(page, "read-delete", { date: "2026-11-18", moment: "long1" });
  await wait(page, 500);
  const one = await dialogNow(page);
  check("A: deleting a page asks with a red 删除", one && one.danger && one.ok === "删除", JSON.stringify(one));
  await answer(page);
  await fire(page, "read-delete", { date: "2026-11-18", moment: "short1" });
  await wait(page, 500);
  const last = await dialogNow(page);
  check("A: deleting the day's last page (the whole day) asks with a red 删除", last && /这一天将没有记录/.test(last.text) && last.danger && last.ok === "删除", JSON.stringify(last));
  await answer(page, false);
  await fire(page, "trash-open");
  await wait(page, 700);
  const id = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    return (s.trash || []).find((x) => (x.pages || []).some((p) => (p.entry || p.draft)?.title?.startsWith("今天下午")))?.id || "";
  });
  check("A: the long page is in 最近删除", Boolean(id), id);
  await fire(page, "trash-forever", { id });
  await wait(page, 500);
  const first = await dialogNow(page);
  check("A: 永久删除 · the first question has a red 永久删除", first && first.danger && first.ok === "永久删除", JSON.stringify(first && { ok: first.ok, danger: first.danger }));
  check("A: 永久删除 · it names the page by its first words, not all 150 characters", first && first.text.includes(title.slice(0, 20) + "…") && !first.text.includes(title.slice(0, 40)), first?.text);
  await answer(page);
  const second = await dialogNow(page);
  check("A: 永久删除 · the second question has a red 永久删除 too", second && second.danger && second.ok === "永久删除", JSON.stringify(second && { ok: second.ok, danger: second.danger }));
  await answer(page);
  const gone = await page.evaluate((x) => !(JSON.parse(localStorage.getItem("little-days.v1")).trash || []).some((i) => i.id === x), id);
  check("A: and the page is deleted for good", gone);
  check("A: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// B · two pages ticked and deleted (the day's only pages); the month's count
// and 恢复刚删除的这一天 in the Calendar after.
async function partB(browser, lang = "zh-CN") {
  const d = new Date();
  const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    const pg = (id, title) => ({ id, time: "09:00", title, body: title + "的记录。", bookId: "daily", tags: [], mood: "", layers: [], media: [] });
    s.entries.push({ id: "e-1", date: "${ym}-01", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now, moments: [pg("p1", "早饭"), pg("p2", "午饭")] });
    s.entries.push({ id: "e-2", date: "${ym}-02", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now, moments: [pg("p3", "晚饭")] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const en = lang !== "zh-CN";
  const tag = en ? "B (English)" : "B";
  const { context, page, errors } = await boot(browser, { seed, lang });
  const kept = () => page.evaluate(() => document.querySelector(".cal-kept")?.textContent || "");
  await fire(page, "nav", { page: "calendar" });
  await wait(page, 600);
  const before = await kept();
  await fire(page, "read-edit", { date: `${ym}-01`, moment: "p1" });
  await page.waitForSelector(".sv-title");
  await wait(page, 600);
  await page.locator(".sv-title").click();
  await wait(page, 400);
  await page.locator('#choose-dialog [data-action="pages-pick-toggle"]').click();
  await wait(page, 300);
  for (const m of ["p1", "p2"]) {
    await page.locator(`#choose-dialog [data-action="pages-pick"][data-moment="${m}"]`).click();
    await wait(page, 200);
  }
  await page.locator('#choose-dialog [data-action="pages-delete-many"]').click();
  await wait(page, 500);
  const ask = await dialogNow(page);
  if (en) check(`${tag}: two pages ticked say 'these 2 pages'`, ask && /these 2 pages/.test(ask.text) && !/this page/i.test(ask.text) && ask.danger && ask.ok === "Delete", JSON.stringify(ask));
  else check(`${tag}: two pages ticked say 「删除这 2 页」, with a red 删除`, ask && /删除这 2 页/.test(ask.text) && !/这一页/.test(ask.text) && ask.danger && ask.ok === "删除", JSON.stringify(ask));
  await answer(page);
  await wait(page, 600);
  const after = await kept();
  const n = (s) => Number((String(s).match(/\d+/) || ["0"])[0]);
  check(`${tag}: the month's count says one day fewer after the day was deleted`, n(before) === 2 && n(after) === 1, `${before} → ${after}`);
  const btn = await page.evaluate(() => {
    const b = document.querySelector('.date-summary [data-action="day-restore"]');
    if (!b) return null;
    const cs = getComputedStyle(b);
    return { text: b.textContent, border: parseFloat(cs.borderTopWidth), pad: parseFloat(cs.paddingLeft), bg: cs.backgroundColor, h: b.getBoundingClientRect().height };
  });
  check(`${tag}: 恢复刚删除的这一天 is a button (border, padding, a background)`, btn && btn.border >= 1 && btn.pad >= 8 && !/rgba\(0, 0, 0, 0\)|transparent/.test(btn.bg) && btn.h >= 36, JSON.stringify(btn));
  await page.locator('.date-summary [data-action="day-restore"]').click();
  await wait(page, 600);
  check(`${tag}: and it brings the day back`, n(await kept()) === 2, await kept());
  check(`${tag}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}
const partBen = (browser) => partB(browser, "en");

// C · toasts: gone when another page opens; when the time is up, gone from
// the page (not only see-through).
async function partC(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    const pg = (id, title) => ({ id, time: "09:00", title, body: title + "的记录。", bookId: "daily", tags: [], mood: "", layers: [], media: [] });
    s.entries.push({ id: "e-t", date: "2026-11-10", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now, moments: [pg("t1", "早饭"), pg("t2", "午饭"), pg("t3", "晚饭")] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  const toastNow = () => page.evaluate(() => ({ visible: document.querySelector("#toast").classList.contains("visible"), text: document.querySelector("#toast").textContent.trim() }));
  await fire(page, "read-delete", { date: "2026-11-10", moment: "t1" });
  await wait(page, 400);
  await answer(page);
  const shown = await toastNow();
  check("C: deleting a page says so (a toast with 撤销)", shown.visible && /最近删除|删除/.test(shown.text), JSON.stringify(shown));
  await wait(page, 1500);
  await fire(page, "nav", { page: "books" });
  await wait(page, 500);
  const moved = await toastNow();
  check("C: on another tab the toast is gone (seen and in the page's words)", !moved.visible && !moved.text, JSON.stringify(moved));
  await fire(page, "nav", { page: "home" });
  await wait(page, 500);
  await fire(page, "read-delete", { date: "2026-11-10", moment: "t2" });
  await wait(page, 400);
  await answer(page);
  check("C: a second toast shows", (await toastNow()).visible);
  await wait(page, 7000);
  const later = await toastNow();
  check("C: staying on the page, the toast is gone after its time (words too)", !later.visible && !later.text, JSON.stringify(later));
  const open = await page.evaluate(() => { try { return document.querySelector("#toast").matches(":popover-open"); } catch { return false; } });
  check("C: and it no longer sits on top of the page", !open);
  // A toast said as a page opens (收进手帐 → the Reader) is not lost.
  await page.evaluate(() => localStorage.setItem("little-days.jot-drafts", "[]"));
  await fire(page, "today-write");
  await page.waitForSelector("textarea");
  await page.locator("textarea").first().click();
  await page.keyboard.insertText("傍晚在河边看到很多白鹭。");
  await wait(page, 400);
  await fire(page, "jot-save");
  await wait(page, 700);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await wait(page, 1200);
  const saved = await toastNow();
  check("C: 已收进《…》 still shows as the Reader opens", saved.visible && /已收进/.test(saved.text), JSON.stringify(saved));
  await wait(page, 1500);
  await fire(page, "reader-back");
  await wait(page, 500);
  const shelf = await toastNow();
  check("C: and it does not follow to the shelf", !shelf.visible && !shelf.text, JSON.stringify(shelf));
  check("C: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// D · 自己写 → the Reader → 编辑, nothing changed: 已完成; then a change.
async function partD(browser) {
  const { context, page, errors } = await boot(browser);
  const d = today();
  await fire(page, "today-write");
  await page.waitForSelector("textarea");
  await page.locator("textarea").first().click();
  await page.keyboard.insertText("读城南旧事，英子送别爸爸那一段。");
  await wait(page, 500);
  await fire(page, "jot-save");
  await wait(page, 700);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await wait(page, 2000);
  const made = await page.evaluate((date) => (JSON.parse(localStorage.getItem("little-days.v1")).entries.find((e) => e.date === date && !e.isDemo)?.moments || []).find((m) => /英子/.test(m.title + m.body))?.id || "", d);
  check("D: the 自己写 page is saved", Boolean(made));
  await fire(page, "read-edit", { date: d, moment: made });
  await page.waitForSelector("#draft-status");
  await wait(page, 1500);
  const status = () => page.evaluate(() => document.querySelector("#draft-status .ds-status")?.dataset.status + " | " + (document.querySelector("#draft-status")?.innerText || "").replace(/\s+/g, " "));
  const s1 = await status();
  check("D: opened with 编辑 and not touched, the Studio says 已完成 (no 有修改)", /^completed/.test(s1) && !/有修改/.test(s1), s1);
  await page.locator('#journal-canvas [data-inline-layer][data-bind="title"]').dblclick();
  await page.keyboard.press(SS.END_OF_LINE);
  await page.keyboard.insertText("真好");
  await wait(page, 1500);
  const s2 = await status();
  check("D: after a real change it says 有修改，还没点完成", /^changed/.test(s2) && /有修改/.test(s2), s2);
  check("D: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// E · 首页隐藏今天的内容 on: 自己写's chooser shows no words of the draft.
async function partE(browser) {
  const words = "今天和小林在咖啡馆聊了很久，关于搬家的事情还没有决定。";
  const seed = new Function(`
    localStorage.setItem("little-days.jot-drafts", JSON.stringify([{ id: "jd-1", from: "free", date: "2026-12-01", text: ${JSON.stringify(words)}, photos: [], book: "daily", at: new Date().toISOString() }]));
    localStorage.setItem("little-days.hide-today", "1");`);
  const { context, page, errors } = await boot(browser, { seed });
  const home = await page.evaluate(() => document.querySelector("#app").innerText);
  check("E: (Home itself shows none of the draft's words)", !home.includes("咖啡馆"));
  await fire(page, "today-write");
  await wait(page, 700);
  const sheet = await page.evaluate(() => document.querySelector("#choose-dialog[open] .jot-choice")?.innerText || "");
  check("E: 自己写 says there is 1 unfinished draft", /1 份没写完的草稿/.test(sheet), sheet);
  check("E: and names its journal", /放进《我的手帐》/.test(sheet), sheet);
  check("E: but shows none of its words", !sheet.includes("咖啡馆") && !sheet.includes("小林"), sheet);
  await page.locator('#choose-dialog[open] [data-action="jot-choice-draft"]').first().click();
  await wait(page, 700);
  const opened = await page.evaluate(() => [...document.querySelectorAll("textarea")].map((x) => x.value).join(""));
  check("E: tapping it still opens that draft with its words", opened.includes("咖啡馆"), opened);
  // With the setting off, the words are there as before.
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await page.evaluate(() => localStorage.setItem("little-days.hide-today", "0"));
  await page.reload();
  await page.waitForSelector(".hero");
  await fire(page, "today-write");
  await wait(page, 700);
  const plain = await page.evaluate(() => document.querySelector("#choose-dialog[open] .jot-choice")?.innerText || "");
  check("E: with the setting off the draft's first words show as before", plain.includes("咖啡馆"), plain);
  check("E: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// F · the Reader's hint: the first 3 opens, then never; gone once faded.
async function partF(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    s.entries.push({ id: "e-r", date: "2026-11-20", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [{ id: "r1", time: "21:00", title: "公园", body: "下午去公园散步。", bookId: "daily", tags: [], mood: "", media: [], layers: [] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));
    localStorage.removeItem("little-days.reader-controls");
    localStorage.removeItem("little-days.reader-hint");`);
  const { context, page, errors } = await boot(browser, { seed });
  await page.evaluate(() => localStorage.removeItem("little-days.reader-controls"));
  const seen = [];
  for (let i = 0; i < 5; i++) {
    await fire(page, "reader-open", { book: "daily" });
    await wait(page, 300);
    seen.push(await page.evaluate(() => Boolean(document.querySelector(".reader-hint"))));
    if (i === 0) {
      await wait(page, 4800);
      const left = await page.evaluate(() => document.querySelector(".reader")?.innerText || "");
      check("F: once faded, the hint's words are gone from the Reader", !/轻点页面显示工具/.test(left), left.slice(0, 120));
    }
    await fire(page, "reader-back");
    await wait(page, 300);
  }
  check("F: the hint shows on the first 3 opens only", seen.join() === "true,true,true,false,false", seen.join());
  check("F: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const all = { partA, partB, partBen, partC, partD, partE, partF };
  try {
    for (const part of process.env.V225_PARTS ? process.env.V225_PARTS.split(",").map((n) => all["part" + n]) : Object.values(all)) {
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
