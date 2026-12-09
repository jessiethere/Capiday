# Capiday Beta Release Plan

> 建立于 2026-11-15，是**初始规划，不是承诺**：阶段的范围、日期、测试人数都可以改，未确定的写 TBD。
> Bug 的记录和优先级见 [BUG_BACKLOG.md](BUG_BACKLOG.md)。每次发布记录追加在第 5 节，不删除旧记录。

## 1. 原则

- 数据安全第一：任何 P0 都会暂停扩大内测。
- **自动化测试通过 ≠ 真实 iPhone 测试通过**。网页（Chromium）、模拟器和真机的结果分开写。
- **上传成功 ≠ Apple 处理完成 ≠ 测试者已能安装**。三件事分别记录。
- 每个 Build 都要先过第 3 节的 Release Gate。

## 1b. 当前阶段：Alpha Stabilization（2026-11-15 起）

- Founder 决定**暂缓 TestFlight 外部测试申请**，先进入 Alpha Stabilization：修复已记录的问题，等 Founder 真机验收后，再决定下一步发布。
- 这个阶段**不上传 TestFlight，不提交 Apple 外部审核，不加新功能**。

### Sprint 01（2026-11-15，网页 V10.70–V10.75）

| Phase | 内容 | 结果 |
|---|---|---|
| 1 架构与根因审查 | 按 Backlog 分类（见 BUG_BACKLOG「Sprint 01 · 分类」） | 完成 |
| 2 布局、键盘、编辑状态 | CAP-002、003、010、011、012、013（V10.70，Editor Layout Coordinator）；CAP-015 弹窗主按钮字号 | Fixed — Pending Device Verification |
| 3 文字双击编辑 | CAP-014：模拟器复现并确认根因（iOS 合成的 click 把光标给了这一页的正文），已修 | Fixed — Pending Device Verification |
| 4 录音播放 | CAP-001：模拟器复查四个因素，7 秒无法复现，没有新证据不改代码 | 需要真机数据 |
| 5 备份恢复安全 | 复查 V10.65 / V10.67 的机制（预览、二次确认、恢复前快照、失败回滚；恢复是「替换」），没有发现新的数据风险，不改代码 | 回归 v161 / v163 覆盖 |
| 6 字体体验 | CAP-E001（黑体 / 宋体，设备自带字体）、CAP-E002（字体列表用字体本身显示 + 实时预览 + 取消不改）；发现 CAP-E003（杂志封面标题字体固定） | E001 / E002 Fixed — Pending Device Verification；E003 待决定 |
| 7 自动化与回归 | 见 agent.md 本次记录 | 见下 |
| 加入 · 写一页归属（P1） | CAP-016：My Books「写一页」/ 书本页「添加一页」打开了今天已有的日记，并把整天移进那本手帐。改为在今天新加一页，只属于那本手帐；不写就返回不留空白页、不改旧数据。不改数据库结构，不自动修复已受影响的数据（V10.72） | Fixed — Pending Device Verification；**真机验收优先** |
| 加入 · 封面系统 | CAP-018（P1）选择的封面和创建后不一致：示例照片按 id 挑选，新建时还没有 id，改为打开弹窗时就定下 id，并注明示例照片；CAP-017（P2）长标题：22 个模板统一的标题自适应（均衡换行、缩小到原字号 55%、可多一行，最后才用「…」），日系杂志长名分列 / 横排；CAP-019（P2）新建手帐默认黑体，已有手帐不变（V10.73）。CAP-018 第二部分（IMG_9467：同一页面缩略图和大预览不同）：统一的封面配置 `coverPhotos`，草稿的示例照片不跟名字变，创建时随书保存示例照片（可选字段 `coverSample`），缩略图不再停在旧状态（V10.74） | Fixed — Pending Device Verification；CAP-018 验收优先 |
| 加入 · 新手帐显示别的手帐的页（P0） | CAP-016 第二部分（IMG_9476 / 9477）：新手帐「记录新的一页」打开整天，页码、页面条和整理里有别的手帐的页。编辑器从某本手帐打开时只显示、只能整理这本手帐的页；删掉最后一页不清空这一天；返回回到这本手帐。只改显示和导航，不改数据、不迁移、不重新分配归属（V10.76） | Fixed — Pending Device Verification；**P0，真机验收最优先** |
| 加入 · 书架排版 | CAP-020（P2，关联 CAP-017）：书脊改成一套共享的真正竖排（标点竖排字形、!? 直立、数字纵中横、按完整字符截断加「…」、不按字数缩小），书脊可收缩，5 本一层窄屏也放得下；CAP-017 扩大：书架卡片 / 首页卡片最多两行，书本页完整显示（V10.75） | Fixed — Pending Device Verification |

- **CAP-016 真机验收**（Founder，iPhone；先做这一项）：
  1. **先检查旧数据**：打开「我的手帐」和「毛孩子」，看 11 月 14 日（或之前点过「写一页」的日子）现在在哪本里。如果整天跑到了「毛孩子」：打开那一天 → 选中封面 → 页面信息 →「记到」选「我的手帐」（没有封面就逐页改「记到」）。App 不会自动改。
  2. 今天先在「我的手帐」写一页（首页「只写几句话」，写几个字，返回）。
  3. My Books → 拉出「毛孩子」→「写一页」：应当是一张**空白的新页**，提示「写进『毛孩子』」；页面信息里「记到」是「毛孩子」。
  4. 写几个字，返回。打开「毛孩子」：今天有这一页；打开「我的手帐」：今天原来的页还在、内容没变，**没有**「毛孩子」的那一页。
  5. 进入「毛孩子」的书本页 →「添加一页」→ 写几个字 → 返回：同样只加到「毛孩子」。
  6. 换一本（例如「旅行」）重复第 3、4 步：新的一页只在「旅行」。
  7. 「写一页」后**什么都不写**直接返回：提示「这一页没有写内容，没有留下空白页」；两本手帐里的页数都没变。
  8. 回到首页「只写几句话」：仍然写进首页原来的手帐，不是刚才那本。
  9. 关掉 App 再打开，重复第 4 步的检查。
  - 任何一步不对：截图并记下是哪一步，按「记录一个 Bug」处理。
- **CAP-016 第二部分真机验收**（P0，V10.76，IMG_9476 / 9477；先做这一项）：
  1. 今天在「我的手帐」先写 2 页以上（记下页数）。
  2. 新建手帐「验收A」（0 天 · 0 页）→「记录新的一页」：页码是「第 1 页 · 共 1 页」，下面的页面条只有一个「1」，看不到「我的手帐」的任何页；点「整理」只列出 1 页。
  3. 写几个字 → ‹ 返回：回到「验收A」的书本页（不是整个书架），显示 1 天 · 1 页。
  4. 打开「我的手帐」→「记录新的一页」：只看到「我的手帐」的页，看不到「验收A」写的字；新的一页是最后一页。写几个字返回。
  5. 「验收A」→「记录新的一页」→ 什么都不写 → 返回：没有多出空白页，仍是 1 页。
  6. 「验收A」→ 阅读 → 翻到第 1 页 →「编辑」：只显示「验收A」的 1 页；改几个字返回；「我的手帐」今天的页内容不变。
  7. 再进「验收A」第 1 页的编辑 →「整理」→ 删除这一页：回到「验收A」（0 页）；「我的手帐」今天的页都还在，顺序不变。
  8. 关掉 App 再打开：「验收A」和「我的手帐」的页数和第 3～7 步一致。
  9. 从首页或日历打开今天：仍然能看到整天所有手帐的页（这是按天打开，不是按手帐）。
  - 任何一步不对：截图并记下是哪一步。
- **封面系统真机验收**（CAP-018 / 017 / 019，iPhone）：
  1. 新建手帐本，名字输入「如果我的名字非常长」：字体列表默认选中「黑体」，名字下方有「封面上是示例照片……」的说明。
  1b. （CAP-018 第二部分，IMG_9467）名字输入「看看」，在封面风格里依次点每个样式：被选中的小图和上面的大预览**每次都是同一张照片**。再把名字改成「我家的猫」「去旅行」：小图和大预览的照片都不变。
  2. 「查看更多封面」→「毛孩子名牌」：记下照片里是哪只狗 →「用这个封面」→「创建」。书本页、书架、首页上的封面照片**都是同一只**（CAP-018）。关掉 App 再打开，仍然一样。
  3. 再新建一本，在「查看更多封面」里依次看每个模板：名字完整、没有被裁掉、没有压到郁金香 / 邮戳等装饰、没有单独一个字在最后一行（CAP-017）。
  4. 名字改成「我们一家三口的周末露营与城市散步小日记」「The Very Long Summer Road Trip Journal」「2026 京都 Kyoto 旅行手帐」各看一次；日系杂志：长中文名分两列，英文 / 混合名字横排在照片下方。
  5. 选一个模板创建，确认书本页（大封面）和书架（小封面）上的名字也完整（CAP-017）。
  6. 封面标题是黑体（苹方），中英文都正常（CAP-019）。
  7. 打开一本**以前**建的手帐本：封面照片、字体和以前一样，没有变化。
  8. 在「封面照片」里选一张图库照片：示例说明消失，封面换成所选照片；取消编辑则不变。
  9. 编辑一本手帐：改名字并保存，封面照片不变。上传自己的照片后换几个样式：每个样式都用自己的照片；保存后、重新打开后仍是自己的照片。
  - 不对的地方截图并记下模板名字和步骤。
- **书架排版真机验收**（CAP-020 / CAP-017，iPhone）：
  1. 新建 5 本书，名字分别是「一个书架放五本！」「？」「测试！？」「我的手帐：第一本」「如果我的名字非常长」，让同一层放满 5 本。一半选杂志类封面（深色书脊），一半选「极简亚麻」（浅色书脊）。
  2. 看每个书脊：标点是竖排的样子（「！」「？」立在字的正下方，「：」是竖着的两点），没有被切掉，没有和旁边的字重叠。
  3. 再建「第3本!?」「2026 京都 Kyoto 旅行手帐」「The Very Long Summer Road Trip Journal」「我们一家三口的周末露营与城市散步小日记」：
     - 「3」和「!?」立着写；
     - 英文横躺；
     - 放不下的名字最后是完整的字加「…」，没有半个字，字也没有变得特别小。
  4. 每一层都没有书跑出书架（最好也在小屏 iPhone 上看一次）。
  5. 点一本长名字的书：卡片上的名字最多两行，末尾「…」，不压到右上角的「···」；点「打开这本」，书本页上是完整的名字。
  6. 首页的手帐卡片：名字最多两行。
  7. 关掉 App 再打开，书脊显示一样。
  8. 设置 → 显示与文字大小 → 更大字体调到最大：书架照常显示（这一版 App 的字号不随系统字号变化）。
  - 不对的地方截图并记下书名、封面样式、是第几层。
- **排在 Alpha 稳定性之后的功能**：CAP-E004 阅读器单页导出（P2）。Founder 要求不阻塞 Alpha Stabilization：先把 V10.73～V10.75 的修复交付到固定链接，再开发（V10.76 起），同样不上传 TestFlight。
- **Alpha 稳定状态**：
  - 已知问题在代码层面都已处理，但**没有一项经过真机验证**；
  - CAP-001（录音）还需要真机数据。
- **进入外部 Beta 的条件**（都还没满足）：
  - Founder 在真机上完成 Sprint 01 的验收清单（agent.md）；
  - Release Gate 的真机项（核心保存读取、升级保留数据、备份恢复）通过；
  - 出新的内部 TestFlight 构建（需要 Founder 批准）；
  - 测试者说明定稿。

## 2. 三个阶段

### Beta 1 — Initial Testing（初始测试）

- **目标**：验证核心功能和数据安全，收集真实用户反馈。
- **候选 Build**：0.2.0 (4)。已于 2026-11-14 上传，Apple 处理结果 TBD。
- **测试者**：先 Founder 本人；之后是否加入少量内部或外部测试者、加多少人：TBD（Founder 决定）。外部测试需要先通过 Apple 的 Beta App Review，并提供测试说明等资料，具体要求以 App Store Connect 页面为准。
- **重点测什么**：
  1. 写一页、存一页、重新打开还在（文字、照片、录音、视频、手绘）；
  2. 从旧版本更新后，原有手帐和媒体都在；
  3. 备份 → 存到「文件」→ 恢复的预览 → 取消；再完整恢复一次（用测试手帐）；
  4. 录音和播放（CAP-001）；
  5. 打字和键盘（CAP-002、CAP-006～009）；字体面板（CAP-003）；
  6. 备份和恢复的引导（CAP-004、CAP-005）。
- **完成标准**：
  - 没有未解决的 P0、P1；
  - CAP-001～009 每一条都在真机上验证（Verified）或重新分级；
  - 记下 Founder 的使用反馈。

### Beta 2 — Stability & UX Fixes（稳定性与体验修复）

- **目标**：集中修复 Beta 1 发现的重要 Bug。
- **范围**：Beta 1 结束时的 P0 / P1 全部、Founder 选定的 P2。具体清单 TBD，由 Founder 从 BUG_BACKLOG 里批准。
- **暂定候选**（2026-11-15 登记，都是 Triaged，**没有开始修**，最终以 Founder 确认为准）。按根因分组（见 BUG_BACKLOG.md「根因分组」），同组一起修，避免同一个根因改两次：

  | 顺序（建议） | 分组 | ID | 内容 | 级别 | 理由 |
  |---|---|---|---|---|---|
  | 1 | W | CAP-013 | 改字体时底部操作栏浮在页面中间 | P2 | 推测是 V10.66（CAP-003）带来的副作用；改动小、独立；修好后 CAP-003 才能验收 |
  | 2 | K + S | CAP-011 | 「查看更多封面」关闭键盘后布局异常 | P2 | 先用模拟器软键盘复现并测量；同一套测量也用于 CAP-012 |
  | 3 | K + S | CAP-012 | 写字面板打字时下半部被截断 | P2 | 与 CAP-011 同一个键盘高度问题，加上底部安全区留白 |
  | 4 | S | CAP-010 | 新建手帐本弹窗顶部离状态栏太近 | P2 | 与 CAP-011 同一个弹窗、与 CAP-012 同类安全区问题，同一轮改 |
  | 5 | F | CAP-E002 | 字体列表用字体本身显示 + 实时预览 + 取消恢复 | P2 | 换成 App 自己的列表，是 CAP-E001 的基础 |
  | 6 | F | CAP-E001 | 增加基础宋体、黑体 | P3 | 同一个列表 |

  **2026-11-15 更新**：分组 W（CAP-013）和 K + S（CAP-011、CAP-012、CAP-010）已按下面的工作流完成代码修复和自动化测试，状态 Fixed — Pending Device Verification。F 组（CAP-E001、CAP-E002）和 CAP-014（双击编辑，只登记）未开始。

  另外：Beta 1 真机验证时，CAP-001～009 中如果有退回 Triaged 的，按级别插入上表。
- **完成标准**：本轮修复全部 Verified；升级和备份恢复的回归在真机上重新做一遍。

### Beta 2 工作流 · Editor Layout & Interaction Stability（2026-11-15，V10.70）

- **目标**：在任何编辑状态下，都能看清正在编辑的内容，并顺利完成操作。
- **范围**（与 BUG_BACKLOG 合并后，不新建重复条目）：

  | Issue（Founder 编号） | 条目 | 状态 |
  |---|---|---|
  | 1 标题编辑时键盘遮挡 | CAP-002 | Fixed — Pending Device Verification |
  | 2 写字面板被截断 | CAP-012 | Fixed — Pending Device Verification |
  | 3 字体面板遮挡预览 | CAP-003 | Fixed — Pending Device Verification |
  | 4 悬浮操作栏 | CAP-013 | Fixed — Pending Device Verification |
  | 5 新建手帐本顶部安全区 | CAP-010 | Fixed — Pending Device Verification |
  | 6 封面选择弹窗高度 / 滚动 | CAP-011 | Fixed — Pending Device Verification |
  | 双击文字无法编辑 | CAP-014 | Fixed — Pending Device Verification（Sprint 01，V10.71） |
  | 弹层主按钮字号偏小（「保存」「创建」） | CAP-015 | Fixed — Pending Device Verification（Sprint 01，V10.71） |

- **统一布局规则**（Editor Layout Coordinator，`Public/app.js` `updateVisibleArea` 一处判断，CSS 读结果）：
  1. **键盘状态**：只有「有输入框获得焦点」并且量到键盘（外壳给出的位置，或可见区域变小）才算弹出。弹出时设置 `html.kb-open`、`--vv-h`、`--kb`，否则全部清掉。在失去焦点、可见区域变化、外壳通知（含动画结束后的 didHide / didChangeFrame）时重新计算。
  2. **手指按着时不改布局**：等手指抬起、这次点击处理完再更新。
  3. **可用高度只有一个**：`--avail` = 状态栏以下；键盘弹出时为键盘以上。所有弹窗和底部弹层用它；安全区 `--sat` / `--sab`。
  4. **显示优先级**：
     - 键盘弹出时，先保证输入框可见（写字面板：输入框和「字体与样式 ›」在键盘上方，提示收起、预览变矮）；
     - 字体编辑时，故事页的「换照片 / 写文字 / 换个排版 / 保存」让开；同一时间只有一排操作工具。
  5. **清理和恢复**：
     - 关掉写字面板 → 操作栏恢复、页面回到打开前的位置；
     - 键盘收起 → 弹窗和弹层立刻恢复高度；
     - 返回上一级（封面浏览器 → 第一屏）→ 保留刚选的封面。
  6. **不使用固定高度或固定延迟**：面板换高度后用 ResizeObserver 重新摆放文字，键盘状态由事件触发。没有新增 `!important`。
- **测试矩阵**（✅ 通过 · ⏳ Pending Device Verification · — 未覆盖）：

  | 场景 | 网页自动化（Chromium） | 模拟器（iPhone 17 / iOS 27.2，真实触摸 + 软键盘） | 真机 |
  |---|---|---|---|
  | 中文拼音输入 + 候选栏 | 模拟键盘高度含候选栏（v164、v166） | ✅ 拼音「ni」→「你」 | ⏳ |
  | 英文输入 | ✅ v165、v166（打字） | — | ⏳ |
  | 键盘打开 / 关闭 | ✅ v166（含「不发 resize」的关闭） | ✅ | ⏳ |
  | 点键盘上的「完成」（✓） | — | 模拟器里点了 ✓ 键盘没有收起，未能测 | ⏳ |
  | 切换输入框 | ✅ v164 | — | ⏳ |
  | 编辑整页标题 / 照片旁文字 | ✅ v162、v166 | ✅（整页标题） | ⏳ |
  | 修改字体 / 字号 / 颜色 | ✅ v166（字体）、v162 | ✅（字体） | ⏳ |
  | 切换照片 / 排版 | 全量回归里的已有测试 | — | ⏳ |
  | 撤销 / 重做 | 全量回归里的已有测试 | — | ⏳ |
  | 保存并重新打开 | ✅ v166（保存）、全量回归 | — | ⏳ |
  | Bottom Sheet 打开 / 关闭 / 内容滚动 | ✅ v166 | ✅ | ⏳ |
  | 切换编辑模式（写字 ↔ 改字体） | ✅ v166 | ✅ | ⏳ |
  | 键盘弹出期间切换 | ✅ v166（键盘弹出时点「查看更多封面」、点「Aa 字体」） | ✅ | ⏳ |
  | 返回上一级（封面浏览器） | ✅ v166 | — | ⏳ |
  | 小屏 iPhone | v164 有 375 × 667；v166 只测 402 × 874 | — | ⏳ |
  | 大屏 iPhone | — | — | ⏳ |
  | 显示缩放（放大显示） | — | — | ⏳ |
  | 横竖屏 | App 只支持竖屏（Info.plist），不测横屏 | — | — |

- **验收**：以上 ⏳ 全部由 Founder 在真机上确认后，相关条目才能标 Verified。新 TestFlight 构建要等 Founder 真机验收并明确批准后再准备。

### Beta 3 — Experience Refinement（体验打磨）

