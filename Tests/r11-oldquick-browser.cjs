// Round 11 · QA-R10D-1 (Founder decision 2026-12-08: proportional refit with
// the existing method, no new field, never turned into the new layout on its
// own). Chromium, synthetic data only.
// Two 写一句 pages made by Build 18's own code (frozen b02589d, 4:5 journal;
// ids renamed), in a journal changed to 9:16 through 整本书风格:
//  A · fitted as a whole: words the same size relative to the page (not the
//      9:16 photo layout's small title at the top left), the time line, the
//      folio and the sticker kept, nothing over the paper's edge
//  B · back to 4:5: every layer exactly as it was; 9:16 then 撤销: the same
//  C · other pages are laid out as before: a quick page made now (promptSpot)
//      is laid out anew for 9:16 and back exactly; a page arranged by hand is
//      fitted (CAP-165) — with BASELINE=<file> the results are compared with
//      a run on the code before this change (SNAP=<file> writes one)
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
const fs = require("fs");
SS(chromium);
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const B18 = [{"id": "b18-short", "title": "合成：今天下雨了，在家煮了面。", "body": "", "time": "11:36", "layers": [{"id": "471a0cae-58a4-4de4-9f28-e45486b0e33d", "kind": "text", "scale": 1, "rotation": 0, "weight": 700, "spacing": 2.4, "align": "left", "color": "#5F6F52", "gen": true, "bind": "time", "prefix": "kicker", "text": "11:36", "fontId": "minimal-sans", "fontSize": 8.5, "x": 50, "y": 6, "w": 80}, {"id": "fbecd76f-b29c-42fc-b537-099390e81f87", "kind": "text", "scale": 1, "rotation": 0, "weight": 400, "spacing": 0, "align": "left", "color": "#2F2A26", "gen": true, "bind": "title", "text": "合成：今天下雨了，在家煮了面。", "fontId": "serif", "x": 50, "y": 19.08, "w": 80, "fontSize": 21}, {"id": "476ed47c-e6b9-4d49-8797-ab1cb262b700", "kind": "text", "scale": 1, "rotation": 0, "weight": 400, "spacing": 2, "align": "right", "color": "#6F675D", "gen": true, "text": "CAPIDAY · NO. 08", "x": 70, "y": 97.6, "w": 50, "fontId": "minimal-sans", "fontSize": 6.5}, {"id": "1852f6cc-25aa-499d-9ef3-f548612eea0b", "kind": "sticker", "assetId": "leaf", "text": "leaf", "x": 10, "y": 93, "scale": 0.7, "rotation": -12, "deco": true}], "media": [], "layoutTemplate": "scrapbook", "layoutStyle": "editorial", "layoutVariant": 0, "bookId": "daily", "template": "minimal", "layoutEdited": false, "visibility": "private", "mood": "", "tags": [], "font": "serif", "collapsed": false}, {"id": "b18-two", "title": "合成：傍晚去河边走了一圈，\n风很大，回来喝了一杯热茶。", "body": "", "time": "11:36", "layers": [{"id": "3fbba859-c732-4839-8163-80aa886983c1", "kind": "text", "scale": 1, "rotation": 0, "weight": 700, "spacing": 2.4, "align": "left", "color": "#5F6F52", "gen": true, "bind": "time", "prefix": "kicker", "text": "11:36", "fontId": "minimal-sans", "fontSize": 8.5, "x": 50, "y": 6, "w": 80}, {"id": "26541144-de44-46de-9d48-49e4b6b37e63", "kind": "text", "scale": 1, "rotation": 0, "weight": 400, "spacing": 0, "align": "left", "color": "#2F2A26", "gen": true, "bind": "title", "text": "合成：傍晚去河边走了一圈，\n风很大，回来喝了一杯热茶。", "fontId": "serif", "x": 50, "y": 17.4, "w": 80, "fontSize": 16}, {"id": "fd02adf8-075e-41e9-9072-f8bf68dd06b8", "kind": "text", "scale": 1, "rotation": 0, "weight": 400, "spacing": 2, "align": "right", "color": "#6F675D", "gen": true, "text": "CAPIDAY · NO. 08", "x": 70, "y": 97.6, "w": 50, "fontId": "minimal-sans", "fontSize": 6.5}, {"id": "b0e8d7fd-bfd9-4cf9-b7ef-8761076ffcb1", "kind": "sticker", "assetId": "leaf", "text": "leaf", "x": 10, "y": 93, "scale": 0.7, "rotation": -12, "deco": true}], "media": [], "layoutTemplate": "scrapbook", "layoutStyle": "editorial", "layoutVariant": 0, "bookId": "daily", "template": "minimal", "layoutEdited": false, "visibility": "private", "mood": "", "tags": [], "font": "serif", "collapsed": false}];
const DAY = "2026-11-20";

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

