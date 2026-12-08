// Round 10 · phase A — the round-9 P2s (Chromium, an emulated phone; not an
// iPhone). Synthetic data only: flat-colour pictures drawn here, a canvas
// video, synthetic words.
//  L  (CAP-293) a 今日灵感 page with two photos, 4:5 and 1:1 (Chinese) and 4:5
//     (English): 排版 offers the page's own looks — 均衡 / 照片为主 / 文字为主 —
//     and not the usual templates (they put the photos over the question and
//     the answer twice). For each look: the question stays at the top, the
//     date at the bottom, nothing covers either, the answer is shown once,
//     every photo is there whole. The looks differ measurably (the photos'
//     share of the page; the answer above the photos for 文字为主). The usual
//     templates, if asked for, are refused with a notice and change nothing;
//     a look is undone by 撤销; a page arranged by hand asks first (and
//     cancelling keeps it); the look is kept when the page is laid out again
//     (the date hidden); a video on the page takes part in the look.
//  C  (CAP-297) a long answer in a 9:16 journal (two pages of words) changed
//     to 4:5: the continuation page has no time line ("— 12月7日 晚上 21:23")
//     and no sticker its first page does not have, the date tag hidden too;
//     every word kept.
const { chromium } = require("playwright");
const path = require("node:path");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
// Build 18 (the frozen copy, b02589d): its long 今日灵感 answers carry on in
// round 9's own layout, the pages that can come out under 10 pt in a new
// shape (round 10 phase D lays a new answer's every page out in the shared
// layout, which never goes under about 11 pt at 1:1).
const FROZEN = process.env.FROZEN_URL || "http://127.0.0.1:8089";
const SHOTS = process.env.SHOTS || "";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const ONLY = process.env.ONLY || "";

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
const journal = (ratio) =>
  JSON.stringify({ schemaVersion: 1, habits: [], books: [{ id: "daily", title: "合成：我的手帐", category: "Daily Life", color: "blush", cover: "🌷", coverTemplate: "magazine-jp", coverRestyled: true, visibility: "private", description: "", coverDecoration: "tulip", coverFont: "elegant", fields: [], bookStyle: {}, ...(ratio === "4:5" ? {} : { pageRatio: ratio }) }], checks: [], drafts: {}, entries: [], reflections: [], recordedDays: {} });

async function open(browser, { ratio, lang = "zh-CN", w = 390, h = 844, origin = base, data = null }) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(
    ([lang, day, data]) => {
      window.webkit = { messageHandlers: { littleDaysHaptics: { postMessage() {} } } };
      if (sessionStorage.getItem("r10a")) return;
      sessionStorage.setItem("r10a", "1");
      localStorage.setItem("little-days.language", lang);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("little-days.celebrated", day);
      localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
      localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
      localStorage.setItem("little-days.v1", data);
    },
    [lang, today(), data || journal(ratio)],
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(origin + "/");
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
              c.toBlob((b) => b.arrayBuffer().then((a) => r(Array.from(new Uint8Array(a)))), "image/png");
            }),
        ),
      ),
    sizes,
  );
const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("little-days.v1")));
const moments = (s) => s.entries.flatMap((e) => e.moments || []);
async function answer(page, { words = "", photos = [] }) {
  await home(page);
  const before = moments(await store(page)).map((m) => m.id);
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
  await page.locator('[data-action="jot-save"]').click();
  await wait(page, 600);
  if (await page.locator('#choose-dialog[open] [data-action="book-pick"]').count()) await page.locator('#choose-dialog[open] [data-action="book-pick"]').first().click();
  await page.waitForSelector("#phone.in-reader", { timeout: 12000 });
  await wait(page, 1400);
  return moments(await store(page)).filter((m) => !before.includes(m.id));
}
// The page in the Studio (canvas) or the reader, in % of the paper.
const shown = (page, where = "studio") =>
  page.evaluate((where) => {
    const canvas =
      where === "studio"
        ? document.querySelector("#journal-canvas")
        : [...document.querySelectorAll(".reader-page")]
            .find((p) => {
              const r = p.getBoundingClientRect();
              return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
            })
            ?.querySelector(".journal-canvas");
    if (!canvas) return null;
    const P = canvas.getBoundingClientRect();
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) return null;
      return { top: ((r.top - P.top) / P.height) * 100, bottom: ((r.bottom - P.top) / P.height) * 100, left: ((r.left - P.left) / P.width) * 100, right: ((r.right - P.left) / P.width) * 100, area: (r.width * r.height) / (P.width * P.height) };
    };
    const answer = [...canvas.querySelectorAll('.layer-text[data-bind="title"]')].map((e) => e.closest(".text-layer"));
    const all = [...canvas.querySelectorAll(".text-layer")].map((e) => e.innerText.trim()).filter(Boolean);
    return {
      q: box(canvas.querySelector(".canvas-prompt")),
      rule: box(canvas.querySelector(".canvas-prompt-rule")),
      answers: answer.map(box).filter(Boolean),
      answerText: answer.map((e) => e.innerText.trim()),
      texts: all,
      date: box(canvas.querySelector('.layer-text[data-bind="date"]')?.closest(".text-layer")),
      visuals: [...canvas.querySelectorAll(".photo-layer, .media-layer.video-layer")].map((el) => ({ kind: el.classList.contains("video-layer") ? "video" : "photo", ...box(el) })),
      paperText: canvas.innerText,
    };
  }, where);
