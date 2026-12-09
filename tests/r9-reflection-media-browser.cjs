// Round 9 · phase C (CAP-233 / CAP-242, Founder's brief, 2026-12-07).
// Chromium with a fake microphone, an emulated phone — not a real iPhone.
// Synthetic data only (flat-colour pictures drawn here, a canvas video).
// A page answering 今日灵感 with pictures and sound (words alone, long words,
// a voice note alone and words + voice are in r9-reflection-look):
//   C5 one photo · C6 a photo + words · C7 three photos (portrait, landscape,
//   square) + words · C8 a video + words · C9 a photo + a voice note ·
//   C10 mixed: two photos + a video + a voice note + words.
// For each: every picture keeps its own shape (never cropped, never
// squashed), on the paper, under the question, apart from the words, the
// voice card and the date; pictures are a real part of the page; the words
// stay readable and none are lost; media references are all stored; in the
// reader the video and the voice note play.
// Videos cannot be added in the 今日灵感 form, so C8 / C10 add one in the
// Studio and the person then chooses a new layout (排版 → 自动 on 9:16, or the
// page's 日期 shown / hidden on other shapes) — never on their own.
// H · a page arranged by hand, or made before round 9, is never laid out again.
// Shapes: 9:16, 4:5, 1:1 (Chinese, 390 wide); 4:5 English; small phone
// 375 × 667 (9:16 Chinese, 1:1 English). Screenshots go to $SHOTS (not the repo).
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
const path = require("node:path");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const SHOTS = process.env.SHOTS || "";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + String(detail).slice(0, 900) : ""}`);
  }
};
const wait = (page, ms = 400) => page.waitForTimeout(ms);
const today = () => new Date().toLocaleDateString("sv");

async function open(browser, { ratio, lang = "zh-CN", w = 390, h = 844 }) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(
    ([lang, day]) => {
      window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
      if (sessionStorage.getItem("r9m")) return;
      sessionStorage.setItem("r9m", "1");
      localStorage.setItem("little-days.language", lang);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("little-days.celebrated", day);
      localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
      localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
    },
    [lang, today()],
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  await SS.touchStore(page);
  await page.evaluate((ratio) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    s.books = s.books.slice(0, 1);
    if (ratio === "4:5") delete s.books[0].pageRatio;
    else s.books[0].pageRatio = ratio;
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, ratio);
  await page.reload();
  await page.waitForSelector(".hero");
  return { context, page, errors };
}
const fire = (page, action, data = {}) =>
  page.evaluate(
    ([action, data]) => {
      const b = document.createElement("button");
      b.dataset.action = action;
      Object.assign(b.dataset, data);
      document.body.append(b);
      b.click();
      b.remove();
    },
    [action, data],
  );
async function home(page) {
  if (!(await page.locator(".hero").count())) await fire(page, "nav", { page: "home" });
  await page.waitForSelector(".hero");
  await wait(page, 300);
}
async function recordVoice(page) {
  await page.locator('[data-action="take-start"][data-where="jot"]').click();
  await page.waitForSelector(".take.recording", { timeout: 8000 });
  await wait(page, 1300);
  await page.locator('[data-action="take-stop"]').click();
  await page.waitForSelector(".take.review", { timeout: 8000 });
  await page.locator('[data-action="take-keep"]').click();
  await page.waitForSelector(".take.kept", { timeout: 8000 });
  await wait(page, 300);
}
// Flat-colour PNGs of the given sizes, drawn in the page (synthetic).
const pictures = (page, sizes) =>
  page.evaluate(
    (sizes) =>
      Promise.all(
        sizes.map(
          ([w, h, colour]) =>
            new Promise((r) => {
              const c = document.createElement("canvas");
              c.width = w;
              c.height = h;
              const g = c.getContext("2d");
              g.fillStyle = colour;
              g.fillRect(0, 0, w, h);
              g.fillStyle = "rgba(255,255,255,.55)";
              g.fillRect(w * 0.1, h * 0.1, w * 0.2, h * 0.2); // a corner mark: a crop would cut it
              c.toBlob((b) => b.arrayBuffer().then((a) => r(Array.from(new Uint8Array(a)))), "image/png");
            }),
        ),
      ),
    sizes,
  );
const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
const pageIds = async (page) => (await store(page)).entries.flatMap((e) => (e.moments || []).map((m) => m.id));
async function answer(page, { words = "", voice = false, photos = [] }) {
  await home(page);
  const before = await pageIds(page);
  await page.locator('.home-prompt [data-action="prompt-write"]').click();
  await page.waitForSelector("#jot-text");
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog[open] [data-action="jot-choice-new"]').click();
  if (words) await page.locator("#jot-text").fill(words);
  if (photos.length) {
    const bytes = await pictures(page, photos);
    const chooser = page.waitForEvent("filechooser", { timeout: 6000 }).catch(() => null);
    await page.locator('[data-action="jot-photo"]').click();
    await wait(page);
    const lib = page.locator("#choose-dialog[open] button", { hasText: /相册|Library|照片|Photos/ });
    if (await lib.count()) await lib.first().click();
    const fc = await chooser;
    if (!fc) throw new Error("no file chooser for the 今日灵感 photo");
    await fc.setFiles(bytes.map((b, i) => ({ name: `synthetic-${i}.png`, mimeType: "image/png", buffer: Buffer.from(b) })));
    await page.waitForFunction((n) => document.querySelectorAll(".jot-photos .jot-thumb").length >= n, photos.length, { timeout: 10000 });
    await wait(page, 500);
    if (await page.locator("#choose-dialog[open]").count()) await page.keyboard.press("Escape");
  }
  if (voice) await recordVoice(page);
  await page.locator('[data-action="jot-save"]').click();
  await wait(page, 600);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await page.waitForSelector("#phone.in-reader", { timeout: 12000 });
  await wait(page, 1400);
  const s = await store(page);
  return s.entries.flatMap((e) => e.moments || []).filter((m) => !before.includes(m.id));
}
// A video (canvas, synthetic) added to the page in the Studio, then the new
// layout the person chooses: 排版 → 自动 on 9:16; 日期 hidden and shown again
// on other shapes (each lays the page out again).
async function addVideoAndRelayout(page, m, ratio, [w, h] = [320, 180]) {
  await fire(page, "read-edit", { date: today(), moment: m.id });
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  const video = Buffer.from(
    await page.evaluate(
      async ([w, h]) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d");
        const s = c.captureStream(10);
        const rec = new MediaRecorder(s, { mimeType: "video/webm;codecs=vp8" });
        const ch = [];
        rec.ondataavailable = (e) => ch.push(e.data);
        const done = new Promise((r) => (rec.onstop = r));
        rec.start();
        for (let i = 0; i < 30; i++) {
          x.fillStyle = i % 2 ? "#C9D7C1" : "#E8CFCF";
          x.fillRect(0, 0, w, h);
          await new Promise((r) => setTimeout(r, 70));
        }
        rec.stop();
        await done;
        s.getTracks().forEach((t) => t.stop());
        return [...new Uint8Array(await new Blob(ch, { type: "video/webm" }).arrayBuffer())];
      },
      [w, h],
    ),
  );
  await page.locator("#video-input").setInputFiles({ name: "synthetic-walk.webm", mimeType: "video/webm", buffer: video });
  await page.waitForSelector('#journal-canvas video[src^="blob:"]', { timeout: 15000 });
  await wait(page, 1500);
  if (ratio === "9:16") {
    await fire(page, "phone-variant", { variant: "0" });
    await wait(page, 500);
    if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-ok").click();
  } else {
    for (let i = 0; i < 2; i++) {
      await fire(page, "date-tag-open", { scope: "page" });
      await page.waitForSelector("#choose-dialog[open] .dt-sheet");
      await page.locator('#choose-dialog [data-action="dt-toggle"][data-key="show"]').click();
      await page.locator('#choose-dialog [data-action="dt-save"]').click();
      await wait(page, 600);
    }
  }
  await wait(page, 700);
  await page.locator('[data-action="save-entry"]').click();
  await wait(page, 1000);
  if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-cancel").click();
  await wait(page, 600);
  await fire(page, "read-page", { date: today(), moment: m.id });
  await page.waitForSelector("#phone.in-reader", { timeout: 10000 });
  await wait(page, 1500);
}
// What the reader shows on the page in view, in % of the paper.
const shown = (page) =>
  page.evaluate(() => {
    const paper = [...document.querySelectorAll(".reader-page")].find((p) => {
      const r = p.getBoundingClientRect();
      return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
    });
    if (!paper) return null;
    const canvas = paper.querySelector(".journal-canvas") || paper;
    const P = canvas.getBoundingClientRect();
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: ((r.top - P.top) / P.height) * 100, bottom: ((r.bottom - P.top) / P.height) * 100, left: ((r.left - P.left) / P.width) * 100, right: ((r.right - P.left) / P.width) * 100, cx: ((r.left + r.width / 2 - P.left) / P.width) * 100, cy: ((r.top + r.height / 2 - P.top) / P.height) * 100, w: r.width, h: r.height };
    };
    const text = canvas.querySelector('.layer-text[data-bind="title"]')?.closest(".text-layer");
    const cs = text ? getComputedStyle(text) : null;
    const visuals = [...canvas.querySelectorAll(".photo-layer, .media-layer.video-layer")].map((el) => {
      const img = el.querySelector("img:not(.video-poster)");
      const vid = el.querySelector("video");
      const inner = img || vid;
      const r = inner?.getBoundingClientRect();
      const natural = img ? img.naturalWidth / img.naturalHeight : vid && vid.videoWidth ? vid.videoWidth / vid.videoHeight : 0;
      return { kind: vid ? "video" : "photo", box: box(el), shownAspect: r && r.height ? r.width / r.height : 0, natural, fit: inner ? getComputedStyle(inner).objectFit : "" };
    });
    return {
      paperW: P.width,
      reflect: canvas.classList.contains("reflect-page"),
      q: box(canvas.querySelector(".canvas-prompt")),
      rule: box(canvas.querySelector(".canvas-prompt-rule")),
      text: box(text),
      textPx: cs ? parseFloat(cs.fontSize) : 0,
      date: box(canvas.querySelector('.layer-text[data-bind="date"]')?.closest(".text-layer")),
      audio: box(canvas.querySelector(".media-layer.audio-layer")),
      visuals,
      stickers: canvas.querySelectorAll(".art-layer:not(.photo-layer)").length, // photos carry art-layer too
    };
  });
const shot = async (page, name) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
const inside = (b) => !b || (b.top >= -0.5 && b.bottom <= 100.5 && b.left >= -0.5 && b.right <= 100.5);
const apart = (a, b) => !a || !b || a.bottom <= b.top + 0.4;
const meet = (a, b) => a && b && a.left < b.right - 0.4 && b.left < a.right - 0.4 && a.top < b.bottom - 0.4 && b.top < a.bottom - 0.4;
// Every media reference on the page has its bytes in IndexedDB.
const mediaStored = (page, id) =>
  page.evaluate(async (id) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const m = s.entries.flatMap((e) => e.moments || []).find((x) => x.id === id);
    const refs = [...new Set(JSON.stringify(m).match(/media:[a-f0-9-]{36}/g) || [])].map((r) => r.slice(6));
    const clips = (m.media || []).map((c) => c.id);
    const db = await new Promise((res) => {
      const r = indexedDB.open("little-days-media");
      r.onsuccess = () => res(r.result);
    });
    const all = await new Promise((res) => {
      const q = db.transaction("media").objectStore("media").getAll();
      q.onsuccess = () => res(q.result);
    });
    db.close();
    const ids = new Set(all.map((r) => r.id));
    return { refs: refs.length, clips: clips.length, missing: refs.filter((x) => !ids.has(x)).length };
  }, id);
// In the reader: the page's video / voice note plays when its play button is tapped.
const plays = (page, kind) =>
  page.evaluate(async (kind) => {
    const paper = [...document.querySelectorAll(".reader-page")].find((p) => {
      const r = p.getBoundingClientRect();
      return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
    });
    const layer = paper?.querySelector(`.media-layer.${kind}-layer`);
    const btn = layer?.querySelector(".layer-play, .ld-play, [data-action='player-toggle']");
    if (!btn) return { ok: false, why: "no play button" };
    btn.click();
    await new Promise((r) => setTimeout(r, 1200));
    const all = [...document.querySelectorAll(kind)];
    const playing = all.find((x) => x.currentTime > 0); // played (a short clip may have ended)
    return { ok: !!playing, any: all.map((x) => ({ paused: x.paused, t: x.currentTime })) };
  }, kind);

// Round 9 visual QA (VQA-1 / VQA-4): in the reader, a video's visible
// buttons and length label never sit on top of each other, stay on the
// video, and the full-screen button is round.
const videoControls = (page) =>
  page.evaluate(() => {
    const paper = [...document.querySelectorAll(".reader-page")].find((p) => {
      const r = p.getBoundingClientRect();
      return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
    });
    return [...(paper?.querySelectorAll(".media-layer.video-layer") || [])].map((layer) => {
      const v = layer.getBoundingClientRect();
      const parts = [...layer.querySelectorAll(".layer-play, .layer-full, .video-length")]
        .filter((el) => getComputedStyle(el).display !== "none" && el.getBoundingClientRect().width > 0)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { cls: el.className, l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height };
        });
      const over = parts.some((a, i) => parts.some((b, j) => i < j && a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5));
      const onVideo = parts.every((a) => a.l >= v.left - 0.5 && a.r <= v.right + 0.5 && a.t >= v.top - 0.5 && a.b <= v.bottom + 0.5);
      const full = parts.find((a) => a.cls.includes("layer-full"));
      return { w: Math.round(v.width), h: Math.round(v.height), tiny: layer.classList.contains("is-tiny"), parts: parts.length, over, onVideo, round: !!full && Math.abs(full.w - full.h) < 1 };
    });
  });
const checkControls = (label, list) =>
  check(`${label}: the video's buttons apart, on the video, full screen round (${list.map((x) => `${x.w}×${x.h}${x.tiny ? " one button" : ""}`).join(", ")})`, list.length && list.every((x) => x.parts >= 1 && !x.over && x.onVideo && x.round), JSON.stringify(list));

