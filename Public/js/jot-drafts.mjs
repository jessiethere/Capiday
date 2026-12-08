// V10.109 · 写一句 drafts — several unfinished records on this device.
//
// Until V10.108 there was one draft (localStorage "little-days.jot"): a new
// 每日一问 went into it, whatever it held. Now every record started on the
// 写一句 page is its own draft, kept until 保存 (it becomes a page in a
// journal), 不要了 (it goes to 最近删除) or 到手帐工作室里继续.
//
// Data: localStorage "little-days.jot-drafts" = [draft], newest edit first.
//   draft = { id, from, date, prompt: { id, text } | null, text,
//             voice: { mediaId, name, mime, size, duration } | null,
//             photos: [{ reference: "media:…", name, aspect, time, timeSource, live? }],
//             video: { mediaId, name, mime, size, duration, width, height, poster } | null
//               (round 10, phase C: one video from the form; absent before),
//             book, at (last edit, ISO), created (ISO) }
// The old single draft is carried over once (copied in, then its key goes
// only after the list was written and read back). Drafts are not part of the
// journal: no count, Calendar or book sees them. Their photo and sound files
// are kept (the app never removes a file a draft names).
export const DRAFTS_KEY = "little-days.jot-drafts";
export const LEGACY_KEY = "little-days.jot";
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function hasContent(d) {
  return Boolean(d && (String(d.text || "").trim() || d.voice || d.photos?.length || d.video));
}
// One draft as it is kept (anything unknown is dropped; nothing is invented).
export function normalizeDraft(d, { makeId, today }) {
  if (!d || typeof d !== "object") return null;
  const at = typeof d.at === "string" && !Number.isNaN(Date.parse(d.at)) ? d.at : new Date().toISOString();
  return {
    id: typeof d.id === "string" && d.id ? d.id : makeId(),
    from: typeof d.from === "string" && d.from ? d.from : "free",
    date: DAY.test(d.date || "") ? d.date : today,
    prompt: d.prompt && d.prompt.id ? { id: String(d.prompt.id), text: String(d.prompt.text || "") } : null,
    text: String(d.text || ""),
    voice: d.voice && typeof d.voice.mediaId === "string" && d.voice.mediaId ? { ...d.voice } : null,
    photos: Array.isArray(d.photos) ? d.photos.filter((p) => p && typeof p.reference === "string").map((p) => ({ ...p })) : [],
    video: d.video && typeof d.video.mediaId === "string" && d.video.mediaId ? { ...d.video } : null,
    book: String(d.book || ""),
    at,
    created: typeof d.created === "string" && d.created ? d.created : at,
  };
}
const parse = (storage, key) => {
  try {
    return JSON.parse(storage.getItem(key) || "null");
  } catch {
    return null;
  }
};
export const byNewest = (a, b) => String(b.at).localeCompare(String(a.at));
// Every draft, newest edit first. The V10.80–V10.108 single draft is moved in.
export function readDrafts(storage, { makeId, today }) {
  const raw = parse(storage, DRAFTS_KEY);
  let list = (Array.isArray(raw) ? raw : []).map((d) => normalizeDraft(d, { makeId, today })).filter(hasContent);
  const legacy = parse(storage, LEGACY_KEY);
  if (legacy && typeof legacy === "object" && !Array.isArray(legacy)) {
    const old = normalizeDraft({ ...legacy, id: legacy.id || `jot-${Date.parse(legacy.at) || 0}` }, { makeId, today });
    if (old && hasContent(old) && !list.some((d) => d.id === old.id)) list.push(old);
    try {
      writeDrafts(storage, list);
      // Only once the list really holds it is the old key let go.
      const back = parse(storage, DRAFTS_KEY);
      if (!hasContent(old) || (Array.isArray(back) && back.some((d) => d?.id === old.id))) storage.removeItem(LEGACY_KEY);
    } catch {}
  }
  return list.sort(byNewest);
}
export function writeDrafts(storage, list) {
  const kept = list.filter(hasContent);
  if (kept.length) storage.setItem(DRAFTS_KEY, JSON.stringify(kept));
  else storage.removeItem(DRAFTS_KEY);
}
const signature = (d) => JSON.stringify([d.date, d.prompt, d.text, d.voice, d.photos, d.book, d.video || null]);
// Puts a draft in (or back); "last edited" only moves when something changed.
export function upsertDraft(list, draft, now = new Date().toISOString()) {
  const before = list.find((d) => d.id === draft.id);
  const at = before && signature(before) === signature(draft) ? before.at : now;
  const next = { ...draft, at, created: before?.created || draft.created || now };
  return [next, ...list.filter((d) => d.id !== draft.id)].sort(byNewest);
}
export function removeDraft(list, draftId) {
  return list.filter((d) => d.id !== draftId);
}
// The first line of the words (or nothing), how many photos, a voice note.
export function draftSummary(d) {
  const line = String(d?.text || "").trim().split(/\n/)[0].trim();
  return { line: line.length > 60 ? `${line.slice(0, 59)}…` : line, photos: d?.photos?.length || 0, voice: Boolean(d?.voice), prompt: d?.prompt?.text || "" };
}
// The files drafts name (ids without "media:"), so nothing removes them.
export function draftMediaIds(list) {
  const ids = new Set();
  for (const d of list || []) {
    if (d?.voice?.mediaId) ids.add(String(d.voice.mediaId));
    if (d?.video?.mediaId) ids.add(String(d.video.mediaId));
    if (typeof d?.video?.poster === "string" && d.video.poster.startsWith("media:")) ids.add(d.video.poster.slice(6));
    for (const p of d?.photos || []) {
      if (typeof p?.reference === "string" && p.reference.startsWith("media:")) ids.add(p.reference.slice(6));
      if (typeof p?.live?.video === "string" && p.live.video.startsWith("media:")) ids.add(p.live.video.slice(6));
    }
  }
  return ids;
}
