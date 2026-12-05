// V10.105 · 最近删除 / Recently Deleted — books and pages are never wiped at
// once: deleting puts them here for 30 days, and they can be put back.
//
// Data: state.trash = [item] (older journals have none; nothing migrates).
//   { id, kind: "book" | "page" | "jot", deletedAt, bookId,
//     book?, shelfIndex?,                  // kind "book": the book as it was, and where it stood
//     pages: [{ date, momentId, at,        // momentId "" = the day's own page (a day cover)
//               entry: copy | null,        // the saved copy of the page
//               draft: copy | null }],     // the draft copy (a day being edited), if any
//     shells: [{ role, day }] }            // days that held nothing but these pages (kept so
//                                          // a restore brings back the day exactly as it was)
//   V10.109 · kind "jot": a 写一句 draft (not a page of any journal yet);
//     jot: the draft as it was (jot-drafts.mjs), pages: [], shells: [].
//     Putting it back makes it a draft again; nothing in the journal changes.
//
// While in the trash the pages are not in state.entries / state.drafts and
// the book is not in state.books, so the shelf, Calendar, Home, search, the
// photo wall, the Reader and every count simply don't see them. Their photos,
// videos and sounds are still referenced (media.mjs walks state.trash), so
// they are never cleaned up, they go into backups and are renamed on restore.
//
// Putting back never duplicates and never takes a page back from where it is
// now: a page whose id is in the journal again (moved to another book before
// the delete, or brought back with 撤销) is skipped.
import { hasDayPageContent } from "./day.mjs";
import { visiblePages, orderPages, pageKey } from "./pages.mjs";

export const TRASH_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
// What a day's own page is made of (the same fields 清空这一天的页面 clears).
const DAY_PAGE = ["title", "body", "photo", "layers", "media", "fieldValues", "layoutTemplate", "layoutStyle", "layoutVariant", "coverPhotos", "dayCoverHidden", "pageRatio", "template", "font", "textStyle"];
const CLEARED = () => ({ title: "", body: "", photo: "", layers: [], media: [], fieldValues: {} });

export function trashOf(state) {
  return Array.isArray(state?.trash) ? state.trash : [];
}
const clone = (value) => (value == null ? value : structuredClone(value));

// Every copy of every day: [{ role: "entry" | "draft", day }].
function allCopies(state) {
  const out = (state.entries || []).map((day) => ({ role: "entry", day }));
  for (const day of Object.values(state.drafts || {})) if (day) out.push({ role: "draft", day });
  return out;
}
function copiesOf(state, date) {
  return allCopies(state).filter((c) => c.day.date === date);
}
// A page with this id somewhere in the journal (saved or draft).
export function momentInJournal(state, momentId) {
  return allCopies(state).some((c) => (c.day.moments || []).some((m) => m.id === momentId));
}
const dayPageOf = (day) => {
  const page = { entryId: day.id || "" };
  for (const key of DAY_PAGE) if (day[key] !== undefined) page[key] = clone(day[key]);
  return page;
};
const signature = (page) => JSON.stringify([page.title || "", page.body || "", page.photo || "", page.layers || [], page.media || []]);
const removeDay = (state, role, day) => {
  if (role === "entry") state.entries = state.entries.filter((e) => e !== day);
  else for (const [date, d] of Object.entries(state.drafts || {})) if (d === day) delete state.drafts[date];
};

