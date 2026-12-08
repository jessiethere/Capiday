// V10.112 · CAP-E006 · One page-ratio system for every journal.
//
// A page's shape is kept on the page (`pageRatio`): "9:16" (a phone page),
// "1:1" (square) or nothing — the original 4:5 paper page. Nothing on an
// existing page is ever changed by reading it: a page without the field is
// 4:5, as it always was. A journal may carry the shape its new pages take
// (`book.pageRatio`); new journals start at 9:16, journals made before this
// have no field and keep making 4:5 pages (memory books keep
// `book.memory.ratio`).
//
// Layers are placed in % of the page (x, w of the width; y, h of the
// height), so a page whose shape changes must be fitted again: `refitLayers`
// scales the whole composition about the page centre by one factor, so
// photos keep their own proportions, words keep their size relative to the
// page and nothing leaves the paper.

export const RATIOS = Object.freeze(["9:16", "4:5", "1:1"]);
export const DEFAULT_NEW_RATIO = "9:16";
export const LEGACY_RATIO = "4:5";
const ASPECT = { "9:16": 9 / 16, "4:5": 4 / 5, "1:1": 1 };
const HEIGHT = { "9:16": 1920, "4:5": 1350, "1:1": 1080 };
const CLASS = { "9:16": "ratio-916", "4:5": "", "1:1": "ratio-11" };

export const validRatio = (key) => RATIOS.includes(key);
// The shape of a page ("4:5" when the page has none of its own).
export const ratioKey = (page) => (page?.pageRatio === "9:16" || page?.pageRatio === "1:1" ? page.pageRatio : LEGACY_RATIO);
// width / height
export const aspectOf = (key) => ASPECT[validRatio(key) ? key : LEGACY_RATIO];
// Height of a 1080-wide page in pixels (export).
export const heightOf = (key) => HEIGHT[validRatio(key) ? key : LEGACY_RATIO];
export const ratioClass = (key) => CLASS[validRatio(key) ? key : LEGACY_RATIO];
// 4:5 is kept as "no field", exactly like pages made before ratios existed.
export function setPageRatio(page, key) {
  if (!page) return page;
  if (key === "9:16" || key === "1:1") page.pageRatio = key;
  else delete page.pageRatio;
  return page;
}
// The shape new pages of a journal take: the journal's own choice, else a
// memory book's ratio, else the original 4:5 (journals made before V10.112).
export function bookRatioKey(book) {
  if (!book) return LEGACY_RATIO;
  if (validRatio(book.pageRatio)) return book.pageRatio;
  if (book.memory) return book.memory.ratio === "9:16" ? "9:16" : LEGACY_RATIO;
  return LEGACY_RATIO;
}

const round = (n) => Math.round(n * 100) / 100;
const fine = (n) => Math.round(n * 1e5) / 1e5;
// Below this the words on a page would become too small to read once the
// whole page is fitted into the new shape: such a page is not changed unless
// the person asks for it (it is listed to handle by itself).
export const SAFE_SCALE = 0.7;

