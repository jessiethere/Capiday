// CAP-302 · Round 11 (2026-12-08): the one place the media size limits live.
// docs/MEDIA_LIMITS.md. Every "MB" in Capiday is a MiB (1024 × 1024 bytes);
// a file of exactly the limit is accepted (checks are `size > limit`).
//
// Rule (Founder, 2026-12-08): whatever the app accepts, it can back up and
// restore. So the restore limit for one file is never below the largest file
// any way in accepts (MAX_ACCEPTED_MEDIA_BYTES), and never below what Build
// 17 – 19 accepted (200 MiB from Multi-day Import). Tests/media-limits.test.mjs
// checks both.
export const MiB = 1024 * 1024;

// The largest single file each way in keeps, in MiB.
export const IMPORT_MIB = Object.freeze({
  photoSource: 20, // a picture before it is re-encoded (the kept JPEG is smaller)
  studioVideo: 50, // 工作室 · 导入视频
  studioAudio: 20, // 工作室 · 导入音频
  recording: 20, // 录音 (Studio, 今日灵感 / 随手写)
  storyRecording: 60, // 回忆书的故事录音 (stops at this size)
  memoryVideo: 200, // 多日导入的视频 (new journal / add to a journal)
  liveMotion: 200, // a Live Photo's motion (a few seconds; capped like the largest video)
});
export const importBytes = (way) => IMPORT_MIB[way] * MiB;
export const MAX_ACCEPTED_MEDIA_BYTES = Math.max(...Object.values(IMPORT_MIB)) * MiB;
// The most Build 17 – 19 accepted for one file (Multi-day Import video).
export const HISTORIC_ACCEPTED_MEDIA_BYTES = 200 * MiB;

// Restore: one file, the number of files, a JSON backup file.
export const MAX_RESTORE_MEDIA_BYTES = Math.max(MAX_ACCEPTED_MEDIA_BYTES, HISTORIC_ACCEPTED_MEDIA_BYTES);
export const MAX_MEDIA_FILES = 2000;
export const MAX_RESTORE_JSON_BYTES = 150 * MiB;
// Backup: the JSON way holds at most this much media (base64 in one file).
export const MAX_JSON_BACKUP_MEDIA_BYTES = 100 * MiB;

// Checks run on pieces this large (never the whole file in one buffer).
export const HASH_PIECE = 8 * MiB;
