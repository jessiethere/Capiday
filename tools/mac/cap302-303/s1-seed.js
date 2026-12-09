// CAP-302/303 Simulator check · step 1 (Debug app, -LittleDaysCheck), a new
// install: (a) the iCloud backups already there are offered (CAP-303);
// (b) a synthetic, playable __MIB__ MiB video goes into the app's own media
// store with a page using it (what Multi-day Import keeps), then a reload.
let stage = "start";
const work = (async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 150 && !document.querySelector(".hero, #navigation"); i++) await wait(200);
  stage = "app on screen";
  let offer = "";
  // Up to a minute: a first start on a new Simulator is slow, and the App asks
// iCloud again while it is not ready (CAP-303).
const offerT0 = performance.now();
for (let i = 0; i < 240 && !offer; i++) {
    await wait(250);
    offer = document.querySelector("#choose-dialog[open] .icloud-first-sheet")?.innerText || "";
  }
  document.querySelector('[data-action="icloud-first-skip"]')?.click();
  stage = "offer: " + Boolean(offer);
  const t0 = Date.now();
  const blob = await (await fetch("__URL__")).blob();
  const bytes = await blob.arrayBuffer();
  const sha = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
  stage = "fetched " + blob.size;
  const { MediaStore } = await import("./js/media.mjs");
  const m = new MediaStore();
  const id = await m.put(new Blob([bytes], { type: "video/mp4" }), { kind: "video", name: "合成视频 __MIB__ MiB", duration: 9 }, "");
  stage = "stored";
  let s = JSON.parse(localStorage.getItem("little-days.v1") || "null");
  if (!s) {
    const seed = await (await fetch("shared/seed.json")).json();
    s = { ...seed, books: seed.books.slice(0, 1), journals: [], entries: [], drafts: {}, habits: [], checks: [] };
    delete s.sampleDays;
  }
  const base = s.books[0];
  s.books = [...s.books.filter((b) => b.id !== "cap-book"), { ...base, id: "cap-book", title: "大视频测试（合成）", category: base.category || "daily" }];
  s.entries = [...s.entries.filter((e) => e.id !== "cap-day"), { id: "cap-day", date: "2026-11-03", bookId: "cap-book", title: "", body: "", photo: "", mood: "", isDemo: false, layers: [], media: [], moments: [{ id: "cap-m1", time: "10:00", title: "合成的大视频", body: "", tags: [], bookId: "cap-book", layers: [{ id: "cap-l1", kind: "video", clipId: "cap-c1", text: "合成视频", x: 50, y: 50, w: 80, h: 45, rotation: 0, scale: 1 }], media: [{ id: "cap-c1", kind: "video", name: "合成视频", mime: "video/mp4", duration: 9, source: "media:" + id }] }] }];
  const raw = JSON.stringify(s);
  localStorage.setItem("little-days.v1", raw);
  await new Promise((res) => { const q = indexedDB.open("little-days-meta"); q.onsuccess = () => { const tx = q.result.transaction("kv", "readwrite"); tx.objectStore("kv").put(raw, "little-days.v1"); tx.oncomplete = () => { q.result.close(); res(); }; }; });
  setTimeout(() => location.reload(), 300);
  return { offerAfterS: offer ? Math.round((performance.now() - offerT0) / 100) / 10 : null, events: offer ? undefined : JSON.parse(localStorage.getItem("little-days.events") || "[]").map((e) => e.e).slice(-10), offer: offer.replace(/\s+/g, " ").slice(0, 200), size: blob.size, sha, id, ms: Date.now() - t0 };
})();
return JSON.stringify(await Promise.race([work, new Promise((r) => setTimeout(() => r({ timeout: stage }), 240000))]));
