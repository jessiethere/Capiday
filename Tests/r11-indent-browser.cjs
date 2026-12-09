// Round 11 · QA-R10D-4 (Founder decision 2026-12-08): words carried on to
// the next page keep the person's own spaces. Chromium, synthetic data only.
//  A · auto pagination (a long 写一句 saved as pages): the pages read back
//      character for character (indents, half-width spaces, line breaks,
//      blank lines), and a page that starts a paragraph starts with its indent
//  B · Studio 接到下一页 after A+ (manual, several times in a row): the same
//  C · English, one long paragraph, no line breaks: the spaces between words
//      where a page ends are kept (in what joins the pages)
//  D · old pages are not laid out again: a saved chain from before keeps its
//      words and joins as they were when it is only opened and read
// The words of a chain read back: a page's words, and between two pages the
// page's wordsJoin (what stood between them).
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

// zh: full-width indents (　　) and half-width ones (two spaces), a blank line.
const ZH = Array.from({ length: 14 }, (_, i) => `${i % 2 ? "  " : "　　"}合成第${i + 1}段：早上的光从窗帘缝里进来，我煮了咖啡，翻了几页书，想起去年秋天走过的那条路。`).join("\n").replace("\n  合成第6段", "\n\n  合成第6段");
// en: two-space indents, a tab-free blank line, spaces inside the lines.
const EN = Array.from({ length: 10 }, (_, i) => `  Synthetic part ${i + 1}: the morning light came through the curtains, I made coffee and read a few pages.`).join("\n").replace("\n  Synthetic part 5", "\n\n  Synthetic part 5");
// en, one paragraph, no line break at all.
const EN_ONE = Array.from({ length: 12 }, (_, i) => `Synthetic sentence ${i + 1} walks slowly along the river with a warm croissant and a quiet mind.`).join(" ");

async function boot(browser, { lang = "zh-CN", seed = null } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(([l, s]) => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    if (sessionStorage.getItem("r11i")) return;
    sessionStorage.setItem("r11i", "1");
    localStorage.setItem("little-days.language", l);
    localStorage.setItem("test.keepJot", "1");
    localStorage.setItem("little-days.with-samples", "0");
    if (s) localStorage.setItem("little-days.v1", s);
  }, [lang, seed]);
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
  return { context, page, errors };
}
// Today's pages in order (the draft's while the Studio is open).
const todayPages = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const d = new Date();
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const e = s.entries.find((x) => x.date === date && !x.isDemo);
    const d2 = s.drafts?.[date];
    const src = d2 && (d2.moments || []).length ? d2 : e;
    return (src?.moments || []).map((m) => ({ id: m.id, title: m.title || "", body: m.body || "", from: m.wordsFrom || "", join: m.wordsJoin ?? "" }));
  });
// The chain's words read back exactly (no trimming, no squashing).
function chainText(pages) {
  const head = pages.find((m) => !m.from || !pages.some((x) => x.id === m.from));
  let out = "";
  let at = head;
  for (let k = 0; at && k < 60; k++) {
    out += (k ? at.join : "") + at.title + at.body;
    at = pages.find((m) => m.from === at.id);
  }
  return out;
}
// A page that starts after a line break keeps the spaces after it (its
// indent) in its own words: what joins it to the page before ends at the break.
const lostIndents = (pages) => pages.filter((p) => p.from && /\n/.test(p.join) && !/\n$/.test(p.join)).map((p) => JSON.stringify(p.join));
const show = (s) => JSON.stringify(s.length > 80 ? s.slice(0, 40) + "…" + s.slice(-40) : s);
function firstDiff(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return `at ${i}: got ${show(a.slice(Math.max(0, i - 12), i + 12))} want ${show(b.slice(Math.max(0, i - 12), i + 12))}`;
}

async function write(page, words) {
  await fire(page, "today-write");
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  await page.locator("#jot-text").fill(words);
  await wait(page, 500);
  await page.locator('[data-action="jot-save"]').click();
  await wait(page, 800);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await wait(page, 2200);
  return todayPages(page);
}
// The Studio on today's page `id`; A+ `times` on its words, then 接到下一页
// until no page runs over (each tap goes over the whole chain).
async function biggerAndCarryOn(page, id, times = 2) {
  await fire(page, "open-day", { date: today() });
  await wait(page, 1000);
  await page.locator('[data-action="read-edit"]').first().click();
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  await fire(page, "select-moment", { moment: id });
  await wait(page, 800);
  await page.locator('#journal-canvas .bound-text [data-bind="title"]').first().click();
  await wait(page, 500);
  await page.locator('[data-action="text-style"]').filter({ visible: true }).first().click().catch(() => {});
  await wait(page, 600);
  for (let n = 0; n < times; n++) {
    await page.locator("button", { hasText: "A+" }).filter({ visible: true }).first().click();
    await wait(page, 600);
  }
  await page.locator('[data-action="tool-close"]').filter({ visible: true }).first().click().catch(() => {});
  await wait(page, 800);
  let taps = 0;
  for (; taps < 6 && (await page.locator(".words-over").count()); taps++) {
    await page.locator(".words-over").first().click();
    await wait(page, 2200);
  }
  return taps;
}
// What the Studio shows of page `id`'s words (its first characters).
async function shownStart(page, id) {
  await fire(page, "select-moment", { moment: id });
  await wait(page, 700);
  return page.evaluate(() => {
    const el = document.querySelector('#journal-canvas .bound-text [data-bind="title"]');
    return el ? { text: el.innerText.slice(0, 6), ws: getComputedStyle(el).whiteSpace } : null;
  });
}

