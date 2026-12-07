// Round 6 (2026-12-06) · unit checks.
//  CAP-165 · Non-destructive Layout: a hand-arranged page changed to another
//  shape, edited there, and changed back gets its original design back for
//  everything that was not touched; what was moved is mapped back by the
//  inverse fit (never shrinking round after round), and stays on the paper.
import test from "node:test";
import assert from "node:assert/strict";
import * as Ratio from "../Public/js/page-ratio.mjs";

const page = () => ({
  id: "p",
  layoutTemplate: "scrapbook",
  layoutEdited: true,
  layers: [
    { id: "a", kind: "photo", x: 30, y: 20, w: 50, h: 30, scale: 1 },
    { id: "b", kind: "photo", x: 70, y: 70, w: 40, h: 26, scale: 1 },
    { id: "t", kind: "text", text: "手写的一句话", x: 50, y: 90, w: 70, scale: 1 },
  ],
});
const places = (p) => JSON.stringify(p.layers.map((l) => [l.id, l.x, l.y, l.w, l.h, l.scale]));
const near = (a, b, d = 0.05) => Math.abs(a - b) <= d;

test("CAP-165 · 4:5 → 9:16, move one photo, back to 4:5: the others are exactly the original design", () => {
  const p = page();
  const original = structuredClone(p.layers);
  Ratio.refitLayers(p, "9:16");
  p.layers[0].x += 10; // moved in 9:16
  const r = Ratio.refitLayers(p, "4:5");
  assert.equal(r.restored, "partly");
  assert.deepEqual(p.layers[1], original[1]);
  assert.deepEqual(p.layers[2], original[2]);
  assert.ok(near(p.layers[0].x, 40) && near(p.layers[0].y, 20) && near(p.layers[0].w, 50) && near(p.layers[0].h, 30), JSON.stringify(p.layers[0]));
  assert.equal(p.pageRatio, undefined);
  assert.equal(p.ratioOrigin, undefined);
});

test("CAP-165 · 4:5 → 1:1 (shrinks), edit there, back: nothing stays smaller than it was", () => {
  const p = page();
  const original = structuredClone(p.layers);
  const { scale } = Ratio.refitLayers(p, "1:1");
  assert.ok(scale < 1);
  p.layers[2].text = "手写的一句话，改了几个字"; // words changed, place not
  p.layers[1].y -= 3; // moved a little
  Ratio.refitLayers(p, "4:5");
  assert.deepEqual(p.layers[0], original[0]);
  assert.equal(p.layers[2].scale, 1);
  assert.ok(near(p.layers[1].w, 40) && near(p.layers[1].h, 26), JSON.stringify(p.layers[1]));
  assert.equal(p.layers[2].text, "手写的一句话，改了几个字");
});

test("CAP-165 · three round trips with an edit each time: no cumulative shrinking", () => {
  const p = page();
  for (let i = 0; i < 3; i++) {
    Ratio.refitLayers(p, "1:1");
    p.layers[0].x += 1;
    Ratio.refitLayers(p, "4:5");
  }
  assert.ok(near(p.layers[0].w, 50, 0.1) && near(p.layers[0].h, 30, 0.1), JSON.stringify(p.layers[0]));
  assert.deepEqual(p.layers[1], page().layers[1]);
  assert.equal(p.layers[2].scale, 1);
});

test("CAP-165 · an item added in the other shape is kept, on the paper", () => {
  const p = page();
  Ratio.refitLayers(p, "9:16");
  p.layers.push({ id: "n", kind: "sticker", text: "🌼", x: 50, y: 3, scale: 1 }); // top band of the tall page
  Ratio.refitLayers(p, "4:5");
  const n = p.layers.find((l) => l.id === "n");
  assert.ok(n && n.y >= 4 && n.y <= 96, JSON.stringify(n));
  assert.equal(p.layers.length, 4);
});

test("CAP-165 · untouched round trip is still exact; origins from build 14 (no scale) still restore", () => {
  const p = page();
  const before = places(p);
  Ratio.refitLayers(p, "1:1");
  Ratio.refitLayers(p, "9:16");
  Ratio.refitLayers(p, "4:5");
  assert.equal(places(p), before);
  const q = page();
  Ratio.refitLayers(q, "1:1");
  delete q.ratioOrigin.scale; // as kept by 0.3.0 (14)
  q.layers[0].x += 2;
  Ratio.refitLayers(q, "4:5");
  assert.deepEqual(q.layers[1], page().layers[1]);
  assert.ok(near(q.layers[0].w, 50, 0.1), JSON.stringify(q.layers[0]));
});