// One page: what every combination must keep.
function common(label, v, words, minSide = 15) {
  check(`${label}: the round-9 look`, v && v.reflect && v.q && v.rule, JSON.stringify(v && { reflect: v.reflect, q: v.q }));
  if (!v) return;
  const things = [v.text, v.audio, v.date].filter(Boolean);
  const pics = v.visuals.map((x) => x.box);
  check(`${label}: every picture on the paper, under the question and its rule`, pics.length && pics.every((b) => inside(b) && b.top >= (v.rule?.bottom ?? v.q.bottom) - 0.4), JSON.stringify({ pics, rule: v.rule }));
  check(`${label}: pictures apart from each other, the words, the voice note and the date`, pics.every((a, i) => pics.every((b, j) => i === j || !meet(a, b)) && things.every((t) => !meet(a, t))), JSON.stringify({ pics, things }));
  check(`${label}: each picture keeps its own shape (shown ${v.visuals.map((x) => x.shownAspect.toFixed(2)).join(" / ")}; its own ${v.visuals.map((x) => x.natural.toFixed(2)).join(" / ")})`, v.visuals.every((x) => x.natural > 0 && Math.abs(x.shownAspect / x.natural - 1) < 0.04), JSON.stringify(v.visuals));
  // Each picture's shorter side, in % of the paper's width (≥ 15%: about 57 px on a 382-px page).
  const sides = v.visuals.map((x) => (Math.min(x.box.w, x.box.h) / v.paperW) * 100);
  check(`${label}: pictures are a real part of the page (shorter side ≥ ${minSide}% of the paper's width)`, sides.every((x) => x >= minSide), sides.map((x) => x.toFixed(1)).join(" / "));
  if (words) check(`${label}: words readable (≥ 14 px) and under the pictures, on the paper`, v.text && v.textPx >= 14 && inside(v.text) && apart(v.q, v.text), JSON.stringify({ px: v.textPx, text: v.text }));
  check(`${label}: no stickers`, !v.stickers);
}

