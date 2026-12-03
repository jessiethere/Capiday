// V10.99 · Phone pages (9:16) for new memory books: the photos and videos are
// the page, arranged by their own shape; nothing cropped, nothing decorative
// in their way; the CAPIDAY footer is optional. Synthetic input only.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { layoutPhonePage, arrange, PHONE_RATIO } from "../Public/js/phone-layout.mjs";
import { fitPhoto, frameHeight, isFolio, PAGE_RATIO } from "../Public/js/scrapbook-layout.mjs";

const H_W = (100 * 16) / 9; // the page height in % of its width
const page = (aspects, extra = {}) => layoutPhonePage({ visuals: aspects.map((aspect, i) => ({ id: "v" + i, aspect })), time: "12月3日 星期三", ...extra });
const boxes = (r) => Object.values(r.place).filter((p) => p.h);
const cover = (r) => boxes(r).reduce((n, p) => n + p.w * p.h, 0) / 100;
const overlap = (a, b) => a.x - a.w / 2 < b.x + b.w / 2 - 0.01 && b.x - b.w / 2 < a.x + a.w / 2 - 0.01 && a.y - a.h / 2 < b.y + b.h / 2 - 0.01 && b.y - b.h / 2 < a.y + a.h / 2 - 0.01;

test("one portrait photo or video is (nearly) the whole page", () => {
  const photo = page([0.75]);
  assert.ok(cover(photo) > 60, `portrait photo covers ${cover(photo)}%`);
  assert.ok(boxes(photo)[0].w >= 94);
  const video = page([9 / 16]);
  assert.ok(cover(video) > 80, `portrait video covers ${cover(video)}%`);
});

test("two portraits side by side; two landscapes stacked", () => {
  const [a, b] = boxes(page([0.75, 0.75]));
  assert.equal(a.y, b.y, "same row");
  assert.ok(a.x < b.x);
  const [c, d] = boxes(page([1.5, 1.5]));
  assert.equal(c.x, d.x, "same column");
  assert.ok(c.y < d.y);
  assert.ok(c.w >= 94, "landscapes take the full width");
});

test("every set keeps each photo's own shape, stays on the page and never overlaps", () => {
  for (const set of [[0.75], [1.5], [0.75, 0.75], [1.5, 1.5], [0.75, 1.5], [0.75, 0.75, 0.75], [0.75, 1.5, 0.75], [1.33, 0.75, 0.75, 1.33], [1.5, 1.5, 1.5, 1.5], [0.5625, 1.78]]) {
    const r = page(set);
    const list = boxes(r);
    assert.equal(list.length, set.length);
    list.forEach((p, i) => {
      // w is % of the width, h % of the height: its shape on a 9:16 page.
      assert.ok(Math.abs((p.w / ((p.h * H_W) / 100)) - set[i]) < 0.02, `aspect kept for ${set} #${i}`);
      assert.ok(p.x - p.w / 2 >= 0.9 && p.x + p.w / 2 <= 99.1, `inside sideways ${set}`);
      assert.ok(p.y - p.h / 2 >= 5 && p.y + p.h / 2 <= 98, `inside top to bottom ${set}`);
      assert.equal(p.rotation, 0);
      assert.equal(p.frame, "bare", "no white border: the photo is the page");
    });
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) assert.ok(!overlap(list[i], list[j]), `no overlap in ${set}`);
    if (set.length >= 3) assert.ok(cover(r) > 50, `a collage of ${set.length} fills the page (${cover(r)}%)`);
  }
});

test("a small date at the top, the person's line under the photos, no footer, no stickers, a clean paper", () => {
  const r = page([0.75], { title: "海边的风，吹了一整天", audio: [{ id: "s" }] });
  const date = r.layers.find((l) => l.bind === "date" && l.dateTag);
  const title = r.layers.find((l) => l.bind === "title");
  assert.ok(date.fontSize <= 7.5 && date.y < 5, "the date is small and at the top");
  assert.ok(title.fontSize <= 16, "the line is modest, not a big headline");
  const photo = r.place.v0;
  assert.ok(title.y > photo.y + photo.h / 2, "the line sits under the photo");
  assert.ok(r.place.s.y > title.y && r.place.s.y < 100, "the voice note at the foot");
  assert.equal(r.layers.filter(isFolio).length, 0, "no CAPIDAY footer unless one is given");
  const withFolio = page([0.75], { folio: "CAPIDAY · NO. 03" }).layers.filter(isFolio);
  assert.equal(withFolio.length, 1, "V10.101: the footer layer exists (hidden by CSS unless turned on)");
  assert.ok(withFolio[0].y > 97 && withFolio[0].fontSize <= 5, "tiny, in the bottom margin");
  assert.equal(r.paper, "minimal");
  assert.equal(r.backdrop, null);
  assert.equal(r.ratio, PHONE_RATIO);
  assert.deepEqual(page([]).place, {}, "no media: nothing placed");
});

