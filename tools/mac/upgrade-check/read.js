// Upgrade check · read the synthetic journal back (old or new app, -LittleDaysCheck).
// Waits for the app to be on screen, then reports what the journal holds
// (counted the same way in both versions) and whether every media file is readable.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 100 && !document.querySelector(".hero, #navigation"); i++) await wait(200);
await wait(2500);
const raw = await new Promise((res) => { const q = indexedDB.open("little-days-meta"); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("little-days.v1"); g.onsuccess = () => { res(g.result); q.result.close(); }; g.onerror = () => res(null); }; q.onerror = () => res(null); });
const s = JSON.parse(raw || "null");
if (!s) return JSON.stringify({ error: "no journal in IndexedDB" });
const refs = new Set();
JSON.stringify(s).replace(/media:([A-Za-z0-9-]{8,64})/g, (_, id) => refs.add(id));
const readable = await new Promise((res) => { const q = indexedDB.open("little-days-media"); q.onsuccess = () => { const st = q.result.transaction("media").objectStore("media"); let ok = 0, pending = refs.size; if (!pending) res(0); for (const id of refs) { const g = st.get(id); g.onsuccess = () => { const r = g.result; const n = r?.bytes?.byteLength ?? r?.blob?.size ?? 0; if (n > 0) ok++; if (--pending === 0) res(ok); }; } }; q.onerror = () => res(-1); });
const own = s.entries.filter((e) => e.isDemo !== true);
const up = own.filter((e) => e.id.startsWith("up-"));
const pages = up.reduce((n, e) => n + (e.moments || []).length, 0);
const kvKeys = await new Promise((res) => { const q = indexedDB.open("little-days-meta"); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").getAllKeys(); g.onsuccess = () => { res(g.result); q.result.close(); }; }; q.onerror = () => res([]); });
// 写一句 drafts: the old single key (0.3.0 (9)) or the list (V10.109 on).
const legacyJot = JSON.parse(localStorage.getItem("little-days.jot") || "null");
const jotList = JSON.parse(localStorage.getItem("little-days.jot-drafts") || "null");
const jot = legacyJot || jotList?.[0] || null;
const jotIds = jot ? [jot.voice?.mediaId, ...(jot.photos || []).map((p) => String(p.reference || "").replace(/^media:/, ""))].filter(Boolean) : [];
const jotReadable = await new Promise((res) => { const q = indexedDB.open("little-days-media"); q.onsuccess = () => { const st = q.result.transaction("media").objectStore("media"); let ok = 0, pending = jotIds.length; if (!pending) res(0); for (const id of jotIds) { const g = st.get(id); g.onsuccess = () => { const r = g.result; if ((r?.bytes?.byteLength ?? r?.blob?.size ?? 0) > 0) ok++; if (--pending === 0) res(ok); }; } }; q.onerror = () => res(-1); });
const text = [...document.querySelectorAll("#app")].map((e) => e.innerText).join(" ");
// (13) → (14): the shelf's order, custom page order, every page's journal,
// hand-placed layers exactly as they were, Recently Deleted, settings.
const upAll = own.filter((e) => String(e.id).startsWith("up-"));
const layoutSig = upAll.flatMap((e) => (e.moments || []).map((m) => `${m.id}:${(m.layers || []).map((l) => [l.id, l.x, l.y, l.w, l.h, l.rotation, l.scale].join(",")).join(";")}`)).sort().join("|");
let sigHash = 0;
for (const ch of layoutSig) sigHash = (sigHash * 31 + ch.charCodeAt(0)) | 0;
const trash = s.trash || [];
return JSON.stringify({
  shelfOrder: s.books.map((b) => b.id).filter((id) => id.startsWith("up-")),
  customOrder: (s.books.find((b) => b.id === "up-book2")?.customOrder || []).join(","),
  pageBooks: upAll.flatMap((e) => (e.moments || []).map((m) => `${m.id}>${m.bookId || e.bookId}`)).sort().join(","),
  layoutHash: sigHash,
  trash: trash.map((t) => `${t.kind}:${(t.pages || []).map((p) => p.momentId || p.moment?.id || "").join("+")}`).join(","),
  trashBack: upAll.some((e) => (e.moments || []).some((m) => m.id === "u9")),
  settings: ["little-days.hide-today", "little-days.reader-controls", "little-days.language"].map((k) => localStorage.getItem(k)).join(","),
  books: s.books.map((b) => b.title).sort(),
  coverRef: s.books.find((b) => b.id === "up-book")?.coverImage || "",
  days: up.map((e) => e.date).sort(),
  pages,
  bodies: up.flatMap((e) => e.moments.map((m) => m.body)).sort(),
  draft: s.drafts?.["2026-11-13"]?.moments?.[0]?.body || "",
  jotWhere: legacyJot ? "little-days.jot" : jotList ? "little-days.jot-drafts" : "none",
  jotDrafts: jotList ? jotList.length : null,
  jotText: jot?.text || "",
  jotPrompt: jot?.prompt?.text || "",
  jotBook: jot?.book || "",
  jotAt: jot?.at || "",
  jotFiles: jotIds.length,
  jotFilesReadable: jotReadable,
  homeContinue: Boolean(document.querySelector(".home-drafts")),
  plan: s.plans?.["2026-11-12"]?.[0]?.text || "",
  habit: (s.habits || []).some((h) => h.id === "up-habit"),
  check: (s.checks || []).find((c) => c.habitId === "up-habit")?.note || "",
  keeper: s.keeper?.name || "",
  mediaRefs: refs.size,
  mediaReadable: readable,
  schemaVersion: s.schemaVersion,
  snapshotKeys: kvKeys.filter((k) => String(k).includes(".snap.")).length,
  restoreRecord: localStorage.getItem("little-days.restore-journal"),
  rescueShown: Boolean(document.querySelector(".rescue-panel")),
  appTitleHasLittleDays: /Little Days/.test(document.title + " " + text),
  title: document.title,
});
