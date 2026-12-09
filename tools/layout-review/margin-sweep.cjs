// Round 11 · layout height review (2026-12-08): Chromium, or Playwright WebKit
// with BROWSER=webkit (closer to iOS, still not an iPhone).
// How much narrower must the engine measure (app.js: `mw = width / 1.04`) so
// the reader never draws MORE lines than were measured? For each divisor,
// counts the cases where the reader draws more lines (unsafe: the words would
// run past their room) and fewer lines (wasteful: an extra line is reserved,
// which can send a short answer on to another page). Texts of every length
// near a line's end, in Chinese, English and mixed. Synthetic text only.
//   PREVIEW_URL=http://127.0.0.1:8080 node tools/layout-review/margin-sweep.cjs > out.json
const pw = require("playwright");
const engine = process.env.BROWSER === "webkit" ? pw.webkit : pw.chromium;
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const ZH = "合成：今天去公园散步，看到湖边的树叶都黄了。回来的路上买了一杯热可可，边走边喝，风有点凉，但心情很好！你呢？「明天」也去。";
const EN = "Synthetic: walked to the park after lunch and watched the leaves fall; the wind was cold, but I felt good on the way home tonight.";
const MIX = "合成：和 Lily 去 Blue Bottle 喝了 flat white，聊了 2026 年的 travel plans；她说 Kyoto 的秋天最好看。";
const texts = [];
for (let n = 8; n <= ZH.length; n++) texts.push(["zh", ZH.slice(0, n)]);
for (let n = 20; n <= EN.length; n += 3) texts.push(["en", EN.slice(0, n).trimEnd()]);
for (let n = 12; n <= MIX.length; n += 2) texts.push(["mix", MIX.slice(0, n).trimEnd()]);
const SIZES = [15, 16, 17, 18, 19, 20, 21];
const WIDTHS = [[80, 500], [84, 400]];
const PAGES = [320, 343, 358, 375, 382, 398];
const DIVS = [1.0, 1.01, 1.02, 1.03, 1.04];

(async () => {
  const browser = await engine.launch(process.env.BROWSER === "webkit" ? {} : { executablePath: process.env.CHROMIUM_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: Number(process.env.DPR || 2) });
  await page.goto(base + "/");
  await page.waitForSelector(".hero, #navigation");
  const out = await page.evaluate(
    async ({ texts, SIZES, WIDTHS, PAGES, DIVS }) => {
      const lib = await (await fetch("shared/library.json")).json();
      const { fontFamily } = await import("./js/library.mjs");
      const family = fontFamily("hei", lib);
      await document.fonts.load(`400 48px ${family}`, "合成 Aa").catch(() => null);
      await document.fonts.load(`500 48px ${family}`, "合成 Aa").catch(() => null);
      await document.fonts.ready;
      const host = (w, cls) => {
        const h = document.createElement("div");
        h.className = cls;
        h.style.cssText = `position:fixed;left:-5000px;top:0;width:${w}px;visibility:hidden;container-type:inline-size`;
        document.body.append(h);
        return h;
      };
      const box = (h, text, size, width, weight) => {
        const b = document.createElement("div");
        b.className = "layer text-layer bound-text";
        b.style.cssText = `left:0;top:0;transform:none;position:absolute;width:${width}%;font-family:${family};font-size:${size / 3.2}cqw;font-weight:${weight};letter-spacing:0px`;
        b.innerHTML = `<span class="layer-text"></span>`;
        b.firstChild.textContent = text;
        h.append(b);
        return b;
      };
      const lines = (b) => {
        const r = document.createRange();
        r.selectNodeContents(b.firstChild);
        return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size;
      };
      const mHost = host(1000, "journal-canvas scrapbook-page measure-host");
      const rHosts = Object.fromEntries(PAGES.map((w) => [w, host(w, "journal-canvas scrapbook-page reflect-page")]));
      const tally = Object.fromEntries(DIVS.map((d) => [d, { more: 0, fewer: 0, same: 0, moreCases: [] }]));
      let n = 0;
      for (const [lang, text] of texts)
        for (const size of SIZES)
          for (const [width, weight] of WIDTHS) {
            const mLines = {};
            for (const d of DIVS) {
              const m = box(mHost, text, size, width / d, weight);
              mLines[d] = lines(m);
              m.remove();
            }
            for (const w of PAGES) {
              const r = box(rHosts[w], text, size, width, weight);
              const rl = lines(r);
              r.remove();
              n++;
              for (const d of DIVS) {
                const t = tally[d];
                if (rl > mLines[d]) {
                  t.more++;
                  if (t.moreCases.length < 12) t.moreCases.push({ lang, len: [...text].length, size, width, page: w, measured: mLines[d], drawn: rl });
                } else if (rl < mLines[d]) t.fewer++;
                else t.same++;
              }
            }
          }
      return { family, cases: n, tally };
    },
    { texts, SIZES, WIDTHS, PAGES, DIVS },
  );
  console.log(JSON.stringify(out));
  await browser.close();
})();