test("arrange: more rows only when they cover more; fitPhoto / frameHeight take the page's ratio", () => {
  assert.equal(arrange([1.5], 95, 160).rows.length, 1);
  assert.equal(arrange([], 95, 160).rows.length, 0);
  // Older pages: unchanged (4:5) when no ratio is given.
  assert.deepEqual(fitPhoto(1.5, 60, 40, "bare"), fitPhoto(1.5, 60, 40, "bare", PAGE_RATIO));
  const tall = frameHeight(1, 50, "bare", 9 / 16);
  assert.ok(Math.abs(tall - frameHeight(1, 50, "bare") * (9 / 16 / PAGE_RATIO)) < 0.01, "a square photo is shorter in % of a taller page");
});

test("isFolio: only the layout's own CAPIDAY / LITTLE DAYS footer, never the person's words", () => {
  assert.equal(isFolio({ kind: "text", gen: true, text: "CAPIDAY · NO. 03" }), true);
  assert.equal(isFolio({ kind: "text", gen: true, text: "LITTLE DAYS · NO. 12" }), true);
  assert.equal(isFolio({ kind: "text", text: "CAPIDAY · NO. 03" }), false, "typed by the person: kept");
  assert.equal(isFolio({ kind: "text", gen: true, bind: "title", text: "CAPIDAY · NO. 03" }), false);
  assert.equal(isFolio({ kind: "text", gen: true, text: "NO. 03 · DEC 2026" }), false, "the day spread's masthead stays");
});

test("the app: new memory books are 9:16, older pages untouched, the switch and the strings exist", () => {
  const app = fs.readFileSync(new URL("../Public/app.js", import.meta.url), "utf8");
  assert.match(app, /memory: \{ from, to, state: "draft", style, ratio: PHONE_RATIO/);
  assert.match(app, /if \(ratio === PHONE_RATIO\) m\.pageRatio = PHONE_RATIO;/);
  assert.match(app, /if \(target\.pageRatio !== PHONE_RATIO && bs\.deco !== "off"\) decorate\(/, "no stickers on a phone page");
  const canvas = fs.readFileSync(new URL("../Public/js/canvas.mjs", import.meta.url), "utf8");
  assert.match(canvas, /page\.pageRatio === "9:16" \? "ratio-916"/);
  const css = fs.readFileSync(new URL("../Public/styles.css", import.meta.url), "utf8");
  assert.match(css, /\.journal-canvas\.ratio-916 \{\s*aspect-ratio: 9 \/ 16;/);
  assert.match(css, /html:not\(\[data-folio="on"\]\) \.journal-canvas:not\(\.folio-show\) \.folio-layer/);
  const strings = JSON.parse(fs.readFileSync(new URL("../Packages/LittleDaysCore/Sources/LittleDaysCore/Resources/i18n.json", import.meta.url)));
  for (const k of ["ms.ratio", "ms.ratioPhone", "ms.ratioPaper", "reader.folio", "reader.folioNote", "reader.fullPhoto", "reader.fullVideo"]) assert.ok(strings[k]?.zh && strings[k]?.en, k);
});

test("planPages · phone: a landscape never alone where more photos follow; nothing lost; paper books unchanged", async () => {
  const M = await import("../Public/js/memory-book.mjs");
  const S = [1.5, 0.75, 1, 0.75, 1.5, 1.5];
  const items = (n) => Array.from({ length: n }, (_, i) => ({ kind: "photo", aspect: S[i % S.length], id: i }));
  for (let n = 1; n <= 40; n++)
    for (const day of [0, 1, 2]) {
      const pages = M.planPages(items(n), day, { phone: true });
      assert.deepEqual(pages.flatMap((p) => p.items.map((i) => i.id)), items(n).map((i) => i.id), `all ${n} photos, in order`);
      assert.ok(pages.every((p) => p.items.length >= 1 && p.items.length <= M.MAX_PER_PAGE));
      if (n >= 2) assert.ok(pages.every((p) => !(p.items.length === 1 && p.items[0].aspect > 1.1)), `no lone landscape (${n})`);
      if (n >= 2) assert.ok(pages[pages.length - 1].items.length >= 2 || pages[pages.length - 1].items[0].aspect < 0.9, `the day does not end on a lone landscape (${n})`);
    }
  assert.deepEqual(M.planPages(items(12), 0).map((p) => p.items.length), [1, 3, 2, 4, 2], "4:5 books: the same rhythm as before");
});