// Round 6 QA-E (CAP-196 remainder): English / mixed words boxes were counted
// a line short (every Latin letter 0.55 em, words not wrapped), so after
// 9:16 → 4:5 their first line ran above the paper and 9:16 → 1:1 did not
// warn. Heights measured in Chrome (390 px wide reader, weight 600), in
// widths of the page; the estimate must never be smaller.
const L3 = (n, s) => Array.from({ length: n }, (_, i) => s.replace("{i}", i + 1)).join("\n");
const measured = [
  [L3(3, "Mom & me — MEMORIES of WWII museum {i}"), 18, undefined, 0.683],
  [L3(4, "Coffee with Anna at 10:30 near the MOMA shop {i}"), 14, undefined, 0.473],
  [L3(5, "Morning walk, 6 km, WOW what a view {i}"), 16, undefined, 0.674],
  [L3(4, "2026-11-12 14:30 #42 1234567890 {i}"), 14, undefined, 0.473],
  [L3(5, "今天和Mom去了MUJI买了2026年的WEEKLY本 {i}"), 16, undefined, 0.674],
  [L3(3, "ABCDEFGHIJKLMNOPQRSTUVWXYZ {i}"), 20, 50, 0.759],
  ["supercalifragilisticexpialidocious antidisestablishmentarianism", 18, 40, 0.455],
  [L3(5, "第{i}行 风很轻"), 18, undefined, 0.38],
];
test("CAP-196 · words height is never under the real height for English, capitals, numbers, mixed and long words", () => {
  for (const [text, fontSize, w, real] of measured) {
    const est = Ratio.wordsHeight({ kind: "text", text, fontSize, w, scale: 1 });
    assert.ok(est >= real, `${text.slice(0, 24)}: estimate ${est.toFixed(3)} < real ${real}`);
    assert.ok(est <= real * 1.4, `${text.slice(0, 24)}: estimate ${est.toFixed(3)} far above real ${real}`);
  }
});
test("CAP-196 · a 9:16 page with 3 English lines at the top edge stays on the paper at 4:5, and is warned about at 1:1", () => {
  for (const [text, fontSize, w, real] of measured) {
    for (const edge of ["top", "bottom"]) {
      const hA = 16 / 9;
      const centre = edge === "top" ? 0.11 * hA + real / 2 : 0.89 * hA - real / 2;
      const p = { id: "e", pageRatio: "9:16", layoutTemplate: "scrapbook", layoutEdited: true, layers: [{ id: "t", kind: "text", text, fontSize, w, x: 50, y: (centre / hA) * 100, scale: 1 }] };
      const q = JSON.parse(JSON.stringify(p));
      Ratio.refitLayers(p, "4:5", "9:16");
      const l = p.layers[0];
      const hB = 5 / 4;
      const top = (l.y / 100) * hB - (real * l.scale) / 2;
      const bottom = (l.y / 100) * hB + (real * l.scale) / 2;
      assert.ok(top >= 0 && bottom <= hB, `${edge} ${text.slice(0, 20)}: top ${top.toFixed(3)} bottom ${bottom.toFixed(3)} of ${hB}`);
      // Round 8 (CAP-228, Founder 2026-12-07): was "always warned about at 1:1"
      // (the shrink alone decided). Now: if the App changes it on its own
      // (readable size), the words must still be on the paper at their REAL
      // measured height (CAP-196); otherwise it is warned about or blocked.
      if (real > 0.6) {
        const check = Ratio.refitCheck(q, "1:1");
        if (Ratio.refitSafe(q, "1:1")) {
          Ratio.refitLayers(q, "1:1", "9:16");
          const m = q.layers[0];
          const t = (m.y / 100) * 1 - (real * m.scale) / 2;
          const b = (m.y / 100) * 1 + (real * m.scale) / 2;
          assert.ok(t >= -0.005 && b <= 1.005, `${edge} ${text.slice(0, 20)} changed at 1:1 (${check.tier}) but off the paper: ${t.toFixed(3)}–${b.toFixed(3)}`);
          assert.ok(text.length && m.fontSize * m.scale >= Ratio.READABLE_FONT - 0.02, `${edge} ${text.slice(0, 20)} too small: ${m.fontSize * m.scale}`);
        }
      }
    }
  }
});
