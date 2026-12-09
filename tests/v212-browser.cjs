// V10.106 / V10.107 · picking photos: a Live Photo comes in as Live or as a still photo,
// watched first if wanted, chosen one by one.
// Chromium with synthetic Live Photos (tests/make-live-photo.swift) — not an
// iPhone. The iPhone app's photo picker (LittleDaysPhotoPicker.swift) is
// stood in for by a fake bridge that answers as the Swift code does
// ({id, ok, files: [{url, name, type, index, live?: {url, name, type, captured}}]}).
// zh and en.
//  A. Ask (the default): 3 picked (2 Live, 1 photo) → the sheet says 2, shows
//     the first one large and moving (V10.107 preview), both in the strip;
//     tapping the second previews it; 静态 for it only → that one has no
//     motion, the other keeps it; only one motion stored; the pick asked for motion.
//  B. One Live Photo: large with ▶, no strip; a motion that can't be read
//     says so. 取消 (×): nothing is added, back to 今天怎么记？; the app is told it's done.
//  C. 静态 + 以后都这样: no motion on any; remembered; the next pick asks the app
//     for still photos only (live: "still") and no sheet; a mixed choice
//     cannot be remembered.
//  D. Settings → 导入 Live Photo: shows the remembered choice; 每次询问 / Live /
//     静态 change it; Live → no sheet and the motion is kept.
//  M. Memory Studio: the same sheet, one by one (V10.107); the second set to
//     静态 → only the first keeps its motion, one motion file stored.
//  E. No page errors, no system dialogs.
const { chromium } = require("playwright");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
require("./signed-in.cjs")(chromium);
const H = require("./memory-helpers.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const SHOTS = process.env.SHOTS_DIR || "";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const plainPhoto = path.join(__dirname, "../Packages/LittleDaysCore/Sources/LittleDaysCore/Resources/Photos/LD-photo-brunch.jpg");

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

function makeLives(dir) {
  if (process.platform !== "darwin" || !spawnSync("which", ["swiftc"]).stdout.toString().trim()) return null;
  const tool = path.join(os.tmpdir(), "capiday-make-live");
  const src = path.join(__dirname, "make-live-photo.swift");
  if (!fs.existsSync(tool) || fs.statSync(tool).mtimeMs < fs.statSync(src).mtimeMs) {
    const built = spawnSync("swiftc", ["-O", src, "-o", tool], { encoding: "utf8" });
    if (built.status !== 0) throw new Error(built.stderr);
  }
  const make = (name, w, h, when, hue) => {
    // Round 7: never wait for ever on the helper (it used to hang about 1 run
    // in 12); a stuck helper is a test-infrastructure failure, said as such.
    const r = spawnSync(tool, [path.join(dir, name), String(w), String(h), "2.4", when, "+08:00", String(hue)], { encoding: "utf8", timeout: 60000, killSignal: "SIGKILL" });
    if (r.error?.code === "ETIMEDOUT" || r.signal) throw new Error(`TEST INFRASTRUCTURE: capiday-make-live did not finish in 60 s (${r.signal || r.error?.code})`);
    if (r.status !== 0) throw new Error(r.stderr);
    return { still: path.join(dir, `${name}.jpg`), motion: path.join(dir, `${name}.mov`), captured: when + "+0800" };
  };
  return [make("IMG_0201", 600, 800, "2026-11-28T09:15:00", 0.1), make("IMG_0202", 800, 600, "2026-11-28T10:40:00", 0.55)];
}

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "capiday-v212-"));
  const lives = makeLives(dir);
  if (!lives) {
    console.log("SKIP: needs macOS swiftc to make Live Photos");
    process.exit(0);
  }
  const b64 = (f) => fs.readFileSync(f).toString("base64");
  const items = {
    live1: { still: b64(lives[0].still), motion: b64(lives[0].motion), name: "IMG_0201.jpg", captured: lives[0].captured },
    live2: { still: b64(lives[1].still), motion: b64(lives[1].motion), name: "IMG_0202.jpg", captured: lives[1].captured },
    plain: { still: b64(plainPhoto), name: "IMG_0300.jpg" },
  };
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [];

  for (const lang of ["zh", "en"]) {
    const zh = lang === "zh";
    const L = lang;
    const open = async () => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: zh ? "zh-CN" : "en", userAgent: IPHONE });
      await context.addInitScript((l) => {
        if (localStorage.getItem("v212.boot") === null) {
          localStorage.setItem("v212.boot", "1");
          localStorage.setItem("little-days.with-samples", "0");
          localStorage.setItem("little-days.language", l);
        }
        window.capidayFiles = { photos: 1, livePhotos: 1, pickCancel: 1 };
        window.__native = [];
        window.webkit = { messageHandlers: { littleDaysPhotos: { postMessage: (m) => window.__native.push(JSON.parse(JSON.stringify(m))) }, littleDaysHaptics: { postMessage() {} } } };
      }, zh ? "zh-CN" : "en");
      const page = await context.newPage();
      page.on("pageerror", (e) => errors.push(`${L}: ${e.message}`));
      page.on("dialog", (d) => {
        errors.push(`${L}: system dialog ${d.type()}`);
        d.dismiss();
      });
      await page.goto(base);
      await page.waitForSelector("#navigation");
      return { context, page };
    };
    const shot = (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/v212-${name}-${L}.png` });
    const lastPick = (page) => page.evaluate(() => window.__native.filter((m) => m.type === "pick").at(-1));
    const picks = (page) => page.evaluate(() => window.__native.filter((m) => m.type === "pick").length);
    const dones = (page) => page.evaluate(() => window.__native.filter((m) => m.type === "done").length);
    // Answers the latest pick as the iPhone app would.
    const answer = (page, list) =>
      page.evaluate(
        ({ list }) => {
          const req = window.__native.filter((m) => m.type === "pick").at(-1);
          const url = (b, type) => URL.createObjectURL(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type }));
          const files = list.map((one, index) => {
            const f = { url: url(one.still, "image/jpeg"), name: one.name, type: "image/jpeg", index, kind: one.motion ? "live" : "photo" };
            if (one.motion) f.live = { url: one.broken ? "blob:null/gone" : url(one.motion, "video/quicktime"), name: one.name.replace(/\.jpg$/, ".mov"), type: "video/quicktime", captured: one.captured };
            return f;
          });
          window.capidayPhotosPicked({ id: req.id, ok: true, error: "", files, missing: 0 });
        },
        { list },
      );
    const quickPick = async (page) => {
      const before = await picks(page);
      await page.locator('.home-small [data-action="quick-open"]').first().tap();
      await page.waitForSelector("#choose-dialog[open] .quick-sheet");
      await page.locator('#choose-dialog [data-action="quick-way"][data-way="photo"]').tap();
      await page.waitForSelector("#choose-dialog .quick-start");
      await page.locator("#choose-dialog .quick-start").tap();
      await page.waitForFunction((n) => window.__native.filter((m) => m.type === "pick").length > n, before);
      return lastPick(page);
    };
    const journal = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1") || "{}"));
    const photoLayers = (s) => (s.entries || []).flatMap((e) => (e.moments || []).flatMap((m) => (m.layers || []).filter((l) => l.kind === "photo" && !l.gen && l.mediaRef)));
    const videoCount = (page) =>
      page.evaluate(async () => {
        const db = await new Promise((r) => {
          const q = indexedDB.open("little-days-media", 1);
          q.onsuccess = () => r(q.result);
          q.onerror = () => r(null);
        });
        if (!db || !db.objectStoreNames.contains("media")) return 0;
        const all = await new Promise((r) => {
          const g = db.transaction("media").objectStore("media").getAll();
          g.onsuccess = () => r(g.result || []);
          g.onerror = () => r([]);
        });
        return all.filter((x) => x.kind === "video").length;
      });
    const save = async (page) => {
      await page.waitForSelector('[data-action="story-save"]', { timeout: 20000 });
      await page.locator('[data-action="story-save"]').tap();
      await page.waitForSelector("#phone.in-reader", { timeout: 20000 });
      await page.waitForTimeout(400);
    };
    const pref = (page) => page.evaluate(() => localStorage.getItem("little-days.live-import"));

    // ---------- A · ask, switch one to still ----------
    {
      const { context, page } = await open();
      const req = await quickPick(page);
      check(`A ${L}: by default the app is asked for Live Photos with their motion`, req.live === "live", JSON.stringify(req));
      await answer(page, [items.live1, items.plain, items.live2]);
      await page.waitForSelector("#choose-dialog[open] .live-ask", { timeout: 15000 });
      const sheet = await page.evaluate(() => ({
        body: document.querySelector(".live-ask .la-body")?.innerText || "",
        thumbs: document.querySelectorAll(".live-ask .la-thumb").length,
        on: document.querySelectorAll(".live-ask .la-thumb.on").length,
        stage: Boolean(document.querySelector(".live-ask .la-stage .la-still")?.getAttribute("src")),
        count: document.querySelector(".live-ask .la-count")?.innerText || "",
        badge: document.querySelector(".live-ask .la-badge-big")?.innerText || "",
        play: document.querySelector(".live-ask .la-play")?.innerText || "",
        live: document.querySelector('.live-ask .la-seg-b[data-v="live"]')?.getAttribute("aria-pressed"),
        go: document.querySelector(".live-ask .la-go")?.innerText || "",
      }));
      check(`A ${L}: the sheet says 2 of them are Live Photos and how to preview; Live is chosen`, (zh ? /2 张是 Live Photo.*▶/ : /2 of these are Live Photos.*▶/).test(sheet.body) && sheet.live === "true" && sheet.badge === "LIVE", JSON.stringify(sheet));
      check(`A ${L}: the first one is shown large (1 / 2) with ${zh ? "▶ 预览动态" : "▶ Preview motion"}`, sheet.stage && sheet.count === (zh ? "第 1 / 2 张" : "1 of 2") && sheet.play === (zh ? "▶ 预览动态" : "▶ Preview motion"), JSON.stringify(sheet));
      check(`A ${L}: both Live Photos are in the strip (the plain photo is not)`, sheet.thumbs === 2 && sheet.on === 2, JSON.stringify(sheet));
      // It moves by itself once (no sound): its motion is read and played.
      await page.waitForFunction(() => /^blob:/.test(document.querySelector(".live-ask .la-motion")?.getAttribute("src") || ""), null, { timeout: 8000 });
      const first = await page.evaluate(() => ({ src: document.querySelector(".live-ask .la-motion").getAttribute("src"), muted: document.querySelector(".live-ask .la-motion").muted }));
      check(`A ${L}: the first one's motion plays by itself, without sound`, first.muted === true, JSON.stringify(first));
      await page.waitForFunction(() => document.querySelector(".live-ask .la-stage")?.classList.contains("moving") || document.querySelector(".live-ask .la-motion")?.readyState >= 2, null, { timeout: 8000 }).then(
        () => check(`A ${L}: the motion really plays in the preview`, true),
        () => check(`A ${L}: the motion really plays in the preview`, false),
      );
      await shot(page, "ask");
      // Preview the second one.
      await page.locator('.live-ask .la-pick[data-i="1"]').tap();
      await page.waitForFunction((src) => (document.querySelector(".live-ask .la-motion")?.getAttribute("src") || src) !== src, first.src, { timeout: 8000 });
      const second = await page.evaluate(() => ({ count: document.querySelector(".live-ask .la-count")?.innerText, current: document.querySelector(".live-ask .la-thumb.current .la-pick")?.dataset.i, muted: document.querySelector(".live-ask .la-motion").muted }));
      check(`A ${L}: tapping the second thumbnail previews it (2 / 2), with sound`, second.count === (zh ? "第 2 / 2 张" : "2 of 2") && second.current === "1" && second.muted === false, JSON.stringify(second));
      await page.locator('.live-ask .la-seg-b[data-v="still"]').tap();
      const mixed = await page.evaluate(() => ({
        on: [...document.querySelectorAll(".live-ask .la-thumb")].map((b) => b.classList.contains("on")),
        label: document.querySelector('.live-ask .la-tag[data-i="1"]')?.innerText,
        badge: document.querySelector(".live-ask .la-badge-big")?.innerText,
        sum: document.querySelector(".live-ask .la-sum")?.innerText,
        allLive: document.querySelector('.live-ask .la-all-b[data-v="live"]')?.getAttribute("aria-pressed"),
        allStill: document.querySelector('.live-ask .la-all-b[data-v="still"]')?.getAttribute("aria-pressed"),
        remember: document.querySelector(".live-ask .la-remember")?.disabled,
      }));
      check(`A ${L}: ${zh ? "静态照片" : "Still photo"} switches only this one to still`, JSON.stringify(mixed.on) === "[true,false]" && mixed.label === (zh ? "静态" : "Still") && mixed.badge === mixed.label && mixed.allLive === "false" && mixed.allStill === "false", JSON.stringify(mixed));
      check(`A ${L}: says how many stay Live (1 of 2)`, mixed.sum === (zh ? "2 张里 1 张保留 Live" : "1 of 2 kept as Live"), JSON.stringify(mixed));
      check(`A ${L}: a mixed choice cannot be remembered`, mixed.remember === true, JSON.stringify(mixed));
      // The tag under a thumbnail switches that one directly (and back).
      await page.locator('.live-ask .la-tag[data-i="0"]').tap();
      const both = await page.evaluate(() => [...document.querySelectorAll(".live-ask .la-thumb")].map((b) => b.classList.contains("on")));
      await page.locator('.live-ask .la-tag[data-i="0"]').tap();
      const back = await page.evaluate(() => [...document.querySelectorAll(".live-ask .la-thumb")].map((b) => b.classList.contains("on")));
      check(`A ${L}: the LIVE / ${zh ? "静态" : "Still"} tag under a thumbnail switches that one`, JSON.stringify(both) === "[false,false]" && JSON.stringify(back) === "[true,false]", JSON.stringify([both, back]));
      await shot(page, "mixed");
      const videosBefore = await videoCount(page);
      await page.locator(".live-ask .la-go").tap();
      await save(page);
      const layers = photoLayers(await journal(page));
      const byName = (n) => layers.find((l) => l.text === n);
      check(`A ${L}: all 3 photos are on the page`, layers.length === 3, JSON.stringify(layers.map((l) => l.text)));
      check(`A ${L}: the Live one keeps its motion; the one switched to still has none`, /^media:/.test(byName("IMG_0201.jpg")?.live?.video || "") && !byName("IMG_0202.jpg")?.live && !byName("IMG_0300.jpg")?.live, JSON.stringify(layers.map((l) => [l.text, Boolean(l.live)])));
      check(`A ${L}: only the kept motion is stored (1 clip)`, (await videoCount(page)) - videosBefore === 1);
      check(`A ${L}: nothing is remembered (asked again next time)`, (await pref(page)) === null);
      check(`A ${L}: the app is told the pick is done`, (await dones(page)) >= 1);
      await context.close();
    }

    // ---------- B · cancel ----------
    {
      const { context, page } = await open();
      const before = JSON.stringify((await journal(page)).entries || []);
      await quickPick(page);
      await answer(page, [{ ...items.live1, broken: true }]);
      await page.waitForSelector("#choose-dialog[open] .live-ask", { timeout: 15000 });
      check(`B ${L}: one Live Photo → shown large with ▶, no strip`, (await page.locator(".live-ask .la-thumb").count()) === 0 && (await page.locator(".live-ask .la-play").count()) === 1 && (await page.locator(".live-ask .la-count").innerText()) === "" && (zh ? /这张是 Live Photo/ : /This one is a Live Photo/).test(await page.locator(".live-ask .la-body").innerText()));
      await page.waitForSelector(".live-ask .la-stage.no-motion", { timeout: 8000 }).catch(() => {});
      check(`B ${L}: a motion that can't be read says so (no error)`, (await page.locator(".live-ask .la-note").innerText()) === (zh ? "这张的动态暂时读不出来" : "Couldn’t load this one’s motion"));
      await page.locator('.live-ask [data-lc="cancel"]').tap();
      await page.waitForSelector("#choose-dialog[open] .quick-sheet", { timeout: 8000 });
      const after = JSON.stringify((await journal(page)).entries || []);
      check(`B ${L}: × adds nothing and goes back to the quick record`, after === before && (await page.locator(".live-ask").count()) === 0);
      check(`B ${L}: the app is told the pick is done`, (await dones(page)) >= 1);
      await context.close();
    }

    // ---------- C · still, remembered; D · Settings ----------
    {
      const { context, page } = await open();
      await quickPick(page);
      await answer(page, [items.live1, items.live2]);
      await page.waitForSelector("#choose-dialog[open] .live-ask", { timeout: 15000 });
      await page.locator('.live-ask .la-all-b[data-v="still"]').tap();
      const allStill = await page.evaluate(() => [...document.querySelectorAll(".live-ask .la-thumb")].every((b) => !b.classList.contains("on")));
      await page.locator(".live-ask .la-remember").tap();
      const checked = await page.locator(".live-ask .la-remember").getAttribute("aria-checked");
      check(`C ${L}: ${zh ? "全部静态" : "All still"} switches every Live Photo to still; 以后都这样 can be ticked`, allStill && checked === "true");
      await shot(page, "still");
      const videosBefore = await videoCount(page);
      await page.locator(".live-ask .la-go").tap();
      await save(page);
      const layers = photoLayers(await journal(page));
      check(`C ${L}: both come in as still photos (no motion, none stored)`, layers.length === 2 && layers.every((l) => !l.live) && (await videoCount(page)) === videosBefore, JSON.stringify(layers.map((l) => [l.text, Boolean(l.live)])));
      check(`C ${L}: the choice is remembered (still)`, (await pref(page)) === "still");
      // Next pick: the app is asked for still photos only; no sheet.
      await page.goto(base);
      await page.waitForSelector("#navigation");
      const req = await quickPick(page);
      check(`C ${L}: the next pick asks the app for still photos only (no motion copied)`, req.live === "still", JSON.stringify(req));
      // (An older app still sends the motion: it is left out all the same.)
      await answer(page, [items.live2]);
      await page.waitForSelector('[data-action="story-save"]', { timeout: 20000 });
      check(`C ${L}: no question asked`, (await page.locator("#choose-dialog[open] .live-ask").count()) === 0);
      await save(page);
      check(`C ${L}: still photo only`, photoLayers(await journal(page)).every((l) => !l.live));

      // D · Settings
      await page.goto(base);
      await page.waitForSelector("#navigation");
      await page.locator('.settings-gear[data-action="nav"]').first().click();
      await page.waitForSelector(".s2-live-import");
      await page.locator(".s2-live-import").scrollIntoViewIfNeeded();
      const row = await page.evaluate(() => ({
        title: document.querySelector(".s2-live-import b")?.innerText,
        on: document.querySelector('.s2-live-import [aria-pressed="true"]')?.dataset.v,
        n: document.querySelectorAll(".s2-live-import button").length,
      }));
      check(`D ${L}: Settings shows ${zh ? "导入 Live Photo" : "Live Photos"} with the remembered choice (still)`, row.title === (zh ? "导入 Live Photo" : "Live Photos") && row.on === "still" && row.n === 3, JSON.stringify(row));
      await shot(page, "settings");
      await page.locator('.s2-live-import [data-v="ask"]').tap();
      await page.waitForTimeout(200);
      check(`D ${L}: ${zh ? "每次询问" : "Ask each time"} forgets the choice`, (await pref(page)) === null && (await page.locator('.s2-live-import [data-v="ask"]').getAttribute("aria-pressed")) === "true");
      await page.locator('.s2-live-import [data-v="live"]').tap();
      await page.waitForTimeout(200);
      check(`D ${L}: Live is remembered`, (await pref(page)) === "live");
      await page.goto(base);
      await page.waitForSelector("#navigation");
      const req2 = await quickPick(page);
      await answer(page, [items.live1]);
      await page.waitForSelector('[data-action="story-save"]', { timeout: 20000 });
      check(`D ${L}: Live remembered → asks the app for the motion, no question`, req2.live === "live" && (await page.locator("#choose-dialog[open] .live-ask").count()) === 0);
      await save(page);
      const last = photoLayers(await journal(page)).filter((l) => l.text === "IMG_0201.jpg");
      check(`D ${L}: …and the Live Photo keeps its motion`, last.some((l) => /^media:/.test(l.live?.video || "")));
      await context.close();
    }

    // ---------- M · Memory Studio ----------
    {
      const { context, page } = await open();
      await H.openStudio(page);
      await page.locator('[data-action="memory-pick"]').tap();
      await page.waitForFunction(() => window.__native.some((m) => m.type === "pick" && m.media === "all"));
      const req = await lastPick(page);
      check(`M ${L}: Memory Studio also asks the app for the motion by default`, req.live === "live" && req.media === "all", JSON.stringify(req));
      const videosBefore = await videoCount(page);
      await answer(page, [items.live1, items.plain, items.live2]);
      await page.waitForSelector("#choose-dialog[open] .live-ask", { timeout: 15000 });
      check(`M ${L}: the same sheet, one by one (2 Live Photos in the strip, preview)`, (await page.locator(".live-ask .la-thumb").count()) === 2 && (await page.locator(".live-ask .la-play").count()) === 1 && (zh ? /2 张是 Live Photo/ : /2 of these are Live Photos/).test(await page.locator(".live-ask .la-body").innerText()));
      await shot(page, "memory");
      await page.locator('.live-ask .la-tag[data-i="1"]').tap();
      await page.locator(".live-ask .la-go").tap();
      await page.waitForSelector(".mem-review", { timeout: 60000 });
      await H.answerUndated(page); // Round 10 (QA-R10-1): undated items are asked about first
      // Round 11 (QA-R10-2): the import draft first, then 创建这本手帐.
      if (await page.locator(".mem-new").count()) await H.confirmNewBook(page, { timeout: 60000 });
      await H.dismissStoryInvite(page);
      await page.waitForTimeout(300);
      const s = await journal(page);
      const book = (s.books || []).find((b) => b.memory);
      const layers = (s.entries || []).flatMap((e) => (e.moments || []).filter((m) => m.bookId === book?.id).flatMap((m) => (m.layers || []).filter((l) => l.kind === "photo" && !l.gen)));
      check(`M ${L}: the second set to 静态 → of the book's 3 photos only the first keeps its motion`, layers.length === 3 && layers.filter((l) => l.live).length === 1, JSON.stringify(layers.map((l) => [l.text, Boolean(l.live)])));
      check(`M ${L}: one motion file is stored`, (await videoCount(page)) - videosBefore === 1);
      await context.close();
    }
  }

  check("E: no page errors, no system dialogs", errors.length === 0, errors.join(" | "));
  await browser.close();
  console.log(`\n${passed}/${passed + failures.length} passed`);
  if (failures.length) {
    console.log("Failed:\n - " + failures.join("\n - "));
    process.exit(1);
  }
  console.log("V10.106/V10.107 Live or still E2E passed. No page errors.");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
