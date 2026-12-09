import { MASK_SHAPES, shapePath } from "./shapes.mjs";
import { captionFit } from "./story-style.mjs";
import { boundText, boundMarks, isFolio, inkOnDark } from "./scrapbook-layout.mjs";
import { cropView } from "./crop.mjs";
import { runsOf } from "./rich-text.mjs";
import { FILM, fitRect, sameShape, signCard } from "./creative.mjs";
import { BRAND_WORDS, BRAND_FONTS, MARK, brandModeOf, occupancy, findSpot } from "./brand-mark.mjs";
import { originalOf, drawPaper as drawOriginalPaper, keepClear, folioClear } from "./originals.mjs";
import { clock } from "./voice-skin.mjs";
const safePhoto = (photo) =>
  typeof photo !== "string"
    ? ""
    : /^\/assets\/[a-z0-9-]+\.jpg$/i.test(photo)
      ? photo.slice(1)
      : /^data:image\/(jpeg|png|webp);base64,/.test(photo)
        ? photo
        : "";
export function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("图片无法读取"));
    image.src = source;
  });
}
// QA r4 (Z4-4): one picture that cannot be read (a file not on this device,
// a sticker or sample picture the browser cannot reach offline) no longer
// stops a whole PDF: a plain frame stands in for it, and the App is told
// (options.onMissingPicture) so it can say how many.
async function pagePicture(source, options = {}) {
  try {
    return await loadImage(source);
  } catch (error) {
    options.onMissingPicture?.(source);
    return missingPicture();
  }
}
function missingPicture() {
  const c = document.createElement("canvas");
  c.width = 400;
  c.height = 300;
  const g = c.getContext("2d");
  g.fillStyle = "#EFE9E1";
  g.fillRect(0, 0, 400, 300);
  g.strokeStyle = "#B8AE9F";
  g.lineWidth = 8;
  g.lineJoin = "round";
  g.strokeRect(140, 100, 120, 100);
  g.beginPath();
  g.moveTo(150, 190);
  g.lineTo(190, 145);
  g.lineTo(215, 170);
  g.lineTo(230, 155);
  g.lineTo(250, 190);
  g.stroke();
  return c;
}
// V10.103 · The Capiday logo pictures (Public/brand, from the official
// artwork) for exported covers and film cards. Loaded once; if one cannot be
// read the export goes on with the old text instead — never fails for it.
const BRAND_SRC = { mark: "brand/capiday-mark.png", wordmark: "brand/capiday-wordmark.png" };
const brandImages = {};
export function brandImage(name) {
  if (!BRAND_SRC[name] || typeof document === "undefined") return Promise.resolve(null);
  brandImages[name] ||= loadImage(new URL(BRAND_SRC[name], document.baseURI).href).catch(() => null);
  return brandImages[name];
}
// ---------- Round 10 · Share Branding (brand-mark.mjs) ----------
// The page drawn with its paper / background only, the same size as `page`
// (a day list under the page: its plain backing, so the list counts as content).
export async function paperOf(editor, options, page) {
  const paper = await renderJournalCanvas(editor, { ...options, paperOnly: true, dayList: [] });
  if (!page || (paper.width === page.width && paper.height === page.height)) return paper;
  const full = document.createElement("canvas");
  full.width = page.width;
  full.height = page.height;
  const ctx = full.getContext("2d");
  ctx.fillStyle = "#FBF6EC";
  ctx.fillRect(0, 0, full.width, full.height);
  ctx.drawImage(paper, 0, 0);
  return full;
}
// A plain card of one colour (the reference for a film's closing card).
export function plainLike(canvas, color) {
  const c = document.createElement("canvas");
  c.width = canvas.width;
  c.height = canvas.height;
  const ctx = c.getContext("2d");
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}
// Draws the chosen mark on `canvas` (in place, same size) where `paper` — the
// same picture without the person's content — shows nothing covered.
// → { placed, mode, rect?, scale?, dark?, reason? }. Never throws.
// Round 11 (SB-R10-1): how dark the band is — the median brightness (0 – 255)
// of the page's paper there, sampled every 4th pixel.
const MARK_DARK = 120; // darker than middle grey (午夜 ≈ 99; the red frame ≈ 94)
function bandMedian(data, W, H) {
  const lums = [];
  for (let y = 0; y < H; y += 4)
    for (let x = 0; x < W; x += 4) {
      const i = (y * W + x) * 4;
      lums.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
    }
  lums.sort((p, q) => p - q);
  return lums.length ? lums[Math.floor(lums.length / 2)] : 255;
}
export async function stampBrandMark(canvas, paper, mode, options = {}) {
  mode = brandModeOf(mode);
  if (!mode || mode === "none") return { placed: false, mode: "none", reason: "none" };
  try {
    if (!paper || paper.width !== canvas.width || paper.height !== canvas.height) return { placed: false, mode, reason: "size" };
    const logo = options.logo || (await brandImage("mark"));
    if (!logo) return { placed: false, mode, reason: "asset" };
    const W = canvas.width,
      H = canvas.height,
      u = W / 1080;
    const bandTop = Math.floor(H * (1 - MARK.band));
    const bandH = H - bandTop;
    const b = paper.getContext("2d").getImageData(0, bandTop, W, bandH).data;
    // Round 11 (SB-R10-1): on a dark page (the band behind the mark mostly
    // dark, e.g. 纯色 午夜) the logo's red frame and green leaves hardly show.
    // Until a reviewed light-on-dark logo exists, the mark there is its words
    // alone, in cream: "Capiday" (开铺手帐 for 「Logo + 开铺手帐」). The same
    // function draws the preview and the file, so they match.
    const bandLum = Math.round(bandMedian(b, W, bandH));
    const textOnly = (options.darkFallback ?? true) && bandLum < MARK_DARK;
    const wordsMode = textOnly ? (mode === "logo-zh" ? "logo-zh" : "logo-en") : mode;
    const words = BRAND_WORDS[wordsMode];
    const fontAt = (k) => `400 ${Math.round((wordsMode === "logo-zh" ? MARK.textZh : MARK.text) * u * k * (textOnly ? 1.15 : 1))}px "${BRAND_FONTS[wordsMode]}", ${wordsMode === "logo-zh" ? '"PingFang SC", sans-serif' : "Georgia, serif"}`;
    if (words && typeof document !== "undefined" && document.fonts) {
      await document.fonts.load(fontAt(1), words).catch(() => null);
      await document.fonts.load(fontAt(MARK.smaller), words).catch(() => null);
    }
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Preferred first: the full mark, the full mark smaller, then (for Logo +
    // words) the logo alone — rather than a mark crowded under the words.
    const sizes = textOnly ? [[1, true], [MARK.smaller, true]] : words ? [[1, true], [MARK.smaller, true], [1, false]] : [[1, false], [MARK.smaller, false]];
    const halo = Math.round(MARK.halo * u);
    const boxes = sizes.map(([k, withWords]) => {
      const lh = Math.round(MARK.logo * u * k),
        lw = textOnly ? 0 : Math.round((lh * logo.width) / logo.height);
      let tw = 0;
      if (withWords) {
        ctx.font = fontAt(k);
        tw = Math.ceil(ctx.measureText(words).width);
      }
      return { k, lh, lw, tw, withWords, w: lw + (withWords ? (textOnly ? 0 : Math.round(MARK.gap * u * k)) + tw + halo : 0), h: lh };
    });
    const a = ctx.getImageData(0, bandTop, W, bandH).data;
    const cell = Math.max(1, Math.round(MARK.cell * u));
    // Round 11: a Capiday Original's decorations (Captain, the seal, the corners)
    // are paper, not content, but the mark keeps clear of them too.
    // (options.keep: boxes on the 1080-wide page; options.keepPx: boxes already
    // in this canvas's pixels — a card with the page set on a mat.)
    const keep = [
      ...(options.keep || []).map((r) => ({ x0: r.x * u, y0: r.y * u - bandTop, x1: (r.x + r.w) * u, y1: (r.y + r.h) * u - bandTop })),
      ...(options.keepPx || []).map((r) => ({ x0: r.x, y0: r.y - bandTop, x1: r.x + r.w, y1: r.y + r.h - bandTop })),
    ];
    const grid = occupancy(W, bandH, cell, (x, y) => {
      if (keep.some((r) => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1)) return true;
      const i = (y * W + x) * 4;
      return Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 18;
    });
    const spot = findSpot(grid, { W, H, bandTop, boxes, margins: [Math.round(MARK.margin * u), Math.round(MARK.tightMargin * u)], clear: Math.round(MARK.clear * u), step: cell });
    if (globalThis.__brandTest) canvas.brandPaper = paper; // tests only: what "content" was measured against
    if (!spot) {
      ctx.restore();
      return { placed: false, mode, reason: "no-room" };
    }
    const box = boxes[spot.size];
    // The words' colour is chosen from the pixels behind them (the logo is
    // drawn as it is, never recoloured): deep sage or cream, whichever keeps
    // the better contrast against the darkest and lightest tenth of what is
    // behind. On a busy background (a pattern) a soft halo of the other
    // colour, inside the mark's own box, keeps the words readable — no box.
    const tx = textOnly ? spot.x : spot.x + box.lw + Math.round(MARK.gap * u * box.k);
    const lums = [];
    const x0 = box.withWords ? tx : spot.x;
    for (let y = spot.y - bandTop; y < spot.y - bandTop + box.h; y += 2)
      for (let x = x0; x < spot.x + box.w; x += 2) {
        const i = (y * W + x) * 4;
        lums.push(0.2126 * b[i] + 0.7152 * b[i + 1] + 0.0722 * b[i + 2]);
      }
    lums.sort((p, q) => p - q);
    const at = (f) => (lums.length ? lums[Math.min(lums.length - 1, Math.floor(f * lums.length))] : 240);
    const lo = at(0.1),
      hi = at(0.9);
    const rel = (l) => {
      const c = l / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const contrast = (p, q) => (Math.max(rel(p), rel(q)) + 0.05) / (Math.min(rel(p), rel(q)) + 0.05);
    const SAGE_LUM = 98,
      CREAM_LUM = 246;
    const dark = Math.min(contrast(CREAM_LUM, lo), contrast(CREAM_LUM, hi)) > Math.min(contrast(SAGE_LUM, lo), contrast(SAGE_LUM, hi));
    const busy = hi - lo > 70;
    if (!textOnly) ctx.drawImage(logo, spot.x, spot.y, box.lw, box.lh);
    if (box.withWords) {
      ctx.font = fontAt(box.k);
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      const ty = spot.y + box.lh / 2 + (wordsMode === "logo-zh" ? 0 : Math.round(1 * u));
      if (busy) {
        ctx.save();
        ctx.shadowColor = dark ? "rgba(40,36,30,.75)" : "rgba(251,246,236,.9)";
        ctx.shadowBlur = Math.max(1, halo * 0.5); // stays inside the halo room of the box
        ctx.fillStyle = dark ? "rgba(251,246,236,.96)" : "rgba(85,104,74,.96)";
        ctx.fillText(words, tx, ty);
        ctx.fillText(words, tx, ty);
        ctx.restore();
      } else {
        ctx.fillStyle = dark ? "rgba(251,246,236,.92)" : "rgba(85,104,74,.92)";
        ctx.fillText(words, tx, ty);
      }
    }
    ctx.restore();
    return { placed: true, mode, rect: { x: spot.x, y: spot.y, w: box.w, h: box.h }, scale: box.k, dark, busy, textOnly, bandLum, wordsDropped: Boolean(words) && !box.withWords && !textOnly };
  } catch {
    return { placed: false, mode, reason: "draw" };
  }
}
// A page picture with the chosen mark (options.brand; none when absent).
// Round 11 (QA: the mark sat on Captain in a 回忆卡片 / PDF): an Original
// paper's decorations as boxes in a canvas's pixels, for a page drawn at
// `rect` (x, y, w, h) of that canvas (the whole canvas when absent).
export function paperKeepPx(editor, pageW, pageH, rect = null) {
  const original = originalOf(editor?.backdrop);
  if (!original) return [];
  const r = rect || { x: 0, y: 0, w: pageW, h: pageH };
  const k = r.w / 1080;
  return keepClear(original, Math.round(pageH / (pageW / 1080))).map((z) => ({ x: r.x + z.x * k, y: r.y + z.y * k, w: z.w * k, h: z.h * k }));
}
export async function renderJournalBranded(editor, options = {}) {
  const canvas = await renderJournalCanvas(editor, options);
  const original = originalOf(editor.backdrop);
  const keep = original ? keepClear(original, Math.round(canvas.height / (canvas.width / 1080))) : [];
  canvas.brandMark = options.brand && options.brand !== "none" ? await stampBrandMark(canvas, await paperOf(editor, options, canvas), options.brand, { keep }) : { placed: false, mode: "none", reason: "none" };
  return canvas;
}
// Alignment chosen for a page's title / words (V10.1): where the text starts
// inside its box; without a choice the page's own alignment stays.
function alignIn(ctx, style, left, width, fallbackX) {
  const align = ["left", "center", "right"].includes(style?.align) ? style.align : null;
  if (!align) return fallbackX;
  ctx.textAlign = align;
  return align === "left" ? left : align === "right" ? left + width : left + width / 2;
}
// Round 11 (SB-R10-6, VQA-R10-6): the export breaks lines as the page does
// in the editor and the reader (white-space: pre-wrap, overflow-wrap:
// anywhere): an English word is never cut in two unless it is longer than
// the line, closing marks (，。、！？」 …) stay at the end of the line before
// and opening marks (「（“ …) with what follows, and the spaces where a line
// breaks hang at its end. `widthOf(a, b)` measures characters a … b-1; the
// result is the lines as [start, end) (the end without the hanging spaces).
const OPENING = /[（「『【《〈〔［｛“‘(\[{]/u;
const CLOSING = /[，。、；：！？）」』】》〉〕］｝”’,.;:!?)\]}%…‥・·ー～〜]/u;
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const WORDY = /[\p{L}\p{N}\p{M}'’_\-]/u;
const wordy = (c) => WORDY.test(c) && !CJK.test(c);
export function breakLines(chars, width, widthOf) {
  const lines = [];
  const n = chars.length;
  let start = 0; // where the line starts
  let end = 0; // where its words end (spaces after them not counted)
  let soft = false; // the line began where a longer one broke
  let i = 0;
  while (i < n) {
    const c = chars[i];
    if (c === "\n") {
      lines.push([start, end]);
      start = end = ++i;
      soft = false;
      continue;
    }
    if (/\s/u.test(c)) {
      // spaces where a line broke hang on the line before (as pre-wrap)
      if (soft && end === start) start = end = i + 1;
      i++;
      continue;
    }
    // One piece that is not cut: opening marks, a word (or one CJK
    // character, or one other sign), then its closing marks.
    let j = i;
    while (j < n && OPENING.test(chars[j])) j++;
    if (j < n && !/\s/u.test(chars[j])) {
      if (wordy(chars[j])) while (j < n && wordy(chars[j])) j++;
      else j++;
    }
    while (j < n && CLOSING.test(chars[j])) j++;
    if (widthOf(start, j) > width && (end > start || (start < i && widthOf(i, j) <= width))) {
      // (a line of only spaces before a word that fits a line: the spaces
      // stay on a line of their own, as the page shows them)
      lines.push([start, end > start ? end : i]);
      start = end = i;
      soft = true;
    }
    // longer than a whole line on its own: cut where the line is full
    for (let k = i + 1; k < j; k++) {
      if (widthOf(start, k + 1) > width && k > start) {
        lines.push([start, k]);
        start = k;
        soft = true;
      }
    }
    end = j;
    i = j;
  }
  lines.push([start, end]);
  return lines;
}
// Returns how many lines the words need (all of them, drawn or not), so a
// caller can check nothing was left out. `measureOnly` draws nothing.
function wrapText(ctx, text, x, y, width, lineHeight, maxLines, measureOnly = false) {
  const chars = [...String(text ?? "")];
  const lines = breakLines(chars, width, (a, b) => ctx.measureText(chars.slice(a, b).join("")).width);
  if (!measureOnly) lines.slice(0, maxLines).forEach(([a, b], row) => ctx.fillText(chars.slice(a, b).join(""), x, y + row * lineHeight));
  return lines.length;
}
// V2 · Titles on the cover / closing card: English breaks between words
// (Chinese anywhere); returns the number of lines drawn, so what comes under
// the title moves down instead of overlapping it.
function wrapWords(ctx, text, x, y, width, lineHeight, maxLines) {
  const bits = String(text || "").match(/[A-Za-z0-9'’.,:;!?&()\-–—]+\s*|\s+|./gu) || [];
  const lines = [];
  let line = "";
  for (const bit of bits) {
    if (line && ctx.measureText((line + bit).trimEnd()).width > width) {
      lines.push(line.trimEnd());
      line = bit.trimStart();
    } else line += bit;
  }
  if (line.trim()) lines.push(line.trimEnd());
  const shown = lines.slice(0, maxLines);
  if (lines.length > maxLines) {
    let last = shown[maxLines - 1];
    while (last && ctx.measureText(`${last}…`).width > width) last = last.slice(0, -1);
    shown[maxLines - 1] = `${last.trimEnd()}…`;
  }
  shown.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return shown.length;
}
// The same wrapping for words with bold / italic / underline / strikethrough
// on parts of them (V10.6). Without marks it is exactly wrapText. Each piece
// is measured and drawn in its own face; lines are placed by ctx.textAlign.
function wrapRich(ctx, text, marks, x, y, width, lineHeight, maxLines, measureOnly = false) {
  if (!Array.isArray(marks) || !marks.length) return wrapText(ctx, text, x, y, width, lineHeight, maxLines, measureOnly);
  const base = ctx.font;
  const match = /^(?:(italic|oblique)\s+)?(?:(\d{3}|bold|normal)\s+)?(\d+(?:\.\d+)?)px\s+(.+)$/.exec(base.trim());
  if (!match) return wrapText(ctx, text, x, y, width, lineHeight, maxLines, measureOnly);
  const size = Number(match[3]);
  const fontOf = (run) => `${run.italic || match[1] ? "italic " : ""}${run.bold ? 700 : match[2] || 400} ${size}px ${match[4]}`;
  // Characters with their look, cut into lines (as wrapText cuts them).
  const items = [];
  for (const run of runsOf(text, marks)) {
    ctx.font = fontOf(run);
    for (const char of run.text) items.push({ char, run, w: char === "\n" ? 0 : ctx.measureText(char).width });
  }
  ctx.font = base;
  const sums = [0];
  items.forEach((item, k) => sums.push(sums[k] + item.w));
  const lines = breakLines(
    items.map((item) => item.char),
    width,
    (a, b) => sums[b] - sums[a],
  ).map(([a, b]) => items.slice(a, b));
  if (measureOnly) return lines.length;
  const align = ctx.textAlign;
  const baseline = ctx.textBaseline;
  // Where the underline / strike sit, from the text's baseline setting.
  const middle = baseline === "middle" ? 0 : baseline === "top" || baseline === "hanging" ? size * 0.5 : -size * 0.32;
  const thick = Math.max(2, size * 0.06);
  ctx.textAlign = "left";
  lines.slice(0, maxLines).forEach((line, row) => {
    const total = line.reduce((sum, item) => sum + item.w, 0);
    let cx = align === "center" ? x - total / 2 : align === "right" || align === "end" ? x - total : x;
    const cy = y + row * lineHeight;
    let k = 0;
    while (k < line.length) {
      let end = k + 1;
      while (end < line.length && line[end].run === line[k].run) end++;
      const piece = line.slice(k, end);
      const w = piece.reduce((sum, item) => sum + item.w, 0);
      const run = piece[0].run;
      ctx.font = fontOf(run);
      ctx.fillText(piece.map((item) => item.char).join(""), cx, cy);
      if (run.underline) ctx.fillRect(cx, cy + middle + size * 0.52, w, thick);
      if (run.strike) ctx.fillRect(cx, cy + middle - thick / 2 + size * 0.04, w, thick);
      cx += w;
      k = end;
    }
  });
  ctx.font = base;
  ctx.textAlign = align;
  return lines.length;
}
// V10.117 (CAP-154, data integrity): words are never left out of a PDF or
// picture. Where they fit in `maxLines` lines, nothing changes (the page
// looks as before). Where there are more, every line is drawn: first using
// the room down to `bottom`, then — only if that is not enough — a smaller
// size. Returns { lines, drawn, factor } so a check can see nothing was cut.
function fitRich(ctx, text, marks, x, y, width, lineHeight, maxLines, bottom) {
  const need = wrapRich(ctx, text, marks, x, y, width, lineHeight, Infinity, true);
  if (need <= maxLines || need * lineHeight <= Math.max(lineHeight, bottom - y)) {
    const drawn = wrapRich(ctx, text, marks, x, y, width, lineHeight, Infinity);
    return { lines: drawn, drawn, factor: 1 };
  }
  const base = ctx.font;
  const match = /(\d+(?:\.\d+)?)px/.exec(base);
  const size = match ? Number(match[1]) : 16;
  let factor = 1;
  let lines = need;
  // Smaller in small steps until every line fits; a floor of 1px so even
  // thousands of characters end up on the page rather than off it.
  while (factor > 0.06 && lines * lineHeight * factor > Math.max(lineHeight * factor, bottom - y)) {
    factor -= 0.04;
    ctx.font = base.replace(/(\d+(?:\.\d+)?)px/, `${Math.max(1, size * factor).toFixed(2)}px`);
    lines = wrapRich(ctx, text, marks, x, y, width, lineHeight * factor, Infinity, true);
  }
  const drawn = wrapRich(ctx, text, marks, x, y, width, lineHeight * factor, Infinity);
  ctx.font = base;
  return { lines: drawn, drawn, factor };
}
// Draws a photo layer with its relative size, crop (object-position + zoom)
// and frame, matching the DOM canvas closely.
// Shadow + cut-out for round / arch / heart pictures (no white border).
function drawMasked(ctx, shape, w, h, draw) {
  ctx.save();
  ctx.shadowColor = "rgba(93,73,60,.22)";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#3F3A33";
  shapePath(ctx, shape, -w / 2, -h / 2, w, h);
  ctx.fill();
  ctx.restore();
  ctx.save();
  shapePath(ctx, shape, -w / 2, -h / 2, w, h);
  ctx.clip();
  draw(-w / 2, -h / 2, w, h);
  ctx.restore();
}
function drawCover(ctx, source, sw, sh, x, y, w, h, px = 0.5, py = 0.5, zoom = 1) {
  const cover = Math.max(w / sw, h / sh) * zoom;
  ctx.drawImage(source, x + (w - sw * cover) * px, y + (h - sh * cover) * py, sw * cover, sh * cover);
}
function drawPhotoLayer(ctx, image, layer) {
  const w = ((Number(layer.w) || 42) / 100) * 1080,
    h = ((Number(layer.h) || 34) / 100) * PH;
  if (MASK_SHAPES.includes(layer.shape)) {
    const crop = cropView(layer);
    drawMasked(ctx, layer.shape, w, h, (x, y, dw, dh) =>
      drawCover(ctx, image, image.width, image.height, x, y, dw, dh, crop.x / 100, crop.y / 100, crop.zoom),
    );
    return;
  }
  const frame = layer.frame || "border";
  const pad =
    frame === "bare" || frame === "rounded"
      ? 0
      : frame === "polaroid"
        ? 18
        : 10;
  const bottom = frame === "polaroid" ? 54 : pad;
  if (pad) {
    ctx.fillStyle = "#FFFDF8";
    ctx.shadowColor = "rgba(93,73,60,.18)";
    ctx.shadowBlur = 10;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowBlur = 0;
  }
  const iw = w - pad * 2,
    ih = h - pad - bottom,
    crop = cropView(layer),
    zoom = crop.zoom,
    px = crop.x / 100,
    py = crop.y / 100;
  const cover = Math.max(iw / image.width, ih / image.height) * zoom;
  const dw = image.width * cover,
    dh = image.height * cover;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-w / 2 + pad, -h / 2 + pad, iw, ih);
  ctx.clip();
  ctx.drawImage(
    image,
    -w / 2 + pad + (iw - dw) * px,
    -h / 2 + pad + (ih - dh) * py,
    dw,
    dh,
  );
  ctx.restore();
  if (layer.tape) {
    ctx.fillStyle = "rgba(225,185,178,.75)";
    ctx.save();
    ctx.translate(0, -h / 2);
    ctx.rotate((-5 * Math.PI) / 180);
    ctx.fillRect(-w * 0.18, -16, w * 0.36, 32);
    ctx.restore();
  }
}
// Paper patterns for the V3.1+ paper styles (matches styles.css).
function drawPaper(ctx, template) {
  const lines = (color, step, vertical) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (let p = step; p < (vertical ? 1080 : PH); p += step) {
      ctx.beginPath();
      if (vertical) {
        ctx.moveTo(p, 0);
        ctx.lineTo(p, PH);
      } else {
        ctx.moveTo(0, p);
        ctx.lineTo(1080, p);
      }
      ctx.stroke();
    }
  };
  if (template === "grid") {
    lines("#E7E1D3", 54, false);
    lines("#E7E1D3", 54, true);
  } else if (template === "lined") {
    lines("#DCE3EC", 68, false);
    ctx.strokeStyle = "#EBC4BE";
    ctx.beginPath();
    ctx.moveTo(110, 0);
    ctx.lineTo(110, PH);
    ctx.stroke();
  } else if (template === "kraft") {
    ctx.fillStyle = "rgba(120,90,50,.08)";
    for (let i = 0; i < 2600; i++)
      ctx.fillRect((i * 397) % 1080, (i * 613) % PH, 3, 2);
  } else if (template === "gingham") {
    ctx.fillStyle = "rgba(232,180,170,.22)";
    for (let p = 0; p < PH; p += 90) ctx.fillRect(0, p, 1080, 45);
    for (let p = 0; p < 1080; p += 90) ctx.fillRect(p, 0, 45, PH);
  } else if (template === "berry") {
    ctx.fillStyle = "#F0C9C9";
    for (let x = 30; x < 1080; x += 90)
      for (let y = 30; y < PH; y += 90) {
        ctx.beginPath();
        ctx.arc(x + ((y / 90) % 2) * 45, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
  } else if (template === "watercolor") {
    for (const [x, y, r, c] of [
      [180, 200, 420, "rgba(232,207,207,.45)"],
      [920, 1150, 480, "rgba(201,215,193,.45)"],
      [900, 260, 300, "rgba(216,227,238,.5)"],
    ]) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1080, PH);
    }
  }
}
// V10.99 · A page is 1080 wide; its height is 1350 (4:5, paper) or 1920
// (9:16, a phone memory book page: `pageRatio: "9:16"`). Set at the start of
// each page drawing (pages are drawn one at a time).
let PH = 1350;
// V10.112: 1080 for a square (1:1) page.
export const pageHeightOf = (page) => (page?.pageRatio === "9:16" ? 1920 : page?.pageRatio === "1:1" ? 1080 : 1350);
export async function renderJournalCanvas(editor, options = {}) {
  PH = pageHeightOf(editor);
  const resolvePhoto = options.resolvePhoto || safePhoto;
  const dayPage = options.dayPage !== false;
  const canvas = document.createElement("canvas");
  // V10.78 · CAP-E004: `scale` 2 draws the same page at 2160 × 2700 (high
  // definition for a single page). Everything below is in 1080 × 1350 units.
  const scale = options.scale === 2 ? 2 : 1;
  canvas.width = 1080 * scale;
  canvas.height = PH * scale;
  const ctx = canvas.getContext("2d");
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.fillStyle =
    {
      vintage: "#EEE6D5",
      cute: "#FFFAF2",
      grid: "#FFFEFA",
      lined: "#FFFDF8",
      kraft: "#D9C3A1",
      gingham: "#FFF9F6",
      berry: "#FFF7F5",
      watercolor: "#FBF8F4",
    }[editor.template] || "#FFFDFA";
  ctx.fillRect(0, 0, 1080, PH);
  if (editor.template === "cute") {
    ctx.fillStyle = "#E4D5BB";
    for (let x = 0; x < 1080; x += 40)
      for (let y = 0; y < PH; y += 40) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
  }
  if (editor.template === "vintage") {
    ctx.strokeStyle = "#D8CEB9";
    for (let y = 0; y < PH; y += 75) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1080, y);
      ctx.stroke();
    }
  }
  drawPaper(ctx, editor.template);
  // Round 11 · Capiday Originals: the paper (colour, fibre, decorations) as on screen.
  const original = originalOf(editor.backdrop);
  if (original) await drawOriginalPaper(ctx, original, 1080, PH, (src) => loadImage(resolvePhoto(src) || src));
  const backdropMatch = /^(scene|photo|media):([a-z0-9-]+)$/i.exec(editor.backdrop || "");
  const backdrop =
    !original &&
    backdropMatch &&
    (backdropMatch[1] === "media"
      ? resolvePhoto(editor.backdrop) && { tone: "light" }
      : (backdropMatch[1] === "scene" ? options.catalog?.scenes : options.catalog?.photos)?.find((item) => item.id === backdropMatch[2]));
  if (backdrop) {
    try {
      const image = await loadImage(resolvePhoto(editor.backdrop));
      const ratio = Math.max(1080 / image.width, PH / image.height);
      if (backdropMatch[1] === "media") {
        // My own photo: whole, over a soft blurred copy (as on screen).
        ctx.save();
        if ("filter" in ctx) ctx.filter = "blur(36px) saturate(1.1)";
        ctx.drawImage(image, (1080 - image.width * ratio) / 2 - 40, (PH - image.height * ratio) / 2 - 40, image.width * ratio + 80, image.height * ratio + 80);
        ctx.restore();
        ctx.fillStyle = "rgba(255,253,248,.35)";
        ctx.fillRect(0, 0, 1080, PH);
        // Round 10 · Share Branding: the paper alone (the person's own photo is content).
        if (options.paperOnly) return canvas;
        const fit = Math.min(1080 / image.width, PH / image.height);
        ctx.drawImage(image, (1080 - image.width * fit) / 2, (PH - image.height * fit) / 2, image.width * fit, image.height * fit);
      } else ctx.drawImage(image, (1080 - image.width * ratio) / 2, (PH - image.height * ratio) / 2, image.width * ratio, image.height * ratio);
    } catch {
      // Keep the plain paper if the background cannot load.
    }
  }
  // Round 10 · Share Branding: the page's paper and background only (no
  // words, photos, players, date or stickers) — what the mark may sit on.
  if (options.paperOnly) return canvas;
  const darkBackdrop = backdrop?.tone === "dark";
  const designed = editor.layoutTemplate === "scrapbook" || (dayPage && editor.layoutTemplate === "timeline");
  if (backdrop && !designed && (dayPage || editor.layoutTemplate === "text")) {
    ctx.fillStyle = darkBackdrop ? "rgba(18,16,30,.58)" : "rgba(255,255,255,.74)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(76, 824, 928, 482, 36);
    else ctx.rect(76, 824, 928, 482);
    ctx.fill();
  }
  if (dayPage && editor.photo && !resolvePhoto(editor.photo) && /^media:/.test(String(editor.photo))) options.onMissingPicture?.(editor.photo);
  if (dayPage && resolvePhoto(editor.photo)) {
    ctx.save();
    ctx.translate(540, 430);
    ctx.rotate((-4 * Math.PI) / 180);
    ctx.fillStyle = "#FFFDFB";
    ctx.fillRect(-400, -310, 800, 635);
    const image = await pagePicture(resolvePhoto(editor.photo), options);
    const ratio = Math.max(760 / image.width, 560 / image.height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-380, -290, 760, 560);
    ctx.clip();
    ctx.drawImage(
      image,
      (-image.width * ratio) / 2,
      -10 - (image.height * ratio) / 2,
      image.width * ratio,
      image.height * ratio,
    );
    ctx.restore();
    ctx.restore();
    ctx.fillStyle = editor.template === "cute" ? "#DDBBB3BB" : "#C5CEB1BB";
    ctx.fillRect(405, 90, 270, 65);
  }
  const font = options.fontFamily
    ? options.fontFamily(editor.font, options.catalog)
    : editor.font === "serif"
      ? 'Georgia, "Songti SC", SimSun, serif'
      : editor.font === "rounded"
        ? '"Trebuchet MS", "Microsoft YaHei", sans-serif'
        : "sans-serif";
  await document.fonts.ready;
  if (!dayPage && editor.layoutTemplate === "line") {
    // Photo + one line: one sentence on a frosted strip at the bottom.
    const lineTitleFont = `500 ${Number(editor.textStyle?.size) >= 10 ? Math.min(60, Number(editor.textStyle.size)) * 3.375 * 0.8 : 54}px ${font}`;
    const lineBodyFont = `34px ${options.fontFamily ? options.fontFamily(editor.bodyFont || editor.font, options.catalog) : font}`;
    // CAP-154: the strip grows upward (as on screen) when the words need
    // more lines than the usual one or two; nothing is left out.
    ctx.font = lineTitleFont;
    const titleNeed = wrapRich(ctx, editor.title || "", editor.titleMarks, 0, 0, 860, 66, Infinity, true);
    ctx.font = lineBodyFont;
    const bodyNeed = editor.body ? wrapRich(ctx, editor.body, editor.bodyMarks, 0, 0, 860, 44, Infinity, true) : 0;
    const usual = titleNeed <= (editor.body ? 1 : 2) && bodyNeed <= 1;
    const stripBottom = 1294;
    const stripTop = usual ? 1112 : Math.max(60, stripBottom - (28 + titleNeed * 66 + (bodyNeed ? 12 + bodyNeed * 44 : 0) + 32));
    ctx.fillStyle = darkBackdrop ? "rgba(18,16,30,.55)" : "rgba(255,255,255,.8)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(65, stripTop, 950, stripBottom - stripTop, 38);
    else ctx.rect(65, stripTop, 950, stripBottom - stripTop);
    ctx.fill();
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const lineColor = /^#[0-9a-f]{6}$/i.test(editor.textStyle?.color || "") ? editor.textStyle.color : null;
    ctx.fillStyle = darkBackdrop ? "#FFFFFF" : lineColor || "#2F2A26";
    ctx.font = lineTitleFont;
    let bodyTop = 1218;
    if (usual) wrapRich(ctx, editor.title || "", editor.titleMarks, alignIn(ctx, editor.textStyle, 110, 860, 540), editor.body ? 1140 : 1165, 860, 66, editor.body ? 1 : 2);
    else {
      const room = stripBottom - 32 - (stripTop + 28);
      const titleRoom = bodyNeed ? Math.max(66, (room * titleNeed * 66) / (titleNeed * 66 + 12 + bodyNeed * 44)) : room;
      const fit = fitRich(ctx, editor.title || "", editor.titleMarks, alignIn(ctx, editor.textStyle, 110, 860, 540), stripTop + 28, 860, 66, 0, stripTop + 28 + titleRoom);
      bodyTop = stripTop + 28 + Math.min(titleRoom, fit.drawn * 66 * fit.factor) + 12;
    }
    if (editor.body) {
      ctx.fillStyle = darkBackdrop ? "#E9E4F5" : "#8D857B";
      ctx.font = lineBodyFont;
      ctx.textAlign = "center";
      if (usual) wrapRich(ctx, editor.body, editor.bodyMarks, alignIn(ctx, editor.bodyStyle, 110, 860, 540), 1218, 860, 44, 1);
      else fitRich(ctx, editor.body, editor.bodyMarks, alignIn(ctx, editor.bodyStyle, 110, 860, 540), bodyTop, 860, 44, 0, stripBottom - 32);
    }
    ctx.restore();
  }
  // A timeline cover (today's story) is all layers: no title / words / mood.
  if ((dayPage && !designed) || editor.layoutTemplate === "text") {
    const titleColor = editor.textStyle?.color || "#2F2A26";
    ctx.fillStyle = darkBackdrop && /^#2f2a26$/i.test(titleColor) ? "#FFFFFF" : titleColor;
    ctx.font = `${editor.textStyle?.weight || 400} ${(editor.textStyle?.size || 16) * 3.375}px ${font}`;
    // CAP-154: a text page that is only words (not a day cover) prints no
    // placeholder name the writer never typed.
    const shownTitle = editor.title || (dayPage ? "今天的小美好" : "");
    const titleFontNow = ctx.font;
    const bodyColor = /^#[0-9a-f]{6}$/i.test(editor.bodyStyle?.color || "") ? editor.bodyStyle.color : null;
    const bodyFont = options.fontFamily
      ? options.fontFamily(editor.bodyFont || editor.font, options.catalog)
      : font;
    const bodySize = Number(editor.bodyStyle?.size) >= 10 ? Math.min(60, Number(editor.bodyStyle.size)) * 3.375 : 34;
    // How many lines the words really need at the usual size.
    const titleNeed = wrapRich(ctx, shownTitle, editor.title ? editor.titleMarks : null, 0, 0, 820, 78, Infinity, true);
    ctx.font = `${bodySize}px ${bodyFont}`;
    const bodyNeed = editor.body ? wrapRich(ctx, editor.body, editor.bodyMarks, 0, 0, 820, 58, Infinity, true) : 0;
    ctx.font = titleFontNow;
    if (titleNeed <= 2 && bodyNeed <= 3) {
      // Fits the usual places: drawn exactly as before.
      ctx.save();
      wrapRich(ctx, shownTitle, editor.title ? editor.titleMarks : null, alignIn(ctx, editor.textStyle, 129, 820, 129), 910, 820, 78, 2);
      ctx.restore();
      ctx.fillStyle = bodyColor || (darkBackdrop ? "#E9E4F5" : "#998C7A");
      ctx.font = `${bodySize}px ${bodyFont}`;
      ctx.save();
      wrapRich(ctx, editor.body || "", editor.bodyMarks, alignIn(ctx, editor.bodyStyle, 129, 820, 129), 1110, 820, 58, 3);
      ctx.restore();
    } else {
      // CAP-154 · more words than the usual 2 + 3 lines (a long text page,
      // or a long day note): set from near the top, like the long-words page
      // on screen, and every line printed — smaller only if the page is full.
      // Round 6 (QA-C QC-6): below the page's date in the corner (it sat on
      // the first line of a long name).
      const top = dayPage ? 910 : Math.max(Math.round(PH * 0.07), 150);
      const bottom = PH - 50;
      ctx.save();
      let y = top;
      if (shownTitle) {
        const titleRoom = bodyNeed ? Math.max(78, Math.min(titleNeed * 78, (bottom - top) * 0.35)) : bottom - top;
        const fit = fitRich(ctx, shownTitle, editor.title ? editor.titleMarks : null, alignIn(ctx, editor.textStyle, 129, 820, 129), top, 820, 78, 0, top + titleRoom);
        y = top + Math.min(titleRoom, fit.drawn * 78 * fit.factor) + 40;
      }
      ctx.restore();
      ctx.fillStyle = bodyColor || (darkBackdrop ? "#E9E4F5" : "#998C7A");
      ctx.font = `${bodySize}px ${bodyFont}`;
      ctx.save();
      if (editor.body) fitRich(ctx, editor.body, editor.bodyMarks, alignIn(ctx, editor.bodyStyle, 129, 820, 129), dayPage ? Math.max(y, 1110) : y, 820, 58, 0, bottom);
      ctx.restore();
    }
    ctx.font = "125px sans-serif";
    ctx.fillText(editor.mood || "", 875, 820);
  }
  for (const layer of editor.layers) {
    if (layer.kind === "photo" && !layer.mediaRef) continue; // empty template frame
    if (isFolio(layer) && (typeof options.folioFor === "function" ? !options.folioFor(editor) : options.hideFolio)) continue; // V10.99/V10.101: the CAPIDAY footer is optional (per book)
    if (isFolio(layer) && !folioClear(originalOf(editor.backdrop), 1080 / PH, layer)) continue; // Round 11: not on an Original's art
    ctx.save();
    ctx.translate((layer.x / 100) * 1080, (layer.y / 100) * PH);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.scale(layer.scale, layer.scale);
    if (layer.kind === "video" || layer.kind === "audio") {
      const clip = (editor.media || []).find((item) => item.id === layer.clipId);
      if (clip && layer.kind === "audio") drawAudioTicket(ctx, layer, clip, font, editor);
      // Video frames are drawn live by the video export. QA r3 (CAP-125): a
      // PDF or a still of a page (videoPoster) shows the video's cover frame.
      if (clip && layer.kind === "video" && (!options.skipVideo || options.videoPoster))
        drawVideoLayer(ctx, await videoStill(resolvePhoto(clip.source), resolvePhoto(clip.poster || "")), layer);
      ctx.restore();
      continue;
    }
    const asset =
      layer.assetId &&
      options.catalog?.stickers.find((item) => item.id === layer.assetId);
    const source = asset
      ? `library/stickers/${asset.file}`
      : layer.kind === "photo"
        ? resolvePhoto(layer.mediaRef)
        : "";
    // Round 6 (QA-D N4): a page's own photo whose file is not on this device
    // was left out without a word; it gets the same plain frame and is
    // counted like any picture that cannot be read.
    if (!source && layer.kind === "photo" && layer.mediaRef && layer.w != null) {
      options.onMissingPicture?.(layer.mediaRef);
      drawPhotoLayer(ctx, missingPicture(), layer);
      ctx.restore();
      continue;
    }
    if (source && layer.kind === "photo" && layer.w != null) {
      drawPhotoLayer(ctx, await pagePicture(source, options), layer);
      ctx.restore();
      continue;
    }
    if (layer.kind === "growth") {
      const card = options.growthCard?.(layer);
      const width = ((Number(layer.w) || 62) / 100) * 1080;
      // CAP-154: the card grows with a note of more than two lines (as on
      // screen) so the note is printed whole.
      ctx.font = `30px ${font}`;
      const noteLines = card?.note ? wrapText(ctx, card.note, 0, 0, width - 68, 40, Infinity, true) : 0;
      const height = card?.note ? 200 + Math.max(0, noteLines - 2) * 40 : 140;
      // A soft label with a check (like the page): tint, rounded, no border.
      ctx.fillStyle = "rgba(232,237,222,.92)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-width / 2, -height / 2, width, height, 26);
      else ctx.rect(-width / 2, -height / 2, width, height);
      ctx.fill();
      ctx.fillStyle = "rgba(225,185,178,.7)";
      ctx.fillRect(-width / 2 + 24, -height / 2 - 14, 90, 28);
      ctx.fillStyle = "#7D8E66";
      ctx.beginPath();
      ctx.arc(-width / 2 + 52, -height / 2 + 48, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-width / 2 + 43, -height / 2 + 48);
      ctx.lineTo(-width / 2 + 50, -height / 2 + 56);
      ctx.lineTo(-width / 2 + 62, -height / 2 + 40);
      ctx.stroke();
      ctx.fillStyle = "#3F4A35";
      ctx.textBaseline = "top";
      ctx.font = `600 38px ${font}`;
      wrapText(ctx, card?.title || layer.text || "", -width / 2 + 88, -height / 2 + 26, width - 120, 48, 1);
      ctx.fillStyle = "#7A7166";
      ctx.font = `30px ${font}`;
      wrapText(ctx, card?.facts || "", -width / 2 + 88, -height / 2 + 78, width - 120, 40, 1);
      ctx.fillStyle = "#2F2A26";
      wrapText(ctx, card?.note || "", -width / 2 + 34, -height / 2 + 124, width - 68, 40, Infinity);
      ctx.restore();
      continue;
    }
    if (source) {
      const image = await pagePicture(source, options);
      const size = layer.kind === "photo" ? 450 : 184;
      if (layer.kind === "photo") {
        ctx.fillStyle = "#FFFDF8";
        ctx.fillRect(-size / 2 - 10, -size / 2 - 10, size + 20, size + 40);
        const side = Math.min(image.width, image.height);
        ctx.drawImage(
          image,
          (image.width - side) / 2,
          (image.height - side) / 2,
          side,
          side,
          -size / 2,
          -size / 2,
          size,
          size,
        );
      } else ctx.drawImage(image, -size / 2, -size / 2, size, size);
      ctx.restore();
      continue;
    }
    if (layer.kind === "text") {
      // Words bound to a Moment (Quick Create V2) are read from the page.
      const words = layer.bind ? boundText(layer, editor) : layer.text;
      if (!words) {
        ctx.restore();
        continue;
      }
      const family = options.fontFamily
        ? options.fontFamily(layer.fontId || editor.font, options.catalog)
        : font;
      const size = (layer.fontSize || 16) * 3.375;
      ctx.font = `${layer.weight || 400} ${size}px ${family}`;
      ctx.fillStyle = darkBackdrop && !layer.chip ? inkOnDark(layer.color) : layer.color || "#2F2A26";
      // The box is the layer's own width (as on screen), aligned inside it.
      const align = ["left", "center", "right"].includes(layer.align) ? layer.align : "left";
      const width = layer.w != null ? (Math.max(10, Math.min(100, Number(layer.w))) / 100) * 1080 : 700;
      ctx.textAlign = align;
      // Centred on the layer's point like on screen, whatever the line count.
      const lineHeight = size * 1.4;
      const layerMarks = layer.bind ? boundMarks(layer, editor, words) : layer.marks;
      // CAP-154 (data integrity): every line is drawn. It used to stop at 6
      // lines, so a long text box lost the rest of its words in the PDF.
      // Only when the words are taller than the page do they get smaller.
      let lines = Math.max(1, wrapRich(ctx, words, layerMarks, 0, 0, width, lineHeight, Infinity, true));
      let shrink = 1;
      const roomH = (PH * 0.96) / Math.max(0.2, Number(layer.scale) || 1);
      while (lines * lineHeight * shrink > roomH && shrink > 0.08) {
        shrink -= 0.04;
        ctx.font = `${layer.weight || 400} ${size * shrink}px ${family}`;
        lines = Math.max(1, wrapRich(ctx, words, layerMarks, 0, 0, width, lineHeight * shrink, Infinity, true));
      }
      ctx.textBaseline = "middle";
      if (/^#[0-9a-f]{6}$/i.test(layer.chip || "")) {
        // A small coloured label behind the words (playful time chips).
        const textW = Math.min(width, ctx.measureText(String(words)).width) + size * 0.9;
        const chipX = align === "left" ? -width / 2 - size * 0.45 : align === "right" ? width / 2 - textW + size * 0.45 : -textW / 2;
        const color = ctx.fillStyle;
        ctx.fillStyle = layer.chip;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(chipX, -size * 0.75, textW, size * 1.5, size * 0.75);
        else ctx.rect(chipX, -size * 0.75, textW, size * 1.5);
        ctx.fill();
        ctx.fillStyle = color;
      }
      // Round 6 (QA-C QC-5): a box that runs past the paper's edge keeps the
      // place where it starts on the page (it used to be moved in whole, onto
      // the photo above it) and is set smaller, just enough for its last line
      // to stay on the paper. Moved in (as before) only where even a much
      // smaller size would not fit.
      let aim = null;
      if (layer.w != null) {
        const k = Math.max(0.2, Number(layer.scale) || 1);
        const cy = (layer.y / 100) * PH;
        const edge = PH * 0.02;
        const tall = (n, f) => n * lineHeight * f * k;
        const h0 = tall(lines, shrink);
        const low = cy + h0 / 2 > PH - edge;
        const high = cy - h0 / 2 < edge;
        if ((low || high) && !(low && high)) {
          // The side on the paper stays where it is on screen.
          const start = low ? Math.max(edge, cy - h0 / 2) : Math.min(PH - edge, cy + h0 / 2);
          const room = low ? PH - edge - start : start - edge;
          let f = shrink;
          let n = lines;
          while (tall(n, f) > room && f > 0.5) {
            f -= 0.04;
            ctx.font = `${layer.weight || 400} ${size * f}px ${family}`;
            n = Math.max(1, wrapRich(ctx, words, layerMarks, 0, 0, width, lineHeight * f, Infinity, true));
          }
          if (tall(n, f) <= room) {
            shrink = f;
            lines = n;
            aim = low ? start + tall(n, f) / 2 : start - tall(n, f) / 2;
          } else ctx.font = `${layer.weight || 400} ${size * shrink}px ${family}`;
        }
      }
      const lh = lineHeight * shrink;
      // QA r4 (L5): a long box whose point sits low (or high) on the page
      // ran off the paper's edge in the PDF. Only then is the block moved in
      // (in the page's own up/down), just enough to stay on the paper; a box
      // that fits is drawn exactly where it always was.
      let nx = 0;
      let ny = 0;
      if (layer.w != null) {
        const k = Math.max(0.2, Number(layer.scale) || 1);
        const half = (lines * lh * k) / 2;
        const cy = (layer.y / 100) * PH;
        const edge = PH * 0.02;
        const want = aim ?? (half * 2 > PH - edge * 2 ? PH / 2 : Math.min(PH - edge - half, Math.max(edge + half, cy)));
        const dy = want - cy;
        if (Math.abs(dy) > 0.5) {
          const a = ((Number(layer.rotation) || 0) * Math.PI) / 180;
          nx = (dy * Math.sin(a)) / k;
          ny = (dy * Math.cos(a)) / k;
        }
      }
      wrapRich(ctx, words, layerMarks, (align === "left" ? -width / 2 : align === "right" ? width / 2 : 0) + nx, layer.w != null ? -((lines - 1) * lh) / 2 + ny : -40, width, lh, Infinity);
      ctx.restore();
      continue;
    }
    ctx.font = "140px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(layer.text, 0, 0);
    ctx.restore();
  }
  if (!dayPage && editor.layoutTemplate === "smart" && editor.title) {
    ctx.save();
    // Same fit as on screen: long lines get smaller and may use two lines.
    const fit = captionFit(editor.title);
    const base = Number(editor.textStyle?.size) >= 10 ? Math.min(60, Number(editor.textStyle.size)) * 3.375 * 0.8 : 52;
    const captionFont = `500 ${Math.round(base * fit.factor)}px ${font}`;
    const captionLH = Math.round(64 * fit.factor);
    ctx.font = captionFont;
    // CAP-154: a caption longer than two lines grows the label upward (as
    // on screen) instead of losing its end.
    const need = wrapRich(ctx, editor.title, editor.titleMarks, 0, 0, 860, captionLH, Infinity, true);
    const usualCaption = need <= fit.lines;
    const capBottom = 1300;
    const capTop = usualCaption ? 1150 : Math.max(60, capBottom - (need * captionLH + 46));
    ctx.fillStyle = "rgba(255,255,255,.82)";
    ctx.shadowColor = "rgba(40,30,60,.12)";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(65, capTop, 950, capBottom - capTop, 38);
    else ctx.rect(65, capTop, 950, capBottom - capTop);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = /^#[0-9a-f]{6}$/i.test(editor.textStyle?.color || "") ? editor.textStyle.color : "#2F2A26";
    ctx.font = captionFont;
    if (usualCaption) wrapRich(ctx, editor.title, editor.titleMarks, alignIn(ctx, editor.textStyle, 110, 860, 540), fit.lines > 1 ? 1172 : 1196, 860, captionLH, fit.lines);
    else fitRich(ctx, editor.title, editor.titleMarks, alignIn(ctx, editor.textStyle, 110, 860, 540), capTop + 22, 860, captionLH, 0, capBottom - 22);
    ctx.restore();
  }
  return options.dayList?.length ? withDayList(canvas, options.dayList, options.dayListTitle) : canvas;
}
// The day's list (habits checked, things done) as a strip under the page, as
// in the flip book: it never covers the page itself.
const LIST_FONT = '"PingFang SC", -apple-system, "Helvetica Neue", "Microsoft YaHei", sans-serif';
export function dayListRows(ctx, items, maxWidth) {
  const rows = [[]];
  let width = 0;
  for (const raw of items.slice(0, 13)) {
    const text = `✓ ${String(raw).slice(0, 40)}`;
    const w = ctx.measureText(text).width + 64;
    if (rows.at(-1).length && width + w > maxWidth) {
      rows.push([]);
      width = 0;
    }
    rows.at(-1).push({ text, w: Math.min(w, maxWidth) });
    width += w + 14;
  }
  return rows;
}
function withDayList(page, items, title = "") {
  const measure = document.createElement("canvas").getContext("2d");
  measure.font = `30px ${LIST_FONT}`;
  const rows = dayListRows(measure, items, 1080 - 144);
  const height = 172 + rows.length * 66;
  const canvas = document.createElement("canvas");
  canvas.width = page.width;
  canvas.height = page.height + height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(page, 0, 0);
  ctx.fillStyle = "#FBF6EC";
  ctx.fillRect(0, page.height, canvas.width, height);
  ctx.strokeStyle = "#D9CDB8";
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, page.height + 24);
  ctx.lineTo(canvas.width - 48, page.height + 24);
  ctx.stroke();
  ctx.setLineDash([]);
  // A bit of washi tape, like the sticky note on the day page.
  ctx.save();
  ctx.translate(canvas.width / 2, page.height + 24);
  ctx.rotate(-0.03);
  ctx.fillStyle = "rgba(186,200,160,.75)";
  ctx.fillRect(-70, -14, 140, 28);
  ctx.restore();
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#2F2A26";
  ctx.font = `600 34px ${LIST_FONT}`;
  ctx.fillText(title || "今日清单", 72, page.height + 82);
  ctx.font = `30px ${LIST_FONT}`;
  rows.forEach((row, r) => {
    let x = 72;
    const y = page.height + 130 + r * 66;
    for (const chip of row) {
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#E2D7C5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, chip.w, 52, 26);
      else ctx.rect(x, y, chip.w, 52);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#4F5D43";
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, chip.w - 18, 52);
      ctx.clip();
      ctx.fillText(chip.text, x + 32, y + 27);
      ctx.restore();
      x += chip.w + 14;
    }
  });
  return canvas;
}
// Round 11 (SB-R10-12): with the share mark set to None, the day alone.
const fileName = (editor, options, ext) =>
  `${options.brand === "none" ? "" : "Capiday-"}${editor.date || options.date || "page"}${options.suffix ? "-" + options.suffix : ""}.${ext}`;
