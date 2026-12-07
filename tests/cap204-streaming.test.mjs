// CAP-204 (round 7, 2026-12-07) · the isolated streaming-backup prototype
// (prototypes/cap204-streaming-backup, not used by the app) must write the
// very same `.capiday` 1.0 bytes as the app's buildCapiday, so any backup it
// makes restores with today's reader and old backups stay readable.
import test from "node:test";
import assert from "node:assert/strict";
import * as Capiday from "../Public/js/capiday-format.mjs";
import { writeCapidayStreaming } from "../prototypes/cap204-streaming-backup/streaming-capiday.mjs";

const state = () => ({
  schemaVersion: 1,
  books: [{ id: "b", title: "Synthetic", category: "journal" }],
  entries: [{ id: "e", date: "2026-12-07", title: "t", body: "", moments: [0, 1, 2].map((i) => ({ id: `m${i}`, media: [{ id: `c${i}`, kind: "video", source: `media:synthetic-${i}-cap204`, name: "s", mime: "video/mp4" }] })) }],
  habits: [],
  checks: [],
  drafts: {},
});
const bytesOf = (i, n) => Uint8Array.from({ length: n }, (_, k) => (k * 31 + i * 7) & 255);
const media = { "synthetic-0-cap204": bytesOf(0, 5000), "synthetic-1-cap204": bytesOf(1, 70000), "synthetic-2-cap204": bytesOf(2, 1) };
const read = async (id) => (media[id] ? { id, bytes: media[id].slice().buffer, mime: "video/mp4", kind: "video", name: "s" } : null);
const fixed = { now: new Date("2026-12-07T08:00:00Z"), version: "t" };
async function both() {
  const realId = crypto.randomUUID;
  crypto.randomUUID = () => "00000000-0000-4000-8000-000000000204";
  try {
    const a = await Capiday.buildCapiday(state(), read, fixed);
    const parts = [];
    const b = await writeCapidayStreaming(state(), read, { write: async (c) => void parts.push(c.slice()) }, fixed);
    return { a: new Uint8Array(await a.blob.arrayBuffer()), b: new Uint8Array(await new Blob(parts).arrayBuffer()), size: b.size };
  } finally {
    crypto.randomUUID = realId;
  }
}
test("CAP-204 prototype · same bytes as buildCapiday, and today's reader accepts it", async () => {
  const { a, b, size } = await both();
  assert.equal(b.length, size);
  assert.deepEqual(b, a);
  const back = await Capiday.readCapiday(new Blob([b]));
  assert.equal(back.media.length, 3);
  for (const m of back.media) assert.deepEqual(new Uint8Array(await m.blob.arrayBuffer()), media[m.id]);
});
test("CAP-204 prototype · a write that fails (disk full) or is cancelled throws and says which", async () => {
  let n = 0;
  const failing = { write: async () => { if (++n > 4) throw Object.assign(new Error("full"), { name: "QuotaExceededError" }); } };
  await assert.rejects(writeCapidayStreaming(state(), read, failing, fixed), /full/);
  const ac = new AbortController();
  ac.abort();
  await assert.rejects(writeCapidayStreaming(state(), read, { write: async () => {} }, { ...fixed, signal: ac.signal }), (e) => e.code === "cancelled");
});
test("CAP-204 prototype · a file cut short anywhere is refused by the reader (no half file passes)", async () => {
  const { b } = await both();
  for (const cut of [b.length - 1, b.length - 22, Math.floor(b.length / 2), 200]) await assert.rejects(Capiday.readCapiday(new Blob([b.subarray(0, cut)])));
});
