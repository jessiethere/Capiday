// CAP-303 Simulator check · three "old phone" automatic backups (Build 19's
// names, "Capiday-Auto-…"), each a real, small .capiday of a synthetic journal.
// node legacy-backups.mjs <folder>
import { writeFileSync, utimesSync } from "node:fs";
import { join } from "node:path";
import * as C from "../../../Public/js/capiday-format.mjs";
const folder = process.argv[2];
const png = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"));
for (const [i, day] of ["2026-11-28", "2026-11-29", "2026-11-30"].entries()) {
  const state = { schemaVersion: 1, books: [{ id: "old-book", title: "旧手机的手帐（合成）", category: "daily" }], entries: [{ id: "old-" + day, date: day, bookId: "old-book", title: "", body: "", isDemo: false, layers: [], media: [], moments: [{ id: "om" + i, title: "旧手机第 " + (i + 1) + " 份", body: "合成", tags: [], bookId: "old-book", media: [], layers: [{ id: "ol" + i, kind: "photo", text: "", mediaRef: "media:00000000-0000-4000-8000-00000000000" + i, x: 50, y: 50, scale: 1, rotation: 0 }] }] }], drafts: {}, habits: [], checks: [] };
  const made = await C.buildCapiday(state, async () => ({ bytes: png, mime: "image/png", kind: "photo" }), { version: "10.127", platform: "ios", now: new Date(day + "T21:00:00Z") });
  const name = join(folder, `Capiday-Auto-${day}-2100.capiday`);
  writeFileSync(name, new Uint8Array(await made.blob.arrayBuffer()));
  const t = new Date(day + "T21:00:00Z");
  utimesSync(name, t, t);
  console.log(name);
}
