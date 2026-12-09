// CAP-303 · Founder decision B · Simulator check: make __N__ backups with
// 现在备份 (the app's own button), one "minute" apart (the page's clock is
// moved on a minute each time, so each file gets its own name), then ask the
// app for its status (which also tidies this install's own backups).
// With __LINEAGE__ = "restore" first tells the app a restore happened.
// Synthetic data only.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 150 && !document.querySelector(".hero, #navigation"); i++) await wait(200);
// The home page shows before app.js has finished running: wait until it has
// (it sets window.capidayICloudReply near the end), else the hooks set here
// would be replaced.
for (let i = 0; i < 150; i++) {
  const d = Object.getOwnPropertyDescriptor(window, "capidayICloudReply");
  if (d && String(d.value).includes("icloudWaits")) break;
  await wait(200);
}
await wait(2500);
document.querySelector('[data-action="icloud-first-skip"]')?.click();
await wait(300);
document.querySelector("#choose-dialog[open]") && document.querySelector('[data-action="choose-close"]')?.click();
// something of one's own (else no backup is made)
let s = JSON.parse(localStorage.getItem("little-days.v1") || "null");
if (!s) {
  // a new install keeps its journal in IndexedDB only, until it changes
  const seed = await (await fetch("shared/seed.json")).json();
  s = { ...seed, books: seed.books.slice(0, 1), journals: [], entries: [], drafts: {}, habits: [], checks: [] };
  delete s.sampleDays;
}
if (!(s.entries || []).some((e) => e.id === "b-day")) {
  const book = s.books[0];
  s.entries = [...(s.entries || []), { id: "b-day", date: "2026-12-01", bookId: book.id, title: "", body: "", photo: "", mood: "", isDemo: false, layers: [], media: [], moments: [{ id: "b-m1", time: "09:00", title: "合成的一页（CAP-303 B）", body: "", tags: [], bookId: book.id, layers: [], media: [] }] }];
  const raw = JSON.stringify(s);
  localStorage.setItem("little-days.v1", raw);
  await new Promise((res) => { const q = indexedDB.open("little-days-meta"); q.onsuccess = () => { const tx = q.result.transaction("kv", "readwrite"); tx.objectStore("kv").put(raw, "little-days.v1"); tx.oncomplete = () => { q.result.close(); res(); }; }; });
  location.reload();
  return JSON.stringify({ seeded: true });
}
const ask = (cmd, extra = {}) => new Promise((res) => {
  const id = "chk-" + Math.random();
  const prev = window.capidayICloudReply;
  window.capidayICloudReply = (r) => { if (r?.id === id) { window.capidayICloudReply = prev; res(r); } else prev?.(r); };
  window.webkit.messageHandlers.capidayICloud.postMessage({ cmd, id, ...extra });
  setTimeout(() => res({ timeout: true }), 15000);
});
const out = { made: [] };
if ("__LINEAGE__") out.lineage = await ask("lineage", { reason: "__LINEAGE__" });
const Real = Date;
let shift = __SHIFT__ * 60000;
class Shifted extends Real {
  constructor(...a) { if (a.length) super(...a); else super(Real.now() + shift); }
  static now() { return Real.now() + shift; }
}
window.Date = Shifted;
document.querySelector(".settings-gear")?.click();
for (let i = 0; i < 50 && !document.querySelector('[data-action="icloud-now"]'); i++) await wait(200);
for (let n = 0; n < __N__; n++) {
  shift += 60000;
  localStorage.removeItem("little-days.icloud-state");
  document.querySelector('[data-action="icloud-now"]')?.click();
  let st = null;
  for (let i = 0; i < 240; i++) {
    await wait(250);
    st = JSON.parse(localStorage.getItem("little-days.icloud-state") || "null");
    if (st && st.state !== "working") break;
  }
  out.made.push((st?.state || "?") + ":" + (JSON.parse(localStorage.getItem("little-days.icloud-last") || "null")?.name || ""));
  await wait(1200); // the file's own modification time moves on too
}
window.Date = Real;
const status = await ask("status");
out.own = status.own;
out.folder = (status.backups || []).map((b) => b.name).sort();
return JSON.stringify(out);
