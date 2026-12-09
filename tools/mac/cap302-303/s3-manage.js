// CAP-303 Simulator check · step 4: 管理 iCloud 备份 → delete one old-phone
// backup by hand (asked in the page first); the app's own delete.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 150 && !document.querySelector(".hero, #navigation"); i++) await wait(200);
await wait(1500);
document.querySelector('#choose-dialog[open] [data-action="icloud-first-skip"], #choose-dialog[open] [data-action="choose-close"]')?.click();
document.querySelector(".settings-gear")?.click();
for (let i = 0; i < 50 && !document.querySelector('[data-action="icloud-manage"]'); i++) await wait(200);
document.querySelector('[data-action="icloud-manage"]').click();
for (let i = 0; i < 60 && !document.querySelector(".icm-row"); i++) await wait(250);
const before = [...document.querySelectorAll(".icm-row")].map((r) => r.dataset.name);
document.querySelector('[data-action="icloud-delete"][data-name="__NAME__"]').click();
for (let i = 0; i < 60 && !document.querySelector("#confirm-dialog[open]"); i++) await wait(250);
const ask = document.querySelector("#confirm-message")?.innerText || "";
document.querySelector("#confirm-ok").click();
for (let i = 0; i < 60 && document.querySelectorAll(".icm-row").length === before.length; i++) await wait(250);
const after = [...document.querySelectorAll(".icm-row")].map((r) => r.dataset.name);
return JSON.stringify({ before, ask, after, toast: document.querySelector("#toast")?.innerText || "" });
