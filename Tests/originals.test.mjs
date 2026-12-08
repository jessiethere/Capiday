// Round 11 · Capiday Originals / 开铺原创纸品: the 12 papers, their safe areas
// and the fitting of the App's own layouts (Public/js/originals.mjs).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import * as O from "../Public/js/originals.mjs";

const R = new URL("../Packages/LittleDaysCore/Sources/LittleDaysCore/Resources/", import.meta.url);
const library = JSON.parse(readFileSync(new URL("library.json", R)));
const PUB = new URL("../Public/", import.meta.url);
const ASPECTS = { "9:16": 9 / 16, "4:5": 0.8, "1:1": 1 };
const IDS = ["sig-cream", "sig-letter", "sig-stamp", "sig-frame", "cap-yarn", "cap-reading", "cap-peek", "cap-night", "sea-spring", "sea-summer", "sea-autumn", "sea-winter"];

test("12 papers in three series of four, in the catalogue with the same ids", () => {
  assert.deepEqual(O.ORIGINALS.map((p) => p.id), IDS);
  assert.deepEqual(O.SERIES.map((s) => s.id), ["signature", "captain", "seasons"]);
  for (const s of O.SERIES) assert.equal(O.ORIGINALS.filter((p) => p.series === s.id).length, 4, s.id);
  // the catalogue lists each one (backdrop "scene:orig-<id>") in its series' collection, never retired
  for (const p of O.ORIGINALS) {
    const scene = library.scenes.find((s) => s.id === `orig-${p.id}`);
    assert.ok(scene, p.id);
    assert.equal(scene.collection, `orig-${p.series}`);
    assert.ok(!scene.retired && scene.nameZh && scene.nameEn);
    assert.ok(existsSync(new URL(`Scenes/${scene.file}`, R)), scene.file);
  }
  assert.equal(O.originalRef(O.ORIGINALS[4]), "scene:orig-cap-yarn");
});

test("a page's backdrop names its paper; anything else is not an Original", () => {
  assert.equal(O.originalOf("scene:orig-cap-yarn")?.id, "cap-yarn");
  assert.equal(O.originalOf("scene:orig-sea-winter")?.id, "sea-winter");
  for (const other of ["", null, undefined, "scene:color-peach", "photo:latte-art", "scene:orig-", "scene:orig-unknown", "media:abc", "orig-cap-yarn"]) assert.equal(O.originalOf(other), null, String(other));
  assert.equal(O.isOriginal("scene:orig-sig-cream"), true);
  assert.equal(O.isOriginal("scene:color-peach"), false);
});

