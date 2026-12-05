// V10.41 · One set of rules for what counts as a day, a page and a sample,
// shared by the Reader, PDF, Calendar, My Books, Home, search and Captain,
// so no view filters on its own and gets a different number.
//
//   Day     a date with something the person kept (saved or still a draft).
//   Moment  one part of a day (its time, photos, words) — `entry.moments`.
//   Page    one page that can be read: a Moment page, and the day's own page
//           when it has something on it (an older day page, or a day cover).
//   Book cover   the book's front; never counted as a page (reader.mjs).
//   Day cover    a day's own page laid out as a spread of that day's
//           Moments (`layoutTemplate: "scrapbook"` with Moments). It is a
//           page while shown; `dayCoverHidden: true` hides it from reading
//           and counting only — it stays in the journal and in backups.
//
// Samples (S1). A sample day is one the app made (`isDemo: true`) that the
// person never saved: saving a day sets isDemo to false. Those days are
// kept in storage but left out of everything here unless asked for
// (`samples: "only"` — Settings → 示例内容). A day the person saved keeps
// every page in it, even pages that still carry isDemo from the sample:
// which of them were changed can't be told reliably, so they are protected
// as the person's own.
import { hasDayPageContent, photoRefs } from "./day.mjs";

export const isSampleDay = (day) => day?.isDemo === true;

export const isDayCover = (entry) =>
  Boolean(entry && entry.layoutTemplate === "scrapbook" && (entry.moments || []).length && (entry.layers || []).length);

// The day's own page is read (and counted) when it has something on it and
// is not a day cover the person chose to hide.
export const dayPageShown = (entry) => hasDayPageContent(entry) && !(isDayCover(entry) && entry.dayCoverHidden === true);

// Days by date: saved days first, a draft for a date with nothing saved.
// samples: "exclude" (default) | "only" | "include".
export function daysOf(state, { samples = "exclude" } = {}) {
  const keep = (day) => (samples === "include" ? true : samples === "only" ? isSampleDay(day) : !isSampleDay(day));
  const days = new Map();
  for (const entry of state.entries || []) if (keep(entry)) days.set(entry.date, entry);
  for (const [date, draft] of Object.entries(state.drafts || {})) if (!days.has(date) && keep(draft)) days.set(date, draft);
  return days;
}

// The saved (or draft) day for one date, or undefined for a sample day.
export function dayOf(state, date, options) {
  return daysOf(state, options).get(date);
}

// V10.60 · A book's page order (display only — dates, photos and the pages
// themselves never change): book.pageOrder "date" (default, older books) |
// "date-desc" | "custom" with book.customOrder = ["date|momentId", …]. In a
// custom order, pages not in the list yet (new pages) follow in date order
// at the end, and keys that no longer exist are ignored. Within one day the
// order is the day's own Moment order. The Calendar (no bookId) keeps dates.
export const pageKey = (item) => `${item.date}|${item.moment?.id || ""}`;
export function orderPages(pages, book) {
  const order = book?.pageOrder || "date";
  if (order === "date-desc") {
    const days = [];
    for (const item of pages) {
      if (days.at(-1)?.date !== item.date) days.push({ date: item.date, items: [] });
      days.at(-1).items.push(item);
    }
    return days.reverse().flatMap((day) => day.items);
  }
  if (order !== "custom" || !Array.isArray(book.customOrder)) return pages;
  const at = new Map(book.customOrder.map((key, i) => [String(key), i]));
  const placed = pages.filter((item) => at.has(pageKey(item))).sort((a, b) => at.get(pageKey(a)) - at.get(pageKey(b)));
  const rest = pages.filter((item) => !at.has(pageKey(item)));
  // V10.113 (CAP-067): a page added after the order was set (a new page, a
  // page made with 单独成一页, a page moved to another date) goes after the
  // last page of its own day — or before the first later day — not to the
  // very end of the book. Pages already placed never move.
  // V10.116 (QA r3, Z1/Z2): a custom order need not run by date (e.g. the
  // newest month first): the page goes right after the page with the
  // nearest date on or before its own (the last of them), so it lands
  // among its neighbours in time — not at the top because the first page of
  // the order happens to be later. A page earlier than every other page goes
  // just before the earliest one.
  const out = [...placed];
  // QA r4 (Z4-3): a custom order that runs newest first (most neighbours go
  // back in time) takes a page in front of the nearest earlier date, after
  // the pages of its own day — a new page of today goes first, not second.
  let up = 0,
    down = 0;
  for (let i = 1; i < placed.length; i++) {
    if (placed[i].date > placed[i - 1].date) up++;
    else if (placed[i].date < placed[i - 1].date) down++;
  }
  // Only a clearly newest-first order (a mixed hand order keeps the rule below).
  if (down >= 3 && down > up * 3) {
    for (const item of rest) {
      let spot = -1;
      for (let i = 0; i < out.length; i++) if (out[i].date === item.date) spot = i + 1;
      if (spot < 0) spot = out.findIndex((x) => x.date < item.date);
      out.splice(spot < 0 ? out.length : spot, 0, item);
    }
    return out;
  }
  for (const item of rest) {
    let spot = -1;
    let best = "";
    for (let i = 0; i < out.length; i++) {
      const d = out[i].date;
      if (d <= item.date && d >= best) {
        best = d;
        spot = i + 1;
      }
    }
    if (spot < 0) {
      let first = -1;
      for (let i = 0; i < out.length; i++) if (first < 0 || out[i].date < out[first].date) first = i;
      spot = first < 0 ? out.length : first;
    }
    out.splice(spot, 0, item);
  }
  return out;
}
// Move one key in an ordered list of keys (drag and drop, ↑ ↓).
export function moveKey(keys, from, to) {
  const next = [...keys];
  if (from < 0 || from >= next.length) return next;
  const [key] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, key);
  return next;
}

// The pages that can be read, oldest first: [{ date, entry, moment }]
// (moment null = the day's own page). bookId: only that book's pages, in
// that book's order (V10.60).
export function visiblePages(state, { bookId = null, samples = "exclude", date = null } = {}) {
  const days = daysOf(state, { samples });
  const pages = [];
  for (const day of [...days.keys()].sort()) {
    if (date && day !== date) continue;
    const entry = days.get(day);
    if ((!bookId || entry.bookId === bookId) && dayPageShown(entry)) pages.push({ date: day, entry, moment: null });
    for (const moment of entry.moments || []) if (!bookId || (moment.bookId || entry.bookId) === bookId) pages.push({ date: day, entry, moment });
  }
  return bookId ? orderPages(pages, (state.books || []).find((book) => book.id === bookId)) : pages;
}

// What one date holds, for the Calendar and the day view.
export function dayCounts(state, date, options) {
  const pages = visiblePages(state, { date, ...options });
  const entry = pages[0]?.entry || dayOf(state, date, options);
  return {
    pages: pages.length,
    moments: entry?.moments?.length || 0,
    // Different photos: a day cover's copies and a photo used twice count once.
    photos: entry ? new Set(photoRefs(entry)).size : 0,
  };
}

// A book: how many days have a page in it, and how many pages.
export function bookCounts(state, bookId, options) {
  const pages = visiblePages(state, { bookId, ...options });
  return { days: new Set(pages.map((p) => p.date)).size, pages: pages.length };
}
