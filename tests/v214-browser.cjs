// V10.109 · Drafts, a question vs. a draft, voice-note states, toasts.
//  A · The V10.108 single draft is carried over, shown on Home (继续创作,
//      its journal and when), under the photo journal card; not a page.
//  B · 每日一问 with a draft asks: 开始新的记录 (recommended) / 继续 / 取消.
//      取消 changes nothing; a new record is its own draft (same day, not
//      merged); the question goes into a draft only after 继续 + 加入问题.
//  C · The drafts list: 继续写 / 完成 (a page in the journal) / 删除 (to
//      最近删除, 撤销 and 恢复 bring it back as the same draft). No drafts →
//      nothing on Home.
//  D · A voice note says every state (preparing, recording with a red band,
//      time and level, processing, done, saving, saved); 保存 waits while
//      recording; the saved page plays real sound in the Reader, in the
//      Studio and after a reload.
//  E · A toast never covers a title, ‹, 保存 / 完成, the tab bar, the
//      keyboard or an open sheet (shows above the sheet): Home, the 写一句
//      page with the keyboard, the Studio, the Reader, a sheet; zh / en;
//      402 × 874, 375 × 667, 430 × 932.
// Chromium with an emulated phone and a fake microphone — not an iPhone.
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
const assert = require("node:assert/strict");
// V10.110: back with changes asks first; 保存草稿 is the old “back keeps the draft”.
async function jotLeave(page) {
  await page.locator('[data-action="jot-back"]').tap();
  await page.waitForTimeout(250);
  if (await page.locator("#choose-dialog[open] .jot-exit").count()) await page.locator('#choose-dialog[open] [data-action="jot-exit-draft"]').tap();
}

const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

