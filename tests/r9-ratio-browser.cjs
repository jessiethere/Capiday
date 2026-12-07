// Round 9 (2026-12-07) · CAP-228 (Founder decision). Chromium, an emulated
// 390 × 844 phone, synthetic pages only — not an iPhone.
// One readability rule by the size the words are shown at in the reader
// (16 / 12 / 10 pt); pages arranged by hand are never changed without the
// person choosing. A book with five hand-made 9:16 pages goes to 1:1:
//   L  22 pt words → ≈ 14.7 pt shown: a light note; changed.
//   S  16 pt words → ≈ 10.7 pt: a readability note; changed.
//   H  12 pt words → ≈ 8 pt: a clear warning (with the size), kept unless
//      chosen; three choices 保持原排版 / 自动优化排版 / 手动调整.
//   H2 the same, a second page (for 自动优化).
//   B  10 pt words made smaller by hand (scale 0.6) → ≈ 4 pt: a strong
//      warning; two choices (never scaled: 保持原排版 / 自动优化排版).
// A  The sheet: rows for light / smaller / warned / strong; notes name the size.
// B  Choices: H 手动调整, H2 自动优化, B left on 保持原排版. 应用 →
//    L, S, H scaled to 1:1; H2 laid out anew in 1:1; B unchanged (9:16, same
//    layers); the editor opens on H (手动调整).
// C  Back to 9:16: H2 gets the person's own layout back exactly.
// D  English copy of the warning.
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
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
const SEED = `
  const s = JSON.parse(localStorage.getItem("little-days.v1"));
  const base = s.books.find((b) => !b.memory) || s.books[0];
  const book = { ...structuredClone(base), id: "r9b", title: "合成比例手帐", description: "", pageRatio: "9:16" };
  for (const k of ["bookStyle", "pageOrder", "customOrder", "memory", "stories"]) delete book[k];
  s.books = s.books.filter((b) => b.id !== "r9b").concat(book);
  const words = (id, text, y, size, scale) => ({ id, kind: "text", text, x: 50, y, w: 70, scale, rotation: 0, fontId: "serif", fontSize: size, color: "#2F2A26", align: "left", weight: 400, spacing: 0 });
  const kinds = [["L", 22, 1], ["S", 16, 1], ["H", 12, 1], ["H2", 12, 1], ["B", 10, 0.6]];
  kinds.forEach(([k, size, scale], i) => {
    const date = "2025-09-0" + (i + 1);
    const m = { id: "r9" + k, time: "09:00", title: "", body: "", bookId: "r9b", template: "minimal", font: "serif", media: [], layoutTemplate: "scrapbook", layoutEdited: true, pageRatio: "9:16",
      layers: [words("r9" + k + "a", "合成上方 " + k, 5, size, scale), { id: "r9" + k + "p", kind: "photo", text: "latte-art", mediaRef: "photo:latte-art", x: 50, y: 50, w: 80, h: 40, scale: 1, rotation: 0, frame: "bare", crop: { x: 50, y: 50, zoom: 1 }, aspect: 0.8 }, words("r9" + k + "b", "Synthetic lower " + k, 95, size, scale)] };
    s.entries.push({ id: "r9e" + k, date, title: "", body: "", mood: "", bookId: "r9b", photo: "", template: "minimal", font: "serif", layers: [], media: [], moments: [m], fieldValues: {}, isDemo: false, updatedAt: new Date().toISOString() });
  });
  localStorage.setItem("little-days.v1", JSON.stringify(s));`;

async function boot(browser, lang) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript((lang) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    if (sessionStorage.getItem("r9r")) return;
    sessionStorage.setItem("r9r", "1");
    localStorage.setItem("little-days.language", lang);
    localStorage.setItem("test.keepJot", "1");
    localStorage.setItem("little-days.with-samples", "0");
    localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
  }, lang);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await SS.touchStore(page);
  await page.evaluate(new Function(SEED));
  await page.reload();
  await page.waitForSelector(".hero");
  return { context, page, errors };
}
const pages = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const out = {};
    for (const e of s.entries) for (const m of e.moments || []) if (m.bookId === "r9b") out[m.id.slice(2)] = { ratio: m.pageRatio, edited: !!m.layoutEdited, template: m.layoutTemplate, layers: JSON.stringify(m.layers.map((l) => [l.id, l.x, l.y, l.w, l.h, l.scale, l.fontSize])) };
    return out;
  });