test("every piece of art is bundled, small and named in the notice", () => {
  const notice = readFileSync(new URL("Scenes/Capiday-Originals.txt", R), "utf8");
  let total = 0;
  const used = new Set(O.ORIGINALS.flatMap((p) => p.decos.map((d) => d.art)));
  for (const art of used) {
    const src = O.ART[art].src;
    assert.ok(!/^(https?:)?\/\//.test(src), src);
    const file = new URL(src, PUB);
    assert.ok(existsSync(file), src);
    if (src.startsWith("originals/")) {
      total += statSync(file).size;
      assert.ok(notice.includes(src.split("/").pop()), `${src} in the notice`);
    }
  }
  total += statSync(new URL(O.FIBRE.src, PUB)).size;
  assert.ok(total < 900_000, `Round 11 art ${total} bytes`);
  assert.match(notice, /No downloaded image/);
  assert.match(notice, /tools\/make_originals_art\.py/);
});

test("safe areas: centred, inside the page, clear of every decoration", () => {
  for (const p of O.ORIGINALS)
    for (const [name, aspect] of Object.entries(ASPECTS)) {
      const s = O.safeArea(p, aspect);
      const where = `${p.id} ${name}`;
      assert.ok(s.l >= 8 && s.r <= 92 && s.t >= 6 && s.b <= 94, where);
      assert.equal(Math.round((s.l + s.r) * 100), 10000, `${where} centred`);
      // room for a page's content: at least 60 % of the height, 80 % of the width
      assert.ok(s.b - s.t >= 52 && s.r - s.l >= 80, `${where} ${JSON.stringify(s)}`);
      const H = O.pageHeight(aspect);
      for (const z of O.keepClear(p, H)) {
        const zb = { l: (z.x / 1080) * 100, r: ((z.x + z.w) / 1080) * 100, t: (z.y / H) * 100, b: ((z.y + z.h) / H) * 100 };
        const meets = s.l < zb.r && s.r > zb.l && s.t < zb.b && s.b > zb.t;
        assert.ok(!meets, `${where}: safe ${JSON.stringify(s)} meets ${JSON.stringify(zb)}`);
      }
    }
});

test("the decorations stay inside the page; Captain and the corners are smaller on a square page", () => {
  for (const p of O.ORIGINALS)
    for (const aspect of Object.values(ASPECTS)) {
      const H = O.pageHeight(aspect);
      for (const b of O.decoBoxes(p, H)) {
        assert.ok(b.x >= 0 && b.x + b.w <= 1080.01, p.id);
        // the peeking Captain may leave the bottom edge a little (12 px), as drawn
        assert.ok(b.y >= 0 && b.y + b.h <= H + 12.01, `${p.id} ${aspect}`);
      }
    }
  const yarn = O.ORIGINALS.find((p) => p.id === "cap-yarn");
  assert.equal(O.decoBoxes(yarn, 1920)[0].w, 300);
  assert.equal(O.decoBoxes(yarn, 1080)[0].w, 240);
  const winter = O.ORIGINALS.find((p) => p.id === "sea-winter");
  // winter's falling snow is a pattern; only the snow bank is kept clear
  const keep = O.keepClear(winter, 1080);
  assert.equal(keep.length, 1);
  assert.ok(keep[0].y > 1080 - 0.5 * 300 && Math.abs(keep[0].y + keep[0].h - 1080) < 0.01, JSON.stringify(keep));
  // the letterhead rule and the frame are kept clear too
  assert.equal(O.keepClear(O.ORIGINALS.find((p) => p.id === "sig-letter"), 1350).length, 2);
  assert.equal(O.keepClear(O.ORIGINALS.find((p) => p.id === "sig-frame"), 1350).length, 5);
});

test("fitting the App's layout: moved (and smaller only if it must be) into the safe area, as one", () => {
  const paper = O.ORIGINALS.find((p) => p.id === "cap-yarn");
  const aspect = 0.8;
  const safe = O.safeArea(paper, aspect);
  const page = {
    layers: [
      { id: "p", kind: "photo", mediaRef: "m1", x: 50, y: 60, w: 84, h: 40, scale: 1 },
      { id: "t", kind: "text", text: "合成", x: 50, y: 88, w: 70, scale: 1 },
      { id: "f", kind: "text", text: "CAPIDAY · NO. 08", x: 66, y: 98.8, w: 50, scale: 0.8, folio: true },
    ],
  };
  const measure = () => 0.05; // words: 5 % of the width tall
  const skip = (l) => l.folio;
  assert.equal(O.overDecorations(page.layers, paper, aspect, measure, skip), true);
  const before = structuredClone(page);
  const s = O.fitIntoSafe(page, paper, aspect, measure, skip);
  assert.ok(s <= 1);
  const box = O.contentBox(page.layers, aspect, measure, skip);
  assert.ok(box.t >= safe.t - 0.02 && box.b <= safe.b + 0.02 && box.l >= safe.l - 0.02 && box.r <= safe.r + 0.02, JSON.stringify({ box, safe }));
  assert.equal(O.overDecorations(page.layers, paper, aspect, measure, skip), false);
  // the footer is not part of the composition; nothing else is added or removed
  assert.deepEqual(page.layers[2], before.layers[2]);
  assert.deepEqual(page.layers.map((l) => l.id), ["p", "t", "f"]);
  // the photo keeps its shape; the words their width
  assert.ok(Math.abs(page.layers[0].w / page.layers[0].h - 84 / 40) < 0.01);
  // already inside: untouched
  const inside = { layers: [{ id: "t", kind: "text", text: "合成", x: 50, y: 40, w: 60, scale: 1 }] };
  const copy = structuredClone(inside);
  assert.equal(O.fitIntoSafe(inside, paper, aspect, measure), 1);
  assert.deepEqual(inside, copy);
  // not an Original: nothing happens
  assert.equal(O.fitIntoSafe(structuredClone(before), null, aspect), 1);
});

test("the paper on screen: one element behind the content, the art from the bundle", () => {
  for (const p of O.ORIGINALS) {
    const html = O.paperHTML(p, 0.8);
    assert.match(html, new RegExp(`^<div class="orig-paper" data-paper="${p.id}" aria-hidden="true"`));
    assert.equal((html.match(/<img /g) || []).length, p.decos.length, p.id);
    assert.ok(!/https?:/.test(html));
  }
});

test("the date line keeps its usual place only where the paper's art leaves it clear", () => {
  const at = (id, aspect) => O.clearAt(O.ORIGINALS.find((p) => p.id === id), aspect, { l: 31, r: 69, t: 90.8, b: 95.2 });
  // corner art (the seasons' corners, the small seal): the centred date is clear
  for (const id of ["sea-spring", "sea-summer", "sea-autumn", "sig-cream", "sig-letter"]) assert.equal(at(id, 1), true, id);
  // art at the bottom centre (sleeping Captain, the frame's mark, the snow bank, the frame itself)
  for (const id of ["cap-night", "sig-frame", "sea-winter"]) assert.equal(at(id, 0.8), false, id);
  // a box in the middle of any paper is clear
  for (const p of O.ORIGINALS) assert.equal(O.clearAt(p, 0.8, { l: 40, r: 60, t: 45, b: 55 }), true, p.id);
});
