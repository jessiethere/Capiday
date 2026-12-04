// V2 · Behind the Moments (回忆背后的故事) — "Memory Interview" inside.
// Photos say what happened; the person's own words and voice say why it
// mattered. Nothing here asks for a story: a book with no words is complete.
//
// A story is a record on its book (`book.stories`), at one of three levels,
// all optional and independent:
//   moment — one page (its photos / video), by the page's id
//   day    — one day of the book, by its date
//   book   — the whole trip / event
// Each has words, voice recordings, or both. A thought added later is a NEW
// story (Later Reflections): the first one is never overwritten. Three dates
// are kept apart: experienceDate (what it is about), createdAt (when it was
// recorded), editedAt (last change).
//
// How it shows in the book (the app makes real pages, so the Reader, Auto
// Play, thumbnails, the page manager and the PDF all see them):
//   · a short line for a moment (no recording) → under that page's photos;
//   · anything else → story page(s): right after the moment, at the start or
//     end of the day, or as the book's opening (序言) / closing (后记) pages.
//   Long words run over several pages (never smaller type, never cut).
// Pure: no DOM, no storage.
import { textUnits } from "./scrapbook-layout.mjs";

export const SCOPES = ["moment", "day", "book"];
export const PLACES = ["open", "end"];
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const MAX_TEXT = 20000;

export function newStory({ id, scope, date = "", momentId = "", place = "open", text = "", audio = [], prompt = "", experienceDate = "", now = new Date() } = {}) {
  const at = (now instanceof Date ? now : new Date(now)).toISOString();
  return cleanStory({ id, scope, date, momentId, place, text, audio, prompt, experienceDate, createdAt: at, editedAt: at });
}
// Known fields with valid values only (an unknown or broken story is dropped).
export function cleanStory(s) {
  if (!s || typeof s !== "object" || !s.id || !SCOPES.includes(s.scope)) return null;
  const out = { id: String(s.id), scope: s.scope };
  if (s.scope !== "book" && ISO.test(s.date || "")) out.date = s.date;
  if (s.scope === "moment") {
    if (!s.momentId) return null;
    out.momentId = String(s.momentId);
  }
  if (s.scope === "day" && !out.date) return null;
  out.place = PLACES.includes(s.place) ? s.place : "open";
  out.text = String(s.text || "").slice(0, MAX_TEXT);
  out.audio = (Array.isArray(s.audio) ? s.audio : [])
    .filter((a) => a && a.id && /^media:/.test(a.source || ""))
    .map((a) => ({ id: String(a.id), source: a.source, name: String(a.name || ""), mime: String(a.mime || ""), duration: Number(a.duration) || 0, recordedAt: a.recordedAt || "" }));
  if (s.prompt) out.prompt = String(s.prompt).slice(0, 200);
  if (ISO.test(s.experienceDate || "")) out.experienceDate = s.experienceDate;
  out.createdAt = s.createdAt || new Date(0).toISOString();
  out.editedAt = s.editedAt || out.createdAt;
  return out;
}
export const hasContent = (s) => Boolean(String(s?.text || "").trim() || s?.audio?.length);
// The stories at one place, oldest first (the order they were written).
export function storiesAt(book, { scope, date = "", momentId = "", place = "" } = {}) {
  return (book?.stories || [])
    .filter((s) => s.scope === scope && (scope !== "moment" || s.momentId === momentId) && (scope !== "day" || s.date === date) && (!place || s.place === place))
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
}
// A line short enough to sit under a page's photos (one or two lines).
export const SHORT_UNITS = 46;
export function isShortLine(story) {
  const text = String(story?.text || "").trim();
  return Boolean(text) && !story.audio?.length && !text.includes("\n") && textUnits(text) <= SHORT_UNITS;
}

