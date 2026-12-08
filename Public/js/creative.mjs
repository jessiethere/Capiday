// V2 · Creative Studio (分享与创作): one memory, many ways to show it.
//   Memory Book (the book itself) · Memory Cards (pictures for social apps) ·
//   Memory Film (a Storybook video) · Keepsake PDF · Interactive link (later).
// Nothing here changes the book: every output is made from a COPY of the
// pages, with the person's choices (hide dates, leave the stories out…).
// Private by default: stories, voice recordings and dates are only shared
// when the person turns them on for this output.
// Pure helpers (sizes, plans, copies, the share snapshot) + the card drawing.

export const CARD_RATIOS = ["original", "9:16", "4:5", "3:4", "1:1"];
const RATIO_SIZE = { "9:16": [1080, 1920], "4:5": [1080, 1350], "3:4": [1080, 1440], "1:1": [1080, 1080] };
// The picture size of one card (HD = twice the 1080-wide page).
export function cardSize(ratio, pageW = 1080, pageH = 1350, hd = true) {
  const k = hd ? 2 : 1;
  if (ratio === "original" || !RATIO_SIZE[ratio]) return { w: pageW * k, h: pageH * k };
  const [w, h] = RATIO_SIZE[ratio];
  return { w: w * k, h: h * k };
}
// The whole page inside a box with a margin: never cropped, always centred.
export function fitRect(srcW, srcH, boxW, boxH, margin = 0) {
  const w0 = Math.max(1, boxW - margin * 2),
    h0 = Math.max(1, boxH - margin * 2);
  const k = Math.min(w0 / srcW, h0 / srcH);
  const w = Math.round(srcW * k),
    h = Math.round(srcH * k);
  return { x: Math.round((boxW - w) / 2), y: Math.round((boxH - h) / 2), w, h };
}
// Same shape (within 1%)? Then the page fills the card edge to edge.
export const sameShape = (aw, ah, bw, bh) => Math.abs(aw / ah - bw / bh) < 0.01 * (bw / bh);

// A copy of one page for sharing, with the person's choices applied.
// Returns null when the page should not be in this output (a story page while
// stories are left out). The book's own page is never touched.
export function sharePage(page, { hideDate = false, includeStories = false, includeVoice = true } = {}) {
  if (!page) return null;
  if (page.storyId && !includeStories) return null;
  const copy = { ...page, layers: (page.layers || []).filter((l) => {
    if (hideDate && l.bind === "date") return false;
    if (!includeStories && (l.storyId || l.storyRole)) return false;
    if (!includeVoice && l.kind === "audio") return false;
    return true;
  }) };
  // A short story line sits in the page's title (moment.storyLine): left out
  // with the stories.
  if (!includeStories && page.storyLine && page.title === page.storyLine) copy.title = "";
  return copy;
}

// ---------- Memory Film (Storybook) ----------
export const FILM_PRESETS = ["15", "30", "60", "full"];
export const FILM = Object.freeze({ width: 1080, height: 1920, turn: 0.6 });
const BASE = { cover: 3, page: 3.2, story: 5, end: 2.4 };
const MIN_PAGE = 1.6;
const MAX_VIDEO = 12; // the longest a video plays on its page in a full film
// items: [{ kind: "cover"|"page"|"story"|"end", video: seconds of its longest
// clip (0 = none), voice: seconds of its recordings (only when narration is
// on), words: characters on a story page }]
// → { segments: [{ index, start, duration }], total, dropped }
// Presets are the length the person picked; "full" lets every page take its
// natural time (videos play up to MAX_VIDEO, voices are never cut).
export function filmPlan(items, preset = "30") {
  const natural = items.map((it) => {
    let d = BASE[it.kind] ?? BASE.page;
    if (it.kind === "story") d = Math.min(9, Math.max(BASE.story, 3 + (Number(it.words) || 0) / 40));
    if (it.video > 0) d = Math.max(d, Math.min(MAX_VIDEO, it.video));
    if (it.voice > 0) d = Math.max(d, it.voice + 0.6);
    return d;
  });
  let keep = items.map((_, i) => i);
  let durations = natural.slice();
  const target = preset === "full" ? 0 : Number(preset) || 30;
  let dropped = 0;
  if (target) {
    // Too many pages for the length: keep an even spread (always the first and last).
    const room = Math.max(2, Math.floor(target / MIN_PAGE));
    if (keep.length > room) {
      const chosen = new Set([0, keep.length - 1]);
      for (let k = 1; chosen.size < room; k++) chosen.add(Math.round((k * (keep.length - 1)) / (room - 1)));
      dropped = keep.length - chosen.size;
      keep = [...chosen].sort((a, b) => a - b);
    }
    durations = keep.map((i) => natural[i]);
    const sum = durations.reduce((a, b) => a + b, 0);
    if (sum > target) {
      // Shrink every page evenly, but no page under MIN_PAGE.
      let k = target / sum;
      for (let pass = 0; pass < 4; pass++) {
        const fixed = durations.map((d) => d * k < MIN_PAGE);
        const fixedSum = fixed.reduce((a, f) => a + (f ? MIN_PAGE : 0), 0);
        const free = durations.reduce((a, d, i) => a + (fixed[i] ? 0 : d), 0);
        k = free ? Math.max(0, (target - fixedSum) / free) : k;
      }
      durations = durations.map((d) => Math.max(MIN_PAGE, d * k));
    }
  }
  let start = 0;
  const segments = keep.map((index, n) => {
    const duration = Math.round(durations[n] * 100) / 100;
    const seg = { index, start: Math.round(start * 100) / 100, duration };
    start += duration;
    return seg;
  });
  return { segments, total: Math.round(start * 100) / 100, dropped };
}

