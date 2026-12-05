let messages = {},
  language = "zh-CN",
  storage;
export function configureI18n(dictionary, preferences) {
  messages = dictionary;
  storage = preferences;
  language =
    preferences.getItem("little-days.language") === "en" ? "en" : "zh-CN";
}
export function locale() {
  return language === "en" ? "en-US" : "zh-CN";
}
export function languageCode() {
  return language;
}
// QA r2 (CAP-108): English with a count of one says "1 page", not "1 pages"
// (for the nouns the App counts; Chinese has no plural).
const SINGULAR = /(^|[^\d.,])1 (page|photo|video|day|journal|book|draft|item|clip|cover|memor(?:y|ies)|story|stories|note|voice note|recording|sticker|habit|check-in|record|time|file)s?\b/g;
const one = (noun) => (noun === "memories" || noun === "memory" ? "memory" : noun === "stories" ? "story" : noun);
export function t(key, values = {}) {
  let value = messages[key]?.[language === "en" ? "en" : "zh"] ?? key;
  for (const [name, replacement] of Object.entries(values))
    value = value.split(`{${name}}`).join(String(replacement));
  if (language === "en" && Object.values(values).some((v) => v === 1 || v === "1")) value = value.replace(SINGULAR, (_, before, noun) => `${before}1 ${one(noun)}`);
  return value;
}
// Built-in labels (sample habit themes, book categories) are shown in the
// interface language; anything a person typed has no key and stays as is.
export function presetLabel(kind, value) {
  const key = `${kind}.${value}`;
  return messages[key] ? t(key) : value;
}
export function setLanguage(next) {
  if (!["zh-CN", "en"].includes(next)) throw new Error("Unsupported language");
  storage.setItem("little-days.language", next);
  language = next;
  document.documentElement.lang = next;
}