// How much the composition must shrink to fit the new shape (1 = it fits as
// it is: the new page is taller or as tall, relative to its width).
export function refitScale(from, to) {
  const hA = 1 / aspectOf(from);
  const hB = 1 / aspectOf(to);
  return Math.min(1, hB / hA);
}
// QA r4 (CAP-120 N1): how much the composition really has to shrink — from
// where its items sit, not from the full height of the old page. A 4:5 page
// that went to 9:16 sits in the middle band of the tall page, so it goes
// back to 4:5 at full size (it used to shrink to 0.70 each round trip once
// anything on it had been moved). Heights are in widths of the page.
// Round 6 (QA-C QC-1 / QA-D R1): a words box is as tall as its lines. It
// was counted as one line, so a box of several lines near the top or the
// bottom ran past the paper after the change (and was not warned about).
// Its lines are estimated from its words, width and size, laid out word by
// word as the page wraps them (lines 1.5 em apart, as drawn).
// Round 6 QA-E: Latin letters were all counted 0.55 em and whole words were
// not wrapped, so English or mixed boxes (capitals, "MEMORIES", dates) were
// counted a line short each and still ran off the paper. Each character now
// has its own width (CJK / emoji 1 em, capitals about 0.75, M / W 1, narrow
// letters 0.36 ...), words wrap as a whole and over-long words break, and
// 5% of the width is kept back for wider fonts.
const WIDE_CHARS = "\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6";
const PAIR = "[\ud800-\udbff][\udc00-\udfff]";
const ONE_WIDE = new RegExp(`^(?:[${WIDE_CHARS}\u2014\u2015\u2026]|${PAIR})$`);
const TOKENS = new RegExp(`${PAIR}|[${WIDE_CHARS}]|[^\\s${WIDE_CHARS}\ud800-\udfff]+|\\s`, "g");
const CHARS = new RegExp(`${PAIR}|[\\s\\S]`, "g");
const charEm = (c) => {
  if (ONE_WIDE.test(c)) return 1;
  if (c === " ") return 0.3;
  if (/[MW@%]/.test(c)) return 1;
  if (/[mw]/.test(c)) return 0.85;
  if (/[A-Z&]/.test(c)) return 0.75;
  if (/[il1jtf.,'!|:;Ir]/.test(c)) return 0.36;
  if (/[0-9]/.test(c)) return 0.62;
  return 0.6;
};
export function lineCount(para, ems) {
  let lines = 1;
  let x = 0;
  for (const t of para.match(TOKENS) || []) {
    const chars = t.match(CHARS) || [];
    const w = chars.reduce((a, c) => a + charEm(c), 0);
    if (/^\s$/.test(t)) { x += w; continue; }
    if (x > 0 && x + w > ems) { lines++; x = 0; }
    if (w <= ems) { x += w; continue; }
    for (const c of chars) {
      const cw = charEm(c);
      if (x > 0 && x + cw > ems) { lines++; x = 0; }
      x += cw;
    }
  }
  return lines;
}
const wordsOf = (l, page) => {
  if (!l.bind) return String(l.text || "");
  if (l.bind === "caption") return String((page?.layers || []).find((x) => x.id === l.captionOf)?.caption || "");
  const source = l.of ? (page?.moments || []).find((m) => m.id === l.of) : page;
  return String((l.bind === "time" ? source?.time : source?.title) || l.text || "");
};
export function wordsHeight(l, page) {
  const em = Math.min(60, Math.max(10, Number(l.fontSize) || 16)) / 320; // in page widths
  const width = Math.max(0.05, (Number(l.w) || 65) / 100);
  let lines = 0;
  for (const para of wordsOf(l, page).split("\n")) lines += lineCount(para, (width / em) * 0.95);
  return lines * 1.5 * em * (Number(l.scale) || 1);
}
const halfOf = (l, hA, page) => {
  if ((l.kind === "photo" || l.kind === "video") && Number(l.h)) return ((Number(l.h) / 100) * hA) / 2;
  if (l.kind === "text") return Math.max(0.05 * (Number(l.scale) || 1), wordsHeight(l, page) / 2 + 0.01);
  if ((l.kind === "audio" || l.kind === "growth") && Number(l.w)) return 0.06;
  return 0.06 * (Number(l.scale) || 1);
};
export function contentScale(page, from, to) {
  const hA = 1 / aspectOf(from);
  const hB = 1 / aspectOf(to);
  const full = Math.min(1, hB / hA);
  if (full >= 1) return 1;
  const layers = (page?.layers || []).filter((l) => Number.isFinite(Number(l.y)));
  if (!layers.length) return full;
  const need = Math.max(...layers.map((l) => Math.abs((Number(l.y) / 100) * hA - hA / 2) + halfOf(l, hA, page)));
  // Room on the new page: its half height, less a small margin.
  const room = hB / 2 - 0.02;
  return Math.max(full, Math.min(1, need > 0 ? room / need : 1));
}
// Round 7 (CAP-224 / CAP-228): the smallest words still read on a phone, in
// points of the 320-wide page (a 12 pt caption at 0.7 is 8.4 and still reads;
// at 0.56 it is 6.7 and does not).
export const READABLE_FONT = 8;
// Round 8 (CAP-228 · Founder 2026-12-07): a shape change is judged in tiers,
// by the words' final size as seen on the phone, the kind of words, and
// whether anything would leave the paper — not by how much the page shrinks.
// Sizes are points of the 320-wide page times `display` (how wide the page
// is shown on this phone / 320; 1 = the design width).
//   clear   — complete and easy to read: changed as usual
//   smaller — clearly smaller (under 0.85 of the design or under 11 pt) but
//             still readable (8 pt or more): changed, with a short note
//   hard    — some words would end under 8 pt (READABLE_FONT, round 7, confirmed by QA-H): a clear warning; the page
//             keeps its shape unless the person chooses it (as before)
//   blocked — words would run off the paper, or end under 5 pt (as good as
//             gone): not changed, cannot be forced. (One fit about the centre
//             keeps everything that was on the paper on the new paper, so in
//             practice "blocked" is the 5 pt case; the paper check guards
//             against any later change to the fit.)
// A 30 pt title that ends at 16.9 pt is "smaller", not "hard" (QA-F / QA-H).
export const HARD_FONT = READABLE_FONT;
export const CLEAR_FONT = 11;
export const NOTICE_SCALE = 0.85;
export const LOST_FONT = 5;
// Round 9 (CAP-228 · Founder decision 2026-12-07): one readability rule, by
// the size the words are actually shown at (points on the phone's screen:
// the reader's page width for the new shape / 320, see app.js
// ratioDisplay; a font that reads smaller than its size counts smaller,
// `legible`). The reader cannot be zoomed (the App's viewport is fixed), so
// this is the size the person reads.
//   clear   — 16 pt and up: changed as usual
//   light   — 12 – 16 pt: changed, a light note
//   smaller — 10 – 12 pt: changed, a readability note
//   hard    — under 10 pt: a clear warning; the page keeps its layout unless
//             the person chooses (auto-optimise / scale and adjust by hand)
//   blocked — words would leave the paper, or end under 5 pt: a strong
//             warning; never scaled (words would be cut or lost) — the person
//             can keep it or have it laid out anew
// (Round 8 used 11 / 8 pt and judged scale; replaced by the Founder's tiers.)
export const R9_CLEAR = 16;
export const R9_LIGHT = 12;
export const R9_READ = 10;
// The person's own words on the page (not the date tag or words the App adds).
// Round 9 (QA-R9-3): the page's own words — a 写一句 / 今日灵感 answer,
// placed by the App (gen) but bound to the page's title or body — count as
// much as words the person added: they were left out, so an answer could be
// made too small (about 8 pt) with no word of warning.
const ownWords = (page) =>
  (page?.layers || []).filter((l) => l.kind === "text" && (!l.gen || l.bind === "title" || l.bind === "body") && !l.dateTag && l.bind !== "date" && l.bind !== "time" && wordsOf(l, page).trim());
// Round 7 (CAP-224 / CAP-228): how the words would end up after this change,
// judged against the page as it was designed, not only this one step. A page
// changed 9:16 -> 4:5 (words 0.8) and then 4:5 -> 1:1 (0.7) ends at 0.56 of
// its design — each step alone looked safe. The design is what the page
// keeps in ratioOrigin.before (saved with the page, so it holds after a
// restart and comes back with undo); without it, the words' size now.
// Returns { scale: the smallest size against the design, font: the smallest
// size in points, step: this change alone } (scale 1 when nothing gets smaller).
export function wordsAfter(page, to, from = ratioKey(page), legible = null) {
  const s = contentScale(page, from, to);
  const origin = page?.ratioOrigin || {};
  let scale = 1;
  let font = Infinity;
  for (const l of ownWords(page)) {
    const now = Number(l.scale) || 1;
    // Words resized by hand since the last change: their new size is the design.
    const kept = origin.before?.[l.id] && samePlace(l, origin.after?.[l.id]);
    const designed = kept ? Number(origin.before[l.id].scale) || 1 : now;
    const end = now * s;
    scale = Math.min(scale, end / designed);
    const seen = typeof legible === "function" ? Number(legible(l, wordsOf(l, page))) || 1 : 1;
    font = Math.min(font, Math.min(60, Math.max(10, Number(l.fontSize) || 16)) * end * seen);
  }
  return { step: s, scale: Math.min(scale, s), font };
}
// Would every word box still be on the paper after one fit by `s` about the
// centre? (Photos may touch or pass the edge — the paper trims them; words
// must not be cut.)
function wordsOnPaper(page, hA, hB, s) {
  for (const l of page?.layers || []) {
    if (l.kind !== "text" || !Number.isFinite(Number(l.y)) || !wordsOf(l, page).trim()) continue;
    const c = Math.abs((Number(l.y) / 100) * hA - hA / 2) * s;
    const half = (wordsHeight(l, page) / 2) * s;
    if (c + half > hB / 2 + 0.005) return false;
  }
  return true;
}
// Round 9 (QA-R9-1): do the page's words stay on its own paper, top to
// bottom? (`slack` in page widths.) Used after the App lays a page out anew
// for a new shape: a long answer laid out for 9:16 can run past a square page.
// `heightOf(layer, page, words)` may measure the words in their real face
// (the App passes one); the count above is used otherwise.
export function wordsFitPaper(page, slack = 0.01, heightOf = null) {
  const tall = (l) => Math.max(wordsHeight(l, page), (heightOf && heightOf(l, page, wordsOf(l, page))) || 0);
  const h = 1 / aspectOf(ratioKey(page));
  // The page's own words (the date line and the page number at the foot are
  // the App's and sit at the very edge by design).
  // Round 9 (QA re-verify N1): …and they stay above the App's date line
  // at the foot (a long answer laid out anew for 4:5 reached the paper's
  // edge, so it was not past the paper, but it lay over the date).
  const date = (page?.layers || []).find((l) => l.kind === "text" && l.bind === "date" && Number.isFinite(Number(l.y)));
  const dateTop = date ? (Number(date.y) / 100) * h - wordsHeight({ ...date, bind: null }, page) / 2 : Infinity; // its own line (bound words would read the answer)
  for (const l of ownWords(page)) {
    if (!Number.isFinite(Number(l.y))) continue;
    const y = (Number(l.y) / 100) * h;
    const half = tall(l) / 2;
    if (Math.abs(y - h / 2) + half > h / 2 + slack) return false;
    if (y < dateTop && y + half > dateTop + slack) return false;
  }
  return true;
}
// Round 8 (CAP-228): the tier for changing `page` to the shape `to`.
// Returns { tier, font (smallest own words, as shown), scale (against the
// design, CAP-224), step (this change alone) }.
export function refitCheck(page, to, { display = 1, legible = null } = {}) {
  const from = ratioKey(page);
  const same = { tier: "clear", font: Infinity, scale: 1, step: 1 };
  if (from === to) return same;
  const origin = page.ratioOrigin;
  // Back to the shape it was designed in: whatever was not moved is given back
  // as it was and what was moved grows back to its size — words never get smaller.
  if (origin?.ratio === to && (samePlaces(page.layers || [], origin.after) || (origin.before && origin.after))) return same;
  const s = contentScale(page, from, to);
  if (s >= 1) return same;
  // Words already on the paper that would be cut by the new shape: not changed.
  const hA = 1 / aspectOf(from);
  const hB = 1 / aspectOf(to);
  if (wordsOnPaper(page, hA, hA, 1) && !wordsOnPaper(page, hA, hB, s)) return { tier: "blocked", font: Infinity, scale: s, step: s };
  // Pages without words (photos / videos only) only get smaller, never unreadable.
  if (!ownWords(page).length) return { ...same, step: s, scale: s };
  const end = wordsAfter(page, to, from, legible);
  const font = end.font * (Number(display) > 0 ? Number(display) : 1);
  const tier = font < LOST_FONT ? "blocked" : font < R9_READ ? "hard" : font < R9_LIGHT ? "smaller" : font < R9_CLEAR ? "light" : "clear";
  return { tier, font, scale: end.scale, step: end.step };
}
// Would the page still read well in the new shape? (changed without asking)
export function refitSafe(page, to, options = {}) {
  const tier = refitCheck(page, to, options).tier;
  return tier === "clear" || tier === "light" || tier === "smaller";
}
// Fit every layer of `page` from its shape into `to`: one scale factor about
// the centre (s = 1 when the new page is taller; the composition then keeps
// its size and is centred vertically). Photos and videos keep their
// proportions (w and h are rescaled together), words keep their width and
// get the same scale, nothing is moved off the page. The page's shape field
// is set. Returns { scale }.
// `from` defaults to the page's own shape (a layout made for 4:5 is fitted
// into a square page with from = "4:5").
// QA r3 (CAP-120): changing a page's shape and changing it back gives the
// page back exactly as it was. The first change keeps where every item was
// (page.ratioOrigin: the shape, and each item's x / y / w / h / scale before
// and after); going back to that shape puts them back — as long as nothing
// on the page was moved, sized or added in between (then the page is
// refitted as usual and the old places are let go). Optional field; nothing
// else reads it.
const FIT_KEYS = ["x", "y", "w", "h", "scale"];
const placeOf = (l) => Object.fromEntries(FIT_KEYS.filter((k) => l[k] != null).map((k) => [k, l[k]]));
const samePlaces = (layers, saved) =>
  layers.length === Object.keys(saved || {}).length && layers.every((l) => saved[l.id] && FIT_KEYS.every((k) => (l[k] == null && saved[l.id][k] == null) || Math.abs(Number(l[k]) - Number(saved[l.id][k])) < 0.01));
// Round 6 (CAP-165 · Non-destructive Layout): back to the shape a page was
// designed in after something was moved, sized or added in the other shape.
// Every item that was not touched goes back exactly where it was in the
// original design; an item moved or added in the other shape is mapped back
// by the inverse of the first fit (so it grows back to the size it had,
// never shrinking round after round), kept on the paper.
const samePlace = (l, saved) => saved && FIT_KEYS.every((k) => (l[k] == null && saved[k] == null) || Math.abs(Number(l[k]) - Number(saved[k])) < 0.01);
function originScale(origin, layers, original, now) {
  if (Number(origin.scale) > 0) return Math.min(1, Number(origin.scale));
  // Origins kept before the scale was stored: the same scale from the original places.
  const was = layers.filter((l) => origin.before?.[l.id]).map((l) => ({ ...l, ...origin.before[l.id] }));
  return contentScale({ layers: was }, original, now);
}
function restoreOrigin(page, to, from) {
  const origin = page.ratioOrigin;
  const s = originScale(origin, page.layers || [], to, from) || 1;
  const hO = 1 / aspectOf(to);
  const hN = 1 / aspectOf(from);
  // Kept on the paper: the item's centre stays at least half its size from the edges.
  const keepIn = (v, half = 4) => Math.min(100 - Math.min(48, half), Math.max(Math.min(48, half), v));
  let moved = 0;
  for (const l of page.layers || []) {
    const after = origin.after?.[l.id];
    const before = origin.before?.[l.id];
    if (before && samePlace(l, after)) {
      for (const k of FIT_KEYS) delete l[k];
      Object.assign(l, before);
      continue;
    }
    moved++;
    const box = l.kind === "photo" || l.kind === "video";
    if (box) {
      if (Number(l.w)) l.w = round(Math.min(100, Number(l.w) / s));
      if (Number(l.h)) l.h = round(Math.min(100, ((Number(l.h) / 100) * hN / s / hO) * 100));
    }
    if (Number.isFinite(Number(l.x))) l.x = round(keepIn(50 + (Number(l.x) - 50) / s, box && Number(l.w) ? Number(l.w) / 2 : 4));
    if (Number.isFinite(Number(l.y))) l.y = round(keepIn((((Number(l.y) / 100) * hN - hN / 2) / s + hO / 2) / hO * 100, box && Number(l.h) ? Number(l.h) / 2 : 4));
    if (box) continue;
    if (l.kind === "audio" || l.kind === "growth") {
      if (Number(l.w) && s < 1) l.w = round(Math.min(100, Number(l.w) / s));
    } else if (s < 1) l.scale = round((Number(l.scale) || 1) / s);
  }
  delete page.ratioOrigin;
  setPageRatio(page, to);
  return { scale: 1, changed: true, restored: moved ? "partly" : true };
}
export function refitLayers(page, to, from = ratioKey(page)) {
  if (!validRatio(to) || from === to) return { scale: 1, changed: false };
  const layers = page.layers || [];
  const origin = page.ratioOrigin;
  if (origin && origin.ratio === to && samePlaces(layers, origin.after)) {
    for (const l of layers) {
      for (const k of FIT_KEYS) delete l[k];
      Object.assign(l, origin.before[l.id]);
    }
    delete page.ratioOrigin;
    setPageRatio(page, to);
    return { scale: 1, changed: true, restored: true };
  }
  if (origin && origin.ratio === to && origin.before && origin.after) return restoreOrigin(page, to, from);
  const keepOrigin = origin && samePlaces(layers, origin.after) ? origin : null;
  const before = keepOrigin ? keepOrigin.before : Object.fromEntries(layers.filter((l) => l.id).map((l) => [l.id, placeOf(l)]));
  const hA = 1 / aspectOf(from);
  const hB = 1 / aspectOf(to);
  const s = contentScale(page, from, to);
  const fitY = (y) => ((hB / 2 + ((Number(y) / 100) * hA - hA / 2) * s) / hB) * 100;
  for (const l of page.layers || []) {
    if (Number.isFinite(Number(l.x))) l.x = round(50 + (Number(l.x) - 50) * s);
    if (Number.isFinite(Number(l.y))) l.y = round(fitY(l.y));
    if (l.kind === "photo" || l.kind === "video") {
      if (Number(l.w)) l.w = round(Number(l.w) * s);
      if (Number(l.h)) l.h = round(((Number(l.h) / 100) * hA * s / hB) * 100);
    } else if (l.kind === "text") {
      if (s < 1) l.scale = round((Number(l.scale) || 1) * s);
    } else if (l.kind === "audio" || l.kind === "growth") {
      if (Number(l.w) && s < 1) l.w = round(Number(l.w) * s);
    } else if (s < 1) l.scale = round((Number(l.scale) || 1) * s);
  }
  if (layers.every((l) => l.id)) page.ratioOrigin = { ratio: keepOrigin ? keepOrigin.ratio : from, before, after: Object.fromEntries(layers.map((l) => [l.id, placeOf(l)])), scale: keepOrigin ? (Number(keepOrigin.scale) > 0 ? fine(Number(keepOrigin.scale) * s) : undefined) : fine(s) };
  else delete page.ratioOrigin;
  if (page.ratioOrigin && !(page.ratioOrigin.scale > 0)) delete page.ratioOrigin.scale;
  setPageRatio(page, to);
  return { scale: s, changed: true };
}
