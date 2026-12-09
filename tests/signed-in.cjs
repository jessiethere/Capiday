// Older browser suites test the app behind the sign-in page: give every new
// browser context a local account that has already seen the welcome tour.
// (tests/v36-browser.cjs covers sign-in and the tour themselves.)
// They also switch Labs on (community, profile, shared books, themes), which
// new installs hide while the core is being tested (tests/v52 covers that).
function seedAccount() {
  try {
    if (localStorage.getItem("little-days.labs") === null) localStorage.setItem("little-days.labs", "1");
    // V10.39 (B1): new journals start without samples; older suites were
    // written with the sample journal (tests/v139 checks the new default).
    if (localStorage.getItem("little-days.with-samples") === null) localStorage.setItem("little-days.with-samples", "1");
    // The streak stamp moment is tested in v55; older suites skip it.
    if (localStorage.getItem("little-days.celebrated") === null) {
      const d = new Date();
      localStorage.setItem("little-days.celebrated", `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    }
    // V10.32: the record sheet opens on 照片 + 一句话 the first time. Older
    // suites were written when it opened on 随手写 (tests/v132 checks the new default).
    if (localStorage.getItem("little-days.quick-way") === null) localStorage.setItem("little-days.quick-way", "write");
    // V10.99: books open immersive (controls hidden until a tap). Older
    // suites were written with the controls showing (tests/v203 checks the new default).
    if (localStorage.getItem("little-days.reader-controls") === null) localStorage.setItem("little-days.reader-controls", "always");
    // The Studio guide (V10.12) is tested in v112; older suites have seen it.
    if (localStorage.getItem("little-days.studio-guide") === null)
      localStorage.setItem("little-days.studio-guide", JSON.stringify({ tour: "skipped", tips: { dblTap: true } }));
    // V10.62: the Home guide and the first-page card are tested in v158; older suites have seen them.
    if (localStorage.getItem("little-days.onboarding") === null)
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
    if (!localStorage.getItem("little-days.account"))
      localStorage.setItem(
        "little-days.account",
        JSON.stringify({ version: 1, method: "local", name: "", avatar: "🌷", createdAt: "2026-11-08T00:00:00.000Z", signedIn: true, onboarded: true }),
      );
  } catch {}
}
// V10.58: several photos now open a grouping preview before any page is
// made. Older suites were written before it: they accept the suggestion with
// one tap, as a person would (生成). tests/v155 tests the preview itself and
// turns this off with localStorage "test.keepGroups" = "1".
function acceptGroups() {
  const keep = () => {
    try {
      return localStorage.getItem("test.keepGroups") === "1";
    } catch {
      return false;
    }
  };
  const watch = () =>
    new MutationObserver(() => {
      const step = document.querySelector('.story-group-step[data-first="1"]:not([data-accepted])');
      if (!step || keep()) return;
      step.dataset.accepted = "1";
      setTimeout(() => document.querySelector('.story-foot [data-action="story-regroup"]')?.click(), 0);
    }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.documentElement) watch();
  else document.addEventListener("DOMContentLoaded", watch);
}
// V10.79: Home's 照片手帐 now asks which journal (when there are several)
// before the editor opens. Older suites were written when it went straight
// on: they answer the question as a person would — the journal marked 上次选的,
// else the shelf's first. tests/v183 tests the sheet itself and turns this
// off with localStorage "test.keepBookPick" = "1".
function acceptBookPick() {
  const keep = () => {
    try {
      return localStorage.getItem("test.keepBookPick") === "1";
    } catch {
      return false;
    }
  };
  const watch = () =>
    new MutationObserver(() => {
      const sheet = document.querySelector('#choose-dialog[open] .book-pick[data-kind="home"]:not([data-accepted])');
      if (!sheet || keep()) return;
      sheet.dataset.accepted = "1";
      const choice = sheet.querySelector('.bp-book[data-mark="1"]') || sheet.querySelector(".bp-book");
      setTimeout(() => choice?.click(), 0);
    }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.documentElement) watch();
  else document.addEventListener("DOMContentLoaded", watch);
}
// V10.80: 自己写 (it was 只写几句) opens 快速记录 first. Older suites were
// written when it opened the Journal Studio's note page straight away: they
// go on with 到手帐工作室里继续, as a person would. tests/v184 tests 快速记录
// itself and turns this off with localStorage "test.keepJot" = "1".
function acceptJot() {
  const keep = () => {
    try {
      return localStorage.getItem("test.keepJot") === "1";
    } catch {
      return false;
    }
  };
  const watch = () =>
    new MutationObserver(() => {
      const jot = document.querySelector('.jot-page[data-from="free"]:not([data-accepted])');
      if (!jot || keep()) return;
      jot.dataset.accepted = "1";
      setTimeout(() => jot.querySelector('[data-action="jot-studio"]')?.click(), 0);
    }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.documentElement) watch();
  else document.addEventListener("DOMContentLoaded", watch);
}
module.exports = function signedIn(chromium) {
  const launch = chromium.launch.bind(chromium);
  chromium.launch = async (options) => {
    const browser = await launch(options);
    const newContext = browser.newContext.bind(browser);
    browser.newContext = async (contextOptions) => {
      const context = await newContext(contextOptions);
      await context.addInitScript(seedAccount);
      await context.addInitScript(acceptGroups);
      await context.addInitScript(acceptBookPick);
      await context.addInitScript(acceptJot);
      return context;
    };
    browser.newPage = async (pageOptions) => (await browser.newContext(pageOptions)).newPage();
    return browser;
  };
  return chromium;
};
// The ＋ (Studio) in the menu opens the "how shall we keep today?" sheet
// (photo + a line / just write / draw). Older suites test the editor itself on
// today's page, so they open today's pages (or, on an empty day, today's
// page editor directly — the same editor the calendar opens for a date).
// tests/v36-browser.cjs and v51 test the sheet itself.
// ‹ out of the editor. Since V10.7 a page with something on it asks first
// (finish / keep as draft / keep editing): older suites keep it as a draft,
// which is what leaving did before.
async function leaveStudio(page) {
  await page.locator('[data-action="studio-back"], [data-action="start-close"]').first().click();
  await page.waitForFunction(() => !document.querySelector("#phone.in-studio") || document.querySelector("#choose-dialog[open] .exit-sheet"));
  if (await page.locator("#choose-dialog[open] .exit-sheet").count()) await page.locator('.exit-sheet [data-action="studio-draft-exit"]').click();
  await page.waitForSelector("#phone:not(.in-studio)");
}
module.exports.leaveStudio = leaveStudio;
module.exports.seed = seedAccount; // for persistent profiles (launchPersistentContext)
module.exports.acceptGroups = acceptGroups;
module.exports.acceptBookPick = acceptBookPick;
module.exports.acceptJot = acceptJot;
// V10.79: 自定义 in 今天的故事 is a small menu (页面背景 / 更多编辑); older
// suites open the Journal Studio from it, as 自定义 did before.
module.exports.storyStudio = async (page) => {
  await page.locator('.story-bar [data-action="story-custom"]').tap();
  await page.waitForSelector('#choose-dialog[open] .story-menu [data-action="story-adjust"]');
  await page.locator('#choose-dialog[open] .story-menu [data-action="story-adjust"]').tap();
  await page.waitForSelector("#phone.in-studio");
};
// V10.62: suites that start as a brand-new user (no helper) but test something
// else than the Home guide: the guide counts as already seen (tests/v158 tests it).
function seenOnboarding() {
  try {
    if (localStorage.getItem("little-days.onboarding") === null)
      localStorage.setItem("little-days.onboarding", JSON.stringify({ v: 1, home: "skipped", firstPage: "done", at: "2026-11-14T00:00:00.000Z" }));
  } catch {}
}
module.exports.seenOnboarding = seenOnboarding;
// V10.11: saving opens the full-screen reader (no bottom menu there): ‹ goes back to the book.
async function leaveReader(page) {
  if (!(await page.locator("#phone.in-reader").count())) return;
  if (await page.locator("#choose-dialog[open]").count()) await page.evaluate(() => document.querySelector("#choose-dialog").close());
  await showReaderControls(page);
  await page.locator('[data-action="reader-back"]').click();
  await page.waitForSelector("#phone:not(.in-reader)");
}
module.exports.leaveReader = leaveReader;
// V10.99: a book opens immersive (controls hidden) unless the reader-controls
// preference is "always" (seedAccount sets it). Suites with a real first start
// show the controls as a person would: one tap on the page (middle zone,
// upper part: an empty book's 写下第一页 sits lower).
async function showReaderControls(page) {
  if (!(await page.locator(".reader.chrome-off").count())) return;
  // V10.100: a tap on a photo opens it full screen, so tap a bare spot.
  const spot = await page.evaluate(() => {
    const r = document.querySelector(".reader-stage").getBoundingClientRect();
    for (let y = r.top + r.height * 0.3; y > r.top + 4; y -= 8)
      for (const fx of [0.5, 0.35, 0.65]) {
        const x = r.left + r.width * fx;
        if (!document.elementFromPoint(x, y)?.closest(".photo-layer, .media-layer, .canvas-photo, button, a, [data-action]")) return [x, y];
      }
    return [r.left + r.width / 2, r.top + r.height * 0.3];
  });
  await page.mouse.click(spot[0], spot[1]);
  await page.waitForSelector(".reader:not(.chrome-off)");
  await page.waitForTimeout(250); // the bars fade in
}
module.exports.showReaderControls = showReaderControls;
module.exports.goTab = async (page, tab) => {
  // Studio is full-screen: leave it with its own ‹ before using the menu.
  if (await page.locator("#phone.in-studio").count()) {
    await module.exports.studioEdit(page); // the preview has its own ‹ (back to editing)
    await leaveStudio(page);
  }
  await leaveReader(page);
  // Growth has no tab since V6.6: open "My habits" from Home's today card.
  if (tab === "growth") {
    await page.locator('#navigation [data-page="home"]').click();
    await tapHidden(page, { action: "nav", page: "growth" });
    return;
  }
  await page.locator(`#navigation [data-page="${tab}"]`).click();
  if (tab === "studio") await module.exports.openToday(page);
};
// From the record sheet into today's editor (see goTab).
module.exports.openToday = async (page) => {
  await page.waitForSelector("#choose-dialog[open] .quick-sheet");
  if (await page.locator('[data-action="quick-continue"]').count()) await page.locator('[data-action="quick-continue"]').click();
  else
    await page.evaluate(() => {
      document.querySelector("#choose-dialog").close();
      const open = document.createElement("button");
      open.dataset.action = "edit-today";
      open.hidden = true;
      document.querySelector("#app").append(open);
      open.click();
    });
  await page.waitForSelector("#journal-canvas");
};
// New page photos open the photo editor; older suites keep the originals.
module.exports.skipPhotoEditor = async (page) => {
  await page.waitForSelector("#photo-editor[open] .pe-frame");
  await page.locator('#photo-editor [data-pe-action="cancel"]').click();
  await page.waitForSelector("#photo-editor:not([open])", { state: "attached" });
};
// Tap a bottom-menu tab as a person would (leaving full-screen Studio first),
// without continuing past the Studio start screen.
module.exports.menu = async (page, tab) => {
  if (await page.locator("#phone.in-studio").count()) {
    await module.exports.studioEdit(page); // the preview has its own ‹ (back to editing)
    await leaveStudio(page);
  }
  await leaveReader(page);
  if (tab === "growth") {
    await page.locator('#navigation [data-page="home"]').click();
    await tapHidden(page, { action: "nav", page: "growth" });
    return;
  }
  await page.locator(`#navigation [data-page="${tab}"]`).click();
};
// Since V6.7, Save shows the page just made in its book (page view); older
// suites then carry on from Home.
module.exports.homeAfterSave = async (page) => {
  await page.waitForSelector(".flip-page:not(.is-cover)");
  await leaveReader(page);
  await page.locator('#navigation [data-page="home"]').click();
  await page.waitForSelector(".hero");
};
// Since V6.8, Home's today card is a planner; habit check-ins are in "My
// habits". Suites that ticked a habit on Home only to write storage once add
// and remove a plan instead; the others open "My habits" first.
// V10.2: Home keeps the plans and habits folded into one line; open it first.
// V10.56: the plans are always open on Home (three in sight); nothing to unfold.
module.exports.openPlans = async (page) => {
  await page.locator(".today-planner.qu .qu-body").waitFor();
};
// V10.56: Home's journal cover opens the reader; a book's own page is
// reached from the shelf (pull the spine out, then 打开这本).
module.exports.openBookPage = async (page, id) => {
  await module.exports.menu(page, "books");
  const open = page.locator(`.pulled-book [data-action="book"][data-book="${id}"]`);
  if (!(await open.count())) await page.locator(`[data-action="pull-book"][data-book="${id}"]`).first().tap();
  await open.tap();
};
// One harmless change through the app's own store (so the journal is written
// to LocalStorage). V10.84: Home no longer shows 今天的小计划; the plan
// actions still exist (old plan data is kept), so a hidden tap on one that
// matches nothing makes the change.
const tapHidden = (page, attrs) =>
  page.evaluate((attrs) => {
    const b = document.createElement("button");
    Object.assign(b.dataset, attrs);
    b.hidden = true;
    b.id = "test-hidden-tap";
    document.querySelector("#app").append(b);
    b.click();
    b.remove();
  }, attrs);
module.exports.tapHidden = tapHidden;
// Round 11 (EXP-HOME-STORY): Home shows 选照片 (today-photos) and 手绘
// (today-draw) only while today has no page; then its ways are 写一句 / 录一段 /
// 拍一张 (today-camera, the same photo flow; the camera on the iPhone) / 更多.
// Tests about what comes after starting tap the button when Home shows it,
// else a real button with the same action (the handler Home used; a tap, so
// the photo picker still opens, for several photos — 拍一张 takes one from the
// camera; Home's own ways are covered by r11-home).
module.exports.homeStart = async (page, action) => {
  const shown = page.locator(`#app-scroll [data-action="${action}"]:visible`).first();
  if (await shown.count()) return shown.tap();
  const id = await page.evaluate((action) => {
    const b = document.createElement("button");
    b.id = "home-start-" + Math.random().toString(36).slice(2);
    b.dataset.action = action;
    b.textContent = action;
    b.style.cssText = "position:fixed;left:8px;top:8px;width:80px;height:44px;z-index:2147483647";
    b.addEventListener("click", () => setTimeout(() => b.remove(), 0));
    document.body.append(b);
    return b.id;
  }, action);
  return page.locator("#" + id).tap();
};
module.exports.touchStore = async (page) => {
  await tapHidden(page, { action: "plan-toggle", plan: "__none__" });
  await page.waitForFunction(() => localStorage.getItem("little-days.v1"));
};
// Habits (Labs, frozen with Growth) have no entry on Home since V10.84.
module.exports.openHabits = async (page) => {
  await tapHidden(page, { action: "nav", page: "growth" });
  await page.waitForSelector(".growth-habit");
};

// ---------- Journal Studio shell (V10.0) ----------
// The editor keeps four tools at the bottom (photo · text · stickers · more);
// every other tool, the page mode and the page's details live in the More
// sheet. Older suites reach them through these helpers.
const dockReady = async (target) => {
  const dock = target.locator(".tool-dock.sv-tools");
  if (await dock.isVisible()) return;
  // A phone hides the tools while typing: put the keyboard away first.
  await target.evaluate(() => document.activeElement?.blur?.());
  await dock.waitFor({ state: "visible", timeout: 5000 }).catch(async () => {
    await target.locator(".studio-stage").click({ position: { x: 3, y: 3 } });
    await dock.waitFor({ state: "visible" });
  });
};
module.exports.studioTool = async (target, id) => {
  // V10.25: 目录 is reached from 页面目录 (More → 页面目录 → 更多页面操作).
  if (id === "chapters") {
    const sheet = target.locator('.tool-sheet[data-tool-row="chapters"]');
    if (await sheet.count()) return sheet;
    await module.exports.studioMore(target);
    await target.locator('.more-grid [data-action="open-pages"]').click();
    await target.locator('#choose-dialog[open] [data-action="pages-more"]').click();
    await sheet.waitFor();
    return sheet;
  }
  // V10.24: mood is chosen in 页面信息 (More → 心情 opens it at the picker).
  if (id === "mood") {
    await module.exports.studioMore(target);
    await target.locator('.more-grid [data-action="mood-open"]').click();
    const details = target.locator('.tool-sheet[data-tool-row="details"]');
    await details.locator("#mood-picker").waitFor();
    return details;
  }
  const sheet = target.locator(`.tool-sheet[data-tool-row="${id}"]`);
  // V10.25: 图层 shows order / copy first; older suites use the exact numbers
  // and a text's words, which are folded under 精确调整 — open it for them.
  const precise = async () => {
    if (id === "layer" && (await sheet.locator("details.layer-precise:not([open]) > summary").count())) await sheet.locator("details.layer-precise > summary").click();
    return sheet;
  };
  if (await sheet.count()) return precise();
  await dockReady(target);
  // With something selected the bottom row is that item's tools (V10.1):
  // 图层 is there; for any other tool, × returns to the four tools first.
  if (await target.locator(".tool-dock.ctx").count()) {
    if (await target.locator(`.tool-dock.ctx [data-tool="${id}"]`).count()) {
      await target.locator(`.tool-dock.ctx [data-tool="${id}"]`).click();
      await sheet.waitFor();
      return precise();
    }
    await target.locator('.tool-dock.ctx [data-action="layer-deselect"]').click();
    await target.locator(".tool-dock:not(.ctx)").waitFor();
  }
  if (id === "stickers" || id === "more") await target.locator(`.tool-dock [data-tool="${id}"]`).click();
  else {
    if (!(await target.locator('.tool-sheet[data-tool-row="more"]').count())) await target.locator('.tool-dock [data-tool="more"]').click();
    await target.locator(`.more-grid [data-tool="${id}"]`).click();
  }
  await sheet.waitFor();
  return precise();
};
module.exports.studioMore = (target) => module.exports.studioTool(target, "more");
// Date · journal · time · name · caption · tags · delete.
module.exports.studioDetails = (target) => module.exports.studioTool(target, "details");
module.exports.studioClose = async (target) => {
  if (await target.locator(".tool-sheet").count()) await target.locator('[data-action="tool-close"]').click();
  await target.locator(".tool-sheet").waitFor({ state: "detached" });
};
// 照片+一句 / 随手写 / 自由排版 (More closes itself after the choice).
module.exports.studioMode = async (target, mode) => {
  await module.exports.studioMore(target);
  await target.locator(`[data-action="page-mode"][data-mode="${mode}"]`).click();
  await target.locator('.tool-sheet[data-tool-row="more"]').waitFor({ state: "detached" });
};
// A tile in More that starts something (draw-new, add-video, add-sound…).
module.exports.studioMoreAction = async (target, action) => {
  await module.exports.studioMore(target);
  await target.locator(`.more-grid [data-action="${action}"]`).click();
};
// 预览: sharing and export live here.
module.exports.studioPreview = async (target) => {
  if (await target.locator(".studio-stage.previewing").count()) return;
  await dockReady(target);
  await target.locator('.sv-top [data-action="studio-preview"]').click();
  await target.locator(".studio-stage.previewing").waitFor();
};
module.exports.studioEdit = async (target) => {
  if (!(await target.locator(".studio-stage.previewing").count())) return;
  await target.locator('.sv-top [data-action="studio-preview"]').click();
  await target.locator(".studio-stage:not(.previewing)").waitFor();
};
// A field of the page (name · time · caption · tags): in 页面信息.
module.exports.momentField = async (target, name) => {
  await module.exports.studioDetails(target);
  return target.locator(`[data-moment-field="${name}"]`);
};
// Back to the four tools (× in the selected item's row), if something is selected.
module.exports.studioDeselect = async (target) => {
  await dockReady(target);
  if (await target.locator(".tool-dock.ctx").count()) {
    await target.locator('.tool-dock.ctx [data-action="layer-deselect"]').click();
    await target.locator(".tool-dock:not(.ctx)").waitFor();
  }
};

// ---------- Settings V2 (V10.4) ----------
// Details (profile, Keeper, privacy notes, licences, samples, test log, labs)
// open in a bottom sheet from their row on the Settings page.
module.exports.settingsSheet = async (page, kind) => {
  // (A closed sheet's markup stays in the dialog, so only an open one counts.)
  const sheet = page.locator(`#choose-dialog[open] .s2-sheet[data-sheet="${kind}"]`);
  if (await sheet.count()) return sheet;
  const row = page.locator(`.s2 [data-action="settings-sheet"][data-sheet="${kind}"]`).first();
  await row.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await row.click();
  await sheet.waitFor();
  return sheet;
};
module.exports.closeSheet = async (page) => {
  if (await page.locator("#choose-dialog[open]").count()) await page.locator('#choose-dialog [data-action="choose-close"]').first().click();
  await page.waitForSelector("#choose-dialog:not([open])", { state: "attached" });
};

// V10.19: the magazine view's words sheet edits one Moment (or one photo) at
// a time. Writes each Moment's own line (null = leave it), in order.
module.exports.storyLines = async (page, lines) => {
  await page.locator('.qe-tools [data-action="story-text"]').tap();
  await page.waitForSelector("#choose-dialog[open] [data-sw-text]");
  const tabs = page.locator('#choose-dialog [data-action="sw-moment"]');
  const n = await tabs.count();
  for (const [i, line] of lines.entries()) {
    if (line == null) continue;
    if (n) {
      await tabs.nth(i).tap();
      await page.waitForFunction((at) => document.querySelectorAll('#choose-dialog [data-action="sw-moment"]')[at]?.getAttribute("aria-selected") === "true", i);
    }
    await page.locator('#choose-dialog [data-action="sw-target"][data-target="moment"]').tap();
    await page.waitForSelector('#choose-dialog [data-target="moment"][aria-selected="true"]');
    await page.locator("#choose-dialog [data-sw-text]").fill(line);
  }
  await page.locator('#choose-dialog [data-action="story-text-done"]').tap();
  await page.waitForSelector("#choose-dialog:not([open])", { state: "attached" });
};

// V10.29 · Quick Edit: the styles, the layouts and 调整分组 live in the
// 换个排版 panel (opened from the bottom bar, left open while you use it).
module.exports.storyLayoutPanel = async (page) => {
  if ((await page.locator('.qe-tools [data-panel="layout"]').getAttribute("aria-pressed")) !== "true") await page.locator('.qe-tools [data-panel="layout"]').tap();
  await page.waitForSelector(".qe-panel.qe-layout");
};
module.exports.storyStyle = async (page, style) => {
  await module.exports.storyLayoutPanel(page);
  await page.locator(`.qe-styles [data-action="story-style"][data-style="${style}"]`).tap();
};
// The next layout (what ↻ 重新排版 did before).
module.exports.storyNextLayout = async (page) => {
  await module.exports.storyLayoutPanel(page);
  const now = Number(await page.locator('.qe-variants [aria-pressed="true"]').getAttribute("data-variant").catch(() => "0")) || 0;
  await page.locator(`.qe-variants [data-variant="${(now + 1) % 3}"]`).tap();
};
module.exports.storyRegroup = async (page) => {
  await module.exports.storyLayoutPanel(page);
  await page.locator('.qe-panel [data-action="story-group"]').tap();
};
// Fonts and colours are folded in the words sheet until asked for.
module.exports.openTypeTools = async (page) => {
  if (!(await page.locator("#choose-dialog .sw-more[open]").count())) await page.locator("#choose-dialog .sw-more > summary").tap();
  await page.waitForSelector("#choose-dialog .sw-type", { state: "visible" });
};
module.exports.closeStoryPanel = async (page) => {
  if (await page.locator(".qe-panel").count()) await page.locator('.qe-panel .qe-done').tap();
  await page.waitForFunction(() => !document.querySelector(".qe-panel"));
};

// V10.41 (S1): sample days are kept out of books, Home, the Calendar and
// reading. Older suites were written with the sample days shown as part of
// the journal; this turns them into days the person saved (scenario D), so
// those suites keep testing what they were written for. (The sample cover
// gets one changed character: an untouched sample cover saved as the
// person's own is cleared on load, model.mjs — a real edit is kept.)
module.exports.ownSamples = async (page) => {
  await module.exports.touchStore(page);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("little-days.v1")); for (const e of s.entries) { e.isDemo = false; if (e.id === "sample-today") e.body = (e.body || "") + " "; } localStorage.setItem("little-days.v1", JSON.stringify(s)); });
  await page.reload();
  await page.waitForSelector(".hero");
};

