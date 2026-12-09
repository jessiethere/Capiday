// CAP-302/303 Simulator check · step 2: 现在备份到 iCloud (the app's own button):
// the streamed .capiday, checked by the app, copied into the (fake) iCloud folder.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 150 && !document.querySelector(".hero, #navigation"); i++) await wait(200);
await wait(1500);
document.querySelector("#choose-dialog[open]") && document.querySelector('[data-action="icloud-first-skip"], [data-action="choose-close"]')?.click();
document.querySelector(".settings-gear")?.click();
for (let i = 0; i < 50 && !document.querySelector('[data-action="icloud-now"]'); i++) await wait(200);
if (!document.querySelector('[data-action="icloud-now"]')) return JSON.stringify({ error: "no icloud-now", settings: (document.querySelector("#app")?.innerText || "").replace(/\s+/g, " ").slice(0, 400), shell: Boolean(window.capidayFiles?.icloud) });
const t0 = Date.now();
localStorage.removeItem("little-days.icloud-state");
document.querySelector('[data-action="icloud-now"]').click();
let st = null;
for (let i = 0; i < 1200; i++) {
  await wait(500);
  st = JSON.parse(localStorage.getItem("little-days.icloud-state") || "null");
  if (st && st.state !== "working") break;
}
return JSON.stringify({ state: st, last: JSON.parse(localStorage.getItem("little-days.icloud-last") || "null"), ms: Date.now() - t0 });