async function boot(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: "zh-CN" });
  await context.addInitScript(() => {
    window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
    if (sessionStorage.getItem("r11q")) return;
    sessionStorage.setItem("r11q", "1");
    localStorage.setItem("little-days.language", "zh-CN");
    localStorage.setItem("test.keepJot", "1");
    localStorage.setItem("little-days.with-samples", "0");
  });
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
  // A 4:5 journal holding the Build 18 pages and a page arranged by hand.
  await page.evaluate(
    ([b18, day]) => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const now = new Date().toISOString();
      for (const bk of s.books) if (bk.id === "daily") bk.pageRatio = "4:5";
      const free = { id: "free", time: "09:00", title: "合成：手排", body: "", bookId: "daily", layoutTemplate: "scrapbook", layoutEdited: true, template: "minimal", layers: [
        { id: "ft", kind: "text", text: "合成：手写的字", x: 50, y: 40, w: 70, rotation: 0, scale: 1, fontSize: 18 },
        { id: "fs", kind: "sticker", text: "leaf", assetId: "leaf", x: 80, y: 85, rotation: 0, scale: 1 }], media: [] };
      s.entries.push({ id: "e-b18", date: day, title: "", body: "", bookId: "daily", photo: "", layers: [], media: [], isDemo: false, status: "completed", updatedAt: now, moments: [...b18, free] });
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    },
    [B18, DAY],
  );
  await page.reload();
  await page.waitForSelector(".hero");
  return { context, page, errors };
}
// A quick page made now (with this code): 写一句, saved into the journal.
async function writeNow(page) {
  await fire(page, "today-write");
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  await page.locator("#jot-text").fill("合成：现在写的一句，海边的风。");
  await wait(page, 300);
  await page.locator('[data-action="jot-save"]').click();
  await wait(page, 800);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await wait(page, 1500);
  await fire(page, "nav", { page: "home" });
  await wait(page, 600);
}
const snap = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const out = {};
    for (const e of s.entries)
      for (const m of e.moments || [])
        if ((m.bookId || e.bookId) === "daily") {
          const key = m.promptSpot ? "now" : m.id;
          out[key] = {
            ratio: m.pageRatio || "4:5",
            layers: (m.layers || []).map((l) => [l.kind, l.bind || "", l.x, l.y, l.w, l.h ?? "", l.scale, l.rotation, l.fontSize ?? "", l.text || ""].join("|")),
            style: [m.layoutTemplate || "", m.layoutStyle || "", m.layoutVariant ?? "", m.template || "", m.layoutEdited ? "edited" : ""].join("|"),
            origin: Boolean(m.ratioOrigin),
            relaid: Boolean(m.ratioRelaid),
          };
        }
    return out;
  });
