// V4.5: a photo-led home (magazine-like, line icons instead of emoji) that
// opens onto the photo library.
const { chromium, devices } = require("playwright");
require("./signed-in.cjs")(chromium);
const { studioTool, studioDetails, studioMode, studioPreview, studioEdit, studioClose, studioMore, studioMoreAction, momentField } = require("./signed-in.cjs");
const assert = require("node:assert/strict");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const shots = process.env.SHOTS_DIR || "";

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  const passed = [];
  try {
    const context = await browser.newContext({ ...devices["iPhone 13"] });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base);
    await page.waitForSelector(".home-mag .hero");
    await require("./signed-in.cjs").ownSamples(page); // V10.41: the sample days as the person's own (see signed-in.cjs)
    const today = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; });

    // 1. Today's page as a large story card (V10.2: photos arranged on paper, the words under them); no emoji on Home.
    const hero = page.locator(".home-mag .ts-card .today-preview");
    await page.waitForFunction(() => { const img = document.querySelector(".ts-card .ts-img.main img"); return img && img.complete && img.naturalWidth > 0; });
    const box = await hero.boundingBox();
    assert.ok(box.width > 330 && box.height > 330, `large story ${box.width}×${box.height}`);
    assert.match(await hero.innerText(), /把日子过成喜欢的样子/);
    // (V10.41: an unsaved sample day is no longer on Home; here it is the person's own — tests/v141 covers samples.)
    assert.doesNotMatch(await hero.innerText(), /示例/, "the person's own day is not marked as a sample");
    const homeText = await page.locator(".home-mag").innerText();
    assert.doesNotMatch(homeText, /[✿📖🌿☁️🎨🌱✎🖼]/u, "no emoji in Home's text");
    assert.equal(await page.locator(".home-mag .habit-symbol svg").count(), await page.locator(".home-mag .habit-row").count(), "habits use line icons");
    assert.equal(await page.locator(".home-mag .note-button svg").count(), await page.locator(".home-mag .habit-row").count());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector(".app-scroll").scrollWidth <= document.querySelector(".app-scroll").clientWidth), true, "no sideways scroll");
    if (shots) await page.screenshot({ path: `${shots}/v45-home.png` });
    passed.push("Home: today's page as a large photo; line icons, no emoji; nothing wider than the screen");

    // 2. Below writing: the journals (the photo row is gone).
    assert.equal(await page.locator(".home-mag .inspire-card, .home-mag .home-inspire").count(), 0);
    assert.ok((await page.locator(".home-mag .home-book .home-book-cover").count()) >= 3);
    passed.push("journals row replaces the photo row");

    // 4. A fresh day: the photo of the day fills the hero and invites writing.
    // (Storage is written on the first change: tick and untick a habit.)
    await require("./signed-in.cjs").touchStore(page);
    await page.waitForFunction(() => localStorage.getItem("little-days.v1"));
    await page.evaluate((d) => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      s.entries = s.entries.filter((e) => e.date !== d);
      delete s.drafts[d];
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    }, today);
    await page.reload();
    // V10.84: one main way to start (the photo card); no second invitation and
    // no sample photo posing as a memory.
    await page.waitForSelector(".home-review .stamp-strip");
    assert.equal(await page.locator(".home-mag .ts-empty").count(), 0);
    assert.equal(await page.locator('.hero [data-action="today-photos"]').count(), 1);
    assert.equal(await page.locator(".hero .ts-card").count(), 0, "no sample day shown as today");
    passed.push("fresh day: one main way to start, nothing posing as a memory (V10.84)");

    assert.deepEqual(errors, []);
    console.log(`V4.5 E2E passed (${passed.length} groups):\n - ${passed.join("\n - ")}\nNo page errors.`);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
