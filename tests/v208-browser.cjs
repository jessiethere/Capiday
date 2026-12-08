// V2 · 分享与创作 (Creative Studio), in Chromium with synthetic photos and
// videos (tests/memory-fixtures.py). Not an iPhone: Photos saving and the iOS
// share sheet are not exercised here (Chromium downloads instead). zh and en.
//  S.  One sheet, four outputs (cards / film / PDF / link); only the chosen
//      output's settings show; the link says honestly it is not on yet.
//  C.  Memory Cards: every shape is the right size (HD), the whole page is
//      kept (no cropping), a preview first, then save / share (download here).
//  F.  Memory Film: a 15-second 9:16 film is recorded, previewed and handed
//      out; cancelling stops it and hands out nothing.
//  D.  PDF from the same sheet still works.
//  E.  The book itself is never changed by any output (only the remembered
//      share settings); no page errors, no system dialogs.
const { chromium } = require("playwright");
require("./signed-in.cjs")(chromium);
const H = require("./memory-helpers.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const SHOTS = process.env.SHOTS_DIR || "";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}${detail && process.env.VERBOSE ? "  " + detail : ""}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + detail : ""}`);
  }
};
const wait = (page, ms = 250) => page.waitForTimeout(ms);
// Choose exactly the first n pages in the page picker.
async function pickOnly(page, n) {
  const count = await page.locator(".share-thumb").count();
  for (let i = 0; i < count; i++) {
    const on = (await page.locator(".share-thumb").nth(i).getAttribute("aria-pressed")) === "true";
    if (on !== i < n) {
      await page.locator(".share-thumb").nth(i).tap();
      await page.waitForTimeout(120);
    }
  }
}
const press = (page, action, data = {}) =>
  page.evaluate(
    ([a, d]) => {
      const b = document.createElement("button");
      b.dataset.action = a;
      Object.assign(b.dataset, d);
      document.body.append(b);
      b.click();
      b.remove();
    },
    [action, data],
  );
// The book's pages and its words, without the remembered share settings.
const bookSnapshot = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1") || "{}");
    const b = (s.books || []).find((x) => x.memory);
    const { share, ...rest } = b;
    const pages = [];
    for (const e of s.entries || []) for (const m of e.moments || []) if (m.bookId === b.id) pages.push(m);
    return JSON.stringify({ rest, pages, drafts: s.drafts || {} });
  });

