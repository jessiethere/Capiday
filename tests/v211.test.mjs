// V10.105 · 最近删除 / Recently Deleted, deleting and moving whole books —
// the pure parts (Public/js/trash.mjs, media.mjs), synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../Public/js/trash.mjs";
import { visiblePages, bookCounts } from "../Public/js/pages.mjs";
import { mediaReferences } from "../Public/js/media.mjs";

let n = 0;
const makeId = () => `id-${++n}`;
const photo = (ref) => ({ id: makeId(), kind: "photo", mediaRef: `media:${ref}`, x: 50, y: 50, w: 40, h: 30 });
const page = (bookId, ref, extra = {}) => ({ id: makeId(), title: "", time: "", body: "", bookId, layers: ref ? [photo(ref)] : [], media: [], ...extra });
const day = (date, bookId, moments = [], extra = {}) => ({ id: makeId(), date, title: "", body: "", photo: "", bookId, layers: [], media: [], fieldValues: {}, moments, isDemo: false, ...extra });
const book = (id, extra = {}) => ({ id, title: id, category: "Daily Life", fields: [], ...extra });
const base = () => ({ schemaVersion: 1, books: [book("a"), book("b"), book("look")], entries: [], drafts: {}, habits: [], checks: [] });
const ids = (s) => s.entries.flatMap((e) => e.moments.map((m) => m.id)).sort();
const UUID = (k) => `0000000${k}-0000-4000-8000-000000000000`;

test("P0: the shelf's 0 pages and the delete rule agree — a day that only names the book is not a page", () => {
  const s = base();
  // 看看: a day whose own (empty) page still names the book, its only page moved to book a.
  s.entries.push(day("2026-11-20", "look", [page("a", UUID(1))]));
  assert.deepEqual(bookCounts(s, "look"), { days: 0, pages: 0 });
  assert.equal(T.bookContent(s, "look").pages, 0);
  const item = T.trashBook(s, "look", { makeId });
  assert.equal(item.pages.length, 0, "nothing of the person's is in that book");
  assert.ok(!s.books.some((b) => b.id === "look"));
  // The day and its page stay where they are; the day no longer names the deleted book.
  assert.equal(s.entries.length, 1);
  assert.equal(s.entries[0].bookId, "a");
  assert.equal(visiblePages(s, { bookId: "a" }).length, 1);
});

test("a book with pages goes to the trash whole: hidden everywhere, media still referenced, restored exactly", () => {
  const s = base();
  s.books[0].pageOrder = "custom";
  const p1 = page("a", UUID(1)),
    p2 = page("a", UUID(2)),
    other = page("b", UUID(3));
  s.entries.push(day("2026-11-01", "a", [p1, other], { title: "cover words", layers: [photo(UUID(4))] }));
  s.entries.push(day("2026-11-02", "a", [p2]));
  s.drafts["2026-11-02"] = structuredClone(s.entries[1]);
  s.books[0].customOrder = ["2026-11-02|" + p2.id, "2026-11-01|" + p1.id, "2026-11-01|"];
  const before = structuredClone(s);
  const item = T.trashBook(s, "a", { makeId, now: "2026-12-01T00:00:00.000Z" });
  assert.equal(item.shelfIndex, 0);
  assert.equal(visiblePages(s, { bookId: "a" }).length, 0);
  assert.equal(visiblePages(s).length, 1, "only book b's page is left in the Calendar");
  assert.deepEqual(visiblePages(s).map((x) => x.moment?.id), [other.id]);
  assert.ok(!s.drafts["2026-11-02"], "the draft of a day that held only this book's page goes with it");
  // Media of the trashed book are still in use (never cleaned up, backed up).
  const refs = mediaReferences(s);
  for (const k of [1, 2, 3, 4]) assert.ok(refs.has(UUID(k)), `media ${k} referenced`);
  // Restore: the same book, place, order, pages and cover.
  const r = T.restoreItem(s, item.id, { makeId });
  assert.equal(r.ok, true);
  assert.equal(r.skipped, 0);
  assert.equal(s.books[0].id, "a");
  assert.deepEqual(s.books[0].customOrder, before.books[0].customOrder);
  assert.deepEqual(visiblePages(s, { bookId: "a" }).map((x) => `${x.date}|${x.moment?.id || ""}`), visiblePages(before, { bookId: "a" }).map((x) => `${x.date}|${x.moment?.id || ""}`));
  assert.equal(s.entries.find((e) => e.date === "2026-11-01").title, "cover words");
  assert.ok(s.drafts["2026-11-02"]?.moments.some((m) => m.id === p2.id), "the draft copy is back too");
  assert.equal(T.trashOf(s).length, 0);
});

test("moving every page to another book, then deleting: the restored book does not take the pages back", () => {
  const s = base();
  s.books[1].pageOrder = "custom";
  const bp = page("b", UUID(5));
  s.books[1].customOrder = [`2026-10-01|${bp.id}`];
  const p1 = page("a", UUID(1)),
    p2 = page("a", UUID(2));
  s.entries.push(day("2026-10-01", "b", [bp]));
  s.entries.push(day("2026-11-01", "a", [p1, p2], { layers: [photo(UUID(6))] }));
  s.books[0].stories = [{ id: "st1", scope: "book", text: "a story" }];
  const moved = T.moveBookPages(s, "a", "b");
  assert.equal(moved, 3);
  assert.deepEqual(bookCounts(s, "a"), { days: 0, pages: 0 });
  // Appended after book b's own pages, in book a's order (custom order).
  assert.deepEqual(s.books[1].customOrder, [`2026-10-01|${bp.id}`, "2026-11-01|", `2026-11-01|${p1.id}`, `2026-11-01|${p2.id}`]);
  assert.deepEqual(visiblePages(s, { bookId: "b" }).map((x) => x.moment?.id || "cover"), [bp.id, "cover", p1.id, p2.id]);
  assert.equal(s.books[1].stories[0].id, "st1", "stories go with their pages");
  const item = T.trashBook(s, "a", { makeId });
  assert.equal(item.pages.length, 0);
  T.restoreItem(s, item.id, { makeId });
  assert.deepEqual(bookCounts(s, "a"), { days: 0, pages: 0 }, "restoring the old book takes nothing back");
  assert.equal(bookCounts(s, "b").pages, 4);
});

