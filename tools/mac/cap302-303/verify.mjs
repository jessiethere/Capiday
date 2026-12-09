// CAP-302 Simulator check: a backup file the app wrote, read back and checked
// on the Mac with the same rules a restore uses; prints its video's SHA-256.
import { readFileSync } from "node:fs";
import * as C from "../../../Public/js/capiday-format.mjs";
import * as RS from "../../../Public/js/restore-safety.mjs";
const file = new Blob([readFileSync(process.argv[2])]);
const back = await C.readCapiday(file);
const a = RS.analyzeBackup(back);
const v = back.media.find((m) => m.kind === "video");
console.log(JSON.stringify({ ok: a.ok, error: a.error || "", problem: RS.manifestProblem(back.capiday.manifest), writer: back.capiday.manifest.writer, video: v ? { size: v.size, sha256: v.sha256 } : null }));
