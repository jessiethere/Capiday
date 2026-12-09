# QA-R10-2 · 多日导入草稿（Multi-day Import Drafts）· 架构说明

**状态：Founder 已批准方案 B 和第 10 节八项（2026-12-08）· 已实现（V10.128）· Developer Tested（只有浏览器）· 等独立 QA 和真机**（批准只覆盖 `kv` 表的 `little-days.import-draft` 一条记录；超出范围的存储变更要停下来另写说明）

- 日期：2026-12-08（第 11 轮期间写，只有文档，没有改代码）。
- 相关：`BUG_BACKLOG.md` QA-R10-2（新手帐草稿确认前写进存储）、QA-R10-3（删掉草稿书后 `recordedDays` 还留着那几天）、QA-R10-4（导入已有手帐的预览不能调整）；`docs/APPEND_TO_BOOK_PLAN.md` 第 8 节（内存预览）、9.6（三个选项 A / B / C）、9.7 第 3 条。
- 内部名：回忆工坊 / `memoryStudio`。界面名：多日导入。
- 下面说的「现在的代码」都是 `Public/app.js` 当前分支（和构建 19 的导入代码相同：`git diff 011181f HEAD` 里没有导入相关改动）。行号是大约位置。

## 0. Founder 的要求（本说明要满足的）

1. 没确认的导入内容不属于任何正式手帐：不出现在书架、日历、首页记录、手帐统计里。
2. 退出或重开 App 以后，可以继续整理草稿。
3. 用户可以删除草稿。
4. 只有确认时才新建一本书，或往已有手帐里加页。
5. 防止重复提交。
6. 处理失败恢复、媒体引用和孤儿文件清理。
7. 不影响已有手帐和备份。

## 1. 现在的代码怎么做（事实）

| 环节 | 代码 | 现在的行为 |
|---|---|---|
| 存储 | `Public/js/meta-store.mjs`（`little-days-meta` 库，版本 1，一个 `kv` 表）；`Public/js/model.mjs` `Store.update` | 整本手帐是一份 JSON，存在 `kv` 的 `little-days.v1` 键下，LocalStorage 的 `little-days.v1` 是镜像（放不下时 `little-days.v1-mirror = off`）。`kv` 里还有旁路键：快照 `little-days.v1.snap.*`、恢复前快照 `little-days.v1.before-restore.*`、`little-days.media-sha`，用 `putVerified` 写（写完读回比对） |
| 媒体 | `Public/js/media.mjs`（`little-days-media` 库，版本 1，`media` 表，`keyPath: "id"`） | 字节是 `ArrayBuffer`，页面里只存 `media:<id>` |
| 导入中 | `importMemory()`（约 22492 行）、`writeImportSession()`（约 22171 行） | 每个文件**先**把 id 记进 LocalStorage `little-days.memory-import`（导入账本），再 `media.put`。取消 / 失败：`removeUnusedMedia(written)`。重开 App：`cleanupMemoryImport()`（约 22368 行）删掉账本里没被任何页用到的文件。Web Lock `capiday-memory-import` 防止另一个窗口启动时误删 |
| 创建新手帐 | `finishNewMemoryBook()` → `buildMemoryBook()`（约 22755 行） | **一次 `store.update` 就写进正式手帐**：新书 `memory.state: "draft"`、页、为它新建的日子（`memory.newDays`）、当天未保存草稿里也放一份。写完清导入账本。这就是 QA-R10-2 |
| 新手帐草稿怎么被「藏」 | `unfinishedMemoryIds()` / `homeState()`（约 1207 行） | 只有首页（本周、集章、「N 本」）把它排除。**书架**显示它（标「还没做完」+「继续导入」，约 4978 行），**日历**的手帐筛选（`calendarBookChips`，约 1655 行）和日期都算它，**备份**会带上它。`Store.update` 每次都跑 `syncRecordedDays`，所以草稿页的日期被写进 `recordedDays`（QA-R10-3） |
| 导入已有手帐 | `buildAppendPreview()`（约 22844 行）、`commitAppend()`（约 22912 行）、`cancelAppend()` | 预览只在内存（`memoryStudio.preview`）。确认：`appendSaving` 防重 → `media.missing` 检查 → 一次 `store.update`（目标还在才写、按页 id 去重、自定义顺序追加 `customOrder`）→ `store.stored()` → `removeUnusedMedia(pv.written)` 删掉跳过的文件 → 清账本。**强退会丢预览**，文件下次启动被清掉 |
| 没有日期的项 | `memoryStudio.step = "dates"`（约 22616 行） | 只在内存，强退也会丢 |
| 删文件的唯一出口 | `removeUnusedMedia(ids)`（约 22198 行） | 先算整本手帐用到的 id（`mediaReferences(state())`），再加上写一句草稿用到的 id（`JotDrafts.draftMediaIds`），只删「没人用」的。`media.remove` 在 `app.js` 里只有这一处调用（已 grep 核对）。调用它的地方：备份结束释放（约 3598）、最近删除清空（约 13766）、导入取消 / 失败、`commitAppend` / `cancelAppend`、`discardMemoryBook`（约 24632）、`cleanupMemoryImport`。**没有「扫描全库删孤儿」的逻辑** |
| 备份 | `backupState()`（约 3427 行）、`Public/js/capiday-format.mjs` 158 行 | 备份 = `state()` + 写一句草稿（`s.jotDrafts`）+ 隐私选项；媒体只收 `mediaReferences(snapshot)` 引用到的文件。iCloud 自动备份走同一条路 |
| 恢复前 | `settleBeforeRestore()`（约 17671 行） | 现在会直接放弃导入已有手帐的预览和 dates 步骤 |