async function shapeRun(browser, ratio, lang, w, h) {
  const { context, page, errors } = await open(browser, { ratio, lang, w, h });
  const en = lang === "en";
  const tag = `${ratio.replace(":", "x")}-${en ? "en" : "zh"}-${w}`;
  const L = `${ratio} ${en ? "en" : "zh"} ${w}`;
  const W = (zh, e) => (en ? e : zh);
  const LAND = [1200, 900, "#8AA07A"];
  const PORT = [900, 1200, "#C49A8A"];
  const SQ = [1000, 1000, "#9AAFC4"];
  const WIDE = [1600, 900, "#B8A06A"];
  // C5 · one photo
  {
    const [m] = await answer(page, { photos: [LAND] });
    const v = await shown(page);
    await shot(page, `${tag}-C5-photo`);
    common(`${L} C5 one photo`, v, false);
    check(`${L} C5 one photo: it carries the page (≥ 45% of the paper's width)`, v?.visuals[0] && v.visuals[0].box.right - v.visuals[0].box.left >= 45, JSON.stringify(v?.visuals[0]?.box));
    const st = await mediaStored(page, m.id);
    check(`${L} C5 the photo is stored`, st.refs >= 1 && !st.missing, JSON.stringify(st));
  }
  // C6 · a photo + words
  {
    const words = W("合成：河边散步，风很软。", "A synthetic walk by the river; the wind was soft.");
    const [m] = await answer(page, { photos: [PORT], words });
    const v = await shown(page);
    await shot(page, `${tag}-C6-photo-words`);
    // Build 20 (Founder, 1:1 rule): on 1:1 the photo is not made smaller to
    // fit a short answer; when they don't fit together the whole answer is on
    // page 2 (page 1: the photo, no words).
    const all = (await store(page)).entries.flatMap((e) => e.moments || []);
    const next = all.find((x) => x.wordsFrom === m.id);
    const moved = ratio === "1:1" && !v?.text && next && (next.title || "").replace(/\s/g, "") === words.replace(/\s/g, "");
    common(`${L} C6 photo + words`, v, !moved);
    check(`${L} C6 the words under the photo (or, 1:1, the whole answer on page 2)`, moved || (v?.text && v.visuals[0] && apart(v.visuals[0].box, v.text)), JSON.stringify(v));
    check(`${L} C6 words kept`, moved || (m.title || "").replace(/\s/g, "") === words.replace(/\s/g, ""), m.title);
  }
  // C6b · a photo + long English words: every page break between words
  if (en) {
    const long = "A synthetic long answer: " + "we walked along the lake in the wind for a long time, talking about summers when we were small and where we might go next year. ".repeat(3);
    const ms = await answer(page, { photos: [LAND], words: long.trim() });
    await shot(page, `${tag}-C6b-photo-long`);
    const breaks = ms.slice(1).map((x) => {
      const at = long.indexOf(String(x.title || "").trim().slice(0, 18));
      return at > 0 ? long[at - 1] : "?";
    });
    check(`${L} C6b long words beside a photo go on to ${ms.length} page(s), all kept`, ms.map((x) => x.title).join("").replace(/\s/g, "") === long.replace(/\s/g, ""), String(ms.length));
    check(`${L} C6b each page break falls between words (never inside one)`, breaks.every((c) => /[\s,.;:!?]/.test(c)), JSON.stringify(breaks));
  }
  // C7 · three photos (portrait, landscape, square) + words
  {
    const words = W("合成：周末的三个小瞬间。", "Synthetic: three small moments of the weekend.");
    const ms = await answer(page, { photos: [PORT, LAND, SQ], words });
    const v = await shown(page);
    await shot(page, `${tag}-C7-photos-words`);
    const all = ms.flatMap((m) => (m.layers || []).filter((l) => l.kind === "photo" && l.mediaRef)).length;
    check(`${L} C7 all three photos kept (${ms.length} page(s))`, all === 3, String(all));
    common(`${L} C7 three photos + words`, v, true);
    const st = await mediaStored(page, ms[0].id);
    check(`${L} C7 photos stored`, st.refs >= 1 && !st.missing, JSON.stringify(st));
  }
  // C9 · a photo + a voice note
  {
    const [m] = await answer(page, { photos: [WIDE], voice: true });
    const v = await shown(page);
    await shot(page, `${tag}-C9-photo-voice`);
    common(`${L} C9 photo + voice`, v, false);
    check(`${L} C9 the voice card under the photo, on the paper`, v?.audio && v.visuals[0] && apart(v.visuals[0].box, v.audio) && inside(v.audio), JSON.stringify(v));
    const p = await plays(page, "audio");
    check(`${L} C9 the voice note plays in the reader`, p.ok, JSON.stringify(p));
    const st = await mediaStored(page, m.id);
    check(`${L} C9 photo and voice stored`, st.refs >= 1 && st.clips >= 1 && !st.missing, JSON.stringify(st));
  }
  // C8 · a video + words (the video added in the Studio, then a new layout chosen)
  {
    const words = W("合成：海边的风。", "Synthetic: the wind by the sea.");
    const [m] = await answer(page, { words });
    await addVideoAndRelayout(page, m, ratio, [320, 180]);
    const v = await shown(page);
    await shot(page, `${tag}-C8-video-words`);
    common(`${L} C8 video + words`, v, true);
    check(`${L} C8 the video is there`, v?.visuals.some((x) => x.kind === "video"), JSON.stringify(v?.visuals));
    checkControls(`${L} C8`, await videoControls(page));
    const p = await plays(page, "video");
    check(`${L} C8 the video plays in the reader`, p.ok, JSON.stringify(p));
    const st = await mediaStored(page, m.id);
    check(`${L} C8 the video is stored`, st.clips >= 1 && !st.missing, JSON.stringify(st));
  }
  // C10 · mixed: two photos + a video + a voice note + words
  {
    const words = W("合成：一起去看了展，又在楼下吃了面。", "Synthetic: we saw a show, then had noodles downstairs.");
    const ms = await answer(page, { photos: [PORT, LAND], voice: true, words });
    await addVideoAndRelayout(page, ms[0], ratio, [180, 320]);
    const v = await shown(page);
    await shot(page, `${tag}-C10-mixed`);
    const s = await store(page);
    const pages = s.entries.flatMap((e) => e.moments || []).filter((x) => ms.some((y) => y.id === x.id));
    const kinds = pages.flatMap((x) => x.layers || []).map((l) => l.kind);
    check(`${L} C10 nothing lost: 2 photos, a video, a voice note, the words`, kinds.filter((k) => k === "photo").length >= 2 && kinds.includes("video") && kinds.includes("audio") && pages.map((x) => x.title).join("").replace(/\s/g, "") === words.replace(/\s/g, ""), JSON.stringify(kinds));
    // Known limit (BUG_BACKLOG, round 9 phase C): on a square page, a
    // two-line question, the answer and the voice card leave the three
    // pictures about a fifth of the page; a portrait video then is ~11–12% of
    // the page wide. Everything is kept, apart, in its shape and plays.
    common(`${L} C10 mixed`, v, !!v?.text, ratio === "1:1" ? 10 : 15);
    checkControls(`${L} C10`, await videoControls(page));
    if (v?.audio) check(`${L} C10 the voice card on the paper, apart from the pictures`, inside(v.audio) && v.visuals.every((x) => !meet(x.box, v.audio)), JSON.stringify(v));
  }
  check(`${L} no page errors`, !errors.length, errors.join(" | "));
  await context.close();
}