test("pages one by one: kept per page, restored into their book, never duplicated", () => {
  const s = base();
  const p1 = page("a", UUID(1)),
    p2 = page("a", UUID(2));
  s.entries.push(day("2026-11-03", "a", [p1, p2]));
  const items = T.trashPages(s, [`2026-11-03|${p1.id}`], { makeId });
  assert.equal(items.length, 1);
  assert.deepEqual(ids(s), [p2.id]);
  assert.equal(items[0].bookId, "a");
  // Restoring puts it back where it was (first on the day).
  T.restoreItem(s, items[0].id, { makeId });
  assert.deepEqual(s.entries[0].moments.map((m) => m.id), [p1.id, p2.id]);
  // The same page is back already (e.g. 撤销): restoring again changes nothing.
  const again = T.keepPage(s, { date: "2026-11-03", moment: p1, makeId });
  assert.equal(T.itemIsBack(s, again), true);
  const r = T.restoreItem(s, again.id, { makeId });
  assert.equal(r.skipped, 1);
  assert.equal(s.entries[0].moments.length, 2);
});

test("the last page of a day: the day goes, and comes back with it", () => {
  const s = base();
  const p1 = page("a", UUID(1));
  s.entries.push(day("2026-11-04", "a", [p1], { mood: "calm" }));
  const [item] = T.trashPages(s, [`2026-11-04|${p1.id}`], { makeId });
  assert.equal(s.entries.length, 0);
  T.restoreItem(s, item.id, { makeId });
  assert.equal(s.entries.length, 1);
  assert.equal(s.entries[0].mood, "calm", "the day comes back as it was");
});

test("a page whose book is gone: asks for a book; whose book is in the trash: says so", () => {
  const s = base();
  const p1 = page("a", UUID(1)),
    p2 = page("a", UUID(2));
  s.entries.push(day("2026-11-05", "a", [p1, p2]));
  const [pageItem] = T.trashPages(s, [`2026-11-05|${p1.id}`], { makeId });
  const bookItem = T.trashBook(s, "a", { makeId });
  let r = T.restoreItem(s, pageItem.id, { makeId });
  assert.equal(r.needsBook, true);
  assert.equal(r.bookInTrash, true);
  assert.equal(T.trashOf(s).length, 2, "nothing changed");
  r = T.restoreItem(s, pageItem.id, { bookId: "b", makeId });
  assert.equal(r.ok, true);
  assert.equal(visiblePages(s, { bookId: "b" })[0].moment.id, p1.id);
  // For good: the book's files are no longer referenced, book b's are.
  const gone = T.removeItems(s, [bookItem.id]);
  assert.equal(gone.length, 1);
  const refs = mediaReferences(s);
  assert.ok(refs.has(UUID(1)));
  assert.ok(!refs.has(UUID(2)));
});

test("a photo used by two books is still referenced after one of them is deleted for good", () => {
  const s = base();
  s.entries.push(day("2026-11-06", "a", [page("a", UUID(7)), page("b", UUID(7))]));
  const item = T.trashBook(s, "a", { makeId });
  T.removeItems(s, [item.id]);
  assert.ok(mediaReferences(s).has(UUID(7)));
});

test("30 days: expired items and days left", () => {
  const s = base();
  s.entries.push(day("2026-11-07", "a", [page("a", UUID(1))]));
  const item = T.trashBook(s, "a", { makeId, now: "2026-11-01T10:00:00.000Z" });
  assert.equal(T.daysLeft(item, Date.parse("2026-11-01T12:00:00.000Z")), 30);
  assert.equal(T.daysLeft(item, Date.parse("2026-11-30T12:00:00.000Z")), 1);
  assert.equal(T.expiredItems(s, Date.parse("2026-11-30T12:00:00.000Z")).length, 0);
  assert.equal(T.expiredItems(s, Date.parse("2026-12-01T10:00:00.000Z")).length, 1);
});

test("moving chosen pages (and a day's own page) to another book", () => {
  const s = base();
  const p1 = page(undefined, UUID(1)),
    p2 = page("a", UUID(2));
  delete p1.bookId; // an older page: its book is the day's
  s.entries.push(day("2026-11-08", "a", [p1, p2], { layers: [photo(UUID(3))] }));
  const moved = T.movePages(s, ["2026-11-08|"], "b");
  assert.equal(moved, 1);
  assert.equal(s.entries[0].bookId, "b");
  assert.deepEqual(visiblePages(s, { bookId: "a" }).map((x) => x.moment.id), [p1.id, p2.id], "the day's pages keep their own book");
  T.movePages(s, [`2026-11-08|${p2.id}`], "b");
  assert.equal(bookCounts(s, "b").pages, 2);
});

test("older journals (no trash) read as before", () => {
  const s = base();
  assert.deepEqual(T.trashOf(s), []);
  assert.deepEqual(T.trashOf({}), []);
  assert.equal(T.expiredItems(s).length, 0);
});
