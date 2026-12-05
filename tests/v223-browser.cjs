// V10.117 · CAP-154 (data integrity): the PDF / picture renderer draws every
// word of a page. Chromium, synthetic data only. renderJournalCanvas is run
// on pages of many kinds with CanvasRenderingContext2D.fillText watched: all
// characters of the page's words must be drawn, each line inside the paper.
//  A · a scrapbook text box (写一句, words bound to the page name), 14 lines
//  B · a text-only page with a long name and a long body
//  C · photo + one line, a long sentence and a long note
//  D · a Quick Create caption of 120 characters
//  E · a day page with a long note
//  F · 4000 characters in one box: smaller, but all on the page
//  G · short words: drawn exactly as before (same lines, same places)
//  H · a habit card's note of several lines
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
SS(chromium);
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";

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

const sentence = (i) => `第${i}句，今天走过河边的时候，风把树叶吹得沙沙响，我停下来听了一会儿。`;
const long = (n) => Array.from({ length: n }, (_, i) => sentence(i + 1)).join("");

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".hero, #navigation", { timeout: 20000 });

  const render = (moment, opts = {}) =>
    page.evaluate(
      async ([m, o]) => {
        if (o.note) {
          const note = o.note;
          o = { ...o, growthCard: () => ({ title: "喝水", facts: "第 3 天", note }) };
        }
        const E = await import("./js/export.mjs");
        const drawn = [];
        const orig = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...a) {
          const k = this.getTransform();
          drawn.push({ t: String(t), y: k.b * x + k.d * y + k.f, size: Number(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] || 0), h: this.canvas.height });
          return orig.call(this, t, x, y, ...a);
        };
        try {
          const canvas = await E.renderJournalCanvas({ template: "minimal", moments: [], layers: [], media: [], ...m }, o);
          return { drawn, height: canvas.height };
        } finally {
          CanvasRenderingContext2D.prototype.fillText = orig;
        }
      },
      [moment, opts],
    );
  // Every character of `words` (spaces aside) is among the drawn ones, in order.
  const allDrawn = (res, words) => {
    const got = res.drawn.map((d) => d.t).join("").replace(/\s/g, "");
    const want = String(words).replace(/\s/g, "");
    return got.includes(want) ? "" : `drawn ${got.length} of ${want.length}; ends with ${JSON.stringify(got.slice(-12))}`;
  };
  const inside = (res) => res.drawn.every((d) => d.y >= 0 && d.y <= res.height);

  // A · the 写一句 long text: words bound to the page name, a narrow box.
  const nameWords = long(5);
  const a = await render({ date: "2026-12-05", title: nameWords, body: "", layoutTemplate: "scrapbook", layers: [{ id: "t1", kind: "text", text: "", bind: "title", x: 50, y: 50, w: 80, scale: 1, rotation: 0, fontSize: 16 }] }, { dayPage: false });
  check("A · a 14-line text box: every character is in the PDF", !allDrawn(a, nameWords), allDrawn(a, nameWords));
  check("A · more than 6 lines drawn (it used to stop at 6)", a.drawn.filter((d) => d.t.trim()).length > 6, String(a.drawn.length));
  check("A · every line is on the paper", inside(a));

  // B · a text-only page, long name and long words.
  const bTitle = "很长很长的名字：" + sentence(0).repeat(2);
  const bBody = long(12);
  const b = await render({ date: "2026-12-05", title: bTitle, body: bBody, layoutTemplate: "text" }, { dayPage: false });
  check("B · text page: the whole name is drawn", !allDrawn(b, bTitle), allDrawn(b, bTitle));
  check("B · text page: the whole body is drawn", !allDrawn(b, bBody), allDrawn(b, bBody));
  check("B · text page: every line is on the paper", inside(b));
  const bNoName = await render({ date: "2026-12-05", title: "", body: "一句短短的话。", layoutTemplate: "text" }, { dayPage: false });
  check("B · a text page with no name prints no placeholder name", !bNoName.drawn.some((d) => d.t.includes("今天的小美好")));

  // C · photo + one line.
  const cTitle = long(3);
  const cBody = long(2);
  const c = await render({ date: "2026-12-05", title: cTitle, body: cBody, layoutTemplate: "line" }, { dayPage: false });
  check("C · photo + one line: the whole sentence is drawn", !allDrawn(c, cTitle), allDrawn(c, cTitle));
  check("C · photo + one line: the whole note is drawn", !allDrawn(c, cBody), allDrawn(c, cBody));
  check("C · on the paper", inside(c));

  // D · Quick Create caption.
  const dTitle = long(3).slice(0, 120);
  const d = await render({ date: "2026-12-05", title: dTitle, layoutTemplate: "smart" }, { dayPage: false });
  check("D · a 120-character caption is drawn whole", !allDrawn(d, dTitle), allDrawn(d, dTitle));
  check("D · on the paper", inside(d));

  // E · a day page with a long note.
  const eBody = long(8);
  const e = await render({ date: "2026-12-05", title: "海边的一天", body: eBody }, { dayPage: true });
  check("E · day page: the whole note is drawn", !allDrawn(e, eBody), allDrawn(e, eBody));
  check("E · day page: on the paper", inside(e));

  // F · far more than a page holds.
  const fWords = long(120);
  const f = await render({ date: "2026-12-05", layoutTemplate: "scrapbook", layers: [{ id: "t1", kind: "text", text: fWords, x: 50, y: 50, w: 80, scale: 1, rotation: 0, fontSize: 16 }] }, { dayPage: false });
  check("F · 4000+ characters: all drawn", !allDrawn(f, fWords), allDrawn(f, fWords));
  check("F · smaller, and on the paper", inside(f) && f.drawn.every((x) => x.size < 54), String(f.drawn[0]?.size));

  // G · short words: as before (one line, the usual size and place).
  const g = await render({ date: "2026-12-05", layoutTemplate: "scrapbook", layers: [{ id: "t1", kind: "text", text: "早晨的咖啡", x: 50, y: 40, w: 60, scale: 1, rotation: 0, fontSize: 16 }] }, { dayPage: false });
  check("G · short words: one line at the usual size, centred on the box's point", g.drawn.length === 1 && g.drawn[0].size === 54 && Math.abs(g.drawn[0].y - 0.4 * g.height) < 1, JSON.stringify(g.drawn));
  const gText = await render({ date: "2026-12-05", title: "短名字", body: "两三句话。", layoutTemplate: "text" }, { dayPage: false });
  const ys = gText.drawn.map((x) => Math.round(x.y));
  check("G · a short text page keeps its places (910 / 1110)", ys.includes(910) && ys.includes(1110), ys.join(","));

  // H · a habit card with a long note.
  const hNote = long(4);
  const h = await render({ date: "2026-12-05", layoutTemplate: "scrapbook", layers: [{ id: "g1", kind: "growth", text: "喝水", x: 50, y: 50, w: 62, scale: 1, rotation: 0 }] }, { dayPage: false, note: hNote });
  check("H · a habit card's long note is printed whole", !allDrawn(h, hNote), allDrawn(h, hNote));

  check("no page errors", errors.length === 0, errors.join(" | "));
  await browser.close();
  console.log(`\n${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