function download(href, name) {
  const link = document.createElement("a");
  link.download = name;
  link.href = href;
  link.click();
}
// The first page of a shared book: its cover photo, title and dates.
// V2 · The cover page has the same shape as the book's pages (9:16 for a
// phone memory book, 4:5 otherwise): turning from the cover to page one in a
// PDF never changes the page size. `height` 1920 or 1350.
export async function renderBookTitleCanvas({ title = "", description = "", coverSrc = "", line = "", color = "#7D8E66", height = 1350, brand = true } = {}) {
  const H = height === 1920 ? 1920 : height === 1080 ? 1080 : 1350;
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FBF8F1";
  ctx.fillRect(0, 0, 1080, H);
  const sans = '"PingFang SC", -apple-system, "Helvetica Neue", "Noto Sans SC", sans-serif';
  ctx.textAlign = "center";
  // The brand line at the top: the lowercase "capiday" wordmark (V10.103).
  // V10.104: only when the person keeps the Capiday mark on (Share & Create).
  const wordmark = brand ? await brandImage("wordmark") : null;
  if (!brand) {
    // no mark: the cover is the book's own
  } else if (wordmark) {
    const wh = 46,
      ww = (wordmark.width / wordmark.height) * wh;
    ctx.drawImage(wordmark, 540 - ww / 2, 80, ww, wh);
  } else {
    ctx.fillStyle = "#9A8F80";
    ctx.font = `600 28px ${sans}`;
    ctx.fillText("C A P I D A Y", 540, 120);
  }
  // Cover photo in a soft frame (or the book's colour).
  const box = H === 1920 ? { x: 110, y: 190, w: 860, h: 1240 } : H === 1080 ? { x: 300, y: 150, w: 480, h: 430 } : { x: 150, y: 190, w: 780, h: 700 };
  const below = box.y + box.h;
  ctx.save();
  ctx.shadowColor = "rgba(60,45,30,.18)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(box.x - 18, box.y - 18, box.w + 36, box.h + 36);
  ctx.restore();
  let drawn = false;
  if (coverSrc) {
    try {
      const image = await loadImage(coverSrc);
      const ratio = Math.max(box.w / image.width, box.h / image.height);
      const dw = image.width * ratio,
        dh = image.height * ratio;
      ctx.save();
      ctx.beginPath();
      ctx.rect(box.x, box.y, box.w, box.h);
      ctx.clip();
      ctx.drawImage(image, box.x + (box.w - dw) / 2, box.y + (box.h - dh) / 2, dw, dh);
      ctx.restore();
      drawn = true;
    } catch {}
  }
  if (!drawn) {
    ctx.fillStyle = color;
    ctx.fillRect(box.x, box.y, box.w, box.h);
  }
  ctx.fillStyle = "#2B2622";
  ctx.font = `600 66px ${sans}`;
  const titleLines = wrapWords(ctx, title, 540, below + 120, 900, 80, 2);
  ctx.fillStyle = "#7A7166";
  ctx.font = `32px ${sans}`;
  if (description) wrapWords(ctx, description, 540, below + 120 + titleLines * 80 + 30, 860, 46, titleLines > 1 ? 1 : 2);
  ctx.fillStyle = "#9A8F80";
  ctx.font = `500 30px ${sans}`;
  ctx.fillText(line, 540, H - 90);
  return canvas;
}
// A 9:16 picture for Stories: the page centred on paper; the Capiday mark
// below it only as chosen (Round 10 · Share Branding).
export const STORY = { width: 1080, height: 1920 };
export async function renderStoryCanvas(editor, options = {}) {
  // Round 10 · Share Branding: the page with its chosen mark (the same picture
  // as "export image" and as the preview), set into the 9:16 frame — so a page
  // with no room has no mark here either (functional QA P2-2). It used to be a
  // fixed "made with Capiday" line under the page, always there.
  const page = await renderJournalBranded(editor, options);
  const canvas = storyCompose(page);
  canvas.brandMark = page.brandMark;
  if (globalThis.__brandTest) canvas.brandPage = page; // tests only
  return canvas;
}
function storyCompose(page) {
  const canvas = document.createElement("canvas");
  canvas.width = STORY.width;
  canvas.height = STORY.height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#F4EFE6";
  ctx.fillRect(0, 0, STORY.width, STORY.height);
  const w = 960,
    h = (page.height / page.width) * w,
    x = (STORY.width - w) / 2,
    y = (STORY.height - h) / 2 - 40;
  ctx.save();
  ctx.shadowColor = "rgba(60,45,30,.22)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#FFFDF8";
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  ctx.drawImage(page, x, y, w, h);
  return canvas;
}
// Opens the share sheet with the Story picture where the browser / iOS shell
// can share files; otherwise saves it. Resolves "shared" | "saved" | "cancelled".
export async function shareStory(editor, options = {}) {
  const canvas = await renderStoryCanvas(editor, options);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  const name = fileName(editor, { ...options, suffix: "story" }, "png");
  const file = blob && typeof File === "function" ? new File([blob], name, { type: "image/png" }) : null;
  if (file && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Capiday" });
      return "shared";
    } catch (error) {
      if (error?.name === "AbortError") return "cancelled";
    }
  }
  download(canvas.toDataURL("image/png"), name);
  return "saved";
}
export async function exportJournalImage(editor, options = {}) {
  const canvas = await renderJournalBranded(editor, options);
  download(canvas.toDataURL("image/png"), fileName(editor, options, "png"));
  return canvas;
}

