// Media bytes live in IndexedDB, never in LocalStorage metadata.
//
// V10.21 (P0, media that showed "Error" after leaving Studio): records are
// written as their bytes (ArrayBuffer + mime), not as Blob / File objects.
// iOS Safari / WKWebView can lose the file behind a stored Blob — notably a
// File straight from the photo / video picker — so a page kept its
// reference ("saved") while the bytes could no longer be read
// ("WebKitBlobResource error 1"). Every write is read back and its size
// checked before it counts as saved. Older Blob records are converted in
// place the first time they are read (same id, nothing deleted); one that
// cannot be read any more is reported as missing, never replaced.
import { validateStateSnapshot } from "./model.mjs";
import * as Limits from "./media-limits.mjs";
// S1-1: the same media check as the new restore (codecs lists may contain commas).
const MEDIA_DATA_URL = /^data:(image\/(jpeg|png|webp|gif|heic|heif)|audio\/[a-z0-9.+-]+|video\/[a-z0-9.+-]+)((;[a-z0-9-]+=("[^"]*"|[^;"]*))*);base64,/i;
const validMediaData = (data) => typeof data === "string" && MEDIA_DATA_URL.test(data);

// A record's bytes as a Blob, whichever way it was stored.
// A short, lower-case error name for the local log ("notreadableerror").
export function errName(error) {
  // A string code is ours ("media-verify"); a DOMException's number code is not useful.
  const raw = typeof error?.code === "string" && error.code ? error.code : error?.name || "error";
  return String(raw).toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 16) || "error";
}
export function kindOf(kind, mime = "") {
  if (["photo", "video", "audio", "voice", "drawing"].includes(kind)) return kind === "voice" ? "audio" : kind;
  if (/^video\//.test(mime)) return "video";
  if (/^audio\//.test(mime)) return "audio";
  return "photo";
}
export function blobOf(record) {
  if (!record) return null;
  if (record.bytes instanceof ArrayBuffer) return new Blob([record.bytes], { type: record.mime || "" });
  return record.blob instanceof Blob ? record.blob : null;
}
export class MediaStore {
  constructor(indexedDBFactory = globalThis.indexedDB) {
    this.factory = indexedDBFactory;
    this.urls = new Map();
    // Object URLs are reference-counted by view scope ("app", "studio",
    // "day"). Leaving a view releases its scope and revokes unused URLs.
    this.holders = new Map();
    // Ids whose bytes could not be read (reported, never invented).
    // V10.22: what went wrong is reported (kind of failure and the error's
    // name only — never names, words or bytes) to the local event log.
    this.onEvent = () => {};
    this.reported = new Set();
    this.broken = new Set();
    this.retried = new Set();
    // V10.114 · a photo is "loading" until it has been tried; only one that
    // was tried and could not be read is "unreadable" (failed). The app no
    // longer waits for every photo before it opens: hydrate() runs in the
    // background, and anything that must have them all (exports) awaits ready.
    this.failed = new Set();
    this.hydrating = false;
    this.ready = Promise.resolve(this);
  }
  async open() {
    if (this.db) return this;
    if (!this.factory) throw new Error("IndexedDB unavailable");
    this.db = await new Promise((resolve, reject) => {
      const request = this.factory.open("little-days-media", 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains("media"))
          request.result.createObjectStore("media", { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () =>
        reject(new Error("Close older Capiday tabs and retry."));
    });
    this.db.onversionchange = () => {
      this.db.close();
      this.db = null;
    };
    return this;
  }
  // V10.97: `presetId` lets a caller note the id before the write (Memory
  // Studio lists it first, so a file written as the app closes is still found).
  static newId() {
    return typeof crypto.randomUUID === "function" ? crypto.randomUUID() : fallbackId();
  }
  async put(blob, metadata = {}, scope = "app", presetId = "") {
    let stage = "open";
    try {
      await this.open();
      // The bytes themselves (a File from the picker may be backed by a
      // temporary file the system deletes later).
      stage = "read";
      const bytes = await blob.arrayBuffer();
      const id = /^[\w-]{8,64}$/.test(presetId) ? presetId : MediaStore.newId();
      const record = {
        ...metadata,
        id,
        bytes,
        mime: blob.type,
        size: bytes.byteLength,
        createdAt: new Date().toISOString(),
      };
      stage = "write";
      await this.write(record, "add");
      // Read it back: only a record whose bytes are really there counts as saved.
      stage = "verify";
      const check = await this.get(id);
      if (!(check?.bytes instanceof ArrayBuffer) || check.bytes.byteLength !== bytes.byteLength) {
        const error = new Error("media-verify");
        error.code = "media-verify";
        throw error;
      }
      if (scope) {
        this.urls.set(id, URL.createObjectURL(new Blob([bytes], { type: blob.type })));
        this.hold(id, scope);
      }
      return id;
    } catch (error) {
      this.onEvent("media_save_failed", { kind: kindOf(metadata.kind, blob?.type), stage, err: errName(error) });
      throw error;
    }
  }
  // S1-1: a file from a backup. Same bytes already here → nothing is written
  // (restoring a backup twice never doubles a file). Looked for under the
  // backup's own id first, then under `sameAs` (ids that earlier held the same
  // content hash). Never decided by file name. A new file keeps the backup's
  // id when that id is free, else gets a new one.
  // Returns { id, written: boolean }.
  async putRestored(bytes, mime, metadata = {}, preferredId = "", sameAs = []) {
    await this.open();
    const valid = typeof preferredId === "string" && /^[A-Za-z0-9-]{1,64}$/.test(preferredId);
    const candidates = [...new Set([valid ? preferredId : "", ...sameAs].filter((x) => typeof x === "string" && x))];
    for (const candidate of candidates) {
      const existing = await this.get(candidate);
      if (!existing) continue;
      const have = existing.bytes instanceof ArrayBuffer ? existing.bytes : existing.blob instanceof Blob ? await existing.blob.arrayBuffer() : null;
      if (have && sameBuffer(have, bytes)) return { id: candidate, written: false };
    }
    const id = valid && !(await this.get(preferredId)) ? preferredId : typeof crypto.randomUUID === "function" ? crypto.randomUUID() : fallbackId();
    const record = { ...metadata, id, bytes, mime, size: bytes.byteLength, createdAt: metadata.createdAt || new Date().toISOString() };
    await this.write(record, "add");
    const check = await this.get(id);
    if (!(check?.bytes instanceof ArrayBuffer) || check.bytes.byteLength !== bytes.byteLength) {
      const error = new Error("media-verify");
      error.code = "media-verify";
      throw error;
    }
    return { id, written: true };
  }
  // Reported once per id and kind of problem (a page re-renders often).
  report(name, id, data = {}) {
    const key = name + ":" + id;
    if (this.reported.has(key)) return;
    this.reported.add(key);
    this.onEvent(name, data);
  }
  async write(record, mode = "put") {
    await new Promise((resolve, reject) => {
      const tx = this.db.transaction("media", "readwrite");
      tx.objectStore("media")[mode](record);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("Media save aborted"));
    });
  }
  // A record's bytes, converting an older Blob record in place (same id).
  // Returns null when the bytes are gone (the id is then reported broken).
  async readable(id) {
    const record = await this.get(id);
    if (!record) {
      this.report("media_missing", id);
      return null;
    }
    if (record.bytes instanceof ArrayBuffer) return record;
    if (!(record.blob instanceof Blob)) {
      this.broken.add(id);
      this.report("media_read_failed", id, { kind: kindOf(record.kind, record.mime), stage: "nodata" });
      return null;
    }
    let bytes;
    try {
      bytes = await record.blob.arrayBuffer();
    } catch (error) {
      this.broken.add(id);
      this.report("media_read_failed", id, { kind: kindOf(record.kind, record.mime), stage: "blob", err: errName(error) });
      return null;
    }
    const upgraded = { ...record, bytes, mime: record.mime || record.blob.type, size: bytes.byteLength };
    delete upgraded.blob;
    try {
      await this.write(upgraded);
      this.report("media_converted", id, { kind: kindOf(record.kind, record.mime) });
    } catch (error) {
      // Could not rewrite (space?): still show it this time from the bytes read.
      this.report("media_convert_failed", id, { err: errName(error) });
    }
    return upgraded;
  }
  // Which of these ids have no readable record (for an honest "saved").
  async missing(ids) {
    await this.open();
    const out = [];
    for (const id of ids) {
      const key = await new Promise((resolve, reject) => {
        const r = this.db.transaction("media").objectStore("media").getKey(id);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
      if (key === undefined || this.broken.has(id)) out.push(id);
    }
    return out;
  }
  // A shown picture / clip failed to load: make a fresh URL from the stored
  // bytes once. Returns true when there is something new to show.
  async refresh(id) {
    if (this.retried.has(id)) return false;
    this.retried.add(id);
    const record = await this.readable(id).catch(() => null);
    const blob = blobOf(record);
    if (!blob) return false;
    const old = this.urls.get(id);
    if (old) URL.revokeObjectURL(old);
    this.urls.set(id, URL.createObjectURL(blob));
    if (!this.holders.has(id)) this.hold(id, "app");
    return true;
  }
  idOfUrl(url) {
    for (const [id, value] of this.urls) if (value === url) return id;
    return "";
  }
  hold(id, scope) {
    if (!this.holders.has(id)) this.holders.set(id, new Set());
    this.holders.get(id).add(scope);
  }
  has(id) {
    return this.urls.has(id);
  }
  async acquire(ids, scope) {
    for (const id of ids) {
      if (!this.urls.has(id)) {
        const blob = blobOf(await this.readable(id).catch(() => null));
        if (!blob) {
          this.failed.add(id);
          continue;
        }
        this.failed.delete(id);
        if (!this.urls.has(id))
          this.urls.set(id, URL.createObjectURL(blob));
      }
      this.hold(id, scope);
    }
    return this;
  }
  release(scope) {
    let revoked = 0;
    for (const [id, scopes] of this.holders) {
      scopes.delete(scope);
      if (scopes.size) continue;
      this.holders.delete(id);
      const url = this.urls.get(id);
      if (url) URL.revokeObjectURL(url);
      this.urls.delete(id);
      revoked++;
    }
    return revoked;
  }
  async usage(state) {
    let bytes = 0,
      count = 0,
      missing = 0;
    for (const id of mediaReferences(state)) {
      const record = await this.get(id);
      if (!record) missing++;
      else {
        count++;
        bytes += record.bytes?.byteLength ?? record.blob?.size ?? 0;
      }
    }
    return { bytes, count, missing };
  }
  // V10.97 · Memory Studio: removes files that were just imported and are not
  // used anywhere — an import that was cancelled, or a new memory book the
  // person chose not to keep. The caller checks the references first; this is
  // never used to clean up older files (they stay, for undo and restore).
  // CAP-204 · Round 8 · Snapshot consistency: while a backup is being
  // written, the files its snapshot names are held — a removal of one of them
  // (a memory book discarded, an import cancelled) waits until the backup
  // has finished, so the backup never names a file it can no longer read.
  // Files the snapshot does not name are removed as before.
  holdForBackup(ids) {
    this.backupHold = new Set([...(this.backupHold || []), ...ids]);
  }
  releaseBackupHold() {
    const waiting = [...(this.backupDeferred || [])];
    this.backupHold = null;
    this.backupDeferred = null;
    return waiting;
  }
  async remove(ids) {
    let list = [...new Set(ids)].filter(Boolean);
    if (this.backupHold?.size) {
      const held = list.filter((id) => this.backupHold.has(id));
      if (held.length) {
        this.backupDeferred = new Set([...(this.backupDeferred || []), ...held]);
        list = list.filter((id) => !this.backupHold.has(id));
      }
    }
    if (!list.length) return 0;
    await this.open();
    await new Promise((resolve, reject) => {
      const tx = this.db.transaction("media", "readwrite");
      const store = tx.objectStore("media");
      for (const id of list) store.delete(id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("Media remove aborted"));
    });
    for (const id of list) {
      const url = this.urls.get(id);
      if (url) URL.revokeObjectURL(url);
      this.urls.delete(id);
    }
    return list.length;
  }
  async get(id) {
    await this.open();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction("media");
      const r = tx.objectStore("media").get(id);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  async url(id, scope = "app") {
    await this.acquire([id], scope);
    return this.urls.get(id) || "";
  }
  resolve(reference) {
    if (typeof reference !== "string") return "";
    if (reference.startsWith("media:"))
      return this.urls.get(reference.slice(6)) || "";
    // Stored sample photos keep their original "/assets/…" value; they are
    // displayed through a relative URL so hosted copies of the app work too.
    if (/^\/assets\/[a-z0-9-]+\.jpg$/i.test(reference)) return reference.slice(1);
    // Original artwork bundled with the app (library.json "scenes": page
    // backgrounds, plus the retired hand-drawn scenes older pages still use).
    if (/^scene:[a-z0-9-]+$/.test(reference)) return `library/scenes/LD-scene-${reference.slice(6)}.svg`;
    // Real photos bundled with the app (library.json "photos", Unsplash License).
    if (/^photo:[a-z0-9-]+$/.test(reference)) return `library/photos/LD-photo-${reference.slice(6)}.jpg`;
    if (/^data:image\/(jpeg|png|webp);base64,/.test(reference)) return reference;
    return "";
  }
  // Images (photos, covers, posters, growth photos) stay available app-wide
  // for thumbnails; audio/video Blobs are loaded only by the view that plays them.
  hydrate(state) {
    this.hydrating = true;
    this.ready = this.acquire(mediaReferences(state, "image"), "app")
      .catch(() => this)
      .then(() => {
        this.hydrating = false;
        return this;
      });
    return this.ready;
  }
  // "ready" (has a URL), "failed" (tried, could not be read) or "loading".
  stateOf(id) {
    if (this.urls.has(id)) return "ready";
    if (this.failed.has(id) || this.broken.has(id)) return "failed";
    return "loading";
  }
  // C2: one file that can't be read no longer fails the whole backup, and
  // is never left out quietly. Without allowMissing, unreadable files stop
  // the backup with error.code "backup-missing" and error.missing (the list
  // the person sees). With allowMissing (after they chose to go on), the
  // backup is made without them and says so in the file: complete: false and
  // missing: [{ id, kind, name }]. A complete backup has complete: true.
  async backup(state, { allowMissing = false } = {}) {
    const media = [];
    const missing = [];
    let totalSize = 0;
    const required = mediaReferences(state);
    // Remembered-only photos (DS-10) go in when they are here; never "missing".
    const remembered = [...mediaReferences(state, null, { memo: true })].filter((id) => !required.has(id));
    for (const id of [...required, ...remembered]) {
      const optional = !required.has(id);
      // Size first (from the record), so an oversize backup stops before
      // any bytes are read or encoded.
      let stored = null;
      try {
        stored = await this.get(id);
      } catch {}
      if (!stored) {
        if (!optional) missing.push({ id, kind: "", name: "", reason: "missing" });
        continue;
      }
      totalSize += stored.bytes?.byteLength ?? stored.blob?.size ?? stored.size ?? 0;
      if (totalSize > MAX_BACKUP_MEDIA_BYTES) {
        const error = new Error("error.backupSize");
        error.code = "backup-size";
        throw error;
      }
      let data = null,
        record = null;
      try {
        record = await this.readable(id);
        const blob = blobOf(record);
        if (blob)
          data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          });
      } catch {}
      if (!data) {
        if (optional) continue;
        missing.push({ id, kind: kindOf(stored.kind, stored.mime), name: stored.name || "", reason: "unreadable" });
        continue;
      }
      media.push({ ...record, blob: undefined, bytes: undefined, data });
    }
    if (missing.length && !allowMissing) {
      const error = new Error("error.backupMissing");
      error.code = "backup-missing";
      error.missing = missing;
      throw error;
    }
    return {
      format: "little-days-backup",
      version: 1,
      createdAt: new Date().toISOString(),
      complete: missing.length === 0,
      ...(missing.length ? { missing: missing.map(({ id, kind, name }) => ({ id, kind, name })) } : {}),
      state: structuredClone(state),
      media,
    };
  }
  async restore(backup) {
    if (
      backup.format !== "little-days-backup" ||
      backup.version !== 1 ||
      backup.state?.schemaVersion !== 1 ||
      !["entries", "books", "habits", "checks"].every((key) =>
        Array.isArray(backup.state[key]),
      ) ||
      !backup.state.drafts ||
      typeof backup.state.drafts !== "object" ||
      !Array.isArray(backup.media)
    )
      throw new Error("Invalid backup");
    validateStateSnapshot(backup.state);
    const references = mediaReferences(backup.state),
      mapping = new Map();
    if (backup.media.length > MAX_BACKUP_FILES)
      throw new Error("Too many media files");
    for (const record of backup.media) {
      if (!references.has(record.id)) continue;
      if (
        mapping.has(record.id) ||
        typeof record.data !== "string" ||
        !validMediaData(record.data)
      )
        throw new Error("Invalid media");
      const blob = await (await fetch(record.data)).blob();
      if (blob.size > Limits.MAX_RESTORE_MEDIA_BYTES) throw new Error("Media too large"); // CAP-302: was 50 MiB
      mapping.set(
        record.id,
        await this.put(
          blob,
          {
            kind: record.kind,
            name: record.name || "Restored media",
            duration: record.duration || 0,
          },
          null,
        ),
      );
    }
    // A backup that says which files it could not include (C2) restores
    // with those references kept as they were; any other gap is refused.
    const known = new Set(Array.isArray(backup.missing) && backup.complete === false ? backup.missing.map((m) => m?.id).filter((x) => typeof x === "string") : []);
    if ([...references].some((id) => !mapping.has(id) && !known.has(id)))
      throw new Error("Incomplete media backup");
    const restored = structuredClone(backup.state);
    visitMediaReferences(
      restored,
      (ref) => (mapping.has(ref.slice(6)) ? "media:" + mapping.get(ref.slice(6)) : ref),
    );
    for (const book of restored.books) book.visibility = "private";
    for (const entry of [
      ...restored.entries,
      ...Object.values(restored.drafts),
    ]) {
      entry.visibility = "private";
      for (const moment of entry.moments || []) moment.visibility = "private";
    }
    return restored;
  }
  close() {
    for (const url of this.urls.values()) URL.revokeObjectURL(url);
    this.urls.clear();
    this.holders.clear();
    this.db?.close();
    this.db = null;
  }
}

export async function migrateLegacyPhotos(store, media) {
  // Old records are untouched unless every Blob write succeeds first.
  const changes = [];
  for (const entry of [
    ...store.state.entries,
    ...Object.values(store.state.drafts),
  ]) {
    if (/^data:image\/(jpeg|png|webp);base64,/.test(entry.photo || "")) {
      const blob = await (await fetch(entry.photo)).blob();
      const id = await media.put(blob, { kind: "photo", name: "legacy-photo" });
      changes.push({
        entryId: entry.id,
        date: entry.date,
        old: entry.photo,
        reference: `media:${id}`,
      });
    }
  }
  if (changes.length)
    store.update((next) => {
      for (const entry of [...next.entries, ...Object.values(next.drafts)]) {
        const match = changes.find(
          (c) =>
            c.entryId === entry.id &&
            c.date === entry.date &&
            c.old === entry.photo,
        );
        if (match) entry.photo = match.reference;
      }
    });
  return changes.length;
}

function sameBuffer(a, b) {
  if (a.byteLength !== b.byteLength) return false;
  const x = new Uint8Array(a), y = new Uint8Array(b);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}
const fallbackId = () => "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => ((c === "x" ? Math.random() * 16 : (Math.random() * 4) | 8) | 0).toString(16));
export const MAX_BACKUP_MEDIA_BYTES = Limits.MAX_JSON_BACKUP_MEDIA_BYTES;
export const MAX_BACKUP_FILES = Limits.MAX_MEDIA_FILES;
// visit(reference, type): type is "image" or "clip" (audio/video bytes).
// `memo` (V10.78 · DS-10): also the references a cover only REMEMBERS
// (which photo a day cover shows for each page, the photos kept with a book's
// cover). They are renamed on restore with everything else, but a missing one
// never makes a backup incomplete or blocks a restore — the photo itself is
// on the page or the cover, and is counted there.
export function visitMediaReferences(state, visit, { memo = true } = {}) {
  const reference = (object, key, type = "image") => {
    if (typeof object?.[key] === "string" && object[key].startsWith("media:"))
      object[key] = visit(object[key], type);
  };
  const page = (item) => {
    reference(item, "backdrop");
    for (const clip of item.media || []) {
      reference(clip, "source", "clip");
      reference(clip, "poster");
    }
    for (const layer of item.layers || []) {
      reference(layer, "mediaRef");
      // The untouched original of an edited photo (kept for re-editing).
      reference(layer, "sourceRef");
      // V10.104 · a Live Photo's motion (a short clip with sound): kept,
      // backed up and renamed on restore like any clip.
      if (layer.live && typeof layer.live === "object") reference(layer.live, "video", "clip");
    }
  };
  const list = (array) => {
    if (Array.isArray(array)) for (let i = 0; i < array.length; i++) reference(array, i);
  };
  for (const book of state.books || []) {
    reference(book, "coverImage");
    // V10.78 · DS-10: the cover kept with the book (CAP-018) names the own
    // photo too; renamed with it on restore, so the cover stays the same.
    if (memo && book.coverSample) {
      reference(book.coverSample, "own");
      list(book.coverSample.photos);
    }
  }
  // V10.78 · Memory Wall: a hidden photo is remembered by its file too (so a
  // replaced photo shows again); renamed on restore, never required.
  if (memo && state.wall?.hidden && typeof state.wall.hidden === "object")
    for (const value of Object.values(state.wall.hidden)) if (value && typeof value === "object") reference(value, "ref");
  for (const check of state.checks || []) reference(check, "photo");
  // V10.105 · 最近删除: what is in the trash still uses its files (kept,
  // backed up, renamed on restore) until it is removed for good.
  for (const item of Array.isArray(state.trash) ? state.trash : []) {
    if (item?.book) {
      reference(item.book, "coverImage");
      if (memo && item.book.coverSample) {
        reference(item.book.coverSample, "own");
        list(item.book.coverSample.photos);
      }
    }
    for (const rec of item?.pages || [])
      for (const copy of [rec?.entry, rec?.draft]) {
        if (!copy || typeof copy !== "object") continue;
        if (rec.momentId) page(copy);
        else {
          reference(copy, "photo");
          page(copy);
          for (const [key, value] of Object.entries(copy.fieldValues || {})) if (/^media:[a-f0-9-]{36}$/i.test(value)) reference(copy.fieldValues, key);
          if (memo) for (const photo of Object.values(copy.coverPhotos || {})) reference(photo, "reference");
        }
      }
    // V10.109 · a 写一句 draft in the trash: its photos (and their Live
    // motion) and its voice note (kept as a bare id, renamed with the rest).
    const jot = item?.jot;
    if (jot && typeof jot === "object") {
      for (const photo of Array.isArray(jot.photos) ? jot.photos : []) {
        reference(photo, "reference");
        if (photo?.live && typeof photo.live === "object") reference(photo.live, "video", "clip");
      }
      if (jot.voice && typeof jot.voice.mediaId === "string" && jot.voice.mediaId) {
        const next = visit(`media:${jot.voice.mediaId}`, "clip");
        if (typeof next === "string" && next.startsWith("media:")) jot.voice.mediaId = next.slice(6);
      }
    }
    // The days kept with them (normally empty; anything they name is kept too).
    for (const shell of item?.shells || []) {
      const day = shell?.day;
      if (!day || typeof day !== "object") continue;
      reference(day, "photo");
      page(day);
    }
  }
  // QA r4 (CAP-157): the unfinished 自己写 / 写一句 drafts a backup carries
  // (state.jotDrafts, only in a backup): their photos and voice notes are
  // backed up and renamed on restore like the rest.
  for (const jot of Array.isArray(state.jotDrafts) ? state.jotDrafts : []) {
    if (!jot || typeof jot !== "object") continue;
    for (const photo of Array.isArray(jot.photos) ? jot.photos : []) {
      reference(photo, "reference");
      if (photo?.live && typeof photo.live === "object") reference(photo.live, "video", "clip");
    }
    if (jot.voice && typeof jot.voice.mediaId === "string" && jot.voice.mediaId) {
      const next = visit(`media:${jot.voice.mediaId}`, "clip");
      if (typeof next === "string" && next.startsWith("media:")) jot.voice.mediaId = next.slice(6);
    }
  }
  for (const entry of [
    ...(state.entries || []),
    ...Object.values(state.drafts || {}),
  ]) {
    reference(entry, "photo");
    page(entry);
    // V10.78 · DS-10 (R4): a day cover remembers which photo it shows for
    // each page; restored with new ids, so a re-laid cover still finds it.
    if (memo) for (const item of Object.values(entry.coverPhotos || {})) reference(item, "reference");
    for (const moment of entry.moments || []) page(moment);
    const book = state.books.find((book) => book.id === entry.bookId);
    for (const [key, value] of Object.entries(entry.fieldValues || {})) {
      const field = book?.fields?.find((field) => field.id === key);
      if (
        field?.type === "image" ||
        (!field && /^media:[a-f0-9-]{36}$/i.test(value))
      )
        reference(entry.fieldValues, key);
    }
  }
}
export function mediaReferences(state, type = null, { memo = false } = {}) {
  const ids = new Set();
  visitMediaReferences(
    structuredClone(state),
    (reference, kind) => {
      if (!type || kind === type) ids.add(reference.slice(6));
      return reference;
    },
    { memo },
  );
  return ids;
}
