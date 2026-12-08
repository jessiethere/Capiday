// V10.97 · Memory Studio (回忆工坊): the parts that need no screen.
// "Live first. Remember later." — a whole trip's photos and videos become one
// journal at once: grouped by the day they were taken, a few pages per day,
// each page laid out by the app's own layout engine (app.js). Everything here
// is pure (or reads only the file it is given) so it can be tested in Node.
//
// - readVideoInfo(file) / parseVideoInfo(buffer): when a video was taken, how
//   long it is and its shape, straight from the MP4 / MOV header (the `moov`
//   box) — no <video> element, so nothing waits on the web view (V10.50 saw
//   10 s per video there).
// - planDays(items, today): the days of the book. Only a real capture time
//   decides a day; an item without one goes with the item picked just before
//   it (else just after; else today) and is counted as undated.
// - planPages(items, dayIndex): a day's pages — a video on a page of its own,
//   photos in a varied rhythm (at most 4 a page), nothing ever left out.
// - defaultTitle / dateRange: a title and a date line to start from (both
//   editable; they are interface defaults, not words about the person's trip).

export const MAX_PER_PAGE = 4;
// Photos per page, in turn; each day starts at a different place so two days
// never look the same. The first page of a day with three or more photos is
// one photo on its own (the day's opener).
export const RHYTHM = [3, 2, 4, 2, 3, 1, 4, 2];
const MAC_EPOCH = 2082844800; // seconds from 1904-01-01 to 1970-01-01 (UTC)

