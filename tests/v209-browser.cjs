// V10.103 · The official Capiday logo in the app (Chromium, zh and en). Not an iPhone.
//  B1. Home masthead: the 日 mark + "capiday" wordmark (en) / 开铺手帐 (zh);
//      the pictures load; no old sprout.
//  B2. Shelf spines: the small 日 mark, no "LD" left on any spine.
//  B3. Settings › About: the full logo and one line about Capiday.
//  B4. Welcome (signed out): the full logo, not the old Captain app icon.
//  B5. Lock screen: the mark and the wordmark.
//  B6. Exports: the book cover picture carries the wordmark (green ink where
//      "C A P I D A Y" used to be grey), the film's closing card the mark (red).
//  B7. Web icons: favicon / touch icon / 192 icon are the new artwork and load.
//  B8. Journals are untouched: the same books, pages and titles before and after.
//  B9. Dark theme (cool): the English masthead logo sits on its own paper label
//      (colours unchanged, the dark green wordmark stays readable).
//  E.  No page errors, no system dialogs.
// Screenshots (SHOTS_DIR) at 3x for the brand review; not committed.
const { chromium } = require("playwright");
require("./signed-in.cjs")(chromium);
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const SHOTS = process.env.SHOTS_DIR || "";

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
const loaded = (page, selector) =>
  page.evaluate((sel) => {
    const imgs = [...document.querySelectorAll(sel)];
    return imgs.length > 0 && imgs.every((i) => i.complete && i.naturalWidth > 0);
  }, selector);