let passed = 0;
const check = (name, ok, detail = "") => {
  assert.ok(ok, `${name} ${detail}`);
  passed++;
  console.log(`✓ ${name}${detail ? "  " + detail : ""}`);
};
function inShell() {
  window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
}
const drafts = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.jot-drafts") || "[]"));
const journal = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1") || "null") || { entries: [], trash: [] });
const confirmOk = async (page) => {
  await page.waitForSelector("#confirm-dialog[open]");
  await page.locator("#confirm-ok").tap();
  await page.waitForFunction(() => !document.querySelector("#confirm-dialog[open]"));
};
const confirmCancel = async (page) => {
  await page.waitForSelector("#confirm-dialog[open]");
  await page.locator("#confirm-cancel").tap();
  await page.waitForFunction(() => !document.querySelector("#confirm-dialog[open]"));
};
async function home(page) {
  if (await page.locator("#phone.in-reader").count()) await SS.leaveReader(page);
  if (await page.locator(".jot-page").count()) await jotLeave(page);
  if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
  await page.locator('#navigation [data-page="home"]').click();
  await page.waitForSelector(".hero");
}
// The toast against what it must never cover (measured on screen).
async function toastClear(page, label, { keyboard = 0 } = {}) {
  await page.waitForFunction(() => document.querySelector("#toast.visible"), null, { timeout: 8000 });
  await page.waitForTimeout(260);
  const r = await page.evaluate((kb) => {
    const toast = document.querySelector("#toast").getBoundingClientRect();
    const modal = [...document.querySelectorAll("dialog[open]")].find((d) => d.matches(":modal"));
    const scope = modal || document;
    const sel = 'header, h1, .page-title, [data-action$="-back"], .studio-back, .jot-save, .jot-actions, .bottom-nav, .reader-top, .studio-bar, [data-action="save-entry"], .kp-title, .choose-cancel';
    const hits = [];
    for (const el of scope.querySelectorAll(sel)) {
      if (el.closest("#toast") || (!modal && el.closest("dialog:not([open])"))) continue;
      const b = el.getBoundingClientRect();
      if (b.width < 2 || b.height < 2 || getComputedStyle(el).visibility === "hidden") continue;
      if (toast.top < b.bottom - 0.5 && b.top < toast.bottom - 0.5 && toast.left < b.right && b.left < toast.right) hits.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} ${Math.round(b.top)}–${Math.round(b.bottom)}`);
    }
    if (modal) {
      const s = (modal.querySelector(".choose-sheet") || modal).getBoundingClientRect();
      if (toast.top < s.bottom && s.top < toast.bottom) hits.push(`sheet ${Math.round(s.top)}–${Math.round(s.bottom)}`);
    }
    const vv = visualViewport;
    const inView = toast.top >= vv.offsetTop && toast.bottom <= vv.offsetTop + vv.height + 0.5 && (!kb || toast.bottom <= kb);
    let onTop = true;
    try {
      onTop = !modal || document.querySelector("#toast").matches(":popover-open");
    } catch {}
    return { hits, inView, onTop, top: Math.round(toast.top), bottom: Math.round(toast.bottom), place: document.querySelector("#toast").dataset.place };
  }, keyboard);
  check(`toast · ${label}: covers no title, ‹, 保存 / 完成, bar or sheet`, !r.hits.length && r.inView && r.onTop, JSON.stringify(r));
  await page.evaluate(() => document.querySelector("#toast").classList.remove("visible", "has-action"));
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  const errors = [];
  try {
    const W = 402,
      H = 874;
    const context = await browser.newContext({ viewport: { width: W, height: H }, screen: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, locale: "zh-CN", userAgent: IPHONE, permissions: ["microphone"] });
    await context.addInitScript(inShell);
    const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    await context.addInitScript((at) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("little-days.language", "zh");
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("test.keepJot", "1");
      const d = new Date(Date.now() - 86400000);
      const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      // The V10.108 single draft (synthetic).
      localStorage.setItem("little-days.jot", JSON.stringify({ from: "free", date: day, prompt: null, text: "旧草稿：路过面包店", voice: null, photos: [], book: "daily", at }));
    }, tenMinAgo);
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => (errors.push(`native dialog: ${d.message()}`), d.dismiss()));
    await page.goto(base);
    await page.waitForSelector(".hero");

    // ---------------------------------------------------------------- A
    await page.waitForSelector(".home-drafts");
    const hd = await page.locator(".home-drafts").innerText();
    check("A · Home: 继续创作 shows the old draft, its journal and when", /继续创作/.test(hd) && /旧草稿：路过面包店/.test(hd) && /放进《/.test(hd) && /分钟前编辑/.test(hd), JSON.stringify(hd));
    let list = await drafts(page);
    check("A · the V10.108 draft is carried over word for word; its old key is gone", list.length === 1 && list[0].text === "旧草稿：路过面包店" && list[0].at === tenMinAgo && (await page.evaluate(() => localStorage.getItem("little-days.jot"))) === null);
    const order = await page.evaluate(() => {
      const hero = document.querySelector("section.hero"),
        d = document.querySelector(".home-drafts");
      return { after: Boolean(hero.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING), inside: hero.contains(d), h: Math.round(d.getBoundingClientRect().height) };
    });
    check("A · the entry is under the photo journal card (not in it), one slim row", order.after && !order.inside && order.h <= 90, JSON.stringify(order));
    let j = await journal(page);
    check("A · a draft is not a page (not in the journal, not counted)", !JSON.stringify(j.entries).includes("旧草稿"));

    // ---------------------------------------------------------------- B
    await page.locator('.daily-prompt [data-action="prompt-write"]').tap();
    await page.waitForSelector(".jot-choice");
    const choice = await page.locator(".jot-choice").innerText();
    check("B · 每日一问 with a draft asks first: 开始新的记录 (推荐), the draft, 取消", /开始新的记录\s*推荐/.test(choice) && /旧草稿：路过面包店/.test(choice) && /取消/.test(choice) && (await page.locator(".jot-choice .jc-ask").count()) === 1, JSON.stringify(choice.slice(0, 160)));
    await page.locator(".jot-choice .choose-cancel").tap();
    await page.waitForFunction(() => !document.querySelector("#choose-dialog[open]"));
    list = await drafts(page);
    check("B · 取消 changes nothing", (await page.locator(".hero").count()) === 1 && list.length === 1 && list[0].prompt === null && list[0].text === "旧草稿：路过面包店");

    await page.locator('.daily-prompt [data-action="prompt-write"]').tap();
    await page.locator(".jot-choice .jc-new").tap();
    await page.waitForSelector(".jot-page .jot-prompt");
    check("B · 开始新的记录: an empty page with today's question", (await page.locator("#jot-text").inputValue()) === "");
    await page.locator("#jot-text").fill("新的回答：晚霞");
    await page.waitForTimeout(500);
    await jotLeave(page);
    await page.waitForSelector(".hero");
    list = await drafts(page);
    const old = list.find((d) => d.text === "旧草稿：路过面包店");
    check("B · two drafts now (same day, not merged); the old one untouched", list.length === 2 && list[0].text === "新的回答：晚霞" && list[0].prompt && old && old.prompt === null && old.at === tenMinAgo, JSON.stringify(list.map((d) => [d.text, Boolean(d.prompt)])));
    check("B · Home shows the newest and 全部草稿 · 2", /新的回答：晚霞/.test(await page.locator(".hd-continue").innerText()) && /全部草稿 · 2/.test(await page.locator(".hd-all").innerText()));
    await toastClear(page, "Home (草稿留着了)");

    // 继续 + 不加: the draft opens as it was, no question.
    await page.locator('.daily-prompt [data-action="prompt-write"]').tap();
    await page.locator(".jot-choice .jc-draft", { hasText: "旧草稿" }).tap();
    await page.waitForSelector("#confirm-dialog[open]");
    check("B · 继续 a draft from 每日一问 asks before adding the question", /把今天的问题加到这份草稿上吗/.test(await page.locator("#confirm-message").innerText()));
    await confirmCancel(page);
    await page.waitForSelector('.jot-page[data-from="draft"]');
    check("B · 不加: the draft opens as it was, without the question", (await page.locator("#jot-text").inputValue()) === "旧草稿：路过面包店" && (await page.locator(".jot-page .jot-prompt").count()) === 0);
    await jotLeave(page);
    await page.waitForSelector(".hero");
    check("B · …and it is still without a question", (await drafts(page)).find((d) => d.id === old.id).prompt === null);
    // 继续 + 加入问题.
    await page.locator('.daily-prompt [data-action="prompt-write"]').tap();
    await page.locator(".jot-choice .jc-draft", { hasText: "旧草稿" }).tap();
    await confirmOk(page);
    await page.waitForSelector(".jot-page .jot-prompt");
    check("B · 加入问题: the question is on top; the words stay", (await page.locator("#jot-text").inputValue()) === "旧草稿：路过面包店");
    await jotLeave(page);
    await page.waitForSelector(".hero");
    list = await drafts(page);
    const withQ = list.find((d) => d.id === old.id);
    check("B · stored: same draft, same words, the question added", withQ && withQ.text === "旧草稿：路过面包店" && withQ.prompt && list.length === 2);

    // ---------------------------------------------------------------- C
    await page.locator(".hd-all").tap();
    await page.waitForSelector(".drafts-sheet");
    check("C · the drafts list: every draft with 继续写 / 完成 / 删除", (await page.locator(".drafts-sheet .dl-row").count()) === 2 && (await page.locator('.drafts-sheet [data-action="jotdraft-finish"]').count()) === 2 && (await page.locator('.drafts-sheet [data-action="jotdraft-delete"]').count()) === 2);
    await page.locator(".dl-row", { hasText: "新的回答" }).locator('[data-action="jotdraft-delete"]').tap();
    await confirmOk(page);
    await page.waitForSelector(".drafts-sheet .dl-row");
    await toastClear(page, "a toast over the open drafts sheet");
    list = await drafts(page);
    check("C · 删除: one draft left", list.length === 1 && list[0].id === old.id);
    j = await journal(page);
    check("C · …the deleted one waits in 最近删除 (kind 草稿)", (j.trash || []).some((x) => x.kind === "jot" && x.jot.text === "新的回答：晚霞"));
    await page.keyboard.press("Escape");
    await page.locator('.home-actions [data-page="settings"]').tap();
    await page.locator('[data-action="trash-open"]').first().tap();
    await page.waitForSelector(".trash-sheet .tr-item");
    const row = page.locator(".trash-sheet .tr-item", { hasText: "新的回答：晚霞" });
    check("C · 最近删除 lists it as a draft", /草稿/.test(await row.innerText()));
    await row.locator('[data-action="trash-restore"]').tap();
    await page.waitForFunction(() => /草稿已恢复/.test(document.querySelector("#toast")?.textContent || ""));
    list = await drafts(page);
    check("C · 恢复: back as the same draft", list.length === 2 && list.some((d) => d.text === "新的回答：晚霞" && d.prompt));
    await page.keyboard.press("Escape");
    await home(page);
    // 完成: the old draft becomes a page in its journal.
    await page.locator(".hd-all").tap();
    await page.locator(".dl-row", { hasText: "旧草稿" }).locator('[data-action="jotdraft-finish"]').tap();
    await page.waitForSelector("#phone.in-reader", { timeout: 10000 });
    j = await journal(page);
    check("C · 完成: a page in the journal, and the draft is gone", JSON.stringify(j.entries).includes("旧草稿：路过面包店") && (await drafts(page)).length === 1);
    await toastClear(page, "Reader (已保存)");
    await home(page);
    // 删除 the last draft → 最近删除; 撤销 brings it back; none → nothing on Home.
    // (V10.110: the page has no 不要了 any more; drafts are deleted from the list.)
    await page.locator(".hd-all").tap();
    await page.waitForSelector(".drafts-sheet .dl-row");
    await page.locator('.drafts-sheet [data-action="jotdraft-delete"]').first().tap();
    await confirmOk(page);
    await page.waitForTimeout(300);
    if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
    await page.waitForSelector(".hero");
    check("C · no drafts → nothing on Home", (await page.locator(".home-drafts").count()) === 0 && (await drafts(page)).length === 0);
    await page.waitForSelector('#toast.visible [data-action="trash-undo"]');
    await page.locator('#toast [data-action="trash-undo"]').tap();
    await page.waitForSelector(".home-drafts");
    check("C · 撤销 brings the draft back to Home", (await drafts(page)).length === 1);

    // ---------------------------------------------------------------- D
    await page.locator('.home-small [data-action="today-write"]').tap();
    await page.locator(".jot-choice .jc-new").tap();
    await page.waitForSelector('.jot-page[data-from="free"]');
    await page.evaluate(() => {
      window.__phases = [];
      new MutationObserver(() => {
        const p = document.querySelector(".jot-page .take")?.dataset.phase;
        if (p && window.__phases.at(-1) !== p) window.__phases.push(p);
      }).observe(document.querySelector("#app"), { childList: true, subtree: true });
    });
    await page.locator("#jot-text").fill("录音测试");
    await page.waitForTimeout(300);
    await page.locator(".take-start").tap();
    await page.waitForSelector('.take[data-phase="recording"]');
    const rec = await page.evaluate(() => ({ dot: getComputedStyle(document.querySelector(".take-dot")).backgroundColor, time: document.querySelector("#take-time")?.textContent, wave: Boolean(document.querySelector(".take #vr-wave")), stop: Boolean(document.querySelector('.take [data-action="take-stop"]')), save: document.querySelector(".jot-save").disabled, label: document.querySelector(".take-rec")?.textContent }));
    check("D · recording: red dot, 正在录音, time, live level, 停止", /rgb\(200, 85, 75\)/.test(rec.dot) && rec.label === "正在录音" && /^00:0/.test(rec.time) && rec.wave && rec.stop, JSON.stringify(rec));
    check("D · 保存 is off while recording", rec.save === true);
    await page.waitForTimeout(1800);
    check("D · the time runs", (await page.locator("#take-time").innerText()) !== "00:00");
    await page.locator('[data-action="take-stop"]').tap();
    await page.waitForSelector('.take[data-phase="take"]', { timeout: 12000 });
    const done = await page.evaluate(() => ({ text: document.querySelector(".take .take-state")?.textContent, save: document.querySelector(".jot-save").disabled, phases: window.__phases }));
    check("D · states said in order: preparing → recording → processing → 录音完成", JSON.stringify(done.phases.filter((p) => p !== "idle").slice(0, 4)) === JSON.stringify(["preparing", "recording", "processing", "take"]), JSON.stringify(done.phases));
    check("D · 录音完成 · time; 保存 is on again", /录音完成 · 00:0[1-9]/.test(done.text) && done.save === false, JSON.stringify(done));
    // Toast with the keyboard up (保存 while… is not possible: a toast from 说一句 denied is not either) — 写一句 page: the bar and title stay clear.
    await page.locator("#jot-text").tap();
    await page.evaluate(() => window.capidayKeyboard(477));
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      // A real message of this page: 保存 pressed while the recording is being finished.
      document.querySelector("#jot-text").blur;
    });
    await page.locator(".jot-save").tap();
    // 保存 keeps the take first (saving → saved), then the page.
    await page.waitForSelector("#phone.in-reader", { timeout: 12000 });
    const phases = await page.evaluate(() => window.__phases);
    check("D · 保存 with a finished recording: saving, then the page is saved", phases.includes("saving"), JSON.stringify(phases));
    j = await journal(page);
    const saved = j.entries.flatMap((e) => e.moments || []).find((m) => m.title === "录音测试");
    check("D · the page holds the recording", saved && saved.media.some((c) => c.kind === "audio" && /^media:/.test(c.source)));
    const playIn = async (scope) =>
      page.evaluate(async (scope) => {
        const audio = [...document.querySelectorAll(`${scope} audio`)].find((a) => a.src);
        if (!audio) return { ok: false, why: "no audio" };
        if (audio.readyState < 1) await new Promise((r) => (audio.addEventListener("loadedmetadata", r, { once: true }), setTimeout(r, 4000)));
        try {
          await audio.play();
        } catch (e) {
          return { ok: false, why: e.name };
        }
        await new Promise((r) => setTimeout(r, 600));
        const out = { ok: audio.currentTime > 0.1 && !audio.error, t: audio.currentTime, d: audio.duration, src: audio.src.slice(0, 5) };
        audio.pause();
        return out;
      }, scope);
    await page.waitForSelector(".reader-page audio", { state: "attached" });
    let play = await playIn(".reader-page");
    check("D · Reader: the saved recording plays real sound", play.ok, JSON.stringify(play));
    await page.locator(".reader-edit").first().tap();
    await page.waitForSelector("#journal-canvas");
    await page.waitForTimeout(600);
    play = await playIn("#app");
    check("D · Studio: the recording plays", play.ok, JSON.stringify(play));
    await toastClear(page, "Studio");
    // The Studio's own recorder: 完成 waits while it records.
    await page.reload();
    await page.waitForSelector(".hero, #journal-canvas, .reader");
    await home(page);
    await page.locator('#navigation [data-page="books"]').click();
    await page.locator('[data-action="pull-book"][data-book="daily"]').tap();
    await page.locator('[data-action="book"][data-book="daily"]').tap();
    await page.waitForSelector(".reader-start");
    await page.locator(".reader-start").tap();
    await page.waitForSelector(".reader");
    await page.waitForTimeout(600);
    for (let i = 0; i < 12 && !(await page.locator(".reader-page [data-player]").count()); i++) {
      if (await page.locator('.reader-nav [data-dir="1"][disabled]').count()) break;
      await page.locator('.reader-nav [data-dir="1"]').tap();
      await page.waitForTimeout(400);
    }
    // After a reload the file is read from this device first (then the player gets its sound).
    await page.waitForSelector(".reader-page audio", { state: "attached", timeout: 10000 });
    play = await playIn(".reader-page");
    check("D · after a reload the recording still plays in the Reader", play.ok, JSON.stringify(play));
    await home(page);

    // ---------------------------------------------------------------- E
    // 写一句 with the keyboard up: a toast stays above the bar, off the title.
    await page.locator(".hd-continue").tap();
    await page.waitForSelector(".jot-page");
    await page.locator("#jot-text").tap();
    await page.evaluate(() => window.capidayKeyboard(477));
    await page.waitForTimeout(400);
    await page.locator(".take-start").tap();
    await page.waitForSelector('.take[data-phase="recording"]');
    await page.evaluate(() => document.querySelector(".jot-save").removeAttribute("disabled"));
    await page.evaluate(() => document.querySelector(".jot-save").click());
    await toastClear(page, "写一句, keyboard up, 保存 while recording (先停止录音)", { keyboard: 477 });
    await page.locator('[data-action="take-stop"]').tap();
    await page.waitForSelector('.take[data-phase="take"]', { timeout: 12000 });
    await jotLeave(page);
    await page.waitForSelector(".hero");
    const kept = (await drafts(page))[0];
    check("D · leaving with a finished recording keeps it with the draft (never lost)", Boolean(kept?.voice?.mediaId), JSON.stringify(kept?.voice || null));
    await toastClear(page, "Home after leaving 写一句");
    await context.close();

    // Other sizes and English: Home, a sheet, the Reader.
    for (const [w, h, lang] of [[375, 667, "zh"], [430, 932, "en"], [375, 667, "en"]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, screen: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, locale: lang === "zh" ? "zh-CN" : "en-US", userAgent: IPHONE });
      await ctx.addInitScript(inShell);
      await ctx.addInitScript((l) => {
        localStorage.setItem("little-days.language", l);
        localStorage.setItem("little-days.with-samples", "0");
        localStorage.setItem("test.keepJot", "1");
      }, lang);
      const p = await ctx.newPage();
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(base);
      await p.waitForSelector(".hero");
      check(`E · ${w}×${h} ${lang}: no drafts → no 继续创作 on Home`, (await p.locator(".home-drafts").count()) === 0);
      await p.locator('.home-small [data-action="today-write"]').tap();
      await p.waitForSelector(".jot-page");
      await p.locator("#jot-text").fill(lang === "zh" ? "小屏幕上的草稿" : "A draft on a small screen");
      await p.waitForTimeout(450);
      await jotLeave(p);
      await p.waitForSelector(".home-drafts");
      await toastClear(p, `${w}×${h} ${lang} Home`);
      const entry = await p.locator(".hd-continue").innerText();
      check(`E · ${w}×${h} ${lang}: 继续创作 reads right`, lang === "zh" ? /继续创作/.test(entry) && /刚刚编辑/.test(entry) : /Continue writing/.test(entry) && /edited just now/.test(entry), JSON.stringify(entry));
      const fits = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
      check(`E · ${w}×${h} ${lang}: nothing sideways`, fits);
      await p.locator('.home-small [data-action="today-write"]').tap();
      await p.waitForSelector(".jot-choice");
      const c = await p.locator(".jot-choice").innerText();
      check(`E · ${w}×${h} ${lang}: the choice reads right`, lang === "zh" ? /开始新的记录/.test(c) : /Start a new record/.test(c) && /Recommended|recommended/i.test(c), JSON.stringify(c.slice(0, 120)));
      await p.locator(".jot-choice .jc-draft").first().tap();
      await p.waitForSelector('.jot-page[data-from="draft"]');
      await p.locator(".jot-save").tap();
      await p.waitForSelector("#phone.in-reader", { timeout: 10000 });
      await toastClear(p, `${w}×${h} ${lang} Reader`);
      await ctx.close();
    }
    check("no page errors, no native dialogs", !errors.length, errors.join(" | "));
    console.log(`V10.109 drafts / voice states / toasts: ${passed} passed`);
  } catch (error) {
    console.error(error);
    console.log(`${passed} passed, 1 failed`);
    if (errors.length) console.log("page errors:", errors);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
