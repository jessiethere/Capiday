// V2 · Personal Memory Studio — pure parts, synthetic data only.
//   video dates (原始拍摄日期), dark-frame detection (black thumbnails),
//   title ideas, Behind the Moments stories, Creative Studio (cards, film
//   plan, share copies, the share snapshot for a future link).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as Mem from "../Public/js/memory-book.mjs";
import { frameLooks, frameTimes, DARK_LEVEL } from "../Public/js/poster-picker.mjs";
import * as S from "../Public/js/stories.mjs";
import * as C from "../Public/js/creative.mjs";
import { textUnits } from "../Public/js/scrapbook-layout.mjs";

const app = fs.readFileSync(new URL("../Public/app.js", import.meta.url), "utf8");
const strings = JSON.parse(fs.readFileSync(new URL("../Packages/LittleDaysCore/Sources/LittleDaysCore/Resources/i18n.json", import.meta.url)));

// ---------- video dates ----------
test("original date: the iPhone's own creation date keeps the place's day and zone", () => {
  const d = Mem.parseOriginalDate("2026-11-25T23:31:07-0700");
  assert.equal(d.day, "2026-11-25", "the day where it was filmed, not the importer's day");
  assert.equal(d.zone, "-07:00");
  assert.equal(new Date(d.time).toISOString(), "2026-11-26T06:31:07.000Z");
  assert.equal(Mem.parseOriginalDate("2026-11-25 10:31")?.day, "2026-11-25");
  assert.equal(Mem.parseOriginalDate("garbage"), null);
  assert.equal(Mem.parseOriginalDate("1970-01-01T00:00:00Z"), null, "the zero date is not a date");
  assert.equal(Mem.parseOriginalDate("2999-01-01T00:00:00Z"), null, "not in the future");
});
test("video date: original > photo library > file time (old enough) > needs checking", () => {
  const now = Date.parse("2026-12-03T09:00:00Z");
  const original = Mem.parseOriginalDate("2026-11-25T10:31:07-0700");
  let v = Mem.videoDate({ original, time: now - 1000 }, { importedAt: now });
  assert.deepEqual([v.day, v.source, v.uncertain], ["2026-11-25", "video-original", false], "an exported file's 'now' never wins over the original");
  v = Mem.videoDate({ time: now - 60 * 1000 }, { importedAt: now, native: { captured: "2026-11-24T08:00:00+08:00" } });
  assert.deepEqual([v.day, v.source, v.uncertain], ["2026-11-24", "video-original", false], "the iPhone app's reading counts as original");
  v = Mem.videoDate({ time: now - 60 * 1000 }, { importedAt: now, native: { library: "2026-11-20T12:00:00Z" } });
  assert.deepEqual([v.source, v.uncertain], ["photos-library", true]);
  v = Mem.videoDate({ time: Date.parse("2026-11-22T12:00:00Z") }, { importedAt: now });
  assert.deepEqual([v.source, v.uncertain, v.reliable], ["video-created", true, true], "an older file time is used but marked 待确认");
  v = Mem.videoDate({ time: now - 5 * 60 * 1000 }, { importedAt: now });
  assert.deepEqual([v.day, v.source, v.uncertain, v.reliable], ["", "video-export", true, false], "a file made minutes ago (the export) is never the capture date");
  v = Mem.videoDate({}, { importedAt: now });
  assert.deepEqual([v.source, v.uncertain], ["none", true]);
  assert.equal(Mem.EXPORT_WINDOW_MS, 20 * 60 * 1000);
});

// ---------- black thumbnails ----------
const frame = (fill) => {
  const data = new Uint8ClampedArray(64 * 64 * 4);
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = fill(i / 4);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }
  return data;
};
test("cover frames: black (or flat) frames are refused, lit ones kept", () => {
  assert.equal(frameLooks(frame(() => [0, 0, 0])).ok, false, "black");
  assert.equal(frameLooks(frame(() => [12, 10, 14])).ok, false, "almost black");
  assert.equal(frameLooks(frame(() => [128, 128, 128])).ok, false, "one flat grey: nothing to see");
  assert.equal(frameLooks(frame((n) => (n % 64 < 32 ? [200, 120, 60] : [40, 90, 200]))).ok, true, "a real picture");
  assert.ok(DARK_LEVEL > 0 && DARK_LEVEL < 64);
  const times = frameTimes(10);
  assert.ok(times.length >= 4 && times.every((x) => x >= 0 && x < 10), "several moments, all inside the clip");
  assert.ok(frameTimes(0).length >= 2, "an unknown length still tries a few moments");
});