const meet = (a, b) => a && b && a.left < b.right - 0.4 && b.left < a.right - 0.4 && a.top < b.bottom - 0.4 && b.top < a.bottom - 0.4;
const inside = (b) => !b || (b.top >= -0.5 && b.bottom <= 100.5 && b.left >= -0.5 && b.right <= 100.5);
const shot = async (page, name) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
// The rules every look must keep.
function safe(label, s, { visuals = 2, words }) {
  check(`${label}: the question is at the top, above everything`, s.q && s.rule && s.visuals.every((v) => v.top >= s.rule.bottom - 0.4) && s.answers.every((a) => a.top >= s.rule.bottom - 0.4), JSON.stringify({ q: s.q, rule: s.rule, v: s.visuals, a: s.answers }));
  check(`${label}: nothing covers the question`, s.visuals.every((v) => !meet(v, s.q) && !meet(v, s.rule)) && s.answers.every((a) => !meet(a, s.q)), JSON.stringify(s));
  check(`${label}: the answer is shown once`, s.answers.length === 1 && s.texts.filter((x) => x.includes(words.slice(0, 8))).length === 1, JSON.stringify(s.texts));
  check(`${label}: every photo / video is there, on the paper`, s.visuals.length === visuals && s.visuals.every(inside), JSON.stringify(s.visuals));
  check(`${label}: the answer and the pictures are apart`, s.visuals.every((v) => s.answers.every((a) => !meet(a, v))), JSON.stringify({ v: s.visuals, a: s.answers }));
  if (s.date) check(`${label}: the date is at the bottom, not covered`, s.date.top >= Math.max(...s.visuals.map((v) => v.bottom), ...s.answers.map((a) => a.bottom)) - 0.4 && s.date.bottom <= 100.5, JSON.stringify({ d: s.date, v: s.visuals, a: s.answers }));
}
// The same boxes (to a tenth of a percent of the paper).
const same = (a, b) => a.length === b.length && a.every((x, i) => ["top", "left", "bottom", "right"].every((k) => Math.abs(x[k] - b[i][k]) < 0.15));
const area = (s) => s.visuals.reduce((n, v) => n + v.area, 0);
async function openLayout(page) {
  await fire(page, "tool", { tool: "layout" });
  await wait(page, 500);
}
async function look(page, which) {
  if (!(await page.locator(`[data-action="reflect-look"][data-look="${which}"]`).count())) await openLayout(page);
  await page.locator(`[data-action="reflect-look"][data-look="${which}"]`).click();
  await wait(page, 900);
}
const editorPage = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1"));
    return s;
  });

