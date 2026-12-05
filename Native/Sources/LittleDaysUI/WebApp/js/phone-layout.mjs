// V10.99 · Phone pages (9:16) for memory books. A memory book is mostly read
// on a phone, so new ones get tall pages where the photos and videos are the
// page: a small date at the top, the media as large as the page allows, and
// nothing decorative in their way (no stickers, no CAPIDAY footer).
//
// The media are arranged in rows, in their order; every way of splitting
// them into rows is tried and the one that covers the most of the page wins.
// So two portrait photos sit side by side, two landscape photos stack, one
// portrait photo or video fills nearly the whole page, and three or four make
// a magazine-like collage. Each keeps its own shape: nothing is cropped or
// stretched. Positions are % of the page (x / y are centres, as everywhere).
// Pure: no DOM; the app merges the result into a page.
import { STYLE_LOOK, styleOf, pickFont, textUnits } from "./scrapbook-layout.mjs";
import { DATE_TAG_FONT } from "./date-tag.mjs";

export const PHONE_RATIO = "9:16";
export const PAGE_W = 1080;
export const PAGE_H = 1920;
const H_W = (100 * PAGE_H) / PAGE_W; // the page height in % of its width (177.8)
const SIDE = 2.5; // side margin, % of the width
const GAP = 1.6; // between photos, % of the width
const TOP = 5.4; // the date tag takes the top 5.4% of the height…
const TOP_BARE = 2.4; // …and gives it back when it is hidden
// V10.101: where the date tag sits by default (its "默认位置").
export const DATE_TAG_SPOT = Object.freeze({ x: SIDE + 35, y: 2.8, w: 70 });
const BOTTOM = 2.4;
const round = (n) => Math.round(n * 100) / 100;
const aspectOf = (a) => (Number.isFinite(a) && a > 0.2 && a < 5 ? a : 1);

// Every way to cut n items (in order) into rows: [[2,1], [1,2], [3] …].
function splits(n) {
  if (n <= 1) return [[n]];
  const out = [];
  for (let first = 1; first <= n; first++) {
    if (first === n) out.push([n]);
    else for (const rest of splits(n - first)) out.push([first, ...rest]);
  }
  return out;
}
// Rows for aspects within a box (all in % of the page width).
export function arrange(aspects, boxW, boxH, gap = GAP) {
  const list = aspects.map(aspectOf);
  if (!list.length) return { rows: [], area: 0, height: 0 };
  let best = null;
  for (const cut of splits(list.length).filter((c) => c.length <= 4 && Math.max(...c) <= 3)) {
    let at = 0;
    const rows = cut.map((k) => {
      const row = list.slice(at, at + k);
      at += k;
      return { aspects: row, h: (boxW - gap * (k - 1)) / row.reduce((a, b) => a + b, 0) };
    });
    const gaps = gap * (rows.length - 1);
    const total = rows.reduce((n, r) => n + r.h, 0) + gaps;
    const s = total > boxH ? (boxH - gaps) / (total - gaps) : 1;
    for (const r of rows) r.h *= s;
    const area = rows.reduce((n, r) => n + r.aspects.reduce((m, a) => m + a * r.h * r.h, 0), 0);
    const height = rows.reduce((n, r) => n + r.h, 0) + gaps;
    // Most of the page covered, but a row that leaves wide empty sides counts
    // for less (two portrait photos sit side by side rather than in a narrow
    // stack); on a tie, fewer rows (a calmer page).
    const fill = Math.min(...rows.map((r) => (r.aspects.reduce((m, a) => m + a * r.h, 0) + gap * (r.aspects.length - 1)) / boxW));
    const f = Math.min(1, fill / 0.8);
    const score = area * f * f * f;
    if (!best || score > best.score + 0.5 || (Math.abs(score - best.score) <= 0.5 && rows.length < best.rows.length)) best = { rows, area, height, score };
  }
  return best;
}

