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
          capidayICloud: { postMessage: (m) => window.__asked.push(m.cmd) },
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
    await page.waitForTimeout(19000);
    const empty = await page.evaluate(() => window.__asked);
    check("A a new install with nothing of the person's own starts no iCloud backup (19 s)", !empty.includes("status") && !empty.includes("save"), JSON.stringify(empty));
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
  } catch (e) {
    check("stopped: " + e.message.split("\n")[0], false);
  }
  await browser.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
})();