// Takes the pages `match` picks out of the journal (both copies of a day) and
// returns them as records. match({ day, moment }) → true for a page to take;
// moment null = the day's own page (only asked when it has something on it).
// `book`: a day whose own page points at the deleted book but holds nothing
// (all of its pages are in other books) points at the book of its first page.
function takePages(state, match, { book = "" } = {}) {
  const records = new Map();
  const shells = [];
  const record = (date, momentId, role, copy, at) => {
    const key = `${date}|${momentId}`;
    if (!records.has(key)) records.set(key, { date, momentId, at, entry: null, draft: null });
    const rec = records.get(key);
    rec[role] = copy;
    if (role === "entry" || rec.at == null) rec.at = at;
  };
  for (const { role, day } of allCopies(state)) {
    let touched = false;
    if (hasDayPageContent(day) && match({ day, moment: null })) {
      record(day.date, "", role, dayPageOf(day), 0);
      Object.assign(day, CLEARED());
      delete day.coverPhotos;
      delete day.dayCoverHidden;
      touched = true;
    }
    const keep = [];
    (day.moments || []).forEach((moment, at) => {
      if (match({ day, moment })) {
        const copy = clone(moment);
        copy.bookId = moment.bookId || day.bookId;
        record(day.date, moment.id, role, copy, at);
        touched = true;
      } else keep.push(moment);
    });
    if (touched) day.moments = keep;
    if (book && day.bookId === book && !hasDayPageContent(day)) {
      if (keep.length) day.bookId = keep[0].bookId || day.bookId;
      touched = true;
    }
    // A day left with nothing on it goes (kept here, to come back with the pages).
    if (touched && !(day.moments || []).length && !hasDayPageContent(day)) {
      shells.push({ role, day: clone(day) });
      removeDay(state, role, day);
    }
  }
  return { pages: [...records.values()], shells };
}

// ---------- deleting ----------

// The whole book (and every page in it) into the trash. Returns the item.
export function trashBook(state, bookId, { now = new Date().toISOString(), makeId }) {
  const index = (state.books || []).findIndex((b) => b.id === bookId);
  if (index < 0) return null;
  const book = state.books[index];
  const { pages, shells } = takePages(state, ({ day, moment }) => (moment ? (moment.bookId || day.bookId) === bookId : day.bookId === bookId), { book: bookId });
  state.books.splice(index, 1);
  const item = { id: makeId(), kind: "book", deletedAt: now, bookId, book: clone(book), shelfIndex: index, pages, shells };
  (state.trash ||= []).unshift(item);
  return item;
}

// Pages (keys "date|momentId", "date|" = the day's own page) into the trash,
// one item each. Returns the items.
export function trashPages(state, keys, { now = new Date().toISOString(), makeId }) {
  const wanted = new Set(keys);
  const bookOf = new Map();
  for (const { day } of allCopies(state)) {
    if (wanted.has(`${day.date}|`)) bookOf.set(`${day.date}|`, day.bookId);
    for (const m of day.moments || []) if (wanted.has(`${day.date}|${m.id}`)) bookOf.set(`${day.date}|${m.id}`, m.bookId || day.bookId);
  }
  const { pages, shells } = takePages(state, ({ day, moment }) => wanted.has(`${day.date}|${moment ? moment.id : ""}`));
  // QA r4 (X3): where the page stood in its book's custom order (the pages
  // around it), so 恢复 puts it back there even if the order was saved again
  // without it in the meantime.
  for (const rec of pages) {
    const key = `${rec.date}|${rec.momentId}`;
    const order = (state.books || []).find((b) => b.id === bookOf.get(key))?.customOrder;
    const at = Array.isArray(order) ? order.indexOf(key) : -1;
    if (at >= 0) rec.orderAround = { before: order.slice(Math.max(0, at - 3), at), after: order.slice(at + 1, at + 4) };
  }
  const items = pages.map((rec) => ({ id: makeId(), kind: "page", deletedAt: now, bookId: bookOf.get(`${rec.date}|${rec.momentId}`) || "", pages: [rec], shells: shells.filter((s) => s.day.date === rec.date) }));
  (state.trash ||= []).unshift(...items);
  return items;
}

// A page the Studio already took out of the day it is editing (the draft):
// kept here as it was. `entry`: the saved copy, if the day was saved with it.
export function keepPage(state, { date, moment = null, dayPage = null, bookId = "", at = 0, now = new Date().toISOString(), makeId }) {
  if (!moment && !dayPage) return null;
  const copy = moment ? { ...clone(moment), bookId: moment.bookId || bookId } : { ...dayPageOf(dayPage) };
  if (moment && !hasPageContent(copy)) return null;
  const item = { id: makeId(), kind: "page", deletedAt: now, bookId: (moment && (moment.bookId || bookId)) || bookId, pages: [{ date, momentId: moment ? moment.id : "", at, entry: copy, draft: null }], shells: [] };
  (state.trash ||= []).unshift(item);
  return item;
}
const hasPageContent = (m) => Boolean(m.title?.trim() || m.body?.trim() || m.layers?.length || m.media?.length);