// V10.41 (D1): the family book suggestions are no longer cards on the shelf.
// The private book presets they made (我们俩 / 宝宝成长) still exist; older
// suites start one through its action.
module.exports.suggestBook = async (page, preset) => {
  await page.evaluate((preset) => { const b = document.createElement("button"); b.dataset.action = "book-suggest"; b.dataset.preset = preset; b.id = "test-suggest"; document.body.append(b); }, preset);
  await page.locator("#test-suggest").click();
  await page.evaluate(() => document.querySelector("#test-suggest")?.remove());
};

// V10.52: the book editor folds tags / cover details / privacy and fields
// away; tests that fill them open every section first.
module.exports.openBookSections = (page) =>
  page.evaluate(() => document.querySelectorAll("#dialog-form details.book-more").forEach((d) => (d.open = true)));

// V10.65 (S1-1): a restore now shows what the backup holds first (继续),
// then asks once more. Drives both steps and closes the "已恢复" sheet.
// { cancel: "preview" | "confirm" } stops at that step instead.
async function restoreGo(page, { cancel = "", timeout = 30000 } = {}) {
  await page.waitForSelector('#choose-dialog[open] [data-action="restore-continue"]', { timeout });
  if (cancel === "preview") {
    await page.locator('#choose-dialog [data-action="restore-cancel"]').click();
    return;
  }
  await page.locator('#choose-dialog [data-action="restore-continue"]').click({ timeout });
  await page.waitForSelector("#confirm-dialog[open] #confirm-ok", { timeout });
  if (cancel === "confirm") {
    await page.locator("#confirm-dialog[open] #confirm-cancel").click();
    return;
  }
  // (A large restore keeps the page busy right after this tap: the click
  // itself may take as long as the restore — CAP-302, 132 MiB JSON under load.)
  await page.locator("#confirm-dialog[open] #confirm-ok").click({ timeout });
  await page.waitForSelector("#choose-dialog[open] [data-restore-done]", { timeout });
  await page.locator('#choose-dialog [data-restore-done] [data-action="choose-close"]').click({ timeout });
}
module.exports.restoreGo = restoreGo;