- **目标**：优化使用体验，扩大测试规模，验证用户是否愿意持续使用。
- **范围**：剩余 P2 / P3、Founder 选定的体验改进。新功能是否加入 TBD，不在本计划里承诺。
- **观察什么**：测试者是否连续几天回来记录、在哪一步放弃。怎么收集 TBD，需要 Founder 同意，并且不上传私人手帐内容。
- **完成标准**：TBD（Beta 2 结束时再定）。

### 0.2.0 (5) 真机重点验收（Founder，iPhone；约 15 分钟，先从 TestFlight **更新**，不要删除旧 App）

1. **原有数据**：打开后所有手帐、照片、页数都在（和更新前一样）。
2. **新手帐不串页（CAP-016 P0）**：新建「验收A」→「记录新的一页」：只看到「第 1 页 · 共 1 页」，看不到别的手帐的页；写几个字返回，回到「验收A」，显示 1 天 · 1 页；「我的手帐」今天的页没变。
3. **封面一致（CAP-018）**：新建时选「毛孩子名牌」，记下照片 → 创建：书本页、书架、首页都是同一张；关掉 App 再开仍一样。
4. **首页顺序（CAP-021）**：书架第一本是谁，首页「我的手帐」就是谁；在另一本写一页后首页不变；在书架把另一本「往前放」到第一，首页跟着变。
5. **日期（CAP-022）**：晚上（例如 20 点以后）写一页，首页卡片显示「今天更新」，不是明天的日期；日历里这一页在今天。
6. **长名字和标点（CAP-017 / 020）**：名字「我们一家三口的周末露营与城市散步小日记」「测试！？」：封面完整、书脊上的标点竖排、长名字末尾「…」。默认封面字体是黑体（CAP-019）。
7. **编辑文字（CAP-014）**：双击页面上的文字能进入输入。
8. **键盘（CAP-002 / 003 / 012 / 028）**：写标题、改字体、Captain 起名字时，输入框和工具条都在键盘上方。
9. **书架小问题（CAP-024～027）**：写到一半直接关掉 App，再打开这本手帐，列表里有这一页；书架按标签筛选后「往前放」立刻看到变化。

任何一步不对：截图并写下第几步。

### 0.2.0 (6) 真机重点验收（Founder，iPhone；约 20 分钟，先从 TestFlight **更新**，不要删除旧 App）

0.2.0 (5) 的 9 项照旧（上面），另加 V10.78 的 7 项：

1. **原有数据**：更新后所有手帐、照片、页数都在；日历 → 照片墙里的照片和更新前一样多。
2. **照片墙整理（MW-01～05）**：日历 → 照片墙 →「管理」：点选 2 张 →「隐藏（2）」→「完成」：这 2 张不在墙上，打开它们所在的页，照片还在。「已隐藏 2」→「恢复」：回到墙上。选「自定义排序」，选一张 →「放到最前」：它排第一；关掉 App 再开，顺序还在。在书本阅读里「···」→「贴到照片墙」：墙上出现「整页」卡片；「从照片墙拿下」后消失，那一页本身不变。
3. **单页导出（CAP-E004）**：书本阅读翻到有照片的一页 →「···」→「把这一页存成图片」：图片清楚（不是空白），文字和照片位置和页面一样；「把这一页存成 PDF」「分享这一页」也各试一次。
4. **杂志封面字体（CAP-E003）**：新建手帐选一个杂志封面，字体选「宋体」：封面上的大标题是宋体；已有的杂志封面手帐打开后字体不变。
5. **自动 iCloud 备份（DS-02、04～08，第一次在真机上跑）**：确认 iPhone 已登录 Apple 账号、iCloud 云盘打开。设置 → 备份 →「自动备份到 iCloud」是打开的 →「现在备份到 iCloud」：显示「已备份到 iCloud，正在上传」，稍后（有网络时通常几分钟内）回到设置，显示「最近一次：…（已检查，已上传到 iCloud）」。这一版的自动备份放在 App 自己的 iCloud 空间里，**「文件」App 里看不到**（有意没有开放，从 App 里「从 iCloud 恢复」查看）。
   - 关掉 iCloud 云盘再进设置：显示「iCloud 现在用不了…」，手动备份仍然可以用。
6. **从 iCloud 恢复（只走到预览）**：设置 →「从 iCloud 恢复」→ 选刚才那份：显示备份里有几本书、几天、几页，和现在一样。**到预览就取消，不要确认替换。**
7. **大备份与提示（DS-09 / 10 / 12）**：如果手帐的照片和视频超过 100 MB，手动备份显示「会存成一个 .capiday 备份文件」并能生成；保存位置选「我的 iPhone › 开铺手帐」时有「删除开铺手帐时会一起被删除」的提示。

任何一步不对：截图并写下第几步。iCloud 这一项（第 5、6 步）在模拟器和网页里都没有真正连过 iCloud，**这是第一次实测**。

### V10.85 真机视觉确认（新配色 · 印章 · 竹青这一周 · Captain · 书封；和 V10.84 同一个构建，约 10 分钟）

1. **整体气质**：首页、集章卡、这一周、我的手帐各看一眼：安静、有纸感，不像「中国风主题」；红色只在印章和「已集 N 枚」这种小字上。
2. **灰色文字**：说明文字（例如「记下一天，就盖一枚章…」、书本信息）在阳光下 / 低亮度下仍看得清。
3. **字章**：白底朱砂描边、字清楚；第一次盖章那一下先是实心，约 1.5 秒后变成描边。
4. **这一周**：浅竹青卡，字看得清，不像广告卡。
5. **Captain**（设置里打开 Captain）：首页写「Captain 在帮你看着这本册子」，一行放得下；点开面板先看到今天的提醒和回看，聊天在下面。这个月第一枚章 Captain 会出现在章旁边；同一周后面的章它不一定出现。
6. **书封**：新建手帐 → 封面风格前三个是旅行笔记 / 日常 / Captain；标题清楚、小印很小。
7. **英文**：切到 English 再看一遍首页、集章卡、Captain、书封：读起来自然，没有中文残留。
8. **深色主题**（如果平时用）：章、这一周、Captain 标签都看得清。

### V10.84 真机验收（集章卡 · 这一周 · 首页一个主要动作；构建 0.2.0 (7)，约 15 分钟）

先从 TestFlight **更新**，不要删除旧 App。准备：手帐里已经有几天的记录（老数据），最好有一天只有一页。

1. **老数据升级**：更新后打开首页：「集章卡 · 十一月 · 已集 N 枚」，N = 这个月你记过的天数；以前记过的日子是你的照片或第一个字，没记的日子是浅色虚线圈。所有页面、照片、书都还在，打开几页看一下内容没变。
2. **还没记今天**：首页最上面只有「选今天的照片」一个大按钮；下面一行小按钮：自己写 · 手绘 · 更多方式 · 补记昨天。点「手绘」能直接打开手绘板。
3. **第一次记今天**（自己写一句并保存）：回到首页标题变成「今天已经记下来了」，先看到今天这一页，下面是「再加一页」；集章卡上今天盖上一枚章，数量 +1。
4. **同一天再记一页**：数量不变（还是同一枚）。
5. **补记昨天**：小按钮「补记昨天」写一页保存：章盖在昨天，样子和别的章一样（没有「补」字）。
6. **删除**：把只有一页的那天的那一页删掉 → 首页集章卡上那天变成只写日期的红色空圈（不是虚线圈、不显示已删的照片），数量不变。点「看整张」→ 点这个空章：说明「页面已经删掉了，章还留着」→「去日历看这一天」：日历停在那天，显示空的一天，**删掉的页面没有回来**。
7. **这一周**：首页出现「这一周，你留下了 N 个小日子」（没有「N/7」）；点开：这一周的照片、你写的一句、7 天列表，点一天能打开。
8. **集章卡**：「看整张」→ ‹ 翻到以前的月份 → 点一枚章 →「打开这一天」能打开。
9. **备份**：设置 → 备份一次（或 iCloud 备份一次），成功即可（集章记录跟着手帐一起备份，**不要**为了测试去恢复）。
10. 首页没有出现「连续打卡 / 断签 / 积分 / 等级 / 勋章」之类的字；没有新的通知。
11. **首次盖章**：第 3 步保存后，屏幕下方出现一枚小章和「今天，也留下来了。」，iPhone 轻轻震一下（很轻），几秒后自己消失，不用点；第 4 步不再出现；第 5 步补记昨天时出现「11月17日，也留下来了。」。
12. **减弱动态效果**：iPhone 设置 → 辅助功能 → 动态效果 → 打开「减弱动态效果」，第二天（或补记一个从没记过的日子）再记一次：章和文字只淡入，不晃动。
13. **英文**：设置里切到 English，首页、集章卡、这一周的字都是英文（"Another little day, kept." / "You kept N little days this week."）。
14. **首页没有「今天的小计划」**：首页从上到下是今天 → 小按钮 → 集章卡 → 这一周 → Little Keeper → 我的手帐；以前写过的计划在日历那天的「今日清单」里还在。

任何一步不对：截图并写下第几步。

### V10.82 真机验收（存成图片 → 照片；下一个构建，约 5 分钟）

准备：书里有一页带两张以上照片、有背景、有文字和贴纸的页面。

1. 阅读器翻到这一页 →「···」→「把这一页存成图片」：**不出现分享面板**。第一次 iPhone 会问能否「添加到照片」→ 点「不允许」：出现「没有保存…」的说明和「去设置」，**没有**「已保存到照片」。点「先不用」，还停在这一页。
2. 点「去设置」：打开 iPhone 设置里的开铺手帐 → 照片 → 选「仅添加照片」→ 回到 App 再存一次：提示「已保存到照片」。
3. 打开「照片」App：最新一张就是这一页；放大看：清楚（2160 × 2700），背景、每张照片、文字、贴纸、配文和阅读器里一样。
4. 再存一次：不再问权限，直接「已保存到照片」，照片里多一张。
5. 「···」→「分享这一页」：照旧打开分享面板（这次面板里也会有「存储图像」）；用 AirDrop / 微信 / 存储图像 分享出去的和第 3 步是同一张图。
6. 存完、分享完回到这一页：内容没变；打开编辑器草稿也没变。

任何一步不对：截图并写下第几步。

### V10.81 真机验收（添加照片 · 照片配文 · 编辑图片顶部；下一个构建，约 15 分钟）

先从 TestFlight **更新**，不要删除旧 App。这一版改了 iOS 外壳（新的照片图库桥），**必须是新构建**，旧构建里「从相册选择」还会弹菜单。

**A · 添加照片**
1. 工作室 →「照片」：面板最上面是「从相册选择」和「拍一张照片」，下面还有「今日推荐」「照片素材」「换个页面背景」。
2. 「从相册选择」→ **直接**进入照片图库（不再出现 Photo Library / Take Photo / Choose Files）→ 选 1 张 →「添加」→ 编辑图片 →「完成」：照片在页面上。
3. 再「从相册选择」→ 一次选 3 张 →「添加」：编辑图片里有 3 张；完成后 3 张按你点选的顺序放进来。
4. 「拍一张照片」→ **直接**打开相机 → 拍 → 用照片：编辑图片 → 完成：照片在页面上。
5. 「从相册选择」→ 图库里点「取消」；「拍一张照片」→ 相机里点「取消」：页面和草稿都没变。
6. iPhone 设置 → 开铺手帐 → 关掉「相机」→「拍一张照片」：有系统提示或什么都不加，草稿不变（测完打开）。
7. 加好的照片可以「调整」、换排版、保存；关掉 App 再开，照片都在。

**B · 照片配文**
1. 点页面上一张照片：下面一排第一个是「配文」→ 写一句 →「完成」：这句话在这张照片正下方。
2. 点另一张照片 →「配文」写另一句：两句各在自己的照片下面，互不影响；面板上的照片条可以直接切换。
3. 再打开第一张的「配文」改几个字：只改这一句；「删除配文」：这句和它那一行都没了，另一张的还在。
4. 「替换」第一张（有配文的）照片：换了照片，配文还在原位置。
5. 「更多 → 排版」换一个排版：每张照片的配文还在，没有重复的两行。
6. 完成保存 → 阅读器里看到配文 → 关掉 App 再开：配文还在。
7. 打开**以前**在「今天的故事」里写过「给这张写字」的页 →「编辑」→ 点那张照片 →「配文」：显示原来的那句话。

**C · 编辑图片顶部**
1. 「从相册选择」进入编辑图片：「跳过」「编辑图片」「完成」都在时间 / 信号 / 灵动岛的**下面**，完整可见；标题在正中间；「跳过」上没有框。
2. 点「跳过」能关；再进一次点「完成」能关。
3. 点一张照片 →「调整」进入编辑图片：顶部位置和刚才一样。
4. 「滤镜」「裁剪」「调节」「文字」都能用；在「文字」里打几个字后**直接点「完成」，一下就关**（以前要点两下）。
5. 「裁剪画面」和「手绘」（更多 → 手绘）的顶部按钮也都在状态栏下面。
6. 有第二台不同尺寸的 iPhone（例如 SE 或 Pro Max）时，重复 1 和 3。

任何一步不对：截图并写下组和第几步（例如 B4）。

### V10.80 真机复测（自己写 · 每日一问 · 翻照片听和补记 · 每日提醒；下一个构建，约 15 分钟）

先从 TestFlight **更新**，不要删除旧 App。

1. **自己写**：首页「自己写」→ 马上可以打字 → 写一句（中英混写也行）→ 下面出现这一页的预览 →「保存」：阅读器里打开这一页；回首页、日历里今天有这一页。改「日期」为昨天再写一篇：保存到昨天。
2. **每日一问**：首页卡片「每日一问」→「换一题」换一题 →「说一句」：第一次会问麦克风，点允许 → 说几秒 →「停止」→ 点 ▶ 试听 →「重录」再录一次 →「用这段」→「保存」。页面顶上是题目小字，正文是你的声音；在阅读器里点播能听到。
3. **照片 + 录音 + 一句话**：「自己写」→ 写一句、录一段、「加照片」选一张 → 保存。**完全关掉 App 再打开** → 日历 → 照片墙 → 点这张照片：下面有那句话，录音可以直接点播。
4. **补记不串**：「自己写」→ 加两张照片 → 保存。照片墙点第一张 →「补一句」写几个字 → 保存；点下面那天的第二张：看不到刚才的话；给第二张「补段声音」→ 试听 → 用这段；回到第一张：没有这段声音。点「打开这一页」：补的话在第一张照片下面。
5. **草稿**：「自己写」写一半 → 返回：提示草稿留着；再点「自己写」：字还在。
6. **拒绝麦克风**：iPhone 设置 → 开铺手帐 → 关闭麦克风 → 回 App「说一句」：显示怎么打开麦克风；直接写字仍能保存。（测完记得打开。）
7. **每日提醒**：设置 →「每天提醒我记录」→ 先选时间（选 2～3 分钟后）→「开启每日提醒」→ iPhone 问通知，点允许。
   - 切到主屏幕等通知：文字是「今天有什么想留下的？写一句，或说一句就好。」；点它 → 直接进入快速记录（如果之前有没写完的，还在）。
   - 再把时间改到今天晚些时候 → 写一篇并保存 → 今天到点**不再**提醒；明天照常（可以第二天确认）。
   - 关闭提醒后不再收到；重新开启只会有一条，不会重复。
   - 英文界面：设置里切到 English 后，通知文字变成英文。
8. **旧记录**：打开以前的照片页、录音页、视频页：照常显示和播放。

任何一步不对：截图并写下第几步。

### V10.79 真机验收（照片手帐选手帐 · 页面移动 · 页面背景；下一个构建，约 10 分钟）

准备：书架上有两本（下面叫 A、B；B 可以是新建的空本）。

1. **A（选 B）**：首页「照片手帐」→ 选 2 张照片 → 先出现「这页放进哪本手帐？」（顺序和书架一样，没有 ✓）→ 点 B → 编辑器顶部「放进 · B」→ 保存。B 多了这一页；A 的页数和内容没变。
2. **C（关掉）**：再「照片手帐」→ 选 2 张 → 面板出现后点 ×：回到首页，提示「照片还在」，没有进编辑器；再点「照片手帐」：同样 2 张照片回来，不用重新选。
3. **B（中途换）**：面板里点 A → 写几个字、「自定义 → 页面背景」换一个背景 → 顶部「放进」改成 B：照片、字、日期、排版、背景都还在 → 保存：只在 B 多一页。
4. **D（书里新建）**：打开 A →「记录新的一页」：没有弹面板，顶部是「放进 · A」。
5. **E（移动已有页）**：A 的阅读器 → 翻到一页 →「编辑」→ 顶部「放进 · A」→ 先点开再 × 关掉（不变）→ 再点开选 B → 完成。A 不再有这一页，B 有；页面内容一样，没有多出一份。
6. **页面背景**：今天的故事「自定义 → 页面背景」：连点两三个背景只在面板里的小页上变 →「取消」：页面没变；再选一个 →「应用」：换好；保存后重开还在。手帐工作室「照片 → 换个页面背景」打开同一个面板。
7. **误弹**：关上面这些面板时，不应该弹出「写字 · 改字体」（以前偶尔会）。点页面空白处写字照常可以。

任何一步不对：截图并写下第几步。

## 3. Release Gate（每次发布 TestFlight Build 前逐项检查）

| # | 检查项 | 怎么确认 |
|---|---|---|
| 1 | 没有未解决的 P0 | BUG_BACKLOG 总表 |
| 2 | P1 已修复；或有书面的风险评估并经 Founder 批准 | BUG_BACKLOG 条目 |
| 3 | 核心日记保存、读取正常 | 网页全量回归 + 模拟器 + **真机冒烟**（三项分开写） |
| 4 | 现有日记和媒体升级后仍在 | 模拟器升级测试 `tools/mac/upgrade-check/run-upgrade.sh <旧提交> <新提交>`（合成数据），以及真机从上一个 TestFlight 版本更新 |
| 5 | 备份与恢复关键路径测过 | `tests/v161`、`v163`；模拟器 `testBackupRoundTrip`；真机至少走到预览 |
| 6 | 主要编辑功能回归通过 | 网页全量回归（`tests/*-browser.cjs`）+ 单元测试（`node --test tests/*.test.mjs`）+ Python 外壳测试 |
| 7 | Release Build 编译通过 | Mac：从干净副本（`git archive`）`xcodebuild -configuration Release … archive`，核对 Info.plist：Bundle ID `com.capiday.app`、版本号、构建号 |
| 8 | 已知问题已记录，并准备好给测试者的说明 | 第 4 节 |
| 9 | 构建号大于所有已上传的构建；不改 Bundle ID、存储键和数据结构（除非有安全迁移方案） | `project.pbxproj` |

第 3、4、5 项里的「真机」只能由人在真实 iPhone 上完成；自动化或模拟器通过时写「真机 TBD」，不写成通过。

### Gate 检查：0.2.0 (4)（2026-11-15）

| # | 结果 |
|---|---|
| 1 | ✅ 没有记录在案的 P0 |
| 2 | ✅ 没有记录在案的 P1 |
| 3 | ⚠️ 网页回归通过；模拟器通过（V10.66 录音流程、V10.69 文字拖动）；**真机 TBD** |
| 4 | ⚠️ 模拟器升级测试 0.1.0 (1) → 0.2.0 (3) 通过（2026-11-14，合成数据）；**0.2.0 (3) → 0.2.0 (4) 没有单独重跑**（V10.66–V10.69 没有改存储键和数据结构）；**真机 TBD** |
| 5 | ⚠️ `v161` 16/16、`v163` 通过；模拟器 `testBackupRoundTrip` 通过（V10.67 代码）；**真机 TBD** |
| 6 | ✅ 网页全量回归 103 套里 102 套通过（失败的 v119 是已知的容器偶发问题，旧代码也会这样）；单元测试 310/310；Python 测试通过 |
| 7 | ✅ ARCHIVE SUCCEEDED（aaa7d2a，Release）；`com.capiday.app` 0.2.0 (4)，显示名 Capiday |
| 8 | ⚠️ 已知问题见 BUG_BACKLOG（全部 Fixed、未 Verified）；第 4 节的测试者说明是草稿，等 Founder 确认 |
| 9 | ✅ 构建号 4 > 3；Bundle ID、存储键不变 |

