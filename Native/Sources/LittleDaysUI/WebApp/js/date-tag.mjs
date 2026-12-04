// V10.101 · Date Tag: the small date at the top of a memory-book page.
// Made automatically (shown by default, from the photos' capture date), and
// every part of it is the person's to change: shown or hidden, its language
// (independent of the app's: a Chinese app can make an all-English book),
// format, weekday, year, and the capture date or a date of their own. The
// settings live on the book (bookStyle.dateTag) and a page may override them
// (page.dateTag). Only what is shown changes: a photo's own capture time and
// the media files are never written to. Pure: no DOM.

export const DATE_TAG_DEFAULTS = Object.freeze({ show: true, lang: "app", format: "short", weekday: true, year: false, source: "capture", custom: "" });
export const DATE_TAG_KEYS = Object.keys(DATE_TAG_DEFAULTS);
export const LANGS = ["app", "zh", "en"];
export const FORMATS = ["short", "long", "numeric"];
export const SOURCES = ["capture", "custom"];
// The default face: a natural sans (黑体: PingFang / SF), never a decorative one.
export const DATE_TAG_FONT = "hei";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
export const validDate = (s) => ISO.test(String(s || "")) && !Number.isNaN(new Date(`${s}T12:00:00`).getTime());

// Only known keys with valid values (anything else is dropped, never guessed).
export function cleanDateTag(input = {}) {
  const out = {};
  if (!input || typeof input !== "object") return out;
  if (typeof input.show === "boolean") out.show = input.show;
  if (LANGS.includes(input.lang)) out.lang = input.lang;
  if (FORMATS.includes(input.format)) out.format = input.format;
  if (typeof input.weekday === "boolean") out.weekday = input.weekday;
  if (typeof input.year === "boolean") out.year = input.year;
  if (SOURCES.includes(input.source)) out.source = input.source;
  if (input.custom === "" || validDate(input.custom)) out.custom = input.custom;
  return out;
}
// The book's settings, then the page's own (a page wins where it has one).
export function dateTagSettings(book, page) {
  return { ...DATE_TAG_DEFAULTS, ...cleanDateTag(book?.bookStyle?.dateTag), ...cleanDateTag(page?.dateTag) };
}
// Which keys a page has set for itself (shown as "this page differs").
export const pageOverrides = (page) => Object.keys(cleanDateTag(page?.dateTag));

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_ZH = ["日", "一", "二", "三", "四", "五", "六"];

// "2026-11-28" → "11月28日 · 周六" / "Nov 28 · Saturday" / "November 28, 2026" …
export function formatDateTag(iso, settings = {}, appLang = "zh") {
  if (!validDate(iso)) return "";
  const s = { ...DATE_TAG_DEFAULTS, ...settings };
  const lang = s.lang === "app" ? (appLang === "en" ? "en" : "zh") : s.lang;
  const [y, m, d] = iso.split("-").map(Number);
  const wd = new Date(y, m - 1, d).getDay();
  if (lang === "en") {
    let text;
    if (s.format === "numeric") text = `${m}/${d}${s.year ? `/${y}` : ""}`;
    else {
      const month = s.format === "long" ? MONTHS_EN[m - 1] : MONTHS_EN[m - 1].slice(0, 3);
      text = `${month} ${d}${s.year ? `, ${y}` : ""}`;
    }
    // V2 (2026-12-03 Founder): "Nov 26 · Thursday"; the long form reads as a sentence.
    if (s.weekday) text = s.format === "long" ? `${DAYS_EN[wd]}, ${text}` : `${text} · ${s.format === "numeric" ? DAYS_EN[wd].slice(0, 3) : DAYS_EN[wd]}`;
    return text;
  }
  let text = s.format === "numeric" ? (s.year ? `${y}.${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")}` : `${m}.${d}`) : `${s.year ? `${y}年` : ""}${m}月${d}日`;
  // "11月26日 · 周四" (V2); the long form "11月26日 星期四".
  if (s.weekday) text += s.format === "long" ? ` 星期${DAYS_ZH[wd]}` : ` · 周${DAYS_ZH[wd]}`;
  return text;
}

// The day a page's photos were taken: its capture date (kept when the page
// is made), else the capture time of its first photo, else the day it is on.
export function captureDateOf(page, dayDate = "") {
  if (validDate(page?.captureDate)) return page.captureDate;
  const at = page?.capturedAt || (page?.layers || []).find((l) => l.kind === "photo" && l.capturedAt && !l.gen && !l.deco)?.capturedAt;
  if (at) {
    const t = new Date(at);
    if (!Number.isNaN(t.getTime())) return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  }
  return validDate(dayDate) ? dayDate : "";
}
// What the tag says on this page ("" when hidden or there is no date).
export function dateTagText(book, page, { appLang = "zh", dayDate = "" } = {}) {
  const s = dateTagSettings(book, page);
  if (!s.show) return "";
  const iso = s.source === "custom" && validDate(s.custom) ? s.custom : captureDateOf(page, dayDate);
  return formatDateTag(iso, s, appLang);
}
// The examples shown beside each format choice, in the tag's own language.
export function formatExamples(lang, appLang = "zh", iso = "2026-11-28") {
  return Object.fromEntries(FORMATS.map((f) => [f, formatDateTag(iso, { lang, format: f, weekday: false, year: f === "long" }, appLang)]));
}
