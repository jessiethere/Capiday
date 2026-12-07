// CAP-204 · ISOLATED PROTOTYPE (round 7, 2026-12-07) — not used by the app.
// Writes the SAME `.capiday` 1.0 file as Public/js/capiday-format.mjs
// (buildCapiday): a stored ZIP with mimetype, header.json, state.json,
// media/<id>.<ext>, manifest.json — same names, same order, same fields.
// The difference is only how: instead of keeping every file's bytes in
// memory and joining them into one Blob at the end, each file is written to
// a file on disk (the Origin Private File System) as soon as it is read,
// then let go. At most one media file is in memory at a time.
//
// Safety properties tried here (see harness.mjs and docs/CAP204_STREAMING_BACKUP.md):
//  · atomic: the file is written through createWritable(), whose changes
//    become visible only on close(); an interrupted write leaves no file
//    that looks complete. The finished file is then read back with the
//    app's own reader (readCapiday, all CRC-32 and SHA-256 checked) before
//    it may be handed out.
//  · cancel: an AbortSignal is checked between files; abort() discards.
//  · disk full / write error: the write throws, the swap is discarded, the
//    partial name is removed, and the error says what happened.
import { mediaReferences } from "../../Public/js/media.mjs";
import { crc32, sha256Hex, MIMETYPE, FORMAT_VERSION } from "../../Public/js/capiday-format.mjs";

