// V10.120 · round 8 (2026-12-07). Chromium, synthetic data only, with a
// stand-in for the iPhone app's iCloud handler (it only records what the page
// asks; nothing is written anywhere). Found by the round-8 independent QA
// (QA-B N1 / N2); both are older than round 8.
//  A · CAP-257: a new install (nothing of the person's own) does not start an
//      automatic iCloud backup — before, it backed the empty journal up 15 s
//      after the first start; that backup was listed first in 从 iCloud 恢复
//      and took one of the 3 newest places the App keeps.
//  B · …but a journal with a page of the person's own does (the 15 s start).
//  C · CAP-258: 「正在备份到 iCloud…」 left over from an App closed during a
//      backup is cleared at the next start (said as not gone through).
//  D · Round 9 (CAP-257, Founder): 现在备份到 iCloud by hand on a journal with
//      nothing of the person's own hands nothing over (it used to write an
//      empty backup, which could push a real, older one out of the 3 newest
//      the App keeps) and says so; with a page of the person's own it goes
//      ahead (asks the App to write it).
const { chromium } = require("playwright");
const SS = require("./signed-in.cjs");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:8080";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`✗ ${name}${detail ? "  — " + detail : ""}`);
  }
};
async function open(browser, { ownPage = false, stuck = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE, locale: "zh-CN" });
  await context.addInitScript(
    ([ownPage, stuck]) => {
      window.__asked = [];
      window.capidayFiles = { icloud: 1 };
      window.webkit = {
        messageHandlers: {
          littleDaysHaptics: { postMessage() {} },
          capidayICloud: {
            postMessage: (m) => {
              window.__asked.push(m.cmd);
              // The stand-in answers "status" like an iPhone with iCloud on.
              if (m.cmd === "status") setTimeout(() => window.capidayICloudReply?.({ id: m.id, cmd: "status", ok: true, available: true, backups: [] }), 20);
            },
          },
        },
      };
      if (sessionStorage.getItem("r8i")) return;
      sessionStorage.setItem("r8i", "1");
      localStorage.setItem("little-days.language", "zh-CN");
      localStorage.setItem("little-days.with-samples", "0");
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
      localStorage.setItem("little-days.account", JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }));
      if (stuck) localStorage.setItem("little-days.icloud-state", JSON.stringify({ state: "working", at: "2026-12-07T10:00:00.000Z" }));
      if (ownPage) localStorage.setItem("r8i.own", "1");
    },
    [ownPage, stuck],
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/");
  await page.waitForSelector(".hero");
  if (ownPage) {
    // One synthetic page of the person's own, then a fresh start.
    await SS.touchStore(page);
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("little-days.v1"));
      const book = s.books[0];
      s.entries.push({ id: "own-1", date: "2026-12-01", title: "", body: "", mood: "", bookId: book.id, photo: "", layers: [], media: [], isDemo: false, moments: [{ id: "own-m1", time: "09:00", title: "合成的一页", body: "合成正文", bookId: book.id, layers: [], media: [] }] });
      localStorage.setItem("little-days.v1", JSON.stringify(s));
    });
    await page.reload();
    await page.waitForSelector(".hero");
  }
  return { context, page, errors };
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    let { context, page, errors } = await open(browser);
    const downloads = [];
    page.on("download", (d) => downloads.push(d.suggestedFilename()));
    await page.waitForTimeout(19000);
    const empty = await page.evaluate(() => window.__asked);
    // Round 11 (CAP-303): a new install now asks for the list ("status") to
    // offer the backups already in iCloud; it still makes no backup: no file
    // handed over, no backup state written.
    const wrote = await page.evaluate(() => [localStorage.getItem("little-days.icloud-state"), localStorage.getItem("little-days.icloud-last")]);
    check("A a new install with nothing of the person's own starts no iCloud backup (19 s)", !empty.includes("save") && !empty.includes("delete") && !downloads.length && !wrote[0] && !wrote[1], JSON.stringify({ empty, downloads, wrote }));
    check("A no page errors", !errors.length, errors.join(" | "));
    await context.close();

    ({ context, page, errors } = await open(browser, { ownPage: true }));
    await page.waitForTimeout(19000);
    const own = await page.evaluate(() => window.__asked);
    check("B with a page of the person's own the automatic backup starts", own.includes("status"), JSON.stringify(own));
    await context.close();

    ({ context, page, errors } = await open(browser, { stuck: true }));
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem("little-days.icloud-state") || "null"));
    check("C a backup left 「working」 by a closed App is cleared at the next start", st?.state === "failed" && st?.err === "stopped", JSON.stringify(st));
    check("C no page errors", !errors.length, errors.join(" | "));
    await context.close();

    // D
    const manual = async (ownPage) => {
      const o = await open(browser, { ownPage });
      await o.page.evaluate(() => {
        const b = document.createElement("button");
        b.dataset.action = "nav";
        b.dataset.page = "settings";
        document.body.append(b);
        b.click();
        b.remove();
      });
      await o.page.waitForSelector('[data-action="icloud-now"]');
      await o.page.evaluate(() => (window.__asked = []));
      let downloads = 0;
      o.page.on("download", () => downloads++);
      await o.page.locator('[data-action="icloud-now"]').click();
      await o.page.waitForTimeout(2500);
      const r = { downloads, state: await o.page.evaluate(() => JSON.parse(localStorage.getItem("little-days.icloud-state") || "null")?.state || ""), asked: await o.page.evaluate(() => window.__asked), toast: await o.page.evaluate(() => [...document.querySelectorAll(".toast, [role=status]")].map((e) => e.innerText).join(" | ")), errors: o.errors };
      await o.context.close();
      return r;
    };
    const d1 = await manual(false);
    check("D by hand, nothing of the person's own: only asked whether iCloud is there, nothing handed over", d1.asked.length && d1.asked.every((c) => c === "status") && !d1.downloads && d1.state !== "working", JSON.stringify(d1));
    check("D …and it says the journal has nothing yet and the iCloud backups are kept", /还没有你自己的内容/.test(d1.toast), d1.toast);
    const d2 = await manual(true);
    // (In Chromium there is no streaming bridge: the checked file is handed to the App as a download.)
    check("D by hand with a page of the person's own: the backup is made and handed over", d2.downloads === 1 && d2.state === "working", JSON.stringify(d2));
    check("D no page errors", !d1.errors.length && !d2.errors.length, [...d1.errors, ...d2.errors].join(" | "));
  } catch (e) {
    check("stopped: " + e.message.split("\n")[0], false);
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
