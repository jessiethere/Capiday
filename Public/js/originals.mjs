// Round 11 · Capiday Originals / 开铺原创纸品 — the 12 approved papers (Design
// Pack V1, docs/ORIGINALS_DESIGN_PACK_V1.md).
//
// A paper is a page background, stored like every other one in the page's
// existing `backdrop` field: "scene:orig-<id>" (library.json "scenes", with a
// plain paper-colour SVG as the file older code and generic thumbnails use).
// No new field, key or backup format.
//
// What is drawn is a paper colour, a very light fibre, and its decorations
// (official art or Round 11 originals) fixed to the corners and edges. All
// sizes are in pixels of a 1080-wide page, so a paper looks the same on any
// screen and in an export, and decorations are never stretched: they keep
// their size (relative to the page's width) in 9:16, 4:5 and 1:1, except the
// Captain art and the seasons' corners, drawn at 80 % on the short 1:1 page.
//
// Each paper also has a content safe area (from the same rule as the design
// pack): the App's own layouts keep the person's words and pictures inside
// it; a page someone arranged by hand is never moved (see app.js).

export const ORIGINAL_PREFIX = "scene:orig-";
const W = 1080;
const CREAM = "#FCF6EF";
const OAT = "#EEE6D5";

// ar = height / width of the image file.
export const ART = Object.freeze({
  seal: { src: "originals/seal-ri.png", ar: 1.1964 },
  stamp: { src: "originals/stamp-kaipu.png", ar: 1.1788 },
  wordmark: { src: "brand/capiday-wordmark.png", ar: 0.2704 },
  mark: { src: "brand/capiday-mark.png", ar: 0.9694 },
  yarn: { src: "captain/play-bat.png", ar: 0.6667 },
  reading: { src: "captain/captain-reading.png", ar: 0.7122 },
  peek: { src: "captain/captain-peek.png", ar: 0.7786 },
  sleep: { src: "botanical/captain-sleep.png", ar: 0.5667 },
  springBL: { src: "originals/spring-bl.png", ar: 1.28 },
  springTR: { src: "originals/spring-tr.png", ar: 0.8095 },
  summerBL: { src: "originals/summer-bl.png", ar: 1.1 },
  summerTR: { src: "originals/summer-tr.png", ar: 0.9583 },
  autumnBL: { src: "originals/autumn-bl.png", ar: 1.0 },
  autumnTR: { src: "originals/autumn-tr.png", ar: 0.7407 },
  winterBottom: { src: "originals/winter-bottom.png", ar: 0.2778 },
  winterTop: { src: "originals/winter-top.png", ar: 0.1756 },
});
export const FIBRE = { src: "originals/paper-fibre.png", size: 256 };

// anchor: t / b (top, bottom) + l / c / r; m = [side margin, top-or-bottom margin].
// small: drawn at 80 % on a 1:1 page (the Captain art and the seasons' corners:
// the square page is short, so they would take too much of it).
// keep: the part of the art (a share of its height, from the edge it is
// anchored to) that words and pictures stay clear of; the rest is a light
// pattern behind them, like the stamp paper's dots (winter's falling snow:
// only the snow bank is kept clear). 1 (the default): all of it; 0: none.
const deco = (art, w, anchor, m, extra = {}) => ({ art, w, anchor, m, alpha: 1, ...extra });

export const SERIES = Object.freeze([
  { id: "signature", nameZh: "品牌经典", nameEn: "Signature" },
  { id: "captain", nameZh: "Captain 陪伴", nameEn: "Captain's Company" },
  { id: "seasons", nameZh: "四季小记", nameEn: "Little Seasons" },
]);