// V10.109 · A 写一句 draft into the trash (kept 30 days like a page).
export function trashJot(state, draft, { now = new Date().toISOString(), makeId }) {
  if (!draft || typeof draft !== "object") return null;
  const item = { id: makeId(), kind: "jot", deletedAt: now, bookId: String(draft.book || ""), jot: clone(draft), pages: [], shells: [] };
  (state.trash ||= []).unshift(item);
  return item;
}

// ---------- moving ----------

// Every page of one book into another (nothing is copied; the same pages,
// photos, dates and ids). The pages follow the target book's own order: in a
// book kept in date order they take their dates' places; in a custom order
// they come after the pages already there, in the order they had.
// Returns how many pages moved.
export function moveBookPages(state, fromId, toId) {
  const from = (state.books || []).find((b) => b.id === fromId);
  const to = (state.books || []).find((b) => b.id === toId);
  if (!from || !to || fromId === toId) return 0;
  const before = visiblePages(state, { bookId: fromId, samples: "include" });
  for (const { day } of allCopies(state)) {
    for (const m of day.moments || []) if ((m.bookId || day.bookId) === fromId) m.bookId = toId;
    if (day.bookId === fromId) day.bookId = toId;
  }
  // Behind the Moments stories go with their pages.
  const stories = Array.isArray(from.stories) ? from.stories : [];
  if (stories.length) {
    const have = new Set((to.stories || []).map((s) => s?.id));
    to.stories = [...(to.stories || []), ...stories.filter((s) => s && !have.has(s.id)).map(clone)];
    from.stories = [];
  }
  if (to.pageOrder === "custom" && Array.isArray(to.customOrder)) {
    const have = new Set(to.customOrder);
    to.customOrder = [...to.customOrder, ...before.map(pageKey).filter((k) => !have.has(k))];
  }
  return before.length;
}

// Chosen pages (keys "date|momentId", "date|" = a day's own page) into another book.
export function movePages(state, keys, toId) {
  const to = (state.books || []).find((b) => b.id === toId);
  if (!to) return 0;
  const wanted = new Set(keys);
  let moved = 0;
  const seen = new Set();
  for (const { day } of allCopies(state)) {
    if (wanted.has(`${day.date}|`) && hasDayPageContent(day)) {
      // The day's own page belongs to day.bookId; its pages keep their own book.
      for (const m of day.moments || []) m.bookId ||= day.bookId;
      day.bookId = toId;
      if (!seen.has(`${day.date}|`)) (seen.add(`${day.date}|`), moved++);
    }
    for (const m of day.moments || [])
      if (wanted.has(`${day.date}|${m.id}`)) {
        m.bookId = toId;
        if (!seen.has(m.id)) (seen.add(m.id), moved++);
      }
  }
  // QA r4 (Z4-3): chosen pages moved into a custom order are not put at the
  // very end any more: like a new page, each takes its place among its
  // neighbours in time (pages/orderPages); a page that was in this order
  // before (moved out and back) still has its old place there.
  return moved;
}

// ---------- putting back ----------

function dayFor(state, role, date, bookId, shells, makeId) {
  if (role === "entry") {
    let day = state.entries.find((e) => e.date === date && !e.isDemo) || state.entries.find((e) => e.date === date);
    if (!day) {
      const shell = shells.find((s) => s.role === "entry" && s.day.date === date);
      day = shell ? clone(shell.day) : { id: makeId(), date, title: "", body: "", mood: "", bookId, photo: "", template: "cute", font: "serif", layers: [], media: [], moments: [], fieldValues: {}, isDemo: false, updatedAt: new Date().toISOString() };
      day.moments ||= [];
      state.entries.push(day);
    }
    return day;
  }
  state.drafts ||= {};
  if (!state.drafts[date]) {
    const shell = shells.find((s) => s.role === "draft" && s.day.date === date);
    if (!shell) return null;
    state.drafts[date] = clone(shell.day);
    state.drafts[date].moments ||= [];
  }
  return state.drafts[date];
}
// A day's own page that is already back (the same words and pictures).
function dayPageBack(state, rec) {
  const page = rec.entry || rec.draft;
  return copiesOf(state, rec.date).some(({ day }) => hasDayPageContent(day) && (!page.entryId || day.id === page.entryId) && signature(day) === signature(page));
}
// Is everything in this item back in the journal already? (Then it is not
// shown: e.g. 撤销 after clearing a day, or a Studio delete that was never saved.)
export function itemIsBack(state, item) {
  if (item.kind === "book" && (state.books || []).some((b) => b.id === item.bookId)) return true;
  if (item.kind === "book") return false;
  // A draft that is back is no longer in the trash at all (restoreItem takes it out).
  if (item.kind === "jot") return false;
  return (item.pages || []).every((rec) => (rec.momentId ? momentInJournal(state, rec.momentId) : dayPageBack(state, rec)));
}