// ---------- titles ----------
test("title ideas: from the dates only, in the app's language, no AI", () => {
  const zh = Mem.titleIdeas("2026-11-24", "2026-11-26", "zh");
  assert.ok(zh.includes("三天的小旅行") && zh.includes("冬日旅行记") && zh.includes("十一月的小日子"), zh.join());
  const en = Mem.titleIdeas("2026-11-24", "2026-11-26", "en");
  assert.ok(en.includes("Three Days to Remember") && en.includes("Winter Memories"), en.join());
  assert.ok(!en.some((x) => /Little Days/.test(x)), "the old product name is not suggested");
  assert.ok(Mem.titleIdeas("2026-07-01", "2026-07-01", "zh").includes("那一天"));
});

// ---------- Behind the Moments ----------
test("stories: three levels, optional and independent; unknown or broken ones dropped", () => {
  const now = new Date("2026-12-03T10:00:00Z");
  const book = S.newStory({ id: "s1", scope: "book", text: "写在前面", now });
  assert.equal(book.createdAt, now.toISOString());
  assert.equal(book.editedAt, book.createdAt);
  assert.equal(S.cleanStory({ id: "x", scope: "moment" }), null, "a moment story needs its moment");
  assert.equal(S.cleanStory({ id: "x", scope: "day" }), null, "a day story needs its day");
  assert.equal(S.cleanStory({ id: "x", scope: "planet" }), null);
  const day = S.cleanStory({ id: "d", scope: "day", date: "2026-11-25", audio: [{ id: "a", source: "media:abc", duration: 12 }, { id: "bad", source: "https://x" }] });
  assert.equal(day.audio.length, 1, "only stored recordings (media:…) are kept");
  assert.equal(S.hasContent({ text: "  " }), false);
  assert.equal(S.hasContent({ audio: [{}] }), true);
});
test("stories: later reflections never overwrite — oldest first at the same place", () => {
  const book = { stories: [S.newStory({ id: "b", scope: "day", date: "2026-11-25", text: "later", now: "2026-12-10T00:00:00Z" }), S.newStory({ id: "a", scope: "day", date: "2026-11-25", text: "first", now: "2026-11-26T00:00:00Z" }), S.newStory({ id: "c", scope: "day", date: "2026-11-24", text: "other day" })] };
  const at = S.storiesAt(book, { scope: "day", date: "2026-11-25" });
  assert.deepEqual(at.map((s) => s.id), ["a", "b"]);
  assert.equal(at[0].text, "first");
});
test("stories: a short line sits under the photos; anything longer or with a voice gets pages", () => {
  assert.equal(S.isShortLine({ text: "第一次站上雪板" }), true);
  assert.equal(S.isShortLine({ text: "第一次站上雪板", audio: [{}] }), false);
  assert.equal(S.isShortLine({ text: "a\nb" }), false);
  assert.equal(S.isShortLine({ text: "字".repeat(80) }), false);
});
test("stories: long words are split over pages — every word kept, never smaller", () => {
  const para = "这七天对我来说，不只是一次滑雪旅行，而是重新找回自己喜欢的生活。每天早上第一缆车上山，雪很软，风很冷，心里却很热。";
  const text = Array.from({ length: 12 }, (_, i) => `${i + 1}. ${para}`).join("\n");
  for (const tall of [true, false]) {
    const parts = S.paginate(text, { tall });
    assert.ok(parts.length > 1, "more than one page");
    assert.equal(parts.join("\n").replace(/\s+/g, ""), text.replace(/\s+/g, ""), "nothing cut");
    const { lines, perLine } = S.capacity(tall);
    for (const p of parts) assert.ok(p.split("\n").reduce((n, x) => n + Math.max(1, Math.ceil(textUnits(x) / perLine)), 0) <= Math.max(4, lines), "each part fits its page");
  }
  assert.ok(S.paginate(text, { tall: false }).length >= S.paginate(text, { tall: true }).length, "a 4:5 page holds less than 9:16");
  const en = Array.from({ length: 40 }, () => "First lift every morning, soft snow and a warm heart.").join(" ");
  const parts = S.paginate(en);
  assert.ok(parts.every((p) => !/\w$/.test(p) || /[.!?]$/.test(p) || p === parts.at(-1)), "English is split at sentence ends");
  assert.deepEqual(S.paginate(""), [""]);
});
test("stories: page layers carry the story's id; the last part says when it was written", () => {
  const story = S.newStory({ id: "s9", scope: "book", place: "end", text: "x", now: "2026-12-03T10:00:00Z" });
  const layers = S.storyPageLayers(story, 0, ["后记的话"], { lang: "zh" });
  assert.ok(layers.every((l) => l.storyId === "s9"));
  assert.equal(layers.find((l) => l.storyRole === "head").text, "后记");
  assert.equal(layers.find((l) => l.storyRole === "written").text, "写于 2026年12月3日");
  assert.equal(S.headingOf({ scope: "book", place: "open" }, "en"), "Before we begin");
  assert.equal(S.writtenLine(story, "en"), "Written Dec 3, 2026");
});
test("stories: inspiration is one question at a time, from a short local list", () => {
  for (const scope of S.SCOPES) {
    assert.equal(S.PROMPTS[scope].zh.length, S.PROMPTS[scope].en.length);
    assert.notEqual(S.promptAt(scope, "zh", 0), S.promptAt(scope, "zh", 1));
    assert.equal(S.promptAt(scope, "en", 5), S.promptAt(scope, "en", 0), "wraps around");
  }
});

