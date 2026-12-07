// Round 7 (2026-12-07) · unit checks.
//  CAP-224 / CAP-228 · changing a book's shape in steps (9:16 -> 4:5 -> 1:1)
//  is judged by how small the words end up against the page's design, and by
//  the smallest words in points — not by the one step alone. Product rule
//  (Founder, round 7): judge by the final text size and readability; cover
//  9:16 -> 4:5 -> 1:1 and back, many round trips, save and restart, undo /
//  redo; do not bring back CAP-120 (shrinking round after round) or CAP-196
//  (words off the paper).
import test from "node:test";
import assert from "node:assert/strict";
import * as Ratio from "../Public/js/page-ratio.mjs";

const RATIOS = ["9:16", "4:5", "1:1"];
const H = { "9:16": 16 / 9, "4:5": 5 / 4, "1:1": 1 };

// QA-F's page: a tall 9:16 page with words at the top and bottom edges.
const qaF = () => ({
  id: "p",
  layoutTemplate: "scrapbook",
  layoutEdited: true,
  pageRatio: "9:16",
  layers: [
    { id: "t1", kind: "text", text: "Mom & me at the museum", x: 50, y: 6, w: 70, fontSize: 12, scale: 1 },
    { id: "ph", kind: "photo", x: 50, y: 50, w: 80, h: 40, scale: 1 },
    { id: "t2", kind: "text", text: "下午在博物馆看了一整天", x: 50, y: 94, w: 70, fontSize: 12, scale: 1 },
  ],
});
// Every step the App would take on its own (a page it warns about is kept).
// Round 9 (CAP-228): judged at the size shown in the reader on a 390-wide
// phone (382 / 320), as the App does (the Founder's tiers are on-screen points).
const SHOWN = { display: 382 / 320 };
function apply(p, to) {
  if (!Ratio.refitSafe(p, to, SHOWN)) return false;
  Ratio.refitLayers(p, to);
  return true;
}
const scaleOf = (p, id) => Number(p.layers.find((l) => l.id === id).scale) || 1;

test("CAP-224 · 9:16 -> 4:5 -> 1:1 in two steps is warned about when the words would end under 0.7 of the design", () => {
  const p = qaF();
  assert.equal(apply(p, "4:5"), true, "the first step alone is fine");
  const first = scaleOf(p, "t1");
  assert.ok(first >= Ratio.SAFE_SCALE, String(first));
  const end = Ratio.wordsAfter(p, "1:1");
  assert.ok(end.step >= Ratio.SAFE_SCALE * 0.9, `the second step alone looks harmless: ${end.step}`);
  assert.ok(end.scale < Ratio.SAFE_SCALE, `against the design: ${end.scale}`);
  assert.equal(Ratio.refitSafe(p, "1:1", SHOWN), false);
  // Straight from 9:16 to 1:1 says the same.
  assert.equal(Ratio.refitSafe(qaF(), "1:1", SHOWN), false);
});

test("CAP-224 · the other way (1:1 -> 4:5 -> 9:16) never shrinks and is never warned about", () => {
  const p = { ...qaF(), pageRatio: "1:1" };
  for (const to of ["4:5", "9:16"]) {
    assert.equal(Ratio.refitSafe(p, to), true, to);
    Ratio.refitLayers(p, to);
    assert.equal(scaleOf(p, "t1"), 1);
    assert.equal(scaleOf(p, "t2"), 1);
  }
});

test("CAP-224 · going back to the shape the page was designed in is always allowed and gives the design back", () => {
  const p = qaF();
  const design = structuredClone(p.layers);
  apply(p, "4:5");
  assert.equal(Ratio.refitSafe(p, "9:16"), true);
  Ratio.refitLayers(p, "9:16");
  assert.deepEqual(p.layers, design);
  // Moved something in 4:5 first: still allowed, nothing ends smaller than designed.
  apply(p, "4:5");
  p.layers[1].y -= 3;
  assert.equal(Ratio.refitSafe(p, "9:16"), true);
  Ratio.refitLayers(p, "9:16");
  assert.deepEqual(p.layers[0], design[0]);
  assert.deepEqual(p.layers[2], design[2]);
});

test("CAP-224 · save and restart between the steps, and undo, give the same answer", () => {
  const p = qaF();
  apply(p, "4:5");
  const saved = JSON.parse(JSON.stringify(p)); // what storage keeps and reads back
  assert.equal(Ratio.refitSafe(saved, "1:1"), false);
  assert.deepEqual(Ratio.wordsAfter(saved, "1:1"), Ratio.wordsAfter(p, "1:1"));
  // Undo is the page as it was before the step (the App keeps a copy):
  const undo = structuredClone(saved);
  Ratio.refitLayers(saved, "1:1"); // the person chose "change this page too"
  assert.equal(Ratio.refitSafe(undo, "1:1"), false, "after undo it is warned about again");
  // Redo then back to 9:16: the design comes back, nothing smaller.
  assert.equal(Ratio.refitSafe(saved, "9:16"), true);
  Ratio.refitLayers(saved, "9:16");
  assert.deepEqual(saved.layers, qaF().layers);
});