async function looks(browser, { ratio, lang }) {
  const zh = lang === "zh-CN";
  const L = `L ${ratio} ${zh ? "zh" : "en"}`;
  const { context, page, errors } = await open(browser, { ratio, lang });
  const words = zh ? "合成：晚霞像橘子汽水，风很轻，我们走了很久。" : "Synthetic: the sunset looked like orange soda and we walked for a long time.";
  const made = await answer(page, { words, photos: [[300, 420, "#C9D7C1"], [480, 300, "#E8CFCF"]] });
  const m = made[0];
  check(`${L}: a 今日灵感 page with two photos was made (question at the top)`, made.length === 1 && m.prompt && m.promptSpot, JSON.stringify(made.map((x) => ({ p: !!x.prompt, s: x.promptSpot }))));
  await fire(page, "read-edit", { date: today(), moment: m.id });
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  await openLayout(page);
  const picker = await page.evaluate(() => ({
    looks: [...document.querySelectorAll('[data-action="reflect-look"]')].map((b) => b.dataset.look + (b.classList.contains("selected") ? "*" : "")),
    usual: document.querySelectorAll('[data-action="apply-smart"], [data-action="apply-layout"], [data-action="template-count"], [data-action="phone-variant"]').length,
    note: document.querySelector(".reflect-note")?.innerText || "",
  }));
  check(`${L}: 排版 offers 均衡 / 照片为主 / 文字为主 (均衡 chosen), not the usual templates`, picker.looks.join() === "balanced*,photo,words" && picker.usual === 0, JSON.stringify(picker));
  check(`${L}: …and says why the usual templates are not here`, zh ? /盖住问题/.test(picker.note) : /cover the question/.test(picker.note), picker.note);
  await shot(page, `cap293-${ratio.replace(":", "x")}-${zh ? "zh" : "en"}-picker`);
  const got = {};
  for (const which of ["balanced", "photo", "words"]) {
    if (which !== "balanced") await look(page, which);
    const s = await shown(page);
    got[which] = s;
    safe(`${L} ${which} (Studio)`, s, { words });
    await page.locator('[data-action="tool"][data-tool="layout"]').count();
    await shot(page, `cap293-${ratio.replace(":", "x")}-${zh ? "zh" : "en"}-${which}`);
  }
  const st = await page.evaluate(() => document.querySelectorAll('[data-action="reflect-look"].selected').length);
  check(`${L}: the photos' share differs: 照片为主 > 均衡 > 文字为主`, area(got.photo) > area(got.balanced) + 0.01 && area(got.balanced) > area(got.words) + 0.01, JSON.stringify({ photo: area(got.photo), balanced: area(got.balanced), words: area(got.words) }));
  check(`${L}: 均衡 and 照片为主 put the photos first; 文字为主 puts the answer first`, Math.max(...got.balanced.visuals.map((v) => v.bottom)) <= got.balanced.answers[0].top + 0.4 && Math.max(...got.photo.visuals.map((v) => v.bottom)) <= got.photo.answers[0].top + 0.4 && got.words.answers[0].bottom <= Math.min(...got.words.visuals.map((v) => v.top)) + 0.4, JSON.stringify({ b: got.balanced.answers, w: got.words.answers }));
  check(`${L}: the chosen look is marked (one)`, st === 1);
  // 撤销 takes the look back.
  await fire(page, "undo");
  await wait(page, 700);
  const undone = await shown(page);
  check(`${L}: 撤销 brings 照片为主 back`, Math.abs(area(undone) - area(got.photo)) < 0.01, JSON.stringify({ undone: area(undone), photo: area(got.photo) }));
  await look(page, "words");
  // The usual templates, if asked for anyway: a notice, nothing changes.
  const beforeSmart = await shown(page);
  await fire(page, "apply-smart");
  await wait(page, 700);
  const toastSmart = await page.evaluate(() => document.querySelector(".toast")?.innerText || "");
  const afterSmart = await shown(page);
  check(`${L}: 按照片形状自动排, if asked for, changes nothing and says why`, JSON.stringify(afterSmart.visuals) === JSON.stringify(beforeSmart.visuals) && JSON.stringify(afterSmart.answers) === JSON.stringify(beforeSmart.answers) && (zh ? /盖住问题/ : /cover the question/).test(toastSmart), toastSmart);
  await fire(page, "apply-layout", { count: "2", template: "grid" });
  await wait(page, 700);
  const afterGrid = await shown(page);
  check(`${L}: a usual template, if asked for, changes nothing`, JSON.stringify(afterGrid.visuals) === JSON.stringify(beforeSmart.visuals) && JSON.stringify(afterGrid.answers) === JSON.stringify(beforeSmart.answers));
  // Laid out again (the date hidden, then shown): the look is kept.
  for (let i = 0; i < 2; i++) {
    await fire(page, "date-tag-open", { scope: "page" });
    await page.waitForSelector("#choose-dialog[open] .dt-sheet");
    await page.locator('#choose-dialog [data-action="dt-toggle"][data-key="show"]').click();
    await page.locator('#choose-dialog [data-action="dt-save"]').click();
    await wait(page, 700);
    const s = await shown(page);
    safe(`${L} words, date ${i ? "shown" : "hidden"} again`, s, { words });
    check(`${L}: 文字为主 is kept when the page is laid out again (date ${i ? "shown" : "hidden"})`, s.answers[0].bottom <= Math.min(...s.visuals.map((v) => v.top)) + 0.4 && (i ? !!s.date : !s.date), JSON.stringify(s.answers));
  }
  // Saved, then in the reader: the same look, the same rules.
  await page.locator('[data-action="save-entry"]').click();
  await wait(page, 1000);
  if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-cancel").click();
  await wait(page, 500);
  const saved = moments(await store(page)).find((x) => x.id === m.id);
  check(`${L}: the look is stored (reflectLayout "words"), every photo reference kept`, saved.reflectLayout === "words" && saved.layers.filter((l) => l.kind === "photo" && l.mediaRef).length === 2, JSON.stringify({ r: saved.reflectLayout, n: saved.layers.filter((l) => l.kind === "photo").length }));
  await fire(page, "read-page", { date: today(), moment: m.id });
  await page.waitForSelector("#phone.in-reader", { timeout: 10000 });
  await wait(page, 1500);
  const r = await shown(page, "reader");
  safe(`${L} words (reader)`, r, { words });
  await shot(page, `cap293-${ratio.replace(":", "x")}-${zh ? "zh" : "en"}-reader-words`);
  // A page arranged by hand: a look asks first; 取消 keeps the page as it is.
  await fire(page, "read-edit", { date: today(), moment: m.id });
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  const v = page.locator("#journal-canvas .photo-layer").first();
  const b = await v.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 12, b.y + b.height / 2 + 8, { steps: 6 });
  await page.mouse.up();
  await wait(page, 700);
  const handMade = await shown(page);
  const edited = await page.evaluate(() => document.querySelector('[data-action="reflect-look"].selected') === null);
  await look(page, "photo");
  const asked = await page.locator("#confirm-dialog[open]").count();
  if (asked) await page.locator("#confirm-cancel").click();
  await wait(page, 600);
  const kept = await shown(page);
  check(`${L}: a page arranged by hand asks before a new look; 取消 keeps it as it was`, asked === 1 && same(kept.visuals, handMade.visuals), JSON.stringify({ asked, edited }));
  check(`E ${L}: no page errors and no system dialogs`, errors.length === 0, errors.join(" | "));
  await context.close();
}