const enc = new TextEncoder();
const MAX_ZIP32 = 0xffffffff;
const u16 = (v, at, x) => v.setUint16(at, x, true);
const u32 = (v, at, x) => v.setUint32(at, x >>> 0, true);
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/heic": "heic", "image/heif": "heif", "audio/mp4": "m4a", "audio/aac": "aac", "audio/mpeg": "mp3", "audio/webm": "webm", "audio/ogg": "ogg", "audio/wav": "wav", "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" };
const extOf = (mime) => EXT[String(mime || "").split(";")[0].toLowerCase()] || "bin";
const MEDIA_MIME = /^(image\/(jpeg|png|webp|gif|heic|heif)|audio\/[a-z0-9.+-]+|video\/[a-z0-9.+-]+)(;.*)?$/i;
const kindOf = (mime, kind) => (/^video\//i.test(mime) ? "video" : /^audio\//i.test(mime) ? "audio" : kind === "drawing" ? "drawing" : "photo");
function counts(state) {
  const days = (state.entries || []).filter((e) => e && e.isDemo !== true);
  return { books: (state.books || []).length, days: days.length, pages: days.reduce((n, e) => n + (e.moments || []).length, 0), drafts: Object.keys(state.drafts || {}).length, habits: (state.habits || []).length };
}

// A stored ZIP written straight into `sink` (sink.write(Uint8Array) → Promise).
class StreamZip {
  constructor(sink) {
    this.sink = sink;
    this.offset = 0;
    this.entries = [];
  }
  async add(name, bytes, crc = crc32(bytes)) {
    const nameBytes = enc.encode(name);
    if (this.offset + 30 + nameBytes.length + bytes.length > MAX_ZIP32) throw Object.assign(new Error("too-large"), { code: "too-large" });
    const head = new Uint8Array(30 + nameBytes.length);
    const v = new DataView(head.buffer);
    u32(v, 0, 0x04034b50);
    u16(v, 4, 20);
    u16(v, 6, 0x0800);
    u16(v, 8, 0);
    u16(v, 10, 0);
    u16(v, 12, 0x21);
    u32(v, 14, crc);
    u32(v, 18, bytes.length);
    u32(v, 22, bytes.length);
    u16(v, 26, nameBytes.length);
    u16(v, 28, 0);
    head.set(nameBytes, 30);
    this.entries.push({ nameBytes, crc, size: bytes.length, offset: this.offset });
    await this.sink.write(head);
    await this.sink.write(bytes);
    this.offset += head.length + bytes.length;
  }
  async finish() {
    const start = this.offset;
    let size = 0;
    const recs = [];
    for (const e of this.entries) {
      const rec = new Uint8Array(46 + e.nameBytes.length);
      const v = new DataView(rec.buffer);
      u32(v, 0, 0x02014b50);
      u16(v, 4, 20);
      u16(v, 6, 20);
      u16(v, 8, 0x0800);
      u16(v, 10, 0);
      u16(v, 12, 0);
      u16(v, 14, 0x21);
      u32(v, 16, e.crc);
      u32(v, 20, e.size);
      u32(v, 24, e.size);
      u16(v, 28, e.nameBytes.length);
      u32(v, 42, e.offset);
      rec.set(e.nameBytes, 46);
      recs.push(rec);
      size += rec.length;
    }
    if (start + size + 22 > MAX_ZIP32 || this.entries.length > 0xffff) throw Object.assign(new Error("too-large"), { code: "too-large" });
    for (const rec of recs) await this.sink.write(rec);
    const end = new Uint8Array(22);
    const v = new DataView(end.buffer);
    u32(v, 0, 0x06054b50);
    u16(v, 8, this.entries.length);
    u16(v, 10, this.entries.length);
    u32(v, 12, size);
    u32(v, 16, start);
    await this.sink.write(end);
    return start + size + 22;
  }
}

// Same inputs and the same manifest as buildCapiday; `sink` receives the file.
export async function writeCapidayStreaming(state, readMedia, sink, { app = "Capiday", version = "", platform = "web", now = new Date(), onProgress = null, signal = null } = {}) {
  const zip = new StreamZip(sink);
  const backupId = crypto.randomUUID();
  const createdAt = now.toISOString();
  const writer = { app, version, platform };
  const stop = () => {
    if (signal?.aborted) throw Object.assign(new Error("cancelled"), { code: "cancelled" });
  };
  await zip.add("mimetype", enc.encode(MIMETYPE));
  await zip.add("header.json", enc.encode(JSON.stringify({ format: "capiday-backup", formatVersion: FORMAT_VERSION, backupId, createdAt, writer })));
  const stateBytes = enc.encode(JSON.stringify(state));
  await zip.add("state.json", stateBytes);
  const required = mediaReferences(state);
  const remembered = [...mediaReferences(state, null, { memo: true })].filter((id) => !required.has(id));
  const media = [];
  const missing = [];
  let mediaBytes = 0;
  const ids = [...required, ...remembered];
  for (let i = 0; i < ids.length; i++) {
    stop();
    const id = ids[i];
    const optional = !required.has(id);
    let record = null;
    try {
      record = await readMedia(id);
    } catch {}
    let bytes = null;
    try {
      const raw = record?.bytes ?? record?.blob ?? null;
      bytes = raw instanceof ArrayBuffer ? new Uint8Array(raw) : raw && typeof raw.arrayBuffer === "function" ? new Uint8Array(await raw.arrayBuffer()) : raw instanceof Uint8Array ? raw : null;
    } catch {}
    const mime = String(record?.mime || record?.blob?.type || "");
    if (!record || !bytes || !bytes.length || !MEDIA_MIME.test(mime) || !/^[A-Za-z0-9-]{1,64}$/.test(id)) {
      if (!optional) missing.push({ id, kind: record?.kind || "", reason: record ? "unreadable" : "not-found" });
      continue;
    }
    const path = `media/${id}.${extOf(mime)}`;
    const sha256 = await sha256Hex(bytes);
    await zip.add(path, bytes);
    const { bytes: _b, blob: _l, ...rest } = record;
    media.push({ id, path, kind: kindOf(mime, record.kind), mime, size: bytes.length, sha256, record: rest });
    mediaBytes += bytes.length;
    bytes = null; // let go before the next file
    record = null;
    onProgress?.(i + 1, ids.length);
  }
  stop();
  const manifest = {
    format: "capiday-backup",
    formatVersion: FORMAT_VERSION,
    minReaderVersion: FORMAT_VERSION,
    requires: [],
    backupId,
    createdAt,
    writer,
    complete: missing.length === 0,
    state: { path: "state.json", size: stateBytes.length, sha256: await sha256Hex(stateBytes), schemaVersion: state.schemaVersion, counts: counts(state) },
    media,
    missing,
    totals: { mediaCount: media.length, mediaBytes, referencedCount: required.size },
  };
  await zip.add("manifest.json", enc.encode(JSON.stringify(manifest)));
  const size = await zip.finish();
  return { manifest, size };
}

// The Origin Private File System as the sink: written through a swap that
// becomes the file only on close (createWritable). Returns { file, manifest }
// (file: a disk-backed File, ready for a download link), or throws with
// error.code "cancelled" | "space" | "write" | "too-large" — and then no
// file is left under that name.
const DIR = "capiday-backups";
export async function streamBackupToDisk(state, readMedia, name, options = {}) {
  if (!navigator.storage?.getDirectory) throw Object.assign(new Error("no-opfs"), { code: "no-opfs" });
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle(DIR, { create: true });
  const handle = await dir.getFileHandle(name, { create: true });
  if (typeof handle.createWritable !== "function") throw Object.assign(new Error("no-writable"), { code: "no-writable" });
  const out = await handle.createWritable();
  let written = 0;
  // Test hook (prototype only): fail like a full disk after this many bytes.
  const failAfter = Number(options.failAfterBytes) || 0;
  const sink = {
    async write(chunk) {
      if (failAfter && written + chunk.length > failAfter) throw new DOMException("simulated full disk", "QuotaExceededError");
      // Found in round 7 (iOS 27.2 simulator Safari): write(view) writes the
      // view's WHOLE underlying buffer, ignoring byteOffset/byteLength. So a
      // view that is only part of its buffer goes down as its own copy.
      const whole = chunk.byteOffset === 0 && chunk.byteLength === chunk.buffer.byteLength;
      await out.write(whole ? chunk : chunk.slice());
      written += chunk.length;
    },
  };
  try {
    const result = await writeCapidayStreaming(state, readMedia, sink, options);
    await out.close(); // the file appears whole, or not at all
    return { file: await handle.getFile(), manifest: result.manifest, size: result.size, written };
  } catch (error) {
    try {
      await out.abort();
    } catch {}
    try {
      await dir.removeEntry(name);
    } catch {}
    // (a DOMException's own `code` is a read-only number: a new error says which)
    const code = error?.name === "QuotaExceededError" ? "space" : typeof error?.code === "string" ? error.code : "write";
    throw Object.assign(new Error(code), { code, cause: error?.name || "" });
  }
}
// What a start after a force quit finds and clears (names only, nothing read).
export async function clearBackupLeftovers() {
  if (!navigator.storage?.getDirectory) return [];
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle(DIR, { create: true });
  const gone = [];
  for await (const [name] of dir.entries()) {
    await dir.removeEntry(name);
    gone.push(name);
  }
  return gone;
}
