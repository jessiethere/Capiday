// Round 11 · EXP-HOME-STORY (Founder, 2026-12-08): Home's 今天的故事, read only.
// Chromium, an emulated phone, synthetic journals only (library photos, clips
// with a length and no bytes) — not a real iPhone.
//  S  every state (none, one line, several pages, voice only, photo, video,
//     今日灵感, long mixed zh/en words) × zh / en × 375×667 / 390 / 430:
//     the saved journal is the same before and after Home is drawn; one card
//     at most (the day's lead page) and 查看全部; the page count once; no
//     ruled lines or red margin on the card; a voice-only day shows its real
//     length and no drawn bars; a video shows its cover and ▶, never playing;
//     a 今日灵感 page shows its question above its answer; long words are cut
//     by characters with … and keep their line breaks.
//  Q  写一句 / 录一段 / 拍一张 / 更多 (each ≥ 44 pt): each opens what it says;
//     更多 holds 手绘, 视频, 补记昨天 and the other ways; the global create
//     button stays.
// SHOTS=<dir> saves a picture of each state (also on an older copy, for the
// "before": PREVIEW_URL=… OLD=1 SHOTS=… skips the checks).
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
const fs = require("fs");
const path = require("path");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const SHOTS = process.env.SHOTS || "";
const OLD = Boolean(process.env.OLD);
const ONLY = process.env.ONLY || "";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (OLD) return ok ? undefined : console.log(`(old) ${name}`);
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + String(detail).slice(0, 600) : ""}`);
  }
};
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const NOW = "2026-12-08T09:00:00.000Z";
const LONG = "合成：今天和 Captain 一起去了 riverside 的小书店，买了一本 paperback。\n下午在窗边读了三章，阳光很好，tea 有点凉了。\n晚上把喜欢的句子抄进本子里，想把这样的日子慢慢记下来，一点一点，不着急。Tomorrow, slowly again.";
const text = (id, t) => ({ id, kind: "text", text: t, x: 50, y: 50, w: 80, fontSize: 18, align: "left", scale: 1, rotation: 0 });
const title = (id, t) => ({ id: id + "-t", kind: "text", bind: "title", text: t, x: 50, y: 30, w: 80, fontSize: 20, align: "center", scale: 1, rotation: 0 });
const photo = (id, ref) => ({ id, kind: "photo", text: "", mediaRef: ref, x: 50, y: 50, w: 70, h: 50, scale: 1, rotation: 0 });
const page = (id, extra = {}) => ({ id, title: "", body: "", time: "10:20", mood: "", tags: [], media: [], collapsed: false, template: "minimal", font: "serif", bookId: "daily", visibility: "private", updatedAt: NOW, layers: [], ...extra });
const STATES = {
  none: () => [],
  one: () => [page("p1", { title: "合成：下雨天，煮了一壶茶。", layers: [title("p1", "合成：下雨天，煮了一壶茶。")] })],
  many: () => [
    page("p1", { title: "合成：早上去了河边。", layers: [title("p1", "合成：早上去了河边。"), photo("p1-ph", "photo:waves")] }),
    page("p2", { title: "合成：中午吃了面。", time: "12:30", layers: [title("p2", "合成：中午吃了面。")] }),
    page("p3", { title: "", time: "18:00", layers: [photo("p3-ph", "photo:beach-sunset"), photo("p3-ph2", "photo:cloud-sea")] }),
  ],
  voice: () => [page("v1", { media: [{ id: "c1", kind: "audio", name: "合成录音", mime: "audio/mp4", duration: 47, source: "media:none-r11" }], layers: [{ id: "a1", kind: "audio", text: "", clipId: "c1", x: 50, y: 50, w: 70, scale: 1, rotation: 0 }] })],
  photo: () => [page("ph1", { title: "合成：樱花开了。", layers: [title("ph1", "合成：樱花开了。"), photo("ph1-a", "photo:cherry-blossom"), photo("ph1-b", "photo:pink-ridges")] })],
  video: () => [page("vd1", { media: [{ id: "c2", kind: "video", name: "合成视频", mime: "video/mp4", duration: 12, source: "media:none-r11v", poster: "photo:starry-lake" }], layers: [{ id: "vl", kind: "video", text: "", clipId: "c2", x: 50, y: 50, w: 70, h: 40, scale: 1, rotation: 0 }] })],
  prompt: () => [page("pr1", { title: "合成：想念外婆做的汤。", prompt: { id: "q-r11", text: "今天有什么让你想起了家？" }, promptSpot: { y: 20, rule: 24 }, layers: [title("pr1", "合成：想念外婆做的汤。")] })],
  long: () => [page("lg1", { title: "", layers: [text("lg1-w", LONG), photo("lg1-ph", "photo:golden-field")] })],
  // Round 11 (functional QA N2): a library picture (云海) as the background is paper, not a photo
  bg: () => [page("bg1", { title: "合成：海边。", backdrop: "photo:cloud-sea", layers: [title("bg1", "合成：海边。"), photo("bg1-a", "photo:cherry-blossom")] })],
  // Round 11 (visual QA F2): a quick page (its words kept in its title) with line breaks
  quick: () => [page("qk1", { title: "合成：早上去菜市场，买了番茄和鸡蛋。\n回家做了番茄炒蛋，味道刚刚好。\n下午睡了一会儿。", promptSpot: { y: 20, rule: 24 }, layers: [title("qk1", "合成：早上去菜市场，买了番茄和鸡蛋。\n回家做了番茄炒蛋，味道刚刚好。\n下午睡了一会儿。")] })],
};
async function open(browser, { lang = "zh-CN", w = 390, h = 844, state = "one" } = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang });
  await context.addInitScript(
    ([lang]) => {
      window.webkit = window.webkit || { messageHandlers: {} };
      window.webkit.messageHandlers.littleDaysHaptics = { postMessage() {} };
      if (sessionStorage.getItem("r11h")) return;
      sessionStorage.setItem("r11h", "1");
      localStorage.setItem("little-days.language", lang);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
      localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
    },
    [lang],
  );
  const p = await context.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await p.goto(base + "/");
  await p.waitForSelector(".hero");
  await SS.touchStore(p);
  await p.evaluate(
    ([day, states, st]) => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      s.entries = s.entries.filter((e) => e.date !== day);
      if (s.drafts) delete s.drafts[day];
      // the builder, as text (it runs in the page)
      const build = new Function("s", "STATES", "st", "day", `const page=${states.page};const title=${states.title};const text=${states.text};const photo=${states.photo};const LONG=${JSON.stringify(states.LONG)};const NOW=${JSON.stringify(states.NOW)};const moments=(${states.fns[st]})();if(moments.length)s.entries.push({id:"e-"+day,date:day,title:"",body:"",mood:"",bookId:"daily",photo:"",template:"minimal",font:"serif",layers:[],media:[],fieldValues:{},isDemo:false,visibility:"private",status:"completed",updatedAt:NOW,moments});return s;`);
      localStorage.setItem("little-days.v1", JSON.stringify(build(s, null, st, day)));
    },
    [today(), { page: page.toString(), title: title.toString(), text: text.toString(), photo: photo.toString(), LONG, NOW, fns: Object.fromEntries(Object.entries(STATES).map(([k, f]) => [k, f.toString()])) }, state],
  );
  await p.reload();
  await p.waitForSelector(".hero");
  await p.waitForTimeout(500);
  return { context, page: p, errors };
}
const tag = (w, h) => `${w}x${h}`;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const sizes = [[375, 667], [390, 844], [430, 932]];
  if (!ONLY || ONLY.includes("S"))
    for (const lang of ["zh-CN", "en"])
      for (const [w, h] of sizes)
        for (const st of Object.keys(STATES)) {
          const L = `S ${lang.slice(0, 2)} ${tag(w, h)} ${st}`;
          // the full set at 390; the other widths: every state in Chinese, three in English
          if (w !== 390 && lang === "en" && !["one", "voice", "long", "quick"].includes(st)) continue;
          try {
            const { context, page: p, errors } = await open(browser, { lang, w, h, state: st });
            const before = await p.evaluate(() => localStorage.getItem("little-days.v1"));
            await p.locator(".hero").scrollIntoViewIfNeeded();
            const sec = p.locator(".v9-today").first();
            if (SHOTS) {
              fs.mkdirSync(SHOTS, { recursive: true });
              // (the bar fixed at the bottom would cover the card in a still picture)
              await p.addStyleTag({ content: "#navigation, .bottom-nav, nav.tabbar { visibility: hidden !important; }" });
              // (Home scrolls inside the app, so a tall window shows the whole section)
              await p.setViewportSize({ width: w, height: 2400 });
              await p.waitForTimeout(300);
              const box = await p.evaluate(() => {
                const a = document.querySelector(".v9-today") || document.querySelector(".v9-hero-wrap");
                const b = document.querySelector(".home-small") || a;
                const top = Math.min(a.getBoundingClientRect().top, b.getBoundingClientRect().top);
                const bottom = Math.max(a.getBoundingClientRect().bottom, b.getBoundingClientRect().bottom, document.querySelector(".home-done-acts")?.getBoundingClientRect().bottom || 0);
                return { x: 0, y: Math.max(0, top - 12), width: innerWidth, height: Math.min(2400, bottom - top + 24) };
              });
              await p.screenshot({ path: path.join(SHOTS, `${lang.slice(0, 2)}-${tag(w, h)}-${st}.png`), clip: box });
              if (st === "many" && w === 390) await p.screenshot({ path: path.join(SHOTS, `${lang.slice(0, 2)}-${tag(w, h)}-home-full.png`) });
              await p.setViewportSize({ width: w, height: h });
              await p.waitForTimeout(200);
            }
            if (!OLD) {
              const info = await p.evaluate(() => {
                const sec = document.querySelector(".v9-today");
                const card = sec?.querySelector(".ts-card");
                const all = [...document.querySelectorAll(".ts-card")].filter((c) => !c.classList.contains("ts-recent"));
                const head = sec?.querySelector(".hs-head")?.innerText || "";
                const style = card ? getComputedStyle(card) : null;
                const lined = card ? [card, ...card.querySelectorAll("*")].some((el) => /repeating-linear-gradient|linear-gradient\(.*(transparent|rgba).*\d+px/.test(getComputedStyle(el).backgroundImage) && el.getBoundingClientRect().height > 60) : false;
                const before = card ? getComputedStyle(card, "::before").backgroundImage + getComputedStyle(card, "::after").backgroundImage + getComputedStyle(card.querySelector(".ts-open") || card, "::before").backgroundImage : "";
                return {
                  cards: all.length,
                  head,
                  secText: sec?.innerText || "",
                  all: !!sec?.querySelector(".hs-head [data-action='open-day']"),
                  kind: card?.dataset.kind || "",
                  lined: lined || /repeating-linear-gradient/.test(before),
                  shadow: style?.boxShadow || "",
                  bars: card ? card.querySelectorAll(".ld-wave, .audio-wave, .ts-wave i").length : 0,
                  time: card?.querySelector(".ts-voice-time")?.innerText || "",
                  play: !!card?.querySelector(".ts-play"),
                  video: card ? card.querySelectorAll("video").length : 0,
                  q: card?.querySelector(".ts-q")?.innerText || "",
                  qr: card?.querySelector(".ts-q") ? JSON.stringify([card.querySelector(".ts-q").getBoundingClientRect(), card.querySelector(".ts-words, .ts-title")?.getBoundingClientRect(), card.querySelector(".ts-words, .ts-title")?.className]) : "",
                  qAbove: card?.querySelector(".ts-q") && card.querySelector(".ts-words, .ts-title") ? card.querySelector(".ts-q").getBoundingClientRect().bottom <= card.querySelector(".ts-words, .ts-title").getBoundingClientRect().top + 1 : null,
                  words: card?.querySelector(".ts-words")?.innerText || "",
                  wordsWs: card?.querySelector(".ts-words") ? getComputedStyle(card.querySelector(".ts-words")).whiteSpace : "",
                  wordsLines: card?.querySelector(".ts-words") ? Math.round(card.querySelector(".ts-words").getBoundingClientRect().height / parseFloat(getComputedStyle(card.querySelector(".ts-words")).lineHeight)) : 0,
                  hasTitle: !!card?.querySelector(".ts-title"),
                  wordsHtml: card?.querySelector(".ts-words")?.textContent || "",
                };
              });
              const after = await p.evaluate(() => localStorage.getItem("little-days.v1"));
              check(`${L}: Home only reads — the saved journal is byte for byte the same after drawing it`, after === before);
              if (st === "none") check(`${L}: no card on a day with nothing yet`, info.cards === 0, String(info.cards));
              else {
                check(`${L}: one card for the day (never a growing list), 查看全部 in the head`, info.cards === 1 && info.all, JSON.stringify([info.cards, info.all]));
                const n = (info.secText.match(/\d+\s*(?:页|pages?\b)/g) || []).length;
                check(`${L}: the page count appears once`, n === 1, info.secText.replace(/\n/g, " | "));
                check(`${L}: no ruled lines or red margin on the card`, !info.lined, info.shadow);
              }
              if (st === "voice") check(`${L}: voice only: its real length (0:47), no drawn bars`, /0:47/.test(info.time) && info.bars === 0, JSON.stringify(info));
              if (st === "video") check(`${L}: video: its cover and ▶, nothing playing on Home`, info.play && info.video === 0, JSON.stringify(info));
              if (st === "prompt") check(`${L}: 今日灵感: the question above the answer`, /想起了家/.test(info.q) && info.qAbove === true, JSON.stringify(info));
              if (st === "long") check(`${L}: long words: cut by characters with …, line breaks kept, never rewritten`, /…$/.test(info.wordsHtml.trim()) && info.wordsHtml.includes("\n") && LONG.startsWith(info.wordsHtml.trim().replace(/…$/, "")), JSON.stringify(info.wordsHtml));
              if (st === "quick") check(`${L}: a quick page's words: as words (not a bold two-line heading), every line break kept, all 3 lines shown`, !info.hasTitle && /pre-line|pre-wrap/.test(info.wordsWs) && (info.wordsHtml.match(/\n/g) || []).length === 2 && info.wordsLines >= 3 && info.wordsHtml.includes("下午睡了一会儿。"), JSON.stringify({ t: info.hasTitle, ws: info.wordsWs, lines: info.wordsLines, w: info.wordsHtml }));
              if (st === "prompt") check(`${L}: 今日灵感: the whole short answer is shown (not cut)`, info.wordsHtml.trim() === "合成：想念外婆做的汤。", JSON.stringify(info.wordsHtml));
              if (st !== "none" && info.kind) check(`${L}: the card's look follows the content (${info.kind})`, ({ quick: "words", one: "words", many: "photo", voice: "voice", photo: "photo-words", video: "video", prompt: "prompt", long: "photo-words", bg: "photo-words" })[st] === info.kind, info.kind);
              check(`${L}: no page errors`, !errors.length, errors.join(" | "));
            }
            await context.close();
          } catch (e) {
            check(`${L} stopped: ` + e.message.split("\n")[0], false);
          }
        }

  // ---- N · Round 11 (functional QA N2): the card's line counts the person's
  // photos only — not a library picture used as the background ----
  if (!OLD && (!ONLY || ONLY.includes("N")))
    for (const lang of ["zh-CN", "en"]) {
      try {
        const { context, page: p, errors } = await open(browser, { lang, state: "bg" });
        const line = await p.locator(".v9-today .hs-title small").first().innerText().catch(() => "");
        check(`N ${lang.slice(0, 2)}: 1 page with 1 photo on 云海 → "${line}" (the background picture not counted)`, lang === "en" ? /1 page/.test(line) && /\b1 photo\b/.test(line) : /1 页/.test(line) && /1 张照片/.test(line), line);
        check(`N ${lang.slice(0, 2)}: no page errors`, !errors.length, errors.join(" | "));
        await context.close();
      } catch (e) {
        check(`N ${lang.slice(0, 2)} stopped: ` + e.message.split("\n")[0], false);
      }
    }

  // ---- K · Round 11 (visual QA F3): with Captain on, Captain (the existing
  // art, small) sits with the card, at its foot ----
  if (!OLD && (!ONLY || ONLY.includes("K")))
    for (const lang of ["zh-CN", "en"]) {
      const L = `K ${lang.slice(0, 2)}`;
      try {
        const { context, page: p, errors } = await open(browser, { lang, state: "one" });
        await p.evaluate(() => {
          const s = JSON.parse(localStorage.getItem("little-days.v1"));
          s.keeper = { ...(s.keeper || {}), enabled: true };
          localStorage.setItem("little-days.v1", JSON.stringify(s));
        });
        await p.reload();
        await p.waitForSelector(".hero");
        await p.waitForTimeout(500);
        const c = await p.evaluate(() => {
          const card = document.querySelector(".v9-today .ts-card");
          const cap = card?.querySelector(".ts-foot .ts-captain");
          const r = cap?.getBoundingClientRect();
          const cr = card?.getBoundingClientRect();
          return { in: !!cap, w: r?.width || 0, h: r?.height || 0, inside: r && cr ? r.left >= cr.left && r.right <= cr.right && r.top >= cr.top && r.bottom <= cr.bottom : false, img: !!cap?.querySelector("img, svg") };
        });
        check(`${L}: Captain on: Captain is in the card's foot, small (≤ 48 pt), the existing art`, c.in && c.inside && c.w <= 48 && c.h <= 48 && c.img, JSON.stringify(c));
        check(`${L}: no page errors`, !errors.length, errors.join(" | "));
        await context.close();
      } catch (e) {
        check(`${L} stopped: ` + e.message.split("\n")[0], false);
      }
    }

  // ---- Q · the four quick ways ----
  if (!OLD && (!ONLY || ONLY.includes("Q")))
    for (const [w, h] of sizes)
      for (const st of ["none", "one"]) {
        const L = `Q ${tag(w, h)} ${st}`;
        try {
          const { context, page: p, errors } = await open(browser, { w, h, state: st });
          const row = await p.evaluate(() => [...document.querySelectorAll(".home-small .today-tile")].map((b) => ({ a: b.dataset.action, way: b.dataset.way || "", label: b.innerText.trim(), w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height })));
          check(`${L}: 写一句 / 录一段 / 拍一张 / 更多, in that order`, JSON.stringify(row.map((r) => r.label)) === JSON.stringify(["写一句", "录一段", "拍一张", "更多"]), JSON.stringify(row.map((r) => r.label)));
          check(`${L}: each at least 44 × 44 pt`, row.every((r) => r.w >= 44 && r.h >= 44), JSON.stringify(row.map((r) => [r.label, Math.round(r.w), Math.round(r.h)])));
          check(`${L}: no 再加一页 button repeating 拍一张 (the global create button stays)`, !(await p.locator(".home-done-acts .home-more").count()) && (await p.locator('#navigation [data-page="studio"]').count()) === 1);
          if (w === 390) {
            // 写一句
            await p.locator('.home-small [data-action="today-write"]').tap();
            await p.waitForSelector("#jot-text", { timeout: 8000 });
            check(`${L}: 写一句 opens the 写一句 sheet`, true);
            await p.locator('[data-action="jot-back"]').tap();
            await p.waitForTimeout(400);
            if (await p.locator("#confirm-dialog[open]").count()) await p.locator("#confirm-dialog[open] #confirm-ok").tap();
            await p.waitForSelector('.home-small [data-action="today-voice"]', { timeout: 8000 });
            // 录一段
            await p.locator('.home-small [data-action="today-voice"]').tap();
            await p.waitForSelector(".jot-sheet .take, #choose-dialog[open] [data-action='jot-choice-new']", { timeout: 8000 });
            if (await p.locator("#choose-dialog[open] [data-action='jot-choice-new']").count()) await p.locator("#choose-dialog[open] [data-action='jot-choice-new']").tap();
            await p.waitForSelector(".jot-sheet .take", { timeout: 8000 });
            check(`${L}: 录一段 opens 写一句 with the recorder started`, (await p.locator(".jot-sheet .take").count()) >= 1);
            await p.locator('[data-action="jot-back"]').tap();
            await p.waitForTimeout(400);
            for (let i = 0; i < 3 && (await p.locator("#confirm-dialog[open]").count()); i++) {
              await p.locator("#confirm-dialog[open] #confirm-ok").tap();
              await p.waitForTimeout(300);
            }
            await p.waitForSelector('.home-small [data-action="today-camera"]', { timeout: 8000 });
            // 拍一张
            const chooser = p.waitForEvent("filechooser", { timeout: 8000 }).then(() => true).catch(() => false);
            await p.locator('.home-small [data-action="today-camera"]').tap();
            check(`${L}: 拍一张 opens the camera / photo picker`, await chooser);
            await p.waitForTimeout(400);
            if (await p.locator("#choose-dialog[open]").count()) await p.keyboard.press("Escape");
            // 更多
            await p.locator('.home-small [data-action="quick-open"]').tap();
            await p.waitForSelector("#choose-dialog[open] .quick-sheet");
            const more = await p.locator("#choose-dialog[open] .quick-sheet").innerText();
            check(`${L}: 更多 holds 手绘, 视频, 补记昨天 and the other ways`, /手绘/.test(more) && /视频/.test(more) && /补记昨天/.test(more) && /声音|录音/.test(more), more.replace(/\n/g, " | ").slice(0, 300));
            const [bf] = await Promise.all([p.waitForSelector(".day-detail, #journal-canvas, .studio", { timeout: 8000 }).then(() => true).catch(() => false), p.locator('#choose-dialog[open] [data-action="backfill"]').tap()]);
            check(`${L}: 补记昨天 in 更多 opens yesterday`, bf);
          }
          check(`${L}: no page errors`, !errors.length, errors.join(" | "));
          await context.close();
        } catch (e) {
          check(`${L} stopped: ` + e.message.split("\n")[0], false);
        }
      }

  await browser.close();
  if (OLD) return console.log("shots only (OLD)");
  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    for (const f of failures) console.log(" - " + f);
    process.exitCode = 1;
  }
})();
