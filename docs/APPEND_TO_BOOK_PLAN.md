# CAP-E029 · 回忆工坊续写已有手帐（Append to Existing Book）· 评估与最小方案

- **来源**：Founder Experience Feedback，2026-12-07（原文记录在 BUG_BACKLOG「第 7 轮 · Founder Experience Backlog」）。
- **状态**：Planned · 第 7 轮后的专项体验优化（和每日一问 CAP-232 / 233 一起）。**本轮只做评估和方案，没有写任何代码。**
- **结论一句话**：媒体选择、日期识别、分组、单页生成都能直接复用；**保存方式不能直接复用**——现在的回忆工坊是「先写进书、再预览」，续写已有手帐要求「预览时不动原手帐」。推荐用「隐藏的暂存回忆书 → 确认时一次性把页移进目标手帐」，复用现有的预览、编辑和放弃流程；需要在 `memory` 里加 1 个可选字段，**先提交方案，等 Founder 批准**。

## 1. 现在的回忆工坊怎么做（代码位置）

| 步骤 | 代码 | 能不能复用 |
|---|---|---|
| 选照片 / 视频 | `pickMemoryMedia()`（`Public/app.js` 约 21005 行） | 能，原样 |
| 读文件、写进媒体库、识别拍摄时间 | `importMemory()`（约 21114 行）：每个文件先 `media.put` 进 IndexedDB；照片 `photoTime()`，视频 `Mem.readVideoInfo` + `Mem.videoDate`（`Public/js/memory-book.mjs` 140 – 199 行）；Live Photo `storeLiveMotion`；同一文件去重 `Mem.sameFileKey` | 能，原样。崩溃 / 取消时的清理已经有：写之前先记 `writeImportSession(written)`，取消或失败时 `removeUnusedMedia(written)`，重开 App 时 `cleanupMemoryImport()`（约 20995 行） |
| 按日期分组、分页 | `Mem.planDays(items, today)`（memory-book.mjs 223 行）、`Mem.planPages(items, dayIndex, { phone })`（254 行） | 能；`phone` 要改成按目标手帐的比例 |
| 生成一页 | `memoryMoment(entry, items, { bookId, date, ratio, style, … })`（约 21254 行）→ `layoutStoryPage` | 能；现在只处理 9:16（`ratio === PHONE_RATIO`），要改成 `Ratio.setPageRatio(m, Ratio.bookRatioKey(targetBook))`，4:5 / 1:1 都对 |
| 建书 + 写页 | `buildMemoryBook(items)`（约 21281 行）：**一次 `store.update`** 新建一本 `memory.state: "draft"` 的书，把页写进对应日期的 `entries[].moments`（`bookId` = 新书），没有那天就 `blankEntry`，并记 `memory.newDays` | **不能原样复用**：它是「先写后看」，而且一定新建一本书 |
| 预览 / 编辑 | `memoryPage()`（约 22553 行）、`memoryPageSheet()`、`updateMemoryPage()`（约 21913 行）、`relayoutMemoryBook()`（约 22432 行）——都从 `state()` 里按 `bookId` 读页（`memoryPagesOf`） | 能（见第 3 节的暂存书方案） |
| 放弃 | `discardMemoryBook()`（约 22470 行）：一次 `store.update` 删掉这本书的所有页、只为它建的空白日、这本书本身，再删它导入的文件 | 能，用于取消续写 |
| 完成 | `finishMemoryBook()`（约 22454 行）：`memory.state = "saved"` | 续写要换成「移进目标手帐」 |
| 页的顺序 | `orderPages(pages, book)`（`Public/js/pages.mjs` 55 行）：书的页**不按存的顺序**，而是按日期（默认）、日期倒序，或 `pageOrder: "custom"` + `customOrder`（`"日期|页 id"` 列表）；自定义顺序里新加的页按日期放到邻近位置（CAP-067 / Z1 / Z4-3） | 决定了「追加到末尾」的含义，见第 4 节 |

**数据模型**：页是 `entries[日期].moments[]` 里的一项，用 `moment.bookId` 归属某本书；同一天可以有多本书的页（这就是「同一天多页」，不需要合并）。**任何普通手帐和回忆书都用这一套**，所以续写对所有手帐都可行，不只限回忆工坊建的书——现有数据模型支持。

## 2. 数据安全风险（逐条）

