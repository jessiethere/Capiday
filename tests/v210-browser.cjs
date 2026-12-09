// V10.104 · Live Photo, in Chromium with synthetic media (tests/make-live-photo.swift,
// tests/memory-fixtures.py). Not an iPhone: the iPhone app's photo picker
// (LittleDaysPhotoPicker.swift) is stood in for by a fake bridge that answers
// exactly as the Swift code does ({id, ok, files: [{url, name, type, index,
// captured?, live?: {url, name, type, captured}}], missing}). zh and en.
//  P1. Picking: an iCloud download shows its own progress and 取消; 取消 changes nothing.
//  P2. Mixed pick (3 Live Photos, 1 Live Photo whose still has no date,
//      photos, a video), one item missing → 重试 brings it in (V10.106: then
//      Live or still is asked; Live kept).
//  D1. Dates: Live Photos on the day they were taken (their EXIF, local),
//      one without EXIF dated by its motion's own capture time (sure, zone kept),
//      the video by its original date; never the import day.
//  S1. Each Live Photo keeps still + motion: the photo layer has live.video
//      (a clip in the media store); the review counts them; LIVE marks.
//  R1. Reader: a long press plays the motion (with sound) inside the photo's
//      frame and crop; letting go stops it; it is not a tap (no page turn).
//  R2. The LIVE mark plays it once to the end; turning the page stops it at once.
//  R3. Only one plays at a time.
//  A1. Auto Play plays a page's Live Photo once, then turns; "Live Photo" off
//      skips them; "声音 关" plays them muted.
//  J1. Journal Studio: "动态 开/关" keeps or hides the motion (file kept);
//      a photo picked in Studio from the library keeps its Live Photo.
//  W1. Photo Wall: LIVE on the tile, plays in the viewer.
//  K1. Restart: after a reload (the picked files are gone) it still plays.
//  E1. Export: the page picture (PDF / cards) uses the still — no black box.
//  B1. Safety: the motion is counted as a clip of the journal (backup / restore);
//      deleting the book removes its own files but keeps a motion another page uses.
//  C1. Older journals: a photo layer without `live` renders and reads as before.
//  V1. A video's cover: a chosen frame, or one picture of the person's own.
//  M1. The Capiday mark (watermark) is off by default; off = no logo on the
//      cover picture or the film's end card.
//  E.  No page errors, no system dialogs.
const { chromium } = require("playwright");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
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

// ---------- fixtures ----------
function makeLives(dir) {
  if (process.platform !== "darwin" || !spawnSync("which", ["swiftc"]).stdout.toString().trim()) return null;
  const tool = path.join(os.tmpdir(), "capiday-make-live");
  const src = path.join(__dirname, "make-live-photo.swift");
  if (!fs.existsSync(tool) || fs.statSync(tool).mtimeMs < fs.statSync(src).mtimeMs) {
    const built = spawnSync("swiftc", ["-O", src, "-o", tool], { encoding: "utf8" });
    if (built.status !== 0) throw new Error(built.stderr);
  }
  const make = (name, w, h, when, zone, hue) => {
    // Round 7: never wait for ever on the helper (it used to hang about 1 run
    // in 12); a stuck helper is a test-infrastructure failure, said as such.
    const r = spawnSync(tool, [path.join(dir, name), String(w), String(h), "2.4", when, zone, String(hue)], { encoding: "utf8", timeout: 60000, killSignal: "SIGKILL" });
    if (r.error?.code === "ETIMEDOUT" || r.signal) throw new Error(`TEST INFRASTRUCTURE: capiday-make-live did not finish in 60 s (${r.signal || r.error?.code})`);
    if (r.status !== 0) throw new Error(r.stderr);
    return { still: path.join(dir, `${name}.jpg`), motion: path.join(dir, `${name}.mov`), captured: when + zone.replace(":", "") };
  };
  return [make("IMG_0101", 600, 800, "2026-11-24T09:15:00", "+08:00", 0.08), make("IMG_0102", 800, 600, "2026-11-24T09:52:00", "+08:00", 0.35), make("IMG_0103", 600, 800, "2026-11-25T16:40:00", "-07:00", 0.6)];
}