// A video in the page takes part in the look (CAP-293: it did not).
async function withVideo(browser) {
  const L = "L 4:5 zh video";
  const { context, page, errors } = await open(browser, { ratio: "4:5", lang: "zh-CN" });
  const words = "合成：傍晚的风很轻。";
  const [m] = await answer(page, { words, photos: [[300, 420, "#C9D7C1"]] });
  await fire(page, "read-edit", { date: today(), moment: m.id });
  await page.waitForSelector("#journal-canvas");
  await wait(page, 800);
  const video = Buffer.from(
    await page.evaluate(async () => {
      const c = document.createElement("canvas");
      c.width = 320;
      c.height = 180;
      const x = c.getContext("2d");
      const s = c.captureStream(10);
      const rec = new MediaRecorder(s, { mimeType: "video/webm;codecs=vp8" });
      const ch = [];
      rec.ondataavailable = (e) => ch.push(e.data);
      const done = new Promise((r) => (rec.onstop = r));
      rec.start();
      for (let i = 0; i < 20; i++) {
        x.fillStyle = i % 2 ? "#C9D7C1" : "#E8CFCF";
        x.fillRect(0, 0, 320, 180);
        await new Promise((r) => setTimeout(r, 70));
      }
      rec.stop();
      await done;
      s.getTracks().forEach((t) => t.stop());
      return [...new Uint8Array(await new Blob(ch, { type: "video/webm" }).arrayBuffer())];
    }),
  );
  await page.locator("#video-input").setInputFiles({ name: "synthetic-walk.webm", mimeType: "video/webm", buffer: video });
  await page.waitForSelector('#journal-canvas video[src^="blob:"]', { timeout: 15000 });
  await wait(page, 1200);
  await look(page, "photo");
  if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-ok").click();
  await wait(page, 900);
  const s = await shown(page);
  safe(`${L} 照片为主`, s, { words, visuals: 2 });
  check(`${L}: the video is laid out with the photo (not left where it was dropped)`, s.visuals.some((v) => v.kind === "video") && s.visuals.every((v) => v.top >= s.rule.bottom - 0.4), JSON.stringify(s.visuals));
  await shot(page, "cap293-4x5-zh-video-photo");
  check(`E ${L}: no page errors and no system dialogs`, errors.length === 0, errors.join(" | "));
  await context.close();
}

// ---------- C · CAP-297: continuation pages ----------
async function bookStyleRatio(page, ratio) {
  if (await page.locator("#phone.in-reader").count()) await fire(page, "reader-back");
  await wait(page, 500);
  await fire(page, "nav", { page: "books" });
  await wait(page, 600);
  await page.locator('[data-action="pull-book"]').first().tap();
  await wait(page, 600);
  await page.locator('[data-action="book"]').first().tap();
  await wait(page, 800);
  await page.locator('[data-action="edit-book"]').first().tap();
  await wait(page, 800);
  await page.locator('[data-action="book-style-open"]').last().tap();
  await wait(page, 800);
  await page.locator('[data-action="bs-set"]', { hasText: ratio }).first().tap();
  await wait(page, 800);
  await page.locator('[data-action="bs-apply"]').tap();
  await wait(page, 1500);
  for (let n = 0; n < 3 && (await page.locator("#confirm-dialog[open]").count()); n++) {
    await page.locator("#confirm-ok").tap();
    await wait(page, 1500);
  }
}
async function continuation(browser, { hideDate }) {
  const L = `C 9:16 → 4:5${hideDate ? " (date hidden)" : ""}`;
  const { context, page, errors } = await open(browser, { ratio: "9:16", lang: "zh-CN" });
  if (hideDate)
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      s.books[0].bookStyle = { dateTag: { show: false } };
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    });
  if (hideDate) {
    await page.reload();
    await page.waitForSelector(".hero");
  }
  const LONG = Array.from({ length: 24 }, (_, i) => `合成第${i + 1}句：小狗在草地上转圈，晚风很轻。`).join("");
  const made = await answer(page, { words: LONG });
  check(`${L}: the long answer went on to a second page (9:16)`, made.length >= 2 && made.slice(1).every((x) => x.wordsFrom), JSON.stringify(made.map((x) => ({ id: x.id, from: x.wordsFrom }))));
  await bookStyleRatio(page, "4:5");
  const s = await store(page);
  const pages = moments(s).filter((x) => made.some((y) => y.id === x.id));
  const head = pages.find((x) => !x.wordsFrom);
  const rest = pages.filter((x) => x.wordsFrom);
  const headDeco = (head?.layers || []).some((l) => l.deco);
  check(`${L}: no continuation page has a time line (bind "time")`, rest.length >= 1 && rest.every((x) => !x.layers.some((l) => l.bind === "time")), JSON.stringify(rest.map((x) => x.layers.filter((l) => l.bind).map((l) => l.bind))));
  check(`${L}: no continuation page has a sticker its first page has not`, rest.every((x) => headDeco || !x.layers.some((l) => l.deco)), JSON.stringify(rest.map((x) => x.layers.filter((l) => l.deco).map((l) => l.kind))));
  const all = pages.map((x) => (x.layers.find((l) => l.bind === "title")?.text || "")).join("");
  check(`${L}: every word kept`, Array.from({ length: 24 }, (_, i) => `合成第${i + 1}句`).every((w) => all.includes(w)), all.length);
  // In the reader: no page shows a time line.
  await fire(page, "reader-open", { book: "daily", at: "cover" });
  await page.waitForSelector("#phone.in-reader", { timeout: 10000 });
  await wait(page, 1500);
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const r = await shown(page, "reader");
    if (r) seen.push(r.paperText.replace(/\s+/g, " "));
    const next = page.locator('[data-action="flip"]').nth(1);
    if (!(await next.isEnabled().catch(() => false))) break;
    await next.dispatchEvent("click");
    await wait(page, 1000);
  }
  check(`${L}: the reader shows no "— 12月7日 晚上 21:23" time line on any page`, seen.length >= 2 && seen.every((t) => !/—\s*\d+月\d+日/.test(t)), JSON.stringify(seen.map((t) => t.slice(0, 60))));
  await shot(page, `cap297-${hideDate ? "hidden" : "shown"}`);
  check(`E ${L}: no page errors and no system dialogs`, errors.length === 0, errors.join(" | "));
  await context.close();
}