// ---------- Creative Studio ----------
test("cards: every shape has its HD size; the whole page always fits (never cropped)", () => {
  assert.deepEqual(C.CARD_RATIOS, ["original", "9:16", "4:5", "3:4", "1:1"]);
  assert.deepEqual(C.cardSize("9:16"), { w: 2160, h: 3840 });
  assert.deepEqual(C.cardSize("4:5"), { w: 2160, h: 2700 });
  assert.deepEqual(C.cardSize("3:4"), { w: 2160, h: 2880 });
  assert.deepEqual(C.cardSize("1:1"), { w: 2160, h: 2160 });
  assert.deepEqual(C.cardSize("original", 1080, 1920), { w: 2160, h: 3840 });
  for (const [sw, sh] of [[1080, 1920], [1080, 1350]])
    for (const r of ["9:16", "4:5", "3:4", "1:1"]) {
      const { w, h } = C.cardSize(r);
      const box = C.fitRect(sw, sh, w, h, w * 0.06);
      assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.w <= w && box.y + box.h <= h, `${sw}x${sh} on ${r}`);
      assert.ok(Math.abs(box.w / box.h - sw / sh) < 0.01, "the page keeps its shape");
    }
});
test("share copies: dates / stories / voice only when chosen; the book's page is untouched", () => {
  const page = { id: "m1", title: "第一次站上雪板", storyLine: "第一次站上雪板", layers: [{ id: "d", kind: "text", bind: "date" }, { id: "p", kind: "photo" }, { id: "w", kind: "text", storyId: "s1", storyRole: "words" }, { id: "a", kind: "audio", clipId: "c" }] };
  const frozen = JSON.stringify(page);
  const plain = C.sharePage(page, {});
  assert.deepEqual(plain.layers.map((l) => l.id), ["d", "p", "a"], "stories left out by default");
  assert.equal(plain.title, "", "the short story line goes with the stories");
  assert.deepEqual(C.sharePage(page, { hideDate: true }).layers.map((l) => l.id), ["p", "a"]);
  assert.deepEqual(C.sharePage(page, { includeStories: true, includeVoice: false }).layers.map((l) => l.id), ["d", "p", "w"]);
  assert.equal(C.sharePage({ id: "s", storyId: "s1", layers: [] }, {}), null, "a story page is not shared unless chosen");
  assert.equal(JSON.stringify(page), frozen, "the original page did not change");
});
test("film plan: presets keep their length; full lets videos and voices play", () => {
  const items = [{ kind: "cover" }, ...Array.from({ length: 30 }, (_, i) => ({ kind: "page", video: i === 3 ? 20 : 0, voice: i === 5 ? 9 : 0 })), { kind: "end" }];
  for (const preset of ["15", "30", "60"]) {
    const plan = C.filmPlan(items, preset);
    assert.ok(Math.abs(plan.total - Number(preset)) <= 1.6, `${preset}: ${plan.total}`);
    assert.equal(plan.segments[0].index, 0, "starts with the cover");
    assert.equal(plan.segments.at(-1).index, items.length - 1, "ends with the closing card");
    assert.ok(plan.segments.every((s) => s.duration >= 1.6 - 1e-9), "no page flashes by");
  }
  assert.ok(C.filmPlan(items, "15").dropped > 0, "15 s cannot show 32 pages: an even selection");
  const full = C.filmPlan(items, "full");
  assert.equal(full.segments.length, items.length);
  assert.equal(full.segments[4].duration, 12, "a long video plays up to 12 s on its page");
  assert.ok(full.segments[6].duration >= 9.6, "a voice is never cut in the full film");
  const s = full.segments;
  assert.ok(s.every((x, i) => i === 0 || Math.abs(x.start - (s[i - 1].start + s[i - 1].duration)) < 0.02), "one after another");
});
test("share snapshot (for a future link): frozen copy, only chosen pages, nothing private by default", () => {
  const book = { id: "b1", title: "滑雪", description: "七天", pageRatio: "9:16" };
  const pages = [
    { date: "2026-11-24", moment: { id: "m1", layers: [{ kind: "photo", mediaRef: "media:p1" }, { kind: "text", bind: "date" }, { kind: "video", clipId: "v" }], media: [{ id: "v", kind: "video", source: "media:v1", poster: "media:v1p" }, { id: "unused", kind: "video", source: "media:zz" }] } },
    { date: "2026-11-25", moment: { id: "s", storyId: "st", layers: [{ kind: "text", storyId: "st", storyRole: "words", text: "私密的话" }] } },
  ];
  const snap = C.buildShareSnapshot(book, pages, { now: new Date("2026-12-03T00:00:00Z"), makeId: () => "abc" });
  assert.equal(snap.version, C.SNAPSHOT_VERSION);
  assert.equal(snap.pages.length, 1, "the story page stays private");
  assert.ok(!JSON.stringify(snap).includes("私密的话"));
  assert.deepEqual(snap.media.map((m) => m.ref).sort(), ["media:p1", "media:v1", "media:v1p"], "only media the shown pages use");
  assert.equal(snap.expiresAt, "2027-01-02T00:00:00.000Z", "links expire (30 days by default)");
  assert.equal(snap.options.allowDownload, false);
  assert.equal(snap.pages[0].date, "2026-11-24");
  const withAll = C.buildShareSnapshot(book, pages, { includeStories: true, hideDate: true });
  assert.equal(withAll.pages.length, 2);
  assert.ok(!withAll.pages[0].layers.some((l) => l.bind === "date"));
  pages[0].moment.layers.push({ kind: "photo", mediaRef: "media:later" });
  assert.ok(!snap.media.some((m) => m.ref === "media:later"), "later changes to the book do not leak into a made snapshot");
  pages[0].moment.layers[0].mediaRef = "media:changed";
  assert.equal(snap.pages[0].layers[0].mediaRef, "media:p1", "a deep copy");
});

// ---------- wiring ----------
test("app: 分享与创作 has the four outputs; private by default; every string in both languages", () => {
  assert.match(app, /SHARE_DEFAULTS = Object\.freeze\(\{ out: "cards", ratio: "original", fmt: "png", length: "30", hideDate: false, stories: false, voice: false, sound: true, sign: false \}\)/);
  for (const key of ["cs.title", "cs.out.cards", "cs.out.film", "cs.out.pdf", "cs.out.link", "cs.stories", "cs.voice", "cs.sound", "cs.filmNote", "bm.title", "dates.check"]) {
    assert.ok(strings[key]?.zh && strings[key]?.en, key);
  }
  const used = new Set([...app.matchAll(/t\("(cs\.[\w.]+)"/g)].map((m) => m[1]));
  for (const key of used) assert.ok(strings[key]?.zh && strings[key]?.en, `missing ${key}`);
  assert.ok(!/\b(alert|confirm|prompt)\(/.test(app.slice(app.indexOf("// ---------- V2 · 分享与创作"), app.indexOf("async function shareBook("))), "no system dialogs in the studio");
});
