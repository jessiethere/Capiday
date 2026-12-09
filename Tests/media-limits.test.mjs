// CAP-302 · Round 11 (2026-12-08): one shared definition of the media limits,
// and the rule "whatever the app accepts can be backed up and restored".
// docs/MEDIA_LIMITS.md. Synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as Limits from "../Public/js/media-limits.mjs";
import * as RS from "../Public/js/restore-safety.mjs";
import * as Capiday from "../Public/js/capiday-format.mjs";
import { Sha256 } from "../Public/js/sha256-stream.mjs";

const MiB = 1024 * 1024;
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const state = () => ({
  schemaVersion: 1,
  books: [{ id: "daily", title: "合成本", category: "daily" }],
  entries: [{ id: "e1", date: "2026-11-02", bookId: "daily", title: "合成", body: "", moments: [], layers: [], media: [{ id: "c1", kind: "video", name: "合成视频", mime: "video/mp4", source: `media:${uuid(2)}` }] }],
  drafts: {},
  habits: [],
  checks: [],
});
// A Blob-like file of `size` bytes that never allocates them (for size rules).
const fakeBlob = (size) => ({ size, arrayBuffer: async () => new ArrayBuffer(0) });
const withVideo = (size, mime = "video/mp4") => ({ format: "little-days-backup", version: 1, createdAt: "2026-12-08T08:00:00.000Z", state: state(), media: [{ id: uuid(2), kind: "video", mime, blob: fakeBlob(size) }] });

test("units: every MB in Capiday is a MiB; the limits are the numbers the app has always accepted", () => {
  assert.equal(Limits.MiB, 1048576);
  assert.deepEqual({ ...Limits.IMPORT_MIB }, { photoSource: 20, studioVideo: 50, studioAudio: 20, recording: 20, storyRecording: 60, memoryVideo: 200, liveMotion: 200 });
  assert.equal(Limits.MAX_ACCEPTED_MEDIA_BYTES, 209715200);
  assert.equal(Limits.importBytes("memoryVideo"), 200 * MiB);
});

test("rule: no way in accepts a file the restore would refuse (and the restore never goes below Build 17 – 19)", () => {
  for (const [way, mib] of Object.entries(Limits.IMPORT_MIB)) assert.ok(mib * MiB <= Limits.MAX_RESTORE_MEDIA_BYTES, `${way}: ${mib} MiB accepted but not restorable`);
  assert.ok(Limits.MAX_RESTORE_MEDIA_BYTES >= Limits.HISTORIC_ACCEPTED_MEDIA_BYTES);
  assert.equal(RS.MAX_RESTORE_MEDIA_BYTES, Limits.MAX_RESTORE_MEDIA_BYTES, "restore-safety reads the shared value");
  assert.equal(RS.MAX_RESTORE_FILES, Limits.MAX_MEDIA_FILES);
});

test("one place: restore, backup and import code read js/media-limits.mjs, no separate numbers", () => {
  const rs = src("../Public/js/restore-safety.mjs");
  const media = src("../Public/js/media.mjs");
  const app = src("../Public/app.js");
  const rec = src("../Public/js/story-recorder.mjs");
  assert.match(rs, /from "\.\/media-limits\.mjs"/);
  assert.doesNotMatch(rs, /MAX_RESTORE_MEDIA_BYTES = \d/);
  assert.doesNotMatch(media, /blob\.size > \d+ \* 1024 \* 1024/, "media.restore has no number of its own");
  assert.match(media, /MAX_BACKUP_MEDIA_BYTES = Limits\./);
  assert.match(rec, /importBytes\("storyRecording"\)/);
  assert.match(app, /const IMPORT_LIMIT = \{ video: Limits\.IMPORT_MIB\.studioVideo, audio: Limits\.IMPORT_MIB\.studioAudio \}/);
  assert.match(app, /const MEMORY_VIDEO_MB = Limits\.IMPORT_MIB\.memoryVideo/);
  assert.match(app, /importBytes\("liveMotion"\)/, "a Live Photo's motion has a limit");
  assert.doesNotMatch(app, /(kept\.blob|pending\.blob|file)\.size > 20 \* 1024 \* 1024/, "recordings and photos use the shared limits");
});