// ---------- R · CAP-285 / 295 / 296: the three ways for a page too small in a new shape ----------
const LONG45 = "合成：今天下午在公园散步的时候，看到一只小狗一直追着自己的尾巴转圈，转了好几圈之后自己晕倒在草地上，旁边的小朋友笑得前仰后合，我也忍不住笑出了声。".repeat(9); // about 630 characters (CAP-295: about 600)
const bookPages = (s) => s.entries.flatMap((e) => (e.moments || []).map((m) => ({ date: e.date, m })));
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const same2 = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
const words = (s) => bookPages(s).map((p) => p.m.title || "").join("").replace(/\s/g, "");
async function sheetTo(page, ratio) {
  if (await page.locator("#phone.in-reader").count()) await fire(page, "reader-back");
  await wait(page, 400);
  await fire(page, "book-style-open", { book: "daily" });
  await page.waitForSelector("#choose-dialog[open] .bs-sheet");
  await page.locator('[data-action="bs-set"][data-key="ratio"]', { hasText: ratio }).first().click();
  await wait(page, 900);
  if (await page.locator('[data-action="bs-unsafe-next"]').count()) await page.locator('[data-action="bs-unsafe-next"]').click();
  await wait(page, 700);
}
async function choose(page, v) {
  await page.locator(`[data-action="bs-ratio-choice"][data-value="${v}"]`).click();
  await wait(page, 900);
  return (await page.locator(".bs-plan").innerText().catch(() => "")).trim();
}
async function apply(page, { twice = false } = {}) {
  if (twice)
    await page.evaluate(() => {
      const b = document.querySelector('[data-action="bs-apply"]');
      b.click();
      b.click();
    });
  else await page.locator('[data-action="bs-apply"]').click();
  await wait(page, 900);
  let asked = 0;
  for (let n = 0; n < 3 && (await page.locator("#confirm-dialog[open]").count()); n++) {
    asked++;
    await page.locator("#confirm-ok").click();
    await wait(page, 1500);
  }
  return asked;
}
// Each page in the reader: its words on the paper, not over the date line.
async function readerSafe(page) {
  await fire(page, "reader-open", { book: "daily", at: "cover" });
  await page.waitForSelector("#phone.in-reader", { timeout: 10000 });
  await wait(page, 1200);
  const out = [];
  for (let i = 0; i < 14; i++) {
    const next = page.locator('[data-action="flip"]').nth(1);
    if (!(await next.isEnabled().catch(() => false))) break;
    await next.dispatchEvent("click");
    await wait(page, 900);
    out.push(
      await page.evaluate(() => {
        const paper = [...document.querySelectorAll(".reader-page")].find((p) => {
          const r = p.getBoundingClientRect();
          return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
        });
        if (!paper) return null;
        const P = paper.getBoundingClientRect();
        const ws = [...paper.querySelectorAll(".layer.text-layer")].filter((e) => e.innerText.trim() && !e.closest(".folio-layer") && !e.querySelector('[data-bind="date"]'));
        const dateEl = paper.querySelector('[data-bind="date"]');
        const D = dateEl && dateEl.innerText.trim() ? dateEl.getBoundingClientRect() : null;
        const bad = ws.filter((e) => {
          const r = e.getBoundingClientRect();
          const t = e.querySelector(".layer-text") || e;
          const over = D && [...t.getClientRects()].some((q) => q.width > 0 && q.bottom > D.top + 1 && q.top < D.bottom - 1);
          return r.bottom > P.bottom + 1 || r.top < P.top - 1 || e.scrollHeight > e.clientHeight + 2 || over;
        });
        return { bad: bad.map((e) => e.innerText.slice(0, 10)), px: ws.map((e) => parseFloat(getComputedStyle(e.querySelector(".layer-text") || e).fontSize)) };
      }),
    );
  }
  await fire(page, "reader-back");
  await wait(page, 500);
  return out.filter(Boolean);
}
// The long answer written in Build 18, then this build opened on that journal.
async function oldLongAnswer(browser) {
  const old = await open(browser, { ratio: "9:16", origin: FROZEN });
  await answer(old.page, { words: LONG45 });
  const data = await old.page.evaluate(() => localStorage.getItem("little-days.v1"));
  await old.context.close();
  return open(browser, { ratio: "9:16", data });
}
async function ratioChoices(browser) {
  const R = "R 9:16 → 1:1 (long answer)";
  if (process.env.DBG) {
    const { context, page } = await open(browser, { ratio: "9:16" });
    await answer(page, { words: LONG45 });
    await sheetTo(page, "1:1");
    console.log(await page.evaluate(() => ({ pressed: [...document.querySelectorAll('[data-key="ratio"]')].map((b) => b.innerText + b.getAttribute("aria-pressed")), notes: document.querySelector(".bs-sheet")?.innerText.slice(0, 1500) })));
    await shot(page, "dbg-sheet");
    await context.close();
    return;
  }
  // R1 · 自动优化: more pages, every word, readable; 撤销 gives every page back exactly.
  if (!process.env.R4) {
    const { context, page, errors } = await oldLongAnswer(browser);
    const s0 = await store(page);
    const n0 = bookPages(s0).length;
    await sheetTo(page, "1:1");
    const keepPlan = await choose(page, "keep");
    const autoPlan = await choose(page, "auto");
    const hasFit = (await page.locator('[data-action="bs-ratio-choice"][data-value="fit"]').count()) === 1;
    const fitPlan = hasFit ? await choose(page, "fit") : "";
    await choose(page, "auto");
    check(`${R}: each way says what it does, before 应用 (three different plans)`, /保持原排版/.test(keepPlan) && /页变成/.test(autoPlan) && /不小于约 \d+ pt/.test(autoPlan) && (!hasFit || /手动调整/.test(fitPlan)) && new Set([keepPlan, autoPlan, fitPlan].filter(Boolean)).size === (hasFit ? 3 : 2), JSON.stringify({ keepPlan, autoPlan, fitPlan }));
    const pagesSaid = Number((/变成 (\d+) 页/.exec(autoPlan) || [])[1] || 0);
    await shot(page, "cap295-sheet-auto");
    await apply(page);
    const s1 = await store(page);
    const p1 = bookPages(s1);
    check(`${R}: 自动优化 adds pages (${n0} → ${p1.length}) instead of leaving the page as it was`, p1.length > n0, `${n0} → ${p1.length}`);
    check(`${R}: every word kept, in order`, words(s1) === words(s0));
    const heads = p1.filter((p) => p.m.pageRatio === "1:1");
    const fs = (p) => {
      const l = p.m.layers.find((x) => x.bind === "title");
      return (Number(l?.fontSize) || 0) * (Number(l?.scale) || 1);
    };
    // The page 自动优化 changed (the one the new pages carry on from) and the new pages.
    const ids0 = new Set(bookPages(s0).map((p) => p.m.id));
    const added = p1.filter((p) => !ids0.has(p.m.id));
    const chosenId = added[0]?.m.wordsFrom;
    const autoPages = p1.filter((p) => p.m.id === chosenId || added.includes(p));
    check(`${R}: 自动优化 does not make the words smaller: ≥ 15 on a question's page, ≥ 12 otherwise (${autoPages.map(fs).join(", ")})`, autoPages.length >= 2 && autoPages.every((p) => fs(p) >= (p.m.promptSpot ? 15 : 12)), JSON.stringify(p1.map((p) => [p.m.id.slice(0, 4), p.m.pageRatio, fs(p)])));
    check(`${R}: as many pages as the preview said (${pagesSaid})`, pagesSaid === autoPages.length, `${pagesSaid} said, ${autoPages.length} made`);
    check(`${R}: the new pages carry on the words (wordsFrom chain), with no time line`, p1.filter((p) => p.m.wordsFrom).every((p) => !p.m.layers.some((l) => l.bind === "time")) && heads.length >= 2);
    const shownPages = await readerSafe(page);
    check(`${R}: in the reader no page's words leave the paper or cover the date`, shownPages.length >= p1.length && shownPages.every((p) => !p.bad.length), JSON.stringify(shownPages));
    await shot(page, "cap295-after-auto");
    // 撤销: back exactly (byte-identical pages), the added pages gone.
    await fire(page, "bs-undo");
    await wait(page, 900);
    const s2 = await store(page);
    const byId = (s) => Object.fromEntries(bookPages(s).map((p) => [p.m.id, p.m]));
    check(`${R}: 撤销 gives every page back exactly and removes the added pages`, bookPages(s2).length === n0 && same2(byId(s2), byId(s0)), `${bookPages(s2).length} pages`);
    check(`E ${R} (auto): no page errors`, !errors.length, errors.join(" | "));
    await context.close();
  }
  // R2 · 保持原排版: the page is not changed at all.
  if (!process.env.R4) {
    const { context, page, errors } = await oldLongAnswer(browser);
    const s0 = await store(page);
    await sheetTo(page, "1:1");
    await choose(page, "keep");
    await apply(page);
    const s1 = await store(page);
    const kept = bookPages(s1).filter((p) => p.m.pageRatio === "9:16");
    const was = Object.fromEntries(bookPages(s0).map((p) => [p.m.id, p.m]));
    check(`R 保持原排版: the page stays exactly as it was (same shape, same words), no page added`, kept.length >= 1 && kept.every((p) => same2(p.m, was[p.m.id])) && bookPages(s1).length === bookPages(s0).length, `${kept.length} kept`);
    check(`E R keep: no page errors`, !errors.length, errors.join(" | "));
    await context.close();
  }
  // R3 · 手动调整: scaled and opened in the editor, with 撤销 offered there; 撤销 is exact.
  if (!process.env.R4) {
    const { context, page, errors } = await oldLongAnswer(browser);
    const s0 = await store(page);
    await sheetTo(page, "1:1");
    if (await page.locator('[data-action="bs-ratio-choice"][data-value="fit"]').count()) {
      await choose(page, "fit");
      await apply(page);
      const opened = await page.locator("#journal-canvas").count();
      const undoInToast = await page.locator('.toast [data-action="bs-undo"]').count();
      const s1 = await store(page);
      check("R 手动调整: the page is scaled into 1:1 (no page added) and opened to adjust by hand", opened === 1 && bookPages(s1).some((p) => p.m.pageRatio === "1:1") && bookPages(s1).length === bookPages(s0).length);
      check("R 手动调整: 撤销 is offered there (the confirm said 应用后可以撤销)", undoInToast === 1);
      await page.locator('.toast [data-action="bs-undo"]').click();
      await wait(page, 900);
      const s2 = await store(page);
      const byId = (s) => Object.fromEntries(bookPages(s).map((p) => [p.m.id, p.m]));
      check("R 手动调整 → 撤销: every page back exactly", same2(byId(s2), byId(s0)), JSON.stringify(bookPages(s2).map((p) => p.m.pageRatio)));
    } else check("R 手动调整: offered for this page (hard tier)", false, "no fit choice: the tier was not hard");
    check(`E R fit: no page errors`, !errors.length, errors.join(" | "));
    await context.close();
  }
  // R5 · CAP-285: words the person added (a text box of their own) are never left on a photo by 自动优化.
  if (!process.env.R4 || process.env.R5) {
    const { context, page, errors } = await open(browser, { ratio: "9:16" });
    const [m] = await answer(page, { words: LONG45.slice(0, 150), photos: [[420, 300, "#C9D7C1"]] });
    // The person's own line (not on the photo), and the page arranged by hand.
    await page.evaluate((id) => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const mm = s.entries.flatMap((e) => e.moments).find((x) => x.id === id);
      const w = mm.layers.find((l) => l.bind === "title");
      // Arranged by hand: the photo low on the page, their line where a new
      // 1:1 layout puts the photo (under the question).
      const ph = mm.layers.find((l) => l.kind === "photo");
      ph.y = 78;
      w.y = 55;
      mm.layers.push({ id: "own-line", kind: "text", text: "合成：我自己加的一行字", x: 50, y: 37, w: 70, fontSize: 9, fontId: "hei", weight: 400, align: "center", scale: 1, rotation: 0, color: "#2F2A26" });
      for (const l of mm.layers) if (l.bind === "title") l.fontSize = 10;
      mm.layoutEdited = true;
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    }, m.id);
    await page.reload();
    await page.waitForSelector(".hero");
    const onPhoto = async (id) =>
      page.evaluate((id) => {
        const s = JSON.parse(localStorage.getItem("little-days.v1"));
        const mm = s.entries.flatMap((e) => e.moments).find((x) => x.id === id);
        const own = mm.layers.find((l) => l.id === "own-line");
        const ph = mm.layers.find((l) => l.kind === "photo");
        const h = 2.2; // one line of 9-point words, in % of the page (generous)
        return { own: own && { y: own.y }, photo: ph && { y: ph.y, h: ph.h }, on: !!(own && ph && Math.abs(own.y - ph.y) < h + (ph.h * (ph.scale || 1)) / 2) };
      }, id);
    const before = await onPhoto(m.id);
    await sheetTo(page, "1:1");
    const choices = await page.locator('[data-action="bs-ratio-choice"]').count();
    if (choices) {
      const plan = await choose(page, "auto");
      await shot(page, "cap285-sheet-auto");
      await apply(page);
      const after = await onPhoto(m.id);
      // …and as drawn in the reader: their line's box and the photo's.
      await fire(page, "read-page", { date: today(), moment: m.id });
      await page.waitForSelector("#phone.in-reader", { timeout: 10000 });
      await wait(page, 1200);
      const drawn = await page.evaluate(() => {
        const paper = [...document.querySelectorAll(".reader-page")].find((p) => {
          const r = p.getBoundingClientRect();
          return r.width > 0 && r.left >= -2 && r.left < innerWidth / 2;
        });
        const own = [...(paper?.querySelectorAll(".text-layer") || [])].find((e) => e.innerText.includes("我自己加的"));
        const ph = paper?.querySelector(".photo-layer");
        if (!own || !ph) return { found: false };
        const a = (own.querySelector(".layer-text") || own).getBoundingClientRect();
        const meets = (el) => {
          if (!el) return false;
          const b = el.getBoundingClientRect();
          return b.height > 0 && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        };
        const answer = paper.querySelector('.layer-text[data-bind="title"]');
        const date = paper.querySelector('.layer-text[data-bind="date"]');
        return { found: true, meet: meets(ph), question: meets(paper.querySelector(".canvas-prompt")) || meets(paper.querySelector(".canvas-prompt-rule")), others: meets(answer) || meets(date), own: [a.top, a.bottom], photo: [ph.getBoundingClientRect().top, ph.getBoundingClientRect().bottom] };
      });
      await shot(page, "cap285-reader-after");
      // Judged as drawn (the stored numbers only estimate a line's height).
      after.on = !drawn.found || drawn.meet || drawn.question || drawn.others;
      after.drawn = drawn;
      if (process.env.DBG285) console.log("CAP285", JSON.stringify({ before, after }));
      check("R CAP-285: the person's own line was not on the photo before (set-up)", before.own && !before.on, JSON.stringify(before));
      check("R CAP-285: after 自动优化 their own line is not on the photo, the question, the answer or the date (moved, and the preview said so)", !after.on && /你自己加的/.test(plan), JSON.stringify({ after, plan }));
    } else check("R CAP-285: the page asks what to do (hard tier) — set-up", false, "no choices");
    check(`E R own words: no page errors`, !errors.length, errors.join(" | "));
    await context.close();
  }
  // R4 · a page changed after the change of style keeps its changes; a double tap applies once.
  {
    const { context, page, errors } = await oldLongAnswer(browser);
    const s0 = await store(page);
    await sheetTo(page, "1:1");
    await choose(page, "auto");
    const asked = await apply(page, { twice: true });
    const s1 = await store(page);
    check("R a double tap on 应用 applies once (one confirm, the pages added once)", asked === 1 && new Set(bookPages(s1).map((p) => p.m.id)).size === bookPages(s1).length, `asked ${asked}`);
    // Change the first page afterwards (its date hidden), then 撤销.
    const head = bookPages(s1).find((p) => p.m.promptSpot);
    await fire(page, "read-edit", { date: today(), moment: head.m.id });
    await page.waitForSelector("#journal-canvas");
    await wait(page, 700);
    await fire(page, "date-tag-open", { scope: "page" });
    await page.waitForSelector("#choose-dialog[open] .dt-sheet");
    await page.locator('#choose-dialog [data-action="dt-toggle"][data-key="show"]').click();
    await page.locator('#choose-dialog [data-action="dt-save"]').click();
    await wait(page, 700);
    await page.locator('[data-action="save-entry"]').click();
    await wait(page, 1000);
    if (await page.locator("#confirm-dialog[open]").count()) await page.locator("#confirm-cancel").click();
    // 撤销 at once, the editor still open on that day (its copy of the day is
    // written first): the harsher order (it lost words before the fix).
    await wait(page, 300);
    const edited = (await store(page)).entries.flatMap((e) => e.moments).find((m) => m.id === head.m.id);
    await fire(page, "bs-undo");
    await wait(page, 900);
    const toastText = await page.locator(".toast").innerText().catch(() => "");
    const s2 = await store(page);
    const after = s2.entries.flatMap((e) => e.moments).find((m) => m.id === head.m.id);
    check("R 撤销 after a later change: that page keeps the change (not overwritten), and says so", same2(after, edited) && /保留了你的修改/.test(toastText), toastText + " " + JSON.stringify(Object.keys({ ...after, ...edited }).filter((k) => JSON.stringify(canon(after[k])) !== JSON.stringify(canon(edited[k]))).map((k) => [k, JSON.stringify(edited[k])?.slice(0, 200), JSON.stringify(after[k])?.slice(0, 200)])));
    check("R …every word still there", words(s2) === words(s0), JSON.stringify({ s0: bookPages(s0).map((p) => [p.m.id, p.m.pageRatio, (p.m.title || "").length, p.m.wordsFrom || ""]), s1: bookPages(s1).map((p) => [p.m.id, p.m.pageRatio, (p.m.title || "").length, p.m.wordsFrom || ""]), s2: bookPages(s2).map((p) => [p.m.id, p.m.pageRatio, (p.m.title || "").length, p.m.wordsFrom || ""]), drafts: Object.keys(s2.drafts || {}) }));
    check(`E R later edit: no page errors`, !errors.length, errors.join(" | "));
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  try {
    if (!ONLY || ONLY === "L") {
      await looks(browser, { ratio: "4:5", lang: "zh-CN" });
      await looks(browser, { ratio: "1:1", lang: "zh-CN" });
      await looks(browser, { ratio: "4:5", lang: "en" });
      await withVideo(browser);
    }
    if (!ONLY || ONLY === "R") await ratioChoices(browser);
    if (!ONLY || ONLY === "C") {
      await continuation(browser, { hideDate: false });
      await continuation(browser, { hideDate: true });
    }
  } catch (e) {
    failures.push("crash");
    console.log(e.stack || e);
  }
  await browser.close();
  console.log(`\nr10-phaseA: ${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
