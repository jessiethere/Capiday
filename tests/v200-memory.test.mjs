// V10.97 · Memory Studio (Public/js/memory-book.mjs): days, pages, words, video headers.
import test from "node:test";
import assert from "node:assert/strict";
import * as M from "../Public/js/memory-book.mjs";

const at = (iso) => new Date(iso).getTime();
let order = 0;
const photo = (iso, extra = {}) => ({ kind: "photo", time: iso ? at(iso) : null, reliable: Boolean(iso), order: order++, ...extra });
const video = (iso) => ({ kind: "video", time: iso ? at(iso) : null, reliable: Boolean(iso), order: order++ });

test("days come from capture times; undated items join their neighbour", () => {
  order = 0;
  const items = [photo("2026-11-24T10:00:00"), photo("2026-11-23T09:00:00"), photo(null), photo("2026-11-23T18:00:00"), video("2026-11-25T08:00:00")];
  const { days, undated } = M.planDays(items, "2026-12-03");
  assert.deepEqual(days.map((d) => d.date), ["2026-11-23", "2026-11-24", "2026-11-25"]);
  assert.equal(undated, 1);
  // The undated photo was picked right after the 23rd 09:00 photo → it goes
  // with the 23rd, just after that photo.
  assert.equal(days[0].items.length, 3);
  assert.deepEqual(days[0].items.map((i) => i.order), [1, 2, 3]);
  assert.equal(days[1].items.length, 1);
});

test("nothing has a time → one day (today), in picking order", () => {
  order = 0;
  const items = [photo(null), photo(null), photo(null)];
  const { days, undated } = M.planDays(items, "2026-12-03");
  assert.equal(days.length, 1);
  assert.equal(days[0].date, "2026-12-03");
  assert.equal(undated, 3);
  assert.deepEqual(days[0].items.map((i) => i.order), [0, 1, 2]);
});

test("pages: nothing left out, at most 4 photos, videos alone, an opener for bigger days", () => {
  for (const n of [1, 2, 3, 4, 5, 7, 12, 20, 41]) {
    order = 0;
    const items = Array.from({ length: n }, (_, i) => photo(`2026-11-23T${String(8 + (i % 12)).padStart(2, "0")}:00:00`));
    const pages = M.planPages(items, 0);
    assert.equal(pages.flatMap((p) => p.items).length, n, `all ${n} photos kept`);
    assert.ok(pages.every((p) => p.items.length >= 1 && p.items.length <= M.MAX_PER_PAGE), `${n}: 1–4 a page`);
    if (n >= 3) assert.equal(pages[0].items.length, 1, `${n}: the day opens with one photo`);
    if (n >= 12) assert.ok(new Set(pages.map((p) => p.items.length)).size >= 3, `${n}: pages vary`);
  }
  order = 0;
  const mixed = [photo("2026-11-23T08:00:00"), photo("2026-11-23T09:00:00"), video("2026-11-23T10:00:00"), photo("2026-11-23T11:00:00")];
  const pages = M.planPages(mixed, 0);
  const vpage = pages.find((p) => p.items.some((i) => i.kind === "video"));
  assert.equal(vpage.items.length, 1, "a video has a page of its own");
  assert.equal(pages.flatMap((p) => p.items).length, 4);
});

test("two days with the same number of photos do not get the same pages", () => {
  order = 0;
  const day = () => Array.from({ length: 14 }, () => photo("2026-11-23T08:00:00"));
  const a = M.planPages(day(), 0).map((p) => p.items.length).join(",");
  const b = M.planPages(day(), 1).map((p) => p.items.length).join(",");
  assert.notEqual(a, b);
});

test("a title and a date line to start from (both languages)", () => {
  assert.equal(M.defaultTitle("2026-11-23", "2026-11-25", "zh"), "十一月的回忆");
  assert.equal(M.defaultTitle("2026-11-29", "2026-12-02", "en"), "November–December Memories");
  assert.equal(M.defaultTitle("2025-12-30", "2026-01-02", "zh"), "2025年十二月到2026年一月的回忆");
  assert.equal(M.dateRange("2026-11-23", "2026-11-25", "zh-CN"), "2026年11月23日–25日");
  assert.equal(M.dateRange("2026-11-29", "2026-12-02", "zh-CN"), "2026年11月29日–12月2日");
  assert.equal(M.dateRange("2026-11-23", "2026-11-23", "zh-CN"), "2026年11月23日");
  assert.match(M.dateRange("2026-11-23", "2026-11-25", "en-US"), /Nov.*23.*25.*2026/);
});

