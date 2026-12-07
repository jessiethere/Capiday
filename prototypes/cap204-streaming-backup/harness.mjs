// CAP-204 harness (round 7). Runs on its own origin (http://localhost:8090),
// so its IndexedDB / OPFS are not the app's. Every byte is synthetic.
// URL: harness.html?step=<seed|current|stream|restore|abort|full|clean>&mb=<n>&run=<label>
// Each step posts {run, step, ok, ms, …} to /log, plus phase marks so the
// host can match its RSS samples (WebContent + Networking) to the phase.
import { MediaStore } from "../../Public/js/media.mjs";
import * as Capiday from "../../Public/js/capiday-format.mjs";
import { streamBackupToDisk, clearBackupLeftovers } from "./streaming-capiday.mjs";

const q = new URLSearchParams(location.search);
const step = q.get("step") || "";
const mb = Number(q.get("mb") || 100);
const run = q.get("run") || `${step}-${mb}`;
const FILE_MB = Number(q.get("file") || 25); // one synthetic "video" per 25 MB
const out = document.getElementById("out");
const say = (s) => (out.textContent += s + "\n");
async function log(rec) {
  const body = JSON.stringify({ t: Date.now(), run, step, mb, ua: navigator.userAgent.slice(0, 120), ...rec });
  say(body);
  try {
    await fetch("/log", { method: "POST", body, headers: { "content-type": "application/json" } });
  } catch {}
}
const mark = (phase) => log({ mark: phase });
const ids = (n) => Array.from({ length: n }, (_, i) => `synthetic-${String(i).padStart(4, "0")}-cap204`);
const count = () => Math.max(1, Math.round(mb / FILE_MB));
function stateFor(list) {
  return {
    schemaVersion: 1,
    books: [{ id: "book-syn", title: "Synthetic (CAP-204)", category: "journal" }],
    entries: [{ id: "entry-syn", bookId: "book-syn", date: "2026-12-07", title: "synthetic", body: "", moments: list.map((id, i) => ({ id: `m${i}`, media: [{ id: `c${i}`, kind: "video", source: `media:${id}`, name: `synthetic ${i}`, mime: "video/mp4" }] })) }],
    habits: [],
    checks: [],
    drafts: {},
  };
}
function fill(bytes, seed) {
  const w = new Uint32Array(bytes.buffer, bytes.byteOffset, bytes.length >>> 2);
  let x = (seed * 2654435761) >>> 0 || 1;
  for (let i = 0; i < w.length; i++) {
    x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    w[i] = x;
  }
}
const store = new MediaStore();

async function seed() {
  const list = ids(count());
  await store.open();
  let made = 0;
  for (let i = 0; i < list.length; i++) {
    const have = await store.get(list[i]).catch(() => null);
    if (have?.bytes?.byteLength === FILE_MB << 20) continue;
    const bytes = new Uint8Array(FILE_MB << 20);
    fill(bytes, i + 1);
    await store.put(new Blob([bytes], { type: "video/mp4" }), { kind: "video", name: `synthetic ${i}` }, null, list[i]);
    made++;
  }
  const est = await navigator.storage?.estimate?.();
  await log({ ok: true, files: list.length, made, usage: est?.usage, quota: est?.quota });
}

// The app's own path today (app.js runBackup, > 100 MB): buildCapiday in
// memory, readCapiday on the Blob, then a blob URL for the download.
async function current() {
  const list = ids(count());
  const t0 = performance.now();
  await mark("current-build");
  let made;
  try {
    made = await Capiday.buildCapiday(stateFor(list), (id) => store.readable(id), { version: "proto", platform: "web" });
  } catch (error) {
    return log({ ok: false, phase: "build", err: String(error?.code || error?.name || error), msg: String(error?.message || "").slice(0, 120), ms: Math.round(performance.now() - t0) });
  }
  const t1 = performance.now();
  await mark("current-verify");
  try {
    await Capiday.readCapiday(made.blob);
  } catch (error) {
    return log({ ok: false, phase: "verify", err: String(error?.code || error?.name || error), ms: Math.round(performance.now() - t0) });
  }
  const t2 = performance.now();
  const url = URL.createObjectURL(made.blob); // what the download link holds
  await log({ ok: true, size: made.blob.size, media: made.manifest.media.length, complete: made.manifest.complete, buildMs: Math.round(t1 - t0), verifyMs: Math.round(t2 - t1), ms: Math.round(t2 - t0) });
  URL.revokeObjectURL(url);
}

// The prototype: written to disk one file at a time, verified from disk.
async function stream({ abortAfter = 0, failAfterBytes = 0 } = {}) {
  const list = ids(count());
  const ac = new AbortController();
  const name = `proto-${run}.capiday`;
  const t0 = performance.now();
  await mark("stream-write");
  let made;
  try {
    made = await streamBackupToDisk(stateFor(list), (id) => store.readable(id), name, {
      version: "proto",
      failAfterBytes,
      signal: ac.signal,
      onProgress: (i) => {
        if (abortAfter && i >= abortAfter) ac.abort();
      },
    });
  } catch (error) {
    const left = [];
    try {
      const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle("capiday-backups", { create: true });
      for await (const [n] of dir.entries()) left.push(n);
    } catch {}
    return log({ ok: false, phase: "write", err: String(error?.code || error?.name), msg: String(error?.message || "").slice(0, 120), leftover: left, ms: Math.round(performance.now() - t0) });
  }
  const t1 = performance.now();
  await mark("stream-verify");
  try {
    await Capiday.readCapiday(made.file);
  } catch (error) {
    return log({ ok: false, phase: "verify", err: String(error?.code || error), ms: Math.round(performance.now() - t0) });
  }
  const t2 = performance.now();
  await log({ ok: true, size: made.file.size, written: made.written, media: made.manifest.media.length, complete: made.manifest.complete, writeMs: Math.round(t1 - t0), verifyMs: Math.round(t2 - t1), ms: Math.round(t2 - t0) });
}

