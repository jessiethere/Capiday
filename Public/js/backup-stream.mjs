// CAP-204 · Round 8 (2026-12-07) · Streaming backup, the page's half.
//
// In the iPhone app a `.capiday` backup is no longer joined into one Blob in
// the web process (which needed about 4 – 5 × the media size and crashed the
// page at 1.5 GB+, docs/CAP204_STREAMING_BACKUP.md). capiday-format.mjs
// writeCapiday hands the file over piece by piece; this sink gathers the
// pieces into blocks of PIECE bytes and sends each block to the app
// (`capidayBackupStream`, LittleDaysBackupStream.swift), which appends it to a
// temporary `.partial` file and answers only once it is on disk — so at most
// one block is on its way at a time. When everything is sent the app reads the
// whole file back from disk, checks every CRC-32 and SHA-256, and only then
// gives it its real name (LittleDaysCore · CapidayBackupFile.swift).
//
// The WebKit buffer-range problem found in round 7 (a typed-array view that is
// only part of its buffer was written as the WHOLE buffer by one WebKit API)
// can't reach the app: every block sent is a fresh Uint8Array that owns its
// whole buffer (`ownBytes`), and the app checks the finished file anyway.
//
// No silent fallback: when the app says no (space, busy, write, verify…), the
// error is thrown with that code; the caller says so to the person and does
// NOT try the old in-memory way instead.
export const PIECE = 4 * 1024 * 1024;

const fail = (code, detail = "") => Object.assign(new Error(code), { code, detail });

// A Uint8Array that is exactly its own buffer (copy when it is a window onto a larger one).
export function ownBytes(view) {
  if (view.byteOffset === 0 && view.byteLength === view.buffer.byteLength) return view;
  return view.slice();
}

// Base64 of a block, done by the browser's own encoder (no giant strings built
// in JS): Uint8Array.prototype.toBase64 where WebKit has it (iOS 18.2+),
// otherwise FileReader on a Blob.
export function base64Of(bytes) {
  if (typeof bytes.toBase64 === "function") return Promise.resolve(ownBytes(bytes).toBase64());
  if (typeof FileReader === "undefined") return Promise.resolve(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString("base64"));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || "");
      resolve(url.slice(url.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error || fail("encode"));
    reader.readAsDataURL(new Blob([ownBytes(bytes)]));
  });
}

export const streamShell = () => Boolean(typeof window !== "undefined" && window.capidayFiles?.streamBackup && window.webkit?.messageHandlers?.capidayBackupStream);

// `post(message)` → Promise of the app's answer (window.webkit…postMessage with a reply).
export function nativePost(message) {
  return window.webkit.messageHandlers.capidayBackupStream.postMessage(message);
}

/**
 * A sink for writeCapiday that streams into the app.
 *   const sink = await openNativeSink({ kind: "manual" | "auto", name, expected });
 *   await writeCapiday(state, readMedia, sink, …);
 *   const done = await sink.close(totalBytes);   // { size, check }
 *   (on any error: await sink.abort())
 * Throws { code }: space · busy · name · write · order · size · verify · cancelled · bridge.
 */
