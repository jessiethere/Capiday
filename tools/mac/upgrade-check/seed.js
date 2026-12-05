// Upgrade check · step 1 (runs inside the OLD app, Debug, -LittleDaysCheck).
// Writes a SYNTHETIC journal through the app's own stores: 2 books (one with a
// cover photo), 3 days, 5 pages with photos and a sound, a draft, plans,
// habits + check-ins, Captain notes. Generated pixels/bytes only — no real
// photos, nothing sent anywhere. Then reloads so the app opens it as its own.
// Reports the last stage reached if anything takes longer than 45 s.
let stage = "start";
const work = (async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 150 && !document.querySelector(".hero, #navigation"); i++) await wait(200);
  await wait(1500);
  stage = "app on screen: " + Boolean(document.querySelector(".hero, #navigation"));
  const { MediaStore } = await import("./js/media.mjs");
  stage = "media module";
  const m = new MediaStore();
  const png = async (hue) => {
    const c = document.createElement("canvas");
    c.width = 32; c.height = 24;
    const g = c.getContext("2d");
    g.fillStyle = `hsl(${hue} 60% 55%)`; g.fillRect(0, 0, 32, 24);
    g.fillStyle = "#fff"; g.fillRect(hue % 24, 4, 4, 4);
    return new Promise((r) => c.toBlob(r, "image/png"));
  };
  stage = "canvas";
  const ids = {};
  for (const [k, h] of [["p1", 15], ["p2", 95], ["p3", 175], ["cover", 255]]) ids[k] = await m.put(await png(h), { kind: "photo", name: "synthetic " + k }, null);
  stage = "photos stored";
  ids.voice = await m.put(new Blob([new Uint8Array(6000).map((_, i) => (i * 13) & 255)], { type: "audio/mp4" }), { kind: "audio", name: "synthetic voice", duration: 3 }, null);
  // A fresh install keeps nothing until the first change: start from the app's
  // own starting journal (shared/seed.json, like a new install) when there is none.
  let s = JSON.parse(localStorage.getItem("little-days.v1") || "null");
  if (!s) {
    const seed = await (await fetch("shared/seed.json")).json();
    s = { ...seed, books: seed.books.slice(0, 1), journals: [], sampleDays: [], entries: [], drafts: {}, habits: [], checks: [] };
    delete s.sampleDays;
  }
  const photo = (id, ref) => ({ id, kind: "photo", text: "", mediaRef: "media:" + ref, x: 50, y: 50, w: 40, h: 30, rotation: 0, scale: 1 });
  const pg = (id, title, body, layers, media = []) => ({ id, time: "09:00", title, body, tags: ["合成"], bookId: "up-book", layers, media });
  const day = (date, moments) => ({ id: "up-" + date, date, title: "", body: "", photo: "", bookId: "up-book", mood: "", layers: [], media: [], isDemo: false, moments });
  const base = s.books[0];
  s.books = [...s.books.filter((b) => b.id !== "up-book"), { ...base, id: "up-book", title: "升级测试本", category: base.category || "daily", coverImage: "media:" + ids.cover }];
  // Safe to run twice (a slow first start can run it again after the reload).
  s.entries = [
    ...s.entries.filter((e) => !String(e.id).startsWith("up-")),
    day("2026-11-10", [pg("u1", "早餐", "合成正文一", [photo("l1", ids.p1), photo("l2", ids.p2)]), pg("u2", "散步", "合成正文二", [photo("l3", ids.p3)])]),
    day("2026-11-11", [pg("u3", "海边", "合成正文三", [], [{ id: "clip-u", kind: "audio", name: "风声", mime: "audio/mp4", source: "media:" + ids.voice }])]),
    day("2026-11-12", [pg("u4", "晚上", "合成正文四", [photo("l4", ids.p1)]), pg("u5", "", "只有字的一页", [])]),
  ];
  s.drafts = { ...(s.drafts || {}), "2026-11-13": { ...day("2026-11-13", [pg("u6", "草稿", "还没写完的草稿", [photo("l5", ids.p2)])]) } };
  s.plans = { ...(s.plans || {}), "2026-11-12": [{ id: "up-plan", text: "买手帐纸", done: false }] };
  s.habits = [...(s.habits || []).filter((h) => h.id !== "up-habit"), { id: "up-habit", title: "喝水", theme: "sage", kind: "completion", target: 7, minutes: 0 }];
  s.checks = [...(s.checks || []), { habitId: "up-habit", date: "2026-11-11", minutes: 0, note: "合成打卡" }];
  s.keeper = { ...(s.keeper || {}), name: "升级队长", notes: ["合成记忆"] };
  // V10.109: an unfinished 写一句 draft in the old single-draft key, with a
  // photo and a voice note, the way 0.3.0 (9) keeps it. The new app moves it
  // into little-days.jot-drafts; its words and files must come through whole.
  ids.jotVoice = await m.put(new Blob([new Uint8Array(4000).map((_, i) => (i * 7) & 255)], { type: "audio/mp4" }), { kind: "audio", name: "synthetic jot voice", duration: 2 }, null);
  localStorage.setItem("little-days.jot", JSON.stringify({ from: "prompt", date: "2026-11-13", prompt: { id: "q-up", text: "合成问题" }, text: "合成草稿：还没写完的一句", voice: { mediaId: ids.jotVoice, name: "声音", mime: "audio/mp4", size: 4000, duration: 2 }, photos: [{ reference: "media:" + ids.p3, name: "synthetic p3" }], book: "up-book", at: "2026-11-13T09:30:00.000Z" }));
  // (13) → (14), Founder 2026-12-05: a second journal with its own custom
  // page order, put first on the shelf; hand-placed (rotated) layers to check
  // no old page is laid out again; a page in Recently Deleted; settings.
  s.books = [{ ...base, id: "up-book2", title: "升级测试二", category: base.category || "daily", pageOrder: "custom", customOrder: ["2026-11-09|u8", "2026-11-08|u7"] }, ...s.books.filter((b) => b.id !== "up-book2")];
  const free = (id, x, y, r) => ({ ...photo(id, ids.p3), x, y, w: 37.5, h: 28.25, rotation: r, scale: 1.13, z: 3 });
  const pg2 = (id, title, layers) => ({ ...pg(id, title, "第二本正文 " + id, layers), bookId: "up-book2", layoutEdited: true });
  s.entries.push({ ...day("2026-11-08", [pg2("u7", "自由排版", [free("f1", 31.5, 22.25, -7), { id: "t1", kind: "text", text: "手写的字", x: 61.25, y: 70.5, scale: 1.37, rotation: 4, z: 4 }])]), id: "up-2026-11-08", bookId: "up-book2" });
  s.entries.push({ ...day("2026-11-09", [pg2("u8", "第二本另一页", [free("f2", 44.5, 55.75, 11)])]), id: "up-2026-11-09", bookId: "up-book2" });
  s.entries.push({ ...day("2026-11-07", [pg("u9", "要删除的页", "这一页在最近删除里", [photo("l9", ids.p2)])]), id: "up-2026-11-07" });
  try {
    const Trash = await import("./js/trash.mjs");
    Trash.trashPages(s, ["2026-11-07|u9"], { makeId: () => "up-trash-1" });
  } catch (e) { stage = "trash: " + e.message; }
  for (const [k, v] of [["little-days.hide-today", "1"], ["little-days.reader-controls", "always"], ["little-days.language", "zh-CN"]]) localStorage.setItem(k, v);
  stage = "journal built";
  const raw = JSON.stringify(s);
  localStorage.setItem("little-days.v1", raw);
  await new Promise((res, rej) => { const q = indexedDB.open("little-days-meta"); q.onsuccess = () => { const tx = q.result.transaction("kv", "readwrite"); tx.objectStore("kv").put(raw, "little-days.v1"); tx.oncomplete = () => { q.result.close(); res(); }; tx.onerror = () => rej(tx.error); }; q.onerror = () => rej(q.error); });
  stage = "written";
  setTimeout(() => location.reload(), 300);
  return { seeded: true, media: Object.keys(ids).length };

})();
const result = await Promise.race([work.catch((e) => ({ error: String(e?.message || e), stage })), new Promise((r) => setTimeout(() => r({ timeout: true, stage }), 45000))]);
return JSON.stringify(result);