// The ways to arrange a page (更换排版), all keeping every photo whole:
// 0 automatic (the most covered), 1 one per row (a column), 2 two per row
// (a grid), 3 the first one large and the rest under it.
export const PHONE_VARIANTS = 4;
function cutFor(n, variant) {
  if (variant === 1) return Array(n).fill(1);
  if (variant === 2) return Array.from({ length: Math.ceil(n / 2) }, (_, i) => (i === Math.floor(n / 2) && n % 2 ? 1 : 2));
  if (variant === 3) return n > 1 ? [1, n - 1].map((k, i) => (i === 1 ? Math.min(3, k) : k)).concat(n - 1 > 3 ? [n - 4] : []) : [1];
  return null;
}
// Rows in a given cut (more on a page than fits are scaled down together).
export function arrangeCut(aspects, cut, boxW, boxH, gap = GAP) {
  const list = aspects.map(aspectOf);
  let at = 0;
  const rows = cut.filter((k) => k > 0).map((k) => {
    const row = list.slice(at, at + k);
    at += k;
    return { aspects: row, h: (boxW - gap * (row.length - 1)) / row.reduce((a, b) => a + b, 0) };
  });
  if (at < list.length) rows.push(...list.slice(at).map((a) => ({ aspects: [a], h: boxW / a })));
  const gaps = gap * (rows.length - 1);
  const total = rows.reduce((n, r) => n + r.h, 0) + gaps;
  const s = total > boxH ? (boxH - gaps) / (total - gaps) : 1;
  for (const r of rows) r.h *= s;
  const area = rows.reduce((n, r) => n + r.aspects.reduce((m, a) => m + a * r.h * r.h, 0), 0);
  return { rows, area, height: rows.reduce((n, r) => n + r.h, 0) + gaps };
}
// input: { visuals: [{ id, aspect }], audio: [{ id }], title, date } (date: the
// date tag's words, "" when it is hidden). variant: see PHONE_VARIANTS.
export function layoutPhonePage(input = {}, styleId = "editorial", variant = 0) {
  const look = STYLE_LOOK[styleOf(styleId)];
  const visuals = input.visuals || [];
  const audio = input.audio || [];
  const title = String(input.title || "").trim();
  const date = String(input.date ?? input.time ?? "").trim();
  const place = {};
  const layers = [];
  // Words: the date tag at the top (a natural sans); the person's line (if any) under the media.
  if (date) layers.push({ kind: "text", scale: 1, rotation: 0, weight: 600, spacing: 0.6, align: "left", color: look.ink, gen: true, bind: "date", dateTag: true, text: date, fontId: DATE_TAG_FONT, fontSize: 6.5, ...DATE_TAG_SPOT });
  const titleW = 100 - SIDE * 2;
  const audioH = audio.length ? audio.length * 6.2 : 0;
  const boxTop = date ? TOP : TOP_BARE;
  // V10.112 (CAP-E006): 写一句 pages in a 9:16 journal can hold many words:
  // every line is counted (it used to stop at four, so a long text ran off
  // the page) and the words get smaller, down to a still readable size,
  // until they fit with room left for the photos.
  const wordsRoom = 100 - BOTTOM - boxTop - audioH - (visuals.length ? 34 : 2);
  // V10.113 (CAP-065): every paragraph starts a new line (a long text with
  // paragraphs used to be counted as one, so its end ran off the page).
  const linesAt = (size) => (title ? title.split("\n").reduce((n, para) => n + Math.max(1, Math.ceil(textUnits(para) / Math.max(1, (titleW * 3.2) / size))), 0) : 0);
  const heightAt = (size) => (title ? (linesAt(size) * size * 0.3375 * 1.35 * PAGE_W * 1.25) / PAGE_H + 1.6 : 0); // % of the height
  let titleSize = 14;
  while (titleSize > 7 && heightAt(titleSize) > wordsRoom) titleSize -= 0.5;
  const titleH = heightAt(titleSize);
  // The box the media may use (height in % of the width, like the width).
  const boxBottom = 100 - BOTTOM - titleH - audioH;
  const boxW = 100 - SIDE * 2;
  const boxH = ((boxBottom - boxTop) / 100) * H_W;
  const aspects = visuals.map((v) => v.aspect);
  const cut = variant ? cutFor(aspects.length, variant % PHONE_VARIANTS) : null;
  const plan = cut ? arrangeCut(aspects, cut, boxW, boxH) : arrange(aspects, boxW, boxH);
  let y = (boxTop / 100) * H_W + (boxH - plan.height) / 2;
  let i = 0;
  for (const row of plan.rows) {
    const rowW = row.aspects.reduce((n, a) => n + a * row.h, 0) + GAP * (row.aspects.length - 1);
    let x = (100 - rowW) / 2;
    for (const a of row.aspects) {
      const w = a * row.h;
      place[visuals[i].id] = { x: round(x + w / 2), y: round(((y + row.h / 2) / H_W) * 100), w: round(w), h: round((row.h / H_W) * 100), rotation: 0, frame: "bare", tape: false };
      x += w + GAP;
      i++;
    }
    y += row.h + GAP;
  }
  const mediaBottom = (y - GAP) / H_W * 100;
  let below = visuals.length ? Math.min(boxBottom, mediaBottom) + 1.4 : boxTop + 2;
  if (title) {
    const h = titleH - 1.6;
    layers.push({ kind: "text", scale: 1, rotation: 0, weight: 500, spacing: 0, align: "left", color: look.ink, gen: true, bind: "title", text: title, fontId: pickFont(title, look), fontSize: titleSize, x: 50, y: round(below + h / 2), w: titleW });
    below += titleH;
  }
  for (const a of audio) {
    place[a.id] = { x: 50, y: round(below + 2.6), w: 70, rotation: 0 };
    below += 6.2;
  }
  // V10.101: the CAPIDAY footer, tiny, in the bottom margin (hidden unless
  // the reader's ⋯ or the book's style turns it on).
  if (input.folio) layers.push({ kind: "text", scale: 1, rotation: 0, weight: 500, spacing: 2, align: "right", color: look.muted, gen: true, text: input.folio, fontId: look.meta, fontSize: 5, x: 72, y: 98.8, w: 50 });
  return { place, layers, paper: "minimal", backdrop: null, ratio: PHONE_RATIO };
}