先例：写一句草稿（`Public/js/jot-drafts.mjs`）就是「不在正式手帐里的草稿」：存在 LocalStorage `little-days.jot-drafts`，不算进任何统计，它用到的文件受 `removeUnusedMedia` 保护；**但它会进备份**（`s.jotDrafts`）。本说明的草稿按 Founder 要求**不进备份**，这是和写一句草稿刻意不同的地方。

## 2. 方案比较

| | A 现状 | **B 草稿放在 `little-days-meta` 的 `kv` 表里，一个新键（推荐）** | C 新建一个独立 IndexedDB 库 | D LocalStorage 新键 | E 隐藏暂存书（第 9 轮已不批准） |
|---|---|---|---|---|---|
| 做法 | 新手帐写进手帐当草稿书；已有手帐只在内存 | 两种导入都先存成一份草稿记录（键 `little-days.import-draft`），确认时才写进 `little-days.v1` | 同 B，但放在新库 `little-days-import-drafts`（版本 1，自己的表） | 同 B，但放在 LocalStorage | 草稿书 + `memory.appendTo` 写进手帐 |
| 要求 1（不进书架 / 日历 / 首页 / 统计） | 不满足（书架、日历、`recordedDays`） | 满足（不在 `state()` 里，所有页面自然看不到） | 满足 | 满足 | 不满足 |
| 要求 2（重开继续） | 只有新手帐能继续 | 满足 | 满足 | 满足，但大批导入可能写不下 | 满足 |
| 进备份吗 | 新手帐草稿进 | 不进 | 不进 | 不进 | 进 |
| 新的存储 | 无 | `kv` 里一个新键（不升级数据库版本） | 一个新数据库 | 一个新 LocalStorage 键 | 一个新可选字段 |
| 旧版本（构建 19）打开 | — | 不认识这个键，忽略；草稿看不到 | 不打开这个库，忽略 | 忽略 | 显示成一本「没做完的回忆书」 |
| 主要风险 | QA-R10-2 / 3 / 4 都留着 | 要给 `removeUnusedMedia` 加保护；`kv` 的合并写入 `write()` 不能用于草稿（必须用 `putVerified`） | 多一个库要打开、处理 `onblocked`、多一套读写代码；好处只是隔离 | WebKit LocalStorage 约 5 MB，和手帐镜像 `little-days.v1` 共用：大草稿可能把手帐镜像挤掉（触发 `v1-mirror = off`）或草稿自己写不进；同步写，大 JSON 会卡界面 | Founder 已否决 |
| 工作量（估计） | 0 | 5 – 7 天开发 + 自测，独立 QA 另算 | B + 约 1 天 | 比 B 少约 1 天 | — |

