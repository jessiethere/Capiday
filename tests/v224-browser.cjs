// V10.117 · QA round 4 (2026-12-05) fixes. Chromium, synthetic data only.
//  A · CAP-155: many words typed into a 随手写 page's name line go on into its
//      words and then page after page, in order, nothing lost, nothing over
//  B · CAP-156: A+ on a long 写一句 in pages keeps every paragraph break
//  C · CAP-120 (N1 / N2): 4:5 → 9:16 → 4:5 three times through 整本书风格 —
//      App-laid pages come back exactly; a hand-arranged page never shrinks
//  D · CAP-157: a backup carries the unfinished 自己写 drafts (with their
//      photo) and 首页隐藏今天的内容; a restore on a new device brings both back
//  E · C1: a day with pages of two journals; 编辑 on the other journal's page
//      (one without tags) opens that page, with no error and no storage toast
//  F · QA r4 L1 / L1b / L5: a text box keeps every character typed (it kept
//      only 500); running past the paper it says so; the PDF draws it all,
//      on the paper
//  G · QA r4 X1: a 自己写 draft's photo shows after the App was closed
//  H · QA r4 X4: a memory book closed before 完成，留下这本 is not the
//      journal in use on Home, not counted there, and says it is unfinished
//  I · QA r4 L3: a new 随手写 on a day with an unfinished page says so first
//  J · QA r4 C5: 自己写 one short line + one photo stays one page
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
// Every page of the Studio: its words' length and whether they run past the paper.
// Pages of today's first day: words in the page order (name + words of each).
const todayWords = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const d = new Date();
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const e = s.entries.find((x) => x.date === date && !x.isDemo) || s.drafts?.[date];
    const d2 = s.drafts?.[date];
    const src = d2 && (d2.moments || []).length ? d2 : e;
    return (src?.moments || []).map((m) => ({ id: m.id, title: m.title || "", body: m.body || "", from: m.wordsFrom || "", join: m.wordsJoin ?? null }));
  });
// What the open Studio page shows: does any page's words run past the paper?
const overNow = (page) => page.evaluate(() => Boolean(document.querySelector(".words-over")));