async function setRatio(page, ratio) {
  await fire(page, "book-style-open", { book: "daily" });
  await wait(page, 700);
  await fire(page, "bs-set", { key: "ratio", value: ratio });
  await wait(page, 500);
  await fire(page, "bs-apply");
  await wait(page, 700);
  let asked = "";
  if (await page.locator("#confirm-dialog[open]").count()) {
    asked = await page.locator("#confirm-dialog[open]").innerText();
    await page.locator("#confirm-ok").click();
  }
  await wait(page, 1000);
  return asked;
}
const title = (row) => row.layers.find((x) => x.startsWith("text|title|"))?.split("|");
// How the page shows in the reader: its layers' boxes in % of the paper.
async function shownPage(page, id) {
  await fire(page, "open-day", { date: DAY });
  await wait(page, 1200);
  return page.evaluate((id) => {
    const canvas = [...document.querySelectorAll(".journal-canvas")].find((c) => c.closest(`[data-moment-view="${id}"]`)) || null;
    if (!canvas) return null;
    const P = canvas.getBoundingClientRect();
    // (a layer not drawn — width and height 0 — is left out)
    return [...canvas.querySelectorAll(".layer")].filter((el) => el.getBoundingClientRect().width > 0).map((el) => {
      const r = el.getBoundingClientRect();
      return { cls: el.className.split(" ").slice(0, 3).join(" "), l: ((r.left - P.left) / P.width) * 100, r: ((r.right - P.left) / P.width) * 100, t: ((r.top - P.top) / P.height) * 100, b: ((r.bottom - P.top) / P.height) * 100 };
    });
  }, id);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const { context, page, errors } = await boot(browser);
    await writeNow(page);
    const start = await snap(page);
    check("setup: two Build 18 pages, a page arranged by hand and a quick page made now", start["b18-short"] && start["b18-two"] && start.free && start.now, Object.keys(start).join(","));
    const asked = await setRatio(page, "9:16");
    const tall = await snap(page);
    check("9:16 applied to every page", Object.values(tall).every((p) => p.ratio === "9:16"), JSON.stringify(Object.fromEntries(Object.entries(tall).map(([k, v]) => [k, v.ratio]))));
    for (const id of ["b18-short", "b18-two"]) {
      const a = start[id],
        b = tall[id];
      const t0 = title(a),
        t1 = title(b);
      const kindText = (x) => [x.split("|")[0], x.split("|").at(-1)].join("|");
      check(`A ${id}: fitted as a whole, not laid out anew (same layers, same look, its shape before kept for the way back)`, b.style === a.style && b.layers.length === a.layers.length && b.layers.every((x, i) => kindText(x) === kindText(a.layers[i])) && b.origin && !b.relaid, JSON.stringify({ a: a.style, b: b.style, n: [a.layers.length, b.layers.length], origin: b.origin, relaid: b.relaid }));
      check(`A ${id}: the words keep their size (font size × scale ≥ 0.85 of before; the photo layout made it 0.58)`, t1 && Number(t1[8]) * Number(t1[6]) >= 0.85 * Number(t0[8]) * Number(t0[6]), JSON.stringify({ before: t0 && [t0[8], t0[6]], after: t1 && [t1[8], t1[6]] }));
      check(`A ${id}: the time line, the folio and the sticker are still on the page`, b.layers.some((x) => x.startsWith("text|time|")) && b.layers.some((x) => x.includes("CAPIDAY")) && b.layers.some((x) => x.startsWith("sticker|")));
      check(`A ${id}: the words stay where they were across the page (not moved to the top left)`, t1 && Math.abs(Number(t1[2]) - Number(t0[2])) < 0.5, JSON.stringify({ x0: t0?.[2], x1: t1?.[2] }));
    }
    const shown = await shownPage(page, "b18-short");
    if (process.env.SHOTS) for (const id of ["b18-short", "b18-two"]) await page.locator(`[data-moment-view="${id}"] .journal-canvas`).first().screenshot({ path: `${process.env.SHOTS}/${id}-9x16.png` }).catch(() => {});
    check("A b18-short: in the reader every layer is on the paper (nothing over its edge)", shown && shown.length >= 3 && shown.every((r) => r.l >= -0.5 && r.r <= 100.5 && r.t >= -0.5 && r.b <= 100.5), JSON.stringify(shown));
    check("C: the quick page made now is laid out anew for 9:16 (as before)", tall.now && tall.now.relaid, JSON.stringify(tall.now && { style: tall.now.style, relaid: tall.now.relaid }));
    check("C: the page arranged by hand is fitted (as before)", tall.free.style === start.free.style && tall.free.origin, JSON.stringify(tall.free));
    if (process.env.SNAP) fs.writeFileSync(process.env.SNAP, JSON.stringify({ tall: { now: tall.now, free: tall.free, b18: tall["b18-short"] } }));
    if (process.env.BASELINE && fs.existsSync(process.env.BASELINE)) {
      const was = JSON.parse(fs.readFileSync(process.env.BASELINE, "utf8")).tall;
      check("C: the quick page made now: 9:16 the same as on the code before, layer by layer", JSON.stringify(was.now.layers.map((x) => x.split("|").slice(0, -1))) === JSON.stringify(tall.now.layers.map((x) => x.split("|").slice(0, -1))) && was.now.style === tall.now.style, JSON.stringify({ was: was.now.layers, now: tall.now.layers }));
      check("C: the page arranged by hand: 9:16 the same as on the code before, layer by layer", JSON.stringify(was.free.layers) === JSON.stringify(tall.free.layers), JSON.stringify({ was: was.free.layers, now: tall.free.layers }));
    }
    await fire(page, "nav", { page: "home" });
    await wait(page, 500);
    await setRatio(page, "4:5");
    const back = await snap(page);
    for (const id of ["b18-short", "b18-two", "free", "now"]) check(`B ${id}: back to 4:5, every layer exactly as it was`, JSON.stringify(back[id].layers) === JSON.stringify(start[id].layers) && back[id].style === start[id].style && back[id].ratio === "4:5", JSON.stringify({ start: start[id].layers, back: back[id].layers }));
    // 9:16 then 撤销
    await setRatio(page, "9:16");
    const undo = page.locator('[data-action="bs-undo"]').filter({ visible: true }).first();
    if (await undo.count()) await undo.click();
    else await fire(page, "bs-undo");
    await wait(page, 1200);
    const undone = await snap(page);
    for (const id of ["b18-short", "b18-two", "free", "now"]) check(`B ${id}: 9:16 then 撤销, every layer exactly as it was`, JSON.stringify(undone[id].layers) === JSON.stringify(start[id].layers) && undone[id].ratio === "4:5", JSON.stringify({ start: start[id].layers, undone: undone[id].layers }));
    check("no page errors or system dialogs", !errors.length, errors.join(" | "));
    console.log("   asked:", JSON.stringify(asked));
    await context.close();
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