**不选的做法，明确写出来**：给 `little-days-meta` 或 `little-days-media` **新增对象存储**（要把数据库版本从 1 升到 2）。构建 19 用 `open(…, 1)` 打开一个版本 2 的库会得到 `VersionError`，`meta.read()` 失败 → 启动时进入「手帐读不出来」的保护界面（`decideJournalOpen` → `showJournalRescue`）。也就是说**一旦有人从新构建降回构建 19，整本手帐打不开**。所以这两个库的版本号不能动。`docs/STORAGE_ARCHITECTURE.md` 第 5 节第 3 条（「只新增对象存储……数据库版本升级时 onupgradeneeded 只做新建」）对降级不安全，建议 Founder 批准后把那一条改掉（本次不改那份文档）。

**推荐 B 的理由**：唯一同时满足 7 项、不改手帐结构、不改备份、降级不会出事的做法；用的是已经在用、写完会读回比对的 `MetaStore.putVerified` / `read` / `remove`，不需要新的数据库代码。C 只多了「隔离」这一点好处，代价是多一套打开和出错处理。D 的容量风险正好落在手帐镜像上，不值得。

以下第 3 – 9 节都按 B 写。

### 草稿记录长什么样（B）

`kv` 键 `little-days.import-draft`（**不能**以 `little-days.v1.` 开头，否则会被快照清理 `RS.SNAPSHOT_PREFIX` / `BEFORE_RESTORE_PREFIX` 的前缀扫描碰到），值是一段 JSON：

```
{ format: 1, id, createdAt, updatedAt,
  status: "editing" | "committing" | "discarding",
  mode: "new" | "append",
  targetId,                 // 导入已有手帐时
  book,                     // 创建新手帐时：将来那本书的完整对象，id 先定好，memory.state 将来写 "saved"
  items,                    // importMemory 产出的每一项（media:<id>、文件名、拍摄时间、来源……）
  choices,                  // 重复项怎么办、没日期的项放哪天
  pages: [{ date, moment }],// 已经排好的页，moment.id 先定好
  written: [mediaId…],      // 这次导入写进媒体库的每一个文件（含视频封面、Live Photo 的动态部分）
  skipped }
```

- 第一版只允许**一份**未完成的导入（再开始一次新的导入时先问：继续那一份 / 删掉它）。要支持多份，键改成 `little-days.import-draft.<id>`，其余不变。
- 大小：只有文字和数字（每页的图层位置等），不含任何媒体字节。估计每页 1 – 3 KB，200 页约 0.5 MB（**估计，没测**）。

## 3. 草稿的生命周期（状态与转换）

| 状态 | 在哪里 | 用户看到 | 进入方式 |
|---|---|---|---|
| 导入中 | 内存 + 导入账本 `little-days.memory-import` | 进度条、取消 | 选完照片 / 视频（现有 `importMemory`） |
| 草稿 `editing` | `kv` `little-days.import-draft` | 预览 / 整理页；多日导入开始页的「继续上次未完成的导入」 | 导入结束，草稿写好并读回比对 |
| 提交中 `committing` | 同上 | 按钮转圈、不能再点 | 点「确认导入」/「完成，留下这本」 |
| 放弃中 `discarding` | 同上 | 「正在删除」 | 点「不要了」并确认 |
| （没有记录） | — | 正式手帐里有了新页 / 新书；或什么都没有 | 提交或放弃全部做完 |

转换：

