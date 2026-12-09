// CAP-303 · Round 11 (2026-12-08, Founder: P0, Build 20 Release Blocker).
// Chromium, synthetic data only, with a stand-in for the iPhone app's iCloud
// handler (a list of backups kept in the page; nothing is written anywhere).
// The rule that deletes nothing automatically is Swift (Core unit tests,
// BackupCleanupPausedTests); here, the page's half:
//  F  a new phone / reinstall with nothing of the person's own and backups in
//     iCloud: 恢复已有手帐 / 开始新的手帐 / 暂时跳过, saying the backups stay;
//     skipping asks again next time; not once there is something of one's own.
//  U  iCloud unavailable, not answering, or nothing listed yet: nothing is
//     said (never "no backups"), nothing deleted; offered once they appear.
//  M  管理 iCloud 备份: every backup with its date, size, kind; 查看内容 reads
//     its days / pages / files (nothing restored); 删除 asks in the page with
//     the date, size and contents; 取消 deletes nothing; a backup being
//     restored is refused by the app and said so.
//  N  an automatic backup is named "Capiday-Backup-Auto-…" (Build 19's
//     clean-up only deletes "Capiday-Auto-…"); the page never asks to delete.
//  S  iCloud full: the message leads to 管理 iCloud 备份.
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + String(detail).slice(0, 500) : ""}`);
  }
};
const MiB = 1024 * 1024;
const OLD_PHONE = [
  { name: "Capiday-Auto-2026-11-30-2110.capiday", size: 812 * MiB, date: "2026-11-30T21:10:00Z", uploaded: true },
  { name: "Capiday-Auto-2026-11-29-2040.capiday", size: 806 * MiB, date: "2026-11-29T20:40:00Z", uploaded: true },
  { name: "Capiday-Auto-2026-11-28-2200.capiday", size: 799 * MiB, date: "2026-11-28T22:00:00Z", uploaded: true },
];

// mode: "ok" | "unavailable" | "silent" (never answers) | "empty-then-list"
async function open(browser, { backups = OLD_PHONE, mode = "ok", own = false, lang = "zh-CN", deleteErr = "", lineageFail = 0 } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: lang, acceptDownloads: true });
  await context.addInitScript(
    ([backups, mode, own, lang, deleteErr, lineageFail]) => {
      window.__asked = [];
      window.__folder = JSON.parse(sessionStorage.getItem("cap303.folder") || "null") || backups;
      let listed = mode !== "empty-then-list";
      window.__reveal = () => (listed = true);
      const save = () => sessionStorage.setItem("cap303.folder", JSON.stringify(window.__folder));
      const reply = (r) => setTimeout(() => window.capidayICloudReply?.(r), 20);
      window.capidayFiles = { icloud: 1 };
      window.webkit = {
        messageHandlers: {
          littleDaysHaptics: { postMessage() {} },
          capidayICloud: {
            postMessage: (m) => {
              window.__asked.push(m.name ? `${m.cmd}:${m.name}` : m.reason ? `${m.cmd}:${m.reason}` : m.hold ? `${m.cmd}:hold` : m.cmd);
              if (mode === "silent") return;
              // "late": iCloud not ready for the first two asks (a slow first start).
              if (m.cmd === "status" && mode === "late" && (window.__statusN = (window.__statusN || 0) + 1) <= 2) return reply({ id: m.id, cmd: "status", ok: true, available: false });
              if (m.cmd === "status") return reply(mode === "unavailable" ? { id: m.id, cmd: "status", ok: true, available: false } : { id: m.id, cmd: "status", ok: true, available: true, backups: listed ? [...window.__folder].sort((a, b) => (a.date < b.date ? 1 : -1)) : [] });
              if (m.cmd === "prepare") return reply(window.__capiday ? { id: m.id, cmd: "prepare", ok: true, size: 0, url: window.__capiday } : { id: m.id, cmd: "prepare", ok: false, err: "download" });
              if (m.cmd === "lineage") {
                const left = sessionStorage.getItem("cap303.lf") === null ? lineageFail : Number(sessionStorage.getItem("cap303.lf"));
                sessionStorage.setItem("cap303.lf", String(Math.max(0, left - 1)));
                return reply(left > 0 ? { id: m.id, cmd: "lineage", ok: false, err: "token" } : { id: m.id, cmd: "lineage", ok: true });
              }
              if (m.cmd === "delete") {
                if (deleteErr) return reply({ id: m.id, cmd: "delete", ok: false, err: deleteErr });
                window.__folder = window.__folder.filter((b) => b.name !== m.name);
                save();
                return reply({ id: m.id, cmd: "delete", ok: true });
              }
            },
          },
        },
      };
      if (sessionStorage.getItem("cap303")) return;
      sessionStorage.setItem("cap303", "1");
      save();
      localStorage.setItem("little-days.language", lang);
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
      localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
      if (own) localStorage.setItem("cap303.own", "1");
    },
    [backups, mode, own, lang, deleteErr, lineageFail],
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => (errors.push("system dialog: " + d.message()), d.dismiss()));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  if (own) {
    await SS.touchStore(page);
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const book = s.books[0];
      s.entries.push({ id: "own-1", date: "2026-12-01", title: "", body: "", mood: "", bookId: book.id, photo: "", layers: [], media: [], isDemo: false, moments: [{ id: "own-m1", time: "09:00", title: "合成的一页", body: "", tags: [], layers: [], media: [], bookId: book.id }] });
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    });
    await page.reload();
    await page.waitForSelector(".hero");
  }
  return { context, page, errors };
}
const asked = (page) => page.evaluate(() => window.__asked);
const sheet = (page, cls) => page.waitForSelector(`#choose-dialog[open] .${cls}`, { timeout: 8000 }).then(() => true, () => false);
const toast = (page) => page.locator("#toast").innerText().catch(() => "");
async function settings(page) {
  await page.locator(".settings-gear").first().click();
  await page.waitForSelector('[data-action="icloud-manage"]');
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  const run = async (name, fn) => {
    if (ONLY.length && !ONLY.includes(name)) return;
    try {
      await fn();
    } catch (error) {
      check(`${name} stopped`, false, error.stack || error.message);
    }
  };

  await run("F", async () => {
    let { context, page, errors } = await open(browser);
    const shown = await sheet(page, "icloud-first-sheet");
    const text = shown ? await page.locator("#choose-dialog .icloud-first-sheet").innerText() : "";
    check("F a new phone with backups in iCloud: offered first (count, the newest one's date and size)", shown && /3 份/.test(text) && /812/.test(text), text);
    check("F says the backups stay, whichever is chosen", /不会因为开始新手帐而被自动删除/.test(text));
    check("F three ways: 恢复已有手帐 / 开始新的手帐 / 暂时跳过", (await page.locator('[data-action="icloud-first-restore"]').count()) === 1 && (await page.locator('[data-action="icloud-first-new"]').count()) === 1 && (await page.locator('[data-action="icloud-first-skip"]').count()) === 1);
    await page.locator('[data-action="icloud-first-skip"]').click();
    await page.waitForTimeout(400);
    check("F 暂时跳过: closed, the App usable", !(await page.locator("#choose-dialog[open]").count()));
    await page.reload();
    await page.waitForSelector(".hero");
    check("F skipped: asked again the next time the App opens", await sheet(page, "icloud-first-sheet"));
    await page.locator('[data-action="icloud-first-restore"]').click();
    const restore = await sheet(page, "icloud-restore-sheet");
    const rows = await page.locator('#choose-dialog [data-action="icloud-pick"]').count();
    check("F 恢复已有手帐: the iCloud backups to choose from (all 3)", restore && rows === 3, String(rows));
    await page.keyboard.press("Escape");
    await page.reload();
    await page.waitForSelector(".hero");
    await sheet(page, "icloud-first-sheet");
    await page.locator('[data-action="icloud-first-new"]').click();
    await page.waitForTimeout(300);
    check("F 开始新的手帐: closed; says the backups are kept", !(await page.locator("#choose-dialog[open]").count()) && /备份都还在/.test(await toast(page)));
    check("F 开始新的手帐: the App is told to start a new epoch (lineage:new)", (await asked(page)).includes("lineage:new"), JSON.stringify(await asked(page)));
    check("F nothing ever asked to be deleted", !(await asked(page)).some((c) => c.startsWith("delete")), JSON.stringify(await asked(page)));
    check("F no page errors", !errors.length, errors.join(" | "));
    await context.close();
    ({ context, page, errors } = await open(browser, { own: true }));
    await page.waitForTimeout(4000);
    check("F a phone with something of the person's own: not offered", !(await page.locator("#choose-dialog[open] .icloud-first-sheet").count()));
    await context.close();
    ({ context, page, errors } = await open(browser, { lang: "en" }));
    const en = (await sheet(page, "icloud-first-sheet")) ? await page.locator("#choose-dialog .icloud-first-sheet").innerText() : "";
    check("F English: offered with the same three ways", /Restore your journal/.test(en) && /Not now/.test(en) && /never deletes them/.test(en), en);
    await context.close();
  });
  // Simulator check (Round 11): a first start is slow and iCloud may not be
  // read yet; the offer must still come (asked again), never "no backups".
  await run("F2", async () => {
    const { context, page, errors } = await open(browser, { mode: "late" });
    const shown = await page.waitForSelector("#choose-dialog[open] .icloud-first-sheet", { timeout: 20000 }).then(() => true, () => false);
    const n = await page.evaluate(() => window.__statusN || 0);
    check("F2 iCloud not ready the first two times: asked again and offered", shown && n >= 3, `shown ${shown}, asked ${n}`);
    check("F2 no page errors", !errors.length, errors.join(" | "));
    await context.close();
  });

  await run("U", async () => {
    for (const mode of ["unavailable", "silent"]) {
      const { context, page, errors } = await open(browser, { mode });
      await page.waitForTimeout(mode === "silent" ? 17500 : 4000);
      const body = await page.locator("body").innerText();
      check(`U iCloud ${mode === "silent" ? "not answering (timed out)" : "unavailable"}: nothing offered, never "no backups"`, !(await page.locator("#choose-dialog[open]").count()) && !/还没有开铺手帐的备份|没有备份/.test(body));
      check(`U ${mode}: nothing deleted`, !(await asked(page)).some((c) => c.startsWith("delete")));
      check(`U ${mode}: no page errors`, !errors.length, errors.join(" | "));
      await context.close();
    }
    const { context, page } = await open(browser, { mode: "empty-then-list" });
    await page.waitForTimeout(4000);
    check("U nothing listed yet (iCloud may still be syncing): nothing offered", !(await page.locator("#choose-dialog[open]").count()));
    await page.evaluate(() => {
      window.__reveal();
      Object.defineProperty(document, "hidden", { value: false, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    check("U …offered once the backups are listed (back in the App)", await sheet(page, "icloud-first-sheet"));
    await page.keyboard.press("Escape");
    await settings(page);
    await page.locator('[data-action="icloud-manage"]').click();
    await sheet(page, "icloud-manage-sheet");
    await context.close();
  });

  await run("M", async () => {
    const { context, page, errors } = await open(browser, { own: true });
    // a real (small, synthetic) .capiday for 查看内容
    await page.evaluate(async () => {
      const C = await import("./js/capiday-format.mjs");
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const made = await C.buildCapiday(s, async () => null, { version: "10.128", platform: "ios" });
      window.__capiday = URL.createObjectURL(made.blob);
    });
    await settings(page);
    await page.locator('[data-action="icloud-manage"]').click();
    await sheet(page, "icloud-manage-sheet");
    const text = await page.locator("#choose-dialog .icloud-manage-sheet").innerText();
    check("M every backup listed with its date, size and kind; the total; the newest complete one marked", (await page.locator(".icm-row").count()) === 3 && /2.4 GB|2,417|2417/.test(text) && /最新完整备份/.test(text) && /自动备份/.test(text), text);
    check("M says this version deletes no iCloud backup by itself (Build 20, Founder decision 6), and mentions Build 19", /这一版的开铺手帐不会自动删除 iCloud 里的任何备份/.test(text) && /构建 19/.test(text), text);
    await page.locator('.icm-row:nth-of-type(1) [data-action="icloud-info"], [data-action="icloud-info"]').first().click();
    await page.waitForFunction(() => /内容：\d+ 天/.test(document.querySelector(".icm-row .icm-contents")?.innerText || ""), null, { timeout: 8000 }).catch(() => {});
    const contents = await page.locator(".icm-row .icm-contents").first().innerText();
    check("M 查看内容: days, pages, photos, videos and the App that made it (only read)", /1 天 · 1 页/.test(contents) && /iPhone/.test(contents) && /10\.128/.test(contents), contents);
    check("M reading asked for the file only (no restore)", (await asked(page)).includes(`prepare:${OLD_PHONE[0].name}`) && !(await page.locator("#confirm-dialog[open]").count()));
    await page.locator('[data-action="icloud-delete"]').first().click();
    await page.waitForSelector("#confirm-dialog[open]");
    const ask = await page.locator("#confirm-message").innerText();
    check("M 删除 asks in the page: the date, the size, the contents, the newest one said", /812/.test(ask) && /11月30日|11\/30|2026/.test(ask) && /1 天/.test(ask) && /最新/.test(ask), ask);
    await page.locator("#confirm-cancel").click();
    await sheet(page, "icloud-manage-sheet");
    check("M 取消: nothing deleted", !(await asked(page)).some((c) => c.startsWith("delete")) && (await page.locator(".icm-row").count()) === 3);
    await page.locator('[data-action="icloud-delete"]').nth(2).click();
    await page.waitForSelector("#confirm-dialog[open]");
    const ask2 = await page.locator("#confirm-message").innerText();
    check("M a backup not read yet: the question says its contents are not read", /还没读取/.test(ask2), ask2);
    await page.locator("#confirm-ok").click();
    await page.waitForTimeout(400);
    check("M an older backup: asked once only", !(await page.locator("#confirm-dialog[open]").count()));
    await page.waitForFunction(() => document.querySelectorAll(".icm-row").length === 2, null, { timeout: 8000 }).catch(() => {});
    check("M confirmed: only that backup deleted (by the person)", (await asked(page)).filter((c) => c.startsWith("delete")).join() === `delete:${OLD_PHONE[2].name}` && (await page.locator(".icm-row").count()) === 2, JSON.stringify(await asked(page)));
    // The newest complete backup: a clear warning and a second yes (Founder).
    await page.locator('[data-action="icloud-delete"]').first().click();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").click();
    const second = await page.waitForFunction(() => /最新的一份完整备份/.test(document.querySelector("#confirm-dialog[open] #confirm-message")?.innerText || ""), null, { timeout: 5000 }).then(() => true, () => false);
    const warn = second ? await page.locator("#confirm-message").innerText() : "";
    check("M the newest complete backup: a second, clear warning before deleting", second && /找不回来/.test(warn) && /仍然删除/.test(await page.locator("#confirm-ok").innerText()), warn);
    await page.locator("#confirm-cancel").click();
    await sheet(page, "icloud-manage-sheet");
    check("M …取消 on the second question: nothing more deleted", (await asked(page)).filter((c) => c.startsWith("delete")).length === 1 && (await page.locator(".icm-row").count()) === 2);
    await page.locator('[data-action="icloud-delete"]').first().click();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").click();
    await page.waitForFunction(() => /最新的一份完整备份/.test(document.querySelector("#confirm-dialog[open] #confirm-message")?.innerText || ""), null, { timeout: 5000 }).catch(() => {});
    await page.locator("#confirm-ok").click();
    await page.waitForFunction(() => document.querySelectorAll(".icm-row").length === 1, null, { timeout: 8000 }).catch(() => {});
    check("M …both confirmed: that one backup deleted, by the person", (await asked(page)).filter((c) => c.startsWith("delete")).join() === `delete:${OLD_PHONE[2].name},delete:${OLD_PHONE[0].name}`, JSON.stringify(await asked(page)));
    check("M no page errors, no system dialogs", !errors.length, errors.join(" | "));
    await context.close();
    const r = await open(browser, { own: true, deleteErr: "restoring" });
    await settings(r.page);
    await r.page.locator('[data-action="icloud-manage"]').click();
    await sheet(r.page, "icloud-manage-sheet");
    await r.page.locator('[data-action="icloud-delete"]').first().click();
    await r.page.locator("#confirm-ok").click();
    await r.page.waitForFunction(() => /最新的一份完整备份/.test(document.querySelector("#confirm-dialog[open] #confirm-message")?.innerText || ""), null, { timeout: 5000 }).catch(() => {});
    await r.page.locator("#confirm-ok").click();
    await r.page.waitForTimeout(500);
    check("M a backup being restored: the App refuses, the page says so, the list unchanged", /正在用来恢复/.test(await toast(r.page)) && (await r.page.locator(".icm-row").count()) === 3);
    await r.context.close();
  });

  await run("N", async () => {
    const { context, page, errors } = await open(browser, { own: true });
    const [download] = await Promise.all([page.waitForEvent("download", { timeout: 40000 }), page.waitForTimeout(100)]);
    const name = download.suggestedFilename();
    check("N an automatic backup is named Capiday-Backup-Auto-… (Build 19 never deletes these)", /^Capiday-Backup-Auto-\d{4}-\d{2}-\d{2}-\d{4}\.capiday$/.test(name), name);
    check("N the page never asks the App to delete anything", !(await asked(page)).some((c) => c.startsWith("delete")));
    check("N no page errors", !errors.length, errors.join(" | "));
    await context.close();
  });

  await run("S", async () => {
    const { context, page } = await open(browser, { own: true });
    await page.evaluate(() => localStorage.setItem("little-days.icloud-state", JSON.stringify({ state: "failed", err: "space", at: "2026-12-08T10:00:00.000Z" })));
    await page.evaluate(() => localStorage.setItem("little-days.icloud-last", JSON.stringify({ at: new Date().toISOString(), stamp: "x" })));
    await page.reload();
    await page.waitForSelector(".hero");
    await page.locator(".settings-gear").first().click();
    await page.waitForSelector(".s2-icloud");
    await page.waitForFunction(() => /最近一份已检查并上传的备份/.test(document.querySelector(".s2-icloud")?.innerText || ""), null, { timeout: 5000 }).catch(() => {});
    const link = page.locator('.s2-icloud .rs-note [data-action="icloud-manage"]');
    const row = await page.locator(".s2-icloud").innerText();
    check("S no room: the message leads to 管理 iCloud 备份", /存储空间不够/.test(row) && (await link.count()) === 1);
    check("S no room on the iPhone: says so (not 'iCloud full'), nothing older deleted, and the newest checked backup already in iCloud", /iPhone 的存储空间不够/.test(row) && /一份也没有删/.test(row) && /最近一份已检查并上传的备份：/.test(row), row);
    check("S iCloud full: the last good backup stays shown as the latest", /最近一次：.*已检查/.test(row), row);
    check("S iCloud full: nothing asked to be deleted", !(await asked(page)).some((c) => c.startsWith("delete")));
    await page.evaluate(() => localStorage.removeItem("little-days.icloud-last"));
    await page.reload();
    await page.waitForSelector(".hero");
    await page.locator(".settings-gear").first().click();
    await page.waitForSelector(".s2-icloud");
    await page.waitForFunction(() => /最近一份已检查并上传的备份/.test(document.querySelector(".s2-icloud")?.innerText || ""), null, { timeout: 5000 }).catch(() => {});
    check("S …the newest one in iCloud still shown", /iCloud 里最近一份已检查并上传的备份/.test(await page.locator(".s2-icloud").innerText()));
    await context.close();
    // nothing uploaded yet
    {
      const r = await open(browser, { own: true, backups: OLD_PHONE.map((b) => ({ ...b, uploaded: false })) });
      await r.page.evaluate(() => localStorage.setItem("little-days.icloud-state", JSON.stringify({ state: "failed", err: "space", at: "2026-12-08T10:00:00.000Z" })));
      await r.page.reload();
      await r.page.waitForSelector(".hero");
      await r.page.locator(".settings-gear").first().click();
      await r.page.waitForSelector(".s2-icloud");
      await r.page.waitForFunction(() => /还没有一份已上传的备份/.test(document.querySelector(".s2-icloud")?.innerText || ""), null, { timeout: 5000 }).catch(() => {});
      check("S nothing uploaded yet: says there is no uploaded backup", /还没有一份已上传的备份/.test(await r.page.locator(".s2-icloud").innerText()));
      await r.context.close();
    }
    // QA-134 D3: a full iCloud shows as an upload error on the App's newest backup
    {
      const mine = { name: "Capiday-Backup-Auto-2026-12-08-2100.capiday", size: 820 * MiB, date: "2026-12-08T21:00:00Z", uploaded: false, uploadError: true };
      const r = await open(browser, { own: true, backups: [mine, ...OLD_PHONE] });
      await r.page.evaluate((n) => { localStorage.setItem("little-days.icloud-last", JSON.stringify({ at: "2026-12-08T21:00:00.000Z", stamp: "x", name: n, size: 1, complete: true, missing: 0 })); localStorage.setItem("little-days.icloud-state", JSON.stringify({ state: "saved", at: "2026-12-08T21:00:00.000Z" })); }, mine.name);
      await r.page.reload();
      await r.page.waitForSelector(".hero");
      await r.page.locator(".settings-gear").first().click();
      await r.page.waitForSelector(".s2-icloud");
      await r.page.waitForFunction(() => /没能上传到 iCloud/.test(document.querySelector(".s2-icloud")?.innerText || ""), null, { timeout: 5000 }).catch(() => {});
      const t2 = await r.page.locator(".s2-icloud").innerText();
      check("S upload error (iCloud full): says it could not be uploaded, nothing deleted, the newest backup in iCloud, and leads to 管理", /没能上传到 iCloud/.test(t2) && /一份也没有删/.test(t2) && /最近一份已检查并上传的备份/.test(t2) && (await r.page.locator('.s2-icloud .rs-note [data-action="icloud-manage"]').count()) === 1, t2);
      await r.context.close();
    }
  });

  // QA-134 D4: the newest backup still waiting to upload is not "最新完整备份";
  // the newest one already in iCloud is, and deleting it asks twice.
  await run("D4", async () => {
    const waiting = { name: "Capiday-Backup-Auto-2026-12-08-2100.capiday", size: 820 * MiB, date: "2026-12-08T21:00:00Z", uploaded: false };
    const { context, page, errors } = await open(browser, { own: true, backups: [waiting, ...OLD_PHONE] });
    await settings(page);
    await page.locator('[data-action="icloud-manage"]').click();
    await sheet(page, "icloud-manage-sheet");
    const rows = await page.locator(".icm-row").allInnerTexts();
    check("D4 the tag goes to the newest backup already in iCloud, not to the one waiting to upload", !/最新完整备份/.test(rows[0]) && /最新完整备份/.test(rows[1]), JSON.stringify(rows));
    await page.locator('[data-action="icloud-delete"]').nth(1).click();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").click();
    const second = await page.waitForFunction(() => /最新的一份完整备份/.test(document.querySelector("#confirm-dialog[open] #confirm-message")?.innerText || ""), null, { timeout: 5000 }).then(() => true, () => false);
    check("D4 deleting the newest backup in iCloud asks twice", second);
    await page.locator("#confirm-cancel").click();
    await sheet(page, "icloud-manage-sheet");
    await page.locator('[data-action="icloud-delete"]').first().click();
    await page.waitForSelector("#confirm-dialog[open]");
    await page.locator("#confirm-ok").click();
    await page.waitForTimeout(400);
    check("D4 the one still waiting to upload: asked once", !(await page.locator("#confirm-dialog[open]").count()) && (await asked(page)).filter((c) => c.startsWith("delete")).join() === `delete:${waiting.name}`, JSON.stringify(await asked(page)));
    check("D4 no page errors", !errors.length, errors.join(" | "));
    await context.close();
  });

  // QA-134 D2: the new epoch is remembered until the App confirms it, sent
  // again when the page starts, and no backup is made while it is pending.
  await run("L", async () => {
    const { context, page, errors } = await open(browser, { lineageFail: 2 });
    await sheet(page, "icloud-first-sheet");
    await page.locator('[data-action="icloud-first-new"]').click();
    await page.waitForTimeout(600);
    check("L the App did not confirm: the request is kept", (await page.evaluate(() => localStorage.getItem("little-days.icloud-lineage-pending"))) === "new");
    await SS.touchStore(page);
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const book = s.books[0];
      s.entries.push({ id: "own-1", date: "2026-12-01", title: "", body: "", mood: "", bookId: book.id, photo: "", layers: [], media: [], isDemo: false, moments: [{ id: "own-m1", time: "09:00", title: "合成的一页", body: "", tags: [], layers: [], media: [], bookId: book.id }] });
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    });
    // N1 (Founder, Build 20): the App never confirms → backups go on (under
    // the "AutoHold" name, off the own list) and every status asks for hold.
    await page.evaluate(() => sessionStorage.setItem("cap303.lf", "99"));
    await page.reload();
    await page.waitForSelector(".hero");
    await settings(page);
    const [held] = await Promise.all([page.waitForEvent("download", { timeout: 40000 }), page.locator('[data-action="icloud-now"]').click()]);
    check("L N1 not confirmed: the backup is still made, named Capiday-Backup-AutoHold-… (off the own list)", /^Capiday-Backup-AutoHold-\d{4}-\d{2}-\d{2}-\d{4}\.capiday$/.test(held.suggestedFilename()), held.suggestedFilename());
    const a1 = await asked(page);
    check("L N1 …every status asks the App to tidy nothing (hold)", a1.filter((c) => c.startsWith("status")).length > 0 && a1.filter((c) => c.startsWith("status")).every((c) => c === "status:hold"), JSON.stringify(a1));
    check("L N1 …the request is still kept, nothing deleted", (await page.evaluate(() => localStorage.getItem("little-days.icloud-lineage-pending"))) === "new" && !a1.some((c) => c.startsWith("delete")));
    check("L N1 …no 'lineage' failure state", (await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.icloud-state") || "null")))?.err !== "lineage");
    // the App confirms at the next start
    await page.evaluate(() => sessionStorage.setItem("cap303.lf", "0"));
    await page.reload();
    await page.waitForSelector(".hero");
    await page.waitForFunction(() => !localStorage.getItem("little-days.icloud-lineage-pending"), null, { timeout: 8000 }).catch(() => {});
    check("L sent again when the page starts; confirmed: cleared", !(await page.evaluate(() => localStorage.getItem("little-days.icloud-lineage-pending"))) && (await asked(page)).includes("lineage:new"), JSON.stringify(await asked(page)));
    await settings(page);
    const [normal] = await Promise.all([page.waitForEvent("download", { timeout: 40000 }), page.locator('[data-action="icloud-now"]').click()]);
    check("L once confirmed: the next backup has the normal name and status no longer holds", /^Capiday-Backup-Auto-\d/.test(normal.suggestedFilename()) && (await asked(page)).filter((c) => c.startsWith("status")).slice(-1)[0] === "status", normal.suggestedFilename());
    check("L no page errors", !errors.length, errors.join(" | "));
    await context.close();
  });

  await browser.close();
  console.log(`\ncap303: ${passed} passed, ${failures.length} failed`);
  if (failures.length) process.exit(1);
})();