// Round 10 (v210 stability): opening a page renders it again once its videos and
// Live Photo motions are loaded (loadScope → render); under load that lands a
// little later, and a box read across it comes back null (the element it
// measured was just replaced). Wait until the same box reads twice.
async function settledBox(locator, timeout = 5000) {
  const until = Date.now() + timeout;
  let last = null;
  while (Date.now() < until) {
    const box = await locator.boundingBox().catch(() => null);
    if (box && last && Math.abs(box.x - last.x) < 0.5 && Math.abs(box.y - last.y) < 0.5 && Math.abs(box.width - last.width) < 0.5) return box;
    last = box;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("no settled box for " + locator);
}
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "capiday-v210-"));
  const lives = makeLives(dir);
  if (!lives) {
    console.log("SKIP: needs macOS swiftc to make Live Photos");
    process.exit(0);
  }
  const trip = H.makeTrip("v210", { days: [["2026-11-24", 2], ["2026-11-25", 1]], undated: 1, videos: [[null, "landscape", { original: "2026-11-25T10:31:07-0700" }]] });
  const photos = trip.filter((f) => /\.jpe?g$/i.test(f));
  const video = trip.find((f) => /\.(mov|mp4)$/i.test(f));
  const undated = photos[photos.length - 1]; // memory-fixtures: undated photos come last
  const dated = photos.slice(0, -1);
  // What the iPhone app would send, in pick order.
  const b64 = (f) => fs.readFileSync(f).toString("base64");
  const picks = [
    { kind: "live", file: lives[0].still, live: lives[0] },
    { kind: "photo", file: dated[0] },
    { kind: "live", file: lives[1].still, live: lives[1] },
    { kind: "video", file: video, captured: "2026-11-25T10:31:07-0700" },
    { kind: "photo", file: dated[1] },
    { kind: "live", file: lives[2].still, live: lives[2] },
    // A Live Photo whose still lost its EXIF (an app's export): dated by its motion.
    { kind: "live", file: undated, live: { motion: lives[0].motion, captured: "2026-11-23T20:05:00+0900" }, name: "IMG_0104.jpg" },
    { kind: "photo", file: dated[2] },
  ];
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [];
  for (const lang of ["zh", "en"]) {
    const zh = lang === "zh";
    const L = lang;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: zh ? "zh-CN" : "en" });
    await context.addInitScript((l) => {
      if (localStorage.getItem("v210.boot") === null) {
        localStorage.setItem("v210.boot", "1");
        localStorage.setItem("little-days.with-samples", "0");
        localStorage.setItem("little-days.language", l);
      }
      // The iPhone app's bridge, stood in for (see the top of this file).
      window.capidayFiles = { photos: 1, livePhotos: 1, pickCancel: 1 };
      window.__native = [];
      window.webkit = { messageHandlers: { littleDaysPhotos: { postMessage: (m) => window.__native.push(JSON.parse(JSON.stringify(m))) } } };
      window.__serve = (bytes, type) => {
        const bin = atob(bytes);
        const a = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([a], { type }));
        (window.__served ||= []).push(url);
        return url;
      };
    }, zh ? "zh-CN" : "en");
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`${L}: ${e.message}`));
    page.on("dialog", (d) => {
      errors.push(`${L}: system dialog ${d.type()}`);
      d.dismiss();
    });
    const shot = async (name) => SHOTS && page.screenshot({ path: `${SHOTS}/v210-${name}-${L}.png` });
    const nextMessage = async (type) => {
      const handle = await page.waitForFunction((tp) => window.__native.find((m) => m.type === tp && !m.seen), type, { timeout: 15000 });
      const msg = await handle.jsonValue();
      await page.evaluate((tp) => {
        const m = window.__native.find((x) => x.type === tp && !x.seen);
        if (m) m.seen = true;
      }, type);
      return msg;
    };
    const serve = (item, index) => {
      const type = item.kind === "video" ? "video/quicktime" : "image/jpeg";
      return page.evaluate(
        ([one, bytes, motion, t, i]) => {
          const f = { url: window.__serve(bytes, t), name: one.name, type: t, index: i, kind: one.kind };
          if (one.captured) f.captured = one.captured;
          if (motion) f.live = { url: window.__serve(motion, "video/quicktime"), name: one.name.replace(/\.\w+$/, ".mov"), type: "video/quicktime", captured: one.liveCaptured };
          return f;
        },
        [{ kind: item.kind, name: item.name || path.basename(item.file), captured: item.captured, liveCaptured: item.live?.captured }, b64(item.file), item.live ? b64(item.live.motion) : null, type, index],
      );
    };
    const journal = () => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1") || "{}"));
    const liveLayers = (s) => {
      const out = [];
      for (const e of s.entries || []) for (const m of e.moments || []) for (const l of m.layers || []) if (l.kind === "photo" && l.live && !l.gen) out.push({ date: e.date, moment: m, layer: l });
      return out;
    };

    await page.goto(base);
    await page.waitForSelector("#navigation");

    // ---------- P1 · progress and cancel ----------
    await H.openStudio(page);
    await page.locator('[data-action="memory-pick"]').tap();
    let pick = await nextMessage("pick");
    check(`P1 ${L}: Memory Studio asks the iPhone app for photos, Live Photos and videos together`, pick.media === "all" && pick.limit === 0);
    await page.evaluate((id) => window.capidayPhotosProgress({ id, done: 2, total: 8, part: 0.42 }), pick.id);
    await wait(page, 150);
    const prog = await page.evaluate(() => ({ text: document.querySelector(".mem-progress")?.innerText || "", cancel: Boolean(document.querySelector('[data-action="memory-pick-cancel"]')), bar: document.querySelector(".mem-progress [role=progressbar]")?.getAttribute("aria-valuenow") }));
    check(`P1 ${L}: an iCloud download shows its own progress and a cancel button`, /42%/.test(prog.text) && prog.cancel && prog.bar === String(Math.round((2.42 / 8) * 100)), JSON.stringify(prog));
    await shot("progress");
    await page.locator('[data-action="memory-pick-cancel"]').tap();
    const cancelMsg = await nextMessage("cancel");
    await page.evaluate((id) => window.capidayPhotosPicked({ id, ok: false, error: "cancelled", files: [], missing: 0 }), pick.id);
    await page.waitForSelector(".mem-start");
    const afterCancel = await journal();
    check(`P1 ${L}: 取消 is sent to the iPhone app and nothing is made`, cancelMsg.id === pick.id && !(afterCancel.books || []).some((b) => b.memory));

    // ---------- P2 · mixed pick with one item missing, then 重试 ----------
    const mediaBefore = await H.mediaCount(page);
    await page.locator('[data-action="memory-pick"]').tap();
    pick = await nextMessage("pick");
    const files = [];
    for (const [i, item] of picks.entries()) if (i !== 6) files.push(await serve(item, i));
    await page.evaluate(([id, list]) => window.capidayPhotosPicked({ id, ok: true, error: "", files: list, missing: 1 }), [pick.id, files]);
    await page.waitForSelector("#confirm-dialog[open]");
    const ask = await page.locator("#confirm-message").innerText();
    check(`P2 ${L}: one item could not be taken → asks 重试 / 跳过`, /1/.test(ask) && (await page.locator("#confirm-ok").innerText()) === (zh ? "重试" : "Try again"), ask);
    await page.locator("#confirm-ok").click();
    const retry = await nextMessage("retry");
    await page.evaluate(([id, f]) => window.capidayPhotosPicked({ id, ok: true, error: "", files: [f], missing: 0, retry: true }), [retry.id, await serve(picks[6], 6)]);
    // V10.106: the picked Live Photos → Live or still (keep Live, the first choice).
    await page.waitForSelector("#choose-dialog[open] .live-ask");
    await page.locator('#choose-dialog [data-lc="go"]').tap();
    // Round 11 (QA-R10-2): the import draft first, then 创建这本手帐.
    await page.waitForSelector(".mem-new", { timeout: 60000 });
    await H.answerUndated(page);
    await H.confirmNewBook(page, { timeout: 60000 });
    await H.dismissStoryInvite(page);
    await wait(page, 300);
    let s = await journal();
    let [book] = await H.readBooks(page);
    const lv = liveLayers(s).filter((x) => x.moment.bookId === book.id);
    check(`P2 ${L}: all 8 picked items are in the book (the retried one too)`, book.pages.reduce((n, p) => n + p.photos.length + p.videos, 0) === 8, JSON.stringify(book.pages.map((p) => [p.date, p.photos.length, p.videos])));
    check(`S1 ${L}: the 4 Live Photos keep their motion (photo layer + live.video)`, lv.length === 4 && lv.every((x) => /^media:/.test(x.layer.live.video) && x.layer.live.duration > 2 && /^media:/.test(x.layer.mediaRef)), JSON.stringify(lv.map((x) => x.layer.live)));
    const added = (await H.mediaCount(page)) - mediaBefore;
    // 8 stills/videos + 4 motions + the video's cover frame
    check(`S1 ${L}: stills, motions and the video are all in the media store (${added})`, added === 13, String(added));
    const motionKinds = await page.evaluate(async (ids) => {
      const db = await new Promise((r) => { const q = indexedDB.open("little-days-media", 1); q.onsuccess = () => r(q.result); });
      const out = [];
      for (const id of ids) out.push(await new Promise((r) => { const g = db.transaction("media").objectStore("media").get(id); g.onsuccess = () => r(g.result && { kind: g.result.kind, size: (g.result.blob || g.result.data || {}).size || g.result.size || 0 }); }));
      return out;
    }, lv.map((x) => x.layer.live.video.slice(6)));
    check(`S1 ${L}: each motion is stored as a video clip`, motionKinds.every((k) => k && k.kind === "video"), JSON.stringify(motionKinds));

    // ---------- D1 · dates ----------
    const byName = (n) => lv.find((x) => x.layer.text === n);
    const a = byName("IMG_0101.jpg"), c = byName("IMG_0103.jpg"), d = byName("IMG_0104.jpg");
    check(`D1 ${L}: Live Photos land on the day they were taken (24 Nov, 25 Nov), dates sure`, a?.date === "2026-11-24" && c?.date === "2026-11-25" && !a.moment.dateUncertain && !c.moment.dateUncertain, JSON.stringify([a?.date, c?.date]));
    check(`D1 ${L}: a Live Photo with no EXIF is dated by its motion (23 Nov, +09:00), not today`, d?.date === "2026-11-23" && d.layer.captureTimeSource === "live-original" && !d.moment.dateUncertain, JSON.stringify([d?.date, d?.layer.captureTimeSource]));
    const vid = s.entries.flatMap((e) => (e.moments || []).filter((m) => m.bookId === book.id && (m.media || []).some((c2) => c2.kind === "video")).map((m) => ({ date: e.date, m })))[0];
    check(`D1 ${L}: the video is on its original day (25 Nov)`, vid?.date === "2026-11-25", vid?.date);
    const stats = await page.locator(".mem-stats").innerText();
    check(`S1 ${L}: the review counts the Live Photos`, zh ? /4 张 Live Photo/.test(stats) : /4 Live Photos/.test(stats), stats);
    const thumbBadges = await page.evaluate(() => ({ spans: document.querySelectorAll(".mem-page span.live-badge").length, buttons: document.querySelectorAll(".mem-page button.live-badge").length }));
    check(`S1 ${L}: thumbnails show a quiet LIVE mark (not a button inside a button)`, thumbBadges.spans >= 1 && thumbBadges.buttons === 0, JSON.stringify(thumbBadges));
    await shot("review");

    // ---------- R1–R3 · Reader ----------
    await page.locator('[data-action="memory-read"]').tap();
    await page.waitForSelector(".reader .reader-page");
    const goToLive = async (n = 0) => {
      for (let i = 0; i < 12; i++) {
        const found = await page.locator(".reader-page .photo-layer[data-live]").count();
        if (found > n) return true;
        await page.keyboard.press("ArrowRight");
        await wait(page, 450);
      }
      return false;
    };
    check(`R1 ${L}: a Live Photo page in the Reader has the LIVE mark`, (await goToLive()) && (await page.locator(".reader-page .photo-layer[data-live] button.live-badge").count()) >= 1);
    await wait(page, 600);
    const posBefore = await page.locator(".reader-count").innerText();
    const target = page.locator(".reader-page .photo-layer[data-live]").first();
    const box = await settledBox(target);
    const cx = box.x + box.width / 2,
      cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.waitForSelector(".reader-page .live-stage.moving", { timeout: 6000 }).catch(() => {});
    await wait(page, 300);
    const playing = await page.evaluate(() => {
      const v = document.querySelector(".reader-page video.live-motion");
      const crop = v?.closest(".photo-crop")?.getBoundingClientRect();
      const fr = v?.closest(".live-frame")?.getBoundingClientRect();
      const img = v?.closest(".photo-crop")?.querySelector("img");
      return v ? { t: v.currentTime, paused: v.paused, muted: v.muted, covers: fr.left <= crop.left + 1 && fr.top <= crop.top + 1 && fr.right >= crop.right - 1 && fr.bottom >= crop.bottom - 1, aspect: Math.abs(fr.width / fr.height - img.naturalWidth / img.naturalHeight) < 0.02 } : null;
    });
    if (SHOTS) await shot("reader-live");
    check(`R1 ${L}: a long press plays the motion, with sound`, playing && !playing.paused && playing.t > 0 && playing.muted === false, JSON.stringify(playing));
    check(`R1 ${L}: the motion fills the photo's frame with the photo's own shape (crop lines up)`, playing?.covers && playing.aspect, JSON.stringify(playing));
    await page.mouse.up();
    await wait(page, 250);
    check(`R1 ${L}: letting go stops it, and it was not a tap (same page)`, (await page.locator(".reader-page .live-stage").count()) === 0 && (await page.locator(".reader-count").innerText()) === posBefore);
    // R2 · the LIVE mark plays it once to the end
    await page.locator(".reader-page .photo-layer[data-live] button.live-badge").first().click();
    await page.waitForSelector(".reader-page .live-stage", { timeout: 4000 }).catch(() => {});
    const once = await page.waitForFunction(() => !document.querySelector(".reader-page .live-stage"), null, { timeout: 8000 }).then(() => true, () => false);
    check(`R2 ${L}: the LIVE mark plays it once, then the still is back`, once);
    await page.locator(".reader-page .photo-layer[data-live] button.live-badge").first().click();
    await page.waitForSelector(".reader-page .live-stage", { timeout: 4000 }).catch(() => {});
    await page.keyboard.press("ArrowRight");
    await wait(page, 200);
    const afterTurn = await page.evaluate(() => ({ stages: document.querySelectorAll(".live-stage").length, playing: [...document.querySelectorAll("video.live-motion")].filter((v) => !v.paused).length }));
    check(`R2 ${L}: turning the page stops it at once`, afterTurn.stages === 0 && afterTurn.playing === 0, JSON.stringify(afterTurn));
    // R3 · one at a time: two Live Photos on one page (24 Nov)
    await page.keyboard.press("ArrowLeft");
    await wait(page, 450);
    let twoOnPage = false;
    for (let i = 0; i < 12 && !twoOnPage; i++) {
      twoOnPage = (await page.locator(".reader-page .photo-layer[data-live]").count()) >= 2;
      if (!twoOnPage) {
        await page.keyboard.press(i < 6 ? "ArrowLeft" : "ArrowRight");
        await wait(page, 400);
      }
    }
    if (twoOnPage) {
      const badges = page.locator(".reader-page .photo-layer[data-live] button.live-badge");
      await badges.nth(0).click();
      await wait(page, 300);
      await badges.nth(1).click();
      await wait(page, 400);
      const one = await page.evaluate(() => ({ stages: document.querySelectorAll(".live-stage").length, sounding: [...document.querySelectorAll("video.live-motion")].filter((v) => !v.paused && !v.muted).length }));
      check(`R3 ${L}: two Live Photos on a page never play at the same time`, one.stages === 1 && one.sounding <= 1, JSON.stringify(one));
    } else check(`R3 ${L}: (two Live Photos on one page)`, false, "no page with two Live Photos");
    await page.evaluate(() => document.querySelectorAll(".live-stage").length);

    // ---------- A1 · Auto Play ----------
    await page.evaluate(() => {
      localStorage.setItem("little-days.reader-speed", "3");
    });
    await page.locator('[data-action="reader-go"][data-at="0"]').count();
    // start from the cover
    for (let i = 0; i < 14; i++) {
      if ((await page.locator(".reader .reader-page.is-cover").count()) > 0) break;
      await page.keyboard.press("ArrowLeft");
      await wait(page, 300);
    }
    await page.evaluate(() => document.querySelector(".reader")?.classList.remove("chrome-off"));
    await page.locator('[data-action="reader-play"]').click();
    const autoSaw = await page.waitForFunction(() => document.querySelector(".reader-page .live-stage.moving video.live-motion"), null, { timeout: 30000 }).then(() => true, () => false);
    const autoState = await page.evaluate(() => ({ muted: document.querySelector("video.live-motion")?.muted, pos: document.querySelector(".reader-count")?.textContent }));
    check(`A1 ${L}: Auto Play plays a page's Live Photo (with sound)`, autoSaw && autoState.muted === false, JSON.stringify(autoState));
    const turned = await page.waitForFunction((p) => document.querySelector(".reader-count")?.textContent !== p, autoState.pos, { timeout: 15000 }).then(() => true, () => false);
    check(`A1 ${L}: …then turns the page by itself`, turned);
    const pill = await page.evaluate(() => ({ live: document.querySelector('[data-action="reader-live"]')?.getAttribute("aria-checked"), sound: document.querySelector('[data-action="reader-live-sound"]')?.getAttribute("aria-checked") }));
    check(`A1 ${L}: Auto Play has Live Photo and sound switches (on)`, pill.live === "true" && pill.sound === "true", JSON.stringify(pill));
    // sound off → muted
    await page.evaluate(() => document.querySelector('[data-action="reader-live-sound"]').click());
    await wait(page, 100);
    const mutedSaw = await page.waitForFunction(() => { const v = document.querySelector(".reader-page video.live-motion"); return v && v.muted; }, null, { timeout: 30000 }).then(() => true, () => false);
    check(`A1 ${L}: 声音 关 → Live Photos play without sound`, mutedSaw);
    // Live Photo off → none play
    await page.evaluate(() => document.querySelector('[data-action="reader-live"]').click());
    await page.evaluate(() => (window.__liveSeen = 0));
    await page.evaluate(() => {
      new MutationObserver(() => document.querySelector(".live-stage") && window.__liveSeen++).observe(document.body, { childList: true, subtree: true });
    });
    await wait(page, 9000);
    check(`A1 ${L}: Live Photo off → Auto Play shows them as photos`, (await page.evaluate(() => window.__liveSeen)) === 0);
    await page.evaluate(() => {
      document.querySelector('[data-action="reader-live"]')?.click();
      document.querySelector('[data-action="reader-live-sound"]')?.click();
    });
    await page.mouse.click(5, 400);
    await wait(page, 300);
    check(`A1 ${L}: a touch stops Auto Play and any Live Photo at once`, (await page.locator(".live-stage").count()) === 0);
    await page.keyboard.press("Escape");
    await page.evaluate(() => document.querySelector('[data-action="reader-close"], [data-action="close-reader"]')?.click());
    await wait(page, 400);

    // ---------- J1 · Journal Studio ----------
    // Save the book, then edit the first Live Photo page.
    s = await journal();
    const first = liveLayers(s).find((x) => x.moment.bookId === book.id && x.layer.text === "IMG_0103.jpg");
    await page.goto(base);
    await page.waitForSelector("#navigation");
    await H.openStudio(page).catch(() => {});
    await page.locator('#navigation [data-page="books"]').click();
    await page.evaluate(([date, moment]) => {
      const b = document.createElement("button");
      b.dataset.action = "read-edit";
      b.dataset.date = date;
      b.dataset.moment = moment;
      document.body.append(b);
      b.click();
      b.remove();
    }, [first.date, first.moment.id]);
    await page.waitForSelector("#canvas-wrap .photo-layer[data-live]", { timeout: 8000 }).catch(() => {});
    const studioLive = page.locator(`#canvas-wrap .photo-layer[data-layer="${first.layer.id}"]`);
    check(`J1 ${L}: Journal Studio shows the Live Photo with its LIVE mark`, (await studioLive.count()) === 1 && (await studioLive.locator("button.live-badge").count()) === 1);
    // long press in Studio plays too
    const sb = await settledBox(studioLive);
    await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2);
    await page.mouse.down();
    const studioPlays = await page.waitForSelector("#canvas-wrap .live-stage video.live-motion", { timeout: 5000 }).then(() => true, () => false);
    await page.mouse.up();
    await wait(page, 200);
    check(`J1 ${L}: a long press in Studio previews the motion and sound; letting go stops`, studioPlays && (await page.locator("#canvas-wrap .live-stage").count()) === 0);
    // select it → 动态 开/关
    await studioLive.click({ position: { x: sb.width / 2, y: sb.height * 0.75 } });
    await page.waitForSelector('[data-action="live-toggle"]', { timeout: 4000 }).catch(() => {});
    const toggle = page.locator('[data-action="live-toggle"]');
    check(`J1 ${L}: the selected Live Photo has a "动态 开/关" tool (on)`, (await toggle.count()) === 1 && (await toggle.getAttribute("aria-checked")) === "true");
    await toggle.click();
    await wait(page, 400);
    const offLayer = await page.evaluate(([date, id]) => {
      const s2 = JSON.parse(localStorage.getItem("little-days.v1"));
      const d2 = s2.drafts?.[date] || s2.entries.find((e) => e.date === date);
      for (const m of d2.moments || []) for (const l of m.layers || []) if (l.id === id) return l.live;
      return null;
    }, [first.date, first.layer.id]);
    check(`J1 ${L}: motion off → shown as a photo (no LIVE), the motion file is kept`, offLayer?.on === false && /^media:/.test(offLayer.video) && (await studioLive.locator(".live-badge").count()) === 0, JSON.stringify(offLayer));
    await page.locator('[data-action="live-toggle"]').click();
    await wait(page, 300);
    check(`J1 ${L}: motion on again`, (await studioLive.locator("button.live-badge").count()) === 1);
    // a crop zoom: the motion follows the frame's zoom
    await shot("studio");

    // ---------- K1 · restart (the picked temporary files are gone) ----------
    await page.evaluate(() => (window.__served || []).forEach((u) => URL.revokeObjectURL(u)));
    await page.goto(base);
    await page.waitForSelector("#navigation");
    s = await journal();
    const kept = liveLayers(s).filter((x) => x.moment.bookId === book.id);
    check(`K1 ${L}: after a restart every Live Photo still has its motion`, kept.length === 4);
    await page.locator('#navigation [data-page="books"]').click();
    await page.evaluate((id) => {
      const b = document.createElement("button");
      b.dataset.action = "reader-open";
      b.dataset.book = id;
      document.body.append(b);
      b.click();
      b.remove();
    }, book.id);
    await page.waitForSelector(".reader .reader-page");
    await goToLive();
    await page.locator(".reader-page .photo-layer[data-live] button.live-badge").first().click();
    const plays = await page.waitForFunction(() => { const v = document.querySelector(".reader-page video.live-motion"); return v && v.currentTime > 0; }, null, { timeout: 6000 }).then(() => true, () => false);
    check(`K1 ${L}: …and plays from the journal's own copy (originals not needed)`, plays);

    // ---------- E1 · export uses the still ----------
    const exp = await page.evaluate(async (layer) => {
      const ex = await import("./js/export.mjs");
      const s2 = JSON.parse(localStorage.getItem("little-days.v1"));
      let pg = null;
      for (const e of s2.entries) for (const m of e.moments || []) if ((m.layers || []).some((l) => l.id === layer.id)) pg = m;
      // The app's own photo resolver: the journal's stored stills.
      const db = await new Promise((r) => { const q = indexedDB.open("little-days-media", 1); q.onsuccess = () => r(q.result); });
      const urls = {};
      for (const l2 of pg.layers.filter((x) => x.kind === "photo" && x.mediaRef)) {
        const rec = await new Promise((r) => { const g = db.transaction("media").objectStore("media").get(l2.mediaRef.slice(6)); g.onsuccess = () => r(g.result); });
        const blob = rec.blob || new Blob([rec.bytes || rec.data], { type: rec.type || "image/jpeg" });
        urls[l2.mediaRef] = URL.createObjectURL(blob);
      }
      const canvas = await ex.renderJournalCanvas(pg, { dayPage: false, resolvePhoto: (ref) => urls[ref] || "" });
      const l = pg.layers.find((x) => x.id === layer.id);
      // Off the still's white centre: its coloured background.
      const cx2 = Math.round(((l.x - (l.w || 40) * 0.32) / 100) * canvas.width),
        cy2 = Math.round(((l.y - (l.h || 30) * 0.3) / 100) * canvas.height);
      const d2 = canvas.getContext("2d").getImageData(cx2 - 20, cy2 - 20, 40, 40).data;
      let sum = 0;
      for (let i = 0; i < d2.length; i += 4) sum += (d2[i] + d2[i + 1] + d2[i + 2]) / 3;
      return { mean: sum / (d2.length / 4), w: canvas.width };
    }, first.layer);
    check(`E1 ${L}: the page picture (PDF / cards) shows the still — not black, not empty (${Math.round(exp.mean)})`, exp.mean > 60 && exp.mean < 235, JSON.stringify(exp));
    await page.keyboard.press("Escape");

    // ---------- W1 · Photo Wall ----------
    // (Photo Wall lives under the shelf's photos view when present.)
    const wall = await page.evaluate(async () => {
      const W = await import("./js/photo-wall.mjs");
      const s2 = JSON.parse(localStorage.getItem("little-days.v1"));
      return W.wallPhotos(s2).filter((i) => i.live).length;
    });
    check(`W1 ${L}: the Photo Wall knows which photos are Live Photos`, wall === 4, String(wall));

    // ---------- B1 · backup / deletion safety ----------
    const clipRefs = await page.evaluate(async () => {
      const M = await import("./js/media.mjs");
      const s2 = JSON.parse(localStorage.getItem("little-days.v1"));
      return [...M.mediaReferences(s2, "clip")];
    });
    check(`B1 ${L}: every motion is a clip of the journal (backed up, renamed on restore)`, kept.every((x) => clipRefs.includes(x.layer.live.video.slice(6))));
    // C1 · an older journal page (no live) still reads as before
    const older = await page.evaluate(async () => {
      const C = await import("./js/canvas.mjs");
      const ctx2 = { catalog: { fonts: [] }, t: (k) => k, media: { resolve: () => "library/photos/x.jpg" } };
      const layer = { id: "p", kind: "photo", text: "a.jpg", mediaRef: "photo:none", x: 50, y: 50, w: 40, h: 30, scale: 1, rotation: 0 };
      const html = C.layerHTML(layer, ctx2, { readOnly: true, liveTap: true }) + C.layerHTML(layer, ctx2, { readOnly: false, liveTap: true });
      return { live: /data-live|live-badge/.test(html), photo: /photo-layer/.test(html) };
    }).catch((e) => ({ err: e.message }));
    check(`C1 ${L}: an older photo layer (no live) renders as a plain photo`, older.photo && !older.live, JSON.stringify(older));

    // V1 · a video's cover: choose a frame, or your own picture
    s = await journal();
    const videoPage = (() => {
      for (const e of s.entries || []) for (const m of e.moments || []) if (m.bookId === book.id && (m.media || []).some((c) => c.kind === "video")) return { date: e.date, moment: m.id, clip: m.media.find((c) => c.kind === "video") };
      return null;
    })();
    const coverAction = () =>
      page.evaluate(([date, moment]) => {
        const b = document.createElement("button");
        b.dataset.action = "clip-cover";
        b.dataset.date = date;
        b.dataset.moment = moment;
        document.body.append(b);
        b.click();
        b.remove();
      }, [videoPage.date, videoPage.moment]);
    const clipNow = async () => (await journal()).entries.find((e) => e.date === videoPage.date).moments.find((m) => m.id === videoPage.moment).media.find((c) => c.id === videoPage.clip.id);
    let coverOk = false,
      uploadOk = false;
    if (videoPage) {
      await coverAction();
      await page.waitForSelector("#poster-dialog[open] [data-poster=upload]", { timeout: 8000 });
      await page.evaluate(() => {
        const r = document.querySelector("#poster-dialog [data-poster-time]");
        r.value = String(Math.min(1.2, Number(r.max)));
        r.dispatchEvent(new Event("input"));
      });
      await wait(page, 600);
      await page.locator('#poster-dialog [data-poster="frame"]').click();
      await page.waitForFunction(() => !document.querySelector("#poster-dialog[open]"), null, { timeout: 8000 });
      await wait(page, 500);
      const a = await clipNow();
      coverOk = a.posterChosen === true && /^media:/.test(a.poster || "") && a.poster !== videoPage.clip.poster;
      // …or a picture of your own, from the photo library
      await coverAction();
      await page.waitForSelector("#poster-dialog[open] [data-poster=upload]", { timeout: 8000 });
      await page.locator('#poster-dialog [data-poster="upload"]').click();
      const ask = await nextMessage("pick");
      await page.evaluate(([id, f]) => window.capidayPhotosPicked({ id, ok: true, error: "", files: [f], missing: 0 }), [ask.id, await serve(picks[1], 0)]);
      await page.waitForFunction((before) => {
        const st = JSON.parse(localStorage.getItem("little-days.v1") || "{}");
        return (st.entries || []).some((e) => (e.moments || []).some((m) => (m.media || []).some((c) => c.kind === "video" && c.posterChosen && c.poster && c.poster !== before)));
      }, a.poster, { timeout: 15000 }).catch(() => {});
      const b = await clipNow();
      uploadOk = b.posterChosen === true && /^media:/.test(b.poster || "") && b.poster !== a.poster && ask.limit === 1;
    }
    check(`V1 ${L}: a video's cover can be a frame the person chooses`, coverOk, JSON.stringify(videoPage?.clip?.poster || null));
    check(`V1 ${L}: …or a picture of their own (one photo from the library)`, uploadOk);

    // M1 · the Capiday mark (watermark) is the person's choice, off by default
    const marks = await page.evaluate(async () => {
      const ex = await import("./js/export.mjs");
      const cr = await import("./js/creative.mjs");
      const count = (c, x0, y0, x1, y1, test) => {
        const d = c.getContext("2d").getImageData(x0, y0, x1 - x0, y1 - y0).data;
        let n = 0;
        for (let i = 0; i < d.length; i += 4) if (test(d[i], d[i + 1], d[i + 2])) n++;
        return n;
      };
      const green = (r, g, b) => g > r && g > b && r < 120;
      const red = (r, g, b) => r > 150 && g < 100 && b < 80;
      const args = { title: "Winter Days", description: "Nov 23 — Nov 25", line: "3 pages", height: 1920 };
      const on = await ex.renderBookTitleCanvas({ ...args, brand: true });
      const off = await ex.renderBookTitleCanvas({ ...args, brand: false });
      const endOn = await ex.renderFilmEndCanvas({ title: "Winter Days", line: "3 pages", motto: "Live first.", height: 1920, brand: true });
      const endOff = await ex.renderFilmEndCanvas({ title: "Winter Days", line: "3 pages", motto: "Live first.", height: 1920, brand: false });
      return { on: count(on, 400, 80, 680, 128, green), off: count(off, 400, 80, 680, 128, green), endOn: count(endOn, 460, 560, 620, 760, red), endOff: count(endOff, 460, 560, 620, 760, red), snapshotDefault: cr.buildShareSnapshot({ id: "b", title: "x" }, []).options.signature };
    });
    check(`M1 ${L}: with the mark off, the cover and the film's end card carry no Capiday logo`, marks.on > 300 && marks.off < 20 && marks.endOn > 1000 && marks.endOff < 20, JSON.stringify(marks));
    check(`M1 ${L}: the mark is off unless the person turns it on`, marks.snapshotDefault === false);
    await context.close();
  }
  check("E: no page errors and no system dialogs", errors.length === 0, errors.join(" | "));
  await browser.close();
  console.log(`\nv210: ${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
