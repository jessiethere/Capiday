// CAP-302/303 Simulator check · step 3b: after the restore (the App opened the
// restored journal): the pages, and the video byte for byte (SHA-256) and playing.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 150 && !document.querySelector(".hero"); i++) await wait(200);
await wait(1500);
const s = JSON.parse(localStorage.getItem("little-days.v1") || "null");
const books = (s?.books || []).map((b) => b.title);
const pages = (s?.entries || []).flatMap((e) => (e.moments || []).map((m) => e.date + "|" + (m.title || "")));
const clip = s?.entries?.flatMap((e) => (e.moments || []).flatMap((m) => m.media || [])).find((c) => c.kind === "video");
const id = clip?.source?.replace(/^media:/, "");
const rec = await new Promise((r) => { const q = indexedDB.open("little-days-media"); q.onsuccess = () => { const g = q.result.transaction("media").objectStore("media").get(id); g.onsuccess = () => r(g.result); g.onerror = () => r(null); }; q.onerror = () => r(null); });
const bytes = rec?.bytes || (rec?.blob ? await rec.blob.arrayBuffer() : null);
const sha = bytes ? [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("") : "";
let play = {};
try {
  const v = document.createElement("video");
  v.muted = true; v.playsInline = true; v.setAttribute("playsinline", "");
  v.src = URL.createObjectURL(new Blob([bytes], { type: rec.mime || "video/mp4" }));
  document.body.append(v);
  await v.play();
  await new Promise((r, j) => { const t = setTimeout(() => j(new Error("no progress")), 10000); v.ontimeupdate = () => v.currentTime > 0.4 && (clearTimeout(t), r()); });
  play = { ok: true, w: v.videoWidth, h: v.videoHeight, duration: Math.round(v.duration * 10) / 10 };
  v.remove();
} catch (e) {
  play = { ok: false, err: String(e?.message || e) };
}
const offerShown = Boolean(document.querySelector("#choose-dialog[open] .icloud-first-sheet"));
return JSON.stringify({ books, pages, size: bytes?.byteLength || 0, sha, play, offerShownAgain: offerShown });