// ---------- Interactive link: the share snapshot (Phase 4, not online yet) ----------
// What a shared link would carry: a frozen copy made at share time (later
// changes to the private book do not leak into it), only the chosen pages,
// and nothing private unless chosen. No server is called here.
export const SNAPSHOT_VERSION = 1;
export function buildShareSnapshot(book, pages, { now = new Date(), makeId = () => Math.random().toString(36).slice(2, 12), hideDate = false, includeStories = false, includeVoice = false, allowDownload = false, expiresInDays = 30, signature = false } = {}) {
  const at = now instanceof Date ? now : new Date(now);
  const shown = pages
    .map((p) => {
      const page = sharePage(p.moment || p.entry || p, { hideDate, includeStories, includeVoice });
      return page && { ...page, date: p.date || page.date || "" };
    })
    .filter(Boolean);
  const media = new Map();
  for (const p of shown) {
    for (const l of p.layers || []) if (l.kind === "photo" && /^media:/.test(l.mediaRef || "")) media.set(l.mediaRef, "image");
    for (const c of p.media || []) {
      const used = (p.layers || []).some((l) => l.clipId === c.id);
      if (used && /^media:/.test(c.source || "")) media.set(c.source, c.kind === "audio" ? "audio" : "video");
      if (used && /^media:/.test(c.poster || "")) media.set(c.poster, "image");
    }
  }
  return {
    version: SNAPSHOT_VERSION,
    id: makeId(),
    bookId: book.id,
    title: book.title || "",
    subtitle: book.description || "",
    ratio: book.pageRatio || (pages[0]?.moment?.pageRatio ?? ""),
    createdAt: at.toISOString(),
    expiresAt: expiresInDays ? new Date(at.getTime() + expiresInDays * 864e5).toISOString() : null,
    options: { hideDate, includeStories, includeVoice, allowDownload, signature },
    // A deep copy: editing the book later never changes what was shared.
    pages: JSON.parse(JSON.stringify(shown.map((p) => ({ id: p.id || "", date: p.date || "", ratio: p.pageRatio || "", title: p.title || "", layers: p.layers, media: (p.media || []).filter((c) => (p.layers || []).some((l) => l.clipId === c.id)) })))),
    media: [...media].map(([ref, kind]) => ({ ref, kind })),
  };
}
// A rough size of what would be uploaded, for the share preview (bytes).
export function snapshotSize(snapshot, sizeOf = () => 0) {
  return snapshot.media.reduce((sum, m) => sum + (Number(sizeOf(m.ref)) || 0), 0);
}

// ---------- drawing a card (browser only) ----------
// pageCanvas: the page drawn by renderJournalCanvas. The page is placed whole
// on the card; the rest of the card is the page's own paper colour, a shade
// deeper, so it reads as a page lying on a table — nothing is cropped.
export function cardCanvas(pageCanvas, ratio, { signature = false, hd = true } = {}) {
  const pw = pageCanvas.width,
    ph = pageCanvas.height;
  const k = hd ? 2 : 1;
  const base = pw / k;
  const { w, h } = ratio === "original" ? { w: pw, h: ph } : cardSize(ratio, base, (ph / pw) * base, hd);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const fills = ratio === "original" || sameShape(pw, ph, w, h);
  if (fills) ctx.drawImage(pageCanvas, 0, 0, w, h);
  else {
    let tone = [244, 239, 230];
    try {
      const d = pageCanvas.getContext("2d").getImageData(4, 4, 1, 1).data;
      tone = [d[0], d[1], d[2]].map((v) => Math.round(v * 0.93));
    } catch {}
    ctx.fillStyle = `rgb(${tone.join(",")})`;
    ctx.fillRect(0, 0, w, h);
    const r = fitRect(pw, ph, w, h - (signature ? w * 0.05 : 0), w * 0.06);
    ctx.save();
    ctx.shadowColor = "rgba(60,45,30,.2)";
    ctx.shadowBlur = w * 0.025;
    ctx.shadowOffsetY = w * 0.008;
    ctx.fillStyle = "#FFFDF8";
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();
    ctx.drawImage(pageCanvas, r.x, r.y, r.w, r.h);
  }
  // Round 11: where the page sits on the card (an Original paper's art is kept clear of the mark).
  canvas.pageRect = fills ? { x: 0, y: 0, w, h } : fitRect(pw, ph, w, h - (signature ? w * 0.05 : 0), w * 0.06);
  if (signature) signCard(ctx, w, h, fills);
  return canvas;
}
// "Made with Capiday": small, quiet, never over the middle of the page.
export function signCard(ctx, w, h, onPage = false) {
  ctx.save();
  ctx.font = `500 ${Math.round(w * 0.022)}px -apple-system, "PingFang SC", "Helvetica Neue", sans-serif`;
  ctx.textAlign = onPage ? "right" : "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = onPage ? "rgba(90,80,68,.55)" : "rgba(90,80,68,.7)";
  ctx.fillText("Made with Capiday", onPage ? w - w * 0.04 : w / 2, h - h * 0.022);
  ctx.restore();
}