export function dayKeyOf(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ---------- video headers ----------
function boxes(view, start, end, visit) {
  let at = start;
  while (at + 8 <= end) {
    let size = view.getUint32(at);
    const type = String.fromCharCode(view.getUint8(at + 4), view.getUint8(at + 5), view.getUint8(at + 6), view.getUint8(at + 7));
    let head = 8;
    if (size === 1) {
      if (at + 16 > end) return;
      size = Number(view.getBigUint64(at + 8));
      head = 16;
    } else if (size === 0) size = end - at;
    if (size < head || at + size > end) return;
    if (visit(type, at + head, at + size) === false) return;
    at += size;
  }
}
const fixed = (view, at) => view.getInt32(at) / 65536;
// { time: ms | null, duration: s, width, height } from a `moov` box (or a
// buffer that holds one). Width and height are as the video is seen (a phone
// video recorded upright comes out portrait).
export function parseVideoInfo(buffer) {
  const view = new DataView(buffer);
  const out = { time: null, duration: 0, width: 0, height: 0 };
  let found = false;
  const walk = (start, end) =>
    boxes(view, start, end, (type, from, to) => {
      if (type === "moov" || type === "trak" || type === "mdia") {
        if (type === "trak") {
          const track = { width: 0, height: 0, rotated: false, video: false };
          boxes(view, from, to, (t2, f2, e2) => {
            if (t2 === "tkhd") Object.assign(track, readTkhd(view, f2, e2));
            if (t2 === "mdia")
              boxes(view, f2, e2, (t3, f3) => {
                if (t3 === "hdlr" && f3 + 12 <= view.byteLength) track.video = String.fromCharCode(view.getUint8(f3 + 8), view.getUint8(f3 + 9), view.getUint8(f3 + 10), view.getUint8(f3 + 11)) === "vide";
              });
          });
          if ((track.video || !out.width) && track.width && track.height) {
            out.width = Math.round(track.rotated ? track.height : track.width);
            out.height = Math.round(track.rotated ? track.width : track.height);
          }
          return;
        }
        found = true;
        walk(from, to);
      }
      if (type === "mvhd") Object.assign(out, readMvhd(view, from, to));
      // V2 · the original capture date, as the camera wrote it (with the
      // place's own time zone): QuickTime `meta` (mdta keys) or `udta` ©day.
      if (type === "meta" || type === "udta") {
        const original = readOriginalDate(view, type, from, to);
        if (original && !out.original) out.original = original;
      }
    });
  walk(0, view.byteLength);
  return found || out.duration ? out : null;
}
// ---------- V2 · when a video was really taken ----------
// iPhone videos carry `com.apple.quicktime.creationdate` ("2026-11-25T10:31:07-0700"):
// the shutter time in the place's own time zone. The `mvhd` creation time is
// when the FILE was made — for a video exported again by another app
// (Insta360, an editor, the photo picker's compatible copy) that is the export
// time, not the day it was filmed.
const ORIGINAL_KEYS = ["com.apple.quicktime.creationdate"];
const text = (view, at, end) => {
  let out = "";
  for (let i = at; i < end && i < view.byteLength; i++) out += String.fromCharCode(view.getUint8(i));
  return out;
};
function readOriginalDate(view, kind, from, to) {
  let found = "";
  if (kind === "udta") {
    boxes(view, from, to, (type, f, e) => {
      // ©day: [len 2][lang 2][text]
      if (type === "\u00a9day" && !found && f + 4 <= e) found = text(view, f + 4, Math.min(e, f + 4 + view.getUint16(f)));
      if (type === "meta" && !found) found = readOriginalDate(view, "meta", f, e) || "";
    });
    return parseOriginalDate(found);
  }
  // `meta` is a full box in MP4 (4 bytes of version / flags) but not in QuickTime.
  let start = from;
  if (from + 12 <= to && view.getUint32(from) === 0) start = from + 4;
  const keys = [];
  let items = null;
  boxes(view, start, to, (type, f, e) => {
    if (type === "keys" && f + 8 <= e) {
      let at = f + 8;
      for (let i = 0, n = view.getUint32(f + 4); i < n && at + 8 <= e; i++) {
        const size = view.getUint32(at);
        if (size < 8) break;
        keys.push(text(view, at + 8, at + size));
        at += size;
      }
    }
    if (type === "ilst") items = [f, e];
  });
  if (!items) return null;
  boxes(view, items[0], items[1], (type, f, e) => {
    const index = view.getUint32(f - 4);
    const name = type === "\u00a9day" ? "\u00a9day" : keys[index - 1] || "";
    if (found || !(ORIGINAL_KEYS.includes(name) || name === "\u00a9day")) return;
    boxes(view, f, e, (t2, f2, e2) => {
      if (t2 === "data" && f2 + 8 <= e2) found = text(view, f2 + 8, e2);
    });
  });
  return parseOriginalDate(found);
}
// "2026-11-25T10:31:07-0700" → { day: "2026-11-25" (the place's own date),
// time: ms, zone: "-07:00" | "" }. Anything else: null.
export function parseOriginalDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?\s*(Z|[+-]\d{2}:?\d{2})?/.exec(String(value || "").trim());
  if (!m) return null;
  const [y, mo, d, h, mi, sec] = m.slice(1, 7).map((n) => Number(n || 0));
  if (y < 1990 || mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  let zone = m[7] || "";
  if (zone && zone !== "Z" && !zone.includes(":")) zone = `${zone.slice(0, 3)}:${zone.slice(3)}`;
  const iso = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${String(sec).padStart(2, "0")}${zone}`;
  const time = zone ? Date.parse(iso) : new Date(y, mo - 1, d, h, mi, sec).getTime();
  if (!Number.isFinite(time) || time > Date.now() + 86400000) return null;
  return { day: `${m[1]}-${m[2]}-${m[3]}`, time, zone: zone === "Z" ? "+00:00" : zone };
}
// How far from the import a file's own creation time must be before it can be
// a capture time (closer = the copy / export made for this import).
export const EXPORT_WINDOW_MS = 20 * 60 * 1000;
// The date of one video, in order of trust (V2, Founder 2026-12-03):
//   1. the original capture date (camera metadata, or what the iPhone app
//      read from the file / the photo library) → reliable, the place's own day;
//   2. the file's creation time (`mvhd`) → used, but marked 待确认: it may be
//      an export time; if it is "just now" it is not used at all;
//   3. nothing → 待确认, placed beside its neighbours.
// Returns { time, day, reliable, source, zone, uncertain }.
export function videoDate(info, { importedAt = Date.now(), native = null } = {}) {
  const fromNative = native?.captured ? parseOriginalDate(native.captured) : null;
  const original = fromNative || info?.original || null;
  if (original) return { time: original.time, day: original.day, reliable: true, source: "video-original", zone: original.zone || "", uncertain: false };
  const library = native?.library ? Date.parse(native.library) : NaN;
  if (Number.isFinite(library) && importedAt - library > EXPORT_WINDOW_MS) return { time: library, day: dayKeyOf(library), reliable: true, source: "photos-library", zone: "", uncertain: true };
  const made = info?.time;
  if (Number.isFinite(made) && importedAt - made > EXPORT_WINDOW_MS) return { time: made, day: dayKeyOf(made), reliable: true, source: "video-created", zone: "", uncertain: true };
  return { time: null, day: "", reliable: false, source: Number.isFinite(made) ? "video-export" : "none", zone: "", uncertain: true };
}
function readMvhd(view, from, to) {
  const version = view.getUint8(from);
  let created, scale, length;
  if (version === 1 && from + 32 <= to) {
    created = Number(view.getBigUint64(from + 4));
    scale = view.getUint32(from + 20);
    length = Number(view.getBigUint64(from + 24));
  } else if (from + 20 <= to) {
    created = view.getUint32(from + 4);
    scale = view.getUint32(from + 12);
    length = view.getUint32(from + 16);
  } else return {};
  const ms = created > MAC_EPOCH ? (created - MAC_EPOCH) * 1000 : null;
  // A real capture time: after 1990, and not in the future.
  const time = ms && ms > Date.UTC(1990, 0, 1) && ms <= Date.now() + 86400000 ? ms : null;
  return { time, duration: scale ? Math.round((length / scale) * 10) / 10 : 0 };
}
function readTkhd(view, from, to) {
  const version = view.getUint8(from);
  const matrixAt = from + (version === 1 ? 52 : 40);
  if (matrixAt + 44 > to) return {};
  const a = fixed(view, matrixAt),
    b = fixed(view, matrixAt + 4);
  return { width: fixed(view, matrixAt + 36), height: fixed(view, matrixAt + 40), rotated: Math.abs(a) < 0.01 && Math.abs(Math.abs(b) - 1) < 0.01 };
}
// Reads only the file's box headers and its `moov` box (wherever it is: phones
// often write it at the end).
export async function readVideoInfo(file) {
  try {
    let at = 0;
    for (let guard = 0; guard < 64 && at + 8 <= file.size; guard++) {
      const head = new DataView(await file.slice(at, at + 16).arrayBuffer());
      let size = head.getUint32(0);
      const type = String.fromCharCode(head.getUint8(4), head.getUint8(5), head.getUint8(6), head.getUint8(7));
      if (size === 1 && head.byteLength >= 16) size = Number(head.getBigUint64(8));
      else if (size === 0) size = file.size - at;
      if (size < 8) return null;
      if (type === "moov") {
        if (size > 16 * 1024 * 1024) return null;
        return parseVideoInfo(await file.slice(at, at + size).arrayBuffer());
      }
      at += size;
    }
  } catch {}
  return null;
}

// ---------- the book's days and pages ----------
// items: [{ kind: "photo" | "video", time: ms | null, reliable: bool, order }]
// Returns { days: [{ date, items }], undated: n } — days in time order, items
// in time order within a day (undated ones stay next to their neighbour).
export function planDays(items, today) {
  const list = [...items].sort((a, b) => a.order - b.order);
  // V2: an item may carry its own day (a video's day where it was filmed).
  const keyed = list.map((item) => ({ item, date: item.reliable && Number.isFinite(item.time) ? (/^\d{4}-\d{2}-\d{2}$/.test(item.day || "") ? item.day : dayKeyOf(item.time)) : "", at: item.reliable && Number.isFinite(item.time) ? item.time : null }));
  let undated = 0;
  for (let i = 0; i < keyed.length; i++) {
    if (keyed[i].date) continue;
    // Round 10 (QA-R10-1): a day the person chose for an item with no
    // capture date (多日导入 asks before the book is made); not a guess.
    if (/^\d{4}-\d{2}-\d{2}$/.test(keyed[i].item.userDay || "")) {
      keyed[i].date = keyed[i].item.userDay;
      continue;
    }
    undated++;
    const before = keyed.slice(0, i).reverse().find((k) => k.date && k.at != null);
    const after = keyed.slice(i + 1).find((k) => k.date && k.at != null);
    const near = before || after;
    keyed[i].date = near ? near.date : today;
    // Just after (or before) its neighbour, keeping the picking order.
    keyed[i].at = near ? near.at + (before ? 1 : -1) * (i + 1) * 0.001 : null;
  }
  const byDay = new Map();
  for (const k of keyed) {
    if (!byDay.has(k.date)) byDay.set(k.date, []);
    byDay.get(k.date).push(k);
  }
  const days = [...byDay.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([date, ks]) => ({ date, items: ks.sort((a, b) => (a.at ?? Infinity) - (b.at ?? Infinity) || a.item.order - b.item.order).map((k) => k.item) }));
  return { days, undated };
}
// A day's pages: [{ items }]. Videos alone; runs of photos in the rhythm.
// V10.99 · phone: on a tall (9:16) page one landscape photo alone, or two
// portraits side by side, leave much of the page empty, so where more photos
// follow, a landscape gets a partner and two portraits a third.
const wide = (item) => Number(item?.aspect) > 1.1;
const tall = (item) => Number(item?.aspect) > 0 && Number(item.aspect) < 0.9;
export function planPages(items, dayIndex = 0, { phone = false } = {}) {
  const pages = [];
  let run = [];
  let k = (dayIndex * 3) % RHYTHM.length;
  let first = true;
  const flush = () => {
    let left = run.length;
    let at = 0;
    while (left > 0) {
      let size;
      if (first && run.length >= 3) size = 1;
      else {
        size = Math.min(RHYTHM[k++ % RHYTHM.length], MAX_PER_PAGE, left);
        // No lone photo left over after a small page: it joins this one.
        if (left - size === 1 && size < MAX_PER_PAGE) size += 1;
      }
      if (phone) {
        const group = run.slice(at, at + size);
        if (size === 1 && wide(group[0]) && left >= 2) size = left === 3 ? 3 : 2;
        else if (size === 2 && group.every(tall) && left >= 3) size = 3;
        // Never one photo left alone at the end of the day.
        if (left - size === 1) size = size < MAX_PER_PAGE ? size + 1 : size - 1;
      }
      first = false;
      pages.push({ items: run.slice(at, at + size) });
      at += size;
      left -= size;
    }
    run = [];
  };
  // V10.113 (CAP-066): photos with no time taken (reliable: false) are not
  // put on a page with photos of that day: they get a page of their own (side
  // by side when several follow each other), which is marked 待确认 and found
  // by 检查日期, so the person decides which day they belong to.
  let loose = [];
  const flushLoose = () => {
    for (let at = 0; at < loose.length; at += MAX_PER_PAGE) pages.push({ items: loose.slice(at, at + MAX_PER_PAGE), unsure: true });
    if (loose.length) first = false;
    loose = [];
  };
  for (const item of items) {
    if (item.reliable === false && item.kind !== "video") {
      flush();
      loose.push(item);
      continue;
    }
    flushLoose();
    if (item.kind === "video") {
      flush();
      pages.push({ items: [item] });
      first = false;
    } else run.push(item);
  }
  flushLoose();
  flush();
  return pages;
}

// ---------- words to start from ----------
const MONTH_ZH = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
const MONTH_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function defaultTitle(from, to, lang = "zh") {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  const zh = lang !== "en";
  const name = (m) => (zh ? MONTH_ZH : MONTH_EN)[m - 1];
  if (fy === ty && fm === tm) return zh ? `${name(fm)}的回忆` : `${name(fm)} Memories`;
  if (fy === ty) return zh ? `${name(fm)}到${name(tm)}的回忆` : `${name(fm)}–${name(tm)} Memories`;
  return zh ? `${fy}年${name(fm)}到${ty}年${name(tm)}的回忆` : `${name(fm)} ${fy} – ${name(tm)} ${ty} Memories`;
}
// V2 · A few titles to choose from, made only from the dates (the season,
// the month, how many days) — local, no AI, nothing uploaded, and never a
// guess about what happened (no "snow" or "friends" the app cannot know).
const ZH_NUM = ["零", "一", "两", "三", "四", "五", "六", "七", "八", "九", "十"];
const EN_NUM = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const SEASON_ZH = ["冬日", "冬日", "春日", "春日", "春日", "夏日", "夏日", "夏日", "秋日", "秋日", "冬日", "冬日"];
const SEASON_EN = ["Winter", "Winter", "Spring", "Spring", "Spring", "Summer", "Summer", "Summer", "Autumn", "Autumn", "Winter", "Winter"];
export function titleIdeas(from, to, lang = "zh") {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  const days = Math.round((new Date(`${to}T12:00:00`) - new Date(`${from}T12:00:00`)) / 86400000) + 1;
  const zh = lang !== "en";
  const out = [];
  if (zh) {
    const season = SEASON_ZH[fm - 1];
    const n = days <= 10 ? ZH_NUM[days] : String(days);
    if (days > 1) out.push(`${n}天的小旅行`);
    out.push(`${season}旅行记`);
    out.push(fm === tm && fy === ty ? `${MONTH_ZH[fm - 1]}的小日子` : `${season}的回忆`);
    out.push(days === 1 ? "那一天" : "那几天");
    out.push(`${fy}·${season}`);
  } else {
    const season = SEASON_EN[fm - 1];
    const n = days <= 10 ? EN_NUM[days] : String(days);
    if (days > 1) out.push(`${n} Days to Remember`);
    out.push(`${season} Memories`);
    out.push(fm === tm && fy === ty ? `A Few Days in ${MONTH_EN[fm - 1]}` : `${season} Days`);
    out.push(days === 1 ? "That Day" : "Those Days");
    out.push(`${season} ${fy}`);
  }
  return [...new Set(out)].slice(0, 5);
}
export function dateRange(from, to, locale = "zh-CN") {
  const a = new Date(`${from}T12:00:00`),
    b = new Date(`${to}T12:00:00`);
  if (/^zh/.test(locale)) {
    // Written out (the same on every phone): 2026年11月23日–25日.
    const [fy, fm, fd] = from.split("-").map(Number);
    const [ty, tm, td] = to.split("-").map(Number);
    const start = `${fy}年${fm}月${fd}日`;
    if (from === to) return start;
    if (fy === ty && fm === tm) return `${start}–${td}日`;
    if (fy === ty) return `${start}–${tm}月${td}日`;
    return `${start}–${ty}年${tm}月${td}日`;
  }
  const format = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" });
  if (from === to) return format.format(a);
  try {
    return format.formatRange(a, b);
  } catch {
    return `${format.format(a)} – ${format.format(b)}`;
  }
}
// The book's cover photo: the first landscape photo of the first day (a
// cover frame is wider than tall), else the first photo.
export function coverPick(days) {
  const photos = days.flatMap((d) => d.items).filter((i) => i.kind === "photo");
  return photos.find((p) => (p.aspect || 1) >= 1.2) || photos[0] || null;
}
// Same file picked twice in one go: the same name, size and capture time.
export function sameFileKey(file, time) {
  return `${file.name || ""}|${file.size || 0}|${Number.isFinite(time) ? time : ""}`;
}
