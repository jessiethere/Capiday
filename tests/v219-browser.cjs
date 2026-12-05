// V10.114 · QA round 2 (Multi-Agent QA & Pre-Launch Stabilization).
// CAP-076 · 今天怎么记？ 也可以 row: on a wide iPhone in English 'Take Photo'
// and 'Free layout' ran out of their buttons (Founder screenshot). iOS draws
// the names wider than desktop Chrome, so this suite widens the names
// (larger size + letter spacing) and checks that every icon and name stays
// inside its button and every button inside the row, at SE / 390 / Pro Max,
// Chinese and English; English sits two by two.
// Chromium, emulated phones — not a real iPhone.
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
const assert = require("node:assert/strict");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  const passed = [];
  try {
    for (const run of [{ lang: "en", w: 430, h: 932 }, { lang: "en", w: 390, h: 844 }, { lang: "en", w: 375, h: 667 }, { lang: "zh", w: 430, h: 932 }, { lang: "zh", w: 375, h: 667 }]) {
      const zh = run.lang === "zh";
      const context = await browser.newContext({ viewport: { width: run.w, height: run.h }, isMobile: true, hasTouch: true });
      await context.addInitScript((lang) => localStorage.setItem("little-days.language", lang), zh ? "zh-CN" : "en");
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("dialog", (d) => errors.push(`native dialog: ${d.message()}`));
      await page.goto(base);
      await page.waitForSelector(".hero");
      await page.locator(".today-tile.moment-cta").tap();
      await page.waitForSelector("#choose-dialog[open] .quick-sheet");
      for (const wide of [false, true]) {
        if (wide) await page.addStyleTag({ content: "#choose-dialog .quick-also button{font-size:15px!important;letter-spacing:.05em}" });
        await page.waitForTimeout(150);
        const got = await page.evaluate(() => {
          const row = document.querySelector("#choose-dialog .quick-also").getBoundingClientRect();
          return [...document.querySelectorAll("#choose-dialog .quick-also button")].map((b) => {
            const br = b.getBoundingClientRect();
            const parts = [...b.childNodes].map((n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); }).filter((r) => r.width > 0);
            return {
              name: b.innerText.trim(),
              inside: parts.every((r) => r.left >= br.left - 0.5 && r.right <= br.right + 0.5),
              inRow: br.left >= row.left - 0.5 && br.right <= row.right + 0.5,
              top: Math.round(br.top), w: br.width, h: br.height,
              icon: getComputedStyle(b.querySelector(".ui-ic") || b).display !== "none",
            };
          });
        });
        const tag = `${run.lang} ${run.w}${wide ? " (wider names)" : ""}`;
        assert.equal(got.length, 4, tag);
        for (const b of got) {
          assert.ok(b.inside, `${tag}: '${b.name}' stays inside its button`);
          assert.ok(b.inRow, `${tag}: '${b.name}' stays inside the row`);
          assert.ok(b.w >= 44 && b.h >= 40, `${tag}: '${b.name}' has room to tap (${Math.round(b.w)}×${Math.round(b.h)})`);
        }
        if (!zh) {
          assert.deepEqual([...new Set(got.map((b) => b.top))].length, 2, `${tag}: two rows`);
          assert.ok(got.every((b) => Math.abs(b.w - got[0].w) < 1), `${tag}: four equal buttons`);
          assert.ok(got.every((b) => b.icon), `${tag}: icons shown`);
        }
        if (zh && !wide) assert.equal(new Set(got.map((b) => b.top)).size, 1, `${tag}: one row`);
      }
      if (process.env.SHOTS) await page.locator("#choose-dialog .quick-also").screenshot({ path: `${process.env.SHOTS}/v219-quick-${run.lang}-${run.w}.png` });
      assert.deepEqual(errors, []);
      passed.push(`CAP-076 ${run.lang} ${run.w}×${run.h}: 也可以 names inside their buttons (normal and wider names)${zh ? "" : ", two by two with icons"}`);
      await context.close();
    }
    for (const p of passed) console.log("✓ " + p);
    console.log(`v219: ${passed.length} checks passed`);
  } catch (error) {
    for (const p of passed) console.log("✓ " + p);
    console.error(error);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