test("restore boundaries: 49, 50, 51, 80, 199 MiB and exactly 200 MiB restore; 200 MiB + 1 byte is refused", () => {
  for (const mib of [49, 50, 51, 80, 199, 200]) assert.equal(RS.analyzeBackup(withVideo(mib * MiB)).ok, true, `${mib} MiB`);
  assert.equal(RS.analyzeBackup(withVideo(200 * MiB + 1)).error, "media-too-large");
  // Build 19's rule refused anything over 50 MiB (CAP-302): 51 MiB is now fine.
  assert.equal(RS.analyzeBackup(withVideo(51 * MiB)).ok, true);
});

const manifest = (over = {}) => ({
  state: { size: 10, sha256: "a".repeat(64) },
  media: [{ id: uuid(2), kind: "video", mime: "video/mp4", size: 200 * MiB, sha256: "b".repeat(64) }],
  complete: true,
  missing: [],
  ...over,
});
test("a backup counts only if it would restore: manifestProblem applies the restore rules", () => {
  assert.equal(RS.manifestProblem(manifest()), "");
  assert.equal(RS.manifestProblem(manifest({ media: [{ ...manifest().media[0], size: 200 * MiB + 1 }] })), "media-too-large");
  assert.equal(RS.manifestProblem(manifest({ media: [{ ...manifest().media[0], mime: "application/zip" }] })), "bad-media");
  assert.equal(RS.manifestProblem(manifest({ media: Array.from({ length: 2001 }, (_, i) => ({ ...manifest().media[0], id: uuid(i) })) })), "too-many");
  assert.equal(RS.manifestProblem(manifest({ media: [{ ...manifest().media[0], sha256: "" }] })), "damaged");
  assert.equal(RS.manifestProblem({}), "damaged");
});

test("SHA-256 fed in pieces equals WebCrypto (every padding boundary)", async () => {
  for (const n of [0, 1, 55, 56, 63, 64, 65, 119, 120, 128, 4097, 1 << 20]) {
    const bytes = new Uint8Array(n).map((_, i) => (i * 131 + 7) & 0xff);
    const s = new Sha256();
    for (let at = 0; at < n; at += 1000) s.update(bytes.subarray(at, Math.min(n, at + 1000)));
    assert.equal(s.hex(), await Capiday.sha256Hex(bytes), `length ${n}`);
  }
});

test("checksumsOf reads in pieces and gives the same CRC-32 and SHA-256 as the whole file", async () => {
  const bytes = new Uint8Array(3 * MiB + 17).map((_, i) => (i * 7) & 0xff);
  const sum = await Capiday.checksumsOf(new Blob([bytes]), 1 * MiB);
  assert.equal(sum.size, bytes.length);
  assert.equal(sum.crc, Capiday.crc32(bytes));
  assert.equal(sum.sha256, await Capiday.sha256Hex(bytes));
});

const reader = (files) => async (id) => (files[id] ? { bytes: files[id], mime: "video/mp4", kind: "video", name: "合成视频" } : null);
test(".capiday: a video larger than 50 MiB backs up, reads back (pieces checked) and passes the restore check", async () => {
  const big = new Uint8Array(51 * MiB).map((_, i) => i & 0xff);
  const made = await Capiday.buildCapiday(state(), reader({ [uuid(2)]: big }), { check: RS.manifestProblem });
  const back = await Capiday.readCapiday(made.blob);
  const a = RS.analyzeBackup(back);
  assert.equal(a.ok, true, a.error);
  assert.equal(a.media[0].size, big.length);
  assert.equal(a.media[0].record.sha256, made.manifest.media[0].sha256, "the manifest's hash travels with the file to the restore");
});

test(".capiday: a backup the restore would refuse is never finished (not-restorable)", async () => {
  const made = Capiday.buildCapiday(state(), reader({ [uuid(2)]: new Uint8Array(1024) }), { check: () => "media-too-large" });
  await assert.rejects(made, (e) => e.code === "not-restorable" && e.detail === "media-too-large");
});

test(".capiday: one changed byte in a large video is caught by the piece-by-piece check", async () => {
  const big = new Uint8Array(9 * MiB).map((_, i) => i & 0xff);
  const made = await Capiday.buildCapiday(state(), reader({ [uuid(2)]: big }));
  const bytes = new Uint8Array(await made.blob.arrayBuffer());
  const at = made.blob.size - 1024 * 1024; // inside the video, past the first 8 MiB piece
  bytes[at] ^= 0xff;
  await assert.rejects(Capiday.readCapiday(new Blob([bytes])), (e) => e.code === "checksum");
});
