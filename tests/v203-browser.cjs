// V10.99 · Reader full screen + Captain the Memory Keeper (Chromium, 390 wide,
// touch). Synthetic data only: one page typed here and the bundled sample
// days, kept as one's own for the test.
//  R1 a book opens immersive: no bars, a short hint; the cover is the canvas
//     (no paper card) and fills ≈ the width; pages use ≥ 96% of the width
//  R2 a tap shows the bars over the page — the page does not move or shrink;
//     another tap hides them
//  R3 pulling the page down leaves the book
//  R4 ⋯ → "Show controls when a book opens" is remembered
//  R5 a journal with no pages: its cover, "写下第一页", no ▶ / ‹ › / page count
//  C1 Settings: off / quiet / light; Captain's panel has no tabs (no play)
//  C2 light: a real earlier memory, "一起看看" opens that page in the reader,
//     "换一段" finds another; quiet: no memory card; off: no Captain on Home
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const shots = process.env.SHOTS_DIR || "";

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const passed = [];
  try {
    for (const lang of ["zh", "en"]) {
      const zh = lang === "zh";
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: zh ? "zh-CN" : "en-US" });
      await context.addInitScript((l) => {
        if (localStorage.getItem("test.seeded")) return;
        localStorage.setItem("test.seeded", "1");
        localStorage.setItem("little-days.language", l);
        localStorage.setItem("little-days.with-samples", "1");
        localStorage.setItem("little-days.quick-way", "write");
        localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
        localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
        localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
      }, lang);
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      const L = (s) => `${lang}: ${s}`;
      const act = (attrs) =>
        page.evaluate((a) => {
          const b = document.createElement("button");
          for (const [k, v] of Object.entries(a)) b.dataset[k] = v;
          b.hidden = true;
          document.body.append(b);
          b.click();
          b.remove();
        }, attrs);
      const click = (sel) => page.evaluate((s) => document.querySelector(s)?.click(), sel);
      await page.goto(base);
      await page.waitForSelector(".hero");
      // One page typed here, then the sample days kept as one's own (synthetic).
      await page.locator(".home-book-write").first().tap();
      await page.waitForSelector("#choose-dialog[open]");
      await page.locator('[data-action="quick-way"][data-way="write"]').tap();
      await page.locator('[data-action="quick-start"]').tap();
      await page.waitForSelector('#journal-canvas [data-inline="title"]');
      await page.keyboard.type(zh ? "海边的风" : "Sea breeze");
      await page.waitForTimeout(1200);
      await page.evaluate(() => document.activeElement?.blur());
      await page.locator('[data-action="save-entry"]').tap();
      await page.waitForTimeout(1500);
      await page.evaluate(() => {
        const st = JSON.parse(localStorage.getItem("little-days.v1"));
        const strip = (x) => {
          if (x && typeof x === "object") {
            delete x.isDemo;
            Object.values(x).forEach(strip);
          }
        };
        strip(st.entries);
        st.books.push({ ...st.books[0], id: "b-empty", title: "Empty" });
        localStorage.setItem("little-days.v1", JSON.stringify(st));
      });
      await page.reload();
      await page.waitForSelector(".hero");

      // R1
      await act({ action: "reader-open", book: "daily", at: "cover" });
      await page.waitForSelector("#phone.in-reader .reader-page.is-cover");
      await page.waitForTimeout(500);
      const geo = () =>
        page.evaluate(() => {
          const r = document.querySelector(".reader-page").getBoundingClientRect();
          const s = document.querySelector(".reader-stage").getBoundingClientRect();
          const cs = getComputedStyle(document.querySelector(".reader-page"));
          return { w: r.width, h: r.height, x: r.left, y: r.top, sw: s.width, sh: s.height, bg: cs.backgroundColor, shadow: cs.boxShadow, off: document.querySelector(".reader").classList.contains("chrome-off"), topOpacity: getComputedStyle(document.querySelector(".reader-top")).opacity, hint: document.querySelector(".reader-hint")?.textContent || "" };
        });
      const cover = await geo();
      assert.equal(cover.off, true, L("R1 the book opens with the bars hidden"));
      assert.match(cover.hint, zh ? /轻点页面/ : /Tap the page/, L("R1 a short hint says how to get the controls"));
      assert.ok(cover.w >= cover.sw * 0.94 || cover.h >= cover.sh * 0.97, L(`R1 the cover fills the screen (${Math.round(cover.w)}×${Math.round(cover.h)} in ${Math.round(cover.sw)}×${Math.round(cover.sh)})`));
      assert.ok(/rgba\(0, 0, 0, 0\)|transparent/.test(cover.bg) && cover.shadow === "none", L("R1 no paper card around the cover"));
      assert.equal(await page.locator(".reader-page .reader-swipe, .reader-cover > small").count(), 0, L("R1 no lines under the cover"));
      if (shots) await page.screenshot({ path: `${shots}/v203-${lang}-cover.png` });
      // R2
      await page.mouse.click(195, 420);
      await page.waitForTimeout(350);
      const shown = await geo();
      assert.equal(shown.off, false, L("R2 a tap shows the bars"));
      assert.deepEqual([shown.w, shown.h, shown.x, shown.y].map(Math.round), [cover.w, cover.h, cover.x, cover.y].map(Math.round), L("R2 the bars float: the page does not move or shrink"));
      assert.equal(await page.locator(".reader-top .reader-name b:not(.visually-hidden)").count(), 0, L("R2 the book's title is not repeated above the page"));
      assert.equal(await page.locator('.reader-top [data-action="book-share"]').count(), 1, L("R2 share is in the bar"));
      if (shots) await page.screenshot({ path: `${shots}/v203-${lang}-cover-bars.png` });
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(600);
      const inner = await geo();
      assert.ok(inner.w >= inner.sw * 0.96 || inner.h >= inner.sh * 0.97, L(`R1 a page uses ≥ 96% of the width (${Math.round(inner.w)} of ${Math.round(inner.sw)})`));
      assert.ok(Math.abs(inner.w / inner.h - 0.8) < 0.01, L("R1 the page keeps 4:5"));
      assert.equal(await page.locator(".reader-caption:visible").count(), 0, L("R1 no date line outside the page"));
      // V10.99: a tap on a photo opens it full screen, so the bars are toggled
      // from a spot of the page with no photo or video on it.
      const bare = await page.evaluate(() => {
        const r = document.querySelector(".reader-page").getBoundingClientRect();
        for (let y = r.top + 6; y < r.bottom - 6; y += 8)
          for (const fx of [0.5, 0.35, 0.65]) {
            const x = r.left + r.width * fx;
            if (!document.elementFromPoint(x, y)?.closest(".photo-layer, .media-layer, .canvas-photo, button, a")) return [x, y];
          }
        return [r.left + r.width / 2, r.top + 6];
      });
      await page.mouse.click(bare[0], bare[1]);
      await page.waitForTimeout(350);
      assert.equal((await geo()).off, true, L("R2 another tap hides them"));
      // R3
      await page.mouse.move(195, 300);
      await page.mouse.down();
      await page.mouse.move(195, 360, { steps: 4 });
      await page.mouse.move(195, 470, { steps: 6 });
      await page.mouse.up();
      await page.waitForSelector("#phone:not(.in-reader)");
      passed.push(L("R1–R3 immersive by default, the bars float over the page, pull down to leave"));
      // R4
      await act({ action: "reader-open", book: "daily", at: "cover" });
      await page.waitForSelector("#phone.in-reader");
      await page.mouse.click(195, 420);
      await page.waitForTimeout(300);
      await click('[data-action="reader-more"]');
      await page.waitForSelector('#choose-dialog[open] [data-action="reader-controls"][aria-checked="false"]');
      await click('#choose-dialog [data-action="reader-controls"]');
      assert.equal(await page.locator('#choose-dialog [data-action="reader-controls"]').getAttribute("aria-checked"), "true");
      await page.evaluate(() => document.querySelector("#choose-dialog").close());
      await click('[data-action="reader-back"]');
      await page.waitForSelector("#phone:not(.in-reader)");
      await act({ action: "reader-open", book: "daily", at: "cover" });
      await page.waitForSelector("#phone.in-reader");
      assert.equal(await page.locator(".reader.chrome-off").count(), 0, L("R4 with the switch on, the bars show when a book opens"));
      await page.evaluate(() => localStorage.removeItem("little-days.reader-controls"));
      await click('[data-action="reader-back"]');
      await page.waitForSelector("#phone:not(.in-reader)");
      passed.push(L("R4 ⋯ → show controls when a book opens, remembered"));
      // R5
      await act({ action: "reader-open", book: "b-empty", at: "cover" });
      await page.waitForSelector("#phone.in-reader .reader-page.is-cover");
      const empty = await page.evaluate(() => ({ first: document.querySelector('.reader-first [data-action="book-write"]')?.textContent || "", play: document.querySelectorAll(".reader-play, .reader-auto, .reader-nav, .reader-count, .reader-progress").length, words: document.querySelector(".reader-stage").innerText }));
      assert.match(empty.first, zh ? /写下第一页/ : /Write the first page/, L("R5 a way to write the first page"));
      assert.equal(empty.play, 0, L("R5 no Auto Play, page turning or page count for a book with no pages"));
      assert.doesNotMatch(empty.words, zh ? /还没有页面/ : /no pages yet/, L("R5 no 'no pages' line"));
      if (shots) await page.screenshot({ path: `${shots}/v203-${lang}-empty.png` });
      // Round 7 (test timing, not the App): under load the reader can draw
      // its cover again between reading the button above and clicking it, so
      // a click on the old (detached) button did nothing and the wait timed
      // out (regression run 3, 3 suites in parallel; alone it passes). Click
      // the button that is there now until the sheet opens (at most 5 tries);
      // what is checked is unchanged.
      for (let i = 0; i < 5 && !(await page.locator("#choose-dialog[open]").count()); i++) {
        await click('.reader-first [data-action="book-write"]');
        await page.waitForSelector("#choose-dialog[open]", { timeout: 3000 }).catch(() => {});
      }
      await page.waitForSelector('#choose-dialog[open] [data-action="quick-book"][data-book="b-empty"][aria-pressed="true"]');
      await page.evaluate(() => document.querySelector("#choose-dialog").close());
      await click('[data-action="reader-back"]');
      await page.waitForSelector("#phone:not(.in-reader)");
      passed.push(L("R5 a journal with no pages: its cover and 写下第一页 (the record sheet opens for that journal)"));

      // C1
      await click('#navigation [data-page="home"]');
      await click('[data-action="nav"][data-page="settings"]');
      await page.waitForSelector(".s2-companion");
      assert.equal(await page.locator('.s2-comp-opt[aria-checked="true"]').getAttribute("data-mode"), "off", L("C1 Captain starts off"));
      await click('[data-action="keeper-companion"][data-mode="light"]');
      await page.waitForSelector('.s2-comp-opt[data-mode="light"][aria-checked="true"]');
      const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).keeper);
      assert.deepEqual([(await saved()).enabled, (await saved()).companion], [true, "light"]);
      if (shots) {
        await page.locator(".keeper-card").scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${shots}/v203-${lang}-settings.png` });
      }
      // C2
      await click('[data-action="keeper-panel"]');
      await page.waitForSelector("#choose-dialog[open] .kp-small");
      const panel = await page.evaluate(() => ({ tabs: document.querySelectorAll("#choose-dialog .kp-tab, #choose-dialog .pr").length, line: document.querySelector(".kp-find-line")?.textContent || "", acts: [...document.querySelectorAll(".kp-find-acts button")].map((b) => b.textContent), h: document.querySelector("#choose-dialog .choose-sheet").getBoundingClientRect().height }));
      assert.equal(panel.tabs, 0, L("C1 no Today / Play / Look tabs, no playroom"));
      assert.match(panel.line, zh ? /一周前的今天|年前的今天|去年的今天|一个月前|书架上找到/ : /ago today|on the shelf|years ago/, L(`C2 Captain found a memory (${panel.line})`));
      assert.match(panel.acts.join("|"), zh ? /一起看看/ : /Let's look/);
      assert.ok(panel.h < 844 * 0.62, L(`C1 the panel is small (${Math.round(panel.h)}px)`));
      if (shots) await page.screenshot({ path: `${shots}/v203-${lang}-captain.png` });
      const first = await page.locator('.kp-find-acts [data-action="cap-open"]').getAttribute("data-key");
      await click('[data-action="cap-next"]');
      await page.waitForTimeout(200);
      const second = await page.locator('.kp-find-acts [data-action="cap-open"]').getAttribute("data-key");
      assert.notEqual(second, first, L("C2 换一段 finds another"));
      const book = await page.locator('.kp-find-acts [data-action="cap-open"]').getAttribute("data-book");
      await click('.kp-find-acts [data-action="cap-open"]');
      await page.waitForSelector("#phone.in-reader");
      const at = await page.evaluate(() => localStorage.getItem("little-days.reader-pos") || "");
      assert.equal(at.includes(second) || second === "cover", true, L(`C2 一起看看 opens that page (${second} in ${book})`));
      await click('[data-action="reader-back"]');
      await page.waitForSelector("#phone:not(.in-reader)");
      // quiet
      await click('#navigation [data-page="home"]');
      await click('[data-action="nav"][data-page="settings"]');
      await page.waitForSelector(".s2-companion");
      await click('[data-action="keeper-companion"][data-mode="quiet"]');
      await page.waitForSelector('.s2-comp-opt[data-mode="quiet"][aria-checked="true"]');
      await click('[data-action="keeper-panel"]');
      await page.waitForSelector("#choose-dialog[open] .kp-small");
      assert.equal(await page.locator(".kp-find-card").count(), 0, L("C2 quiet: no memory card"));
      assert.equal(await page.locator(".kp-find-line.quiet").count(), 1);
      await page.evaluate(() => document.querySelector("#choose-dialog").close());
      // off
      await click('[data-action="keeper-companion"][data-mode="off"]');
      await page.waitForSelector('.s2-comp-opt[data-mode="off"][aria-checked="true"]');
      assert.equal((await saved()).enabled, false);
      await click('#navigation [data-page="home"]');
      await page.waitForSelector(".hero");
      assert.equal(await page.locator(".keeper-perch, .keeper-invite, .keeper-home").count(), 0, L("C2 off: no Captain on Home"));
      passed.push(L("C1–C2 off / quiet / light saved; small panel without tabs; a real memory opens in the reader; quiet shows none; off hides Captain"));
      assert.deepEqual(errors, [], L("no page errors"));
      await context.close();
    }
  } finally {
    await browser.close();
  }
  for (const p of passed) console.log("ok  " + p);
  console.log(`v203: ${passed.length} checks passed`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