export const ORIGINALS = Object.freeze([
  { id: "sig-cream", series: "signature", tone: CREAM, decos: [deco("seal", 56, "br", [48, 48], { alpha: 0.9 })] },
  { id: "sig-letter", series: "signature", tone: CREAM, decos: [deco("wordmark", 220, "tc", [0, 64], { alpha: 0.9 })], rule: { y: 154, inset: 140, h: 2, colour: "#B8AE9F" } },
  { id: "sig-stamp", series: "signature", tone: OAT, decos: [deco("stamp", 200, "br", [70, 60])], dots: { top: 0.2, bottom: 0.86, inset: 80, dx: 14, dy: 60, r: 1.4, colour: "#E0D7C4" } },
  {
    id: "sig-frame",
    series: "signature",
    tone: CREAM,
    frame: [
      { inset: 34, radius: 26, width: 3, colour: "#758458" },
      { inset: 46, radius: 20, width: 1, colour: "#D9CDB8" },
    ],
    decos: [deco("mark", 76, "bc", [0, 84])],
  },
  { id: "cap-yarn", series: "captain", tone: CREAM, decos: [deco("yarn", 300, "br", [36, 36], { captain: true, shadow: true })] },
  { id: "cap-reading", series: "captain", tone: OAT, decos: [deco("reading", 300, "bl", [44, 44], { captain: true })] },
  { id: "cap-peek", series: "captain", tone: CREAM, decos: [deco("peek", 250, "br", [40, -12], { captain: true })] },
  { id: "cap-night", series: "captain", tone: "#EDE7DC", decos: [deco("sleep", 330, "bc", [0, 36], { captain: true })] },
  { id: "sea-spring", series: "seasons", tone: CREAM, decos: [deco("springBL", 250, "bl", [0, 0], { small: true }), deco("springTR", 210, "tr", [0, 0], { small: true })] },
  { id: "sea-summer", series: "seasons", tone: "#F7F6EE", decos: [deco("summerBL", 300, "bl", [0, 0], { small: true }), deco("summerTR", 240, "tr", [0, 0], { small: true })] },
  { id: "sea-autumn", series: "seasons", tone: "#FAF3EA", decos: [deco("autumnBL", 270, "bl", [0, 0], { small: true }), deco("autumnTR", 270, "tr", [0, 0], { small: true })] },
  { id: "sea-winter", series: "seasons", tone: "#FBF7F0", decos: [deco("winterBottom", 1080, "bc", [0, 0], { keep: 0.42 }), deco("winterTop", 1080, "tc", [0, 0], { keep: 0 })] },
]);

const BY_ID = new Map(ORIGINALS.map((p) => [p.id, p]));
// The paper of a page's backdrop reference ("scene:orig-cap-yarn"), or null.
export function originalOf(reference) {
  const s = String(reference || "");
  return s.startsWith(ORIGINAL_PREFIX) ? BY_ID.get(s.slice(ORIGINAL_PREFIX.length)) || null : null;
}
export const isOriginal = (reference) => Boolean(originalOf(reference));
export const originalRef = (paper) => `${ORIGINAL_PREFIX}${paper.id}`;

// The page's height in pixels of the 1080-wide page, from its width / height.
export const pageHeight = (aspect) => Math.round(W / (Number(aspect) > 0 ? Number(aspect) : 0.8));
const short = (H) => H <= W;

// Every decoration's box on a 1080 × H page: { x, y, w, h, d } (pixels).
export function decoBoxes(paper, H) {
  return (paper?.decos || []).map((d) => {
    const k = (d.captain || d.small) && short(H) ? 0.8 : 1;
    const w = d.w * k;
    const h = w * ART[d.art].ar;
    const [mx, my] = d.m;
    const x = d.anchor[1] === "l" ? mx : d.anchor[1] === "r" ? W - w - mx : (W - w) / 2;
    const y = d.anchor[0] === "t" ? my : H - h - my;
    return { x, y, w, h, d };
  });
}
// The parts of the paper that content should stay clear of (decorations, the
// letterhead rule, the frame's edges), as boxes on the 1080 × H page.
export function keepClear(paper, H) {
  if (!paper) return [];
  const boxes = [];
  for (const { x, y, w, h, d } of decoBoxes(paper, H)) {
    const keep = d.keep ?? 1;
    if (keep <= 0) continue;
    const kh = h * keep;
    boxes.push({ x, y: d.anchor[0] === "t" ? y : y + h - kh, w, h: kh });
  }
  if (paper.rule) boxes.push({ x: paper.rule.inset, y: paper.rule.y - 2, w: W - 2 * paper.rule.inset, h: paper.rule.h + 4 });
  if (paper.frame) {
    const e = Math.max(...paper.frame.map((f) => f.inset + f.width)) + 1;
    boxes.push({ x: 0, y: 0, w: W, h: e }, { x: 0, y: H - e, w: W, h: e }, { x: 0, y: 0, w: e, h: H }, { x: W - e, y: 0, w: e, h: H });
  }
  return boxes;
}

