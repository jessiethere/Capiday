// V2 · The recorder for Behind the Moments (回忆背后的故事): start, pause,
// resume, stop, listen, record again — then the app saves the take.
// A voice is a memory in itself, so the take is kept in memory until it is
// saved (a failed save can be tried again) and nothing is ever recorded
// without a visible "recording" state:
//   idle → starting (the microphone is opening) → recording ⇄ paused → stopped
// Errors: "unsupported", "denied" (microphone permission), "failed".
// Going to the background (another app, a call, the lock button) pauses the
// take instead of losing it ("interrupted" says so).
import { importBytes } from "./media-limits.mjs";

export const MAX_SECONDS = 20 * 60;
const MAX_BYTES = importBytes("storyRecording"); // CAP-302: js/media-limits.mjs

export class StoryRecorder {
  constructor({ mime = "", onChange = () => {}, setSession = () => {} } = {}) {
    this.mime = mime;
    this.onChange = onChange;
    this.setSession = setSession;
    this.state = "idle";
    this.seconds = 0;
    this.level = 0;
    this.error = "";
    this.interrupted = false;
    this.blob = null;
    this.url = "";
    this._chunks = [];
    this._bytes = 0;
    this._onHidden = () => {
      if (document.visibilityState === "hidden" && this.state === "recording") {
        this.interrupted = true;
        this.pause();
      }
    };
  }
  _emit() {
    try {
      this.onChange(this);
    } catch {}
  }
  get busy() {
    return ["starting", "recording", "paused"].includes(this.state);
  }
  async start() {
    if (this.busy) return;
    this.discard();
    if (!globalThis.navigator?.mediaDevices?.getUserMedia || !globalThis.MediaRecorder) {
      this.state = "idle";
      this.error = "unsupported";
      return this._emit();
    }
    this.state = "starting";
    this.error = "";
    this.interrupted = false;
    this._emit();
    try {
      this.setSession("play-and-record");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false } });
      this._stream = stream;
      const rec = new MediaRecorder(stream, this.mime ? { mimeType: this.mime } : {});
      this._rec = rec;
      this._chunks = [];
      this._bytes = 0;
      rec.ondataavailable = (event) => {
        if (!event.data?.size) return;
        this._chunks.push(event.data);
        this._bytes += event.data.size;
        if (this._bytes > MAX_BYTES && rec.state !== "inactive") this.stop();
      };
      rec.onerror = () => {
        this.error = "failed";
        if (rec.state !== "inactive") rec.stop();
      };
      this._stopped = new Promise((done) => (rec.onstop = done));
      rec.start(500);
      this._runStart = Date.now();
      this._elapsed = 0;
      this.state = "recording";
      this._meter(stream);
      this._tick = setInterval(() => {
        if (this.state !== "recording") return;
        this.seconds = Math.floor((this._elapsed + Date.now() - this._runStart) / 1000);
        if (this.seconds >= MAX_SECONDS) this.stop();
        this._emit();
      }, 250);
      document.addEventListener("visibilitychange", this._onHidden);
      this._emit();
    } catch (error) {
      this._release();
      this.state = "idle";
      this.error = error?.name === "NotAllowedError" || error?.name === "SecurityError" ? "denied" : "failed";
      this._emit();
    }
  }
  pause() {
    if (this.state !== "recording" || !this._rec) return;
    try {
      this._rec.pause();
    } catch {
      return;
    }
    this._elapsed += Date.now() - this._runStart;
    this.state = "paused";
    this._emit();
  }
  resume() {
    if (this.state !== "paused" || !this._rec) return;
    try {
      this._rec.resume();
    } catch {
      return;
    }
    this._runStart = Date.now();
    this.interrupted = false;
    this.state = "recording";
    this._emit();
  }
  async stop() {
    if (!this._rec || !["recording", "paused"].includes(this.state)) return this.blob;
    if (this.state === "recording") this._elapsed += Date.now() - this._runStart;
    this.seconds = Math.max(1, Math.round(this._elapsed / 1000));
    this.state = "saving";
    this._emit();
    const rec = this._rec;
    if (rec.state !== "inactive") rec.stop();
    await this._stopped;
    const blob = new Blob(this._chunks, { type: rec.mimeType || this.mime || "audio/mp4" });
    this._release();
    if (!blob.size) {
      this.state = "idle";
      this.error = "failed";
      this._emit();
      return null;
    }
    this.blob = blob;
    this.url = URL.createObjectURL(blob);
    this.state = "stopped";
    this._emit();
    return blob;
  }
  // Throw the take away (record again / cancel).
  discard() {
    if (this._rec && this._rec.state !== "inactive") {
      try {
        this._rec.stop();
      } catch {}
    }
    this._release();
    if (this.url) URL.revokeObjectURL(this.url);
    this.blob = null;
    this.url = "";
    this.seconds = 0;
    this.level = 0;
    this.state = "idle";
  }
  _meter(stream) {
    try {
      const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Ctx) return;
      this._ctx = new Ctx();
      const analyser = this._ctx.createAnalyser();
      analyser.fftSize = 512;
      this._ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      this._level = setInterval(() => {
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
        this.level = this.state === "recording" ? Math.min(1, peak / 64) : 0;
      }, 90);
    } catch {}
  }
  _release() {
    clearInterval(this._tick);
    clearInterval(this._level);
    document.removeEventListener("visibilitychange", this._onHidden);
    this._stream?.getTracks().forEach((track) => track.stop());
    this._stream = null;
    this._rec = null;
    this._ctx?.close?.().catch?.(() => {});
    this._ctx = null;
    this.setSession("playback");
  }
}
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