1. **导入中 → 草稿**：`importMemory` 结束时（包括「没有拍摄日期，先选日期」那一步之前——dates 步骤也存进草稿，强退能继续）。顺序：先 `putVerified` 写草稿（`written` = 账本里的全部 id）→ 读回成功 → **再**清导入账本。草稿写不进（空间不足等）：不清账本、留在内存里继续，明确提示「这次导入没能存成草稿，退出会丢失」；手帐不受影响。
2. **草稿内整理**：每次改动（补一句、删一页 / 一项、选日期、重复项、新手帐的书名 / 封面 / 比例 / 风格）都在内存里改，然后 `putVerified` 整份写回。写失败：界面保留改动并提示，可重试；手帐不受影响。
3. **草稿 → 提交中 → 没有记录**：见第 6 节。
4. **草稿 → 放弃中 → 没有记录**：先把 `status` 写成 `discarding` → `removeUnusedMedia(written)`（排除这份草稿自己的保护）→ `metaStore.remove(键)`。
5. **目标手帐不在了**（导入已有手帐，手帐在别处被删、或恢复备份后不在）：草稿留着，开始页写「《…》已经不在了」，可以「换一本」（沿用现有 `retargetAppend`，按新手帐的比例重排）、「改成新建手帐」、或「不要了」。不会静默换书。
6. **草稿读不出来**（JSON 坏了）：不删、不覆盖；提示「上次的导入草稿读不出来」，给「删掉它」。手帐不受影响。

能编辑到什么程度（同时回应 QA-R10-4）：草稿里的页不在 `state()` 里，所以**工作室、整本书风格、管理页面这些从 `state()` 读页的功能在确认前用不了**。草稿里能做：逐页补一句、删一页 / 一项、改日期选择、重复项选择、新手帐的书名 / 封面 / 比例 / 风格（重排用现有 `memoryMoment` / `layoutStoryPage`，新书不在 `state()` 时用现有的 `buildingBook` 机制提供书的样式）。完整编辑在确认后照常做。**这比现在「创建新手帐」少了一些确认前能做的事**（现在草稿书在手帐里，能进工作室），需要 Founder 同意（第 10 节第 3 条）。

## 4. 存储位置

| 东西 | 位置 | 变化 |
|---|---|---|
| 草稿（文字、页的排版、选择、文件 id 清单） | IndexedDB `little-days-meta` → `kv` → 键 `little-days.import-draft` | **新增一个键**（不新增表、不升级版本） |
| 草稿用到的照片 / 视频 / Live Photo 字节 | IndexedDB `little-days-media` → `media`，和手帐的文件同一张表、同一种记录 | 不变（不新增记录类型，不加字段） |
| 导入中的文件账本 | LocalStorage `little-days.memory-import` | 不变（现有键，含义不变：只管「导入中」这一段） |
| 正式手帐 | `kv` `little-days.v1`（+ LocalStorage 镜像） | 确认前**一个字节都不变** |

iPhone 上这些都在 WKWebView 的默认数据存储里（`LittleDaysWebShellView.swift` `websiteDataStore = .default()`），和手帐同一个地方。iOS 整机备份是否包含 WebKit 的 IndexedDB 没有验证，本说明不依赖它。

写草稿只用 `MetaStore.putVerified`（单独一次写入、读回比对），**不能**用 `MetaStore.write()`：后者为手帐做了合并，只保留最新一份待写值、不管键是什么（`meta-store.mjs` 注释已写明）。

## 5. 媒体引用机制