const CLEAR = 32;
// The content safe area, in % of the page (left, top, right, bottom). One rule
// for every paper (the design pack's): 8 % side margins, 6 % top and bottom;
// a decoration in the top half pushes the top edge below it, one in the
// bottom half pushes the bottom edge above it (32 px clear of it); a frame
// only narrows the four sides. The area stays centred, so words and pictures
// stay in the middle of the page.
export function safeArea(paper, aspect) {
  const H = pageHeight(aspect);
  let l = 0.08 * W,
    t = 0.06 * H,
    r = 0.92 * W,
    b = 0.94 * H;
  for (const { x, y, w, h } of keepClear(paper, H)) {
    if (h > H * 0.6) {
      if (x < W / 2) l = Math.max(l, x + w + CLEAR);
      else r = Math.min(r, x - CLEAR);
    } else if (y + h / 2 < H / 2) t = Math.max(t, y + h + CLEAR);
    else b = Math.min(b, y - CLEAR);
  }
  const pct = (v, of) => Math.round((v / of) * 10000) / 100;
  return { l: pct(l, W), t: pct(t, H), r: pct(r, W), b: pct(b, H) };
}
// Whether a box (in % of the page: l, t, r, b) is clear of the paper's
// decorations, with the same 32 px margin. (The date line is narrow and
// centred: on a paper whose art sits in the corners it can stay where it
// always is, below the safe area.)
export function clearAt(paper, aspect, box) {
  const H = pageHeight(aspect);
  const mx = (CLEAR / W) * 100,
    my = (CLEAR / H) * 100;
  return keepClear(paper, H).every((z) => {
    const l = (z.x / W) * 100 - mx,
      r = ((z.x + z.w) / W) * 100 + mx,
      t = (z.y / H) * 100 - my,
      b = ((z.y + z.h) / H) * 100 + my;
    return !(box.l < r && box.r > l && box.t < b && box.b > t);
  });
}

// Round 11 (functional QA, P1): the optional "CAPIDAY · NO." footer a
// layout made (a text layer near the page's foot) sat on Captain, the leaves
// or the frame. On an Original it is drawn only where it is clear of the
// paper's art (the paper carries Capiday's look itself); the layer is kept.
export function folioClear(paper, aspect, layer) {
  if (!paper || !layer) return true;
  const k = Number(layer.scale) || 1;
  const w = Math.max(10, Math.min(100, Number(layer.w) || 40)) * k;
  const x = Number(layer.x) || 50;
  const y = Number(layer.y) || 95;
  const half = 2 * k;
  return clearAt(paper, aspect, { l: x - w / 2, r: x + w / 2, t: y - half, b: y + half });
}

// ---------------------------------------------------------------- on screen
// The paper as HTML (behind the page's content: the canvas is a size
// container, so cqw are 1 % of the page's width).
const cq = (px) => `${Math.round((px / W) * 100000) / 1000}cqw`;
export function paperHTML(paper, aspect) {
  const H = pageHeight(aspect);
  const parts = [`<i class="op-fibre" style="background-size:${cq(FIBRE.size)} ${cq(FIBRE.size)}"></i>`];
  if (paper.dots) {
    const p = paper.dots;
    parts.push(
      `<i class="op-dots" style="left:${cq(p.inset)};right:${cq(p.inset)};top:${p.top * 100}%;bottom:${Math.round((1 - p.bottom) * 10000) / 100}%;background-image:radial-gradient(circle at center,${p.colour} ${cq(p.r)},transparent ${cq(p.r + 0.6)});background-size:${cq(p.dx)} ${cq(p.dy)}"></i>`,
    );
  }
  if (paper.rule) {
    const p = paper.rule;
    parts.push(`<i class="op-rule" style="left:${cq(p.inset)};right:${cq(p.inset)};top:${cq(p.y)};height:${cq(p.h)};background:${p.colour}"></i>`);
  }
  for (const f of paper.frame || [])
    parts.push(`<i class="op-frame" style="inset:${cq(f.inset)};border:${cq(f.width)} solid ${f.colour};border-radius:${cq(f.radius)}"></i>`);
  for (const box of decoBoxes(paper, H)) {
    const { d } = box;
    if (d.shadow) parts.push(`<i class="op-shadow" style="left:${cq(box.x + 20)};width:${cq(box.w - 30)};bottom:${cq(H - (box.y + box.h) - 8)};height:${cq(34)}"></i>`);
    const side = d.anchor[1] === "r" ? `right:${cq(W - box.x - box.w)}` : `left:${cq(box.x)}`;
    const edge = d.anchor[0] === "t" ? `top:${cq(box.y)}` : `bottom:${cq(H - box.y - box.h)}`;
    parts.push(`<img class="op-art" src="${ART[d.art].src}" alt="" draggable="false" style="${side};${edge};width:${cq(box.w)}${d.alpha < 1 ? `;opacity:${d.alpha}` : ""}">`);
  }
  return `<div class="orig-paper" data-paper="${paper.id}" aria-hidden="true" style="background-color:${paper.tone}">${parts.join("")}</div>`;
}