**结论**：可以给 Founder 自己在真机上测试（Beta 1 第一步）。第 3、4、5 项真机通过、第 8 项说明定稿之前，不建议扩大到外部测试者。

### Gate 检查：0.2.0 (5)（2026-11-15，Nightly Sprint）

| # | 结果 |
|---|---|
| 1 | ✅ 唯一的 P0（CAP-016）已修复，v169 / v173 自动化通过；真机 TBD |
| 2 | ✅ P1（CAP-018、021～024）已修复并有自动化测试；真机 TBD |
| 3 | ⚠️ 网页全量回归通过；模拟器升级测试读写正常；**真机 TBD** |
| 4 | ✅ 模拟器升级测试 0.2.0 (4)（aaa7d2a）→ 0.2.0 (5)（7e3f6b4）：2 本书、3 天 5 页、正文、草稿、计划、打卡、Captain 全部相同，媒体 5/5 可读，schemaVersion 1，没有救援页（合成数据，专用模拟器测完删除）；**真机 TBD** |
| 5 | ⚠️ v161、v163 在全量回归里通过；真机 TBD |
| 6 | ✅ 全量回归 run-all14：113 个文件 112 通过，失败的 v51 已修复（7e3f6b4）并和 26 个相关测试一起通过；单元测试 323/323；外壳同步测试 OK |
| 7 | ✅ ARCHIVE SUCCEEDED（7e3f6b4，Release）；`com.capiday.app`、Capiday、0.2.0 (5)、iOS 17.0；包内网页 10.77 |
| 8 | ⚠️ 已知问题见 BUG_BACKLOG；测试者说明仍是草稿 |
| 9 | ✅ 构建号 5 > 4；Bundle ID、存储键、数据结构不变 |

**上传**：Founder 授权上传 Internal Testing，但 Mac 上的 `xcodebuild -exportArchive` 被本机的权限规则拦下（对外发布需要本人确认），**什么都没有传到 App Store Connect**。Founder 在 Mac 上任选一种：
- Xcode → Window → Organizer → Archives → 选「Capiday 0.2.0 (5)」（2026-11-15）→ Distribute App → TestFlight Internal Only → Upload；
- 或在终端运行（导出配置已在 `/tmp/capiday-rel5/ExportOptions.plist`，只给内部测试）：`xcodebuild -exportArchive -archivePath "$HOME/Library/Developer/Xcode/Archives/2026-11-15/Capiday 0.2.0 (5).xcarchive" -exportOptionsPlist /tmp/capiday-rel5/ExportOptions.plist -exportPath /tmp/capiday-rel5/export -allowProvisioningUpdates`。
- 上传后 App Store Connect 显示 Processing，处理完成才是 Ready to Test。

### Gate 检查：0.2.0 (6)（2026-11-15，V10.78）

| # | 结果 |
|---|---|
| 1 | ✅ 没有未修复的 P0（CAP-016 Fixed，等真机） |
| 2 | ✅ P1 都已修复并有自动化测试；真机 TBD |
| 3 | ⚠️ 网页全量回归通过；模拟器升级测试读写正常；**真机 TBD** |
| 4 | ✅ 模拟器升级测试 0.2.0 (4)（aaa7d2a，最后一次上传的构建）→ 0.2.0 (6)（0539d00）：2 本书、6 天 10 页、正文、草稿、计划、打卡、Captain 全部相同，媒体 9/9 可读，schemaVersion 1，没有救援页（合成数据，专用模拟器测完删除）；**真机 TBD** |
| 5 | ⚠️ v161、v163、v178、v182（含 .capiday 往返和损坏文件）在全量回归里通过；**iCloud 自动备份和从 iCloud 恢复只在网页里用模拟的外壳测过，真机是第一次**；真机 TBD |
| 6 | ✅ 全量回归 run-all15：118/118 通过；单元测试 344/344；Python 外壳测试 18 项 OK |
| 7 | ✅ ARCHIVE SUCCEEDED（0539d00，Release，干净副本）；`com.capiday.app`、Capiday、0.2.0 (6)、iOS 17.0；包内网页 10.78；权限含 `iCloud.com.capiday.app`（CloudDocuments）。⚠️ 归档是开发签名，**发布签名（上传时生成）能否带上 iCloud 没有验证**——如果上传时 Xcode 报 iCloud 描述文件错误，到 developer.apple.com 确认 App ID `com.capiday.app` 打开了 iCloud 并勾选容器 `iCloud.com.capiday.app` |
| 8 | ⚠️ 已知问题见 BUG_BACKLOG / DEVELOPMENT_TRACKER；测试者说明仍是草稿 |
| 9 | ✅ 构建号 6 > 4（最后上传）且 > 5（归档未上传）；Bundle ID、存储键不变；新增字段都是可选的（`coverFontChosen`、`wall`） |

**上传**：同 0.2.0 (5)，需要 Founder 在 Mac 上确认，**还没有上传**。2026-11-15 14:02（Mac 本地时间）Founder 同意后用下面的命令试传：`EXPORT FAILED`，「App Store Connect access for “7VFYCTCXRS” is required」——Mac 上的 Xcode 当时**没有登录任何 Apple 账号**（Xcode → Settings → Accounts 为空），**什么都没有传上去**。先在 Xcode 里登录开发者账号，再用下面任一方式上传。**之后 Founder 在 Xcode 里登录并自己上传：2026-11-15 14:06 EST（19:06 UTC）Upload succeeded**（Xcode 分发日志 `LittleDays_2026-11-15_14-05-31.153.xcdistributionlogs`：BundleVersion 6；发布用描述文件里有 `iCloud.com.capiday.app`；这次上传的 `testFlightInternalTestingOnly` 为 false，即没有勾「只限内部测试」）。Apple 处理完成 TBD；发给测试者 TBD。0.2.0 (5) 不用再传（被 (6) 取代）。任选一种：
- Xcode → Window → Organizer → Archives → 选「Capiday 0.2.0 (6)」（2026-11-15，不是「icloud-test」那份）→ Distribute App → TestFlight Internal Only → Upload；
- 或在项目目录运行：`xcodebuild -exportArchive -archivePath "$HOME/Library/Developer/Xcode/Archives/2026-11-15/Capiday 0.2.0 (6).xcarchive" -exportOptionsPlist tools/mac/testflight/ExportOptions-internal.plist -exportPath /tmp/capiday-rel6f/export -allowProvisioningUpdates`。
- 上传后 App Store Connect 先显示 Processing，处理完才是 Ready to Test；之后按上面「0.2.0 (6) 真机重点验收」测试。

### Gate 检查：0.2.0 (7)（2026-12-03，V10.97，提交 23db3c5）

| # | 结果 |
|---|---|
| 1 | ✅ BUG_BACKLOG 里唯一的 P0 是 Fixed — Pending Device Verification，没有未修复的 P0 |
| 2 | ✅ P1 全部是 Fixed — Pending Device Verification；真机 TBD |
| 3 | ⚠️ 本次没有重跑网页回归，参考 V10.97 的回归（12d88e6 是 132/135，三项失败与 App 无关，其中 v32、v185 已在 23db3c5 修好）；**真机 TBD** |
| 4 | ⚠️ 本次没有跑模拟器升级测试 0.2.0 (6) → (7)；**真机 TBD** |
| 5 | ⚠️ 本次没有重跑；真机 TBD |
| 6 | ⚠️ 本次只跑了 LittleDaysCore `swift test` 7/7；网页回归和单元测试用的是 V10.97 的结果 |
| 7 | ✅ 从干净副本（`git archive` 23db3c5）Release 归档：ARCHIVE SUCCEEDED。`com.capiday.app`、Capiday、0.2.0 (7)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页 10.97；权限有 `iCloud.com.capiday.app`（开发签名） |
| 8 | ⚠️ 已知问题见 BUG_BACKLOG；测试者说明仍是草稿 |
| 9 | ✅ 构建号 7 > 6（最后一次上传）；Bundle ID、存储键不变 |

**上传**：2026-12-03 用 `tools/mac/testflight/ExportOptions-internal.plist`（只限内部测试）试了 3 次，都是 **EXPORT FAILED**：「App Store Connect access for “7VFYCTCXRS” is required」。Founder 在 Xcode 里登录、再退出 Xcode 之后，`DVTDeveloperAccountManagerAppleIDLists` 仍然是空的。**什么都没有传上去。** 等账号确实登录后，任选一种上传：
- Xcode → Window → Organizer → Archives → 选「Capiday 0.2.0 (7)」（2026-12-03）→ Distribute App → TestFlight Internal Only → Upload；
- 或在项目目录运行：`xcodebuild -exportArchive -archivePath "$HOME/Library/Developer/Xcode/Archives/2026-12-03/Capiday 0.2.0 (7).xcarchive" -exportOptionsPlist tools/mac/testflight/ExportOptions-internal.plist -exportPath /tmp/capiday-rel7/export -allowProvisioningUpdates`。
- 上传后先显示 Processing，处理完成才是 Ready to Test；之后按「V10.84 真机验收（构建 0.2.0 (7)）」测试。

**补充（2026-12-03 下午，Mac 本机会话，HEAD 02bf761，App 代码与 12d88e6 / 23db3c5 相同）**：

| # | 更新后的结果 |
|---|---|
| 3 | ⚠️ 模拟器（新建的专用 iPhone 18 Pro，iOS 27.2，Debug）：回忆书从系统相册（PHPicker）选 3 张照片 + 1 段合成视频 → 进度 3 / 4 → 生成「3 天 · 3 张照片 · 1 段视频 · 3 页」，上书架、阅读器能翻、视频页能播放，没有 JS 报错。网页回归仍用 V10.97 的结果；**真机 TBD** |
| 4 | ✅ 模拟器升级测试 `tools/mac/upgrade-check/run-upgrade.sh 0539d00 HEAD`，即 0.2.0 (6) → 0.2.0 (7)：2 本书、6 天 10 页正文、草稿、计划、打卡、Captain 全部相同，媒体 9/9 可读，schemaVersion 1，没有救援页（合成数据，专用模拟器测完已删除；旧版写入阶段报 `timeout` 停在 photos stored，但随后读回完整，和以前记录的旧版写入慢一致）；**真机 TBD** |
| 6 | ⚠️ 本次重跑：单元测试 `npm test` 390/390；Python 外壳测试 3/3 OK；`sync_native_web.py --check` 一致；LittleDaysCore `swift test` 7/7；Debug 模拟器编译（generic/platform=iOS Simulator）BUILD SUCCEEDED。网页全量回归没有重跑（用 V10.97 的 132/135） |

**上传（成功）**：Founder 在 Xcode → Settings → Accounts 重新登录（不退出 Xcode）后，2026-12-03 **13:55 EST** 用同一个归档「Capiday 0.2.0 (7)」和 `ExportOptions-internal.plist` 运行 `xcodebuild -exportArchive … -allowProvisioningUpdates`：`Upload succeeded`、`Uploaded package is processing`、**EXPORT SUCCEEDED**。分发日志（`LittleDays_2026-12-03_13-54-35.876.xcdistributionlogs`）：BundleVersion 7、0.2.0、`testFlightInternalTestingOnly: true`（只限内部测试）、发布描述文件里有 `iCloud.com.capiday.app`。下午这次会话里先失败了 3 次（13:49、13:51、13:52，其中一次在命令沙盒外运行，排除沙盒原因），原因与上午相同（Xcode 账号列表为空）；Founder 重新登录后第 4 次成功。**Apple 处理完成 TBD；发给测试者 TBD。**

### Gate 检查：0.3.0 (19)（2026-12-08，V10.124，第 10 轮 A – E 阶段，提交 bbec419；**待验收测试版本 · Internal QA Build，Not Release Ready**）

| # | 结果 |
|---|---|
| 1 | ✅ 没有 P0（功能、视觉、语音三位独立 QA 和复验都没有发现） |
| 2 | ⚠️ 第 10 轮新 P1 三条，都已修并**独立复验通过**：QA-R10-1（创建新手帐时没有日期的照片放到今天，功能 QA 复验通过）、QA-R10A-1（阅读里拖动语音页进度条会翻页，语音 QA 复验 12 种页通过）、VQA-R10-1（今日灵感中等回答切页、第一页一半大字居中；构建 18 就有）——视觉 QA 复验判定**部分修好、剩下的降为 P2**（每部分都左对齐 15 pt；1:1 仍有 3 种切两页）。「连续两轮没有新 P0 / P1」从第 11 轮重新计 |
| 3 | ✅ 浏览器 174 个脚本在 bbec419 上**第一次全部通过**（含 v210、v3；打印出来的检查项合计 2599 项） |
| 4 | ✅ `run-upgrade.sh b02589d bbec419`，即 0.3.0 (18) → (19)，专用模拟器、合成数据：新版第一次、第二次启动读到的和旧版完全相同（34 项：书架和自定义顺序、每页所在的书、版面哈希、回收站、设置、正文、草稿、写一句草稿和文件、页面媒体等） |
| 5 | ✅ 旧备份兼容（模拟器，构建 19 的 Debug 包，经 App 自己的恢复界面）：构建 16 / 17 / 18 的合成 `.capiday` 备份（构建 18 的用冻结副本 b02589d 的代码生成）各恢复 3 页、4 / 4 个媒体、自定义顺序、9:16 书、写一句草稿；1000 MB 备份 40 / 40 个媒体、9.1 秒。浏览器：功能 QA 用构建 18 的备份在本轮恢复，10 页图层完全一样 |
| 6 | ✅ `npm test` 505 / 505；Python 外壳 25 / 25；`sync_native_web.py --check` 一致；`swift test` 23 / 23 |
| 7 | ✅ 从干净副本（`git archive` bbec419）Release 归档：ARCHIVE SUCCEEDED，`~/Library/Developer/Xcode/Archives/2026-12-08/Capiday 0.3.0 (19).xcarchive`。`com.capiday.app`、0.3.0 (19)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页和 `Public/` 一致（只少两个 `manifest.json`，同构建 18），含本轮的 `REFLECT_SPLIT_TIER` 和拖动修复 |
| 8 | ⚠️ 已知问题见发布记录和 BUG_BACKLOG 第 10 轮（P2：VQA-R10-1 剩余、VQA-R10-D1（D 阶段引入）、VQA-R10-5 / 6 / 7、QA-R10D-1、QA-R10-2 / 4）；真机先做 Critical Smoke Test 26 项（构建 19 加的第 20 – 26 项） |
| 9 | ✅ 构建号 19 > 18。Bundle ID、签名、存储键、备份格式不变；数据模型只加一个可选字段 `reflectLayout`（A 阶段，今日灵感页的样子，旧版忽略），Swift `Models.swift` 已同步；已有数据不迁移、旧页不重排 |

**RELEASE_GATE.md**：G1、G2、G4 未达标 → **Not Release Ready**。

**上传**：2026-12-08 03:54（美东，EST）用 `ExportOptions-internal.plist`（`testFlightInternalTestingOnly`，只限 Internal Testing）从已核对的归档 `Capiday 0.3.0 (19).xcarchive`（提交 bbec419）上传：`Upload succeeded`、`Uploaded package is processing`、`EXPORT SUCCEEDED`；不需要 Apple 登录。Apple 处理完成时间 TBD。**没有提交 App Store。**

### Gate 检查：0.3.0 (18)（2026-12-07，V10.122，第 9 轮 A – E 阶段，提交 c7380be；**待验收测试版本 · Internal QA Build，Not Release Ready**）

