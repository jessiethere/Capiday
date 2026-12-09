// CAP-302/303 Simulator check · step 3, after the app was deleted and installed
// again (a new phone): the backups are offered; 恢复已有手帐 → the newest →
// the app's own restore (read in place, piece by piece) → the video byte for
// byte (SHA-256) and it plays.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 150 && !document.querySelector(".hero, #navigation"); i++) await wait(200);
let offer = "";
// Up to a minute: a first start on a new Simulator is slow, and the App asks
// iCloud again while it is not ready (CAP-303).
const offerT0 = performance.now();
for (let i = 0; i < 240 && !offer; i++) {
  await wait(250);
  offer = document.querySelector("#choose-dialog[open] .icloud-first-sheet")?.innerText || "";
}
if (!offer) return JSON.stringify({ error: "no offer", events: JSON.parse(localStorage.getItem("little-days.events") || "[]").map((e) => e.e).slice(-10) });
const offerAfterS = Math.round((performance.now() - offerT0) / 100) / 10;
document.querySelector('[data-action="icloud-first-restore"]').click();
for (let i = 0; i < 60 && !document.querySelector('#choose-dialog[open] [data-action="icloud-pick"]'); i++) await wait(250);
const names = [...document.querySelectorAll('[data-action="icloud-pick"]')].map((b) => b.dataset.name);
const t0 = Date.now();
document.querySelector('[data-action="icloud-pick"]').click();
for (let i = 0; i < 1200 && !document.querySelector('#choose-dialog[open] [data-action="restore-continue"], #choose-dialog[open] [data-restore-problem]'); i++) await wait(250);
const problem = document.querySelector("#choose-dialog[open] [data-restore-problem]")?.dataset.restoreProblem || "";
if (problem) return JSON.stringify({ offer: offer.slice(0, 120), names, problem });
const checkedMs = Date.now() - t0;
document.querySelector('[data-action="restore-continue"]').click();
for (let i = 0; i < 60 && !document.querySelector("#confirm-dialog[open] #confirm-ok"); i++) await wait(250);
const ask = document.querySelector("#confirm-message")?.innerText?.replace(/\s+/g, " ").slice(0, 200) || "";
// The restore ends on the App's own 「恢复完成」 sheet (no reload).
const t1 = Date.now();
document.querySelector("#confirm-ok").click();
for (let i = 0; i < 2400 && !document.querySelector("#choose-dialog[open] [data-restore-done], #choose-dialog[open] [data-restore-problem]"); i++) await wait(250);
const done = document.querySelector("#choose-dialog[open] [data-restore-done]")?.innerText?.replace(/\s+/g, " ").slice(0, 200) || "";
const failed = document.querySelector("#choose-dialog[open] [data-restore-problem]")?.dataset.restoreProblem || "";
return JSON.stringify({ offerAfterS, offer: offer.replace(/\s+/g, " ").slice(0, 200), names, picked: names[0], checkedMs, ask, restoreMs: Date.now() - t1, done, failed });
