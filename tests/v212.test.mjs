// V10.106 · Live or still when picking photos — the remembered choice
// (Public/js/live-photo.mjs). Synthetic, no browser.
import test from "node:test";
import assert from "node:assert/strict";

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const Live = await import("../Public/js/live-photo.mjs");

test("by default the person is asked", () => {
  store.clear();
  assert.equal(Live.liveImportPref(), "ask");
});

test("live / still are remembered; ask forgets; anything else reads as ask", () => {
  store.clear();
  Live.setLiveImportPref("still");
  assert.equal(store.get(Live.LIVE_IMPORT_KEY), "still");
  assert.equal(Live.liveImportPref(), "still");
  Live.setLiveImportPref("live");
  assert.equal(Live.liveImportPref(), "live");
  Live.setLiveImportPref("ask");
  assert.equal(store.has(Live.LIVE_IMPORT_KEY), false);
  store.set(Live.LIVE_IMPORT_KEY, "sometimes");
  assert.equal(Live.liveImportPref(), "ask");
  Live.setLiveImportPref("sometimes");
  assert.equal(store.has(Live.LIVE_IMPORT_KEY), false);
});

test("only an all-Live or all-still choice can be remembered", () => {
  assert.equal(Live.rememberedChoice([true, true]), "live");
  assert.equal(Live.rememberedChoice([false]), "still");
  assert.equal(Live.rememberedChoice([true, false]), "");
  assert.equal(Live.rememberedChoice([]), "");
});

test("the key is separate from the reader's Live Photo settings", () => {
  assert.equal(Live.LIVE_IMPORT_KEY, "little-days.live-import");
  assert.notEqual(Live.LIVE_IMPORT_KEY, Live.LIVE_AUTO_KEY);
  assert.notEqual(Live.LIVE_IMPORT_KEY, Live.LIVE_SOUND_KEY);
});
