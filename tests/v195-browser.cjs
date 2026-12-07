// V10.91 · The illustrated Captain everywhere (replaces the 3D tests v108 / v117).
// Chromium, synthetic data, iPhone-size touch (390×844) — not an iPhone.
//  1. Home: Captain looks over today's card (expr-calm), no eye-follow; a tap
//     closes its eyes for a moment (expr-happy), then the panel opens.
//  2. Captain's panel, Settings, the shelf: illustrated only (no 3D picture).
//  3. Looks: no hat (default) · lemon hat · yarn ball; choosing stores the look
//     ("" for the default) and nothing else in keeper changes.
//  4. Playroom (option B): one tap plays one round and stays on the last frame,
//     another tap replays. No hat → hug; lemon hat → yarn with the hat; yarn
//     → yarn (v1). Four 768×512 frames each at the Founder's timings. Reduced
//     motion → the last frame at once. (V10.99: the Playroom has no entry any
//     more, so 4 is not reached; the Looks are in the Captain settings sheet.)
//  5. Weekly recap: reading-journal on the week card, weekly-recap on the page.
//  6. Replaying the guide with Captain on: the Captain behind the shade is the
//     illustrated one too.
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
const assert = require("node:assert/strict");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const passed = [];
  const open = async ({ reducedMotion = "no-preference", outfit } = {}) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion });
    await context.addInitScript(() => {
      if (localStorage.getItem("v195.boot")) return;
      localStorage.setItem("v195.boot", "1");
      localStorage.setItem("little-days.language", "zh-CN");
      localStorage.setItem("little-days.with-samples", "0");
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.clock.install({ time: new Date("2026-11-18T10:00:00") });
    await page.goto(base);
    await page.waitForSelector(".hero");
    await SS.touchStore(page);
    await page.evaluate((outfit) => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const book = s.books[0].id;
      for (const d of [16, 17]) {
        const date = `2026-11-${d}`;
        s.entries.push({ id: "e" + date, date, title: "", body: "", bookId: book, layers: [], moments: [{ id: "m" + date, title: "小日子", body: "", bookId: book, layers: [{ id: "t" + d, kind: "text", text: "今天", x: 50, y: 30, w: 40, h: 10, scale: 1, rotation: 0 }], media: [], createdAt: date + "T09:00:00.000Z" }], createdAt: date + "T09:00:00.000Z" });
      }
      s.keeper = { ...(s.keeper || {}), enabled: true, invite: "accepted", animal: "cat", name: "Captain", mode: "interactive", outfit: outfit ?? "" };
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    }, outfit);
    await page.reload();
    await page.waitForSelector(".keeper-perch img.bot-captain");
    return { context, page, errors };
  };
  const keeper = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")).keeper);
  const threeD = (page) => page.locator(".keeper-img, [data-keeper-follow], img[src*='library/keepers']").count();
  try {
    // ---------------------------------------------- Home, panel, Looks, Playroom
    {
      const { context, page, errors } = await open();
      const perch = page.locator(".keeper-perch .cap-perch");
      assert.deepEqual(await perch.locator("img").evaluateAll((els) => els.map((i) => i.dataset.asset)), ["expr-calm", "expr-happy"]);
      assert.equal(await threeD(page), 0, "no 3D Captain on Home");
      const visible = () => perch.evaluate((el) => [...el.querySelectorAll("img")].filter((i) => getComputedStyle(i).opacity === "1").map((i) => i.dataset.asset));
      assert.deepEqual(await visible(), ["expr-calm"]);
      // The card's top edge hides the lower part of the bust. Round 6 (QA-D
      // audit): measured once the 0.7 s slide-in (k-peek) has finished — it
      // was measured 0–17 ms into it, 26 px low, and failed 1 run in 3.
      await page.waitForFunction(() => document.querySelector(".keeper-perch")?.getAnimations({ subtree: true }).every((a) => a.playState === "finished" || a.effect?.getTiming?.().iterations === Infinity), null, { timeout: 3000 }).catch(() => {});
      const geo = await page.evaluate(() => {
        const img = document.querySelector(".cap-perch .cap-rest").getBoundingClientRect();
        const card = document.querySelector(".v9-hero").getBoundingClientRect();
        return { overlap: img.bottom - card.top, above: card.top - img.top };
      });
      assert.ok(geo.overlap > 20 && geo.above > 40, `Captain looks over the card's edge ${JSON.stringify(geo)}`);
      await page.locator('.keeper-perch [data-action="keeper-tap"]').tap();
      await page.waitForFunction(() => getComputedStyle(document.querySelector(".cap-perch .cap-squint")).opacity === "1", null, { timeout: 500 });
      assert.deepEqual(await visible(), ["expr-happy"], "a tap: eyes closed for a moment");
      await page.waitForSelector(".kp");
      await page.waitForTimeout(800);
      passed.push("Home: expr-calm over the card's edge, no eye-follow; tap → expr-happy for a moment → the panel");

      assert.equal(await threeD(page), 0, "no 3D in the panel");
      // V10.99: the small panel's Captain (.kp-keeper); no Looks tab — the wardrobe is in the Captain settings sheet.
      assert.equal(await page.locator('.kp-keeper img.bot-captain[data-asset="captain-face"]').count(), 1);
      await page.locator('.kp [data-action="settings-sheet"][data-sheet="keeper"]').first().tap();
      await page.waitForSelector('#choose-dialog[open] .s2-sheet[data-sheet="keeper"] .look-chip');
      const chips = await page.locator(".look-chip").evaluateAll((els) => els.map((b) => [b.dataset.look, b.getAttribute("aria-pressed"), b.querySelector("img")?.dataset.asset]));
      assert.deepEqual(chips, [["none", "true", "captain-face"], ["lemon", "false", "acc-lemon-hat"], ["yarn", "false", "acc-yarn"]]);
      passed.push("panel + Looks: illustrated; no hat (default) · lemon hat · yarn ball (V10.99: in Captain settings)");

      // V10.99: the Playroom has no entry any more (play redirects to the small
      // panel), so its frames / timings are not reached here; the looks still
      // store what they did.
      await page.locator('.look-chip[data-look="lemon"]').tap();
      await page.waitForSelector('.look-chip[data-look="lemon"][aria-pressed="true"]');
      const after = await keeper(page);
      assert.equal(after.outfit, "lemon");
      await page.locator('.look-chip[data-look="yarn"]').tap();
      await page.waitForSelector('.look-chip[data-look="yarn"][aria-pressed="true"]');
      const yarn = await keeper(page);
      assert.equal(yarn.outfit, "yarn");
      assert.deepEqual({ ...yarn, outfit: "" }, { ...after, outfit: "" }, "changing the look changes nothing else in keeper");
      await page.locator('.look-chip[data-look="none"]').tap();
      await page.waitForSelector('.look-chip[data-look="none"][aria-pressed="true"]');
      assert.equal((await keeper(page)).outfit, "");
      passed.push("Looks: lemon hat → yarn ball → no hat stored as \"\"; nothing else in keeper changes (Playroom not reachable since V10.99)");
      assert.deepEqual(errors, []);
      await context.close();
    }
    // ---------------------------------------------- reduced motion; shelf, Settings, weekly recap, guide replay
    {
      const { context, page, errors } = await open({ reducedMotion: "reduce", outfit: "lemon" });
      // V10.99: the Playroom (and its reduced-motion last frame) is not reachable any more.

      await page.locator('#navigation [data-page="books"]').tap();
      await page.waitForSelector(".keeper-shelf img.bot");
      assert.equal(await threeD(page), 0, "no 3D on the shelf");
      assert.equal(await page.locator('.keeper-shelf img[data-asset="captain-sit-up"], .keeper-shelf img[data-asset="captain-sleep"]').count(), 1);
      await page.locator('#navigation [data-page="home"]').tap();
      await page.waitForSelector(".hero");
      await page.locator(".settings-gear").tap();
      await page.waitForSelector(".s2-keeper img.bot-captain");
      assert.equal(await threeD(page), 0, "no 3D in Settings");
      passed.push("shelf (sitting up by day) and Settings: illustrated only");

      await page.locator('#navigation [data-page="home"]').tap();
      await page.waitForSelector(".week-card");
      assert.equal(await page.locator('.week-card .wk-captain img[data-asset="captain-reading"]').count(), 1, "the week card: Captain reading the journal");
      const wk = await page.evaluate(() => {
        const cap = document.querySelector(".week-card .wk-captain").getBoundingClientRect();
        const line = document.querySelector(".week-card .wk-line").getBoundingClientRect();
        return cap.left >= line.right - 1 || cap.top >= line.bottom || cap.bottom <= line.top;
      });
      assert.ok(wk, "Captain stays clear of the week's line");
      await page.locator(".week-card").tap();
      await page.waitForSelector(".week-page .wp-captain img");
      assert.equal(await page.locator('.week-page .wp-captain img[data-asset="captain-recap"]').count(), 1);
      await page.waitForFunction(() => document.querySelector(".wp-captain img").naturalWidth > 0);
      passed.push("weekly recap: captain-reading on the week card (clear of the words), captain-recap on the week page");

      await page.locator('#navigation [data-page="home"]').tap();
      await page.locator(".settings-gear").tap();
      await page.locator('[data-action="tour-replay"]').tap();
      await page.waitForSelector('#home-guide[data-step="welcome"]');
      assert.equal(await page.locator('.keeper-perch img[data-asset="expr-calm"]').count(), 1, "behind the shade: the illustrated Captain");
      assert.equal(await threeD(page), 0);
      passed.push("guide replayed with Captain on: the Captain behind the shade is illustrated, no 3D anywhere");
      assert.deepEqual(errors, []);
      await context.close();
    }
  } finally {
    await browser.close();
  }
  for (const line of passed) console.log("✓", line);
  console.log(`\nv195: ${passed.length} passed`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