async function part(browser, { label, lang, words, studio = true, indent = null }) {
  const { context, page, errors } = await boot(browser, { lang });
  const saved = await write(page, words);
  check(`${label} A: the words are saved as pages`, saved.length >= 2, `${saved.length} pages`);
  const back = chainText(saved);
  check(`${label} A: auto pagination · the pages read back character for character`, back === words, firstDiff(back, words));
  check(`${label} A: auto pagination · no page lost its indent to the join`, !lostIndents(saved).length, lostIndents(saved).join(" "));
  if (indent) {
    const starts = saved.filter((p) => p.from && /\n$/.test(p.join));
    check(`${label} A: a page that starts a paragraph starts with its indent (${starts.length} such pages)`, starts.every((p) => (p.title + p.body).startsWith(indent) || (p.title + p.body).startsWith("  ") || (p.title + p.body).startsWith("　　")), starts.map((p) => show((p.title + p.body).slice(0, 6))).join(" "));
  }
  console.log(`   ${label} auto: ${saved.length} pages, joins ${saved.slice(1).map((p) => JSON.stringify(p.join)).join(" ")}`);
  if (studio) {
    const taps = await biggerAndCarryOn(page, saved[1].id, 4);
    const after = await todayPages(page);
    const text = chainText(after);
    check(`${label} B: 接到下一页 (${taps} taps) made more pages`, taps >= 1 && after.length > saved.length, `${saved.length} → ${after.length}`);
    check(`${label} B: 接到下一页 · the pages read back character for character`, text === words, firstDiff(text, words));
    check(`${label} B: 接到下一页 · no page lost its indent to the join`, !lostIndents(after).length, lostIndents(after).join(" "));
    const spaces = (s) => (s.match(/ /g) || []).length;
    check(`${label} B: every half-width space is still in the words`, spaces(after.map((p) => p.title + p.body).join("") + after.slice(1).map((p) => p.join).join("")) === spaces(words), `${spaces(text)} of ${spaces(words)}`);
    console.log(`   ${label} studio: ${after.length} pages, joins ${after.slice(1).map((p) => JSON.stringify(p.join)).join(" ")}`);
    // What the Studio shows: a page that starts a paragraph shows its indent.
    const start = after.find((p) => p.from && /\n$/.test(p.join) && /^\s/.test(p.title));
    if (start) {
      const s = await shownStart(page, start.id);
      check(`${label} B: the Studio shows that page's indent (white-space keeps it)`, s && /^\s/.test(s.text.replace(/^\n/, "")) && /pre/.test(s.ws), JSON.stringify(s));
    }
  }
  check(`${label}: no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// D · a chain saved before this round (its indents in the joins, as the old
// auto pagination left them): opening it to read changes nothing.
async function partD(browser) {
  const { context, page, errors } = await boot(browser, { lang: "zh-CN" });
  await write(page, ZH);
  // Turn the saved pages into the old shape: each page's indent in its join.
  const old = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const all = [...s.entries, ...Object.values(s.drafts || {})].flatMap((e) => e.moments || []);
    for (const m of all) {
      const lead = /^[ \u3000]+/.exec(m.title || "")?.[0];
      if (m.wordsFrom && /\n$/.test(m.wordsJoin || "") && lead) {
        m.wordsJoin += lead;
        m.title = m.title.slice(lead.length);
        for (const l of m.layers || []) if (l.bind === "title" && typeof l.text === "string" && l.text.startsWith(lead)) l.text = l.text.slice(lead.length);
      }
    }
    localStorage.setItem("little-days.v1", JSON.stringify(s));
    return all.map((m) => ({ id: m.id, title: m.title, join: m.wordsJoin ?? "" }));
  });
  await page.reload();
  await page.waitForSelector(".hero");
  await fire(page, "open-day", { date: today() });
  await wait(page, 1500);
  await page.keyboard.press("ArrowRight");
  await wait(page, 800);
  const now = await todayPages(page);
  const same = old.every((o) => {
    const n = now.find((x) => x.id === o.id);
    return n && n.title === o.title && n.join === o.join;
  });
  check("D: an old chain is not laid out again when read (its words and joins stay as saved)", same && old.some((o) => /\n[ \u3000]+$/.test(o.join)), JSON.stringify(now.map((p) => p.join)));
  check("D: the old chain still reads back exactly", chainText(now) === ZH);
  check("D: no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const only = process.env.ONLY || "";
  try {
    if (!only || only.includes("zh")) await part(browser, { label: "zh", lang: "zh-CN", words: ZH, indent: "　　" });
    if (!only || only.includes("en")) await part(browser, { label: "en", lang: "en", words: EN, indent: "  " });
    if (!only || only.includes("one")) await part(browser, { label: "en-one", lang: "en", words: EN_ONE });
    if (!only || only.includes("D")) await partD(browser);
  } catch (error) {
    failures.push("crash: " + error.message);
    console.log("✗ crash", error);
  } finally {
    await browser.close();
  }
  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log(failures.map((f) => " - " + f).join("\n"));
    process.exit(1);
  }
})();
