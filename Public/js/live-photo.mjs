// V10.104 · Live Photo — a photo with a moment of motion and sound.
//
// Data (a photo layer; older layers simply have no `live`):
//   layer.live = { video: "media:<id>", duration: 2.9, captured?: "…", on?: false }
// - `video` is the paired motion (the .mov the iPhone keeps with the still),
//   stored in the media store like any clip; the still stays `mediaRef`, so
//   every thumbnail, the PDF, cards and older app versions see a photo.
// - `on: false` = the person turned the motion off for this photo (the file
//   is kept, so it can be turned on again); missing = on.
// Playing: never on its own while scrolling. Long press (or the LIVE badge)
// plays it in place, inside the photo's own frame, crop and shape; letting
// go stops it. One at a time: a new one (or a page turn) stops the last.
// Reader Auto Play plays them once each when "Live Photo" is on there.

import { cropRect, rotatedSize, normalizeEdit, cssFilter, isIdentity } from "./photo-edit.mjs";

export const LIVE_AUTO_KEY = "little-days.live-auto";
export const LIVE_SOUND_KEY = "little-days.live-sound";

export function liveOf(layer) {
  const live = layer?.kind === "photo" && !layer.drawing ? layer.live : null;
  return live && typeof live === "object" && typeof live.video === "string" && live.video.startsWith("media:") ? live : null;
}
// Shown as a Live Photo (has motion and the person left it on).
export function liveShown(layer) {
  const live = liveOf(layer);
  return Boolean(live && live.on !== false);
}
// The `live` of a picked / imported item, as layer fields.
export function liveFields(item) {
  const live = item?.live;
  if (!live || typeof live.video !== "string" || !live.video.startsWith("media:")) return {};
  const out = { video: live.video };
  if (Number.isFinite(live.duration) && live.duration > 0) out.duration = Math.round(live.duration * 100) / 100;
  if (Number.isFinite(live.aspect) && live.aspect > 0) out.aspect = Math.round(live.aspect * 1000) / 1000;
  if (typeof live.captured === "string" && live.captured) out.captured = live.captured;
  if (live.on === false) out.on = false;
  return { live: out };
}
// A layer takes an item's photo: its motion comes along, or goes.
export function applyLive(layer, item) {
  const fields = liveFields(item);
  if (fields.live) layer.live = fields.live;
  else delete layer.live;
  return layer;
}

export function livePref(key) {
  try {
    return localStorage.getItem(key) !== "off";
  } catch {
    return true;
  }
}
export function setLivePref(key, on) {
  try {
    localStorage.setItem(key, on ? "on" : "off");
  } catch {}
}
// V10.106 · picking photos: a Live Photo comes in as Live (motion kept) or as
// a still photo only. "ask" (the default) asks after the photos are picked;
// "live" / "still" is the person's remembered choice (Settings can change it).
export const LIVE_IMPORT_KEY = "little-days.live-import";
const IMPORT_CHOICES = ["ask", "live", "still"];
export function liveImportPref() {
  try {
    const v = localStorage.getItem(LIVE_IMPORT_KEY);
    return IMPORT_CHOICES.includes(v) ? v : "ask";
  } catch {
    return "ask";
  }
}
export function setLiveImportPref(value) {
  try {
    if (value === "ask" || !IMPORT_CHOICES.includes(value)) localStorage.removeItem(LIVE_IMPORT_KEY);
    else localStorage.setItem(LIVE_IMPORT_KEY, value);
  } catch {}
}
// The choice to remember from a picked set: all Live → "live", all still →
// "still", a mix → nothing (ask again next time).
export function rememberedChoice(keep) {
  if (!keep.length) return "";
  if (keep.every(Boolean)) return "live";
  if (keep.every((k) => !k)) return "still";
  return "";
}

// The quiet LIVE mark (concentric circles + LIVE, like the Photos app's).
export function liveBadgeHTML(label = "LIVE", { button = false, layerId = "" } = {}) {
  const ring = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.2" class="fill"/><circle cx="8" cy="8" r="4.6"/><circle cx="8" cy="8" r="6.9" stroke-dasharray="1.2 1.6"/></svg>';
  return button
    ? `<button type="button" class="live-badge" data-action="live-play" data-layer="${layerId}" aria-label="${label}">${ring}<b>LIVE</b></button>`
    : `<span class="live-badge" aria-hidden="true">${ring}<b>LIVE</b></span>`;
}

