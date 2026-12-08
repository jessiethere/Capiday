// Round 10 · Share Branding — the pure placement rules (Public/js/brand-mark.mjs).
import test from "node:test";
import assert from "node:assert/strict";
import { BRAND_MODES, BRAND_DEFAULT, brandModeOf, occupancy, rectFree, findSpot, MARK } from "../Public/js/brand-mark.mjs";

test("the four choices; anything else (nothing saved yet) is the logo alone", () => {
  assert.deepEqual([...BRAND_MODES], ["logo", "logo-en", "logo-zh", "none"]);
  assert.equal(BRAND_DEFAULT, "logo");
  assert.equal(brandModeOf(null), "logo");
  assert.equal(brandModeOf("watermark"), "logo");
  assert.equal(brandModeOf("none"), "none", "None stays None");
  assert.equal(brandModeOf("logo-zh"), "logo-zh");
});

// A 1080 × 1350 picture; the band is its bottom 16 %.
const W = 1080,
  H = 1350,
  bandTop = Math.floor(H * (1 - MARK.band)),
  bandH = H - bandTop;
const spotIn = (busy, boxes = [{ w: 300, h: 40 }, { w: 234, h: 31 }]) =>
  findSpot(occupancy(W, bandH, 4, (x, y) => busy(x, y + bandTop)), { W, H, bandTop, boxes, margins: [40, 22], clear: 14, step: 4 });

test("empty paper: bottom-right, at the normal margin", () => {
  const s = spotIn(() => false);
  assert.deepEqual([s.x, s.y, s.size, s.margin], [W - 40 - 300, H - 40 - 40, 0, 40]);
});
test("content in the bottom-right: bottom-left next — never centred under the words", () => {
  const right = spotIn((x, y) => x > 760 && y > 1200);
  assert.equal(right.x, 40, "the left");
  // the whole bottom row taken except a gap in the middle: not the centre — higher up, at the right
  const middleFree = spotIn((x, y) => (x < 380 || x > 700) && y > 1200);
  assert.ok(middleFree.x !== Math.round((W - 300) / 2), "never the centre");
  assert.ok(middleFree.y + middleFree.h + 14 <= 1200, "above the content instead");
});
test("the gap is kept: a pixel just next to the box moves it", () => {
  const s = spotIn(() => false);
  // a dot 10 px left of where the mark would be: inside the 14 px gap
  const moved = spotIn((x, y) => x === s.x - 10 && y === s.y + 20);
  assert.notDeepEqual([moved.x, moved.y], [s.x, s.y]);
  const far = spotIn((x, y) => x === s.x - 30 && y === s.y + 20);
  assert.deepEqual([far.x, far.y], [s.x, s.y], "outside the gap it stays");
});
test("a full bottom band leaves room only in a thin strip → the smaller mark, or nothing", () => {
  // content everywhere except a 50 px strip at the very bottom
  const strip = spotIn((x, y) => y < H - 50);
  assert.ok(!strip || strip.size === 1, "only the smaller mark could fit");
  assert.equal(spotIn(() => true), null, "covered paper: no place at all");
});
test("rectFree: outside the picture is never free", () => {
  const g = occupancy(100, 100, 4, () => false);
  assert.equal(rectFree(g, -1, 0, 10, 10), false);
  assert.equal(rectFree(g, 0, 0, 10, 10), true);
});