async function openSheet(page, ratio) {
  await fire(page, "book-style-open", { book: "r9b" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  await page.locator(`.bs-ratio [data-value="${ratio}"]`).click();
  await wait(page, 500);
}
// Show the page with this id in the sheet's preview (‹ ›).
async function showPage(page, id) {
  for (let i = 0; i < 8; i++) {
    const at = await page.evaluate(() => document.querySelector(".bs-nav span")?.innerText || "");
    const shown = await page.evaluate(() => [...document.querySelectorAll(".bs-preview .layer-text")].map((e) => e.innerText).join(" "));
    if (shown.includes("合成上方 " + id + " ") || shown.endsWith("合成上方 " + id) || new RegExp("合成上方 " + id + "(\\s|$)").test(shown)) return true;
    const back = page.locator('[data-action="bs-page"][data-dir="-1"]:not([disabled])');
    if (i === 0 && (await back.count())) {
      while (await page.locator('[data-action="bs-page"][data-dir="-1"]:not([disabled])').count()) {
        await page.locator('[data-action="bs-page"][data-dir="-1"]').click();
        await wait(page, 150);
      }
      continue;
    }
    await page.locator('[data-action="bs-page"][data-dir="1"]').click();
    await wait(page, 150);
    void at;
  }
  return false;
}
const sheetState = (page) =>
  page.evaluate(() => ({
    light: document.querySelector(".bs-light")?.innerText || "",
    smaller: document.querySelector(".bs-smaller")?.innerText || "",
    unsafe: document.querySelector(".bs-unsafe")?.innerText || "",
    blocked: document.querySelector(".bs-scope-note.bs-blocked")?.innerText || "",
    notes: [...document.querySelectorAll(".bs-notes li")].map((x) => x.innerText).join(" | "),
    choices: [...document.querySelectorAll(".bs-choice button")].map((b) => `${b.dataset.value}:${b.getAttribute("aria-pressed")}:${Math.round(b.getBoundingClientRect().height)}`),
  }));

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    let { context, page, errors } = await boot(browser, "zh-CN");
    const before = await pages(page);
    await openSheet(page, "1:1");
    const a = await sheetState(page);
    check("A rows: one light, one readability, two warned (under 10 pt), one strong", /^1 页的字会小一点/.test(a.light) && /^1 页的字会变小/.test(a.smaller) && /2 页按新比例字会小于 10 pt/.test(a.unsafe) && /重要：1 页/.test(a.blocked), JSON.stringify(a));
    check("A light page note names the size (about 15 pt)", (await showPage(page, "L")) && /约 1[45] pt/.test((await sheetState(page)).notes), (await sheetState(page)).notes);
    check("A readability page note: about 11 pt, harder work", (await showPage(page, "S")) && /约 1[01] pt.*吃力/.test((await sheetState(page)).notes), (await sheetState(page)).notes);
    await showPage(page, "H");
    let h = await sheetState(page);
    check("A warned page: a clear warning with the size (about 8 pt), kept for now", /注意.*约 [78] pt.*很难看清.*先保持原排版/.test(h.notes), h.notes);
    check("A …three choices, 保持原排版 chosen until the person picks, each ≥ 44 tall", h.choices.length === 3 && h.choices[0].startsWith("keep:true") && h.choices.every((c) => Number(c.split(":")[2]) >= 44), JSON.stringify(h.choices));
    await showPage(page, "B");
    const bq = await sheetState(page);
    check("A strong warning page: words would be cut or lost; only 保持原排版 / 自动优化排版 (never scaled)", /重要.*超出纸面或小到看不见/.test(bq.notes) && bq.choices.length === 2 && !bq.choices.some((c) => c.startsWith("fit")), JSON.stringify(bq));

    // B
    await showPage(page, "H");
    await page.locator('.bs-choice [data-value="fit"]').click();
    await wait(page, 300);
    check("B 手动调整 chosen for H: the note says it will be scaled", /也会整页缩小/.test((await sheetState(page)).notes), (await sheetState(page)).notes);
    await showPage(page, "H2");
    await page.locator('.bs-choice [data-value="auto"]').click();
    await wait(page, 300);
    check("B 自动优化排版 chosen for H2: the note says so and that the own layout comes back", /重新自动排版.*恢复你原来的排版/.test((await sheetState(page)).notes), (await sheetState(page)).notes);
    await page.locator("[data-action=bs-apply]").click();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-dialog button.primary").last().click();
    await wait(page, 1200);
    const after = await pages(page);
    check("B L, S and H (手动调整) are 1:1, scaled, still marked as arranged by hand", ["L", "S", "H"].every((k) => after[k].ratio === "1:1" && after[k].edited && after[k].layers !== before[k].layers), JSON.stringify(after));
    check("B H2 (自动优化) is 1:1 and laid out by the App", after.H2.ratio === "1:1" && !after.H2.edited && after.H2.template === "scrapbook", JSON.stringify(after.H2));
    check("B B (strong warning, left on 保持原排版) is unchanged", after.B.ratio === "9:16" && after.B.layers === before.B.layers && after.B.edited, JSON.stringify(after.B));
    const editing = await page.evaluate(() => ({ studio: !!document.querySelector("#phone.in-studio, #journal-canvas:not(.read-only)"), words: [...document.querySelectorAll("#journal-canvas .layer-text")].map((e) => e.innerText).join(" ") }));
    check("B the editor opens on H to adjust it by hand", editing.studio && /合成上方 H(\s|$)/.test(editing.words), JSON.stringify(editing));

    // C
    await SS.leaveStudio(page).catch(() => {});
    await openSheet(page, "9:16");
    await page.locator("[data-action=bs-apply]").click();
    if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-dialog button.primary").last().click();
    else {
      await page.waitForSelector("#confirm-dialog[open]", { timeout: 3000 }).catch(() => {});
      if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-dialog button.primary").last().click();
    }
    await wait(page, 1200);
    const back = await pages(page);
    check("C back to 9:16: H2 gets the person's own layout back exactly (and is arranged by hand again)", back.H2.ratio === "9:16" && back.H2.layers === before.H2.layers && back.H2.edited && back.H2.template === before.H2.template, JSON.stringify([back.H2, before.H2]));
    check("zh: no page errors", !errors.length, errors.join(" | "));
    await context.close();

    // D
    ({ context, page, errors } = await boot(browser, "en"));
    await openSheet(page, "1:1");
    await showPage(page, "H");
    const en = await sheetState(page);
    check("D English: the warning names the size; Keep layout / Lay out anew / Adjust by hand", /Careful: .*about [78] pt.*hard to read/.test(en.notes) && /Careful: 2 pages would get words under 10 pt/.test(en.unsafe) && en.choices.length === 3, JSON.stringify(en));
    check("en: no page errors", !errors.length, errors.join(" | "));
    await context.close();
  } catch (e) {
    check("stopped: " + e.message.split("\n")[0], false);
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