// QA r4 (X3): a page back from 最近删除 into a book kept in its own order
// goes back to its old place there (next to the pages that were around it).
function putBackInOrder(state, rec, bookId) {
  const book = (state.books || []).find((b) => b.id === bookId);
  if (!book || book.pageOrder !== "custom" || !Array.isArray(book.customOrder) || !rec.orderAround) return;
  const key = `${rec.date}|${rec.momentId}`;
  if (book.customOrder.includes(key)) return;
  const order = book.customOrder;
  const prev = [...(rec.orderAround.before || [])].reverse().map((k) => order.indexOf(k)).find((i) => i >= 0);
  const next = (rec.orderAround.after || []).map((k) => order.indexOf(k)).find((i) => i >= 0);
  const at = prev != null ? prev + 1 : next != null ? next : -1;
  if (at >= 0) order.splice(at, 0, key);
}

function putPages(state, item, bookId, makeId) {
  let restored = 0,
    skipped = 0;
  const shells = item.shells || [];
  for (const rec of item.pages || []) {
    if (rec.momentId ? momentInJournal(state, rec.momentId) : dayPageBack(state, rec)) {
      skipped++;
      continue;
    }
    let placed = false;
    for (const role of ["entry", "draft"]) {
      const copy = rec[role];
      if (!copy) continue;
      // A page that was only in a draft: into the draft if there is one,
      // else into the saved day (it is not lost either way).
      let day = dayFor(state, role, rec.date, bookId, shells, makeId);
      if (!day && role === "draft") day = rec.entry ? null : dayFor(state, "entry", rec.date, bookId, shells, makeId);
      if (!day) continue;
      if (rec.momentId) {
        if ((day.moments || []).some((m) => m.id === rec.momentId)) continue;
        const page = { ...clone(copy), bookId };
        day.moments ||= [];
        day.moments.splice(Math.min(Number(rec.at) || 0, day.moments.length), 0, page);
      } else if (!hasDayPageContent(day)) {
        // Older days give their pages their own book; the day page now names the restored one.
        for (const m of day.moments || []) m.bookId ||= day.bookId;
        const { entryId, ...fields } = clone(copy);
        Object.assign(day, fields);
        day.bookId = bookId;
      } else {
        // That day has a new cover since: the old one comes back as a page of its own.
        day.moments ||= [];
        day.moments.push({ id: makeId(), title: copy.title || "", time: "", body: copy.body || "", mood: "", tags: [], bookId, template: copy.template || "minimal", font: copy.font || "serif", layers: clone(copy.layers || []), media: clone(copy.media || []), collapsed: false, visibility: "private", ...(copy.layoutTemplate ? { layoutTemplate: copy.layoutTemplate } : {}), ...(copy.pageRatio ? { pageRatio: copy.pageRatio } : {}) });
      }
      day.updatedAt = new Date().toISOString();
      placed = true;
    }
    if (placed) putBackInOrder(state, rec, bookId);
    if (placed) restored++;
    else skipped++;
  }
  return { restored, skipped };
}

