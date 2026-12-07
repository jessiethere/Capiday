// Round 8 · CAP-228 (Founder 2026-12-07): a shape change is judged in tiers —
// clear / smaller (changed, with a note) / hard (warned, kept unless chosen) /
// blocked (not changed) — by the final words' size as shown, not by how much
// the page shrinks. CAP-224's comparison with the page's design is kept.
// Synthetic pages only.
import test from "node:test";
import assert from "node:assert/strict";
import * as Ratio from "../Public/js/page-ratio.mjs";

const page = (ratio, layers) => ({ id: "p", layoutTemplate: "scrapbook", layoutEdited: true, pageRatio: ratio, layers });
const words = (id, text, fontSize, y = 50, w = 70) => ({ id, kind: "text", text, x: 50, y, w, fontSize, scale: 1 });

test("a 30 pt title going 9:16 -> 1:1 (about 16.9 pt) is 'smaller': changed, not a warning", () => {
  const p = page("9:16", [words("t", "我们的夏天", 30, 10), { id: "ph", kind: "photo", x: 50, y: 55, w: 90, h: 60, scale: 1 }]);
  const c = Ratio.refitCheck(p, "1:1");
  assert.equal(c.tier, "smaller");
  assert.ok(c.font > 16 && c.font < 20, String(c.font)); // 16.9 pt when the title touches the edge, a little more here
  assert.equal(Ratio.refitSafe(p, "1:1"), true);
});

test("16 pt body going to 0.56 of its design: still readable (smaller); 12 pt: hard; words already made small (10 pt at 0.8): blocked", () => {
  assert.equal(Ratio.refitCheck(page("9:16", [words("b", "下午在博物馆看了一整天", 16, 5), words("b2", "回家路上下雨了", 16, 95)]), "1:1").tier, "smaller");
  assert.equal(Ratio.refitCheck(page("9:16", [words("c", "a small caption", 12, 5), words("c2", "another", 12, 95)]), "1:1").tier, "hard");
  // 10 pt words made smaller by hand (scale 0.8) would end at about 4.5 pt: as good as gone.
  const small = () => page("9:16", [{ ...words("d", "tiny", 10, 5), scale: 0.8 }, { ...words("d2", "tiny", 10, 95), scale: 0.8 }]);
  const tiny = Ratio.refitCheck(small(), "1:1");
  assert.equal(tiny.tier, "blocked", JSON.stringify(tiny));
  assert.equal(Ratio.refitSafe(small(), "1:1"), false);
});

test("the size as shown counts: on a wider phone a borderline page reads (display factor)", () => {
  const p = page("9:16", [words("c", "a caption", 13, 5), words("c2", "another", 13, 95)]);
  const narrow = Ratio.refitCheck(p, "1:1", { display: 1 });
  const wide = Ratio.refitCheck(p, "1:1", { display: 1.24 });
  assert.equal(narrow.tier, "hard", JSON.stringify(narrow)); // 13 × 0.56 ≈ 7.3 pt
  assert.equal(wide.tier, "smaller", JSON.stringify(wide)); // ≈ 9.1 pt as shown
});

test("a little smaller and large words: clear; photos only: clear (never blocked by a full-bleed photo)", () => {
  assert.equal(Ratio.refitCheck(page("4:5", [words("t", "Hello", 24, 50)]), "1:1").tier, "clear");
  assert.equal(Ratio.refitCheck(page("9:16", [{ id: "ph", kind: "photo", x: 50, y: 50, w: 100, h: 100, scale: 1 }]), "1:1").tier, "clear");
});

test("CAP-224 kept: 9:16 -> 4:5 -> 1:1 in two steps is judged against the design (12 pt: hard at the end)", () => {
  const p = page("9:16", [words("t1", "Mom & me at the museum", 12, 6), { id: "ph", kind: "photo", x: 50, y: 50, w: 80, h: 40, scale: 1 }, words("t2", "下午在博物馆看了一整天", 12, 94)]);
  assert.equal(Ratio.refitSafe(p, "4:5"), true);
  Ratio.refitLayers(p, "4:5");
  const end = Ratio.refitCheck(p, "1:1");
  assert.ok(end.scale < 0.6, String(end.scale)); // against the design, not the step
  assert.equal(end.tier, "hard");
});

test("going back to the design shape is always clear (CAP-120 / CAP-165)", () => {
  const p = page("9:16", [words("t", "我们的夏天", 30, 10)]);
  Ratio.refitLayers(p, "1:1");
  assert.equal(Ratio.refitCheck(p, "9:16").tier, "clear");
});

test("reverse check: Build 16's rule warned about the 30 pt title (the case the Founder asked to change)", async () => {
  // Build 16's page-ratio.mjs (commit fb18349) read from git; skipped where git or that commit is not there.
  let old = null;
  try {
    const { execFileSync } = await import("node:child_process");
    const { writeFileSync, mkdtempSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const src = execFileSync("git", ["show", "fb18349:Public/js/page-ratio.mjs"], { cwd: new URL("..", import.meta.url), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    const file = mkdtempSync(tmpdir() + "/r8-b16-") + "/page-ratio.mjs";
    writeFileSync(file, src);
    old = await import(file);
  } catch {}
  if (!old) return;
  const p = page("9:16", [words("t", "我们的夏天", 30, 10), { id: "ph", kind: "photo", x: 50, y: 55, w: 90, h: 60, scale: 1 }]);
  assert.equal(old.refitSafe(p, "1:1"), false);
  assert.equal(Ratio.refitSafe(p, "1:1"), true);
});