// The data-* a live photo layer carries in the page (canvas.mjs), so a long
// press can play it without looking the layer up again.
export function liveAttrs(layer, esc = (v) => v) {
  const live = liveOf(layer);
  if (!live || live.on === false) return "";
  let extra = "";
  // An edited still (photo editor: crop to a ratio, turn, filter): the motion
  // shows the same part, turned the same way, with the same colours.
  if (layer.sourceRef && layer.edit && !isIdentity(layer.edit) && Number(live.aspect) > 0) {
    const e = normalizeEdit(layer.edit);
    const size = rotatedSize(Number(live.aspect) * 1000, 1000, e.rotate);
    const r = cropRect(size.width, size.height, e);
    const frac = [r.sx / size.width, r.sy / size.height, r.sw / size.width, r.sh / size.height].map((v) => Math.round(v * 10000) / 10000).join(",");
    extra = ` data-live-frac="${frac}"${e.rotate ? ` data-live-rotate="${e.rotate}"` : ""}${cssFilter(e) && cssFilter(e) !== "none" ? ` data-live-filter="${esc(cssFilter(e))}"` : ""}`;
  }
  return ` data-live="${esc(live.video)}"${extra}`;
}

// ---------- where the motion goes inside the frame ----------
// The still in the frame is an <img> with object-fit: cover, an
// object-position and a zoom (cropStyle). The motion is laid out the same
// way: a stage with the img's own transform; inside it, the picture's
// cover box; inside that, the motion — mapped through the photo editor's
// crop / turn when the still was edited (edit = layer.edit, rect from
// photo-edit cropRect), so what moves is the part the still shows.
export function motionBox({ cw, ch, nw, nh, posX = 50, posY = 50, frac = null, fit = "cover" }) {
  const a = nw / nh || 1;
  let w, h;
  if (fit === "contain" ? cw / ch < a : cw / ch > a) {
    w = cw;
    h = cw / a;
  } else {
    h = ch;
    w = ch * a;
  }
  const left = (cw - w) * (posX / 100),
    top = (ch - h) * (posY / 100);
  const f = frac || { x: 0, y: 0, w: 1, h: 1 };
  const fw = w / f.w,
    fh = h / f.h;
  return { left: left - f.x * fw, top: top - f.y * fh, width: fw, height: fh };
}

let current = null; // { video, host, stage, resolve, scope }
export function livePlaying() {
  return current ? current.host : null;
}
export function stopLive() {
  const c = current;
  if (!c) return;
  current = null;
  try {
    c.video.pause();
    c.video.removeAttribute("src");
    c.video.load();
  } catch {}
  c.stage.remove();
  c.host.classList.remove("live-on");
  c.release?.();
  c.resolve(c.ended);
}