// ---------------------------------------------------------------- export
// Draws the paper onto a canvas the size of the page (cw wide, ch tall);
// load(src) → an Image. Images that fail to load are left out (the paper
// colour stays).
export async function drawPaper(ctx, paper, cw, ch, load) {
  const k = cw / W;
  const H = ch / k;
  ctx.save();
  ctx.fillStyle = paper.tone;
  ctx.fillRect(0, 0, cw, ch);
  ctx.scale(k, k);
  const tryLoad = async (src) => {
    try {
      return await load(src);
    } catch {
      return null;
    }
  };
  const fibre = await tryLoad(FIBRE.src);
  if (fibre) for (let y = 0; y < H; y += FIBRE.size) for (let x = 0; x < W; x += FIBRE.size) ctx.drawImage(fibre, x, y, FIBRE.size, FIBRE.size);
  if (paper.dots) {
    const p = paper.dots;
    ctx.fillStyle = p.colour;
    const top = p.top * H,
      bottom = p.bottom * H;
    for (let y = top + p.dy / 2; y < bottom; y += p.dy)
      for (let x = p.inset + p.dx / 2; x < W - p.inset; x += p.dx) {
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
  }
  if (paper.rule) {
    ctx.fillStyle = paper.rule.colour;
    ctx.fillRect(paper.rule.inset, paper.rule.y, W - 2 * paper.rule.inset, paper.rule.h);
  }
  for (const f of paper.frame || []) {
    ctx.strokeStyle = f.colour;
    ctx.lineWidth = f.width;
    const o = f.inset + f.width / 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(o, o, W - 2 * o, H - 2 * o, Math.max(0, f.radius - f.width / 2));
    else ctx.rect(o, o, W - 2 * o, H - 2 * o);
    ctx.stroke();
  }
  for (const box of decoBoxes(paper, H)) {
    const { d } = box;
    if (d.shadow) {
      const cx = box.x + 20 + (box.w - 30) / 2,
        cy = box.y + box.h + 8 - 17,
        rx = (box.w - 30) / 2,
        ry = 17;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, "rgba(120,100,80,0.30)");
      g.addColorStop(1, "rgba(120,100,80,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
      ctx.restore();
    }
    const img = await tryLoad(ART[d.art].src);
    if (!img) continue;
    ctx.globalAlpha = d.alpha;
    ctx.drawImage(img, box.x, box.y, box.w, box.h);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---------------------------------------------------------------- layout
// How far a layer reaches from its centre, in % of the page (x of the
// width, y of the height). Words: from their lines (measure(l) → height in
// page widths, when given), else a line or two.
function extent(l, aspect, measure) {
  const s = Number(l.scale) || 1;
  const w = (Number(l.w) || (l.kind === "text" ? 60 : 20)) * (l.kind === "photo" || l.kind === "video" ? 1 : s);
  let h;
  if ((l.kind === "photo" || l.kind === "video") && Number(l.h)) h = Number(l.h);
  else if (l.kind === "text") h = ((measure ? measure(l) : 0.08) * aspect * 100) * (measure ? 1 : s);
  else if (l.kind === "audio") h = 13 * aspect * s;
  else h = (Number(l.w) || 20) * aspect * s;
  return { hw: w / 2, hh: h / 2 };
}
// The box all the page's placed layers cover (in % of the page), or null.
// skip(layer): layers left out (the page's CAPIDAY footer: a running footer,
// hidden unless the reader shows it, never part of the composition).
export function contentBox(layers, aspect, measure = null, skip = null) {
  let l = Infinity,
    t = Infinity,
    r = -Infinity,
    b = -Infinity;
  for (const layer of layers || []) {
    if (!Number.isFinite(Number(layer.x)) || !Number.isFinite(Number(layer.y))) continue;
    if (layer.kind === "photo" && !layer.mediaRef && !layer.drawing) continue;
    if (skip && skip(layer)) continue;
    const { hw, hh } = extent(layer, aspect, measure);
    l = Math.min(l, Number(layer.x) - hw);
    r = Math.max(r, Number(layer.x) + hw);
    t = Math.min(t, Number(layer.y) - hh);
    b = Math.max(b, Number(layer.y) + hh);
  }
  return Number.isFinite(l) ? { l, t, r, b } : null;
}
// The decorations' boxes in % of the page (left, top, right, bottom).
export function decoZones(paper, aspect) {
  const H = pageHeight(aspect);
  return keepClear(paper, H).map((z) => ({ l: (z.x / W) * 100, r: ((z.x + z.w) / W) * 100, t: (z.y / H) * 100, b: ((z.y + z.h) / H) * 100 }));
}
// Whether any of the page's layers reach into the paper's decorations (or
// their clear margin), for the note "this page has content over the paper's
// decorations".
export function overDecorations(layers, paper, aspect, measure = null, skip = null) {
  if (!paper) return false;
  const H = pageHeight(aspect);
  const zones = keepClear(paper, H).map((z) => ({ l: (z.x / W) * 100, r: ((z.x + z.w) / W) * 100, t: (z.y / H) * 100, b: ((z.y + z.h) / H) * 100 }));
  return (layers || []).some((layer) => {
    if (!Number.isFinite(Number(layer.x)) || !Number.isFinite(Number(layer.y))) return false;
    if (layer.kind === "photo" && !layer.mediaRef && !layer.drawing) return false;
    if (skip && skip(layer)) return false;
    const { hw, hh } = extent(layer, aspect, measure);
    const box = { l: Number(layer.x) - hw, r: Number(layer.x) + hw, t: Number(layer.y) - hh, b: Number(layer.y) + hh };
    return zones.some((z) => box.l < z.r && box.r > z.l && box.t < z.b && box.b > z.t);
  });
}
const round2 = (n) => Math.round(n * 100) / 100;
// After one of the App's own layouts: the whole composition is fitted into
// the paper's safe area — moved, and made smaller only if it must be, as one
// (photos keep their shape, words their line breaks). Only for layouts the
// App made (never a page arranged by hand: the caller checks). Returns the
// scale used (1 = only moved or untouched).
export function fitIntoSafe(page, paper, aspect, measure = null, skip = null) {
  if (!paper) return 1;
  const box = contentBox(page.layers, aspect, measure, skip);
  if (!box) return 1;
  const safe = safeArea(paper, aspect);
  const bw = box.r - box.l,
    bh = box.b - box.t;
  const s = Math.min(1, (safe.r - safe.l) / bw, (safe.b - safe.t) / bh);
  const w = bw * s,
    h = bh * s;
  // keep it where it was as far as the safe area allows
  const nl = Math.min(Math.max(box.l + (bw - w) / 2, safe.l), safe.r - w);
  const nt = Math.min(Math.max(box.t + (bh - h) / 2, safe.t), safe.b - h);
  if (s === 1 && Math.abs(nl - box.l) < 0.01 && Math.abs(nt - box.t) < 0.01) return 1;
  for (const l of page.layers || []) {
    if (!Number.isFinite(Number(l.x)) || !Number.isFinite(Number(l.y))) continue;
    if (skip && skip(l)) continue;
    l.x = round2(nl + (Number(l.x) - box.l) * s);
    l.y = round2(nt + (Number(l.y) - box.t) * s);
    if (s < 1) {
      if (l.kind === "photo" || l.kind === "video") {
        if (Number(l.w)) l.w = round2(Number(l.w) * s);
        if (Number(l.h)) l.h = round2(Number(l.h) * s);
      } else l.scale = round2((Number(l.scale) || 1) * s);
    }
  }
  return s;
}