// Puts one item back. A page goes back into its own book; when that book is
// gone (or in the trash too), into `bookId` — without one, nothing changes
// and { needsBook: true, bookInTrash } says why.
export function restoreItem(state, itemId, { bookId = "", makeId }) {
  const list = trashOf(state);
  const item = list.find((x) => x.id === itemId);
  if (!item) return { ok: false };
  if (item.kind === "book") {
    if (!(state.books || []).some((b) => b.id === item.bookId)) {
      const at = Math.max(0, Math.min(Number(item.shelfIndex) || 0, state.books.length));
      state.books.splice(at, 0, clone(item.book));
    }
    const result = putPages(state, item, item.bookId, makeId);
    state.trash = list.filter((x) => x !== item);
    return { ok: true, kind: "book", bookId: item.bookId, ...result };
  }
  if (item.kind === "jot") {
    state.trash = list.filter((x) => x !== item);
    return { ok: true, kind: "jot", bookId: "", jot: clone(item.jot), restored: 1, skipped: 0 };
  }
  const target = bookId || item.bookId;
  if (!(state.books || []).some((b) => b.id === target)) return { ok: false, needsBook: true, bookInTrash: list.some((x) => x.kind === "book" && x.bookId === item.bookId) };
  const result = putPages(state, item, target, makeId);
  state.trash = list.filter((x) => x !== item);
  return { ok: true, kind: "page", bookId: target, ...result };
}

// ---------- for good ----------

// Takes items out of the trash for good; returns them (the app then removes
// the files nothing else uses — never a file another page still uses).
export function removeItems(state, ids) {
  const gone = new Set(ids);
  const removed = trashOf(state).filter((x) => gone.has(x.id));
  state.trash = trashOf(state).filter((x) => !gone.has(x.id));
  return removed;
}
export function expiredItems(state, now = Date.now(), days = TRASH_DAYS) {
  return trashOf(state).filter((x) => now - Date.parse(x.deletedAt) >= days * DAY_MS);
}
export function daysLeft(item, now = Date.now(), days = TRASH_DAYS) {
  const passed = Math.floor((now - Date.parse(item.deletedAt)) / DAY_MS);
  return Math.max(0, days - (Number.isFinite(passed) ? passed : 0));
}

// ---------- what is in it ----------

// The pages a book holds (as the shelf counts them), its days, photos,
// videos and sounds, and pages that are only in a draft.
export function bookContent(state, bookId) {
  const pages = visiblePages(state, { bookId });
  const out = { pages: pages.length, days: new Set(pages.map((p) => p.date)).size, photos: 0, videos: 0, audio: 0, drafts: 0 };
  for (const { entry, moment } of pages) countMedia(moment || entry, out);
  // Pages written but not saved yet (a draft for a day that is saved).
  const saved = new Set((state.entries || []).flatMap((e) => (e.moments || []).map((m) => m.id)));
  for (const draft of Object.values(state.drafts || {})) if (draft && (state.entries || []).some((e) => e.date === draft.date)) for (const m of draft.moments || []) if ((m.bookId || draft.bookId) === bookId && !saved.has(m.id) && hasPageContent(m)) out.drafts++;
  return out;
}
function countMedia(page, out) {
  for (const l of page?.layers || []) if (l.kind === "photo" && !l.gen && !l.drawing) out.photos++;
  for (const c of page?.media || []) {
    if (c.kind === "video") out.videos++;
    else if (c.kind === "audio") out.audio++;
  }
}
// One line about an item, for the list: { title, pages, photos, videos, audio, thumb }.
export function itemSummary(item) {
  const out = { title: item.kind === "book" ? item.book?.title || "" : "", pages: 0, photos: 0, videos: 0, audio: 0, thumb: "" };
  if (item.kind === "jot") {
    const j = item.jot || {};
    out.title = String(j.text || "").trim().split(/\n/)[0].trim().slice(0, 60);
    out.photos = (j.photos || []).length;
    out.audio = j.voice ? 1 : 0;
    out.thumb = (j.photos || []).find((p) => typeof p?.reference === "string")?.reference || "";
    return out;
  }
  for (const rec of item.pages || []) {
    const page = rec.entry || rec.draft;
    if (!page) continue;
    out.pages++;
    countMedia(page, out);
    if (!out.title && page.title?.trim()) out.title = page.title.trim();
    if (!out.thumb) out.thumb = (page.layers || []).find((l) => l.kind === "photo" && l.mediaRef && !l.gen)?.mediaRef || page.photo || "";
  }
  if (item.kind === "book") out.thumb = item.book?.coverImage || out.thumb;
  return out;
}
// The book's pages in its own order (for a move's summary).
export function bookPageKeys(state, bookId) {
  const book = (state.books || []).find((b) => b.id === bookId);
  return orderPages(visiblePages(state, { bookId }), book).map(pageKey);
}
