// V10.109 · 写一句 drafts: several drafts on this device, the old single
// draft carried over (copied in first, the old key let go only after the
// list holds it), a deleted draft kept in 最近删除 with its files, and put
// back as the same draft. Synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import * as D from "../Public/js/jot-drafts.mjs";
import * as Trash from "../Public/js/trash.mjs";
import { mediaReferences, visitMediaReferences } from "../Public/js/media.mjs";

const VOICE = "00000000-0000-4000-8000-0000000000a1";
const PHOTO = "media:00000000-0000-4000-8000-0000000000b2";
const LIVE = "media:00000000-0000-4000-8000-0000000000c3";
let n = 0;
const makeId = () => `id-${++n}`;
const today = "2026-12-04";
function memory(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}
const legacy = { from: "prompt", date: "2026-12-01", prompt: { id: "q7", text: "今天最想记住什么？" }, text: "旧草稿：路过面包店", voice: { mediaId: VOICE, name: "声音", mime: "audio/mp4", size: 1200, duration: 3 }, photos: [{ reference: PHOTO, name: "a.jpg", live: { video: LIVE } }], book: "daily", at: "2026-12-01T08:00:00.000Z" };

test("the V10.108 single draft is carried over, word for word, and its key goes only after", () => {
  const storage = memory({ [D.LEGACY_KEY]: JSON.stringify(legacy) });
  const list = D.readDrafts(storage, { makeId, today });
  assert.equal(list.length, 1);
  const [d] = list;
  assert.equal(d.text, legacy.text);
  assert.deepEqual(d.prompt, legacy.prompt);
  assert.deepEqual(d.voice, legacy.voice);
  assert.equal(d.photos[0].reference, PHOTO);
  assert.equal(d.photos[0].live.video, LIVE);
  assert.equal(d.date, "2026-12-01");
  assert.equal(d.at, legacy.at, "last edit kept");
  assert.equal(storage.getItem(D.LEGACY_KEY), null, "old key let go");
  assert.equal(JSON.parse(storage.getItem(D.DRAFTS_KEY))[0].text, legacy.text);
  // Reading again finds the same one draft (no duplicate).
  assert.equal(D.readDrafts(storage, { makeId, today }).length, 1);
});

test("the old key stays when the list cannot be written (nothing is lost)", () => {
  const storage = memory({ [D.LEGACY_KEY]: JSON.stringify(legacy) });
  storage.setItem = () => {
    throw new Error("quota");
  };
  const list = D.readDrafts(storage, { makeId, today });
  assert.equal(list.length, 1, "still shown");
  assert.ok(storage.getItem(D.LEGACY_KEY), "old draft still there");
});

test("several drafts: newest edit first; a new record never merges into one of the same day", () => {
  let list = [];
  list = D.upsertDraft(list, { id: "a", date: today, text: "第一份", photos: [], voice: null, prompt: null, book: "" }, "2026-12-04T08:00:00.000Z");
  list = D.upsertDraft(list, { id: "b", date: today, text: "第二份（同一天）", photos: [], voice: null, prompt: { id: "q1", text: "问题" }, book: "" }, "2026-12-04T09:00:00.000Z");
  assert.deepEqual(list.map((d) => d.id), ["b", "a"]);
  assert.equal(list.find((d) => d.id === "a").text, "第一份", "untouched");
  assert.equal(list.find((d) => d.id === "a").prompt, null, "no question added to it");
  // Saving it again unchanged does not move its "last edited".
  list = D.upsertDraft(list, { ...list.find((d) => d.id === "a") }, "2026-12-04T10:00:00.000Z");
  assert.equal(list.find((d) => d.id === "a").at, "2026-12-04T08:00:00.000Z");
  list = D.upsertDraft(list, { ...list.find((d) => d.id === "a"), text: "第一份（改）" }, "2026-12-04T10:00:00.000Z");
  assert.deepEqual(list.map((d) => d.id), ["a", "b"]);
  list = D.removeDraft(list, "a");
  assert.deepEqual(list.map((d) => d.id), ["b"]);
  const storage = memory();
  D.writeDrafts(storage, [...list, { id: "empty", text: "  ", photos: [], voice: null }]);
  assert.equal(JSON.parse(storage.getItem(D.DRAFTS_KEY)).length, 1, "an empty draft is not kept");
  D.writeDrafts(storage, []);
  assert.equal(storage.getItem(D.DRAFTS_KEY), null);
});

test("summary and the files drafts name", () => {
  const d = D.normalizeDraft(legacy, { makeId, today });
  assert.deepEqual(D.draftSummary(d), { line: "旧草稿：路过面包店", photos: 1, voice: true, prompt: "今天最想记住什么？" });
  assert.deepEqual([...D.draftMediaIds([d])].sort(), [VOICE, PHOTO.slice(6), LIVE.slice(6)].sort());
  assert.equal(D.draftSummary({ text: "x".repeat(80) }).line.length, 60);
});

test("a deleted draft waits in 最近删除 with its files, and comes back as the same draft", () => {
  const state = { entries: [], books: [{ id: "daily", title: "日常" }], drafts: {}, checks: [] };
  const d = D.normalizeDraft({ ...legacy, id: "draft-1" }, { makeId, today });
  const item = Trash.trashJot(state, d, { makeId, now: "2026-12-04T10:00:00.000Z" });
  assert.equal(item.kind, "jot");
  assert.equal(Trash.itemIsBack(state, item), false, "shown in the list");
  assert.equal(state.entries.length, 0, "nothing in the journal");
  const used = mediaReferences(state);
  for (const id of [VOICE, PHOTO.slice(6), LIVE.slice(6)]) assert.ok(used.has(id), `file ${id} kept while in the trash`);
  const sum = Trash.itemSummary(item);
  assert.equal(sum.title, "旧草稿：路过面包店");
  assert.equal(sum.photos, 1);
  assert.equal(sum.audio, 1);
  // A backup restore renames files: the draft's voice id follows.
  const copy = structuredClone(state);
  visitMediaReferences(copy, (ref) => ref.replace("0000000000a1", "0000000000f9"));
  assert.equal(copy.trash[0].jot.voice.mediaId, "00000000-0000-4000-8000-0000000000f9");
  const r = Trash.restoreItem(state, item.id, { makeId });
  assert.equal(r.ok, true);
  assert.equal(r.kind, "jot");
  assert.equal(r.jot.id, "draft-1");
  assert.equal(r.jot.text, legacy.text);
  assert.equal(Trash.trashOf(state).length, 0);
  assert.equal(state.entries.length, 0, "putting it back adds no page");
});

test("expired drafts leave the trash like pages", () => {
  const state = { entries: [], books: [], drafts: {}, checks: [] };
  Trash.trashJot(state, { id: "old", text: "很久以前", photos: [], voice: null }, { makeId, now: "2026-10-01T00:00:00.000Z" });
  assert.equal(Trash.expiredItems(state, Date.parse("2026-12-04T00:00:00.000Z")).length, 1);
});