// ---------- pages ----------
// The words a story page can hold. Sizes are in the app's text units (the
// same as a page title): 9:16 pages hold more lines than 4:5 ones.
export const STORY_SIZE = 13;
const LINE_H = (size, tall) => (size * 3.375 * 1.55 * (tall ? 1350 / 1920 : 1)) / 13.5; // % of the page height
const PER_LINE = (size, width) => Math.max(1, (width * 10.8) / (size * 3.375));
export const STORY_BOX = Object.freeze({ top: 11, bottom: 88, width: 82 });
export function capacity(tall = true, size = STORY_SIZE, box = STORY_BOX) {
  const lines = Math.floor((box.bottom - box.top) / LINE_H(size, tall)) - 1; // one line to spare
  return { lines, perLine: PER_LINE(size, box.width) };
}
// Lines a paragraph takes (an empty line counts as one).
const linesOf = (para, perLine) => Math.max(1, Math.ceil(textUnits(para) / perLine));
// Split words into page-sized parts: whole paragraphs where they fit, else at
// a sentence end, else at a word / character — never mid-word in English.
export function paginate(text, { tall = true, size = STORY_SIZE, reserve = 0 } = {}) {
  const { lines, perLine } = capacity(tall, size);
  const room = Math.max(4, lines);
  const paras = String(text || "").replace(/\r/g, "").split("\n");
  const parts = [];
  let page = [];
  let used = 0;
  const flush = () => {
    if (page.length) parts.push(page.join("\n").replace(/^\n+|\n+$/g, ""));
    page = [];
    used = 0;
  };
  const pieces = (para) => {
    // A paragraph longer than a page: at sentence ends (。！？.!?), else words.
    const sentences = para.match(/[^。！？!?.]+[。！？!?.]*[”"’']?\s*/g) || [para];
    const out = [];
    let cur = "";
    for (const s of sentences) {
      if (linesOf(cur + s, perLine) <= room) cur += s;
      else {
        if (cur) out.push(cur);
        if (linesOf(s, perLine) <= room) cur = s;
        else {
          // One very long sentence: by words (or characters for CJK).
          const bits = /\s/.test(s) ? s.split(/(?<=\s)/) : [...s];
          cur = "";
          for (const b of bits) {
            if (linesOf(cur + b, perLine) > room && cur) {
              out.push(cur);
              cur = "";
            }
            cur += b;
          }
        }
      }
    }
    if (cur) out.push(cur);
    return out.map((x) => x.trim()).filter(Boolean);
  };
  for (const para of paras) {
    const need = linesOf(para, perLine);
    if (used + need <= room) {
      page.push(para);
      used += need;
      continue;
    }
    if (need <= room) {
      flush();
      page.push(para);
      used = need;
      continue;
    }
    for (const bit of pieces(para)) {
      const n = linesOf(bit, perLine);
      if (used + n > room) flush();
      page.push(bit);
      used += n;
    }
  }
  flush();
  const out = parts.filter((p) => p.trim());
  // The last part also holds the recordings: if they do not fit under it, they get a page.
  if (reserve && out.length) {
    const last = out[out.length - 1];
    const usedLast = last.split("\n").reduce((n, p) => n + linesOf(p, perLine), 0);
    if (usedLast + reserve > room) out.push("");
  }
  return out.length ? out : [""];
}
// The small heading of a story page, in the book's own words.
export function headingOf(story, lang = "zh", dayLabel = "") {
  const zh = lang !== "en";
  if (story.scope === "book") return story.place === "end" ? (zh ? "后记" : "Afterword") : zh ? "写在前面" : "Before we begin";
  if (story.scope === "day") return `${dayLabel}${dayLabel ? " · " : ""}${story.place === "end" ? (zh ? "这一天的感想" : "Thinking back on the day") : zh ? "这一天" : "The day"}`;
  return zh ? "关于这一刻" : "About this moment";
}
// "写于 2026年12月3日" / "Written Dec 3, 2026" — when the words were really written.
export function writtenLine(story, lang = "zh") {
  const d = new Date(story.createdAt);
  if (Number.isNaN(d.getTime())) return "";
  if (lang === "en") return `Written ${d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`;
  return `写于 ${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}
// The layers of one story page (words only; the app adds the recordings).
// Every layer carries the story's id, so a page knows whose words it holds.
export function storyPageLayers(story, part, parts, { tall = true, lang = "zh", dayLabel = "", ink = "#2B2622", muted = "#8A8072", font = "hei", makeId = () => Math.random().toString(36).slice(2) } = {}) {
  const words = parts[part] || "";
  const box = STORY_BOX;
  const layers = [];
  const base = { kind: "text", scale: 1, rotation: 0, gen: true, storyId: story.id, storyPart: part };
  layers.push({ ...base, id: makeId(), storyRole: "head", weight: 600, spacing: 0.8, align: "left", color: muted, text: `${headingOf(story, lang, dayLabel)}${parts.length > 1 ? `  ${part + 1}/${parts.length}` : ""}`, fontId: "hei", fontSize: 6.5, x: 2.5 + 41, y: 5, w: 82 });
  if (words) {
    const { perLine } = capacity(tall);
    const lines = words.split("\n").reduce((n, p) => n + linesOf(p, perLine), 0);
    const h = lines * LINE_H(STORY_SIZE, tall);
    layers.push({ ...base, id: makeId(), storyRole: "words", weight: 400, spacing: 0, lineHeight: 1.55, align: "left", color: ink, text: words, fontId: font, fontSize: STORY_SIZE, x: 50, y: Math.round((box.top + h / 2) * 100) / 100, w: box.width });
  }
  if (part === parts.length - 1) {
    const line = writtenLine(story, lang);
    if (line) layers.push({ ...base, id: makeId(), storyRole: "written", weight: 500, spacing: 0.4, align: "right", color: muted, text: line, fontId: "hei", fontSize: 5.5, x: 50, y: 95.5, w: 82 });
  }
  return layers;
}
// Where the words of the last part end (% of the page height), for the recordings under them.
export function wordsBottom(parts, part, tall = true) {
  const words = parts[part] || "";
  if (!words) return STORY_BOX.top;
  const { perLine } = capacity(tall);
  const lines = words.split("\n").reduce((n, p) => n + linesOf(p, perLine), 0);
  return STORY_BOX.top + lines * LINE_H(STORY_SIZE, tall);
}

// ---------- 给我一点灵感 (only when asked; one question at a time) ----------
export const PROMPTS = {
  moment: {
    zh: ["为什么你想留下这个瞬间？", "当时有什么让你特别开心的事情？", "这张照片背后有什么小故事？", "按下快门的那一刻，你在想什么？", "这一刻，谁在你身边？"],
    en: ["Why did you want to keep this moment?", "What made you especially happy right then?", "Is there a small story behind this photo?", "What were you thinking when you took it?", "Who was with you in this moment?"],
  },
  day: {
    zh: ["这一天有什么事情，是照片没有拍下来的？", "今天最值得记住的是什么？", "有没有什么出乎意料的小事？", "这一天是怎么开始，又是怎么结束的？", "如果只用一句话形容这一天？"],
    en: ["What happened today that the photos didn't catch?", "What is most worth remembering about today?", "Was there a small surprise?", "How did the day begin, and how did it end?", "If this day were one sentence, what would it be?"],
  },
  book: {
    zh: ["如果一年后再翻开这本书，你最想记住什么？", "这段经历对你意味着什么？", "有没有什么想留给未来自己的话？", "这段时间里，你有什么改变？", "最想感谢谁？"],
    en: ["A year from now, what do you most want to remember?", "What did this time mean to you?", "Anything you'd like to say to your future self?", "Did something change in you along the way?", "Who would you most like to thank?"],
  },
};
export function promptAt(scope, lang = "zh", index = 0) {
  const list = PROMPTS[scope]?.[lang === "en" ? "en" : "zh"] || [];
  return list.length ? list[((index % list.length) + list.length) % list.length] : "";
}