| # | 结果 |
|---|---|
| 1 | ✅ 没有 P0（视觉 QA、黑盒 QA、复验 QA 都没有发现） |
| 2 | ⚠️ 第 9 轮新 P1 两条：CAP-282（长回答改比例字超出纸面）、CAP-283（浏览器多窗口时加进手帐的照片被清理），都已修；两次独立复验：第一位复验代理确认 CAP-272 / 283 / 284 / 286 通过、CAP-282 只部分通过（9:16 → 4:5 长回答压住日期），已再修（c7380be）；第二位新代理复验 CAP-282 通过（中英文 14 – 600 字、1084 / 2272 字符，9:16 → 4:5 / 1:1，显示 / 隐藏日期，390 / 375 宽，撤销完全复原，都是 Chromium 浏览器结果）。CAP-204 / 251（第 8 轮 P1）仍**没有真机**，按 Release Gate 未关闭 |
| 3 | ✅ 浏览器 171 个脚本：cb524eb 上第一次全部通过；最后的 c7380be 上 170 个第一次通过，v210（Live Photo，和改动无关）在负载下一次取不到元素位置，单独重跑 2 / 2 通过（83 / 83）；r9-qa-ratio 21 / 21 |
| 4 | ✅ `run-upgrade.sh d3aec1d c7380be`，即 0.3.0 (17) → (18)，专用模拟器、合成数据：新版第一次、第二次启动读到的和旧版完全相同（书架和自定义顺序、每页所在的书、版面、回收站、设置、正文、草稿、写一句草稿和文件 2 / 2、页面媒体 5 / 5）；cb524eb 上也跑过一次，同样一致。另：构建 16、17 做的备份（合成，2 本书、自定义顺序、9:16 本、草稿、4 个媒体）在 cb524eb 模拟器里从（模拟）iCloud 恢复，书、顺序、每页所在的书、媒体 4 / 4、草稿都对；1000 MB 的合成备份（40 页 40 个媒体）恢复 8.7 秒，网页进程最高 389 MB |
| 5 | ✅ 视觉 QA（新代理，142 张截图）0 P0 / 0 P1 / 1 P2（CAP-272 已修）/ 9 P3；黑盒 QA（新代理，不读源码）2 P1 / 3 P2 / 5 P3，P1 和 3 条 P2 已修、修前用旧代码跑都不通过；复验见第 2 行；第二次复验另记 3 条 P2（CAP-295 – 297）、P3（CAP-298），都不丢字。真机 Pending |
| 6 | ✅ `npm test` 505 / 505；Python 外壳 25 / 25；`sync_native_web.py --check` 一致；`swift test` 23 / 23 |
| 7 | ✅ 从干净副本（`git archive` c7380be）Release 归档：ARCHIVE SUCCEEDED，`~/Library/Developer/Xcode/Archives/2026-12-07/Capiday 0.3.0 (18).xcarchive`。`com.capiday.app`、Capiday、0.3.0 (18)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`、Team 7VFYCTCXRS；包内网页和 `Public/` 一致（只少两个 `manifest.json`，和以前一样），V10.122 |
| 8 | ⚠️ 已知问题见发布记录和 BUG_BACKLOG 第 9 轮；真机先做「Critical Smoke Test」19 项（构建 18 加的第 15 – 19 项） |
| 9 | ✅ 构建号 18 > 17。Bundle ID、签名、存储键、备份格式不变；数据模型只加一个可选字段 `promptSpot`（今日灵感问题的位置，旧版忽略），Swift `Models.swift` 已同步；已有数据不迁移、旧页不重排 |

**RELEASE_GATE.md**：G1、G2、G4 未达标 → **Not Release Ready**。

**上传**：2026-12-07 21:39（美东，EST）用 `ExportOptions-internal.plist`（`testFlightInternalTestingOnly`，只限 Internal Testing）从已核对的归档 `Capiday 0.3.0 (18).xcarchive`（提交 c7380be，包内网页与 `Public/` 一致）上传：`Upload succeeded`、`Uploaded package is processing`、`** EXPORT SUCCEEDED **`，不需要 Apple 登录。Apple 处理和 Internal Testing 里可以安装的状态**没有确认**（这里看不到 App Store Connect），要 Founder 在 TestFlight 里看。**没有提交 App Store 审核或发布。**

### Gate 检查：0.3.0 (17)（2026-12-07，V10.120，第 8 轮，提交 d3aec1d；**待验收测试版本 · Internal QA Build，不是 Release Ready**）

| # | 结果 |
|---|---|
| 1 | ✅ 没有 P0 |
| 2 | ⚠️ CAP-204（P1）正式实现完成：模拟器开发自测 + 新代理 QA-K 独立复验通过；本轮新发现 CAP-251（P1，iCloud 恢复整份读进内存）已修并由 QA-K 一并复验。**两条都没有真机**，按 Release Gate 仍未关闭 |
| 3 | ✅ 浏览器 163 个脚本：162 个第一次通过；v68 第一次是字体时序（330 字在字体晚到时超出纸面，完成先问「接到下一页」——正确行为），之后单独 5 / 5 通过，测试改为遇到这个问题时选「直接完成」（检查的内容不变）。这一轮之前的一次全量回归抓到 CAP-255 第一次修改的问题（v221 B、v227 C），已修 |
| 4 | ✅ `run-upgrade.sh fb18349 d3aec1d`，即 0.3.0 (16) → (17)。专用模拟器，合成数据：新版第一次、第二次启动读到的和旧版**完全相同**（书架顺序、自定义顺序、每页所在的书、版面、回收站、设置、书、封面、日期、正文、草稿、写一句草稿和文件、媒体） |
| 5 | ✅ v228 A – E、r8-continue、r8-icloud-auto、v227、v226 通过；第 7 轮修复 QA-J 独立通过（一项不通过 → CAP-255 已修）；CAP-255 – 258 由 QA-L 独立复验 4 项通过（另发现 P3 CAP-267 – 269）。真机 Pending |
| 6 | ✅ `npm test` 502 / 502；Python 外壳 25 / 25（带 Pillow 的 venv）；`sync_native_web.py --check` 一致；`swift test` 16 / 16 |
| 7 | ✅ 从干净副本（`git archive` d3aec1d）Release 归档：ARCHIVE SUCCEEDED，`~/Library/Developer/Xcode/Archives/2026-12-07/Capiday 0.3.0 (17).xcarchive`。`com.capiday.app`、Capiday、0.3.0 (17)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页和 `Public/` 一致（只少两个 `manifest.json`，和以前一样），V10.120 |
| 8 | ⚠️ 已知问题见发布记录和 BUG_BACKLOG 第 8 轮；真机先做「Critical Smoke Test」14 项（构建 17 加的第 11 – 14 项） |
| 9 | ✅ 构建号 17 > 16。Bundle ID、签名、存储键、备份格式不变；数据模型没有新字段；已有数据不迁移 |

**RELEASE_GATE.md**：G1、G2、G4 未达标 → **不是 Release Ready**。

**上传**：2026-12-07 15:14（美东，EST）用 `ExportOptions-internal.plist`（只限 Internal Testing）从已核对的归档 `Capiday 0.3.0 (17).xcarchive`（网页与 d3aec1d 完全一致）上传：`** EXPORT SUCCEEDED **`、Uploaded LittleDays。Apple 处理和 Internal Testing 里可以安装的状态**没有确认**（这里看不到 App Store Connect），要 Founder 在 TestFlight 里看。上传前条件：QA-J / QA-K / QA-L 都独立通过、全量回归、升级 16 → 17 通过。

### Gate 检查：0.3.0 (16)（2026-12-07，V10.119，第 7 轮，提交 15a9089；**待验收测试版本 · Internal QA Build，不是 Release Ready**）

| # | 结果 |
|---|---|
| 1 | ✅ 没有 P0 |
| 2 | ⚠️ CAP-204（大媒体备份内存）本轮由候选确认为 P1（模拟器：1.5 GB 起网页进程崩溃，只读、不丢数据），正式方案等 Founder 批准；第 6 轮 P1 由新代理 QA-G 独立确认（Browser）。真机全部 Pending |
| 3 | ✅ 浏览器 160 个脚本：最终一次 159 个第一次通过，v203 是测试时序（改了点法，检查不变）；之后相关 9 个脚本 3 个并行全部第一次通过 |
| 4 | ✅ `run-upgrade.sh 5d5e7c1 15a9089`，即 0.3.0 (15) → (16)。新建专用模拟器，合成数据，测完已删除。旧版读到的和新版第一次、第二次启动读到的**逐字节相同**（md5 7264110b…）：书架顺序、自定义顺序、每页所在的书、版面、草稿、写一句草稿和文件 2 / 2、媒体 5 / 5、schemaVersion 1，没有救援页 |
| 5 | ✅ v227 A – I、v226、v220、v224 通过；4000 字先拦再放 QA-H 独立通过；CAP-231 QA-I 独立通过。真机 Pending |
| 6 | ✅ `npm test` 488 / 488；Python 外壳 25 / 25；`sync_native_web.py --check` 一致；`swift test` 9 / 9 |
| 7 | ✅ 从干净副本（`git archive` 15a9089）Release 归档：ARCHIVE SUCCEEDED，`~/Library/Developer/Xcode/Archives/2026-12-07/Capiday 0.3.0 (16).xcarchive`。`com.capiday.app`、Capiday、0.3.0 (16)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页和 `Public/` 一致（只少两个 `manifest.json`，和以前一样），V10.119 |
| 8 | ⚠️ 已知问题见发布记录和 BUG_BACKLOG 第 7 轮；真机先做「Critical Smoke Test」7 项 + 构建 16 加的 3 项 + 每日一问 1 项 |
| 9 | ✅ 构建号 16 > 15。Bundle ID、签名、存储键不变；数据模型没有新字段；已有数据不迁移 |

**RELEASE_GATE.md**：G1、G2、G4 未达标 → **不是 Release Ready**。

**上传** ✅ 2026-12-07 11:25 EST，`xcodebuild -exportArchive -archivePath "$HOME/Library/Developer/Xcode/Archives/2026-12-07/Capiday 0.3.0 (16).xcarchive" -exportOptionsPlist tools/mac/testflight/ExportOptions-internal.plist -exportPath /tmp/capiday-rel16/export -allowProvisioningUpdates` → Upload succeeded / EXPORT SUCCEEDED，「Uploaded package is processing」。只限内部测试；不需要 Apple 登录。

### Gate 检查：0.3.0 (15)（2026-12-06，V10.118，第 6 轮；**待验收测试版本 · Internal QA Build，不是 Release Ready**）

| # | 结果 |
|---|---|
| 1 | ✅ 没有 P0 |
| 2 | ⚠️ 第 6 轮新 P1 CAP-194 – 198 都已修。CAP-194、197 新代理 QA-E 独立确认（Browser）；CAP-196、198 第一次修不完整（QA-E），第二次修由新代理 QA-F 独立确认（Browser）；CAP-195 Simulator Tested。CAP-204（备份内存约为媒体的 3 倍）P1 候选，Open，要真机先测（冒烟测试第 7 项）。真机全部 Pending |
| 3 | ✅ 浏览器 158 个脚本全部通过（v210、v212 卡在测试用 Live Photo 生成程序，单独重跑 83 / 83、71 / 71；v217 负载时序一次，单独 2 次通过） |
| 4 | ✅ `run-upgrade.sh c9977a1 5d5e7c1`，即 0.3.0 (14) → (15)。专用模拟器，合成数据，测完已删除。旧版读到的和新版第一次、第二次启动读到的**逐字节相同**（md5 一致）：书架顺序、自定义顺序、每页所在的书、版面、媒体 6 / 6、schemaVersion 1，没有救援页 |
| 5 | ✅ v226 A（4000 字）、D（离开工作室的去处）、v224 D（备份含草稿）通过。真机 Pending |
| 6 | ✅ `npm test` 478 / 478；Python 外壳 25 / 25；`sync_native_web.py --check` 一致；`swift test` 9 / 9；v226 30 / 30（新测试在旧代码 / 改坏的副本上会失败） |
| 7 | ✅ 从干净副本（`git archive` 5d5e7c1）Release 归档：ARCHIVE SUCCEEDED，`~/Library/Developer/Xcode/Archives/2026-12-06/Capiday 0.3.0 (15).xcarchive`。`com.capiday.app`、Capiday、0.3.0 (15)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页和 `Public/` 一致（只少两个 `manifest.json`，和以前一样），V10.118 |
| 8 | ⚠️ 已知问题见发布记录和 BUG_BACKLOG 第 6 轮；真机先做「Critical Smoke Test」7 项，再做「0.3.0 (14) 真机人工验收清单」 |
| 9 | ✅ 构建号 15 > 14。Bundle ID、签名、存储键不变；数据模型只多一个可选字段（`ratioOrigin.scale`）；已有数据不迁移 |

**RELEASE_GATE.md**：G1、G2、G4 未达标 → **不是 Release Ready**。

**上传** ✅ 2026-12-06 21:48 EST，`xcodebuild -exportArchive -archivePath "$HOME/Library/Developer/Xcode/Archives/2026-12-06/Capiday 0.3.0 (15).xcarchive" -exportOptionsPlist tools/mac/testflight/ExportOptions-internal.plist -exportPath /tmp/capiday-rel15/export -allowProvisioningUpdates` → Upload succeeded / EXPORT SUCCEEDED，「Uploaded package is processing」。只限内部测试；不需要 Apple 登录。

### Gate 检查：0.3.0 (14)（2026-12-05，V10.113 – V10.117，提交 c9977a1；**待验收测试版本 · Internal QA Build，不是 Release Ready**）

| # | 结果 |
|---|---|
| 1 | ✅ 没有未解决的 P0。第 4 轮独立复验发现的 CAP-120 N1 / N2（比例来回改坏自己排过的页）当轮已修，Browser Tested；真机 Pending |
| 2 | ⚠️ 第 4 轮新的 P1（CAP-154 PDF 截字、157 备份缺草稿和隐私开关、158 文字框截字、159 两本书同一天编辑出错）都已修，**开发自测（Browser Tested；CAP-158 另有模拟器结果）**，还没有独立 QA 复验和真机 |
| 3 | ⚠️ 网页：158 个浏览器测试脚本，第一次 155 个通过；v195、v203 是加载超时，重跑通过；v217 按旧缩放写的期望，已按新行为更新（没有放松断言）后通过。<br>模拟器（iPhone 17，iOS 27.2，Debug）：文字框 754 字全部存下、提示出现、PDF 754 字、0 字在纸外；点「完成」后 0.25 秒强退，页面已存、没有救援页；656 页的大数据首页 1.5 秒，日历 / 书架 / 阅读器 / 管理约 0.5 秒。<br>**真机全部 Pending Device Verification** |
| 4 | ✅ `run-upgrade.sh 79d32ad c9977a1`，即测试者现在用的 0.3.0 (13) → (14)。专用模拟器，合成数据，测完已删除。新版第一次、第二次启动读到的内容和旧版**逐字节相同**：书架顺序、自定义页面顺序、页面属于哪本书、自己排的版面（版面哈希一致）、最近删除、设置、书、日子、7 页正文、日草稿、写一句草稿（文字、问题、手帐本、时间、2 个文件可读）、计划、打卡、Captain、媒体 6/6、schemaVersion 1，没有救援页。**真机从 (13) 更新 Pending** |
| 5 | ✅ 网页：v161、v163 通过；v224 D（备份含「自己写」草稿和隐私开关）通过。真机 Pending |
| 6 | ✅ `npm test` 471/471；Python 外壳 25/25；`sync_native_web.py --check` 一致；LittleDaysCore `swift test` 9/9；新测试 v222 – v225 全部通过（每个部分在冻结的旧版本上都会失败） |
| 7 | ✅ 从干净副本（`git archive` c9977a1）Release 归档：ARCHIVE SUCCEEDED，`~/Library/Developer/Xcode/Archives/2026-12-05/Capiday 0.3.0 (14).xcarchive`。`com.capiday.app`、Capiday、0.3.0 (14)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页和 `Public/` 一致（只少两个 `manifest.json`，和以前一样），网页 V10.117 |
| 8 | ⚠️ 已知问题见发布记录和 BUG_BACKLOG 第 4 轮「延后」；真机清单见第 3 节末尾「0.3.0 (14) 真机人工验收清单」（21 项） |
| 9 | ✅ 构建号 14 > 13（13 已上传）。Bundle ID、签名、存储键不变；数据模型只多可选字段（页面 `ratioRelaid`、最近删除里的 `orderAround`）；已有数据不迁移 |

**RELEASE_GATE.md（长期测试的停止条件）**：G1、G2、G4 未达标 → **不是 Release Ready**，(14) 只给 Founder 真机验收。

**上传** ✅ 2026-12-05 11:49 EST，`xcodebuild -exportArchive -archivePath "$HOME/Library/Developer/Xcode/Archives/2026-12-05/Capiday 0.3.0 (14).xcarchive" -exportOptionsPlist tools/mac/testflight/ExportOptions-internal.plist -exportPath /tmp/capiday-rel14/export -allowProvisioningUpdates`：「Uploading “LittleDays.ipa” is complete」→「Uploaded package is processing」→ **Upload succeeded** / **EXPORT SUCCEEDED**。只限内部测试（`testFlightInternalTestingOnly`），不能给外部测试者，也不能从这次上传发布。本机没有 App Store Connect 的查看权限，**Apple 处理完成的时间 TBD**；处理完会发邮件，然后在 TestFlight 里出现。

### Gate 检查：0.3.0 (13)（2026-12-04，V10.112，提交 79d32ad；CAP-063 / 064 / E005 / E006）

| # | 结果 |
|---|---|
| 1 | ✅ BUG_BACKLOG 没有 P0 |
| 2 | ✅ 没有未修的 P1。CAP-063（P1）是 Fixed — Pending Device Verification；CAP-064 Fixed、E005 / E006 Done，都等真机 |
| 3 | ⚠️ 网页：150 个浏览器测试文件，第一次 143 个通过。7 个没过：v169 是真 Bug（9:16 手帐空白日写第一页，这一天没有归到这本手帐），已修；v3、v156、v175、v185、v205、v207 是按旧设计写的期望或时序，已按新设计更新。7 个重跑全部通过，用到「写一页」的 11 个测试改完后再跑也全部通过。v185 / v205 / v207 在基线 08bb21c 上对照过。<br>**真机全部 Pending Device Verification；录音没在模拟器测** |
| 4 | ✅ 升级测试见下面「升级与上传」 |
| 5 | ✅ 网页回归里 v161、v163 通过；真机 TBD |
| 6 | ✅ `npm test` 446/446；Python 外壳 25/25；`sync_native_web.py --check` 一致；LittleDaysCore `swift test` 9/9；新测试 v217 全部通过（A + B 33 项、C + E 29 项） |
| 7 | ✅ Release 归档见下面「升级与上传」 |
| 8 | ⚠️ 已知问题见发布记录；真机清单见第 3 节末尾「0.3.0 (13) 真机人工验收清单」（20 项） |
| 9 | ✅ 构建号 13 > 12（12 已上传）。Bundle ID、签名、存储键不变；数据模型只多可选字段 `JournalBook.pageRatio`、`styleOwn`；已有页面和手帐不加字段、不迁移 |

**升级与上传**：
- **#7 Release 归档** ✅ 从干净副本（`git archive` 79d32ad）ARCHIVE SUCCEEDED：`~/Library/Developer/Xcode/Archives/2026-12-04/Capiday 0.3.0 (13).xcarchive`。`com.capiday.app`、Capiday、0.3.0 (13)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页和 `Public/` 一致（只少两个 `manifest.json`，和以前一样不同步），网页 V10.112。
- **#4 升级测试** ✅ `run-upgrade.sh 4f5d78e 79d32ad`，即测试者现在用的 0.3.0 (12) → (13)；专用模拟器，合成数据，测完已删除。新版第一次、第二次启动读到的书、页、正文、日草稿、写一句草稿（文字、问题、手帐本、时间、2 个文件可读）、计划、打卡、Captain、媒体 5/5、schemaVersion 1 和旧版完全一致，没有救援页。
- **上传** ✅ 2026-12-04 15:20 `xcodebuild -exportArchive … ExportOptions-internal.plist -allowProvisioningUpdates`：Upload succeeded / EXPORT SUCCEEDED，「Uploaded package is processing」。只限内部测试。
- 本机没有 App Store Connect 的登录信息，**没法直接查看处理状态**；Apple 处理完会发邮件，然后在 TestFlight 里出现。

### Gate 检查：0.3.0 (12)（2026-12-04，V10.103–V10.111，V10.111 UI Audit 决策实施）

| # | 结果 |
|---|---|
| 1 | ✅ BUG_BACKLOG 没有 P0 |
| 2 | ✅ 没有未修的 P1。CAP-045 / 049 / 051 / 055–057 / 059–061 是 Fixed — Pending Device Verification；CAP-062 等 Founder 决定（不是 Bug 修复，是是否删除没有入口的页面） |
| 3 | ⚠️ 网页：149 个浏览器测试文件，147 个第一次通过；v211、v49 是空书显示改了以后的旧期望，改测试后单独重跑通过。<br>Debug 模拟器 BUILD SUCCEEDED，在 iOS 外壳里看过首页、书架（抽出、点空白放回）、设置四组。<br>模拟器 Safari（iOS 18.7）里新的视频取帧 112–128ms 成功（旧方式 8 秒超时）。<br>**真机全部 Pending Device Verification；录音没在模拟器测** |
| 4 | 升级测试见下面「升级与上传」 |
| 5 | ✅ 网页回归里 v161、v163 通过；真机 TBD |
| 6 | ✅ `npm test` 446/446；Python 外壳 25/25；`sync_native_web.py --check` 一致；LittleDaysCore `swift test` 9/9；新测试 v216 全部通过 |
| 7 | Release 归档见下面「升级与上传」 |
| 8 | ⚠️ 已知问题见发布记录；真机清单见本节末尾「0.3.0 (12) 真机人工验收清单」 |
| 9 | ✅ 构建号 12：TestFlight 上最后一个是 (9)；(10)、(11) 只在本机归档过、从没上传，(12) 包含它们的全部内容。Bundle ID、签名、存储键不变；数据模型只多一个可选字段 `JournalMedia.posterTries` |

**升级与上传**：
- **#7 Release 归档** ✅ 从干净副本（`git archive` 4f5d78e）ARCHIVE SUCCEEDED：`~/Library/Developer/Xcode/Archives/2026-12-04/Capiday 0.3.0 (12).xcarchive`。`com.capiday.app`、Capiday、0.3.0 (12)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内 `app.js`、`styles.css` 和 `Public/` 逐字节相同，网页 V10.111。
- **#4 升级测试** ✅ `run-upgrade.sh e9d8397 4f5d78e`，即测试者现在用的 0.3.0 (9) → (12)；专用模拟器，合成数据，测完已删除。新版第一次、第二次启动读到的书、页、正文、日草稿、计划、打卡、Captain、媒体 5/5、schemaVersion 1 和旧版完全一致，没有救援页。旧版那一份写一句草稿按 V10.109 的设计搬进草稿列表（`little-days.jot-drafts`，1 份，文字、问题、手帐本、时间、2 个文件可读），首页出现「继续创作」。
- **上传** ✅ 2026-12-04 13:52 `xcodebuild -exportArchive … ExportOptions-internal.plist -allowProvisioningUpdates`：Upload succeeded / EXPORT SUCCEEDED，「Uploaded package is processing」。只限内部测试（`testFlightInternalTestingOnly`）。App Store Connect 接受了构建号 12（重复的构建号会被拒）。
- 本机没有 App Store Connect 的登录信息，**没法直接查看处理状态**；Apple 处理完会发邮件，然后在 TestFlight 里出现。(10)、(11) 没有上传，也不需要再传。

### Gate 检查：0.3.0 (11)（2026-12-04，V10.110，提交 7a62d21；**未上传**）

| # | 结果 |
|---|---|
| 1 | ✅ BUG_BACKLOG 没有 P0（V10.110 审查也没有发现 P0） |
| 2 | ✅ 没有未修的 P1。CAP-046 / 047 / 048 都是 Fixed — Pending Device Verification；CAP-037–043 仍在等真机 |
| 3 | ⚠️ 网页：148 个浏览器测试文件全部通过（v132 修好后通过；v201–v208 是缺 Pillow 的环境问题，换 Python 重跑通过；v203、v210 在并行时超时，单独跑通过）。<br>Debug 模拟器编译 BUILD SUCCEEDED。模拟器里检查了：写一句新布局、软键盘时保存栏贴在键盘上方、返回时的四个选项、保存草稿后回首页。<br>**录音没在模拟器测；真机 TBD** |
| 4 | ✅ 模拟器升级测试 `run-upgrade.sh 99afb03 7a62d21`，即 0.3.0 (10) → (11)，用合成数据，专用模拟器测完已删除。<br>旧版、新版第一次启动、新版第二次启动读到的数据**完全相同**（md5 一致）：书、页、正文、日草稿、写一句草稿（文字、问题、手帐本、时间、2 个文件可读）、计划、打卡、Captain、媒体 5/5、schemaVersion 1、没有救援页 |
| 5 | ✅ 网页回归里 v161、v163 通过；真机 TBD |
| 6 | ✅ `npm test` 446/446；Python 外壳 25/25；`sync_native_web.py --check` 一致；LittleDaysCore `swift test` 9/9；新测试 v215 共 68 项 |
| 7 | ✅ 从干净副本（`git archive` 7a62d21）做 Release 归档：ARCHIVE SUCCEEDED（`~/Library/Developer/Xcode/Archives/2026-12-04/Capiday 0.3.0 (11).xcarchive`）。<br>`com.capiday.app`、Capiday、0.3.0 (11)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页是 V10.110 |
| 8 | ⚠️ 已知问题见下面的发布记录；真机检查清单见 docs/UIUX_AUDIT_V10_110.md 第 8 节 |
| 9 | ✅ 构建号 11 > 10（10 已归档但没有上传）；Bundle ID、存储键不变；数据模型没有变 |

**上传：没有做**，等 Founder 同意。同意后在项目目录运行：

`xcodebuild -exportArchive -archivePath "$HOME/Library/Developer/Xcode/Archives/2026-12-04/Capiday 0.3.0 (11).xcarchive" -exportOptionsPlist tools/mac/testflight/ExportOptions-internal.plist -exportPath /tmp/capiday-rel11/export -allowProvisioningUpdates`

（只限内部测试。0.3.0 (10) 不用再上传，(11) 已经包含它的全部内容。）

### Gate 检查：0.3.0 (10)（2026-12-04，V10.103–V10.109，提交 99afb03；**未上传**）

| # | 结果 |
|---|---|
| 1 | ✅ BUG_BACKLOG 没有 P0 |
| 2 | ✅ 没有未修的 P1；CAP-037–043 都是 Fixed — Pending Device Verification；真机 TBD |
| 3 | ⚠️ 网页：146 个浏览器测试全部通过。第二次全量并行跑时 142 个直接通过；另外 4 个是 v35、v184（重录时长按整秒比较）、v210、v212（卡住、日志为空），都发生在同一时间 Xcode Release 归档和两个模拟器构建在跑的时候，第一次全量时都通过，单独重跑也都通过（v184 62/62、v210 83/83、v212 71/71）。第一次全量 138/146：另外 8 个在 V10.108 上同样失败，已查明是 Mac 测试环境差异并改了测试（CAP-044）。Debug 模拟器编译 BUILD SUCCEEDED；模拟器里草稿迁移、每日一问三选一、首页「继续创作」、提示条位置通过；**录音没在模拟器测；真机 TBD** |
| 4 | ✅ 模拟器升级测试 `run-upgrade.sh e9d8397 99afb03`，即 0.3.0 (9) → 0.3.0 (10)，跑了两次（合成数据，专用模拟器测完已删除）：<br>• 第一次和第二次启动读到的手帐与旧版完全相同：书、页、正文、日草稿、计划、打卡、Captain、媒体全部可读、schemaVersion 1、没有救援页。<br>• 第二次加了旧版「写一句」草稿（带照片和声音）：新版把它从 `little-days.jot` 搬进 `little-days.jot-drafts`（1 份）；文字、问题、手帐本、最后编辑时间一字不差，2 个文件都可读，首页出现「继续创作」。<br>**真机 TBD** |
| 5 | ✅ 网页回归里 v161、v163 通过；真机 TBD |
| 6 | ✅ `npm test` 446/446；Python 外壳测试 25/25；`sync_native_web.py --check` 一致；LittleDaysCore `swift test` 9/9；新测试 v214 浏览器 58 项、v214 单元 6 项 |
| 7 | ✅ 从干净副本（`git archive` 99afb03）Release 归档：ARCHIVE SUCCEEDED（`~/Library/Developer/Xcode/Archives/2026-12-04/Capiday 0.3.0 (10).xcarchive`）。<br>`com.capiday.app`、Capiday、0.3.0 (10)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页含 `jot-drafts.mjs`（10.109） |
| 8 | ⚠️ 已知问题见下面的发布记录；真机人工验收清单见上面「0.3.0 (10) 真机人工验收清单」；测试者说明仍是草稿 |
| 9 | ✅ 构建号 10 > 9（最后一次上传）；Bundle ID、存储键不变；数据模型没有变，只新增了本机键 `little-days.jot-drafts` |

**上传：没有做**，等 Founder 同意。同意后在项目目录运行：

`xcodebuild -exportArchive -archivePath "$HOME/Library/Developer/Xcode/Archives/2026-12-04/Capiday 0.3.0 (10).xcarchive" -exportOptionsPlist tools/mac/testflight/ExportOptions-internal.plist -exportPath /tmp/capiday-rel10/export -allowProvisioningUpdates`

（只限内部测试。）

### Gate 检查：0.3.0 (9)（2026-12-03，V10.102 Capiday V2 Personal Memory Studio，提交 e9d8397）

| # | 结果 |
|---|---|
| 1 | ✅ BUG_BACKLOG 没有新的 P0；CAP-016 仍是 Fixed — Pending Device Verification |
| 2 | ✅ P1 都是 Fixed — Pending Device Verification；真机 TBD |
| 3 | ⚠️ 网页全量回归 131/140（其余 9 个和基线一样失败，是这台电脑的环境原因：下载事件、录音、像素计数、月份标签、光标检查）；Debug 模拟器编译 BUILD SUCCEEDED；模拟器里分享面板、回忆电影生成（15 秒约 14–15 秒）通过；**真机 TBD** |
| 4 | ✅ 模拟器升级测试 `tools/mac/upgrade-check/run-upgrade.sh 85935dc e9d8397`，即 0.2.0 (8) → 0.3.0 (9)：第一次和第二次启动读到的数据与旧版完全相同（2 本书、10 页、草稿、计划、打卡、Captain、媒体 9/9 可读、schemaVersion 1、没有救援页；合成数据，专用模拟器测完已删除）；**真机 TBD** |
| 5 | ✅ 网页回归里 v161、v163 通过；真机 TBD |
| 6 | ✅ `npm test` 426/426；Python 外壳测试 23/23；`sync_native_web.py --check` 一致；LittleDaysCore `swift test` 8/8；新浏览器测试 v206 35/35、v207 49/49、v208 35/35，v201 30/30、v202 34/34、v205 62/62（中英文） |
| 7 | ✅ 从干净副本（`git archive` e9d8397）Release 归档：ARCHIVE SUCCEEDED。`com.capiday.app`、Capiday、0.3.0 (9)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页 10.102（含 `creative.mjs`、`stories.mjs`、`story-recorder.mjs`） |
| 8 | ⚠️ 已知问题见下面的发布记录；测试者说明仍是草稿 |
| 9 | ✅ 构建号 9 > 8（最后一次上传）；Bundle ID、存储键不变；数据模型只增加可选字段（旧数据解码为 nil，`testV2MemoryStudioFieldsRoundTrip`） |

**上传（成功）**：2026-12-03 **19:52 EST**，`xcodebuild -exportArchive -archivePath "…/Archives/2026-12-03/Capiday 0.3.0 (9).xcarchive" -exportOptionsPlist tools/mac/testflight/ExportOptions-internal.plist -exportPath /tmp/capiday-rel9/export -allowProvisioningUpdates` → `Upload succeeded`、`Uploaded package is processing`、**EXPORT SUCCEEDED**（只限内部测试）。**Apple 处理完成 TBD；发给测试者 TBD。**

### Gate 检查：0.2.0 (8)（2026-12-03，V10.98–V10.101，提交 7b62da3）

| # | 结果 |
|---|---|
| 1 | ✅ BUG_BACKLOG 没有新的 P0；唯一的 P0（CAP-016）仍是 Fixed — Pending Device Verification |
| 2 | ✅ P1 都是 Fixed — Pending Device Verification；真机 TBD |
| 3 | ⚠️ 网页全量回归 126/137（其余 11 个和基线一样失败，原因是这台电脑的环境：录音、下载、ffmpeg、撤销后的像素计数、月份标签、光标检查）；Debug 模拟器编译 BUILD SUCCEEDED；**真机 TBD** |
| 4 | ✅ 模拟器升级测试 `tools/mac/upgrade-check/run-upgrade.sh 23db3c5 7b62da3`，即 0.2.0 (7) → 0.2.0 (8)：第一次和第二次启动读到的数据与旧版完全相同（2 本书、10 页、草稿、计划、打卡、Captain、媒体 9/9 可读、schemaVersion 1、没有救援页；合成数据，专用模拟器测完已删除）；**真机 TBD** |
| 5 | ✅ 网页回归里 v161、v163 通过；真机 TBD |
| 6 | ✅ 单元测试 `npm test` 411/411；Python 外壳测试 23/23；`sync_native_web.py --check` 一致；LittleDaysCore `swift test` 7/7；新浏览器测试 v203 8/8、v204 36/36、v205 62/62（中英文） |
| 7 | ✅ 从干净副本（`git archive` 7b62da3）Release 归档：ARCHIVE SUCCEEDED。`com.capiday.app`、Capiday、0.2.0 (8)、iOS 17.0、`ITSAppUsesNonExemptEncryption = false`；包内网页 10.101（含 `date-tag.mjs`、`phone-layout.mjs`） |
| 8 | ⚠️ 已知问题见下面的发布记录；测试者说明仍是草稿 |
| 9 | ✅ 构建号 8 > 7（最后一次上传）；Bundle ID、存储键不变；数据模型只增加可选字段（旧数据解码为 nil） |

**上传（成功）**：2026-12-03 **16:37 EST**，`xcodebuild -exportArchive -archivePath "…/Archives/2026-12-03/Capiday 0.2.0 (8).xcarchive" -exportOptionsPlist tools/mac/testflight/ExportOptions-internal.plist -exportPath /tmp/capiday-rel8/export -allowProvisioningUpdates` → `Upload succeeded`、`Uploaded package is processing`、**EXPORT SUCCEEDED**（只限内部测试）。**Apple 处理完成 TBD；发给测试者 TBD。**

### 0.2.0 (8) 真机重点验收（Founder，iPhone；约 20 分钟，先从 TestFlight **更新**，不要删除旧 App）

1. 更新后：原来的手帐、回忆书、照片都在。
2. 书架「＋ 回忆书」选一段旅行的照片（最好有竖图、横图和竖版视频）：新书是手机竖版 9:16，两张竖图左右并排、两张横图上下排、竖版视频接近全屏。
3. 阅读：轻点页面显示 / 隐藏工具栏；点照片全屏、× 回到原页；视频全屏按钮，点「完成」回到原页；下拉退出。
4. 日期标签：回忆书预览页「整本书风格」→「日期标签」改成英文 / 长格式 / 显示年份 → 每页都变；关掉日期标签 → 照片往上移；再打开 → 复原。编辑某一页 → 更多 → 日期标签 → 自定义日期，只改这一页。
5. 管理页面：长按缩略图拖动排序 → 完成 → 退出 App 再打开，顺序不变；阅读、自动播放、导出 PDF 都按这个顺序。复制一页、把一页移到另一天。
6. 整本书风格：换照片边框 → 先看预览 → 应用；手动调整过的页面没有被改。
7. 阅读器 ⋯「页脚显示 CAPIDAY 水印」开关。

### 0.3.0 (9) 真机重点验收（Founder，iPhone；约 25 分钟，先从 TestFlight **更新**，不要删除旧 App）

1. 更新后：原来的手帐、回忆书、照片和视频都在。
2. **视频日期**：书架「＋ 回忆书」选一段旅行（最好包括几天前拍的 iPhone 视频，和一段用别的 App 导出过的视频）：iPhone 视频落在**拍摄那天**，不是今天；导出过的视频如果日期不可靠，显示「待确认」，放在相邻照片旁边。
3. **检查日期**：回忆书预览里「检查日期」→ 改一页的日期 → 这一页移到那一天、书的日期范围跟着变；多选几页一起改。
4. **视频缩略图**：书架、管理页面、阅读器里，视频不是黑块，有播放图标和时长。
5. **同一比例**：阅读器里封面、内页、封底一样大（9:16）；长书名在封面上按词换行，不和副标题重叠。
6. **回忆背后的故事**：生成后只问一次；选「整本书」写一段长故事 → 自动排成单独的页面、一个字不少；某一天录一段声音（暂停、继续、试听、重录、保存）→ 阅读时能播放；「给我一点灵感」一次只有一个问题。第一次录音会弹麦克风权限。
7. **分享与创作**（阅读器顶部「分享」）：
   - 回忆卡片：选 9:16 和 1:1 各试一次 → 预览里整页都在、不裁切 → **保存到相册**（第一次会弹照片权限，选「允许」）→ 照片 App 里看到高清图片；再用「分享」发到微信 / 小红书 / 信息等任意 App。
   - 回忆电影：15 秒、保留原声 → 生成时有进度、可以取消 → 预览开头是封面 → **保存到相册** → 照片 App 里播放：长度约 15 秒、从封面开始、有视频原声；再试一次「静音」和「加入我的声音」（需要第 6 步有录音）。
   - 珍藏 PDF：选几页导出。
   - 默认不包含故事、录音和署名；打开「包含故事」后故事页才出现在选择里。
   - 生成时把 App 切到后台再回来，看电影是否中断（已知可能中断）。
8. 生成卡片 / 电影 / PDF 之后，原来的回忆书一点没变。

### 0.3.0 (10) 真机人工验收清单（Founder，iPhone；约 25 分钟，先从 TestFlight **更新**，不要删除旧 App）

每一项写下：手机型号、iOS 版本、通过 / 不通过、不通过时截图。只有这里通过的项，BUG_BACKLOG 才能从 Pending Verification 改为 Verified。

**A. 更新后数据都在（先做）**
1. 原来的手帐、回忆书、照片、视频、录音都在，能打开、能播放。
2. 如果 0.3.0 (9) 里留着没写完的「写一句」草稿：首页出现「继续创作」，内容一字不差。

**B. CAP-039 写一句打字（中文拼音输入法 + 英文各一次；有 iPhone SE / 小屏手机时在它上面再做一次）**
3. 首页「写一句」→ 点输入框：「保存」那一栏贴在键盘正上方，不在屏幕中间。
4. 用**拼音输入法**连续打 3–4 行中文（包括候选词上屏、换行）：页面不跳、不闪，字不丢。
5. 切英文键盘打一段长句，再换行 5 次：页面不跳，输入框长到上限后在框里滚动。
6. 从「每日一问」进入再打一次：问题缩成一小块，「说一句」「加照片」都在保存栏上方。

**C. CAP-040 每日一问与已有草稿**
7. 先留一份草稿（写一句，不保存，返回）。再从首页每日一问进入 → 出现「开始新的记录（推荐）/ 继续一份草稿 / 取消」。
8. 选「取消」：什么都没变。选「开始新的记录」：新页面是空的，旧草稿一个字没变（首页「全部草稿」里两份）。
9. 再进一次选「继续」那份旧草稿 → 问是否把今天的问题加进去 → 选「不加」：原样打开；再试一次选「加入问题」：问题出现在顶上，原文不变。

**D. CAP-041 首页「继续创作」与草稿列表**
10. 首页「继续创作」显示最近那份草稿的第一行、手帐本、多久前编辑；没有草稿时整块不出现；它不在顶部大卡片里，底部导航没有变。
11. 「全部草稿」：继续写 / 完成（变成手帐里的一页，没选本子时先问）/ 删除（确认后进「最近删除」，提示条上点「撤销」能回来；在「最近删除」里恢复，回到草稿列表，还是一份）。
12. 有草稿时，手帐的页数、天数、印章数没有变多。

**E. CAP-042 录音（第一次会弹麦克风权限，选允许；关掉静音键）**
13. 写一句 →「说一句」：先显示「正在准备麦克风…」，然后变红：红点、「正在录音」、时间在走、音量条随声音动；这时「保存」是灰的。
14. 点红色「停止」→「正在处理录音…」→「录音完成 · 时长」→ 试听有声音。
15. 不点「用这段」直接点「保存」：页面保存好，阅读器里这一页的录音**有声音**；彻底关掉 App 再打开，还有声音。
16. 再录一段，录到一半点返回：首页「继续创作」里这份草稿带着录音，打开能播放。
17. 手帐工作室里录一段声音：录音和处理时「完成」是灰的；保存后编辑器里能播放。

**F. CAP-043 提示条**
18. 首页、阅读器、手帐工作室、写一句（键盘弹起时）各触发一次提示（例如保存、删除草稿、从写一句去工作室）：提示条不压住标题、返回、保存 / 完成，不在键盘后面，刘海 / 灵动岛下面也不挡。
19. 打开一个弹层（例如「全部草稿」）时删一份草稿：提示条在弹层上方看得见。
20. 设置里切成 English，再看一次第 18 项。

### 0.3.0 (12) 真机人工验收清单（Founder，iPhone；约 30 分钟，从 TestFlight **更新**，不要删除旧 App）

(12) 包含 (10)、(11) 的全部内容，上面 0.3.0 (10) 的清单仍然有效（录音、草稿、提示条等）。这里只列 V10.110–V10.111 新的。每项写：手机型号、iOS 版本、通过 / 不通过、不通过时截图。**这些项现在都是 Pending Device Verification。**

**A. 更新后数据都在（先做）**
1. 原来的手帐、回忆书、照片、视频、录音都在，能打开、能播放；书架顺序没变；以前的主题选择不影响手帐纸和封面。

**B. 书架（CAP-055 / 056）**
2. 只有右上角「＋」，书架上没有虚线书脊；没有页的书书脊不写 NO.00。
3. 点一本书抽出来：卡片上只有「打开这本 / 写一页 / 放回书架」；点书架空白处，书放回去。
4. 按住书脊拖动换位置：仍然可以，放开后书不会被当成「点了空白」而乱动。
5. 「···」→「调整书架位置」往前 / 往后：菜单不关，写着第几本；首页的顺序也跟着变。

**C. 设置（CAP-057）**
6. 四部分：个人空间 / 陪伴与偏好 / 数据与隐私 / 帮助与关于；备份与恢复、App 锁、首页隐藏、检查照片和视频、隐私说明都在。
7. 连点页脚版本号七下 → 出现「内部开发」（测试记录、实验室等）；点「收起内部开发选项」后消失。

**D. 日历这一天**
8. 只有一页的日子：不写「第 1 页」；纸上已有标题时上面不再重复；页数只出现一次。英文下写「1 page」不是「1 pages」。
9. 有两页以上：目录可以打开；整理 / 编辑 / 删除 / 排序都还在。你写的字一个都没变。

**E. 视频封面（CAP-045）**
10. App 里：以前没有封面的视频页（管理页面、检查日期、回忆书）现在有画面；原视频能正常播放、长度不变。
11. 固定链接（iPhone 上 Safari 或 Claude App）：导入一段视频，点几下屏幕后出现视频画面；出来之前是 ▶ + 时长 + 文件名，不是空白。

**F. 写一句（V10.110 / V10.111）**
12. 中文拼音输入法打几行：保存栏贴在键盘上方，光标看得见，页面不跳。
13. iPhone SE 或小屏手机：打字时问题只占一行、没有被切一半，「说一句 / 加照片」在保存栏上方。
14. 「记录日期」整行点开系统日期选择器；「预览手帐效果」在灵动岛和底部横条之间完整显示。
15. 有改动时返回：出现「收进手帐 / 保存草稿 / 放弃 / 继续编辑」；系统左滑返回也不会跳过它。
16. 弹层打开时，× 和「取消」周围没有焦点框。

### 0.3.0 (13) 真机人工验收清单（Founder，iPhone；约 30 分钟，从 TestFlight **更新**，不要删除旧 App）

(13) 包含 (12) 的全部内容；这里只列 V10.112 新的（CAP-063 / 064 / E005 / E006）。每项写：手机型号、iOS 版本、通过 / 不通过、截图。真机没过之前全部是 **Pending Device Verification**。

**A. 更新后数据都在（先做）**
1. 原来的手帐、回忆书、照片、视频、录音都在；**原来的普通手帐仍然是 4:5**，回忆书比例没变；页面顺序没变。

**B. 管理页面与顺序（CAP-E005 / CAP-064）**
2. 书架 → ··· → 管理页面与顺序：轻点打开，左上角「取消」没有焦点框。
3. 排序只有「日期正序 / 日期倒序 / 自定义」；「按拍摄时间整理」是单独的文字按钮，点了先问。
4. 正序、倒序时卡片上没有 ↑↓；选「自定义」后**长按拖动**能换顺序，↑↓ 是小箭头。
5. 缩略图上照片、文字、视频、语音有小图标；没有「▢ 1」。
6. 自定义排好 → 完成 → 换成正序 → 完成 → 再打开选自定义：之前的顺序还在。
7. 自定义顺序下：退出 App 再打开、阅读器翻页、导出 PDF、互动分享，顺序都一样；页面日期和照片拍摄时间没变。

**C. 整本书风格（CAP-063）**
8. 选一本有自己排过的页（照片 + 白色文字卡片）的手帐 → 整本书风格 → 选拍立得 + 文楷：预览马上变；‹ › 能一页页看，每页写「会变 / 不会变」和原因。
9. 下面写的「将更新 X 页」和应用后真的变了的页数一样；什么都不选时「应用」灰色。
10. 照片做背景的页：背景照片还在；你自己选过字体 / 边框的页保持你选的。
11. 选「统一所有页」：先问一次；应用后单独选过的字体也换了；照片、文字、位置都没动。
12. 应用后点「撤销」：每页回到原样。

**D. 页面比例（CAP-E006）**
13. 新建手帐 → 手帐设置：页面比例默认 9:16，另有 4:5、1:1（有比例小图）。
14. 在新的 9:16 手帐里：写一句（写很长的一段）、每日一问、照片手帐、工作室新页都是 9:16；长字不出页；照片不变形。
15. 9:16 手帐里录音、视频能放；草稿退出再进还在。
16. 旧的 4:5 手帐 → 整本书风格 → 页面比例选 9:16：先问；应用后自己排的页整体缩放、照片不变形、字没被裁、东西没跑出纸；自动排版的页重新排好。撤销后全部回到 4:5。
17. 9:16 → 1:1：写着「N 页字会太小，先保持原比例」；「查看下一页」能看到这些页，可以单独选「这一页也改比例」。
18. 阅读器全屏：9:16、4:5、1:1 的页都按自己的比例最大显示，不被拉伸；导出图片 / PDF 的页面比例对。
19. 英文界面、小屏（SE）和大屏（Pro Max）：比例选项、整本书风格不挤、不溢出。
20. 新建一本 9:16 手帐，今天还没写过：书架 → 这本 → 写一页，写一句返回；日历里今天这一天算在这本手帐里（不在「我的手帐」）。什么都不写直接返回：不留空白页。

### Critical Smoke Test · 关键冒烟测试（Founder，iPhone；10 – 15 分钟；2026-12-06 第 6 轮起，**每个新构建先做这一份**，再做下面的完整清单）

目的：用最短的时间确认「不会丢东西、不会坏东西」。只做这 7 项；任何一项不通过就**先停下**，不要接着测别的，按「不通过时」处理。每项记：手机型号、iOS 版本、构建号、通过 / 不通过、截图。真机做过之前全部是 **Pending Physical iPhone Verification**。

**测试数据规则（重要）**
- **不要在真实手帐里做 3、4、6 项。** 先在书架「新建一本手帐」，名字写「冒烟测试」，这些项都在这本里做；测完可以留着或放进最近删除。
- **第 7 项不要真的恢复到这台手机上**（恢复会替换这台手机上的手帐）。只看恢复前的对比表，然后点「取消」。真的恢复只在另一台设备（或没有真实数据的设备）上做。
- 开始前先做一次备份：设置 → 备份我的手帐 → 存到「文件」。这份是保险，不在测试里用。

| # | 步骤 | 期望 | 不通过时 |
|---|---|---|---|
| 1 · 升级后数据（2 分钟） | 更新前截一张书架、一张最常用那本书的「管理页面」。从 TestFlight **更新**（不要删除旧 App）→ 打开 | 书的数量、每本页数、顺序、封面一样；随便翻 3 页旧的：照片、视频、录音能打开；没有「找不到手帐」的救援页 | **立刻停**，不要点「开始新的手帐」，不要恢复，不要删 App。截图发给开发，标 P0 |
| 2 · 新记录 · 保存 · 强退（2 分钟） | 「冒烟测试」里写一页：打一段字 + 1 张照片 → **不点完成**，马上从多任务划掉 App → 再打开。再写一页 → 点「完成」后马上划掉 → 再打开 | 第一次：首页「继续创作」里有这页，字和照片都在。第二次：这页在书里，不是草稿，没有重复页 | 字或照片没了：P0，停。出现两页一样的：P1，截图继续 |
| 3 · 比例来回切换（2 分钟） | 「冒烟测试」里有 3 页（1 页自己挪过照片）。书本页 → 整本书风格 → 9:16 → 应用 → 挪一下某页的照片 → 再改回 4:5；来回 3 次 | 没动过的页回到 4:5 和原来完全一样；挪过的那页其他东西原样、只有挪过的照片在新位置；没有越来越小，没有东西跑出纸面 | 截每一次的图。东西不见了：P0；越变越小或跑出纸面：P1 |
| 4 · 长文字和 PDF（3 分钟；构建 16 起按新规则） | 「冒烟测试」里：工作室「文字」框粘贴一大段（4000 字以上，可以把一篇网页文章复制几遍）→ **粘贴之前**应该先出现一个问题 → 先点「先不放」→ 再粘贴一次点「只放前 N 个字」→ 完成。再用中文输入法在写满的框里打几个字。最后导出这本书的 PDF | 问题出现时纸上**还什么都没进去**；点「先不放」后纸上没有任何新字；点「只放前 N 个字」后放进去的正好是前 N 个字，最后一个字不是半个 emoji；写满后再打的字不进来，并提示可以在新的一页接着写（**输入法打字这一步只有真机能看**）；PDF 里这一页的字和 App 里一样，没有被切掉、没有盖住照片 | 先放进去再提示被截掉、或点「先不放」还是进去了：P1。没有提示就少了字：P1。PDF 截字或文字压在照片上：P1，把 PDF 存到「文件」发给开发 |
| 5 · 真实照片 · 视频 · 录音（2 分钟） | 「冒烟测试」里：加 1 张 iPhone 拍的照片、1 段 10 秒以上的视频、录 10 秒音 → 完成 → 划掉 App → 再打开 | 三样都在，都能打开 / 播放；视频时长对；录音能听到声音 | 任何一样打不开：P1（如果是旧数据打不开，P0）。截图 |
| 6 · 离线保存与重启（2 分钟） | 打开飞行模式（Wi-Fi 也关）→「冒烟测试」写一页 + 1 张照片 → 完成 → 划掉 App → 再打开（仍离线）→ 打开一本回忆书翻几页 → 关飞行模式 | 离线时能写、能存、能重开、能翻书，**没有闪退、没有白屏**；回到在线后什么都不变。另外：选一张只在 iCloud 里的照片（「照片」里显示云朵图标、没下载到手机的），离线选它 → App 说读不到，不闪退（CAP-172） | 闪退或白屏：记下是第几步，**再打开一次** App 看字和照片是不是都在。丢东西：P0；闪退但没丢：P1。闪退后去 设置 → 隐私与安全性 → 分析与改进 → 分析数据，找 `LittleDays` 开头的记录截图 |
| 7 · 备份里的真实媒体（2 分钟） | 设置 → 备份我的手帐 → 存到「文件」→ 看文件大小 → 设置 → 从备份恢复 → 选刚才的文件 → **只看对比表，点「取消」** | 文件大小差不多是照片 + 视频 + 录音的大小（不是几 KB）；对比表里每本书的页数、照片 / 视频 / 录音数量和书架上一样 | 文件只有几 KB 或对比表少了媒体：P0（备份不完整），**不要用这份备份恢复**；截图 |

**第 7 项另外记下（CAP-204）**：设置 → 备份里写的「当前引用的本机媒体：N 个，约 X MB」，和备份时 App 有没有闪退或白屏、用了多久。模拟器上备份时网页内存峰值约为媒体大小的 3 倍（760 MB 媒体 → 3.4 GB）；iPhone 内存小得多，媒体有几百 MB 时备份可能被系统结束。如果闪退：再打开 App 确认手帐都在（备份只读不写，不会改手帐），记下媒体大小发给开发，标 P1。

**构建 16 加的 3 项（第 7 轮，2026-12-07；做完 1 – 7 再做）**

| # | 步骤 | 期望 | 不通过时 |
|---|---|---|---|
| 8 · 小屏按钮（2 分钟） | 在工作室里点一个文字框打字，键盘弹出后依次点：打字栏的 B / I / U / S、字号、对齐、「完成」；再点底部页条的第 2、第 5 页缩略图；退出后打开全屏阅读，用左右翻页按钮翻 3 页；中文、英文界面各做一次（设置 → 语言） | 每次都点中想点的那个，不会点到旁边的按钮，没有按钮被键盘或屏幕边挡住 | 点错或点不到：P2，截图写上手机型号和哪一个按钮 |
| 9 · 两步改比例（2 分钟） | 「冒烟测试」里放一页上下贴边的字（12 号左右）。整本书风格：9:16 → 应用 → 再改 4:5 → 再改 1:1 | 最后一步之前先提示「字会太小」，不会悄悄缩到看不清；改回 9:16 后和原来完全一样 | 没提示就变得很小：P2。改回去不一样：P1 |
| 10 · 回忆书没做完（1 分钟） | 新建一本回忆书，选几张照片，**不点完成**就回首页，看首页「今天」和日历今天 | 没做完的回忆书不算进「今天已经记下来了」、集章卡（「已集 N 枚」）、日历记录日和每周回顾；点完成后照常算 | 算进去了：P2，截图 |

**另外 1 项（Founder 真机反馈，构建 16 起）**：首页每日一问 → 写一句回答 → **不选手帐**，点「在工作室继续创作」→ 应该先弹出「放进哪本」（不会自动放进最近编辑过的那本，比如「毛孩子」）；点取消，字还在、没有新的页。

CAP-227 的「连着停了好几次」恢复页真机上很难故意触发，不要求 Founder 测；模拟器上已经看过（见 RELEASE_GATE 第 7 轮）。

**构建 17 加的 4 项（第 8 轮，2026-12-07；做完上面再做）**

第 7 项从构建 17 起的变化：媒体超过 32 MB 时，备份会显示「正在写入备份 第 N / M 个文件 · 已写 X MB」和「停止备份」按钮，写完先检查，再出「存到文件」面板（这时文件已经检查过）。模拟器上 3 GB 媒体时网页内存峰值约 0.5 GB（构建 16 在 1.5 GB 起就崩溃）——**真机还没测**，所以这一项现在最重要。

| # | 步骤 | 期望 | 不通过时 |
|---|---|---|---|
| 11 · 大的备份（3 – 5 分钟；CAP-204） | 先看 设置 → 备份 里「当前引用的本机媒体：约 X MB」。设置 → 备份我的手帐 → 开始：看进度 → 存到「文件」。记下用时、文件大小、手机型号。然后再备份一次，写到一半点「停止备份」 | 不闪退、不白屏；进度在走；最后的文件大小约等于媒体大小；停止后说「已停止」「写到一半的文件已经删掉」，手帐没有改动；之前存好的备份还在「文件」里 | 闪退或白屏：再打开 App 确认手帐都在（备份只读不写），把媒体大小和机型发给开发，**P1**（CAP-204 仍未解决）。停止后「文件」里多了一个不完整的备份：P1 |
| 12 · 从 iCloud 恢复只看对比表（2 分钟；开了 iCloud 自动备份才做） | 设置 → iCloud 自动备份 → 从 iCloud 恢复 → 选最新的一份 → **只看对比表，点「取消」** | 对比表出来前不闪退、不白屏；页数和照片 / 视频 / 录音数量和书架上一样；点取消后手帐没变 | 闪退：P1，记下那份备份的大小。**不要真的在这台手机上恢复** |
| 13 · 小屏书页（1 分钟；CAP-247） | 打开一本看过的书的书页：点「继续翻阅 · 第 N 页」；回来再点「记录新的一页」 | 都点得中；「记录新的一页 / 分享」那一行不会盖住「继续翻阅」（在 iPhone SE / 8 这样 667 高的屏幕上最明显） | 点不中或被盖住：P2，截图 |
| 14 · 大标题改比例（1 分钟；CAP-228） | 「冒烟测试」里一页放一个大标题（30 号左右）。整本书风格 → 1:1 | 不出现「字会太小」的警告，只在说明里写「字会变小一些，仍然清楚」；应用后标题清楚 | 仍然当成警告挡住：P3，截图 |

做完：把 7 行（构建 16 是 10 行，构建 17 是 14 行）的结果（通过 / 不通过 + 截图）发给开发即可。都通过再做下面的完整清单。

**构建 18 加的 5 项（第 9 轮，2026-12-07；做完上面再做。都在「冒烟测试」手帐里做）**

| # | 步骤 | 期望 | 不通过时 |
|---|---|---|---|
| 15 · 今日灵感新样子（3 分钟；CAP-233 / 242） | 首页今日灵感 → 写一句短回答（十个字以内）→ 放进「冒烟测试」→ 完成，翻开看。再答一题：写两三句 + 选 2 张照片（一竖一横）+ 录 5 秒音 → 完成，翻开看；点录音播放 | 问题在上面、颜色浅、比回答小，下面一条细线；短回答大而居中；照片按原来的比例（不裁、不压扁）排在细线下面，回答和录音在下面，日期在页底；录音能听到；中文、英文界面各看一次 | 照片被裁切或压扁、东西重叠、跑出纸面：P2，截图。录音放不出：P1 |
| 16 · 视频在今日灵感页（2 分钟；CAP-242 / 272） | 打开上一项那页的工作室 → 加 1 段 iPhone 拍的竖视频 → 「排版」→「自动」→ 完成 → 阅读 | 视频按原片的方向和比例；三样一行时视频很窄的话只有一个圆按钮，点它全屏播放；「完成」回到这一页 | 视频比例不对（被拉宽或压扁）：P2。按钮叠在一起或点了没反应：P2。截图 |
| 17 · 把回忆加进已有手帐（3 分钟；CAP-E029） | 回忆书（回忆工坊）→「把回忆加进已有的手帐」→ 选「冒烟测试」→ 选 3 – 5 张照片 → 看预览 → 先点「不要了」（再问时也点「不要了」）→ 再来一次，点「加进《冒烟测试》」 | 预览里有页数和日期范围；取消后「冒烟测试」没变、书架上没多出别的书；加进去后打开的就是这本，新页按日期放好，原来的页一个不少；再翻一次不出现重复的页 | 原来的页少了或变了：**P0，立刻停**。取消后多了页、或加了两遍：P1。截图 |
| 18 · 强退在加进手帐的时候（1 分钟；CAP-E029） | 再做一次第 17 项，到预览时从多任务划掉 App → 再打开 | 「冒烟测试」和取消时一样没变；回忆工坊从头开始（预览不会保留，这是已知限制） | 手帐里多了半截的页：P1 |

| 19 · 长回答改比例（2 分钟；CAP-282） | 「冒烟测试」设成 9:16 → 首页今日灵感写一段很长的回答（可以把一段文章粘贴进去，接成 2 页以上）→ 收进「冒烟测试」→ 整本书风格 → 1:1 → 看提示 → 应用 → 翻开每一页 | 没有一页的字跑出纸面或压住日期；字会太小的页，应用前出现红字提醒，默认保持原来的样子；改完点「撤销」能回到原样 | 字被截掉、压住日期且没有提醒：**P1**，截图。字少了：P0，停 |

做完：把 19 行的结果（通过 / 不通过 + 截图）发给开发即可。

**构建 19 加的 7 项（第 10 轮，2026-12-08；做完上面再做。都在「冒烟测试」手帐里做；不要用真实手帐）**

第 17、18 项从构建 19 起入口改名：首页「多日导入」→「开始导入」→「导入到哪里？」→「导入已有手帐」（原来的「回忆工坊 → 把回忆加进已有的手帐」）。

| # | 步骤 | 期望 | 不通过时 |
|---|---|---|---|
| 20 · 随手写自动排版（3 分钟） | 首页「写一句」→ 写 5 个字以内 → 放进「冒烟测试」→ 完成，看页面。再写三四行（中间按一次回车）；再粘贴一大段（接成 2 页以上）。最后在「日期」里把这本的日期隐藏 | 短的：字大、居中、一行；中等：整块在中间、每行左对齐；长的：正常阅读大小、接到下一页、每页一样大；三种的字、标点、换行和你写的完全一样；日期在页面最下面，隐藏后不留空行 | 截图 + 写下哪一种、页面比例 |
| 21 · 只录了一段音的页（3 分钟） | 「写一句」→ 说一句 → 录 10 秒 → 用这段 → 不写字 → 放进「冒烟测试」→ 完成 → 阅读这页：点播放、**用手指拖进度条**、往后翻页、回来再播放、按 Home 切到别的 App 再回来 | 播放器在页面中间、比别的页大；拖进度条声音跟着跳、**页面不会翻**；翻页、切走都会停，回来不会自己再响；同时只有一段在响 | 录屏最好；写下哪一步 |
| 22 · 写一句里加视频（2 分钟） | 「写一句」→ 加视频 → 选 1 段 iPhone 拍的竖视频 → 写一句话 → 完成 → 阅读。再打开「写一句」→ 加视频 → **在选择器里点取消** → 回首页 → 打开工作室加一段视频 | 视频完整显示（不被裁、不变形），和字分开；取消后工作室里加的视频进工作室，不会跑进写一句 | 截图 |
| 23 · 整本书风格三个选择 + 撤销（3 分钟；CAP-285 / 295 / 296） | 用第 19 项那页（或再写一段很长的今日灵感回答，构建 18 做的更好）→ 整本书风格 → 1:1 → 依次点「保持原排版」「自动优化排版」「手动调整」看说明 → 选「自动优化排版」→ 应用 → 翻看 → 点「撤销」 | 三个选择的说明不一样、写明结果；自动优化后多出几页、字不会小到看不清、你自己加的字不压在照片上；撤销后页数和样子都回去 | 截图预览说明和结果 |
| 24 · 今日灵感换版式（2 分钟；CAP-293） | 打开第 15 项那页（有照片的今日灵感）→ 工作室 →「排版」→ 依次选「均衡」「照片为主」「文字为主」→ 完成 → 阅读 | 问题一直在最上面、日期在最下面；回答只出现一次；照片不压住问题 | 截图 |
| 25 · 多日导入新手帐（3 分钟；QA-R10-1） | 首页「多日导入」→ 开始导入 →「创建新手帐」→ 选几张照片，**其中 1 张是截图或网上存的图（没有拍摄日期）** | 先问没有日期的那张放哪一天（或这次不导入），不会自己放到今天；有日期的按拍摄日期分组 | 截图那一步 |
| 26 · 长回答一页放得下就不切（1 分钟；VQA-R10-1） | 「冒烟测试」设成 1:1 → 今日灵感：选 1 张横照片 + 录 5 秒音 + 写三行回答 → 完成 → 阅读 | 一页放得下就在一页；接到第 2 页时两页的字一样大、都左对齐，不会第一页大字居中 | 截图两页 |

做完：把 26 行的结果（通过 / 不通过 + 截图）发给开发即可。


### 0.3.0 (14) 真机人工验收清单（Founder，iPhone；约 40 分钟，从 TestFlight **更新**，不要删除旧 App）

(14) 是**待验收测试版本**（Internal QA Build），不是稳定版。包含 V10.113 – V10.117 的全部修改（四位模拟用户第 1 – 4 轮 + 独立 QA）。每项写：手机型号、iOS 版本、通过 / 不通过、截图。真机没过之前全部是 **Pending Device Verification**。**先备份**（设置 → 备份我的手帐 → 存到「文件」）。

**A. 更新后数据都在（先做，最重要）**
1. 更新后：书架上每本书、页数、书架顺序、自定义页面顺序、页面比例、最近删除里的东西、设置（首页隐藏今天的内容、阅读器按钮、语言）都和更新前一样；没有出现别的书的页。
2. 旧的照片、视频、录音都能打开；整本书没有被重新排版（自己排过的页位置不变）。

**B. 强退和保存（CAP-080、X11）**
3. 在工作室打一段字，**不点完成**，马上从多任务里划掉 App → 再打开：字都在（最后零点几秒的字也在）。
4. 点「完成」后 0.3 秒内划掉 App → 再打开：这一页在书里，不是草稿，没有重复页。
5. 写到一半划掉 App，再从「创作」新写：先提示「这一天还有 N 页是上次没写完的」（CAP-164）。
6. 回忆书选好照片、没点「完成，留下这本」就划掉 App → 再打开：书架上写「还没做完」，首页不推荐它（CAP-163）。

**C. 长文字（真实字体）**
7. 写一句 / 随手写写很长的一段（2000 字以上）→ 保存：每页的字都完整，没有字跑出纸面；按 A+ 后再「接到下一页」，分段还在（CAP-155、156、089）。
8. 工作室「文字」框打 700 字以上：全部存下；超出纸面时纸下面写「这段字超出了纸面，字都在 · 看全文」（CAP-158）。
9. 自己写一句很短的话 + 1 张竖照片：一页，照片下面是这句话（CAP-166）。

**D. PDF 和分享（CAP-154、119、162、077）**
10. 整本书 → PDF：分份（第 1 份 …）；每份都出系统分享面板；取消或保存后 App 马上能继续用。
11. 打开 PDF：长文页每个字都在（和 App 里对得上），文字框没有被切掉；中英混排的英文单词不在中间断开（L5，记录真机实际情况）。
12. 飞行模式下导出 PDF：能导出；如果有图读不出来，提示「有 N 张图…用空白框代替」，不整份失败。

**E. 阅读器（CAP-135、097）**
13. 全屏阅读，工具条隐藏时点左上 / 右上角：工具条出现，不翻页；左右边缘点按翻页正常。
14. 从首页 / 日历 / 书架进阅读器，返回回到原来的地方。

**F. 备份和恢复（真实媒体，CAP-157、137）**
15. 备份（含一份「自己写」草稿带照片，打开「首页隐藏今天的内容」）→ 存到「文件」→ 在另一台设备或删除前的备份里恢复：页数一样；照片、视频、录音能打开；草稿回来；隐私开关仍打开。
16. 恢复前的对比表一屏看得全（X8，记录实际情况）。

**G. 页面比例（CAP-120、165）**
17. 一本 4:5 的书 → 整本书风格 → 9:16 → 应用 → 再改回 4:5，来回 3 次：没改过的页和原来完全一样；自己排过的页不会越变越小。
18. 在 9:16 时编辑一页（挪一下照片）→ 回 4:5：记录这页的样子（截图），交 Founder 判断 CAP-165。

**H. 视频和照片（CAP-106、098）**
19. 选一段 iPhone 拍的视频：按拍摄时间放，不标「待确认」；角标时长和实际一致。

**I. 大数据（性能）**
20. 400 页以上的书：书页列表打开、整本书风格应用、搜索「看更多」、PDF 每份生成：记录大约用时，有没有卡住。

**J. 中英文**
21. 切到英文：首页、书架、删除确认、备份恢复、PDF 提示没有中文残留、没有溢出按钮。

### V10.113 真机人工验收清单（下一个构建；Founder，iPhone；约 15 分钟，从 TestFlight **更新**，不要删除旧 App）

V10.113 是四位模拟用户试用后的修改（CAP-065 – CAP-073），还没有打包上传；下一个构建会带上。这里只列新的。每项写：手机型号、iOS 版本、通过 / 不通过、截图。真机没过之前全部是 **Pending Device Verification**。

1. 更新后原来的手帐、页面顺序、照片都在（先做）。
2. 写一句：写一段很长的日记（七八段）→ 预览写「会存成 N 页」→ 保存后每页的字都完整，没有被藏在页面外面（4:5 和 9:16 手帐各试一次）。
3. 阅读器里打开一页字很多的旧文字页：右下角有「看全文」，点开是完整文字，可以关掉。
4. 工作室：纯文字页一直打字到超出页面 → 出现「接到下一页」→ 点了以后多出来的字在下一页，原页不再被截。
5. 工作室：标题里用中文输入法打字、按回车选字**不会**跳走；选完字再按回车跳到正文。
6. 在工作室里新加一页（或补记一天）但什么都不写 → 完成：没有留下空白页；以前存过的页都在。
7. 书本页上有「管理页面」「整本书风格」。整本书风格里连着选纸张、边框、字体：每次选完不跳回顶部，预览小纸片一直看得到。
8. 管理页面选「自定义」排好 → 新写一页同一天的 →「单独成一页」：新页在同一天的后面，不在最后。
9. 阅读器隐藏工具栏时点照片：先出现工具栏；再点照片才看大图。
10. 回忆工坊导入一段旅行（有一两张截图或没有拍摄时间的照片）：这些照片单独一页、标「待确认」；封面写旅行的月份。
11. 写一句加照片 → 保存 → 关掉 App 再打开 → 照片还在（不显示「读取不到」）。
12. 陈阿姨提到的「格式条挡住正在写的那一行」（CAP-074）：在工作室写字时看格式条是否盖住光标所在行，截图。

## 4. 给测试者的说明（草稿，待 Founder 确认）

- 这是测试版。请先导出一份备份（设置 → 备份我的手帐 → 选择保存位置，推荐 iCloud 云盘），再开始测试。
- 从 TestFlight **更新**，不要先删除旧 App：删除 App 会同时删除 App 里的手帐。
- 已知问题（修复已在这个版本里，等你确认）：录音第一次播放可能慢；打字时键盘可能挡住输入框或工具条；新文字框的拖动刚改过。
- 恢复备份会**替换**这台设备上现在的手帐，不是合并。替换前会自动保留一份，7 天内可以撤销。
- 反馈方式：TBD（例如 TestFlight 里截图反馈，或 Founder 指定的渠道）。请写清楚用的哪个版本、做了哪几步、看到了什么，最好附截图。不需要发送你的手帐内容。

## 5. 发布记录

每个 Build 一条，追加在最上面。

### 0.3.0 (20) · 准备中（2026-12-08 起；状态见本节末尾的 TestFlight Status）

- **计划包含**：第 11 轮 A – E（V10.126 – V10.129）和 V10.130（CAP-302 / CAP-303）。
- **上传前提（Founder 2026-12-08）**：冻结提交上的全量回归通过；独立 QA 通过；**没有 Open 的 P0 / P1 代码风险**。
- **当前阻塞**：
  - CAP-302（P0）：已修，Developer Tested，等独立 QA；
  - CAP-303（P0）：临时保护已做，Open / Mitigated，构建 19 设备删除旧式备份的残余风险等 Founder 决定；在那之前仍阻塞。
- **2026-12-09 更新**：
  - CAP-302：独立 QA 通过（浏览器）。
  - CAP-303：Founder 决定 A（新文件名 + 全员升级作为内部测试的风险控制）、B（本机备份清单）已实现（V10.134）。独立 QA 通过后标为 **Mitigated — Internal Beta Accepted**，不标 Fully Fixed。
- **给内部测试者的升级说明（构建 20，Founder 决定 A，必须照做）**：
  1. **所有**测试设备都升级到构建 20，包括备用 iPhone 和 iPad。
  2. 升级后**不要**再装回构建 19 或更早的版本（旧版本会按旧规则删除旧式命名的 iCloud 备份）。
  3. 升级前，建议先在「设置 › 备份」另存一份独立备份（存到「文件」App 或电脑上）。
  4. 换新手机时，**先恢复，再开始写**：新装后出现「恢复已有手帐」时选它。
- **2026-12-09 Founder「Build 20 产品决策」**：
  - N1 修复（恢复后照常备份，备份和清理分开）；
  - 1:1 分页规则；
  - 保留 4% 余量；
  - CAP-305 暂定 P2，第 12 轮做；
  - 来源方案只批准方向；
  - **构建 20 暂停所有自动清理**（Quick Start 证据不足，决定 6）。
  - 详见 docs/BACKUP_LINEAGE.md §10、docs/LAYOUT_HEIGHT_REVIEW.md §7、BUG_BACKLOG「构建 20 的延期事项」。
- **构建 20 真机验收清单**（Founder 可以直接照做）：
  - 合成数据，或你自己愿意测的手帐；
  - 每项写「通过 / 不通过 / 没测」；
  - 模拟器和浏览器结果不算真机。
  - 「现状」一栏是开发会话能做到的最高级别。

| # | 区域 | 怎么做 | 通过的样子 | 现状 |
|---|---|---|---|---|
| 1 | 新装后发现已有 iCloud 备份 | 一台已有 iCloud 备份的 iPhone 删掉 App 重装（或新设备装构建 20），打开 | 提示「恢复已有手帐」，列出 iCloud 里的备份；跳过也不会删任何备份 | Simulator Verified（代替文件夹）；**真机未验证** |
| 2 | 大视频、照片、录音的备份和恢复 | 一页放 50 MB 以上的视频、几张照片和一段录音 → 设置 › 现在备份 → 在另一台设备或重装后恢复 | 恢复后视频能播放、照片和录音都在、页数和文字一样 | Automated / Simulator（CAP-302）；**真机未验证** |
| 3 | 恢复后继续自动备份 | 从 iCloud 恢复一份 → 写一页 → 回到首页等一会儿，或点「现在备份」 | 出现新备份（名字可能是 `…AutoHold-…` 或 `…Auto-…`）；恢复前的备份一份不少 | Automated（浏览器）；**真机未验证** |
| 4 | 两台设备用同一个 iCloud | 两台都装构建 20，各写几页、各做几次备份 | 两台各自的备份都在，谁也不删谁的；构建 20 不自动删任何备份 | **真机未验证** |
| 5 | 删除重装 | 记下 iCloud 里的备份数 → 删 App → 重装 → 做几次备份 | 原来的备份一份不少 | Simulator Verified；**真机未验证** |
| 6 | Quick Start（新手机，旧手机靠近传输） | 用 Quick Start 把旧 iPhone 传到新 iPhone → 打开 App → 做几次备份 | 旧手机做的备份一份不少；新手机能正常备份 | **未验证**（Apple 文档没有明确说明，模拟器也不能代替；构建 20 因此暂停自动清理） |
| 7 | iCloud 空间不足 | 把 iCloud 填到接近满（或用一个快满的测试账号）→ 现在备份 | 设置里说明「没能上传到 iCloud」或「iPhone 存储空间不够」，显示最近一份已上传备份的时间；一份旧备份也没删 | Automated（浏览器）；**真机未验证** |
| 8 | 来源不明的备份不被自动删除 | 在「文件」App 里把一份别处来的 `.capiday` 放进 iCloud › Capiday › Backups，再做 5 次以上备份 | 那一份和所有旧备份都还在 | Automated / Simulator；**真机未验证** |
| 9 | 1:1 和 4:5 的实际阅读 | 1:1 和 4:5 手帐各写今日灵感：照片 + 录音 + 两三行回答，以及很长的回答；中英文各一次；在阅读里翻看 | 不重叠、不超出纸面；1:1 放不下时回答整段在第二页，第一页不会只剩一行；长回答每页至少两行；字不缺 | Automated（Chromium）；独立视觉 QA 见 Release Report；**真机未验证** |

- **给内部测试者的补充**：构建 20 **不会自动删除** iCloud 里的任何备份，iCloud 用量会慢慢增长。需要时在「设置 › iCloud 备份 › 管理」里自己删；删「最新完整备份」时会再问一次。
- **新增发布前检查（长期）**：换设备恢复和删除重装后恢复（`tools/mac/cap302-303/run.sh`，模拟器）；49 / 50 / 51 / 80 / 199 / 200 MiB 视频的导入 → 备份 → 恢复 → SHA-256 → 播放（`Tests/cap302-browser.cjs`）；iCloud 管理和新装提示（`Tests/cap303-browser.cjs`）。真机按 DEVICE_MIGRATION_AND_ICLOUD_SYNC §11。
- **TestFlight Status**：未上传。只在 Internal Testing；不提交 App Store。

### 0.3.0 (19) · 待验收测试版本（Internal QA Build，Not Release Ready）

- **Version / Build Number**：0.3.0 (19)
- **性质**：**待验收测试版本**，给 Founder 真机验收用，**不是稳定版、Not Release Ready**（RELEASE_GATE G1 / G2 / G4 未达标；没有真机结果）。
- **包含**：第 10 轮 **A、B、C、D、E 全部阶段**（网页 V10.124，提交 bbec419）。比 (18) 多了：
  - A：今日灵感页三种样子（CAP-293）、接续页不多时间行和贴纸（CAP-297）、改比例三个选择真的不同（CAP-285 / 295）、整本书风格整批撤销（CAP-296）；
  - B：多日导入（创建新手帐 / 导入已有手帐；没有日期的先问，QA-R10-1）；
  - C：随手写 / 录音 / 表单视频和今日灵感一套排版、纯语音页、写一句加视频、视频不裁不拉（CAP-275）；
  - D：切开的回答每页同样大小、统一播放器、阅读里拖动进度条不翻页（QA-R10A-1）、读屏「暂停」；
  - E：构建号 19。
- **Known Issues**：
  - 真机全部 Pending Physical iPhone Verification；冒烟测试 26 项，构建 19 重点第 20 – 26 项和以前没做的第 11、12 项；
  - CAP-204 / 251 仍按 P1 记，直到真机通过；P2：VQA-R10-1 剩余（1:1 部分仍切两页）、VQA-R10-D1（一页放下回答时播放器挤到日期 / 纸边，本轮引入）、VQA-R10-5 / 6 / 7、QA-R10D-1、QA-R10-2 / 4；P3 若干（BUG_BACKLOG 第 10 轮）；
  - 导入已有手帐的预览强退后不保留（已知限制）。
- **Regression Test Results**：见第 3 节 Gate 0.3.0 (19)。
- **TestFlight Status**：2026-12-08 03:54（美东，EST）Upload succeeded（只限 Internal Testing，提交 bbec419）；Apple 处理完成时间 TBD；没有提交 App Store。
- **不包含**：第 10 轮 C 阶段补充「分享品牌落款」（V10.125，`docs/SHARE_BRANDING.md`）是构建 19 上传**之后**做的，只在在线链接里。要进 TestFlight，需要新的构建号，并重新跑回归和独立 QA（由 Founder / 主会话决定）。
- **也不包含**：第 11 轮「Capiday Originals 原创纸品」（V10.126，`docs/ORIGINALS_DESIGN_PACK_V1.md` 第 10 节），单独的提交，只在在线链接里。12 张纸都是完成的素材（没有半成品要藏），所以没有加功能开关；下一个构建如果从包含它的提交切，它就会出现在构建里，切之前要把 `Tests/r11-originals-browser.cjs` 加进全量回归，并做独立 QA 和真机检查（换纸、导出、旧手帐）。没有切新构建。

### 0.3.0 (18) · 待验收测试版本（Internal QA Build，Not Release Ready）

- **Version / Build Number**：0.3.0 (18)
- **性质**：**待验收测试版本**，给 Founder 真机验收用，**不是稳定版、Not Release Ready**（RELEASE_GATE G1 / G2 / G4 未达标；没有真机结果）。
- **包含**：第 9 轮 **A、B、C、D、E 全部阶段**（网页 V10.122，提交 c7380be）。比 (17) 多了：
  - A：CAP-257 空 / 失败 / 取消的备份不清掉旧备份；CAP-228 改比例按 16 / 12 / 10 pt 分层提示、三个选择；CAP-267 – 269；
  - B：今日灵感页新样子（问题在上、细线、回答为主、日期在页底，CAP-233）；
  - C：今日灵感页的照片 / 视频 / 语音组合，媒体按原比例（CAP-233 / 242）；
  - D：把回忆加进已有手帐（CAP-E029，预览只在内存里，点「加进」前手帐不变）；
  - E：窄视频按钮（CAP-272）、长回答改比例（CAP-282，含复验发现的 9:16 → 4:5 压住日期）、多窗口清理（CAP-283）、回答算进字号判断（CAP-284）、拖动回答算自己排过（CAP-286）。
- **Known Issues**：
  - 真机全部 Pending Physical iPhone Verification；冒烟测试 19 项，构建 18 重点第 15 – 19 项；
  - CAP-204 / 251 仍按 P1 记，直到真机通过；CAP-285、293、295、296、297（P2）延后；CAP-273 – 281、287 – 291、294、298（P3）；
  - 加进手帐的预览强退后不保留（已知限制，手帐不受影响）；网页版（在线链接）备份仍是旧办法，只适合小手帐。
- **Regression Test Results**：见第 3 节 Gate 0.3.0 (18)。
- **TestFlight Status**：2026-12-07 21:39（美东，EST）用 `ExportOptions-internal.plist`（`testFlightInternalTestingOnly`，只限 Internal Testing）从已核对的归档 `Capiday 0.3.0 (18).xcarchive`（提交 c7380be，包内网页与 `Public/` 一致）上传：`Upload succeeded`、`Uploaded package is processing`、`** EXPORT SUCCEEDED **`，不需要 Apple 登录。Apple 处理和 Internal Testing 里可以安装的状态**没有确认**（这里看不到 App Store Connect），要 Founder 在 TestFlight 里看。**没有提交 App Store 审核或发布。**

### 0.3.0 (17) · 待验收测试版本（Internal QA Build，稳定性验证版）

- **Version / Build Number**：0.3.0 (17)
- **性质**：**待验收测试版本**，给 Founder 真机验收用，**不是稳定版、不是 Release Ready**（RELEASE_GATE G1 / G2 / G4 未达标）。按 Founder 建议作为「稳定性验证版本」：只含第 8 轮第一阶段（备份和稳定性），**不含**第二阶段的体验优化（CAP-232 / 233 / E029）。构建 15、16 也保持 Internal QA。
- **Release Date**：2026-12-07 15:14（美东）上传
- **代码**：提交 d3aec1d，网页 V10.120（第 8 轮第一阶段）。比 (16) 多了：
  - CAP-204：媒体超过 32 MB 的手动备份和 iCloud 自动备份都由外壳一段一段写进手机，写完校验，通过后才改名成备份；可以停止；失败、取消、强退都不会留下被当成备份的文件；不会改走旧的整份内存方式；
  - CAP-251：从 iCloud 恢复一段一段读；
  - CAP-228：改比例按最后的字号分层提示；CAP-247 小屏书页按钮不再重叠；CAP-215 又一批按钮到 44 pt；
  - CAP-255 / 256：一大段字「接到下一页」一次接好；长文字框打完字纸不再错位；
  - CAP-257 / 258：新装的空手帐不自动备份到 iCloud；强退后不一直显示「正在备份」。
- **Known Issues**：
  - 真机全部 Pending Physical iPhone Verification，最重要的是冒烟测试第 11 项（大备份）和第 12 项（iCloud 恢复只看对比表）；
  - CAP-204 / 251 仍按 P1 记，直到真机通过；CAP-228 16 pt 正文改 1:1 只说明不警告（等 Founder 决定）；CAP-215 剩下的控件（打字栏 375 – 402 宽 37.5 – 41 宽等，见 DEVICE_COMPAT_REVIEW F-02）；CAP-259 – 266（P3）；网页版（在线链接）的备份仍是旧办法，只适合小手帐。
- **Regression Test Results**：见第 3 节 Gate 0.3.0 (17)。
- **TestFlight Status**：已上传，Internal Testing only；Apple 处理状态未确认（Founder 在 TestFlight 查看）。第二阶段（V10.121）不在这个构建里

### 0.3.0 (16) · 待验收测试版本（Internal QA Build）

- **Version / Build Number**：0.3.0 (16)
- **性质**：**待验收测试版本**，给 Founder 真机验收用，**不是稳定版、不是 Release Ready**（RELEASE_GATE G1 / G2 / G4 未达标）。构建 15 也保持 Internal QA。
- **Release Date**：
  - 上传：2026-12-07 11:25 EST（Upload succeeded / EXPORT SUCCEEDED）；
  - Apple 处理：上传时显示「processing」，完成时间 TBD；
  - 发给测试者：内部测试，处理完后可用（TBD）。
- **代码**：提交 15a9089，网页 V10.119（第 7 轮）。比 (15) 多了：
  - 超过 4000 字先问（只放能放下的 / 先不放），写满后再打的字不进来并说明，输入法打到写满也会说（CAP-197 / 198 新规则、CAP-236）；
  - 每日一问回答「在工作室继续创作」没选手帐时先问放哪本（CAP-231，Founder 真机反馈）；
  - 分两步改比例也提示字太小，小字低于 8 pt 也提示（CAP-224、228 一半）；
  - 外壳连着停 3 次显示恢复页和简单模式，不清数据（CAP-227、234）；
  - 长字接到下一页最后一页也排好（CAP-207）；没做完的回忆书不算进今天、集章卡、日历、这一周（CAP-208）；
  - 更多按钮到 44 pt（CAP-215 部分）；书里一天多页的小图照片懒加载（CAP-239）。
- **Known Issues**：
  - 真机全部 Pending Physical iPhone Verification；
  - CAP-204 备份内存（P1，等方案批准；大媒体备份前先看冒烟测试第 7 项）；CAP-228 大字标题改 1:1 仍提示（等 Founder）；CAP-215 剩下的（打字栏 B I U S 在 375 / 402 宽 37 – 41 宽等）；CAP-247 小屏书页按钮重叠；CAP-232 / 233 每日一问首页入口和排版（第 7 轮后）；其余见 BUG_BACKLOG 第 7 轮。
- **Regression Test Results**：见第 3 节 Gate 0.3.0 (16)。
- **TestFlight Status**：已上传，Apple 处理中（Internal Testing only）。模拟器升级测试 (15) → (16) 通过；真机更新 Pending。

### 0.3.0 (15) · 待验收测试版本（Internal QA Build）

- **Version / Build Number**：0.3.0 (15)
- **性质**：**待验收测试版本**，给 Founder 真机验收用，**不是稳定版、不是 Release Ready**（RELEASE_GATE G1 / G2 / G4 未达标）。
- **Release Date**：
  - 上传：2026-12-06 21:48 EST（Upload succeeded / EXPORT SUCCEEDED）；
  - Apple 处理：上传时显示「processing」，完成时间 TBD；
  - 发给测试者：内部测试，处理完后可用（TBD）。
- **代码**：提交 5d5e7c1，网页 V10.118（第 6 轮）。比 (14) 多了：
  - 离线时字体读不到不再无限重排崩溃（CAP-194，CAP-172 的原因）；外壳网页进程被结束后每次都重新载入（CAP-195）；
  - 4000 字上限：不挤掉原文末尾、纸上 = 存下的、emoji 不切半、截过字后不说「都在」（CAP-197 – 199）；
  - 改比例时多行文字（中英文）不跑出纸面、1:1 会提示（CAP-196）；回原比例时没动过的完全恢复（CAP-165）；
  - PDF：不压照片、不压日期、读不出来的图有说明和空白框（CAP-200 – 203）；
  - 离开工作室说清去处、草稿卡的字、页条滑到最后（CAP-185、186、189、191）；书本页照片懒加载（CAP-205）。
- **Known Issues**：
  - 真机全部 Pending Physical iPhone Verification；
  - CAP-204 备份内存（P1 候选，要真机先测）；CAP-224 分两步改比例到 1:1 不提示字太小（P2）；CAP-206 管理页面缩略图用原图；CAP-215 触控区小于 44 pt；CAP-207、208 等，理由见 BUG_BACKLOG 第 6 轮；
  - 等 Founder 决定：CAP-165 方案 B、CAP-204 方案、多窗口（CAP-219）。
- **Regression Test Results**：见第 3 节 Gate 0.3.0 (15)。
- **TestFlight Status**：已上传，Apple 处理中（Internal Testing only）。模拟器升级测试 (14) → (15) 通过；真机更新 Pending。

### 0.3.0 (14) · 待验收测试版本（Internal QA Build）

- **Version / Build Number**：0.3.0 (14)
- **性质**：**待验收测试版本**，给 Founder 真机验收用，**不是稳定版、不是 Release Ready**（RELEASE_GATE G1 / G2 / G4 未达标）。
- **Release Date**：
  - 上传：2026-12-05 11:49 EST（Upload succeeded / EXPORT SUCCEEDED）；
  - Apple 处理：上传时显示「processing」，完成时间 TBD；
  - 发给测试者：内部测试，处理完后可用（TBD）。
- **代码**：提交 c9977a1，网页 V10.117。比 (13) 多了 V10.113 – V10.117（四位模拟用户第 1 – 4 轮 + 独立 QA 复验 + 第 5 轮全量回归）：
  - 长文字不丢：写一句 / 工作室 / 文字框超出纸面会提示，保存、重开、PDF 都不截字（CAP-065、078、082、089、154、158）；
  - 强退和草稿：没点完成也会存、草稿能看到能搜到、没写完的页再写时提示（CAP-080、081、164）；
  - 备份和恢复带上「自己写」草稿和隐私开关（CAP-157），同一分钟备份不会重名；
  - 页面比例来回改不再把自己排的页越改越小（CAP-120）；
  - 两本书同一天编辑不再出错（CAP-159）；PDF 分份导出、图读不到时用空白框并提示（CAP-119、162）；
  - 首页先显示最近写过的那本、「今天」可隐藏并记住（CAP-132、105，Founder 决定）。
- **Known Issues**：
  - **真机全部 Pending Device Verification**（清单见第 3 节「0.3.0 (14) 真机人工验收清单」，21 项）；
  - 核心路径上还有没修的 P2（CAP-173、185、186、189、191 等，理由见 BUG_BACKLOG 第 4 轮「延后」）；CAP-165 比例来回后编辑过的页的样子等 Founder 判断；
  - 编辑器和 PDF 行距不统一（CAP-126，技术债）；中间页的字不会自动接到下一页（CAP-E025，以后做）；
  - 离线状态下的崩溃（CAP-172）只能真机复现。
- **Regression Test Results**：见第 3 节 Gate 0.3.0 (14)。
- **TestFlight Status**：已上传，Apple 处理中（Internal Testing only）。模拟器升级测试 (13) → (14) 通过；真机更新 Pending。

### 0.3.0 (13)

- **Version / Build Number**：0.3.0 (13)
- **Release Date**：
  - 上传：2026-12-04 15:20（Upload succeeded）；
  - Apple 处理：上传时显示「processing」，完成时间 TBD；
  - 发给测试者：内部测试，处理完后自动可用（TBD）。
- **代码**：提交 79d32ad，网页 V10.112。比 (12) 多了：
  - 整本书风格真正生效（CAP-063）：自己排的页也跟着变、保留单独设置、照片背景不换、预览 = 应用、真实页数、统一先确认、可撤销；
  - 管理页面（CAP-064 / E005）：三种排序、单独的「按拍摄时间整理」、箭头和拖动只在自定义、类型图标、「取消」没有焦点框；
  - 页面比例（CAP-E006）：新手帐默认 9:16（可选 4:5 / 1:1），已有手帐不变；整本书风格可改比例；阅读器、导出按每页比例。
- **Known Issues**：
  - **真机全部 Pending Device Verification**（清单见第 3 节末尾「0.3.0 (13) 真机人工验收清单」）；
  - 1:1 自动排版四周留白多；日页保持 4:5，9:16 手帐的记录项还在日页上；
  - 长按拖动只能在真机完整验证；录音没在模拟器测；
  - 快速结果页没有入口（CAP-062，等 Founder 决定）。
- **Regression Test Results**：见第 3 节 Gate 0.3.0 (13)。
- **TestFlight Status**：已上传，Apple 处理中（Internal Testing only）。升级测试 (12) → (13) 通过。

### 0.3.0 (12)

- **Version / Build Number**：0.3.0 (12)
- **Release Date**：
  - 上传：2026-12-04 13:52（Upload succeeded）；
  - Apple 处理：上传时显示「processing」，完成时间 TBD；
  - 发给测试者：内部测试，处理完后自动可用（TBD）。
- **代码**：提交 4f5d78e，网页 V10.111。包含 V10.103–V10.111（(10)、(11) 的全部内容），比 (11) 多了：
  - 书架入口和抽出的书精简；
  - 设置分四组、内部开发模式；
  - 日历这一天去重；
  - 视频封面 CAP-045；
  - 更多线条图标；
  - SE 打字时问题不被切；
  - 弹层焦点圈。
- **Known Issues**：
  - **真机全部 Pending Device Verification**（清单见第 3 节末尾「0.3.0 (12) 真机人工验收清单」）；
  - 快速结果页没有入口（CAP-062，等 Founder 决定）；
  - 录音没在模拟器测。
- **Regression Test Results**：见第 3 节 Gate 0.3.0 (12)。
- **TestFlight Status**：已上传，Apple 处理中（Internal Testing only）。升级测试 (9) → (12) 通过。

### 0.3.0 (11)

- **Version / Build Number**：0.3.0 (11)
- **Release Date**：
  - 上传：**还没有**（Release 归档已经做好，等 Founder 同意）；
  - Apple 处理：TBD；
  - 发给测试者：TBD。
- **代码**：7a62d21（网页 V10.110）。包含 V10.103–V10.110，比 (10) 多了：
  - 写一句 / 每日一问改成一页手帐；
  - 返回时给选择；
  - 主题颜色归档；
  - 主按钮颜色和线条图标统一。
- **Known Issues**：
  - **真机全部 TBD**。重点：
    - 写一句里中文拼音输入时，保存栏和光标的位置；
    - iPhone SE 打字时，问题标题被切掉一半；
    - 「记录日期」打开系统日期选择器；
    - 预览的安全区；
    - 录音。
  - CAP-045（固定链接里视频没有封面）还没修。
- **Regression Test Results**：见上面 Gate 0.3.0 (11)。
- **TestFlight Status**：未上传。

### 0.3.0 (10)

- **Version / Build Number**：0.3.0 (10)
- **Release Date**：
  - 上传：**还没有**（Release 归档已做好，等 Founder 同意）；
  - Apple 处理：TBD；
  - 发给测试者：TBD。
- **代码**：99afb03（网页 V10.109）。包含 V10.103–V10.109：
  - 正式 Logo；
  - 原生 Live Photo、Live / 静态选择与预览；
  - 删除与最近删除；
  - 写一句打字顺畅；
  - 多份草稿与「继续创作」、录音状态、提示条避让。
- **Known Issues**：
  - **真机全部 TBD**，CAP-037–043 等真机确认。重点：
    - 中文拼音输入；
    - iPhone SE；
    - 录音和播放（麦克风、扬声器、静音键）；
    - 灵动岛下的提示条；
    - Live Photo 原生选取。
  - 录音状态没在模拟器里测。
- **Regression Test Results**：见上面 Gate 0.3.0 (10)。
- **TestFlight Status**：未上传。

### 0.3.0 (9)

- **Version / Build Number**：0.3.0 (9)
- **Release Date**：
  - 上传到 App Store Connect：2026-12-03 19:52 EST（Mac 本机，`xcodebuild -exportArchive`，只限内部测试）；
  - Apple 处理完成：TBD；
  - 发给测试者：TBD。
- **代码**：归档自 e9d8397 的干净副本（网页 V10.102）
- **新功能**：Capiday V2 个人生活回忆工坊——视频原始拍摄日期与「待确认」、检查日期、视频亮封面、统一 Book Canvas、书名建议；回忆背后的故事（文字 / 录音、长故事分页、灵感）；分享与创作（回忆卡片、回忆电影 Storybook V1、珍藏 PDF，默认私密，保存到相册 / 系统分享）；互动链接只有快照预览（没有服务器）。
- **Known Issues**：
  - **真机 TBD**：原生选照片读出的视频原始日期、录音、保存 JPG / 视频到相册、系统分享面板；
  - 回忆电影是实时录制，完整版录制时间等于影片长度；切到后台可能中断；
  - 「新建回忆书时建议已有的日记」（V2 Part 2）还没有；
  - 互动链接没有开通（需要服务器和 Founder 确认费用）。
- **Regression Test Results**：单元测试 426/426；Python 外壳 23/23；Core 8/8；网页全量回归 131/140（其余与基线相同、是环境原因）；模拟器升级测试见 Gate 第 4 项；**真机 TBD**。
- **TestFlight Status**：上传成功（Upload succeeded、EXPORT SUCCEEDED）；Processing 之后的状态 TBD。

### 0.2.0 (8)

- **Version / Build Number**：0.2.0 (8)
- **Release Date**：
  - 上传到 App Store Connect：2026-12-03 16:37 EST（Mac 本机，`xcodebuild -exportArchive`，只限内部测试）；
  - Apple 处理完成：TBD；
  - 发给测试者：TBD。
- **代码**：归档自 7b62da3 的干净副本（网页 V10.101）
- **新功能**：V10.98 回忆书上首页、系统字体、换封面、自动播放、PDF 分享预览；V10.99 全屏沉浸阅读、Captain 回忆管理员（关闭 / 安静 / 轻互动）；V10.100 新回忆书手机竖版 9:16、按媒体形状排版、照片 / 视频全屏、CAPIDAY 页脚可选；V10.101 日期标签、管理页面（复制、移到日期、按拍摄时间）、4 种手机页排列、整本书风格。
- **Known Issues**：
  - 以上都只在 Chromium 和模拟器里测过，**真机 TBD**（9:16 在不同 iPhone 上的观感、iOS 视频全屏返回、长按拖动排序、日期标签面板在小屏上的高度）；
  - 真实视频文件的自动排版只有单元测试（这台电脑没有 ffmpeg）；
  - 互动分享链接还没有（需要服务器，未开通）；
  - 0.2.0 (7) 记录的阅读器封面压住书名问题仍未登记、未修改。
- **Regression Test Results**：单元测试 411/411；Python 外壳 23/23；Core 7/7；网页全量回归 126/137（其余与基线相同、是环境原因）；模拟器升级测试 (7) → (8) 通过；**真机 TBD**。
- **TestFlight Status**：上传成功（Upload succeeded、EXPORT SUCCEEDED）；Processing 之后的状态 TBD。

### 0.2.0 (7)

- **Version / Build Number**：0.2.0 (7)
- **Release Date**：
  - 上传到 App Store Connect：2026-12-03 13:55 EST（Mac 本机，`xcodebuild -exportArchive`，只限内部测试）；
  - Apple 处理完成：TBD；
  - 发给测试者：TBD。
- **代码**：归档自 23db3c5 的干净副本（App 代码与 12d88e6 相同；网页 V10.97 回忆书 Memory Studio）
- **新功能**：回忆书（书架「＋ 回忆书」→ 一次选照片和视频 → 按日期生成一本手帐）；相册选择器支持照片 + 视频一起选、复制时回传进度、读不出的文件跳过并回传数量。
- **Known Issues**：
  - 回忆书只在模拟器里走过一遍（合成视频 + 模拟器自带照片），**真机 TBD**；「读不出的文件跳过」这条路径没有在模拟器里触发；
  - 模拟器里观察到：阅读器封面页上，封面卡片压住了下方书名的上半截（回忆书标题较长时可见），未登记、未修改；
  - 新建模拟器第一次启动时，内存紧张会让页面卡在「正在打开你的文具店…」，重启 App 后 7.5 秒到首页（模拟器环境问题，见 2026-11-11 记录）。
- **Regression Test Results**：单元测试 390/390；Python 外壳测试 OK；Core 7/7；模拟器升级测试 (6) → (7) 通过；网页全量回归用 V10.97 的 132/135；**真机 TBD**。
- **TestFlight Status**：上传成功（Upload succeeded、EXPORT SUCCEEDED）；Processing 之后的状态 TBD。

### 0.2.0 (4)

- **Version / Build Number**：0.2.0 (4)
- **Release Date**：
  - 上传到 App Store Connect：2026-11-14 22:35（Mac 本地时间）；
  - Apple 处理完成：TBD；
  - 发给测试者：TBD。
- **代码**：aaa7d2a（网页 V10.69）
- **Bugs Fixed**（代码已修，**都没有在真机上验证**）：CAP-001、CAP-002、CAP-003、CAP-004、CAP-005、CAP-006、CAP-007、CAP-008、CAP-009
- **其他改动**：新文字框默认黑体、粗细 600（Founder 要求）；iOS 外壳把键盘位置告诉网页（CAP-009）。
- **Known Issues**：
  - 上面 9 条都还要真机验证；
  - CAP-001 的真机根因没有确认；
  - 固定链接里的键盘高度是估算的，工具条可能离键盘稍远。
- **Regression Test Results**：
  - 网页全量回归 102/103（v119 是已知偶发问题）；
  - 单元测试 310/310；
  - Python 测试通过；
  - `v165` 22/22，`v164` 34/34；
  - 模拟器 `testTextDrag` 通过；
  - **真机 TBD**。
- **TestFlight Status**：上传成功（Upload succeeded、EXPORT SUCCEEDED）。2026-11-15 Founder 的真机截图（IMG_9458–9459）里出现了 V10.66 才有的界面，**推断** 0.2.0 (4) 已经处理完成并装到了 iPhone 上，待 Founder 确认。
- **真机反馈（Beta 1）**：
  - 2026-11-15 新登记 CAP-012、CAP-013（Triaged）；
  - CAP-003 的面板本身已经收成低矮模式，但被 CAP-013 影响，暂不验收。

### 0.2.0 (3)

- **Version / Build Number**：0.2.0 (3)
- **Release Date**：上传 2026-11-14 14:31 EST；Apple 处理完成 TBD；是否发给测试者 TBD
- **代码**：a633c40（网页 V10.65，S1-1 恢复安全）
- **Bugs Fixed**：这个 Backlog 建立之前的修复，见 `agent.md` 和 `docs/BUGFIX_LOG.md`
- **Known Issues**：CAP-001～005 的修复都不在这个构建里
- **Regression Test Results**：
  - 当时的网页回归；
  - 模拟器升级测试 0.1.0 (1) → 0.2.0 (3) 通过（合成数据）；
  - Release 归档成功；
  - 真机 TBD。
- **TestFlight Status**：上传成功；后续状态没有记录（TBD）

### 0.1.0 (1)

- **Version / Build Number**：0.1.0 (1)
- **Release Date**：上传 2026-11-13（Founder 在 Xcode 里操作）
- **Bugs Fixed**：首个构建
- **Known Issues**：真机上手绘画完无法选中或保存（已在后续代码修复，见 `docs/BUGFIX_LOG.md` V10.46）
- **Regression Test Results**：见 `agent.md` 当日记录
- **TestFlight Status**：出口合规已选「无」，状态 Ready to Submit；Founder 曾在真机上通过 TestFlight 安装测试

## 6. 发布记录模板

```markdown
### 0.x.y (n)

- **Version / Build Number**：
- **Release Date**：上传 TBD；Apple 处理完成 TBD；发给测试者 TBD
- **代码**：<commit>
- **Bugs Fixed**：CAP-…（写明是否已 Verified）
- **Known Issues**：
- **Regression Test Results**：网页 … / 模拟器 … / 真机 …
- **TestFlight Status**：
```