// Restore from the streamed file on disk the way the app restores a .capiday
// (readCapiday → each file's slice read and written one at a time, read back),
// into a separate database so the seeded media are untouched.
function restoreDb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("cap204-restore-target", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("media", { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function restore() {
  const name = q.get("from") || `proto-stream-${mb}.capiday`;
  const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle("capiday-backups", { create: true });
  const file = await (await dir.getFileHandle(name)).getFile();
  const t0 = performance.now();
  await mark("restore-read");
  let backup;
  try {
    backup = await Capiday.readCapiday(file);
  } catch (error) {
    return log({ ok: false, phase: "read", err: String(error?.code || error) });
  }
  const t1 = performance.now();
  await mark("restore-write");
  const db = await restoreDb();
  let n = 0, bytesIn = 0;
  for (const item of backup.media) {
    const bytes = await item.blob.arrayBuffer();
    const id = `r-${item.id}`;
    await new Promise((res, rej) => {
      const tx = db.transaction("media", "readwrite");
      tx.objectStore("media").put({ id, bytes, mime: item.mime, size: bytes.byteLength, kind: item.kind });
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    const back = await new Promise((res, rej) => {
      const g = db.transaction("media").objectStore("media").get(id);
      g.onsuccess = () => res(g.result);
      g.onerror = () => rej(g.error);
    });
    if (back?.bytes?.byteLength !== item.size || (await Capiday.sha256Hex(new Uint8Array(back.bytes))) !== backup.capiday?.manifest?.media?.find((m) => m.id === item.id)?.sha256) return log({ ok: false, phase: "restore-check", id: item.id });
    n++;
    bytesIn += item.size;
  }
  const t2 = performance.now();
  db.close();
  await log({ ok: true, restored: n, bytes: bytesIn, readMs: Math.round(t1 - t0), writeMs: Math.round(t2 - t1), ms: Math.round(t2 - t0) });
}

async function clean() {
  const gone = await clearBackupLeftovers();
  await new Promise((r) => { const d = indexedDB.deleteDatabase("cap204-restore-target"); d.onsuccess = d.onerror = d.onblocked = r; });
  if (q.get("all") === "1") {
    store.close?.();
    await new Promise((r) => { const d = indexedDB.deleteDatabase("little-days-media"); d.onsuccess = d.onerror = d.onblocked = r; });
  }
  await log({ ok: true, removed: gone });
}
async function listDisk() {
  const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle("capiday-backups", { create: true });
  const files = [];
  for await (const [n, h] of dir.entries()) files.push({ n, size: (await h.getFile()).size });
  await log({ ok: true, files });
}

// Disk full / write error, simulated: the writer's write() throws a
// QuotaExceededError once `at` MB have gone down (a real full disk could not
// be made on this Mac: 649 GB free) — through the writer's test hook,
// because WebKit does not let a page replace FileSystemWritableFileStream's write.
async function full() {
  await stream({ failAfterBytes: Number(q.get("at") || 30) << 20 });
}
// After a force quit in the middle of a streamed write: what is on disk?
// (names and sizes, and whether a file there would pass readCapiday)
async function after() {
  const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle("capiday-backups", { create: true });
  const files = [];
  for await (const [n, h] of dir.entries()) {
    const f = await h.getFile();
    let check = "";
    try {
      await Capiday.readCapiday(f);
      check = "valid";
    } catch (e) {
      check = String(e?.code || e);
    }
    files.push({ n, size: f.size, check });
  }
  await log({ ok: true, files });
}

// Does this WebKit's createWritable write exactly a view's bytes?
async function diag() {
  const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle("capiday-diag", { create: true });
  const h = await dir.getFileHandle("d.bin", { create: true });
  const w = await h.createWritable();
  const big = Uint8Array.from({ length: 64 }, (_, i) => i);
  await w.write(big.subarray(10, 14));
  await w.write(new Uint8Array([200, 201]));
  await w.write(big.subarray(60));
  await w.close();
  const got = [...new Uint8Array(await (await h.getFile()).arrayBuffer())];
  await log({ ok: true, got: got.slice(0, 40), len: got.length, expect: [10, 11, 12, 13, 200, 201, 60, 61, 62, 63] });
  await dir.removeEntry("d.bin");
}
const steps = { diag, full, after, seed, current, stream: () => stream(), abort: () => stream({ abortAfter: Number(q.get("at") || 3) }), restore, clean, list: listDisk };
(async () => {
  await log({ begin: true, opfs: !!navigator.storage?.getDirectory, writable: typeof FileSystemFileHandle !== "undefined" && "createWritable" in FileSystemFileHandle.prototype, mem: performance.memory?.usedJSHeapSize || null });
  try {
    await (steps[step] || (() => log({ ok: false, err: "unknown step" })))();
  } catch (error) {
    await log({ ok: false, err: String(error?.code || error?.name || error), msg: String(error?.message || "").slice(0, 160) });
  }
  await log({ done: true });
})();