test("the cover photo: the first wide photo, else the first photo", () => {
  const days = [{ items: [{ kind: "video", aspect: 2 }, { kind: "photo", aspect: 0.7, ref: "a" }, { kind: "photo", aspect: 1.5, ref: "b" }] }];
  assert.equal(M.coverPick(days).ref, "b");
  assert.equal(M.coverPick([{ items: [{ kind: "photo", aspect: 0.7, ref: "a" }] }]).ref, "a");
  assert.equal(M.coverPick([{ items: [{ kind: "video" }] }]), null);
});

// A small mp4 header: ftyp, moov(mvhd, trak(tkhd, mdia(hdlr vide))), mdat.
function mp4({ created = 0, scale = 600, length = 1200, width = 1920, height = 1080, rotate = false, version = 0, moovLast = false } = {}) {
  const box = (type, body) => {
    const out = new Uint8Array(8 + body.length);
    new DataView(out.buffer).setUint32(0, out.length);
    out.set([...type].map((c) => c.charCodeAt(0)), 4);
    out.set(body, 8);
    return out;
  };
  const cat = (...parts) => {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0;
    for (const p of parts) (out.set(p, o), (o += p.length));
    return out;
  };
  const mvhd = new Uint8Array(version === 1 ? 112 : 100);
  const mv = new DataView(mvhd.buffer);
  mv.setUint8(0, version);
  if (version === 1) {
    mv.setBigUint64(4, BigInt(created));
    mv.setUint32(20, scale);
    mv.setBigUint64(24, BigInt(length));
  } else {
    mv.setUint32(4, created);
    mv.setUint32(12, scale);
    mv.setUint32(16, length);
  }
  const tkhd = new Uint8Array(84);
  const tk = new DataView(tkhd.buffer);
  const m = 40;
  const one = 65536;
  // matrix a, b, u, c, d, v, x, y, w
  const matrix = rotate ? [0, one, 0, -one, 0, 0, 0, 0, 0x40000000] : [one, 0, 0, 0, one, 0, 0, 0, 0x40000000];
  matrix.forEach((v, i) => tk.setInt32(m + i * 4, v));
  tk.setUint32(m + 36, width * one);
  tk.setUint32(m + 40, height * one);
  const hdlr = new Uint8Array(24);
  hdlr.set([..."vide"].map((c) => c.charCodeAt(0)), 8);
  const moov = box("moov", cat(box("mvhd", mvhd), box("trak", cat(box("tkhd", tkhd), box("mdia", box("hdlr", hdlr))))));
  const ftyp = box("ftyp", new Uint8Array(8));
  const mdat = box("mdat", new Uint8Array(64));
  return moovLast ? cat(ftyp, mdat, moov) : cat(ftyp, moov, mdat);
}
const MAC = 2082844800;

test("video header: capture time, length and shape (moov first or last, v0 / v1, rotated)", async () => {
  const when = Date.UTC(2026, 10, 24, 10, 0, 0) / 1000 + MAC;
  const plain = M.parseVideoInfo(mp4({ created: when }).buffer);
  assert.equal(plain.time, Date.UTC(2026, 10, 24, 10, 0, 0));
  assert.equal(plain.duration, 2);
  assert.deepEqual([plain.width, plain.height], [1920, 1080]);
  // A phone held upright: the track is stored wide and turned → portrait.
  const upright = M.parseVideoInfo(mp4({ created: when, rotate: true }).buffer);
  assert.deepEqual([upright.width, upright.height], [1080, 1920]);
  // 64-bit times (version 1).
  assert.equal(M.parseVideoInfo(mp4({ created: when, version: 1 }).buffer).time, Date.UTC(2026, 10, 24, 10, 0, 0));
  // No time written (0) → no capture time, never "1904".
  assert.equal(M.parseVideoInfo(mp4({ created: 0 }).buffer).time, null);
  // Read from a file whose moov is at the end (as phones write it).
  const file = new File([mp4({ created: when, moovLast: true })], "IMG_0001.MOV", { type: "video/quicktime" });
  const info = await M.readVideoInfo(file);
  assert.equal(info.time, Date.UTC(2026, 10, 24, 10, 0, 0));
  // Not a video at all → null, no throw.
  assert.equal(await M.readVideoInfo(new File([new Uint8Array(40)], "x.mov")), null);
});

test("the same file picked twice is recognised", () => {
  const f = { name: "IMG_1.JPG", size: 1234 };
  assert.equal(M.sameFileKey(f, 1), M.sameFileKey({ ...f }, 1));
  assert.notEqual(M.sameFileKey(f, 1), M.sameFileKey(f, 2));
});
