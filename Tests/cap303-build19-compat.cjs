// CAP-303 · Founder decision A (2026-12-09): Build 20 names its automatic
// backups "Capiday-Backup-Auto-…". Checked here against a FROZEN copy of
// Build 19's page (OLD_URL; default http://127.0.0.1:8093), with a stand-in
// for its iPhone shell (Chromium, not an iPhone):
//  1  Build 19 lists the new-prefix backups in 从 iCloud 恢复;
//  2  Build 19 restores a small Build 20 backup with the new name;
//  3  a Build 20 backup holding a video over 50 MiB is refused by Build 19's
//     restore (CAP-302's old limit, expected), the journal untouched;
//  4  Build 19's page never asks to delete anything.
// That Build 19's own clean-up (Swift) never deletes these names is the Core
// unit test BackupCleanupPausedTests plus tools/mac/cap303b/build19-rule.sh.
// Synthetic data only: the backups are made here in Node with Build 20's
// writer (Public/js/capiday-format.mjs).
//   OLD_URL=http://127.0.0.1:8093 VIDEO=<synthetic 51 MiB .mp4> node Tests/cap303-build19-compat.cjs
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const old = process.env.OLD_URL || "http://127.0.0.1:8093";
const VIDEO = process.env.VIDEO || "";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + String(detail).slice(0, 400) : ""}`);
  }
};
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const state = (title, media = []) => ({
  schemaVersion: 1,
  books: [{ id: "daily", title: "合成本", category: "daily" }],
  entries: [{ id: "b20-day", date: "2026-12-09", bookId: "daily", title: "", body: "", photo: "", mood: "", isDemo: false, layers: [], media: [], moments: [{ id: "b20-m1", time: "21:00", title, body: "", tags: [], bookId: "daily", layers: media.map((m) => ({ id: "l-" + m.id, kind: "video", clipId: m.id, text: "合成视频", x: 50, y: 50, w: 80, h: 45, rotation: 0, scale: 1 })), media }] }],
  drafts: {},
  habits: [],
  checks: [],
});

(async () => {
  const C = await import("../Public/js/capiday-format.mjs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cap303-b19-"));
  const files = {};
  const small = await C.buildCapiday(state("构建 20 做的备份（合成）"), async () => null, { version: "10.134", platform: "ios" });
  files["Capiday-Backup-Auto-2026-12-09-2100.capiday"] = path.join(dir, "small.capiday");
  fs.writeFileSync(files["Capiday-Backup-Auto-2026-12-09-2100.capiday"], Buffer.from(await small.blob.arrayBuffer()));
  // N1 (Build 20): a backup made while a restore's new epoch was unconfirmed
  files["Capiday-Backup-AutoHold-2026-12-09-2130.capiday"] = files["Capiday-Backup-Auto-2026-12-09-2100.capiday"];
  if (VIDEO) {
    const bytes = fs.readFileSync(VIDEO);
    const big = await C.buildCapiday(state("构建 20 的大视频（合成）", [{ id: "v1", kind: "video", name: "合成视频", mime: "video/mp4", source: `media:${uuid(9)}` }]), async (id) => (id === uuid(9) ? { blob: new Blob([bytes], { type: "video/mp4" }), mime: "video/mp4", kind: "video" } : null), { version: "10.134", platform: "ios" });
    files["Capiday-Backup-Auto-2026-12-09-2200.capiday"] = path.join(dir, "big.capiday");
    fs.writeFileSync(files["Capiday-Backup-Auto-2026-12-09-2200.capiday"], Buffer.from(await big.blob.arrayBuffer()));
    console.log(`  big backup: ${(fs.statSync(path.join(dir, "big.capiday")).size / 1048576).toFixed(1)} MiB, video ${(bytes.length / 1048576).toFixed(1)} MiB`);
  }
  const listing = Object.entries(files).map(([name, p], i) => ({ name, size: fs.statSync(p).size, date: `2026-12-09T2${1 + i}:00:00Z`, uploaded: true }));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

  async function open() {
    const context = await browser.newContext({ viewport: { width: 393, height: 852 }, locale: "zh-CN", hasTouch: true });
    await context.route("https://capiday-b19.test/**", (route) => {
      const name = decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
      if (!files[name]) return route.fulfill({ status: 404, body: "" });
      route.fulfill({ status: 200, contentType: "application/vnd.capiday.backup+zip", body: fs.readFileSync(files[name]) });
    });
    await context.addInitScript((listing) => {
      window.__asked = [];
      window.capidayFiles = { saveBackup: 1, icloud: 1 };
      window.webkit = {
        messageHandlers: {
          littleDaysHaptics: { postMessage() {} },
          capidayICloud: {
            postMessage(m) {
              window.__asked.push(m.cmd + (m.name ? ":" + m.name : ""));
              setTimeout(() => {
                if (m.cmd === "status") window.capidayICloudReply({ id: m.id, cmd: "status", ok: true, available: true, backups: listing });
                else if (m.cmd === "prepare") window.capidayICloudReply({ id: m.id, cmd: "prepare", ok: true, size: 0, url: "https://capiday-b19.test/" + encodeURIComponent(m.name) });
                else window.capidayICloudReply({ id: m.id, cmd: m.cmd, ok: false, err: "unknown" });
              }, 20);
            },
          },
        },
      };
      try {
        if (!sessionStorage.getItem("b19")) {
          sessionStorage.setItem("b19", "1");
          localStorage.setItem("little-days.with-samples", "0");
          localStorage.setItem("little-days.language", "zh-CN");
          localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
          localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
        }
      } catch {}
    }, listing);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
    await page.goto(old);
    await page.waitForSelector(".hero");
    await SS.touchStore(page);
    return { context, page, errors };
  }
  const restoreSheet = async (page) => {
    if (await page.locator("#choose-dialog[open]").count()) await page.evaluate(() => document.querySelector("#choose-dialog").close());
    await SS.goTab(page, "home");
    await page.locator(".settings-gear").first().click();
    await page.waitForSelector('[data-action="icloud-restore"]');
    await page.locator('[data-action="icloud-restore"]').click();
    await page.waitForSelector("#choose-dialog[open] .icloud-restore-sheet");
  };
  const titles = (page) => page.evaluate(() => (JSON.parse(localStorage.getItem("little-days.v1"))?.entries || []).flatMap((e) => (e.moments || []).map((m) => m.title)));

  try {
    const version = await (await fetch(old + "/js/whats-new.mjs")).text().then((t) => /version: "([\d.]+)"/.exec(t)?.[1]);
    console.log(`  Build 19 copy at ${old}: V${version}`);
    let { context, page, errors } = await open();
    await restoreSheet(page);
    const rows = await page.locator('#choose-dialog [data-action="icloud-pick"]').allInnerTexts();
    check("1 Build 19 lists the Build 20 backups named Capiday-Backup-Auto-… and …-AutoHold-…", rows.length === listing.length, JSON.stringify(rows));
    await page.locator('#choose-dialog [data-action="icloud-pick"][data-name="Capiday-Backup-Auto-2026-12-09-2100.capiday"]').click();
    const cont = await page.waitForSelector('#choose-dialog[open] [data-action="restore-continue"]', { timeout: 30000 }).then(() => true, () => false);
    if (cont) {
      await page.locator('#choose-dialog [data-action="restore-continue"]').click();
      await page.locator("#confirm-dialog[open] #confirm-ok").click();
    }
    await page.waitForTimeout(3000);
    if (process.env.DEBUG) console.log("  after confirm:", (await page.locator("#choose-dialog[open], #confirm-dialog[open]").allInnerTexts()).join(" | ").replace(/\s+/g, " ").slice(0, 600));
    const back = await page.waitForFunction(() => (JSON.parse(localStorage.getItem("little-days.v1")).entries || []).some((e) => e.id === "b20-day"), null, { timeout: 30000 }).then(() => true, () => false);
    check("2 Build 19 restores a small Build 20 backup with the new name", cont && back && (await titles(page)).includes("构建 20 做的备份（合成）"), JSON.stringify(await titles(page)));
    check("2 no page errors, no system dialogs", !errors.length, errors.join(" | "));
    check("4 Build 19's page asked to delete nothing", !(await page.evaluate(() => window.__asked)).some((c) => c.startsWith("delete")));
    await context.close();

    if (VIDEO) {
      ({ context, page, errors } = await open());
      const before = await titles(page);
      await restoreSheet(page);
      await page.locator('#choose-dialog [data-action="icloud-pick"][data-name="Capiday-Backup-Auto-2026-12-09-2200.capiday"]').click();
      await page.waitForTimeout(12000);
      const text = await page.locator("#choose-dialog[open]").innerText().catch(() => "");
      const cont2 = await page.locator('#choose-dialog[open] [data-action="restore-continue"]').count();
      check("3 a Build 20 backup with a video over 50 MiB: refused by Build 19 (its old limit), said in the page", !cont2 && /50\s*MB|太大|too large|不能恢复|无法恢复/.test(text), text.replace(/\s+/g, " "));
      check("3 …the journal untouched", JSON.stringify(await titles(page)) === JSON.stringify(before));
      check("3 no system dialogs", !errors.some((e) => e.startsWith("system dialog")), errors.join(" | "));
      await context.close();
    }
  } finally {
    await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(`\ncap303-build19: ${passed} passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})();
