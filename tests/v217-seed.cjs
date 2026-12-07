// V10.112 · Synthetic 22-page journal for book style / page order / page ratio
// tests: pages the App laid out, pages arranged by hand (photo + words on a
// white card), a photo background, fonts and frames chosen by hand (older
// pages, no mark), a page marked as chosen by hand, a words-only page.
// Library photos only (no real data); written once into the browser's store.
function seedMixedBook() {
  const s = JSON.parse(localStorage.getItem("little-days.v1"));
  const base = s.books.find((b) => !b.memory) || s.books[0];
  const book = { ...structuredClone(base), id: "mix", title: "混合测试本", description: "" };
  for (const k of ["bookStyle", "pageOrder", "customOrder", "memory", "pageRatio", "stories"]) delete book[k];
  s.books = s.books.filter((b) => b.id !== "mix").concat(book);
  const photo = (id, ref, extra = {}) => ({ id, kind: "photo", text: ref, mediaRef: "photo:" + ref, x: 50, y: 34, w: 80, h: 48, scale: 1, rotation: 0, frame: "bare", crop: { x: 50, y: 50, zoom: 1 }, aspect: 0.8, ...extra });
  const words = (id, text, extra = {}) => ({ id, kind: "text", text, x: 50, y: 78, w: 70, scale: 1, rotation: 0, fontId: "serif", fontSize: 14, color: "#2F2A26", align: "left", weight: 400, spacing: 0, box: { color: "#FFFFFF", opacity: 0.92 }, ...extra });
  const pics = ["coffee-cheers", "latte-art", "latte-beans", "corner-cafe", "workday-coffee", "desk-corner", "brunch", "good-bowl", "fresh-salad", "home-dinner", "pizza", "dinner-out"];
  const pages = [];
  let n = 0;
  const day = (i) => {
    const d = new Date(2025, 2, 1 + i);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const add = (kind, m) => pages.push({ kind, m: { id: `mx${++n}`, time: `${String(8 + (n % 10)).padStart(2, "0")}:${String((n * 7) % 60).padStart(2, "0")}`, title: "", body: "", bookId: "mix", template: "minimal", font: "serif", media: [], ...m } });
  for (let i = 0; i < 8; i++) add("auto", { layoutTemplate: "scrapbook", layoutEdited: false, title: `自动排版 ${i + 1}`, layers: [photo(`p${n + 1}a`, pics[i % pics.length]), { id: `t${n + 1}`, kind: "text", gen: true, bind: "title", text: `自动排版 ${i + 1}`, x: 50, y: 86, w: 80, scale: 1, rotation: 0, fontId: "serif", fontSize: 12 }] });
  for (let i = 0; i < 3; i++) add("card", { layers: [photo(`p${n + 1}c`, "little-cactus", { y: 30, w: 100, h: 56 }), words(`w${n + 1}`, "又发现个问题 " + (i + 1))] });
  for (let i = 0; i < 3; i++) add("arranged", { layoutTemplate: "scrapbook", layoutEdited: true, layers: [photo(`p${n + 1}e`, pics[(i + 3) % pics.length], { x: 40, y: 40, w: 60, h: 40 }), words(`w${n + 1}`, "自己排的一页 " + (i + 1), { y: 80 })] });
  for (let i = 0; i < 2; i++) add("photoBg", { backdrop: "photo:cherry-blossom", layers: [words(`w${n + 1}`, "樱花背景 " + (i + 1), { y: 50 })] });
  for (let i = 0; i < 2; i++) add("ownFont", { layers: [photo(`p${n + 1}f`, pics[(i + 6) % pics.length]), words(`w${n + 1}`, "我挑的楷体 " + (i + 1), { fontId: "kai" })] });
  for (let i = 0; i < 2; i++) add("ownFrame", { layers: [photo(`p${n + 1}g`, pics[(i + 8) % pics.length], { frame: "polaroid", w: 60, h: 45 }), words(`w${n + 1}`, "拍立得是我选的 " + (i + 1))] });
  add("marked", { layers: [photo(`p${n + 1}h`, pics[10]), words(`w${n + 1}`, "标记过的宋体", { fontId: "song", styleOwn: { font: true } })] });
  add("textOnly", { layoutTemplate: "text", title: "只有字的一页", body: "今天走了很远的路。", layers: [] });
  // V10.117 (CAP-120 N1): a page whose words really run from the top to the
  // bottom of a 9:16 page — the one that still needs too much shrinking for
  // 1:1 (pages that came from 4:5 sit in the middle band and now shrink less).
  // Round 8 (CAP-228 tiers): 14 pt shrunk for 1:1 is about 8.8 pt as shown —
  // readable, so it now only gets the plain note. 10 pt (about 6.3 pt as
  // shown) is the case that must still keep its shape and say so.
  add("tall", { layoutTemplate: "scrapbook", layoutEdited: true, pageRatio: "9:16", layers: [words(`w${n + 1}a`, "最上面的一行字", { y: 4, fontSize: 10 }), words(`w${n + 1}b`, "最下面的一行字", { y: 96, fontSize: 10 })] });
  s.entries = s.entries.filter((e) => !String(e.id).startsWith("mixday-"));
  pages.forEach((p, i) => {
    const date = day(i);
    let entry = s.entries.find((e) => e.date === date && !e.isDemo);
    if (!entry) {
      entry = { id: "mixday-" + date, date, title: "", body: "", mood: "", bookId: "mix", photo: "", template: "minimal", font: "serif", layers: [], media: [], moments: [], fieldValues: {}, isDemo: false, updatedAt: new Date().toISOString() };
      s.entries.push(entry);
    }
    entry.moments = (entry.moments || []).concat(p.m);
  });
  localStorage.setItem("little-days.v1", JSON.stringify(s));
  return pages.map((p) => ({ id: p.m.id, kind: p.kind }));
}
module.exports = { seedMixedBook };