// A · CAP-155: 600 characters typed into a 随手写 page's name line.
async function partA(browser) {
  const { context, page, errors } = await boot(browser);
  await page.locator("[data-action=nav]", { hasText: "创作" }).click();
  await wait(page, 900);
  await page.locator("[data-action=quick-way]", { hasText: "随手写" }).click();
  await wait(page);
  await page.locator("[data-action=quick-start]").click();
  await page.waitForSelector("#journal-canvas .canvas-title");
  await wait(page, 1200);
  const skip = page.getByText("跳过", { exact: true });
  if (await skip.isVisible().catch(() => false)) await skip.click();
  const P = "周末去了城西的旧书店，老板推荐了一本讲植物的小书。我坐在窗边翻了一下午，外面下着小雨，店里很安静。回家的路上买了两个热乎乎的烤红薯。";
  const words = P.repeat(10).slice(0, 600);
  await page.evaluate(() => document.querySelector("#journal-canvas .canvas-title").focus());
  await page.keyboard.insertText(words);
  await wait(page, 900);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.waitForSelector(".words-over", { timeout: 5000 });
  await page.locator(".words-over").click();
  await wait(page, 2500);
  const pages = await todayWords(page);
  const all = pages.map((p, i) => (i ? p.join || "" : "") + p.title + p.body).join("");
  check("A: CAP-155 · all 600 characters are kept, in order", all.replace(/\s/g, "") === words.replace(/\s/g, ""), `${all.length} chars, pages ${pages.map((p) => p.title.length + "+" + p.body.length).join(" / ")}`);
  check("A: CAP-155 · the name stays a short name (the rest went to the words)", [...pages[0].title].length < 60, String(pages[0].title.length));
  check("A: CAP-155 · the pages follow one another (each carries on the one before)", pages.slice(1).every((p, i) => p.from === pages[i].id), JSON.stringify(pages.map((p) => [p.id, p.from])));
  // Every page fits its paper: walk them in the Studio.
  const runOver = [];
  for (const p of pages) {
    await fire(page, "select-moment", { moment: p.id });
    await wait(page, 500);
    if (await overNow(page)) runOver.push(p.id);
  }
  check("A: CAP-155 · no page runs past the paper after one 接到下一页", runOver.length === 0, runOver.join(","));
  check("A: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// B · CAP-156: a long 写一句 in paragraphs, saved as pages; A+ twice on page
// 2, then 接到下一页: every paragraph break stays (two were lost before).
async function partB(browser) {
  const filler = "今天的风很轻，街角的面包店飘出黄油的香味，我在路边站了好一会儿";
  const body = [1, 2, 3].map((p) => Array.from({ length: 8 }, (_, s) => `【${p}-${s + 1}】${filler}。`).join("")).join("\n");
  const { context, page, errors } = await boot(browser);
  await fire(page, "today-write");
  await page.waitForSelector("textarea");
  await page.locator("textarea").first().click();
  await page.keyboard.insertText(body);
  await wait(page, 800);
  await fire(page, "jot-save");
  await wait(page, 2500);
  const saved = await todayWords(page);
  // The words of the chain read in order: a page's own words, and between two
  // pages the break kept in wordsJoin (unless a page's words already hold it).
  const chainText = (pages) =>
    pages.reduce((all, p, i) => all + (i && p.join && !/\n$/.test(all) && !/^\n/.test(p.title) ? p.join : "") + p.title, "");
  check("B: the 写一句 is kept as pages, paragraphs whole", saved.length >= 3 && chainText(saved) === body, `${saved.length} pages`);
  await fire(page, "open-day", { date: today() });
  await wait(page, 1000);
  await page.locator('[data-action="read-edit"]').first().click();
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  await fire(page, "select-moment", { moment: saved[1].id });
  await wait(page, 800);
  const words = page.locator("#journal-canvas .bound-text").first();
  await words.click();
  await wait(page, 500);
  await page.locator('[data-action="text-style"]').filter({ visible: true }).first().click().catch(() => {});
  await wait(page, 600);
  for (let n = 0; n < 2; n++) {
    await page.locator("button", { hasText: "A+" }).filter({ visible: true }).first().click();
    await wait(page, 600);
  }
  await page.locator('[data-action="tool-close"]').filter({ visible: true }).first().click().catch(() => {});
  await wait(page, 800);
  for (let n = 0; n < 5 && (await overNow(page)); n++) {
    await page.locator(".words-over").first().click();
    await wait(page, 2000);
  }
  const pages = await todayWords(page);
  const text = chainText(pages);
  const sizes = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const all = [...s.entries, ...Object.values(s.drafts || {})].flatMap((e) => e.moments || []);
    return all.flatMap((m) => (m.layers || []).filter((l) => l.bind === "title").map((l) => l.fontSize));
  });
  check("B: A+ took effect (the words are bigger)", sizes.some((x) => x > 16), sizes.join(","));
  console.log("   pages", pages.length, "joins", pages.map((p) => JSON.stringify(p.join)).join(","), "ends", pages.map((p) => JSON.stringify(p.title.slice(-1))).join(","));
  const breaks = (x) => (x.match(/\n/g) || []).length;
  check("B: CAP-156 · after A+ and 接到下一页, every word is there in order", text.replace(/\s/g, "") === body.replace(/\s/g, ""), `${text.length} / ${body.length}`);
  check("B: CAP-156 · both paragraph breaks are kept (no two paragraphs joined)", breaks(text) === breaks(body) && text.includes("\n【2-1】") && text.includes("\n【3-1】"), `${breaks(text)} of ${breaks(body)}; joins ${pages.map((p) => JSON.stringify(p.join)).join(",")}`);
  check("B: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// C · CAP-120 (QA r4 N1 / N2, P0 rule): page shape there and back through
// 整本书风格. A page the App laid out gets its own layout back exactly; a page
// arranged by hand and moved while 9:16 does not shrink on each round trip.
async function partC(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    const free = { id: "free", time: "09:00", title: "手排", body: "", bookId: "daily", layoutTemplate: "scrapbook", layoutEdited: true, template: "minimal", layers: [
      { id: "fp", kind: "photo", text: "", mediaRef: "", x: 30, y: 25, w: 40, h: 30, rotation: 0, scale: 1 },
      { id: "ft", kind: "text", text: "手写的字", x: 50, y: 70, rotation: 0, scale: 1, fontSize: 16 },
      { id: "fs", kind: "sticker", text: "🌿", x: 80, y: 85, rotation: 0, scale: 1 }], media: [] };
    s.entries.push({ id: "e-rt", date: "2026-11-20", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now, moments: [free] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  // Pages the App lays out itself: a long 写一句 saved into the same journal.
  const filler = "今天的风很轻，街角的面包店飘出黄油的香味，我在路边站了好一会儿";
  await fire(page, "today-write");
  await page.waitForSelector("textarea");
  await page.locator("textarea").first().click();
  await page.keyboard.insertText(Array.from({ length: 14 }, (_, i) => `【${i + 1}】${filler}。`).join(""));
  await wait(page, 600);
  await fire(page, "jot-save");
  await wait(page, 2500);
  const snap = () =>
    page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const out = {};
      for (const e of s.entries) for (const m of e.moments || []) if ((m.bookId || e.bookId) === "daily") out[m.id] = { ratio: m.pageRatio || "4:5", auto: m.layoutTemplate === "scrapbook" && !m.layoutEdited, layers: (m.layers || []).map((l) => [l.id, l.kind, l.x, l.y, l.w, l.h, l.scale, l.rotation, l.text || "", l.bind || ""].join("|")).join(";"), style: [m.layoutStyle || "", m.layoutVariant ?? "", m.template || ""].join("|") };
      return out;
    });
  const start = await snap();
  const autoIds = Object.keys(start).filter((id) => start[id].auto);
  check("C: the book has pages the App laid out (写一句) and one arranged by hand", autoIds.length >= 2 && start.free, `${autoIds.length} auto`);
  const setRatio = async (ratio) => {
    await fire(page, "book-style-open", { book: "daily" });
    await wait(page, 700);
    await fire(page, "bs-set", { key: "ratio", value: ratio });
    await wait(page, 500);
    await fire(page, "bs-apply");
    await wait(page, 700);
    if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-ok").click();
    await wait(page, 900);
  };
  const photoW = [];
  for (let round = 0; round < 3; round++) {
    await setRatio("9:16");
    const tall = await snap();
    if (!round) check("C: 9:16 applied to every page", Object.values(tall).every((p) => p.ratio === "9:16"), JSON.stringify(Object.values(tall).map((p) => p.ratio)));
    // While 9:16, the hand-arranged page's sticker is moved a little (an edit in between).
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const m = s.entries.flatMap((e) => e.moments || []).find((x) => x.id === "free");
      m.layers.find((l) => l.id === "fs").x += 1;
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    });
    await page.reload();
    await page.waitForSelector(".hero");
    await setRatio("4:5");
    const back = await snap();
    photoW.push(Number(back.free.layers.split(";").find((x) => x.startsWith("fp|")).split("|")[4]));
  }
  const end = await snap();

  check("C: N2 · every page the App laid out is exactly as it was after 3 round trips", autoIds.every((id) => end[id] && end[id].layers === start[id].layers && end[id].style === start[id].style && end[id].ratio === "4:5"), autoIds.filter((id) => end[id]?.layers !== start[id].layers).join(","));
  check("C: N1 · the hand-arranged page does not shrink round after round", photoW.every((w) => Math.abs(w - 40) < 0.05), photoW.join(" → "));
  const fl = (snapRow) => snapRow.layers.split(";").map((x) => x.split("|"));
  const f0 = fl(start.free), f1 = fl(end.free);
  check("C: N1 · its photo and words keep their place and size (only the moved sticker moved)", f0.every((a, i) => a[0] === "fs" || a.slice(2, 7).every((v, k) => Math.abs(Number(v || 0) - Number(f1[i][2 + k] || 0)) < 0.05)), JSON.stringify({ f0, f1 }));
  check("C: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// D · CAP-157 (QA r4 C3 / X2 / C4): drafts and the privacy choice travel with
// a backup. Device 1 has an unfinished 自己写 draft with a photo and keeps
// today hidden on Home; device 2 (a fresh browser) restores the file.
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
async function partD(browser) {
  const seed = new Function(`return (async () => {
    const { MediaStore } = await import("./js/media.mjs");
    const m = new MediaStore();
    const bin = Uint8Array.from(atob("${PNG}"), (c) => c.charCodeAt(0));
    const ref = await m.put(new Blob([bin], { type: "image/png" }), { name: "jot.png" });
    m.close();
    const at = new Date().toISOString();
    const d = new Date();
    const date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    localStorage.setItem("little-days.jot-drafts", JSON.stringify([{ id: "jd-backup", from: "free", date, prompt: null, text: "备份前的草稿：明天上午去看牙医", voice: null, photos: [{ reference: typeof ref === "string" && ref.startsWith("media:") ? ref : "media:" + (ref.id || ref), name: "jot.png", aspect: 1 }], book: "daily", at, created: at }]));
    localStorage.setItem("little-days.hide-today", "1");
  })()`);
  const one = await boot(browser, { seed });
  const p1 = one.page;
  const draftRef = await p1.evaluate(() => JSON.parse(localStorage.getItem("little-days.jot-drafts"))[0].photos[0].reference);
  check("D: device 1 has the draft with a photo and keeps today hidden", /^media:/.test(draftRef) && (await p1.evaluate(() => localStorage.getItem("little-days.hide-today"))) === "1", draftRef);
  if (!(await p1.locator(".settings-gear").count())) await SS.goTab(p1, "home");
  await p1.locator(".settings-gear").first().click();
  await p1.waitForSelector('[data-action="backup"]');
  const [download] = await Promise.all([p1.waitForEvent("download"), SS.backupGo(p1)]);
  const raw = fs.readFileSync(await download.path());
  const file = JSON.parse(raw.toString("utf8"));
  const jd = file.state?.jotDrafts || [];
  check("D: the backup file holds the draft, its words and its photo file", jd.length === 1 && /看牙医/.test(jd[0].text) && file.media.some((x) => "media:" + x.id === jd[0].photos[0].reference), JSON.stringify(jd).slice(0, 200));
  check("D: the backup file says today is kept hidden on Home", file.state?.prefs?.hideToday === true, JSON.stringify(file.state?.prefs || null));
  check("D: device 1 had no page errors", !one.errors.length, one.errors.join(" | "));
  await one.context.close();

  const two = await boot(browser);
  const p2 = two.page;
  check("D: device 2 starts with no draft and today shown", !String(await p2.evaluate(() => localStorage.getItem("little-days.jot-drafts") || "")).includes("看牙医") && (await p2.evaluate(() => localStorage.getItem("little-days.hide-today"))) !== "1");
  if (!(await p2.locator(".settings-gear").count())) await SS.goTab(p2, "home");
  await p2.locator(".settings-gear").first().click();
  await p2.waitForSelector('[data-action="restore-backup"]');
  await p2.locator('[data-action="restore-backup"]').click();
  await p2.waitForSelector('#choose-dialog[open] [data-action="restore-pick"]');
  const [chooser] = await Promise.all([p2.waitForEvent("filechooser"), p2.locator('#choose-dialog [data-action="restore-pick"]').click()]);
  await chooser.setFiles({ name: "Capiday-Backup.json", mimeType: "application/json", buffer: raw });
  await p2.waitForSelector('#choose-dialog[open] [data-action="restore-continue"]', { timeout: 30000 });
  const draftsRow = await p2.evaluate(() => [...document.querySelectorAll("#choose-dialog .rs-compare tr")].map((r) => r.innerText.replace(/\s+/g, " ")).find((x) => /草稿/.test(x)) || "");
  check("D: the preview counts the draft in the backup", /草稿\s*1\b/.test(draftsRow), draftsRow);
  await SS.restoreGo(p2);
  await wait(p2, 800);
  const after = await p2.evaluate(async () => {
    const list = JSON.parse(localStorage.getItem("little-days.jot-drafts") || "[]");
    const d = list.find((x) => /看牙医/.test(x.text));
    let bytes = 0;
    if (d) {
      const { MediaStore } = await import("./js/media.mjs");
      const m = new MediaStore();
      bytes = (await m.readable(d.photos[0].reference.replace(/^media:/, ""))) ? 1 : 0;
      m.close();
    }
    return { found: Boolean(d), photo: d?.photos?.[0]?.reference || "", bytes, hide: localStorage.getItem("little-days.hide-today") };
  });
  check("D: after the restore the draft is back with its words", after.found, JSON.stringify(after));
  check("D: and its photo opens on device 2", after.bytes === 1, JSON.stringify(after));
  check("D: 首页隐藏今天的内容 is on again", after.hide === "1", JSON.stringify(after));
  await p2.reload();
  await p2.waitForSelector(".hero");
  check("D: Home still offers the draft after reopening", /草稿/.test(await p2.locator("#app").innerText()));
  check("D: device 2 had no page errors", !two.errors.length, two.errors.join(" | "));
  await two.context.close();
}

// E · C1 (QA r4): one day holds pages of 日常 and one page of 读书笔记 that
// has no tags / mood / font (as 自己写 and 从草稿继续 made them). 编辑 on that
// page from 读书笔记's reader opens that page — not 日常's first page — with
// no page error and no 「操作未保存」 toast.
async function partE(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    const daily = s.books.find((b) => b.id === "daily");
    if (!s.books.some((b) => b.id === "y-read")) s.books.push({ ...structuredClone(daily), id: "y-read", title: "读书笔记", description: "", tags: [] });
    const p = (id, title, body, extra = {}) => ({ id, time: "09:0" + id.length, title, body, bookId: "daily", tags: ["散步"], mood: "", font: "serif", layers: [], media: [], ...extra });
    const reading = { id: "rd-1", time: "21:00", title: "城南旧事", body: "读到英子送别爸爸那一段，心里一紧。", bookId: "y-read", layers: [], media: [] };
    s.entries.push({ id: "e-mix", date: "2026-11-21", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [p("d1", "太极拳", "早上在公园打太极拳。"), p("d22", "早饭", "豆浆油条。"), reading, p("d333", "晚饭", "番茄炒蛋。")] });
    // The day also has an unfinished edit (从草稿继续写), as in the report:
    // its copy of the 读书笔记 page has no tags either.
    s.drafts = s.drafts || {};
    s.drafts["2026-11-21"] = { ...structuredClone(s.entries[s.entries.length - 1]), moments: [p("d1", "太极拳", "早上在公园打太极拳。"), p("d22", "早饭", "豆浆油条。"), structuredClone(reading), p("d333", "晚饭", "番茄炒蛋。"), { id: "dent", time: "10:00", title: "看牙医", body: "明天上午去看牙医", bookId: "daily", layers: [], media: [] }] };
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  await fire(page, "reader-open", { book: "y-read" });
  await wait(page, 900);
  await fire(page, "read-edit", { date: "2026-11-21", moment: "rd-1" });
  await wait(page, 1200);
  const shown = await page.evaluate(() => ({ title: document.querySelector("[data-studio-title]")?.textContent || "", paper: document.querySelector(".studio, #app")?.innerText || "", toast: [...document.querySelectorAll(".toast, [role=status]")].map((x) => x.innerText).join(" ") }));
  check("E: the Studio opens the 读书笔记 page that was tapped", shown.title === "城南旧事" && !/太极拳/.test(shown.paper), shown.title + " | " + shown.paper.slice(0, 160));
  check("E: no 「操作未保存」 toast", !/操作未保存|存储空间/.test(shown.toast + shown.paper), shown.toast);
  // 页面信息 for that page opens too (it showed the tags field that threw).
  await fire(page, "tool", { tool: "details" });
  await wait(page, 600);
  const details = await page.evaluate(() => ({ tags: Boolean(document.querySelector(".write-tags")), title: document.querySelector(".write-title")?.value || "" }));
  check("E: 页面信息 opens for that page, with its name and an empty tags line", details.tags && details.title === "城南旧事", JSON.stringify(details));
  check("E: no page errors (tags missing on the page)", !errors.length, errors.join(" | "));
  // E2 · the same in one sitting, as reported: 自己写 a line into 读书笔记
  // (the day already has 日常 pages), its Reader opens → 编辑.
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  const d = today();
  await page.evaluate((date) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    s.entries.push({ id: "e-today", date, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: ["太极拳", "早饭", "午饭"].map((title, i) => ({ id: "t" + i, time: "0" + (7 + i) + ":00", title, body: title + "的记录。", bookId: "daily", tags: [], mood: "", font: "serif", layers: [], media: [] })) });
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, d);
  await page.reload();
  await page.waitForSelector(".hero");
  await fire(page, "today-write");
  await page.waitForSelector("textarea");
  await page.locator("textarea").first().click();
  await page.keyboard.insertText("读城南旧事，英子送别爸爸那一段。");
  await wait(page, 500);
  await fire(page, "jot-save");
  await wait(page, 700);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"][data-book="y-read"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"][data-book="y-read"]').click();
  else {
    await fire(page, "book-pick", { book: "y-read" });
  }
  await wait(page, 2000);
  const made = await page.evaluate((date) => (JSON.parse(localStorage.getItem("little-days.v1")).entries.find((e) => e.date === date && !e.isDemo)?.moments || []).find((m) => (m.bookId) === "y-read" && /英子/.test(m.title + m.body))?.id || "", d);
  check("E2: the line is saved into 读书笔记 on a day that has 日常 pages", Boolean(made), made);
  await fire(page, "read-edit", { date: d, moment: made });
  await wait(page, 1200);
  const shown2 = await page.evaluate(() => ({ title: document.querySelector("[data-studio-title]")?.textContent || "", count: document.querySelector(".sv-title small")?.textContent || "", paper: document.querySelector("#app")?.innerText || "", toast: [...document.querySelectorAll(".toast, [role=status]")].map((x) => x.innerText).join(" ") }));
  check("E2: 编辑 opens that 读书笔记 page (not 日常's first page)", !/太极拳/.test(shown2.title) && /第 1 页 · 共 1 页/.test(shown2.count) && /英子/.test(shown2.paper), JSON.stringify({ t: shown2.title, c: shown2.count }));
  check("E2: no 「操作未保存」 toast", !/操作未保存|存储空间/.test(shown2.toast + shown2.paper), shown2.toast);
  await fire(page, "tool", { tool: "details" });
  await wait(page, 600);
  const d2 = await page.evaluate(() => ({ tags: Boolean(document.querySelector(".write-tags")), text: document.body.innerText }));
  check("E2: 页面信息 opens for it (this page has no tags yet) with no 「操作未保存」", d2.tags && !/操作未保存|存储空间/.test(d2.text), JSON.stringify({ tags: d2.tags, toast: (d2.text.match(/操作未保存[^\n]*/) || [""])[0] }));
  check("E2: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// F · QA r4 L1 (data integrity): 700 characters typed into a text box on a
// free page are all kept (only the first 500 were); past the paper the
// Studio says so (完成 does not offer 接到下一页 for it); the PDF page draws
// every character, inside the paper.
async function partF(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date().toISOString();
    s.entries.push({ id: "e-box", date: "2026-11-22", title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now,
      moments: [{ id: "bx", time: "21:00", title: "夜里", body: "", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "scrapbook", layoutEdited: true, template: "minimal", media: [],
        layers: [{ id: "tb", kind: "text", text: "开头。", x: 50, y: 70, w: 80, scale: 1, rotation: 0, fontSize: 16, color: "#2F2A26", align: "left" }] }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  await fire(page, "read-edit", { date: "2026-11-22", moment: "bx" });
  await page.waitForSelector('#journal-canvas [data-inline-layer="tb"]');
  const words = Array.from({ length: 40 }, (_, i) => `第${i + 1}段：晚上回家的路上想了很多事情。`).join("");
  await page.locator('#journal-canvas [data-inline-layer="tb"]').dblclick();
  await page.keyboard.press(SS.END_OF_LINE);
  await page.keyboard.insertText(words);
  await wait(page, 1500);
  const want = ("开头。" + words).length;
  const stored = () => page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const pick = (e) => (e?.moments || []).find((m) => m.id === "bx")?.layers?.find((l) => l.id === "tb")?.text || "";
    return { draft: pick(s.drafts?.["2026-11-22"]), saved: pick(s.entries.find((e) => e.id === "e-box" || e.date === "2026-11-22")) };
  });
  const mid = await stored();
  check("F: the draft keeps every character while typing (more than 500)", mid.draft.length === want && want > 500, `${mid.draft.length}/${want}`);
  const over = await page.evaluate(() => document.querySelector('.words-over[data-field="layer"]')?.textContent || "");
  check("F: running past the paper, the Studio says so (字都在 · 看全文)", /超出了纸面/.test(over), over);
  await page.locator('.words-over[data-field="layer"]').click();
  await wait(page, 500);
  const sheet = await page.evaluate(() => document.querySelector("#choose-dialog[open]")?.innerText || "");
  check("F: 看全文 shows the end of the words", /第40段/.test(sheet), sheet.slice(-80));
  await page.evaluate(() => document.querySelector("#choose-dialog")?.close());
  await fire(page, "save-entry");
  await wait(page, 1200);
  const asked = await page.locator("#confirm-dialog[open]").count();
  if (asked) await page.locator("#confirm-dialog[open] #confirm-cancel").click();
  await wait(page, 800);
  check("F: 完成 does not offer 接到下一页 for a text box", !asked);
  const end = await stored();
  check("F: after 完成 the page keeps all of it", end.saved.length === want, `${end.saved.length}/${want}`);
  await page.reload();
  await page.waitForSelector(".hero");
  check("F: and after reopening", (await stored()).saved.length === want);
  // The PDF page: every character drawn, none below or above the paper.
  const pdf = await page.evaluate(async () => {
    const { renderJournalCanvas } = await import("./js/export.mjs");
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const m = s.entries.find((e) => e.date === "2026-11-22").moments.find((x) => x.id === "bx");
    const drawn = [];
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...rest) {
      const p = this.getTransform().transformPoint(new DOMPoint(x, y));
      drawn.push({ text: String(text), y: p.y, h: this.canvas.height });
      return fill.call(this, text, x, y, ...rest);
    };
    try {
      await renderJournalCanvas({ ...m, layers: m.layers }, { dayPage: false });
    } finally {
      CanvasRenderingContext2D.prototype.fillText = fill;
    }
    const all = drawn.map((d) => d.text).join("");
    return { chars: all.replace(/\s+/g, "").length, end: /第40段/.test(all), out: drawn.filter((d) => d.y < 0 || d.y > d.h).length };
  });
  check("F: the PDF draws every character of the box", pdf.end && pdf.chars >= want - 2, JSON.stringify(pdf));
  check("F: and all of it on the paper (the box sat low on the page)", pdf.out === 0, JSON.stringify(pdf));
  check("F: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// G · QA r4 X1: a 自己写 draft with a photo, the App closed and opened again:
// 继续 shows the photo itself, not a broken picture.
async function partG(browser) {
  const seed = new Function(`return (async () => {
    const { MediaStore } = await import("./js/media.mjs");
    const m = new MediaStore();
    const c = document.createElement("canvas"); c.width = 40; c.height = 30;
    const g = c.getContext("2d"); g.fillStyle = "#c58"; g.fillRect(0, 0, 40, 30);
    const blob = await new Promise((r) => c.toBlob(r, "image/png"));
    const ref = await m.put(blob, { name: "latte.png" });
    m.close();
    const at = new Date().toISOString();
    const d = new Date();
    const date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    localStorage.setItem("little-days.jot-drafts", JSON.stringify([{ id: "jd-photo", from: "free", date, prompt: null, text: "拿铁", voice: null, photos: [{ reference: "media:" + ref, name: "latte.png", aspect: 1.33 }], book: "daily", at, created: at }]));
  })()`);
  const { context, page, errors } = await boot(browser, { seed });
  await fire(page, "jotdraft-continue", { id: "jd-photo" });
  await page.waitForSelector(".jot-thumb img");
  await page.waitForFunction(() => { const i = document.querySelector(".jot-thumb img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 }).catch(() => {});
  const img = await page.evaluate(() => { const i = document.querySelector(".jot-thumb img"); return { src: i.getAttribute("src").slice(0, 30), w: i.naturalWidth }; });
  check("G: the draft's photo shows after reopening (not a broken picture)", img.w === 40, JSON.stringify(img));
  check("G: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// H · QA r4 X4: a memory book still being made (the App was closed before
// 完成，留下这本) — Home leads with the journal really in use, 「N 本」 and
// this week's stamps leave it out; on the shelf it says it is unfinished,
// with 继续整理.
async function partH(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const now = new Date();
    const key = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const today = key(now);
    const daily = s.books.find((b) => b.id === "daily");
    s.books.push({ ...structuredClone(daily), id: "mem-d", title: "十二月的回忆", description: "", memory: { state: "draft", from: today, to: today, createdAt: now.toISOString() } });
    const old = "2026-11-20";
    s.entries.push({ id: "e-old", date: old, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: old + "T09:00:00.000Z",
      moments: [{ id: "o1", time: "09:00", title: "散步", body: "公园里走了一圈。", bookId: "daily", tags: [], mood: "", font: "serif", layers: [], media: [], updatedAt: old + "T09:00:00.000Z" }] });
    s.entries.push({ id: "e-mem", date: today, title: "", body: "", bookId: "mem-d", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now.toISOString(),
      moments: [{ id: "mm1", time: "10:00", title: "照片", body: "回忆书里的一页", bookId: "mem-d", tags: [], mood: "", font: "serif", layers: [], media: [], updatedAt: now.toISOString() }] });
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  const home = await page.evaluate(() => ({
    lead: document.querySelector(".lib-feature")?.dataset.book || "",
    sub: document.querySelector(".home-books")?.innerText || "",
    minis: [...document.querySelectorAll(".lib-mini")].map((b) => b.dataset.book),
    week: document.querySelector(".week-card")?.innerText || "",
  }));
  const books = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).books.filter((b) => b.id !== "mem-d").length);
  check("H: Home leads with the journal in use, not the unfinished memory book", home.lead === "daily" && !home.minis.includes("mem-d"), JSON.stringify(home));
  check("H: 「N 本」 leaves it out", new RegExp(String(books)).test(home.sub) && !/十二月的回忆/.test(home.sub), home.sub.slice(0, 80));
  check("H: this week's card does not count its day", !/记了\s*1\s*天|1 天/.test(home.week) || !home.week, home.week.slice(0, 80));
  await fire(page, "nav", { page: "books" });
  await wait(page, 500);
  await fire(page, "pull-book", { book: "mem-d" });
  await wait(page, 500);
  const pulled = await page.evaluate(() => ({ note: document.querySelector(".pulled-making")?.textContent || "", resume: Boolean(document.querySelector('.pulled-actions [data-action="memory-resume"][data-book="mem-d"]')) }));
  check("H: on the shelf it says it is not finished, with 继续整理", /还没做完/.test(pulled.note) && pulled.resume, JSON.stringify(pulled));
  await fire(page, "pull-book", { book: "daily" });
  await wait(page, 400);
  check("H: an ordinary journal shows no such note", !(await page.locator(".pulled-making").count()));
  await page.locator('.pulled-actions [data-action="book"]').count();
  await fire(page, "pull-book", { book: "mem-d" });
  await wait(page, 400);
  await page.locator('.pulled-actions [data-action="memory-resume"]').click();
  await wait(page, 800);
  check("H: 继续整理 opens it in Memory Studio, still a draft", (await page.locator(".memory-studio.mem-review").count()) === 1 && /完成，留下这本/.test(await page.locator(".memory-studio").innerText()));
  check("H: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// I · QA r4 L3: a page started today and never finished (the App was closed)
// is still in the day's draft. A new 随手写 says so first: 先看看那几页 opens
// it; 新写一页 goes on, and nothing else changes.
async function partI(browser) {
  const seed = new Function(`
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const d = new Date();
    const today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const now = d.toISOString();
    s.drafts = s.drafts || {};
    s.drafts[today] = { id: "e-left", date: today, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "draft", updatedAt: now,
      moments: [{ id: "left1", time: "08:40", title: "飞行模式 OFFLINE-1205 写到一半", body: "", bookId: "daily", tags: [], mood: "", font: "serif", layoutTemplate: "text", layers: [], media: [] }] };
    localStorage.setItem("little-days.v1", JSON.stringify(s));`);
  const { context, page, errors } = await boot(browser, { seed });
  const start = async () => {
    await fire(page, "quick-open", { way: "write" });
    await page.waitForSelector('#choose-dialog[open] [data-action="quick-start"]');
    await page.locator('#choose-dialog [data-action="quick-start"]').click();
    await wait(page, 600);
  };
  await start();
  const ask = await page.locator("#confirm-dialog[open]").count() ? await page.locator("#confirm-dialog[open]").innerText() : "";
  check("I: a new 随手写 first says the day has 1 unfinished page", /1 页是上次没写完的/.test(ask), ask);
  await page.locator("#confirm-dialog[open] #confirm-ok").click();
  await wait(page, 900);
  const title = await page.evaluate(() => document.querySelector("[data-studio-title]")?.textContent || "");
  const count = await page.evaluate(() => document.querySelector(".sv-title small")?.textContent || "");
  check("I: 先看看那几页 opens that page (no new page added)", /OFFLINE-1205|第 1 页 · 共 1 页/.test(title + count) && /共 1 页/.test(count), title + " | " + count);
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await start();
  check("I: asked again (the page is still unfinished)", (await page.locator("#confirm-dialog[open]").count()) === 1);
  await page.locator("#confirm-dialog[open] #confirm-cancel").click();
  await wait(page, 900);
  const count2 = await page.evaluate(() => document.querySelector(".sv-title small")?.textContent || "");
  check("I: 新写一页 starts a new page next to it", /第 2 页 · 共 2 页/.test(count2), count2);
  check("I: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

// J · QA r4 C5: 自己写 with one short line (16 characters) and one photo is
// one page — the photo with its line under it — not split into two.
async function partJ(browser) {
  const seed = new Function(`return (async () => {
    const { MediaStore } = await import("./js/media.mjs");
    const m = new MediaStore();
    const c = document.createElement("canvas"); c.width = Number(localStorage.getItem("test.w") || 900); c.height = Number(localStorage.getItem("test.h") || 1200);
    const g = c.getContext("2d"); g.fillStyle = "#d9a441"; g.fillRect(0, 0, 1200, 900);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.8));
    const ref = await m.put(blob, { name: "brunch.jpg" });
    m.close();
    const at = new Date().toISOString();
    const d = new Date();
    const date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    localStorage.setItem("little-days.jot-drafts", JSON.stringify([{ id: "jd-short", from: "free", date, prompt: null, text: "早午餐吃了班尼迪克蛋，很满足。", voice: null, photos: [{ reference: "media:" + ref, name: "brunch.jpg", aspect: c.width / c.height }], book: "daily", at, created: at }]));
  })()`);
  const { context, page, errors } = await boot(browser, { seed });
  await fire(page, "jotdraft-continue", { id: "jd-short" });
  await page.waitForSelector(".jot-thumb img");
  await wait(page, 500);
  await fire(page, "jot-save");
  await wait(page, 2500);
  const pages = await todayWords(page);
  check("J: one short line + one photo is one page", pages.length === 1, JSON.stringify(pages.map((p) => p.title)));
  check("J: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    for (const part of (process.env.V224_PARTS ? process.env.V224_PARTS.split(",").map((n) => ({ partA, partB, partC, partD, partE, partF, partG, partH, partI, partJ })["part" + n]) : [partA, partB, partC, partD, partE, partF, partG, partH, partI, partJ])) {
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