// V10.67: 备份我的手帐 first shows what goes in (and what does not); the file
// is made on 下载备份文件 / 选择保存位置. Drives both taps.
async function backupGo(page, scope = "") {
  await page.locator(`${scope} [data-action="backup"]`.trim()).first().click();
  await page.waitForSelector('#choose-dialog[open] [data-action="backup-go"]');
  await page.locator('#choose-dialog [data-action="backup-go"]').click();
}
module.exports.backupGo = backupGo;
// V10.109 · "go to the end of this line" for the platform the test runs on.
// On Linux End moves the caret to the line's end; on macOS Chromium End is
// "scroll to the end of the document" (the caret stays where it was, while
// anything on the page can still scroll) and the end of the line is ⌘→.
// v111 typed "（改）" in the middle of a title on a Mac because of this.
module.exports.END_OF_LINE = process.platform === "darwin" ? "Meta+ArrowRight" : "End";
// V10.109 · a browser without a system share sheet for files. Several tests
// were written on Linux Chromium, which has no Web Share, so 分享 falls back
// to saving the file and the test waits for that download. Chrome on macOS
// does offer navigator.share with files (and headless it never answers), so
// those tests stalled on a Mac. They now say plainly which browser they mean.
module.exports.noFileShare = (context) =>
  context.addInitScript(() => {
    delete Navigator.prototype.share;
    delete Navigator.prototype.canShare;
  });