1. **字节只在媒体库**：草稿里只有 `media:<id>` 字符串；LocalStorage 和草稿记录里都不放任何字节（项目规则）。
2. **谁拥有这些文件**：`written` 是这次导入写进媒体库的全部 id。这些 id 都是导入时新生成的 UUID，确认前不会被手帐的其他页引用。
3. **保护**：给 `removeUnusedMedia` 的「正在使用」名单再加一类：草稿里 `pages` 和 `items` 引用的 id（和现在保护写一句草稿的做法一样）。因为 `media.remove` 只从这一个函数调用，改这一处就覆盖了所有删除路径（备份结束释放、清空最近删除、放弃回忆书、导入取消……）。草稿自己被提交或放弃时，调用方把「这份草稿」排除在保护之外，否则它跳过的文件永远删不掉。
4. **显示**：草稿页的缩略图用 `media.acquire(ids, "draft")` 拿 URL，离开时释放；和现有的作用域机制一样。
5. **确认前检查**：沿用 `commitAppend` 的 `media.missing(refs)`：任何一页用到的文件读不到，就不提交，告诉用户是哪几页（现在是直接放弃，草稿方案里改成留在草稿、让用户删掉那几项再提交）。
6. **孤儿文件清理**：
   - 导入中：现有账本 + `cleanupMemoryImport()`，不变。
   - 导入中 → 草稿：先写草稿、读回成功，再清账本。两步之间强退：账本还在，下次启动 `cleanupMemoryImport` 会调 `removeUnusedMedia`，而草稿已经保护这些 id，所以不会被删。
   - 提交后：`removeUnusedMedia(written)` 只删这次跳过的文件（重复项、不导入的没日期项）；用上的文件已经被手帐引用。
   - 放弃：`removeUnusedMedia(written)`，只删没人用的。
   - 剩下的风险（如实写）：草稿记录坏了读不出 id 清单时，那些文件会留在媒体库里、占空间、看不见。第一版不做全库扫描删除；以后要做，按 `docs/STORAGE_ARCHITECTURE.md` 第 5 节第 4 条「先标记、显示给用户、再执行」。
7. **占用空间**：设置里的「已用空间」按 `media.usage(state)` 算，只算手帐引用的文件，草稿的文件不在里面。建议在草稿页写「这次导入约 X MB，还没加进手帐」。

## 6. 最终提交的原子性

正式写入只有**一次 `store.update`**（整份 JSON 一次写，`Store.update` 先写 LocalStorage 镜像、再写 IndexedDB，写失败抛错或 `stored()` 为 false）。草稿删除和手帐写入在两个地方，做不到同一个事务，所以用「状态标记 + 可重复执行 + 启动时核对」来保证结果：

1. 按钮点下立即禁用；内存标志（沿用 `appendSaving`）挡住第二次点击。
2. `putVerified` 把草稿 `status` 写成 `committing`。写不进 → 停，什么都没改，提示可重试。
3. `media.missing` 检查（第 5 节第 5 条）。
4. **一次 `store.update`**：
   - 新手帐：草稿里那本书的 id 已经在 `s.books` 里 → 什么都不做（已经提交过）；否则 push 这本书（`memory.state: "saved"`）和它的全部页（没有那天就建一天，示例日让位，和现在的 `buildMemoryBook` 一样）。
   - 已有手帐：沿用 `commitAppend` 的写法：目标还在才写；页 id 已在那一天就跳过；自定义顺序的手帐把新 key 追加到 `customOrder` 末尾（D3，已批准）；不改目标手帐的封面、标题、比例、设置、已有页。
5. `await store.stored()`。失败：手帐里按「页 id 在不在」判断有没有写进去（和现在的 `commitAppend` 一样）；没写进去 → 草稿 `status` 回到 `editing`，提示「没有导入成功，手帐没有改动」。
6. `removeUnusedMedia(written)`（排除本草稿的保护），删掉跳过的文件。
7. `metaStore.remove("little-days.import-draft")`。
8. 打开阅读器到第一张新页（现有行为）。

**防重复提交**的三层：按钮禁用 + 内存标志；`store.update` 里按书 id / 页 id 去重（再执行一次也只有一份）；草稿的 `committing` 状态让重开 App 后不会再出现「确认」按钮，而是先核对（第 9 节）。

**不新增任何手帐字段**：判断「已经提交过」只靠草稿里先定好的书 id 和页 id。

## 7. 草稿与备份的关系

