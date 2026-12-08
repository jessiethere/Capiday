// Round 10 · Share Branding (Founder, 2026-12-08) — an optional Capiday mark
// on shared and exported pictures. It belongs to the export only: nothing is
// added to the journal, its pages, layers or media, and the picture keeps its
// size. The person's last choice is kept on this device (default: the logo
// alone); "none" stays none until they change it.
//
// Where it goes: in the bottom band of the picture, on paper that nothing of
// the page covers. "Covered" is measured from the picture itself: the page is
// drawn once with everything and once with only its paper / background, and
// every pixel that differs is the person's content (words, photos, video
// covers, the voice player, the date, stickers, the folio). The mark keeps a
// clear gap from all of it. It sits at the bottom-right, or the bottom-left
// when the right is taken — never centred under the person's words, where it
// would read like a caption (visual QA, 2026-12-08). If no such place exists,
// a smaller mark is tried, then (for Logo + words) the logo alone; if nothing
// fits, the picture is made without a mark and the preview says so — it
// never covers content.

export const BRAND_MODES = Object.freeze(["logo", "logo-en", "logo-zh", "none"]);
export const BRAND_DEFAULT = "logo";
export const BRAND_KEY = "little-days.brand-mark";
export const brandModeOf = (value) => (BRAND_MODES.includes(value) ? value : BRAND_DEFAULT);
// The words beside the logo (the brand's own names; never translated).
export const BRAND_WORDS = Object.freeze({ logo: "", "logo-en": "Capiday", "logo-zh": "开铺手帐", none: "" });
// Fonts from the shared font library (library.json): Libre Baskerville for
// "Capiday", LXGW WenKai for 开铺手帐 (both OFL).
export const BRAND_FONTS = Object.freeze({ "logo-en": "LD-vintage-serif", "logo-zh": "LD-zh-wenkai" });

// Sizes in units of the picture's width / 1080 (a 1080-wide picture: the
// logo 40 px tall, about 14 pt on a 375-pt-wide phone screen).
// `clear` is the gap kept from content; `halo` the room a soft halo behind
// the words needs on a busy background (inside the mark's own box).
export const MARK = Object.freeze({ logo: 40, text: 25, textZh: 23, gap: 11, margin: 40, tightMargin: 22, clear: 22, halo: 4, band: 0.16, cell: 4, smaller: 0.78 });

// Which cells of a grid hold content: `diff(x, y)` says whether the pixel at
// (x, y) of the band differs from the paper. Pure (no canvas), for tests.
export function occupancy(width, height, cell, diff) {
  const cols = Math.ceil(width / cell),
    rows = Math.ceil(height / cell);
  const busy = new Uint8Array(cols * rows);
  for (let y = 0; y < height; y++) {
    const r = Math.floor(y / cell) * cols;
    for (let x = 0; x < width; x++) if (diff(x, y)) busy[r + Math.floor(x / cell)] = 1;
  }
  return { cols, rows, cell, busy };
}
// Is the rectangle (in band pixels, already grown by the clear gap) free?
export function rectFree(grid, x, y, w, h) {
  const { cols, rows, cell, busy } = grid;
  const c0 = Math.max(0, Math.floor(x / cell)),
    c1 = Math.min(cols - 1, Math.floor((x + w - 1) / cell));
  const r0 = Math.max(0, Math.floor(y / cell)),
    r1 = Math.min(rows - 1, Math.floor((y + h - 1) / cell));
  if (x < 0 || y < 0) return false;
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (busy[r * cols + c]) return false;
  return true;
}
// The first free place for a mark of `boxes` sizes ([{ w, h }], preferred
// first), searched in this order: the normal margin, then a tighter one;
// lowest first; at each height bottom-right, then bottom-left (no centre).
// Coordinates are the picture's; the band starts at `bandTop`.
// → { x, y, w, h, size, margin } or null.
export function findSpot(grid, { W, H, bandTop, boxes, margins, clear, step }) {
  for (let size = 0; size < boxes.length; size++) {
    const { w, h } = boxes[size];
    for (const margin of margins) {
      for (let y = H - margin - h; y >= bandTop + clear; y -= step) {
        for (const x of [W - margin - w, margin]) {
          if (rectFree(grid, x - clear, y - bandTop - clear, w + clear * 2, h + clear * 2)) return { x, y, w, h, size, margin };
        }
      }
    }
  }
  return null;
}
