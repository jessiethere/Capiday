// Round 8 → round 9 · CAP-228. Round 9 (Founder decision 2026-12-07): one
// readability rule by the size the words are shown at on the phone —
// 16 pt and up clear; 12 – 16 light note; 10 – 12 readability note (all
// changed); under 10 a clear warning (kept unless the person chooses, never
// forced); words cut or lost: a strong warning (never scaled). `display` is
// the reader's page width / 320 (390-wide phone: 382 / 320 ≈ 1.19);
// `legible` counts fonts that read smaller than their size.
// CAP-224's comparison with the page's design is kept. Synthetic pages only.
import test from "node:test";
import assert from "node:assert/strict";
import * as Ratio from "../Public/js/page-ratio.mjs";

const page = (ratio, layers) => ({ id: "p", layoutTemplate: "scrapbook", layoutEdited: true, pageRatio: ratio, layers });
const words = (id, text, fontSize, y = 50, w = 70, extra = {}) => ({ id, kind: "text", text, x: 50, y, w, fontSize, scale: 1, ...extra });
const PHONE_390 = 382 / 320;

test("a 30 pt title going 9:16 -> 1:1 ends at about 17 pt: clear (no note)", () => {
  const p = page("9:16", [words("t", "我们的夏天", 30, 10), { id: "ph", kind: "photo", x: 50, y: 55, w: 90, h: 60, scale: 1 }]);
  const c = Ratio.refitCheck(p, "1:1");
  assert.equal(c.tier, "clear", JSON.stringify(c));
  assert.ok(c.font > 16 && c.font < 20, String(c.font));
  assert.equal(Ratio.refitSafe(p, "1:1"), true);
});

test("Founder's case: 16 pt body ending at about 9 pt is a clear warning ('hard'), not a note — and not blocked", () => {
  const p = () => page("9:16", [words("b", "下午在博物馆看了一整天", 16, 5), words("b2", "回家路上下雨了", 16, 95)]);
  const c = Ratio.refitCheck(p(), "1:1");
  assert.ok(c.font > 8.5 && c.font < 9.5, String(c.font)); // 16 × 0.56
  assert.equal(c.tier, "hard");
  assert.equal(Ratio.refitSafe(p(), "1:1"), false); // kept unless the person chooses
  // On a regular phone the reader shows it at about 10.7 pt: a readability note, changed.
  assert.equal(Ratio.refitCheck(p(), "1:1", { display: PHONE_390 }).tier, "smaller");
});

test("tiers by the size shown: 16+ clear, 12–16 light, 10–12 smaller, under 10 hard, under 5 or cut blocked", () => {
  // Words at the top and bottom edges of a 4:5 page: 4:5 -> 1:1 shrinks by 0.8.
  const at = (size, extra) => page("4:5", [words("a", "合成文字", size, 5, 70, extra), words("b", "synthetic", size, 95, 70, extra)]);
  assert.equal(Ratio.refitCheck(at(22), "1:1").tier, "clear"); // 17.6
  assert.equal(Ratio.refitCheck(at(18), "1:1").tier, "light"); // 14.4
  assert.equal(Ratio.refitCheck(at(14), "1:1").tier, "smaller"); // 11.2
  assert.equal(Ratio.refitCheck(at(12), "1:1").tier, "hard"); // 9.6
  const tiny = page("9:16", [words("d", "tiny", 10, 5, 70, { scale: 0.8 }), words("d2", "tiny", 10, 95, 70, { scale: 0.8 })]);
  assert.equal(Ratio.refitCheck(tiny, "1:1").tier, "blocked"); // about 4.5 pt: as good as gone
  assert.equal(Ratio.refitSafe(at(14), "1:1"), true);
  assert.equal(Ratio.refitSafe(at(12), "1:1"), false);
});