export async function openNativeSink({ kind, name, expected, post = nativePost, piece = PIECE, onSent = null }) {
  const answer = async (message) => {
    let reply;
    try {
      reply = await post(message);
    } catch (error) {
      throw fail("bridge", String(error?.message || error).slice(0, 60));
    }
    if (!reply?.ok) throw fail(reply?.err || "bridge", reply?.detail || "");
    return reply;
  };
  const begun = await answer({ cmd: "begin", kind, name, expected: Math.round(expected || 0) });
  const token = begun.token;
  let pending = [];
  let pendingBytes = 0;
  let seq = 0;
  let sent = 0;
  let closed = false;
  const send = async (block) => {
    const data = await base64Of(block);
    await answer({ cmd: "write", token, seq, data });
    seq += 1;
    sent += block.byteLength;
    onSent?.(sent);
  };
  const flush = async () => {
    if (!pendingBytes) return;
    let block;
    if (pending.length === 1) block = pending[0];
    else {
      block = new Uint8Array(pendingBytes);
      let at = 0;
      for (const part of pending) {
        block.set(part, at);
        at += part.byteLength;
      }
    }
    pending = [];
    pendingBytes = 0;
    await send(block);
  };
  return {
    token,
    async write(view) {
      if (closed) throw fail("cancelled");
      let bytes = view instanceof Uint8Array ? view : new Uint8Array(view);
      // Large pieces (a video) are cut into blocks; each block is copied out
      // (ownBytes) before it is kept, so no view onto a bigger buffer survives.
      // Whole blocks of a large file go straight out (one copy each).
      if (!pendingBytes)
        while (bytes.byteLength >= piece) {
          await send(bytes.slice(0, piece));
          bytes = bytes.subarray(piece);
        }
      while (bytes.byteLength) {
        const room = piece - pendingBytes;
        const take = Math.min(room, bytes.byteLength);
        pending.push(ownBytes(bytes.subarray(0, take)));
        pendingBytes += take;
        bytes = bytes.subarray(take);
        if (pendingBytes >= piece) await flush();
      }
    },
    async close(totalBytes) {
      await flush();
      closed = true;
      const done = await answer({ cmd: "finish", token, total: totalBytes });
      return { size: done.size, check: done.check || null, name: done.name || name };
    },
    async abort() {
      closed = true;
      pending = [];
      try {
        await post({ cmd: "cancel", token });
      } catch {}
    },
    get sent() {
      return sent;
    },
  };
}

// ---------- Restoring from the app's iCloud folder, piece by piece ----------
// Before round 8 the page fetched the whole backup into one Blob (fetch →
// response.blob()): measured on the Simulator, the web process held about
// 2 × the file (6.1 GB for a 3 GB backup) — on an iPhone that ends the page
// long before. A RangeFile is what the restore reads instead: it has the
// parts of a File the restore uses (size, slice, arrayBuffer, text) and reads
// only the bytes asked for, RANGE_PIECE at a time, from
// littledays://app/__icloud/<name> with a "Range" header (the app answers 206
// with those bytes, LittleDaysWebResources.swift). Nothing is cached; every
// read is checked to be exactly the length asked for.
export const RANGE_PIECE = 8 * 1024 * 1024;
export const rangeShell = () => Boolean(typeof window !== "undefined" && window.capidayFiles?.rangeRestore);
export class RangeFile {
  constructor(url, total, { start = 0, end = total, type = "", name = "", fetcher = null } = {}) {
    this.url = url;
    this.total = total;
    this.start = start;
    this.end = end;
    this.type = type;
    this.name = name;
    this.fetcher = fetcher || ((u, o) => fetch(u, o));
  }
  get size() {
    return this.end - this.start;
  }
  slice(a = 0, b = this.size, type = this.type) {
    const at = (x) => (x < 0 ? Math.max(this.size + x, 0) : Math.min(x, this.size));
    const from = at(a);
    const to = Math.max(from, at(b));
    return new RangeFile(this.url, this.total, { start: this.start + from, end: this.start + to, type, name: this.name, fetcher: this.fetcher });
  }
  async arrayBuffer() {
    const out = new Uint8Array(this.size);
    for (let s = this.start; s < this.end; s += RANGE_PIECE) {
      const e = Math.min(this.end, s + RANGE_PIECE);
      const response = await this.fetcher(this.url, { headers: { Range: `bytes=${s}-${e - 1}` }, cache: "no-store" });
      if (response.status !== 206) throw fail("range", String(response.status));
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.byteLength !== e - s) throw fail("range", "short");
      out.set(bytes, s - this.start);
    }
    return out.buffer;
  }
  async text() {
    return new TextDecoder().decode(await this.arrayBuffer());
  }
}