| 风险 | 现状 | 续写要怎么保证 |
|---|---|---|
| 预览阶段写进原手帐 | 新建回忆书是先写后看（写的是一本新书，原手帐不动） | 预览只在「暂存书」里，目标手帐的页、顺序、设置在确认前一个字节都不变（测试：确认前后对目标手帐做指纹对比） |
| 取消 / 失败留下空白页或多一本书 | `discardMemoryBook` 已经处理空白日和书本身；导入中途失败有 `removeUnusedMedia` | 取消 = 现有放弃流程；确认那一步是**一次 `store.update`**（同一次写入里移页 + 删暂存书），写失败时整次不生效（Store 先写再报成功，见 `model.mjs` `update`） |
| 连点两次导入两次 | 导入有 `busyMedia`；完成按钮没有专门的防重 | 确认在同一次 `store.update` 里先检查暂存书还在：不在就什么都不做（幂等）；按钮点下就禁用 |
| 大量媒体的内存和存储 | 导入是逐个文件写进 IndexedDB（不全放内存），视频上限 `MEMORY_VIDEO_MB`；**备份**的内存问题是 CAP-204（另一回事，但续写会让单本书更大，备份更容易碰到） | 复用逐个写入；导入前显示「约 N 张 / X MB」；在 CAP-204 正式方案落地前，提示大批导入后先备份时注意（不改备份） |
| 原有页 id、顺序、媒体引用被改 | — | 只**新增** moment，不改已有 moment；`customOrder` 只在末尾追加新 key，不重排已有 key |
| 手排过的历史页被重新生成 | `relayoutMemoryBook` 会重排一本书的页（跳过 `layoutEdited` 的页） | 续写流程**不对目标手帐调用任何重排**；新页的风格用 `applyBookStyleLook`（只作用于新页） |
| 跨手帐串页 | 历史问题 CAP-016 / 159 | 移页只改暂存书的页的 `bookId`；测试：确认后其他每本书的页指纹不变 |
| 写到一半强退 | 导入阶段：`cleanupMemoryImport` 下次启动删掉没用上的文件；暂存书阶段：和今天一样留下一本「没做完的回忆书」 | 暂存书要显示成「没完成的续写 ·《目标手帐》」，可以继续或放弃；不算进首页、日历、集章（`homeState()` 已经不算没做完的回忆书，CAP-208） |
| 事务 / 可恢复 | 状态写入是整份 JSON 一次写（`store.update`），本身是原子的；媒体在状态之前写，有清理记录 | 方案就是「媒体先写 + 清理记录」→「暂存书一次写」→「确认一次写」，每一步都可恢复，不需要新的事务机制 |

## 3. 推荐方案：暂存书（Staging Book）

1. **入口**：首页回忆书卡片旁「续写已有手帐」（先选目标手帐）；手帐书本页「批量添加回忆」（目标默认是当前手帐，保存前明确显示）。首页主视觉不动。
2. **导入**：`importMemory` 原样；分组、分页按目标手帐的比例。
3. **暂存**：新函数 `buildAppendDraft(items, targetId)`：和 `buildMemoryBook` 一样一次写入，但建的是一本**隐藏的暂存回忆书**（`memory.state: "draft"`，**新增可选字段 `memory.appendTo = targetId`**），页的比例、风格跟目标手帐。目标手帐不动。
4. **预览 / 编辑**：复用 `memoryPage` / `memoryPageSheet` / `updateMemoryPage`；顶部写「这些页会加进《目标手帐》」。
5. **确认**：新函数 `commitAppend(stagingId)`：一次 `store.update`——暂存书还在才继续；它的每一页 `bookId` 改成目标；目标手帐是自定义顺序时，把新页的 key 按预览顺序追加到 `customOrder` 末尾；删掉暂存书。不改目标手帐的封面、标题、比例、设置、已有页。
6. **取消**：`discardMemoryBook` 原样。

**需要批准的数据结构改动**：只有 `memory.appendTo`（可选字符串）。旧版 App 会把它当未知字段保留；`Models.swift` 的 memory 结构要加同名可选字段和 Core 测试（按 AGENTS.md）。不迁移已有数据。

**不需要改数据结构的替代做法**：把暂存页只放在内存里（不写 store），预览界面改成从内存读。好处是预览完全不落盘；坏处是 `memoryPage` 系列都要能从内存读（改动大），而且强退会丢掉整个预览（媒体会被清理）。工作量约多 2 天。**推荐暂存书方案**。

## 4. 「追加到末尾」在现有模型里的意思（重要）

书的页顺序是算出来的（`orderPages`），不是存的：
- **按日期排的书（默认）**：新页自然落在自己的日期上——新的一次旅行（日期比书里都晚）就是末尾；**较早日期的照片会排进中间**（这其实就是 B「按日期插入」），这是现有模型本来的行为，不需要改结构。
- **自定义顺序的书**：确认时把新 key 追加到 `customOrder` 末尾 = 真正的 A「追加到末尾」。
- 想让按日期排的书也「放到末尾」，就要把这本书改成自定义顺序——这会改用户的设置，**不能自动做**；放到第二阶段，由用户在确认页明确选择。

所以第一阶段：自定义顺序的书 → 末尾；按日期的书 → 按日期（确认页写清楚「这本书按日期排列，较早的照片会排到对应日期」）。同一天已有页时：不覆盖、不合并、不删除，同一天多页。

## 5. 分阶段与工作量（估计，含测试，不含独立 QA）

| 阶段 | 内容 | 估计 |
|---|---|---|
| 0 | Founder 批准 `memory.appendTo`；Swift 模型 + Core 测试 | 0.5 天 |
| 1（最小可用） | 两个入口、目标手帐选择、按目标比例导入、暂存书、确认 / 取消、防重、没完成的续写怎么显示、中英文 | 3 – 4 天 |
| 1 的测试 | 空手帐、几百页的手帐、连续 7 天照片 + 视频、和已有页同一天、较早日期、同一本书追加几次、取消 / 强退 / 存储不足、重开、离线、PDF / 阅读器 / 备份恢复、三种比例、中英文；每条都在旧构建上对照；对目标和其他书做指纹比对 | 2 天 + 独立 QA 1 – 2 天 |
| 2 | 按日期的书选择「放到末尾」（改成自定义顺序，用户明确同意）；手动选插入位置 | 2 – 3 天 |

## 6. 没做的 / 不确定的

- 只读了代码，没有原型；工作量是估计。
- 大批导入后的备份内存仍受 CAP-204 限制（正式方案等 Founder 批准）。
- 所有结论都要在模拟器和真机上再验。