- 草稿**不进备份**：`backupState()` 只取 `state()` + 写一句草稿 + 隐私选项；`.capiday` 和 JSON 备份的媒体只收 `mediaReferences(snapshot)` 引用到的文件。草稿和它的文件都不在里面，iCloud 自动备份也一样。**备份格式不变，备份大小不变**。
- 后果：换手机、在新设备上恢复备份，没确认的导入不会跟过去。界面要写清楚：「没完成的导入只存在这台设备上，不会进备份」（新文案，等 Founder 确认）。
- 同一台设备恢复备份：恢复只替换 `little-days.v1`，不删媒体库里的文件（恢复路径不调用 `removeUnusedMedia`，已核对），所以草稿和它的文件都还在。建议**保留草稿**（它不是手帐数据）：恢复后如果目标手帐不在了，走第 3 节第 5 条。`settleBeforeRestore()` 现在会放弃导入已有手帐的预览，改成「草稿存好、保留」。
- 手帐快照（`little-days.v1.snap.*`、恢复前快照）只复制 `little-days.v1`，不含草稿；「撤销恢复」不会动草稿。
- 正在备份时提交：备份开始时已经截好手帐，新页不在这次备份里（现在就是这样）。
- 和写一句草稿的区别（写一句草稿进备份）是刻意的；以后如果 Founder 想让导入草稿也进备份，那会是备份格式改动，需要另外批准。

## 8. 和旧版本的兼容（含降级）

**硬规则**：`little-days-meta`、`little-days-media` 的数据库版本号保持 1；不改名任何存储键；不改 `little-days.v1` 的结构。

| 情况 | 结果 |
|---|---|
| 新构建写的数据，用构建 19（或 18）打开（TestFlight 装回旧构建） | 手帐正常（没有新字段）。构建 19 不读 `little-days.import-draft`，**草稿看不到、不能继续也不能删**；草稿的文件留在媒体库、占空间、看不见。构建 19 启动时的 `cleanupMemoryImport` 只看导入账本，而草稿存好后账本已经清了，所以**不会删草稿的文件** |
| 降级刚好发生在「导入中」（账本还在） | 构建 19 启动时按现有规则删掉这些文件——和今天强退的结果一样，没有新风险 |
| 降级后又升回新构建 | 草稿重新出现。如果在旧构建里删了目标手帐 → 第 3 节第 5 条；如果文件不见了 → 提交前的 `media.missing` 会拦住 |
| 构建 ≤ 19 留下的「没做完的回忆书」（在 `little-days.v1` 里，`memory.state: "draft"`） | **不迁移、不改数据**，现有的继续 / 完成 / 放弃代码照常工作。它们仍然在书架和日历筛选里（老问题）。可选：加一个只读过滤（像 `homeState()` 那样）让它们只出现在多日导入的「继续」列表里，不改数据（第 10 节第 4 条） |
| 新构建做的备份，在构建 16 – 19 恢复 | 格式完全一样（不含草稿），没问题 |
| 旧构建的备份（含旧草稿书）在新构建恢复 | 按上面「旧草稿书」处理 |
| 确认后写进手帐的数据，用构建 19 打开 | 和今天的回忆书 / 导入页一样的字段（`memory.state: "saved"`、普通页），构建 19 能读 |
| Swift（`Models.swift`、Core 测试） | **不用改**：草稿不在手帐 JSON 里 |
| 两个窗口（在线链接开了两个标签页） | 沿用 Web Lock `capiday-memory-import`：持锁的窗口才能编辑 / 提交草稿；另一个窗口只显示「另一个窗口正在整理这次导入」。写草稿前比对 `updatedAt`，不覆盖较新的一份 |

## 9. 强退、异常退出与失败恢复

启动顺序：手帐打开后，先跑现有 `cleanupMemoryImport()`（它已经知道草稿要保护的 id），再读草稿：

| 什么时候断的 | 下次启动 |
|---|---|
| 选照片中 / 导入中 | 现有规则：账本里没被用到的文件删掉；没有草稿；手帐不变 |
| 草稿写好、账本还没清 | 草稿在；账本里的 id 都被草稿保护，不删；清掉账本；草稿可继续 |
| 草稿整理中（某次改动没写完） | 草稿是上一次写成功的版本（`putVerified` 要么整份写进、要么没写）；最后一次改动可能丢失 |
| `committing`，手帐里**有**这次的全部页（和新书） | 当作已提交：做第 6 节第 6、7 步，不再提示确认 |
| `committing`，手帐里**没有**这次的页 | 当作没提交：状态回到 `editing`，用户可以再点确认 |
| `committing`，只有一部分页（一次写入不应出现） | 不删草稿、不删任何文件，状态回 `editing`，记事件日志；再次确认时按页 id 去重，只补没写进去的 |
| `discarding` | 继续做完放弃（删没人用的文件 → 删草稿） |
| 草稿记录读不出来 | 不覆盖、不删，提示并给「删掉它」 |
| 存储空间不足 | 草稿写不进：手帐不受影响，提示；提交时 `store.update` / `stored()` 失败：手帐按页 id 判断，草稿保留，可重试 |

