// Round 9 · phase E — fixes for the independent black-box QA (QA-R9-1, 3, 5).
// Chromium, an emulated 390 × 844 phone, synthetic words only — not an iPhone.
//  A  (QA-R9-1, P1) a long 今日灵感 answer in a 9:16 journal (two or more
//     pages of words), the whole book changed to 1:1: no page's words run
//     past the paper (they were cut and over the date, with no warning);
//     a page that would be too small is warned about and kept; every word kept.
//  B  (QA-R9-3) a 今日灵感 page arranged by hand whose answer is small (12):
//     the answer counts for the size rule — 1:1 warns (about 8 pt) and keeps
//     the page as it is (it was scaled to about 8 pt with no word).
//  C  (QA-R9-5) the answer dragged by hand in the editor: the page counts as
//     arranged by hand (layoutEdited), so a new shape asks first.
//  D  (re-verify N1) a long answer (about 420 characters) in a 9:16 journal
//     changed to 4:5: the first page's answer, laid out anew, reached the
//     paper's foot and lay over the date line with no warning. No page's
//     words may cover the date; every word kept. D2: the same with the date
//     hidden for the book (the words touched the paper's edge).
const { chromium } = require("playwright");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";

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
const journal = (ratio, bookStyle = {}) =>
  JSON.stringify({ schemaVersion: 1, habits: [], books: [{ id: "daily", title: "合成：我的手帐", category: "Daily Life", color: "blush", cover: "🌷", coverTemplate: "magazine-jp", coverRestyled: true, visibility: "private", description: "", coverDecoration: "tulip", coverFont: "elegant", fields: [], bookStyle, pageRatio: ratio }], checks: [], drafts: {}, entries: [], reflections: [], recordedDays: {} });
// Synthetic words, about 420 characters in sentences.
const LONG = Array.from({ length: 24 }, (_, i) => `合成第${i + 1}句：小狗在草地上转圈，晚风很轻。`).join("");
// Synthetic, about 420 characters: one 70-character sentence six times.
const LONG45 = "合成：今天下午在公园散步的时候，看到一只小狗一直追着自己的尾巴转圈，转了好几圈之后自己晕倒在草地上，旁边的小朋友笑得前仰后合，我也忍不住笑出了声。".repeat(6);