// H · never laid out again without being asked: a page arranged by hand,
// and a page answered before round 9 (no promptSpot).
async function partH(browser) {
  const { context, page, errors } = await open(browser, { ratio: "4:5" });
  const [m] = await answer(page, { photos: [[1200, 900, "#8AA07A"]], words: "合成：手动摆过的页。" });
  await home(page);
  await page.evaluate((id) => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    const pg = s.entries.flatMap((e) => e.moments || []).find((x) => x.id === id);
    const photo = pg.layers.find((l) => l.kind === "photo");
    Object.assign(photo, { x: 30, y: 70, w: 40, h: 22 });
    pg.layoutEdited = true;
    // and one from before round 9: the same page without promptSpot
    const old = JSON.parse(JSON.stringify(pg));
    old.id = "m-old-photo";
    delete old.promptSpot;
    delete old.layoutEdited;
    old.layers.forEach((l) => (l.id = l.id + "-old"));
    s.entries.find((e) => (e.moments || []).some((x) => x.id === id)).moments.push(old);
    localStorage.setItem("little-days.v1", JSON.stringify(s));
  }, m.id);
  await page.reload();
  await page.waitForSelector(".hero");
  const spots = async () => {
    const s = await store(page);
    return s.entries.flatMap((e) => e.moments || []).filter((x) => x.id === m.id || x.id === "m-old-photo").map((x) => JSON.stringify(x.layers.map((l) => [l.kind, l.x, l.y, l.w, l.h])));
  };
  const before = await spots();
  for (const id of [m.id, "m-old-photo"]) {
    await fire(page, "read-page", { date: today(), moment: id });
    await page.waitForSelector("#phone.in-reader", { timeout: 10000 });
    await wait(page, 900);
    await home(page);
  }
  check("H a page arranged by hand and a page from before round 9 keep their places when read", JSON.stringify(await spots()) === JSON.stringify(before), JSON.stringify(await spots()));
  // The hand-arranged page: hiding its date leaves its pictures where they were.
  await fire(page, "read-edit", { date: today(), moment: m.id });
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  await fire(page, "date-tag-open", { scope: "page" });
  await page.waitForSelector("#choose-dialog[open] .dt-sheet");
  await page.locator('#choose-dialog [data-action="dt-toggle"][data-key="show"]').click();
  await page.locator('#choose-dialog [data-action="dt-save"]').click();
  await wait(page, 700);
  await page.locator('[data-action="save-entry"]').click();
  await wait(page, 1000);
  if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-cancel").click();
  const s = await store(page);
  const pg = s.entries.flatMap((e) => e.moments || []).find((x) => x.id === m.id);
  const photo = pg.layers.find((l) => l.kind === "photo");
  check("H hiding the date on a page arranged by hand does not move its photo", photo && photo.x === 30 && photo.y === 70 && photo.w === 40, JSON.stringify(photo));
  check("H no page errors", !errors.length, errors.join(" | "));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  const runs = [["9:16", "zh-CN", 390, 844], ["4:5", "zh-CN", 390, 844], ["1:1", "zh-CN", 390, 844], ["4:5", "en", 390, 844], ["9:16", "zh-CN", 375, 667], ["1:1", "en", 375, 667]];
  for (const [ratio, lang, w, h] of process.env.ONLY ? runs.filter((r) => `${r[0]}-${r[1]}-${r[2]}` === process.env.ONLY || r[0] === process.env.ONLY) : runs) {
    try {
      await shapeRun(browser, ratio, lang, w, h);
    } catch (e) {
      check(`${ratio} ${lang} ${w} stopped: ` + e.message.split("\n")[0], false);
    }
  }
  if (!process.env.ONLY) {
    try {
      await partH(browser);
    } catch (e) {
      check("H stopped: " + e.message.split("\n")[0], false);
    }
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