任何一种情况都**不会清空或重置手帐**；失败时最多是「草稿停在上一次存好的样子」。

## 10. 需要 Founder 批准的事项

1. **选方案 B**：草稿存在 `little-days-meta` 的 `kv` 表、新键 `little-days.import-draft`；**不升级任何 IndexedDB 版本**，并同意把 `docs/STORAGE_ARCHITECTURE.md` 第 5 节第 3 条改成「不升级现有库的版本；需要新结构时用现有 `kv` 的新键或新的独立库」。
2. **草稿不进备份**（只在这台设备上），并确认对应的界面说明文案。
3. **「创建新手帐」也改成确认后才写进手帐**（解决 QA-R10-2 / 3）。代价：确认前不能进工作室、整本书风格、管理页面，只能做第 3 节列出的整理；确认后照常编辑。
4. 构建 ≤ 19 留下的旧草稿书：不迁移（推荐）；要不要加只读过滤，让它们不在书架和日历里、只在多日导入的「继续」里出现。
5. 第一版只允许**一份**未完成的导入（推荐），还是允许多份。
6. 恢复备份时**保留**草稿（推荐），还是放弃。
7. 草稿不自动过期、不自动删除（推荐）；要不要在放了很久（比如 30 天）后提醒一次。
8. 降级到构建 19 时草稿看不见、文件占空间——可以接受吗。

批准前不写代码、不加键。

## 11. 实现记录（V10.128，2026-12-08）

按第 10 节的批准实现，没有超出范围：

- 存储：`little-days-meta` 的 `kv` 表一条 `little-days.import-draft`，`MetaStore.putVerified`（写后读回）/ `read` / `remove`；没有升数据库版本、没有新表、手帐 JSON 和备份格式不变。记录：`{ format: 1, id, createdAt, updatedAt, status: "editing" | "committing" | "discarding", mode: "new" | "append", targetId, skipped, preview }`。读不出来或格式不对时不删除、不覆盖，开始页只给「删掉这份草稿」。
- 「创建新手帐」：选完照片先看预览（可改书名、回答没有日期的项、让某页不导入），点「创建这本手帐」才一次写进手帐（`commitAppend`，新书和页面在同一次 `store.update` 里）；之后才进入原来的整理页。旧的「先建书再整理」步骤只留给构建 ≤ 19 留下的草稿书（不迁移，书架和「继续整理」照旧，「不要这本」照旧）。
- 一次一份：有草稿时再点导入，先问「继续整理」或「不要了」，不覆盖。
- 离开预览：草稿留在本机，提示「这次导入存在这台设备上了」；存不进去（空间不够）时页面上写明，离开前要确认或取消。
- 提交：先标 `committing`，写手帐；成功后才删草稿、清没用上的文件。写失败回到 `editing`；`stored()` 不确定时草稿留着，下次启动核对（第 9 节）。
- 清理：`removeUnusedMedia` 不删草稿和打开中的预览用到的文件；记录读不出来时整次清理跳过。
- 恢复备份：先把没存的草稿存好、保留；恢复后重新核对目标手帐和文件，目标不在就回到选择，文件不在就标出那几页（「这几页不导入」）。
- 测试：`Tests/r11-import-draft-browser.cjs`（N / A / K / Q / F / R / D 段，D 段要 `OLD_URL` 指向构建 19）；旧的导入测试（`r9-append`、`r10-import`、`v201`、`v202`、`v207`、`v210`、`v212`）改成新流程。**只有 Chromium 结果**，20 ↔ 19 的往返是两个浏览器源之间搬运同样的存储，不是真机升级 / 降级。