const journal = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1") || "{}");
    return JSON.stringify({ books: (s.books || []).map((b) => [b.id, b.title, b.coverImage || "", b.color || ""]), entries: (s.entries || []).map((e) => [e.date, (e.moments || []).map((m) => [m.id, m.title || "", (m.layers || []).length])]) });
  });

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [];
  for (const lang of ["zh", "en"]) {
    const zh = lang === "zh";
    const L = lang;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: zh ? "zh-CN" : "en" });
    await context.addInitScript((l) => {
      if (localStorage.getItem("v209.boot") === null) {
        localStorage.setItem("v209.boot", "1");
        localStorage.setItem("little-days.language", l);
      }
    }, zh ? "zh-CN" : "en");
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`${L}: ${e.message}`));
    page.on("dialog", (d) => {
      errors.push(`${L}: system dialog ${d.type()}`);
      d.dismiss();
    });
    const shot = async (name) => SHOTS && page.screenshot({ path: `${SHOTS}/v209-${name}-${L}.png` });
    await page.goto(base);
    await page.waitForSelector(".home-mag .brand-lockup");
    await page.waitForTimeout(500);
    const before = await journal(page);

    // B1 · Home masthead
    const head = await page.evaluate(() => {
      const box = document.querySelector(".home-mag .brand-lockup");
      return { mark: box.querySelectorAll(".brand-mark").length, word: box.querySelector(".brand-wordmark")?.alt || "", name: box.querySelector(".brand-name")?.textContent || "", sprout: box.querySelectorAll(".brand-sprout").length, h: box.getBoundingClientRect().height };
    });
    check(`B1 ${L}: Home masthead = 日 mark + ${zh ? "开铺手帐" : "capiday wordmark"}, no old sprout`, head.mark === 1 && head.sprout === 0 && (zh ? head.name === "开铺手帐" && !head.word : head.word === "Capiday" && !head.name), JSON.stringify(head));
    check(`B1 ${L}: the logo pictures load`, await loaded(page, ".home-mag .brand-lockup img"));
    await shot("home");

    // B2 · Shelf
    await page.locator('#navigation [data-page="books"]').click();
    await page.waitForSelector(".spine.mag-spine");
    await page.waitForTimeout(400);
    const spines = await page.evaluate(() => [...document.querySelectorAll(".spine.mag-spine")].map((s) => ({ brand: s.querySelector(".spine-brand")?.textContent.trim() ?? null, mark: s.querySelectorAll(".spine-brand .spine-mark").length })));
    check(`B2 ${L}: every spine has the small 日 mark, no "LD"`, spines.length > 0 && spines.every((s) => s.mark === 1 && s.brand === ""), JSON.stringify(spines));
    check(`B2 ${L}: spine marks load`, await loaded(page, ".spine-mark"));
    await shot("shelf");

    // B3 · Settings › About
    await page.locator('#navigation [data-page="home"]').click();
    await page.locator('.home-top [data-page="settings"]').tap();
    await page.waitForSelector(".s2-brand .brand-logo");
    await page.locator(".s2-brand").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const about = await page.locator(".s2-brand p").innerText();
    check(`B3 ${L}: About shows the full logo and one line`, (await loaded(page, ".s2-brand .brand-logo")) && (zh ? about.includes("先好好生活") : about.includes("Live first")), about);
    await shot("about");

    // B6 · Exports (cover picture and the film's closing card)
    const art = await page.evaluate(async () => {
      const ex = await import("./js/export.mjs");
      const cover = await ex.renderBookTitleCanvas({ title: "Winter Days", description: "Nov 23 — Nov 25", line: "3 pages", height: 1920 });
      const end = await ex.renderFilmEndCanvas({ title: "Winter Days", line: "3 pages", motto: "Live first.", height: 1920 });
      const at = (c, x0, y0, x1, y1, test) => {
        const d = c.getContext("2d").getImageData(x0, y0, x1 - x0, y1 - y0).data;
        let n = 0;
        for (let i = 0; i < d.length; i += 4) if (test(d[i], d[i + 1], d[i + 2])) n++;
        return n;
      };
      return {
        green: at(cover, 400, 80, 680, 128, (r, g, b) => g > r && g > b && r < 120),
        grey: at(cover, 400, 80, 680, 128, (r, g, b) => Math.abs(r - 154) < 12 && Math.abs(g - 143) < 12 && Math.abs(b - 128) < 12),
        red: at(end, 460, 560, 620, 760, (r, g, b) => r > 150 && g < 100 && b < 80),
        coverURL: cover.toDataURL("image/jpeg", 0.85),
        endURL: end.toDataURL("image/jpeg", 0.85),
      };
    });
    check(`B6 ${L}: the cover picture carries the capiday wordmark (not the old grey letters)`, art.green > 300 && art.grey < 50, `green ${art.green}, grey ${art.grey}`);
    check(`B6 ${L}: the film's closing card carries the 日 mark`, art.red > 1000, `red ${art.red}`);
    if (SHOTS && zh) {
      const fs = require("fs");
      fs.writeFileSync(`${SHOTS}/v209-export-cover.jpg`, Buffer.from(art.coverURL.split(",")[1], "base64"));
      fs.writeFileSync(`${SHOTS}/v209-export-end.jpg`, Buffer.from(art.endURL.split(",")[1], "base64"));
    }

    // B7 · Web icons
    const icons = await page.evaluate(async () => {
      const out = {};
      for (const name of ["favicon-32.png", "icon-192.png", "apple-touch-icon.png"]) {
        const img = new Image();
        img.src = `icons/${name}`;
        await img.decode().catch(() => {});
        out[name] = [img.naturalWidth, img.naturalHeight];
      }
      return out;
    });
    check(`B7 ${L}: web icons load at 32 / 192 / 180`, icons["favicon-32.png"][0] === 32 && icons["icon-192.png"][0] === 192 && icons["apple-touch-icon.png"][0] === 180, JSON.stringify(icons));

    // B5 · Lock screen (a synthetic passcode, removed again)
    await page.evaluate(async () => {
      const lock = await import("./js/app-lock.mjs");
      lock.saveLock(lock.makeLock("1357"));
    });
    await page.reload();
    await page.waitForSelector(".lock-inner .lock-brand", { timeout: 8000 });
    await page.waitForTimeout(300);
    const lockOk = (await page.locator(".lock-brand .brand-mark").count()) === 1 && (await page.locator(".lock-brand .brand-wordmark").count()) === 1 && (await loaded(page, ".lock-brand img"));
    check(`B5 ${L}: the lock screen shows the 日 mark and the wordmark`, lockOk);
    await shot("lock");
    await page.evaluate(() => localStorage.removeItem("little-days.lock"));

    // B4 · Welcome (signed out)
    await page.evaluate(() => {
      const a = JSON.parse(localStorage.getItem("little-days.account"));
      localStorage.setItem("little-days.account", JSON.stringify({ ...a, signedIn: false }));
    });
    await page.reload();
    await page.waitForSelector(".login .login-logo");
    await page.waitForTimeout(300);
    const welcome = await page.evaluate(() => ({ logo: document.querySelectorAll(".login-brand .brand-logo").length, oldIcon: document.querySelectorAll(".login-icon").length, zhName: document.querySelector(".login-zh-name")?.textContent || "" }));
    check(`B4 ${L}: welcome shows the full logo, not the old icon`, welcome.logo === 1 && welcome.oldIcon === 0 && (await loaded(page, ".login-logo")) && (zh ? welcome.zhName === "开铺手帐" : welcome.zhName === ""), JSON.stringify(welcome));
    await shot("welcome");
    await page.evaluate(() => {
      const a = JSON.parse(localStorage.getItem("little-days.account"));
      localStorage.setItem("little-days.account", JSON.stringify({ ...a, signedIn: true }));
    });
    await page.reload();
    await page.waitForSelector(".home-mag");

    // B9 · dark theme
    if (!zh) {
      const bg = await page.evaluate(() => {
        document.documentElement.dataset.theme = "cool";
        const c = getComputedStyle(document.querySelector(".home-mag .brand-lockup")).backgroundColor;
        delete document.documentElement.dataset.theme;
        return c;
      });
      check("B9 en: dark theme puts the masthead logo on its paper label", bg === "rgb(252, 246, 239)", bg);
    }
    // B8 · nothing in the journal changed
    check(`B8 ${L}: books, pages and titles are exactly as before`, (await journal(page)) === before);
    await context.close();
  }
  check("E: no page errors and no system dialogs", errors.length === 0, errors.join(" | "));
  await browser.close();
  console.log(`\nv209: ${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