test("the size as shown counts: the same page on a narrow and a wide phone", () => {
  const p = page("9:16", [words("c", "a caption", 15, 5), words("c2", "another", 15, 95)]);
  assert.equal(Ratio.refitCheck(p, "1:1", { display: 1 }).tier, "hard"); // 15 × 0.56 ≈ 8.4
  assert.equal(Ratio.refitCheck(p, "1:1", { display: 422 / 320 }).tier, "smaller"); // ≈ 11.1 on a 430-wide phone
});

test("a font that reads small counts smaller (legible factor)", () => {
  const p = (fontId) => page("4:5", [words("a", "Synthetic words", 18, 5, 70, { fontId }), words("b", "more words", 18, 95, 70, { fontId })]);
  const legible = (l) => (l.fontId === "handwritten" ? 0.8 : 1);
  assert.equal(Ratio.refitCheck(p("minimal-sans"), "1:1", { legible }).tier, "light"); // 14.4
  assert.equal(Ratio.refitCheck(p("handwritten"), "1:1", { legible }).tier, "smaller"); // 11.5
});

test("a little smaller and large words: clear; photos only: clear (never blocked by a full-bleed photo)", () => {
  assert.equal(Ratio.refitCheck(page("4:5", [words("t", "Hello", 24, 50)]), "1:1").tier, "clear");
  assert.equal(Ratio.refitCheck(page("9:16", [{ id: "ph", kind: "photo", x: 50, y: 50, w: 100, h: 100, scale: 1 }]), "1:1").tier, "clear");
});

test("CAP-224 kept: 9:16 -> 4:5 -> 1:1 in two steps is judged against the design (12 pt: hard at the end)", () => {
  const p = page("9:16", [words("t1", "Mom & me at the museum", 12, 6), { id: "ph", kind: "photo", x: 50, y: 50, w: 80, h: 40, scale: 1 }, words("t2", "下午在博物馆看了一整天", 12, 94)]);
  assert.equal(Ratio.refitSafe(p, "4:5", { display: PHONE_390 }), true);
  Ratio.refitLayers(p, "4:5");
  const end = Ratio.refitCheck(p, "1:1", { display: PHONE_390 });
  assert.ok(end.scale < 0.6, String(end.scale)); // against the design, not the step
  assert.equal(end.tier, "hard");
});

test("going back to the design shape is always clear (CAP-120 / CAP-165)", () => {
  const p = page("9:16", [words("t", "我们的夏天", 30, 10)]);
  Ratio.refitLayers(p, "1:1");
  assert.equal(Ratio.refitCheck(p, "9:16").tier, "clear");
});

async function oldRatio(commit) {
  try {
    const { execFileSync } = await import("node:child_process");
    const { writeFileSync, mkdtempSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const src = execFileSync("git", ["show", `${commit}:Public/js/page-ratio.mjs`], { cwd: new URL("..", import.meta.url), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    const file = mkdtempSync(tmpdir() + "/r9-old-") + "/page-ratio.mjs";
    writeFileSync(file, src);
    return await import(file);
  } catch {
    return null;
  }
}

test("reverse check: Build 16 warned about the 30 pt title (round 8 changed that)", async () => {
  const old = await oldRatio("fb18349");
  if (!old) return;
  const p = page("9:16", [words("t", "我们的夏天", 30, 10), { id: "ph", kind: "photo", x: 50, y: 55, w: 90, h: 60, scale: 1 }]);
  assert.equal(old.refitSafe(p, "1:1"), false);
  assert.equal(Ratio.refitSafe(p, "1:1"), true);
});

test("reverse check: Build 17 only noted 16 pt → about 9 pt (the Founder's round-9 decision: a clear warning)", async () => {
  const old = await oldRatio("d3aec1d");
  if (!old) return;
  const p = () => page("9:16", [words("b", "下午在博物馆看了一整天", 16, 5), words("b2", "回家路上下雨了", 16, 95)]);
  assert.equal(old.refitCheck(p(), "1:1").tier, "smaller");
  assert.equal(Ratio.refitCheck(p(), "1:1").tier, "hard");
});