// A still frame for PNG export: the poster, or a frame from the clip itself.
async function videoStill(src, poster) {
  if (poster) {
    try {
      return await loadImage(poster);
    } catch {}
  }
  if (!src) return null;
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = src;
  const ok = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), 4000);
    video.onloadeddata = () => {
      video.currentTime = Math.min(0.1, (video.duration || 1) / 2);
    };
    video.onseeked = () => {
      clearTimeout(timer);
      resolve(true);
    };
    video.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
  });
  return ok ? video : null;
}
function drawVideoLayer(ctx, source, layer) {
  const w = ((Number(layer.w) || 58) / 100) * 1080,
    h = ((Number(layer.h) || 30) / 100) * PH,
    pad = 10;
  const sw0 = source?.videoWidth || source?.width || 0,
    sh0 = source?.videoHeight || source?.height || 0;
  if (MASK_SHAPES.includes(layer.shape)) {
    drawMasked(ctx, layer.shape, w, h, (x, y, dw, dh) => {
      if (sw0 && sh0) drawCover(ctx, source, sw0, sh0, x, y, dw, dh);
    });
    return;
  }
  if (layer.shape === "film") {
    // A strip of film: dark band with sprocket holes above and below.
    const band = Math.max(18, h * 0.12);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.25)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#26221E";
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
    ctx.fillStyle = "#F6F1E6";
    const hole = band * 0.42;
    for (let x = -w / 2 + hole; x < w / 2 - hole; x += hole * 2.2) {
      ctx.fillRect(x, -h / 2 + (band - hole) / 2, hole, hole);
      ctx.fillRect(x, h / 2 - band + (band - hole) / 2, hole, hole);
    }
    if (sw0 && sh0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-w / 2, -h / 2 + band, w, h - band * 2);
      ctx.clip();
      drawCover(ctx, source, sw0, sh0, -w / 2, -h / 2 + band, w, h - band * 2);
      ctx.restore();
    }
    return;
  }
  ctx.fillStyle = "#FFFDF8";
  ctx.shadowColor = "rgba(93,73,60,.2)";
  ctx.shadowBlur = 12;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.shadowBlur = 0;
  const iw = w - pad * 2,
    ih = h - pad * 2;
  ctx.fillStyle = "#3F3A33";
  ctx.fillRect(-iw / 2, -ih / 2, iw, ih);
  const sw = source?.videoWidth || source?.width || 0,
    sh = source?.videoHeight || source?.height || 0;
  if (sw && sh) {
    const cover = Math.max(iw / sw, ih / sh);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-iw / 2, -ih / 2, iw, ih);
    ctx.clip();
    ctx.drawImage(source, -sw * cover / 2, -sh * cover / 2, sw * cover, sh * cover);
    ctx.restore();
  }
}
// Round 11 (CAP-299, Founder): a picture of a page cannot play, and the App
// draws no waveform it has not measured: the card shows its name (as the page
// shows it), one plain bar and the recording's length.
function drawAudioTicket(ctx, layer, clip, font, page = null) {
  const w = ((Number(layer.w) || 64) / 100) * 1080,
    h = 150;
  // The name as the page shows it (canvas.mjs audioSkinHTML): on a page in the
  // shared layout an automatic "语音日记 · 12月8日" is 语音日记 (the page prints
  // its date), and nothing when the page has words of its own.
  const shared = Boolean(page?.promptSpot);
  const auto = /^(语音日记|Voice note)( · .+)?$/.test(String(clip?.name || ""));
  const name = shared ? (auto && String(page?.title || "").trim() ? "" : String(clip?.name || "").replace(/^(语音日记|Voice note) · .+$/, "$1")) : String(clip?.name || "");
  ctx.fillStyle = "#F6F1E6";
  ctx.strokeStyle = "#E6DAC5";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect?.(-w / 2, -h / 2, w, h, 40);
  if (!ctx.roundRect) ctx.rect(-w / 2, -h / 2, w, h);
  ctx.fill();
  ctx.stroke();
  // Round 11 (CAP-299, Founder: a static bar must not suggest the picture
  // plays): a quiet microphone on a pale disc — no play triangle, nothing
  // that looks like a button.
  const cx = -w / 2 + 75;
  ctx.fillStyle = "#ECE4D5";
  ctx.beginPath();
  ctx.arc(cx, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8A9A7A";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.roundRect?.(cx - 9, -24, 18, 30, 9);
  if (!ctx.roundRect) ctx.rect(cx - 9, -24, 18, 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, -4, 17, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.moveTo(cx, 13);
  ctx.lineTo(cx, 22);
  ctx.moveTo(cx - 9, 23);
  ctx.lineTo(cx + 9, 23);
  ctx.stroke();
  ctx.lineCap = "butt";
  const left = -w / 2 + 140,
    right = w / 2 - 40;
  ctx.textBaseline = "middle";
  if (name) {
    ctx.fillStyle = "#4D463E";
    ctx.font = `500 34px ${font}`;
    ctx.fillText(name.slice(0, 18), left, -26);
  }
  // the length, at the bar's right end; the bar itself, empty (not played)
  const length = clock(clip?.duration);
  ctx.font = `400 28px ${font}`;
  ctx.fillStyle = "#7A7064";
  const tw = ctx.measureText(length).width;
  const by = name ? 26 : 0;
  ctx.textAlign = "right";
  ctx.fillText(length, right, by);
  ctx.textAlign = "left";
  ctx.fillStyle = "#D6CAB6";
  ctx.beginPath();
  const bw = Math.max(40, right - tw - 24 - left);
  ctx.roundRect?.(left, by - 4, bw, 8, 4);
  if (!ctx.roundRect) ctx.rect(left, by - 4, bw, 8);
  ctx.fill();
}

// Records the page as a video: the paper as background, video clips playing
// in their frames, and every clip's sound mixed in. Up to 60 seconds. The
// page's background music (options.music, a URL) loops softly underneath and
// fades out at the end; a page with only music becomes a 15-second video.
export async function exportJournalVideo(editor, options = {}) {
  const resolve = options.resolvePhoto || safePhoto;
  const base = await renderJournalCanvas(editor, { ...options, skipVideo: true });
  const W = 720,
    H = Math.round((W * pageHeightOf(editor)) / 1080),
    scale = W / 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const placed = editor.layers
    .filter((layer) => layer.kind === "video" || layer.kind === "audio")
    .map((layer) => ({ layer, clip: (editor.media || []).find((c) => c.id === layer.clipId) }))
    .filter((item) => item.clip && resolve(item.clip.source));
  const elements = [];
  for (const { layer, clip } of placed) {
    const el = document.createElement(clip.kind === "video" ? "video" : "audio");
    el.preload = "auto";
    el.playsInline = true;
    el.src = resolve(clip.source);
    await new Promise((done) => {
      const timer = setTimeout(done, 5000);
      el.onloadedmetadata = () => {
        clearTimeout(timer);
        done();
      };
      el.onerror = () => {
        clearTimeout(timer);
        done();
      };
    });
    elements.push({ layer, clip, el });
  }
  const lengths = elements.map(({ el, clip }) =>
    Number.isFinite(el.duration) && el.duration > 0 ? el.duration : Number(clip.duration) || 0,
  );
  let music = null;
  if (options.music) {
    music = document.createElement("audio");
    music.preload = "auto";
    music.loop = true;
    music.src = options.music;
    await new Promise((done) => {
      const timer = setTimeout(done, 5000);
      music.oncanplaythrough = music.onerror = () => {
        clearTimeout(timer);
        done();
      };
    });
    if (music.error) music = null;
  }
  const duration = Math.min(60, Math.max(music && !elements.length ? 15 : 4, ...lengths));
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
  let audio = null,
    mix = null;
  let musicGain = null;
  if (AudioCtx && (elements.length || music)) {
    audio = new AudioCtx();
    mix = audio.createMediaStreamDestination();
    for (const { el } of elements) audio.createMediaElementSource(el).connect(mix);
    if (music) {
      // Softer under voices and videos; fades out over the last 1.5 s.
      musicGain = audio.createGain();
      const loudness = Number.isFinite(options.musicVolume) ? options.musicVolume / 0.7 : 1;
      const level = Math.min(1, (elements.length ? 0.35 : 0.8) * loudness);
      musicGain.gain.setValueAtTime(level, 0);
      audio.createMediaElementSource(music).connect(musicGain).connect(mix);
      musicGain.level = level;
    }
  }
  const stream = canvas.captureStream(30);
  if (audio && audio.state !== "running") {
    // Sound that cannot start would cut the start of the film (WebKit): wait
    // a moment; if it still cannot play, make the film without sound.
    await Promise.race([audio.resume().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    if (audio.state !== "running") {
      audio.close?.().catch?.(() => {});
      audio = null;
      mix = null;
      options.onNoSound?.();
    }
  }
  mix?.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
  const mime =
    ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(
      (type) => globalThis.MediaRecorder?.isTypeSupported(type),
    ) || "";
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 3000000 } : {});
  const chunks = [];
  recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data);
  const stopped = new Promise((done) => (recorder.onstop = done));
  const draw = () => {
    ctx.drawImage(base, 0, 0, W, H);
    ctx.save();
    ctx.scale(scale, scale);
    for (const { layer, el } of elements) {
      if (layer.kind !== "video") continue;
      ctx.save();
      ctx.translate((layer.x / 100) * 1080, (layer.y / 100) * PH);
      ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.scale(layer.scale, layer.scale);
      drawVideoLayer(ctx, el.readyState >= 2 ? el : null, layer);
      ctx.restore();
    }
    ctx.restore();
  };
  draw();
  recorder.start(250);
  await audio?.resume();
  await Promise.all(
    [...elements.map(({ el }) => el), ...(musicGain ? [music] : [])].map((el) => {
      el.currentTime = 0;
      return el.play().catch(() => {});
    }),
  );
  if (musicGain) {
    const now = audio.currentTime;
    musicGain.gain.setValueAtTime(musicGain.level, now + Math.max(0, duration - 1.5));
    musicGain.gain.linearRampToValueAtTime(0, now + duration);
  }
  const started = performance.now();
  let cancelled = false;
  await new Promise((done) => {
    const tick = () => {
      draw();
      const seconds = (performance.now() - started) / 1000;
      options.onProgress?.(seconds, duration);
      cancelled = Boolean(options.isCancelled?.());
      if (cancelled || seconds >= duration) done();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  elements.forEach(({ el }) => el.pause());
  music?.pause();
  recorder.stop();
  await stopped;
  stream.getTracks().forEach((track) => track.stop());
  await audio?.close();
  if (cancelled) {
    const error = new Error("export.cancelled");
    error.code = "cancelled";
    throw error;
  }
  const type = recorder.mimeType || mime || "video/webm";
  const blob = new Blob(chunks, { type });
  if (!blob.size) throw new Error("export.videoFailed");
  const url = URL.createObjectURL(blob);
  download(url, fileName(editor, options, type.includes("mp4") ? "mp4" : "webm"));
  setTimeout(() => URL.revokeObjectURL(url), 20000);
  return blob;
}

// ---------- V2 · Memory Film (Storybook V1) ----------
// The closing card of a film: the book's title, its dates and a quiet line.
export async function renderFilmEndCanvas({ title = "", line = "", motto = "", height = 1920, brand = true } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FBF8F1";
  ctx.fillRect(0, 0, 1080, height);
  // V10.103: the 日 mark above the title on the closing card.
  const mark = brand ? await brandImage("mark") : null;
  if (mark) {
    const mw = 150,
      mh = (mark.height / mark.width) * mw;
    ctx.drawImage(mark, 540 - mw / 2, height / 2 - 200 - mh, mw, mh);
  }
  const sans = '"PingFang SC", -apple-system, "Helvetica Neue", "Noto Sans SC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "#2B2622";
  ctx.font = `600 64px ${sans}`;
  wrapWords(ctx, title, 540, height / 2 - 60, 880, 80, 2);
  ctx.fillStyle = "#8A8072";
  ctx.font = `500 32px ${sans}`;
  ctx.fillText(line, 540, height / 2 + 70);
  if (motto) {
    ctx.fillStyle = "#A99E8E";
    ctx.font = `italic 30px ${sans}`;
    ctx.fillText(motto, 540, height / 2 + 170);
  }
  return canvas;
}
// Records a Storybook film: page after page on a 9:16 canvas, with a soft
// page turn between them; videos play in their frames (from the start, for as
// long as their page is shown); the person's own voice recordings play over
// their pages; the videos' own sound can be kept, lowered under a voice, or
// muted. Nothing is uploaded and the book is not changed.
// segments: [{ still: canvas (page without its videos), pageH: 1350|1920,
//   videos: [{ layer, src }], voices: [src], duration }]
// options: { sound, narration, signature, width, onProgress(sec, total),
//   isCancelled() } → Blob (MP4 where the browser can, else WebM)
export async function exportMemoryFilm(segments, options = {}) {
  const W = options.width === 720 ? 720 : FILM.width,
    H = Math.round((W * FILM.height) / FILM.width),
    k = W / FILM.width;
  const total = segments.reduce((sum, s) => sum + s.duration, 0);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const sound = options.sound !== false,
    narration = Boolean(options.narration);
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
  // segments may carry make(): the page is drawn only shortly before it is
  // shown (and let go after), so a long book never holds every page at once.
  const hasAudio = AudioCtx && (sound || narration) && options.audible !== false;
  // options.audio: a context the app opened (and resumed) during the tap
  // itself — WebKit only lets sound start from a tap.
  let audio = hasAudio ? options.audio || new AudioCtx() : null;
  let mix = audio?.createMediaStreamDestination();
  if (audio) {
    // Silence that never stops, so the film's sound track runs from 0 s.
    try {
      const hum = audio.createConstantSource ? audio.createConstantSource() : audio.createOscillator();
      const quiet = audio.createGain();
      quiet.gain.value = 0;
      hum.connect(quiet).connect(mix);
      hum.start();
    } catch {}
  }
  // Where a page sits on the film, and the colour around it.
  const place = (s) => {
    const fills = sameShape(s.still.width, s.still.height, FILM.width, FILM.height);
    s.rect = fills ? { x: 0, y: 0, w: FILM.width, h: FILM.height } : fitRect(s.still.width, s.still.height, FILM.width, FILM.height, 64);
    s.fills = fills;
    let tone = [244, 239, 230];
    try {
      const d = s.still.getContext("2d", { willReadFrequently: true }).getImageData(4, 4, 1, 1).data;
      tone = [d[0], d[1], d[2]].map((v) => Math.round(v * 0.93));
    } catch {}
    s.tone = `rgb(${tone.join(",")})`;
  };
  for (const s of segments) s.els = null;
  const media = (src, kind) =>
    new Promise((done) => {
      const el = document.createElement(kind);
      el.preload = "auto";
      el.playsInline = true;
      el.crossOrigin = "anonymous";
      el.muted = kind === "video" && !(sound && audio);
      el.src = src;
      const timer = setTimeout(() => done(el), 6000);
      el.onloadeddata = el.oncanplay = () => {
        clearTimeout(timer);
        done(el);
      };
      el.onerror = () => {
        clearTimeout(timer);
        done(null);
      };
      el.load?.();
    });
  // Load a page's videos and voices (a little ahead of time).
  const prepare = (s) =>
    (s.ready ||= (async () => {
      if (s.make) Object.assign(s, await s.make());
      s.videos ||= [];
      s.voices ||= [];
      place(s);
      const videos = (await Promise.all(s.videos.map(async (v) => ({ layer: v.layer, live: Boolean(v.live), el: await media(v.src, "video") })))).filter((v) => v.el);
      const voices = narration ? (await Promise.all(s.voices.map((src) => media(src, "audio")))).filter(Boolean) : [];
      if (audio) {
        for (const v of videos) {
          if (!sound) continue;
          v.gain = audio.createGain();
          v.gain.gain.value = voices.length ? 0.25 : 1; // softer under the person's voice
          audio.createMediaElementSource(v.el).connect(v.gain).connect(mix);
        }
        for (const el of voices) audio.createMediaElementSource(el).connect(mix);
      }
      s.els = { videos, voices };
    })());
  const drawPage = (s, x, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x * k, 0);
    ctx.scale(k, k);
    ctx.fillStyle = s.tone;
    ctx.fillRect(0, 0, FILM.width, FILM.height);
    const r = s.rect;
    if (!s.fills) {
      ctx.save();
      ctx.shadowColor = "rgba(60,45,30,.2)";
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = "#FFFDF8";
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.restore();
    }
    ctx.drawImage(s.still, r.x, r.y, r.w, r.h);
    if (s.els?.videos.length) {
      const scale = r.w / 1080;
      const before = PH;
      PH = s.pageH;
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.rect(0, 0, 1080, PH);
      ctx.clip();
      for (const { layer, el, live } of s.els.videos) {
        // V10.104: a Live Photo's motion plays inside the photo's own frame
        // and crop, once; before and after it the still (already on the page) shows.
        if (live) {
          if (el.readyState < 2 || el.ended || !el.videoWidth) continue;
          el.width = el.videoWidth;
          el.height = el.videoHeight;
          ctx.save();
          ctx.translate((layer.x / 100) * 1080, (layer.y / 100) * PH);
          ctx.rotate(((layer.rotation || 0) * Math.PI) / 180);
          ctx.scale(layer.scale || 1, layer.scale || 1);
          drawPhotoLayer(ctx, el, layer);
          ctx.restore();
          continue;
        }
        ctx.save();
        ctx.translate((layer.x / 100) * 1080, (layer.y / 100) * PH);
        ctx.rotate(((layer.rotation || 0) * Math.PI) / 180);
        ctx.scale(layer.scale || 1, layer.scale || 1);
        drawVideoLayer(ctx, el.readyState >= 2 ? el : null, layer);
        ctx.restore();
      }
      ctx.restore();
      PH = before;
    }
    ctx.restore();
  };
  const frame = (i, t) => {
    const s = segments[i];
    const next = segments[i + 1];
    const turn = Math.min(FILM.turn, s.duration / 3);
    const into = t - (s.duration - turn);
    if (next && into > 0 && next.els) {
      // The page turn: this page slides a little and dims; the next comes in from the right.
      const p = Math.min(1, into / turn);
      const ease = p * p * (3 - 2 * p);
      drawPage(s, -ease * 220);
      ctx.fillStyle = `rgba(30,24,18,${0.18 * ease})`;
      ctx.fillRect(0, 0, W, H);
      const x = (1 - ease) * FILM.width;
      ctx.save();
      ctx.shadowColor = "rgba(30,24,18,.35)";
      ctx.shadowBlur = 40 * k;
      ctx.shadowOffsetX = -12 * k;
      ctx.fillStyle = next.tone;
      ctx.fillRect(x * k, 0, W, H);
      ctx.restore();
      drawPage(next, x);
    } else drawPage(s, 0);
    if (options.signature) signCard(ctx, W, H, true);
    // An invisible corner pixel that changes every frame keeps the stream
    // moving where requestFrame is missing.
    tickPixel = (tickPixel + 1) % 2;
    ctx.fillStyle = s.tone;
    ctx.globalAlpha = tickPixel ? 0.98 : 1;
    ctx.fillRect(0, H - 1, 1, 1);
    ctx.globalAlpha = 1;
    pushFrame?.();
  };
  let tickPixel = 0;
  if (!globalThis.MediaRecorder || !canvas.captureStream) throw Object.assign(new Error("film.unsupported"), { code: "unsupported" });
  // WebKit (the iPhone app) only sends a frame when the picture changes, so a
  // still page or the closing card came out shorter than planned: every tick
  // asks for a frame of its own (requestFrame), whether it changed or not.
  const stream = canvas.captureStream(30);
  const videoTrack = stream.getVideoTracks()[0];
  const pushFrame = () => {
    try {
      videoTrack?.requestFrame?.();
    } catch {}
  };
  if (audio && audio.state !== "running") {
    // Sound that cannot start would cut the start of the film (WebKit): wait
    // a moment; if it still cannot play, make the film without sound.
    await Promise.race([audio.resume().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    if (audio.state !== "running") {
      audio.close?.().catch?.(() => {});
      audio = null;
      mix = null;
      options.onNoSound?.();
    }
  }
  mix?.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
  const mime =
    ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((type) => globalThis.MediaRecorder?.isTypeSupported(type)) || "";
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: W > 720 ? 6000000 : 3500000 } : {});
  const chunks = [];
  recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data);
  const stopped = new Promise((done) => (recorder.onstop = done));
  let cancelled = false;
  const cancelledNow = () => (cancelled ||= Boolean(options.isCancelled?.()));
  await prepare(segments[0]);
  if (segments[1]) prepare(segments[1]);
  frame(0, 0);
  recorder.start(500);
  let done = 0;
  try {
    for (let i = 0; i < segments.length && !cancelledNow(); i++) {
      const s = segments[i];
      if (!s.els) {
        // Still loading (a long video): hold the recording until it is ready.
        recorder.state === "recording" && recorder.pause();
        await s.ready;
        recorder.state === "paused" && recorder.resume();
      }
      if (segments[i + 1]) prepare(segments[i + 1]);
      if (segments[i + 2]) prepare(segments[i + 2]);
      for (const { el } of s.els.videos) {
        try {
          el.currentTime = 0;
        } catch {}
        el.play().catch(() => {});
      }
      const voiceAt = 0.3;
      let voicesOn = false;
      const started = performance.now();
      await new Promise((resolve) => {
        const tick = () => {
          const t = (performance.now() - started) / 1000;
          if (!voicesOn && t >= voiceAt) {
            voicesOn = true;
            s.els.voices.forEach((el) => {
              el.currentTime = 0;
              el.play().catch(() => {});
            });
          }
          frame(i, Math.min(t, s.duration));
          options.onProgress?.(done + Math.min(t, s.duration), total);
          if (cancelledNow() || t >= s.duration) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      // This page's media stop here (a video longer than its page is cut).
      s.els.videos.forEach(({ el }) => el.pause());
      s.els.voices.forEach((el) => el.pause());
      done += s.duration;
      if (i > 0 && segments[i - 1].make) segments[i - 1].still = null; // let a shown page go
    }
    // Hold the closing card a moment so the encoder writes its last frames.
    if (!cancelled) {
      const last = segments.length - 1;
      const until = performance.now() + 400;
      await new Promise((resolve) => {
        const hold = () => {
          frame(last, segments[last].duration);
          if (performance.now() >= until) resolve();
          else requestAnimationFrame(hold);
        };
        requestAnimationFrame(hold);
      });
    }
  } finally {
    if (recorder.state !== "inactive") recorder.stop();
    await stopped;
    stream.getTracks().forEach((track) => track.stop());
    for (const s of segments) {
      for (const v of s.els?.videos || []) v.el.removeAttribute("src");
      for (const el of s.els?.voices || []) el.removeAttribute("src");
    }
    await audio?.close?.();
  }
  if (cancelled) throw Object.assign(new Error("export.cancelled"), { code: "cancelled" });
  const type = recorder.mimeType || mime || "video/webm";
  const blob = new Blob(chunks, { type });
  if (!blob.size) throw new Error("export.videoFailed");
  return blob;
}