async function open(browser, data) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, locale: "zh-CN" });
  await context.addInitScript((data) => {
    if (sessionStorage.getItem("r9q")) return;
    sessionStorage.setItem("r9q", "1");
    localStorage.setItem("little-days.language", "zh-CN");
    localStorage.setItem("little-days.with-samples", "0");
    localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
    localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
    localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
    localStorage.setItem("little-days.v1", data);
  }, data);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(base + "/");
  await wait(page, 1500);
  return { context, page, errors };
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
const home = async (page) => {
  await page.goto(base + "/");
  await wait(page, 1200);
};
async function answer(page, text) {
  await page.locator('[data-action="prompt-write"]').tap();
  await wait(page, 500);
  await page.fill("#jot-text", text);
  await page.locator('[data-action="jot-save"]').tap();
  await wait(page, 2500);
}
async function openBookStyle(page) {
  await page.locator('#navigation [data-page="books"]').click();
  await wait(page, 600);
  await page.locator('[data-action="pull-book"]').first().tap();
  await wait(page, 600);
  await page.locator('[data-action="book"]').first().tap();
  await wait(page, 800);
  await page.locator('[data-action="edit-book"]').first().tap();
  await wait(page, 800);
  await page.locator('[data-action="book-style-open"]').last().tap();
  await wait(page, 800);
}
async function toRatio(page, ratio) {
  await openBookStyle(page);
  await page.locator('[data-action="bs-set"]', { hasText: ratio }).first().tap();
  await wait(page, 800);
  const notes = await page.evaluate(() => [...document.querySelectorAll(".bs-notes, .bs-scope-note")].filter((e) => e.getBoundingClientRect().height).map((e) => e.className + ": " + e.innerText.replace(/\s+/g, " ")));
  await page.locator('[data-action="bs-apply"]').tap();
  await wait(page, 1500);
  for (let n = 0; n < 3 && (await page.locator("#confirm-dialog[open]").count()); n++) {
    await page.locator("#confirm-ok").tap();
    await wait(page, 1500);
  }
  return notes;
}
// Every page of the book in the reader: do its words stay on the paper?
async function readerPages(page) {
  await page.locator('#navigation [data-page="books"]').click();
  await wait(page, 600);
  await page.locator('[data-action="pull-book"]').first().tap();
  await wait(page, 600);
  await page.locator('[data-action="book"]').first().tap();
  await wait(page, 800);
  await page.locator('[data-action="reader-open"]').last().tap();
  await wait(page, 1500);
  for (let i = 0; i < 8; i++) {
    const prev = page.locator('[data-action="flip"]').first();
    if (!(await prev.isEnabled().catch(() => false))) break;
    await prev.dispatchEvent("click");
    await wait(page, 600);
  }
  const out = [];
  for (let i = 0; i < 8; i++) {
    const next = page.locator('[data-action="flip"]').nth(1);
    if (!(await next.isEnabled().catch(() => false))) break;
    await next.dispatchEvent("click");
    await wait(page, 1200);
    out.push(
      await page.evaluate(() => {
        const paper = [...document.querySelectorAll(".reader-page")].find((p) => {
          const r = p.getBoundingClientRect();
          return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
        });
        if (!paper) return null;
        const P = paper.getBoundingClientRect();
        const words = [...paper.querySelectorAll(".layer.text-layer")].filter((e) => e.innerText.trim() && !e.closest(".folio-layer") && !e.classList.contains("folio-layer")); // the page number at the foot sits at the edge by design (as studioWordsOver)
        const past = words.filter((e) => {
          const r = e.getBoundingClientRect();
          return r.bottom > P.bottom + 1 || r.top < P.top - 1 || e.scrollHeight > e.clientHeight + 2;
        });
        // The words' own lines over the date line at the foot (re-verify N1).
        const dateEl = paper.querySelector('[data-bind="date"]');
        const D = dateEl && dateEl.innerText.trim() ? dateEl.getBoundingClientRect() : null;
        const overDate = !D ? [] : words.filter((e) => !e.querySelector('[data-bind="date"]')).filter((e) => {
          const t = e.querySelector(".layer-text") || e;
          return [...t.getClientRects()].some((r) => r.width > 0 && r.bottom > D.top + 1 && r.top < D.bottom - 1 && r.right > D.left && r.left < D.right);
        });
        return { h: Math.round(P.height), w: Math.round(P.width), past: past.map((e) => e.innerText.slice(0, 12)), overDate: overDate.map((e) => e.innerText.slice(0, 12)) };
      }),
    );
  }
  return out;
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

  // ---- A · a long answer, 9:16 → 1:1 ----
  try {
    const { context, page, errors } = await open(browser, journal("9:16"));
    await answer(page, LONG);
    await home(page);
    const s0 = await stored(page);
    const pages0 = s0.entries.flatMap((e) => e.moments || []);
    const words0 = pages0.map((m) => m.title).join("").replace(/\s/g, "");
    check(`A (set-up) the answer is on ${pages0.length} pages, all words`, pages0.length >= 2 && words0 === LONG.replace(/\s/g, ""), `${pages0.length} pages`);
    const notes = await toRatio(page, "1:1");
    await home(page);
    const s1 = await stored(page);
    const pages1 = s1.entries.flatMap((e) => e.moments || []);
    const shown = await readerPages(page);
    check(`A no page's words run past the paper after 1:1 (${shown.map((p) => p && `${p.w}×${p.h}`).join(", ")})`, shown.length === pages1.length && shown.every((p) => p && !p.past.length), JSON.stringify(shown));
    check("A every word still there", pages1.map((m) => m.title).join("").replace(/\s/g, "") === words0);
    const kept = pages1.filter((m) => m.pageRatio !== "1:1");
    check(`A a page that would be too small is warned about and kept as it was (${kept.length} kept)`, !kept.length || notes.some((n) => /小于 10 pt|bs-unsafe/.test(n)), JSON.stringify(notes));
    check("A no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("A stopped: " + e.message.split("\n")[0], false);
  }

  // ---- B · a hand-arranged 今日灵感 page with a small answer ----
  try {
    const { context, page, errors } = await open(browser, journal("9:16"));
    await answer(page, "合成：小狗转圈。");
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const m = s.entries[0].moments[0];
      m.layoutEdited = true;
      for (const l of m.layers) if (l.bind === "title") l.fontSize = 12;
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    });
    await home(page);
    const before = JSON.stringify((await stored(page)).entries[0].moments[0].layers);
    const notes = await toRatio(page, "1:1");
    const s1 = await stored(page);
    const m = s1.entries[0].moments[0];
    check("B the small answer is warned about (about 8 pt)", notes.some((n) => /约 8 pt|很难看清/.test(n)), JSON.stringify(notes));
    check("B …and the page is kept as it was (not scaled down)", m.pageRatio === "9:16" && JSON.stringify(m.layers) === before, m.pageRatio);
    check("B no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("B stopped: " + e.message.split("\n")[0], false);
  }

  // ---- C · the answer dragged by hand ----
  try {
    const { context, page, errors } = await open(browser, journal("9:16"));
    await answer(page, "合成：手排的一页。");
    await page.mouse.click(195, 420);
    await wait(page, 600);
    await page.locator('[data-action="read-edit"]').tap();
    await wait(page, 1500);
    const el = page.locator("span.layer.bound-text", { hasText: "手排的一页" });
    await el.tap();
    await wait(page, 600);
    const bb = await el.boundingBox();
    await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) {
      await page.mouse.move(bb.x + bb.width / 2 + i * 2, bb.y + bb.height / 2 - i * 8);
      await wait(page, 30);
    }
    await page.mouse.up();
    await wait(page, 800);
    await page.locator('[data-action="save-entry"]').tap();
    await wait(page, 2500);
    const m = (await stored(page)).entries[0].moments[0];
    const y = m.layers.find((l) => l.bind === "title")?.y;
    check(`C the answer moved by hand (y ${Number(y).toFixed(1)}): the page counts as arranged by hand`, m.layoutEdited === true, JSON.stringify({ edited: m.layoutEdited, y }));
    await home(page);
    await toRatio(page, "1:1");
    const m2 = (await stored(page)).entries[0].moments[0];
    // Laid out anew, the answer would go back to the App's place; fitted as
    // a hand-made page, everything is scaled together (ratioOrigin kept).
    check("C …a new shape does not lay it out anew (fitted as a hand-made page, or kept)", m2.layoutEdited === true && (m2.pageRatio === "9:16" || !!m2.ratioOrigin), JSON.stringify({ ratio: m2.pageRatio, edited: m2.layoutEdited, origin: !!m2.ratioOrigin, y: m2.layers.find((l) => l.bind === "title")?.y }));
    check("C no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("C stopped: " + e.message.split("\n")[0], false);
  }

  // ---- D · a long answer, 9:16 → 4:5 (re-verify N1); D2 date hidden ----
  for (const D of ["D", "D2"]) try {
    const { context, page, errors } = await open(browser, journal("9:16", D === "D2" ? { dateTag: { show: false } } : {}));
    await answer(page, LONG45);
    await home(page);
    const s0 = await stored(page);
    const words0 = s0.entries.flatMap((e) => e.moments || []).map((m) => m.title).join("").replace(/\s/g, "");
    check(`${D} (set-up) all the words are kept`, words0 === LONG45.replace(/\s/g, ""));
    const shown0 = await readerPages(page);
    check(`${D} (set-up) at 9:16 nothing covers the date`, shown0.length && shown0.every((p) => p && !p.overDate.length), JSON.stringify(shown0));
    await home(page);
    const notes = await toRatio(page, "4:5");
    await home(page);
    const s1 = await stored(page);
    const pages1 = s1.entries.flatMap((e) => e.moments || []);
    const shown = await readerPages(page);
    check(`${D} after 4:5 no page's words cover the date or run past the paper (${shown.map((p) => p && `${p.w}×${p.h}`).join(", ")})`, shown.length === pages1.length && shown.every((p) => p && !p.past.length && !p.overDate.length), JSON.stringify({ shown, notes }));
    check(`${D} every word still there`, pages1.map((m) => m.title).join("").replace(/\s/g, "") === words0);
    check(`${D} no page errors`, !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check(`${D} stopped: ` + e.message.split("\n")[0], false);
  }

  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