test("CAP-228 · small words (10 pt) are warned about by their size in points, even when the step alone is under the old line", () => {
  const p = {
    id: "s",
    layoutEdited: true,
    pageRatio: "9:16",
    layers: [
      { id: "c", kind: "text", text: "a small caption", x: 50, y: 4, w: 60, fontSize: 10, scale: 1 },
      { id: "c2", kind: "text", text: "another one", x: 50, y: 96, w: 60, fontSize: 10, scale: 1 },
    ],
  };
  const end = Ratio.wordsAfter(p, "4:5");
  assert.ok(end.scale >= Ratio.SAFE_SCALE, String(end.scale));
  assert.ok(end.font < Ratio.READABLE_FONT, String(end.font));
  assert.equal(Ratio.refitSafe(p, "4:5"), false);
  // The same page at 18 pt reads fine.
  for (const l of p.layers) l.fontSize = 18;
  assert.equal(Ratio.refitSafe(p, "4:5"), true);
});

test("CAP-224 · the date tag and words the App writes do not decide it", () => {
  const p = {
    id: "d",
    layoutEdited: true,
    layers: [
      { id: "dt", kind: "text", bind: "date", dateTag: true, text: "", fontSize: 6.5, x: 42, y: 4.6, w: 70, scale: 1 },
      { id: "ph", kind: "photo", x: 50, y: 50, w: 90, h: 90, scale: 1 },
    ],
  };
  assert.equal(Ratio.refitSafe(p, "1:1"), true);
});

// Property check over many pages and step sequences (fixed seed): whatever
// the App allows on its own, the words never end under 0.7 of the design or
// under the readable size (unless designed smaller), never run off the paper
// (CAP-196), and a round trip never shrinks (CAP-120).
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
const WORDS = ["今天", "Mom & me — MEMORIES", "1994.07.21", "a long afternoon at the WWII museum", "下午在博物馆看了一整天，回家路上下雨了", "🎂👨‍👩‍👧"];
function randomPage(r, i) {
  const ratio = RATIOS[Math.floor(r() * 3)];
  const layers = [];
  const n = 1 + Math.floor(r() * 4);
  for (let k = 0; k < n; k++) {
    if (r() < 0.6) {
      const lines = 1 + Math.floor(r() * 3);
      layers.push({ id: `t${k}`, kind: "text", text: Array.from({ length: lines }, () => WORDS[Math.floor(r() * WORDS.length)]).join("\n"), x: 20 + r() * 60, y: [3, 8, 50, 92, 97][Math.floor(r() * 5)], w: 40 + r() * 50, fontSize: 10 + Math.floor(r() * 20), scale: 1 });
    } else layers.push({ id: `p${k}`, kind: "photo", x: 20 + r() * 60, y: 10 + r() * 80, w: 30 + r() * 60, h: 20 + r() * 40, scale: 1 });
  }
  const p = { id: `r${i}`, layoutEdited: true, ...(ratio === "4:5" ? {} : { pageRatio: ratio }), layers };
  // Designs start on the paper (words near an edge sit as close as they fit).
  for (const l of layers.filter((x) => x.kind === "text")) {
    const h = H[ratio];
    while (l.fontSize > 10 && Ratio.wordsHeight(l, p) > h * 0.9) l.fontSize -= 2; // the words fit the page at all
    const half = Ratio.wordsHeight(l, p) / 2 + 0.005;
    l.y = Math.min(100 - (half / h) * 100, Math.max((half / h) * 100, l.y));
  }
  return p;
}
test("CAP-224 · 300 pages × 5 steps: allowed steps never end too small, off the paper, or smaller each round trip", () => {
  const r = rng(224);
  let warned = 0;
  let checked = 0;
  for (let i = 0; i < 300; i++) {
    const p = randomPage(r, i);
    const design = Object.fromEntries(p.layers.map((l) => [l.id, (Number(l.fontSize) || 16) * (Number(l.scale) || 1)]));
    const designRatio = Ratio.ratioKey(p);
    for (let step = 0; step < 5; step++) {
      const to = RATIOS[Math.floor(r() * 3)];
      if (to === Ratio.ratioKey(p)) continue;
      if (!apply(p, to)) {
        warned++;
        continue;
      }
      checked++;
      for (const l of p.layers.filter((x) => x.kind === "text")) {
        const now = (Number(l.fontSize) || 16) * (Number(l.scale) || 1);
        // Round 8 (CAP-228, Founder 2026-12-07): was `now >= design × 0.7` (any
        // page shrinking under 0.7 of its design was warned about). The new rule:
        // 「30 pt 标题缩小至约 16.9 pt，不应仅因为缩放比例较大就被认定为不可阅读」 —
        // judged by the final size (below), not by the shrink alone. The size,
        // on-the-paper and round-trip checks are unchanged.
        assert.ok(now >= Math.min(design[l.id], Ratio.READABLE_FONT) - 0.02, `${p.id} ${l.id} ${now}pt`);
        // On the paper (estimated as the App counts lines; CAP-196).
        const h = H[Ratio.ratioKey(p)];
        const half = Ratio.wordsHeight(l, p) / 2;
        const c = (Number(l.y) / 100) * h;
        assert.ok(c - half >= -0.03 && c + half <= h + 0.03, `${p.id} ${l.id} off the paper at ${Ratio.ratioKey(p)}`);
      }
      if (Ratio.ratioKey(p) === designRatio) {
        for (const l of p.layers.filter((x) => x.kind === "text")) assert.ok(Math.abs((Number(l.fontSize) || 16) * (Number(l.scale) || 1) - design[l.id]) < 0.02, `${p.id} back at ${designRatio}: ${l.id} not its size`);
      }
    }
  }
  assert.ok(warned > 20 && checked > 300, `exercised: ${warned} warned, ${checked} allowed`);
});
