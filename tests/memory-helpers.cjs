// V10.97 · Memory Studio browser-test helpers: synthetic trips (tests/memory-fixtures.py)
// and a few reads of the app's data. No real photos.
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const SHAPES = ["landscape", "portrait", "square", "portrait", "landscape", "landscape"];
// days: [["2026-11-23", 6], …] → photos at 08:00 + n·37 min; undated: extra photos with no time;
// videos: [["2026-11-24T15:30:00", "portrait"], …]
function makeTrip(name, { days = [], undated = 0, videos = [] } = {}) {
  const photos = [];
  for (const [date, n] of days)
    for (let i = 0; i < n; i++) {
      const minutes = 8 * 60 + i * 37;
      photos.push([`${date}T${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}:00`, SHAPES[(photos.length + i) % SHAPES.length]]);
    }
  for (let i = 0; i < undated; i++) photos.push([null, SHAPES[i % SHAPES.length]]);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `capiday-${name}-`));
  const run = spawnSync("python3", [path.join(__dirname, "memory-fixtures.py"), dir, JSON.stringify({ photos, videos })], { encoding: "utf8" });
  if (run.status !== 0) throw new Error(`fixtures: ${run.stderr}`);
  return JSON.parse(run.stdout.trim().split("\n").pop());
}

// The memory book(s) and what their pages hold, from the saved journal.
const readBooks = (page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("little-days.v1") || "{}");
    const books = (s.books || []).filter((b) => b.memory);
    return books.map((b) => {
      const pages = [];
      for (const e of [...(s.entries || [])].sort((x, y) => (x.date < y.date ? -1 : 1)))
        for (const m of e.moments || [])
          if (m.bookId === b.id)
            pages.push({
              date: e.date,
              id: m.id,
              title: m.title || "",
              photos: (m.layers || []).filter((l) => l.kind === "photo" && l.mediaRef && !l.gen && !l.deco).map((l) => l.mediaRef),
              videos: (m.layers || []).filter((l) => l.kind === "video").length,
              clips: (m.media || []).map((c) => ({ kind: c.kind, source: c.source, poster: c.poster })),
              edited: Boolean(m.layoutEdited),
              json: JSON.stringify(m),
            });
      return { id: b.id, title: b.title, description: b.description, memory: b.memory, coverImage: b.coverImage, pages };
    });
  });
// How many files the media store holds (IndexedDB "little-days-media").
const mediaCount = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("little-days-media", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("media", { keyPath: "id" });
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction("media");
          const c = tx.objectStore("media").count();
          c.onsuccess = () => {
            resolve(c.result);
            db.close();
          };
          c.onerror = () => reject(c.error);
        };
      }),
  );
async function openStudio(page) {
  await page.locator('#navigation [data-page="books"]').click();
  await page.waitForSelector('.memory-pill[data-action="memory-new"]');
  await page.locator('.memory-pill[data-action="memory-new"]').tap();
  await page.waitForSelector(".mem-start");
}
// V2: after a book is made, the app asks once about the story behind it
// (Behind the Moments). Tests that are not about that question answer
// "the photos are enough"; v207 tests the question itself (invite: "keep").
// Round 10 (QA-R10-1): photos with no capture date are asked about first
// (.mem-dates): `undated` answers it — "near" (the day of the photos around
// them, when offered), a "yyyy-mm-dd" day, or "skip"; "ask" leaves the
// question open for the test. Default: "near", else the given fallback day.
// Round 11 (QA-R10-2): 创建新手帐 first shows the import draft (.mem-append.mem-new;
// nothing is in the journal yet); `confirm` (default) taps 创建这本手帐 and waits
// for the new journal's page. confirm: false leaves the draft open.
async function pickFiles(page, files, { wait = true, timeout = 120000, invite = "dismiss", undated = "near", undatedDay = "2026-11-01", confirm = true } = {}) {
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator('[data-action="memory-pick"]').tap()]);
  await chooser.setFiles(files);
  if (!wait) return;
  await page.waitForSelector(".mem-review", { timeout });
  if (undated !== "ask") await answerUndated(page, { undated, undatedDay, timeout });
  if (!(await page.locator(".mem-append.mem-new").count())) {
    if (invite === "dismiss") await dismissStoryInvite(page);
    return;
  }
  if (!confirm || undated === "ask") return;
  await confirmNewBook(page, { timeout });
  if (invite === "dismiss") await dismissStoryInvite(page);
}
// 创建这本手帐 on the draft: the new journal's own page opens.
async function confirmNewBook(page, { timeout = 120000 } = {}) {
  await page.locator('.mem-new [data-action="memory-append-confirm"]').tap();
  await page.waitForSelector(".mem-review:not(.mem-append)", { timeout });
}
// The question about items with no capture date, when it is there (in the
// draft since Round 11; .mem-dates before).
async function answerUndated(page, { undated = "near", undatedDay = "2026-11-01", timeout = 120000 } = {}) {
  if (await page.locator(".mem-new .mem-append-undated:not(.is-set)").count()) {
    const near = page.locator('.mem-new [data-action="memory-append-undated"][data-how="near"]');
    if (undated === "skip") await page.locator('.mem-new [data-action="memory-append-undated"][data-how="skip"]').tap();
    else if (undated === "near" && (await near.count())) await near.tap();
    else await page.locator(".mem-new [data-append-undated-date]").fill(/^\d{4}-\d{2}-\d{2}$/.test(undated) ? undated : undatedDay);
    await page.waitForSelector(".mem-new .mem-append-undated.is-set", { timeout });
    return true;
  }
  if (!(await page.locator(".mem-dates").count())) return false;
  const near = page.locator('.mem-dates [data-action="memory-undated"][data-how="near"]');
  if (undated === "skip") await page.locator('.mem-dates [data-action="memory-undated"][data-how="skip"]').tap();
  else if (undated === "near" && (await near.count())) await near.tap();
  else await page.locator(".mem-dates [data-dates-date]").fill(/^\d{4}-\d{2}-\d{2}$/.test(undated) ? undated : undatedDay);
  await page.locator('[data-action="memory-dates-go"]').tap();
  await page.waitForSelector(".mem-review:not(.mem-dates)", { timeout });
  return true;
}
async function dismissStoryInvite(page) {
  const shown = await page.waitForSelector("#choose-dialog[open] .story-invite", { timeout: 4000 }).then(() => true, () => false);
  if (shown) {
    await page.locator('[data-action="story-invite-no"]').tap();
    await page.waitForSelector("#choose-dialog[open] .story-invite", { state: "detached", timeout: 4000 }).catch(() => {});
  }
}
module.exports = { makeTrip, readBooks, mediaCount, openStudio, pickFiles, dismissStoryInvite, answerUndated, confirmNewBook };
