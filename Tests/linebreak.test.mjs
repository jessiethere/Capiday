// Round 11 (SB-R10-6, VQA-R10-6) — how the export breaks lines
// (Public/js/export.mjs breakLines), the way the editor and the reader do:
// English words whole, closing marks never at the start of a line, opening
// marks never alone at the end of one, every character kept.
import test from "node:test";
import assert from "node:assert/strict";
import { breakLines } from "../Public/js/export.mjs";

// every character one unit wide: a line holds `w` characters
const wrap = (text, w) => {
  const chars = [...text];
  return breakLines(chars, w, (a, b) => b - a).map(([a, b]) => chars.slice(a, b).join(""));
};
const CLOSING = /^[，。、；：！？）」』】》,.;:!?)]/u;

test("English words are never cut in two", () => {
  const lines = wrap("Tomorrow, slowly again. We walked home along the river.", 12);
  assert.deepEqual(lines, ["Tomorrow,", "slowly", "again. We", "walked home", "along the", "river."]);
});

test("a closing mark stays with the character before it (no 「，」 at a line's start)", () => {
  for (let w = 3; w <= 9; w++) {
    const lines = wrap("今天下雨了，我们去看电影。好开心！「你好」他说，然后走了。", w);
    for (const line of lines.slice(1)) assert.doesNotMatch(line, CLOSING, `width ${w}: ${JSON.stringify(lines)}`);
    for (const line of lines) assert.doesNotMatch(line, /[「（“]$/u, `width ${w}: an opening mark alone at the end`);
  }
});

test("mixed Chinese and English: the English word whole, the Chinese anywhere", () => {
  const lines = wrap("今天和Captain一起去散步，很开心。", 8);
  assert.ok(lines.some((l) => l.includes("Captain")), JSON.stringify(lines));
  assert.ok(lines.every((l) => !/^[a-z]/.test(l) || l.startsWith("Captain")), JSON.stringify(lines));
});

test("nothing is lost: the lines put back together are the words (spaces where lines broke aside)", () => {
  const text = "One line\nAnother, longer line that goes on.\n\n第三段：一些中文，和 English words，一起。";
  for (let w = 4; w <= 20; w++) {
    const lines = wrap(text, w);
    assert.equal(lines.join("").replace(/\s+/g, ""), text.replace(/\s+/g, ""), `width ${w}`);
    assert.ok(lines.every((l) => [...l].length <= w || !/\s/.test(l)), `width ${w}: a line longer than the width: ${JSON.stringify(lines)}`);
  }
});

test("a word longer than a whole line is cut where the line is full (as overflow-wrap: anywhere)", () => {
  assert.deepEqual(wrap("Supercalifragilistic is long", 8), ["Supercal", "ifragili", "stic is", "long"]);
});

test("hard line breaks and blank lines are kept; empty words are one empty line", () => {
  assert.deepEqual(wrap("a\n\nb", 8), ["a", "", "b"]);
  assert.deepEqual(wrap("", 8), [""]);
  assert.deepEqual(wrap("end\n", 8), ["end", ""]);
});