// Plays a layer's motion in its frame. Resolves true when it played to the
// end, false when it was stopped (or could not play).
// opts: { url (the motion's object URL), sound, frac, rotate, filter, loop, release }
export function playLive(host, opts = {}) {
  stopLive();
  const crop = host?.querySelector(".photo-crop");
  const img = crop?.querySelector("img");
  if (!crop || !img || !opts.url) return Promise.resolve(false);
  return new Promise((resolve) => {
    const stage = document.createElement("span");
    stage.className = "live-stage";
    stage.setAttribute("aria-hidden", "true");
    // The img's own zoom (transform + origin) applies to the stage too.
    stage.style.transform = img.style.transform || "";
    stage.style.transformOrigin = img.style.transformOrigin || "";
    const frame = document.createElement("span");
    frame.className = "live-frame";
    const video = document.createElement("video");
    video.className = "live-motion";
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.preload = "auto";
    video.muted = !opts.sound;
    video.loop = Boolean(opts.loop);
    if (opts.filter) video.style.filter = opts.filter;
    const place = () => {
      const pos = (img.style.objectPosition || "50% 50%").split(" ").map((v) => parseFloat(v));
      // The picture's own box inside the frame (the whole frame on a page;
      // the shown picture in the photo wall viewer), and how it fills it.
      const fit = getComputedStyle(img).objectFit === "contain" ? "contain" : "cover";
      const box = motionBox({ cw: img.clientWidth || crop.clientWidth || 1, ch: img.clientHeight || crop.clientHeight || 1, nw: img.naturalWidth || 4, nh: img.naturalHeight || 3, posX: Number.isFinite(pos[0]) ? pos[0] : 50, posY: Number.isFinite(pos[1]) ? pos[1] : 50, frac: opts.frac, fit });
      const dx = img.offsetParent === crop ? img.offsetLeft : 0,
        dy = img.offsetParent === crop ? img.offsetTop : 0;
      Object.assign(frame.style, { left: `${box.left + dx}px`, top: `${box.top + dy}px`, width: `${box.width}px`, height: `${box.height}px` });
      const turned = Number(opts.rotate) % 180 !== 0;
      Object.assign(video.style, {
        width: `${turned ? box.height : box.width}px`,
        height: `${turned ? box.width : box.height}px`,
        transform: `translate(-50%, -50%)${opts.rotate ? ` rotate(${opts.rotate}deg)` : ""}`,
      });
    };
    place();
    frame.append(video);
    stage.append(frame);
    crop.append(stage);
    host.classList.add("live-on");
    const me = { video, host, stage, resolve, ended: false, release: opts.release };
    current = me;
    video.addEventListener("ended", () => {
      if (current !== me) return;
      me.ended = true;
      stopLive();
    });
    video.addEventListener("error", () => current === me && stopLive());
    // Shown only once it really moves (no black flash before the first frame).
    video.addEventListener("playing", () => current === me && stage.classList.add("moving"));
    video.src = opts.url;
    const started = video.play();
    if (started?.catch)
      started.catch(() => {
        // Sound not allowed here (a browser without a tap): silently, once.
        if (current !== me) return;
        if (!video.muted) {
          video.muted = true;
          video.play().catch(() => current === me && stopLive());
        } else stopLive();
      });
  });
}

// Long press on a live photo: play while held. `find(target)` returns the
// photo layer element that can play (or null); `start(el)` starts it.
// A press that moved (a drag) or ended early is left to the page as usual;
// after a long press the click that follows is swallowed (no zoom / select).
export function bindLongPress(root, { find, start, hold = 320, slop = 10 }) {
  let timer = 0,
    origin = null,
    active = null,
    swallow = false;
  const clear = () => {
    clearTimeout(timer);
    timer = 0;
    origin = null;
  };
  root.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button > 0) return;
      const el = find(event.target);
      swallow = false;
      if (!el) return;
      clear();
      origin = { x: event.clientX, y: event.clientY, id: event.pointerId };
      timer = setTimeout(() => {
        timer = 0;
        // The page may have been drawn again under the finger (Studio selects
        // the photo on touch): the photo there now.
        const now = el.isConnected ? el : origin && find(document.elementFromPoint(origin.x, origin.y));
        if (!now) return;
        active = now;
        swallow = true;
        start(now);
      }, hold);
    },
    true,
  );
  root.addEventListener(
    "pointermove",
    (event) => {
      if (!origin || event.pointerId !== origin.id) return;
      if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > slop) {
        clear();
        if (active) {
          active = null;
          stopLive();
        }
      }
    },
    true,
  );
  const end = () => {
    clear();
    if (active) {
      active = null;
      stopLive();
    }
  };
  root.addEventListener("pointerup", end, true);
  root.addEventListener("pointercancel", end, true);
  root.addEventListener(
    "click",
    (event) => {
      if (!swallow) return;
      swallow = false;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );
  // iOS: no "Save Image / Copy" sheet under the finger while it plays.
  root.addEventListener("contextmenu", (event) => find(event.target) && event.preventDefault(), true);
  return { isHolding: () => Boolean(active), heldRecently: () => swallow };
}