(async () => {
  const trip = H.makeTrip("v208", {
    days: [["2026-11-24", 3], ["2026-11-25", 3]],
    videos: [["2026-11-25T10:00:00", "portrait"]],
  });
  const hasVideo = trip.some((f) => /\.(mov|mp4)$/.test(f));
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
    args: ["--autoplay-policy=no-user-gesture-required"],
  });
  const errors = [];
  for (const lang of ["zh", "en"]) {
    const zh = lang === "zh";
    const L = lang;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: zh ? "zh-CN" : "en", acceptDownloads: true });
    await context.addInitScript((l) => {
      if (localStorage.getItem("v208.boot") === null) {
        localStorage.setItem("v208.boot", "1");
        localStorage.setItem("little-days.with-samples", "0");
        localStorage.setItem("little-days.language", l);
      }
    }, zh ? "zh-CN" : "en");
    // The iOS share sheet stands in as a recorder of what would be handed to it
    // (headless Chromium's own share never answers).
    await context.addInitScript(() => {
      window.__shared = [];
      navigator.canShare = (d) => Boolean(d?.files?.length) && !window.__noShare;
      navigator.share = async (d) => {
        window.__shared.push(d.files.map((f) => `${f.name}|${f.type}|${f.size}`));
      };
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`${L}: ${e.message}`));
    page.on("console", (m) => m.type() === "warning" && console.log(`  [console ${L}] ${m.text()}`));
    page.on("dialog", (d) => {
      errors.push(`${L}: system dialog ${d.type()}`);
      d.dismiss();
    });
    await page.goto(base);
    await page.waitForSelector("#navigation");
    await H.openStudio(page);
    await H.pickFiles(page, trip);
    await wait(page, 300);
    const bookId = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).books.find((b) => b.memory).id);
    const before = await bookSnapshot(page);

    // S · one sheet, four outputs
    await press(page, "book-share", { book: bookId });
    await page.waitForSelector("#choose-dialog[open] .cs-sheet");
    const outs = await page.locator(".cs-out").evaluateAll((bs) => bs.map((b) => [b.dataset.out, b.getAttribute("aria-pressed")]));
    check(`S ${L}: four outputs, Memory Cards first`, outs.length === 4 && outs.map((o) => o[0]).join() === "cards,film,pdf,link" && outs[0][1] === "true", JSON.stringify(outs));
    const ratios = await page.locator('[data-action="share-opt"][data-key="ratio"]').allInnerTexts();
    check(`S ${L}: five card shapes (original, 9:16, 4:5, 3:4, 1:1)`, ratios.length === 5 && ratios.slice(1).join() === "9:16,4:5,3:4,1:1", ratios.join());
    await page.waitForSelector("#cs-preview img", { timeout: 15000 }).catch(() => {});
    check(`C ${L}: a preview of the first card before making anything`, (await page.locator("#cs-preview img").count()) === 1);
    // V10.125 (Share Branding): the old on/off signature switch became the brand-mark choice
    // (four options, the logo alone by default, remembered on the device).
    const brand = await page.$$eval('.cs-sheet [data-action="brand-set"]', (b) => b.map((x) => [x.dataset.mode, x.getAttribute("aria-checked")]));
    check(`S ${L}: the brand mark is a choice of four (the logo alone by default); the old signature switch is gone`, brand.length === 4 && brand.find(([m]) => m === "logo")?.[1] === "true" && !(await page.locator('[data-action="share-opt"][data-key="sign"]').count()), JSON.stringify(brand));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v208-sheet-${L}.png` });
    await page.locator('.cs-out[data-out="link"]').tap();
    await wait(page);
    const linkText = await page.locator(".cs-panel").innerText();
    check(`S ${L}: the link is honest — not on yet, nothing uploaded`, (await page.locator(".share-link-card button[disabled]").count()) === 1 && (zh ? /没有开通|不会上传/ : /isn't set up|Nothing is uploaded/).test(linkText) && (await page.locator('[data-action="share-go"]').count()) === 0);
    await page.locator('.cs-out[data-out="film"]').tap();
    await wait(page);
    const filmBits = await page.locator(".cs-panel").evaluate((el) => ({ len: el.querySelectorAll('[data-key="length"]').length, sound: Boolean(el.querySelector('[data-key="sound"]')), voice: Boolean(el.querySelector('[data-key="voice"]')), ratio: Boolean(el.querySelector('[data-key="ratio"]')), plan: el.querySelector(".cs-plan")?.textContent || "" }));
    check(`S ${L}: the film shows only its own choices (length, sound, voice) and a plan`, filmBits.len === 4 && filmBits.sound && filmBits.voice && !filmBits.ratio && /9:16/.test(filmBits.plan), JSON.stringify(filmBits));
    await page.locator('.cs-out[data-out="cards"]').tap();
    await wait(page);

    // C · cards in each shape (HD sizes; the whole page, never cropped)
    const want = { original: [2160, 3840], "9:16": [2160, 3840], "4:5": [2160, 2700], "3:4": [2160, 2880], "1:1": [2160, 2160] };
    for (const ratio of zh ? ["9:16", "1:1", "4:5"] : ["original", "3:4"]) {
      await page.locator(`[data-action="share-opt"][data-key="ratio"][data-value="${ratio}"]`).tap();
      await wait(page, 300);
      await page.locator('[data-action="share-scope"][data-scope="pick"]').tap();
      await wait(page, 200);
      // Two pages only, to keep it quick.
      await pickOnly(page, 2);
      await page.locator('[data-action="share-go"]').tap();
      await page.waitForSelector("#choose-dialog[open] .cs-result", { timeout: 60000 });
      const sizes = await page.locator(".cs-cards img").evaluateAll((imgs) => Promise.all(imgs.map((im) => (im.complete ? 0 : new Promise((r) => (im.onload = r)))).concat([])).then(() => imgs.map((im) => [im.naturalWidth, im.naturalHeight])));
      check(`C ${L}: ${ratio} cards are ${want[ratio].join("×")}`, sizes.length === 2 && sizes.every(([w, h]) => w === want[ratio][0] && h === want[ratio][1]), JSON.stringify(sizes));
      if (ratio === "1:1") {
        // A 9:16 page on a square card: whole page in the middle, paper colour around it.
        const edge = await page.locator(".cs-cards img").first().evaluate((im) => {
          const c = document.createElement("canvas");
          c.width = im.naturalWidth;
          c.height = im.naturalHeight;
          const x = c.getContext("2d");
          x.drawImage(im, 0, 0);
          const px = (a, b) => [...x.getImageData(a, b, 1, 1).data].slice(0, 3);
          return { corner: px(20, c.height / 2), centre: px(c.width / 2, c.height / 2) };
        });
        check(`C ${L}: a tall page on a square card keeps its whole height (paper fill at the sides)`, edge.corner.every((v) => v > 150), JSON.stringify(edge));
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/v208-cards-${L}.png` });
      }
      if (ratio === "9:16" || ratio === "original") {
        await page.locator('[data-action="cs-share-cards"]').tap();
        await wait(page, 800);
        const shared = await page.evaluate(() => window.__shared.at(-1) || []);
        check(`C ${L}: Share… hands every card to the share sheet in one go`, shared.length === 2 && shared.every((n) => /\.png\|image\/png\|\d{5,}/.test(n)), shared.join());
      }
      await page.locator('[data-action="cs-back"]').tap();
      await page.waitForSelector("#choose-dialog[open] .cs-sheet");
      await page.locator('[data-action="share-scope"][data-scope="all"]').tap();
      await wait(page, 200);
    }
    // JPG
    await page.locator('[data-action="share-opt"][data-key="fmt"][data-value="jpg"]').tap();
    await page.locator('[data-action="share-scope"][data-scope="pick"]').tap();
    await wait(page, 200);
    await pickOnly(page, 1);
    await page.locator('[data-action="share-go"]').tap();
    await page.waitForSelector("#choose-dialog[open] .cs-result", { timeout: 60000 });
    // Where there is no share sheet (a desktop browser): the file is downloaded.
    await page.evaluate(() => (window.__noShare = true));
    const jdl = [];
    page.on("download", (d) => jdl.push(d.suggestedFilename()));
    await page.locator('[data-action="cs-share-cards"]').tap();
    await wait(page, 1500);
    page.removeAllListeners("download");
    await page.evaluate(() => (window.__noShare = false));
    check(`C ${L}: JPG cards when chosen; downloaded where there is no share sheet`, jdl.length === 1 && /\.jpg$/.test(jdl[0]), jdl.join());
    await page.locator('[data-action="cs-back"]').tap();
    await page.waitForSelector("#choose-dialog[open] .cs-sheet");
    const remembered = await page.evaluate((id) => JSON.parse(localStorage.getItem("little-days.v1")).books.find((b) => b.id === id).share, bookId);
    check(`C ${L}: the choices are remembered on the book for next time`, remembered?.fmt === "jpg" && remembered?.out === "cards", JSON.stringify(remembered));

    // F · a 15-second film
    await page.locator('[data-action="share-scope"][data-scope="all"]').tap();
    await page.locator('.cs-out[data-out="film"]').tap();
    await page.locator('[data-action="share-opt"][data-key="length"][data-value="15"]').tap();
    await wait(page);
    const plan = await page.locator(".cs-plan").innerText();
    const t0 = Date.now();
    await page.locator('[data-action="share-go"]').tap();
    await page.waitForSelector("#export-dialog[open]");
    await wait(page, 1500);
    const progress = await page.locator("#export-time").innerText();
    await page.waitForSelector("#choose-dialog[open] .cs-result video", { timeout: 90000 });
    const took = (Date.now() - t0) / 1000;
    const film = await page.locator(".cs-film").evaluate(
      (v) =>
        new Promise((r) => {
          const done = () => r({ w: v.videoWidth, h: v.videoHeight, size: v.nextElementSibling?.textContent || "" });
          if (v.readyState >= 1) done();
          else v.onloadedmetadata = done;
          setTimeout(done, 5000);
        }),
    );
    check(`F ${L}: a 9:16 film (1080×1920), recorded with progress, about 15 s`, film.w === 1080 && film.h === 1920 && /\d:\d\d \/ 0:1\d/.test(progress) && took > 13 && took < 60, `${JSON.stringify(film)} plan=${plan} progress=${progress} took=${took.toFixed(1)}`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/v208-film-${L}.png` });
    await page.locator('[data-action="cs-share-film"]').tap();
    await wait(page, 800);
    const fshared = await page.evaluate(() => window.__shared.at(-1) || []);
    check(`F ${L}: Share… hands the film file to the share sheet`, fshared.length === 1 && /\.(mp4|webm)\|video\//.test(fshared[0]), fshared.join());
    // cancel
    await page.locator('[data-action="cs-again"]').tap();
    await page.waitForSelector("#choose-dialog[open] .cs-sheet");
    await page.locator('[data-action="share-opt"][data-key="length"][data-value="full"]').tap();
    await page.locator('[data-action="share-go"]').tap();
    await page.waitForSelector("#export-dialog[open]");
    await wait(page, 2500);
    await page.locator("#export-cancel").click();
    await page.waitForSelector("#export-dialog:not([open])", { state: "attached", timeout: 10000 });
    await wait(page, 500);
    check(`F ${L}: cancelling stops the film and hands out nothing`, (await page.locator("#choose-dialog[open] .cs-result").count()) === 0);

    // D · PDF from the same sheet
    await press(page, "book-share", { book: bookId });
    await page.waitForSelector("#choose-dialog[open] .cs-sheet");
    await page.locator('.cs-out[data-out="pdf"]').tap();
    await wait(page);
    await page.locator('#choose-dialog [data-action="share-pdf"]').tap();
    await page.waitForFunction(() => window.__shared.some((x) => /\.pdf\|/.test(x[0] || "")), null, { timeout: 60000 }).catch(() => {});
    const pdf = await page.evaluate(() => window.__shared.find((x) => /\.pdf\|/.test(x[0] || "")) || []);
    check(`D ${L}: the keepsake PDF still comes from the same sheet`, pdf.length === 1 && /application\/pdf/.test(pdf[0]), pdf.join());
    await wait(page, 500);

    // E · the book is unchanged
    check(`E ${L}: no output changed the book (pages, words, order)`, (await bookSnapshot(page)) === before);
    await context.close();
  }
  check("E: no page errors and no system dialogs", !errors.length, errors.join(" | "));
  await browser.close();
  if (!hasVideo) console.log("(note: no synthetic video maker — film tested with photos only)");
  console.log(`\nv208: ${passed} checks passed${failures.length ? `, ${failures.length} failed` : ""}`);
  process.exit(failures.length ? 1 : 0);
})();
