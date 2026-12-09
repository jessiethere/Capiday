// Round 11 · layout height review (2026-12-08), Chromium only — not iOS WebKit.
// The engine (app.js measureWords → reflectWordsWidths) measures an answer on
// a 1000 px "page" at line-height 1.35 and scales the height by 1.55 / 1.35;
// the reader draws it in .reflect-page at line-height 1.55 with
// text-wrap: pretty, at the phone's own page width. This probe renders the
// same words both ways, inside the app's page (its CSS and fonts), and
// compares lines and heights. Synthetic text only.
//   PREVIEW_URL=http://127.0.0.1:8080 node tools/layout-review/probe.cjs > out.json
const { chromium } = require("playwright");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";

const TEXTS = {
  zh2: "合成：今天下班走回家，路过面包店买了一个可颂，边走边吃。",
  zh3: "合成：今天去公园散步，看到湖边的树叶都黄了。回来的路上买了一杯热可可，边走边喝。风有点凉，但心情很好。",
  zhPunct: "合成：「今天」——我们去了海边；（风很大）……可是，大家都很开心！你呢？我想：明天、后天、大后天，都去。",
  zhLong: "合成：今天去公园散步，看到湖边的树叶都黄了。回来的路上买了一杯热可可，边走边喝，手终于暖和起来。路过书店时进去翻了两本旅行杂志，想起明年春天想去的海边小镇。晚上把照片整理了一下，挑了三张最喜欢的放进手帐。",
  en2: "Synthetic: walked home after work and bought a croissant, then ate it on the way.",
  en3: "Walked to the park after lunch and watched the leaves fall. The wind was cold, but I felt good on the way.",
  enSemi: "Synthetic: errands; laundry; a long phone call with grandma — then, finally, tea; extraordinarily-long-hyphenated-words; supercalifragilistic.",
  mixed: "合成：和 Lily 去 Blue Bottle 喝了 flat white，聊了 2026 年的 travel plans；她说 Kyoto 的秋天最好看。",
};
const SIZES = [14, 15, 16, 17, 18, 20];
const WIDTHS = [80, 84];
// Page widths the reader draws at (CSS px): 4:5 / 1:1 / 9:16 on 375 – 430 phones.
const PAGES = [320, 343, 358, 375, 398];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(base + "/");
  await page.waitForSelector(".hero, #navigation");
  const result = await page.evaluate(
    async ({ TEXTS, SIZES, WIDTHS, PAGES }) => {
      const lib = await (await fetch("shared/library.json")).json();
      const { fontFamily } = await import("./js/library.mjs");
      const family = fontFamily("hei", lib);
      const before = document.fonts.status;
      // Fonts not loaded yet: what the engine falls back to (Ratio.lineCount).
      const Ratio = await import("./js/page-ratio.mjs").catch(() => null);
      const host = (w, cls) => {
        const h = document.createElement("div");
        h.className = cls;
        h.style.cssText = `position:fixed;left:-5000px;top:0;width:${w}px;visibility:hidden;container-type:inline-size`;
        document.body.append(h);
        return h;
      };
      const box = (h, text, size, width, weight, extra = "") => {
        const b = document.createElement("div");
        b.className = "layer text-layer bound-text";
        b.style.cssText = `left:0;top:0;transform:none;position:absolute;width:${width}%;font-family:${family};font-size:${size / 3.2}cqw;font-weight:${weight};letter-spacing:0px;${extra}`;
        b.innerHTML = `<span class="layer-text" data-bind="title"></span>`;
        b.firstChild.textContent = text;
        h.append(b);
        return b;
      };
      const lines = (b) => {
        const r = document.createRange();
        r.selectNodeContents(b.firstChild);
        const tops = new Set([...r.getClientRects()].map((x) => Math.round(x.top)));
        return tops.size;
      };
      // Load the face first (the engine waits for it too), then measure.
      await document.fonts.load(`400 48px ${family}`, "合成 Aa").catch(() => null);
      await document.fonts.ready;
      const rows = [];
      const mHost = host(1000, "journal-canvas scrapbook-page measure-host");
      const rHosts = Object.fromEntries(PAGES.map((w) => [w, host(w, "journal-canvas scrapbook-page reflect-page")]));
      for (const [key, text] of Object.entries(TEXTS))
        for (const size of SIZES)
          for (const width of WIDTHS) {
            const weight = 400;
            const mw = width / 1.04; // the engine measures a little narrower
            const m = box(mHost, text, size, mw, weight);
            const mH = m.offsetHeight; // integer px on a 1000 px page
            const mHexact = m.getBoundingClientRect().height;
            const mLines = lines(m);
            // engine: % of page width = mH/1000*100 · then × 1.55/1.35
            const predicted = (mH / 1000) * (1.55 / 1.35); // in page widths
            const predictedExact = (mHexact / 1000) * (1.55 / 1.35);
            const lineH = (size / 320) * 1.55; // one line in page widths
            for (const w of PAGES) {
              const r = box(rHosts[w], text, size, width, weight);
              const rH = r.getBoundingClientRect().height / w; // page widths
              const rLines = lines(r);
              // the same at the engine's narrower measure, but drawn with pretty wrapping off
              const r2 = box(rHosts[w], text, size, width, weight, "text-wrap:wrap");
              const r2Lines = lines(r2);
              rows.push({ key, size, width, page: w, mLines, rLines, rLinesNoPretty: r2Lines, predicted: +predicted.toFixed(5), predictedExact: +predictedExact.toFixed(5), rendered: +rH.toFixed(5), errLines: +((rH - predicted) / lineH).toFixed(3), lh: getComputedStyle(r).lineHeight, wrap: getComputedStyle(r.firstChild).textWrap || getComputedStyle(r.firstChild).textWrapStyle || "" });
              r.remove();
              r2.remove();
            }
            m.remove();
          }
      // Fallback count (font not there): Ratio.lineCount at 0.95 of the measure.
      const fallback = [];
      if (Ratio?.lineCount)
        for (const [key, text] of Object.entries(TEXTS))
          for (const size of SIZES) {
            const em = size / 320;
            const n = String(text).split("\n").reduce((a, p) => a + Ratio.lineCount(p, (84 / 100 / em) * 0.95), 0);
            const real = rows.find((x) => x.key === key && x.size === size && x.width === 84 && x.page === 358);
            fallback.push({ key, size, counted: n, real: real?.rLines });
          }
      return { family, fontsBefore: before, rows, fallback };
    },
    { TEXTS, SIZES, WIDTHS, PAGES },
  );
  console.log(JSON.stringify(result));
  await browser.close();
})();
