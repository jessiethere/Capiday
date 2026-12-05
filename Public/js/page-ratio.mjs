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
const halfOf = (l, hA) => {
  if ((l.kind === "photo" || l.kind === "video") && Number(l.h)) return ((Number(l.h) / 100) * hA) / 2;
  if (l.kind === "text") return 0.05 * (Number(l.scale) || 1);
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
  const need = Math.max(...layers.map((l) => Math.abs((Number(l.y) / 100) * hA - hA / 2) + halfOf(l, hA)));
  // Room on the new page: its half height, less a small margin.
  const room = hB / 2 - 0.02;
  return Math.max(full, Math.min(1, need > 0 ? room / need : 1));
}
// Would the page still read well in the new shape?
export function refitSafe(page, to) {
  const from = ratioKey(page);
  if (from === to) return true;
  // Back to the shape it had, with nothing moved since: it is given back as it was.
  if (page.ratioOrigin?.ratio === to && samePlaces(page.layers || [], page.ratioOrigin.after)) return true;
  const s = contentScale(page, from, to);
  if (s >= SAFE_SCALE) return true;
  // Pages without words (photos / videos only) only get smaller, never unreadable.
  return !(page.layers || []).some((l) => l.kind === "text" && !l.gen && String(l.text || "").trim());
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
  if (layers.every((l) => l.id)) page.ratioOrigin = { ratio: keepOrigin ? keepOrigin.ratio : from, before, after: Object.fromEntries(layers.map((l) => [l.id, placeOf(l)])) };
  else delete page.ratioOrigin;
  setPageRatio(page, to);
  return { scale: s, changed: true };
}
