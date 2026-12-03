# Capiday Development Tracker · 唯一任务总表

> **One source of truth. No forgotten tasks. Every plan has an owner, status, and next action.**
>
> 建立：2026-11-15（Development HQ）。所有 Bug、产品需求、技术债、规划都在这里有一个 ID 和状态；只写在聊天记录里的计划不算数。
> 详细的 Bug 记录（复现步骤、根因、验证）仍在 [BUG_BACKLOG.md](../BUG_BACKLOG.md)，发布检查在 [BETA_RELEASE_PLAN.md](../BETA_RELEASE_PLAN.md)；本表是索引和状态的唯一来源，两边状态不一致时**以本表为准**，并立即改正另一边。

## 1. 规则

### 1.1 状态

| 状态 | 含义 |
|---|---|
| **Inbox** | 刚收到，还没分析 |
| **Planned** | 已分析、已排进某个版本，但前置条件没满足（例如要等 Alpha 稳定） |
| **Ready** | 可以马上开发：需求清楚、没有阻塞 |
| **In Progress** | 正在开发 |
| **Testing** | 代码已改、自动化测试通过，**等真机或 Founder 验收**。自动化通过不等于完成 |
| **Done** | Founder 在真机上按验收标准确认过（写明日期和构建） |
| **Blocked** | 卡住了：写明卡在哪里、等谁 |

- 不删除未完成的任务；不再做的，写明原因，状态保持 Blocked（等 Founder 确认关闭）。
- **本表就是 Alpha Backlog**（2026-11-15 Nightly Sprint 要求的 `docs/ALPHA_BACKLOG.md` 用本表，不另建重复文件）。Sprint 里用的状态名对应：Pending = Inbox / Planned / Ready · In Progress = In Progress · Fixed / Awaiting Verification = **Testing** · Verified = **Done** · Blocked = Blocked · Deferred = Planned（排在以后的版本）。
- 从 BUG_BACKLOG 映射：`Fixed — Pending Device Verification` → **Testing**；`Verified` → **Done**；`Triaged（需要 Founder 决定）` → **Blocked**。

### 1.2 优先级

P0 数据丢失 / 无法使用 · P1 核心流程错误 · P2 明显影响体验 · P3 小问题、观感。高优先级 Bug 不被未来功能挤占。

### 1.3 ID

| 前缀 | 用途 |
|---|---|
| `CAP-0xx` | Bug（详细记录在 BUG_BACKLOG.md） |
| `CAP-E0xx` | 功能改进（BUG_BACKLOG.md 5b 节） |
| `MW-0x` | Memory Wall 照片墙 v1.0 |
| `DS-0x` | Data Safety：备份、恢复、自动 iCloud 备份 |
| `TD-0x` | 技术债、工具、测试环境 |
| `REL-0x` | 发布、验收、构建 |
| `FT-0x` | 其他已有规划的功能（Beta 及以后） |

### 1.4 每次开发前后

- **开发前**：读本表，选定任务（Ready 里优先级最高的 Bug 优先），把它改成 In Progress。
- **开发后**：
  1. 更新状态和「测试结果」；
  2. 在 agent.md 记录实际修改；
  3. README.md 写摘要；
  4. 在本表末尾「变更记录」加一行；
  5. 回复里给出下一个建议执行的任务。

## 2. 总览

统计（2026-11-15，V10.77 · Nightly Sprint 之后；随每次更新改写）：

| | 数量 |
|---|---|
| 任务总数 | **63**（Bug 28 · 功能改进 4 · DS 14 · MW 5 · TD 5 · REL 2 · FT 5） |
| 未完成（不是 Done） | **63**（还没有任何一项经过 Founder 真机确认） |
| 按优先级 | P0 9 · P1 13 · P2 24 · P3 15 · 未定级 2（TD-04、TD-05 建议关闭） |
| 按状态 | Testing 29 · Planned 17 · Blocked 14 · In Progress 1（DS-01）· Ready 1（TD-01）· Inbox 1（FT-05）· Done 0 |
| Testing（代码已改、等真机） | CAP-002～028（除 CAP-001）、CAP-E001、CAP-E002 |
| Blocked（等 Founder） | 决定：CAP-E003、DS-13、DS-14、MW-04、FT-03、FT-04、TD-04、TD-05；批准修复：DS-09、DS-10、DS-12；真机数据：CAP-001；构建：REL-01、REL-02（上传等 Founder 在 Mac 上确认）|

P0 的 9 项：CAP-016（Testing）、DS-01（In Progress）、DS-02、DS-05、DS-07、MW-01、MW-02、MW-03、MW-05（Planned）。

## 3. 版本计划

| 版本 | 目标 | 进入条件 | 包含 |
|---|---|---|---|
| **Alpha Stability**（当前） | 已记录的 Bug 全部修好并在真机确认；数据不丢 | — | CAP-001～020、CAP-E001/E002、DS-01、DS-03、DS-09/10/12（等批准）、TD-01、REL-01/02 |
| **Alpha UX Polish** | 小的体验改进，不碰数据结构 | Alpha Stability 的 P1 全部 Done | CAP-E003、CAP-E004、TD-02 |
| **Data Safety Upgrade** | 备份恢复验证完成、自动 iCloud 备份 | Alpha Stability 完成；DS-01 Done | DS-02、DS-04～DS-08、DS-11、DS-13 |
| **Beta Features** | 新功能 | Data Safety Upgrade 的 P0 完成 | MW-01～MW-05、FT-01～FT-05 |

顺序（Founder 2026-11-15 确认）：Alpha 关键 Bug → 数据完整性和备份恢复验证 → 自动 iCloud 备份 → Memory Wall v1.0 → 后续 Beta 功能。

## 4. 任务表

### 4.1 Alpha Stability

| ID | 标题 | 优先级 | 状态 | 目标版本 | 相关模块 | 验收标准 | 测试结果 | 完成日期 |
|---|---|---|---|---|---|---|---|---|
| CAP-016 | My Books「写一页」写进目标手帐；从某本手帐打开的编辑器只显示这本手帐的页（第二部分，IMG_9476 / 9477） | **P0**（11-15 由 P1 升级） | Testing | 0.2.0 (5)（V10.72 + V10.76） | `app.js` writeInBook / startPage / studioScope / studioReturnBook | BETA_RELEASE_PLAN「CAP-016 真机验收」9 步 +「第二部分」9 步 | v169 20 项、v173 20 项 ✅；相关回归 v170 / v171 / v35 / v158 / v112 / v160 / v137 / v141 ✅；全量回归见变更记录；真机 ⏳ | — |
| CAP-018 | 封面一致：缩略图 = 大预览 = 创建后 = 书架 = 重开（统一封面配置） | P1 | Testing | 下一构建（V10.73 + V10.74） | `personal-ui.mjs` coverPhotos / coverSampleToKeep；`app.js` openBookDialog / saveBookForm；`Models.swift` CoverSample | 封面系统真机验收第 1b、2、7、8、9 步 | v170 30 项、v171 21 项 ✅；Swift Core 7 项（Mac）✅；真机 ⏳ | — |
| CAP-017 | 长书名：封面模板自适应；书架卡片两行；书本页完整 | P2 | Testing | 下一构建（V10.73 + V10.75） | `cover-fit.mjs`；`styles.css` | 封面系统验收第 3～5 步；书架排版验收第 5、6 步 | 封面审查 528 组合 0 问题；v170、v172 ✅；真机 ⏳ | — |
| CAP-019 | 新建手帐默认黑体 | P2 | Testing | 下一构建（V10.73） | `app.js` openBookDialog | 封面系统验收第 1、6 步 | v170 ✅；真机 ⏳ | — |
| CAP-020 | 书脊竖排：标点竖排字形、按完整字符截断、5 本一层不跑出书架 | P2 | Testing | 下一构建（V10.75） | `cover-fit.mjs` spineTitleHTML / fitSpineTitle；`app.js` spineTitle；`styles.css` | 书架排版验收 8 步 | spine-title 单元 5 项、v172 21 项 ✅；iOS 模拟器 4 轮（SE / 17 / 17 Pro Max / 最大字号）0 问题 ✅；真机 ⏳ | — |
| CAP-021 | 首页「我的手帐」按书架顺序（不是最近写过的一本） | P1 | Testing | 0.2.0 (5)（V10.77） | `app.js` homeLibraryHTML | 写页 / 改封面不换首页的书；往前放后首页跟着变；重开不变；删除第一本自动换；空书架空状态 | v174 17 项 ✅；v102 按新规则更新 ✅；真机 ⏳ | — |
| CAP-022 | 首页「X 月 X 日更新」用手机本地日期（以前用 UTC，晚上提前一天） | P1 | Testing | 0.2.0 (5)（V10.77） | `model.mjs` localDayOf；`app.js` bookLastWritten；`events.mjs` | 美东 23:00–01:00、夏令时、跨时区；记录日期不变 | v174-dates 8 项、v174 浏览器（纽约时区）✅；历史数据无偏移；真机 ⏳ | — |
| CAP-023 | 删除「我的手帐」后新的一天写进不存在的书 | P1 | Testing | 0.2.0 (5)（V10.77） | `app.js` defaultBookId / openStudio | 新的一天属于书架上存在的书 | v175 ✅；真机 ⏳ | — |
| CAP-024 | 书本页「1 天 · 1 页」但列表为空（草稿日） | P1 | Testing | 0.2.0 (5)（V10.77） | `day.mjs` bookDays | 列表与页数同一规则 | v175 ✅；真机 ⏳ | — |
| CAP-025 | 书架「···」先给删除又拒绝 | P2 | Testing | 0.2.0 (5)（V10.77） | `app.js` bookLinkedDays / openShelfMenu / deleteEmptyBook | 同一判断，直接说明原因；不移动数据 | v175 ✅ | — |
| CAP-026 | 「···」编辑后旧弹层不关；阅读器封面编辑后离开阅读器 | P2 | Testing | 0.2.0 (5)（V10.77） | `app.js` saveBookForm | 弹层关闭；留在阅读器 | v175 ✅ | — |
| CAP-027 | 标签筛选时往前放 / 往后放按看得见的书 | P2 | Testing | 0.2.0 (5)（V10.77） | `app.js` shelfHTML stepTo / book-step | 看得见的顺序立刻变化 | v175 ✅ | — |
| CAP-031 | 弹窗里「取消」字比主按钮小很多（CAP-015 修复不完整） | P3 | Inbox | TBD | `styles.css` `.secondary` / `dialog .primary` | 确认框两个按钮字号协调 | 等 Founder 决定 | — |
| CAP-032 | 「编辑图片」顶部按钮顶到状态栏（反复出现）：安全区统一由全屏弹窗容器负责 | P1 | Testing | V10.81 | `styles.css`「Full-screen dialogs own the safe area」、`.pe-top`、`photo-editor-ui.mjs`（焦点） | BETA_RELEASE_PLAN「V10.81 真机验收」C 组 | v185 C 组（5 种尺寸）✅；v145 更新 ✅；模拟器见 agent.md；真机 ⏳ | — |
| CAP-033 | 工作室照片工具恢复「配文」（V10.19 的照片配文，同一份数据） | P2 | Testing | V10.81 | `js/photo-caption.mjs`（新）、`app.js` 配文面板 / 工具栏 | 同上 B 组 | v185 B 组 ✅、v185-caption 5 项 ✅；v101 / v120 工具顺序更新 ✅；真机 ⏳ | — |
| CAP-034 | 「添加照片」：从相册选择直接打开图库（原生 PHPicker）、拍一张照片直接打开相机 | P2 | Testing | V10.81（需新 iOS 构建） | `LittleDaysPhotoPicker.swift`（新）、`LittleDaysWebResources.swift`（`/__picked/`）、`LittleDaysWebShellView.swift`、`index.html`（`#camera-input`）、`app.js` | 同上 A 组 | v185 A 组 ✅（替身）；模拟器见 agent.md；相机只能真机 ⏳ | — |
| CAP-035 | 「编辑图片 · 文字」打完字点「完成」第一下没反应 | P2 | Testing | V10.81 | `photo-editor-ui.mjs` onChange | 同上 C4 | v185 C4 ✅；真机 ⏳ | — |
| CAP-036 | 「把这一页存成图片」直接存进照片（原生 Photos），「分享这一页」保留分享面板 | P2 | Testing | V10.82（需新 iOS 构建） | `LittleDaysPhotoSaver.swift`（新）、`LittleDaysWebShellView.swift`、pbxproj + InfoPlist.strings（`NSPhotoLibraryAddUsageDescription`）、`app.js` `exportReaderPage` / `saveToPhotos` | BETA_RELEASE_PLAN「V10.82 真机验收」 | v186 19 项 ✅；iOS 构建 ✅；模拟器 UI 测试未运行（被 Mac 安全检查拦下）；真机 ⏳ | — |
| CAP-029 | 首页照片手帐先选放进哪本；顶部「放进」可换；编辑已有页 = 移动不复制 | P1 | Testing | V10.79 | `app.js` openBookPicker / choosePhotoBook / setStoryBook / movePageTo / followPageScope；`model.mjs` setPageBook | BETA_RELEASE_PLAN「V10.79 真机验收」A–E | v183 68 项、v183-move 4 项 ✅；真机 ⏳ | — |
| CAP-030 | 「自定义 → 页面背景」（和「添加照片 → 换个页面背景」同一面板，预览 / 应用 / 取消）；误弹「写字 · 改字体」 | P2 | Testing | V10.79 | `app.js` openStoryCustomMenu / openBackdropSheet / applyBackdrop / ghostTap | 同上「页面背景」几步 | v183 ✅；误弹保护只能真机确认 ⏳ | — |
| CAP-028 | 小屏弹层输入框贴着键盘 | P3 | Testing | 0.2.0 (5)（V10.77） | `styles.css` scroll-margin-bottom | 弹层输入框下留 14 px | v164 34/34 ✅ | — |
| CAP-014 | 双击文字进入编辑 | P2 | Testing | 下一构建（V10.71） | `app.js` beginGesture / DOUBLE_TAP_MS | Sprint 01 验收清单第 2 项 | v167 10 项 ✅；模拟器 testTextDoubleTap ✅；真机 ⏳ | — |
| CAP-002 | 标题编辑时键盘遮挡 | P2 | Testing | 下一构建（V10.70） | Editor Layout Coordinator `updateVisibleArea` | Sprint 01 验收第 1 项 | v162、v166 ✅；模拟器布局测量 ✅；真机 ⏳ | — |
| CAP-003 | 字体面板遮挡正在编辑的页面 | P2 | Testing | 同上 | 同上 | 同上 | 同上 | — |
| CAP-010 | 新建手帐本弹窗离状态栏太近 | P2 | Testing | 同上 | `styles.css` 安全区 | 同上 | v166 ✅；真机 ⏳ | — |
| CAP-011 | 查看更多封面关闭键盘后弹窗异常 | P2 | Testing | 同上 | `updateVisibleArea`、`--avail` | 同上 | v166 ✅；真机 ⏳ | — |
| CAP-012 | 写字面板被截断 | P2 | Testing | 同上 | 同上 | 同上 | 同上 | — |
| CAP-013 | 改字体时操作栏浮在页面中间 | P2 | Testing | 同上 | `styles.css` `#app::after` | 同上 | 同上 | — |
| CAP-006 | 新文字框要先打字才能移动 | P2 | Testing | 0.2.0 (4) | `app.js` textPress | V10.69 修复说明 | v165 ✅；真机 ⏳ | — |
| CAP-007 | 「只写几句话」标题正文不能移动 | P2 | Testing | 0.2.0 (4) | `app.js` noteToLayout | 同上 | v165 ✅；真机 ⏳ | — |
| CAP-008 | Captain 起名后回车不收键盘 | P3 | Testing | 0.2.0 (4) | `app.js` ONE_LINE | 同上 | v165 ✅；模拟器测不了键盘 ✓ 键；真机 ⏳ | — |
| CAP-009 | 打字时字体工具条被键盘挡住 | P2 | Testing | 0.2.0 (4) | `app.js` nativeKeyboardTop；`LittleDaysKeyboard` | 同上 | v165 ✅；真机 ⏳ | — |
| CAP-015 | 弹窗主按钮字号太小 | P3 | Testing | 下一构建（V10.71） | `styles.css` `dialog .primary` | Sprint 01 验收第 1 项 | v168 ✅；真机 ⏳ | — |
| CAP-E001 | 字体列表加黑体、宋体 | P3 | Testing | 下一构建（V10.71） | `personal-ui.mjs` coverFontChoices | Sprint 01 验收第 4 项 | v168 ✅；真机 ⏳ | — |
| CAP-E002 | 字体列表用字体本身显示、实时预览 | P2 | Testing | 下一构建（V10.71） | 同上 | 同上 | v168 ✅；真机 ⏳ | — |
| CAP-004 | 备份流程不够直观 | P2 | Testing | 0.2.0 (4) | `app.js` openBackupSheet；外壳 UIDocumentPicker | 备份恢复真机演练（DS-01） | v163 ✅；真机 ⏳ | — |
| CAP-005 | 恢复备份缺少引导 | P2 | Testing | 0.2.0 (4) | `restore-safety.mjs` | 同上 | v161、v163 ✅；真机 ⏳ | — |
| CAP-001 | 录音首次播放延迟（约 7 秒） | P2 | Blocked | TBD | `voice-skin.mjs`、`canvas.mjs` | 真机「点按到出声」< 1.5 s | 模拟器：首次 1.18 s、第二次 0.25 s；7 s 复现不出。**等 Founder 真机秒数**（设置 → 媒体检查 first / again） | — |
| DS-01 | 现有手动备份的数据完整性审查与恢复演练 | P0 | In Progress | Alpha Stability | `media.mjs` backup / visitMediaReferences；`app.js` runBackup / restore；`restore-safety.mjs`；外壳 WKDownload / UIDocumentPicker | 代码审查列出包含 / 不包含的内容和风险；真机演练：备份 → 删除 App → 重装 → 恢复，数据一致 | 代码审查 ✅（2026-11-15，ICLOUD_AUTO_BACKUP_PLAN 第 1、2 节，风险 R1～R10）；真机演练 ⏳ | — |
| DS-03 | 真机验证：整机 iCloud 备份 / Quick Start 换机是否带上 Capiday 的 WebKit 数据；`persist()` 是否被批准 | P1 | Planned | Alpha Stability | WebKit 存储；`media-check.mjs` | ICLOUD_AUTO_BACKUP_PLAN 第 6 节第 10 项；结果写进设置说明 | 需要真机，未做 | — |
| DS-09 | R3：生成的 JSON 备份可能超过恢复上限（能备份、恢复不了） | P1 | Testing | Alpha Stability | `app.js` runBackup；`restore-safety.mjs` MAX_RESTORE_FILE_BYTES | 生成后检查文件大小 ≤ 恢复上限；超过时提示，不记为成功；测试覆盖 | Founder 2026-11-15 批准；V10.78 修复；v178 浏览器 4 项 ✅；真机 ⏳ | — |
| DS-10 | R4：`coverPhotos` 里的 `media:` 引用恢复时没有改写 | P2 | Testing | Alpha Stability | `media.mjs` visitMediaReferences | 恢复时媒体重新编号后封面重新排版不出现坏图；测试覆盖 | V10.78 修复（另含 `coverSample.own / photos`，否则恢复后封面又会换成示例照片）；v178 单元 4 项 ✅；旧备份仍可恢复 ✅ | — |
| DS-12 | R6：备份存到「我的 iPhone › Capiday」会随 App 删除，却记为已验证 | P1 | Testing | Alpha Stability | `LittleDaysWebShellView.swift` didPickDocumentsAt | 识别 App 自己的 Documents 并提醒选 iCloud Drive；真机确认位置判断 | V10.78 修复（外壳按 App 容器路径判断 `place:"app"`）；v178 浏览器 4 项 ✅；**位置判断要真机确认**；Swift 编译待 Mac | — |
| TD-01 | Mac 模拟器脚本仍用旧 Bundle ID（dev.sh、sim-shots.sh、ios-layout-check.sh） | P3 | Ready | Alpha Stability | `tools/mac/*` | 三个脚本都能在模拟器里启动 App | ios-shelf-check.sh 已修（79ee727）；已建议另开任务 | — |
| REL-01 | Founder 真机验收 Sprint 01（CAP-002～020、E001/E002） | P1 | Blocked | Alpha Stability | — | BETA_RELEASE_PLAN 各验收清单逐项通过 | 等新的内部构建 | — |
| REL-02 | 内部 TestFlight 构建 0.2.0 (5)（含 V10.70～V10.77） | P1 | Blocked | Alpha Stability | Xcode Archive | Release Gate 通过 | ARCHIVE SUCCEEDED（7e3f6b4）；**上传被 Mac 本机权限规则拦下，没有传到 App Store Connect**，需要 Founder 在 Mac 上确认（见 BETA_RELEASE_PLAN「0.2.0 (5)」） | — |

### 4.2 Alpha UX Polish

| ID | 标题 | 优先级 | 状态 | 目标版本 | 相关模块 | 验收标准 | 测试结果 | 完成日期 |
|---|---|---|---|---|---|---|---|---|
| CAP-E004 | 阅读器单页导出：PNG / 分享 / PDF（保留整本书 PDF） | P2 | Testing | V10.78 | `export.mjs` renderJournalCanvas(scale)；`app.js` exportReaderPage / openReaderMore；`book-share.mjs` buildPdf | BUG_BACKLOG CAP-E004 | v180 14 项 ✅；导出相关 11 套 ✅；模拟器分享面板 / 真机 ⏳ | — |
| CAP-E003 | 杂志封面标题跟随所选字体（Founder 2026-11-15 决定） | P3 | Testing | V10.78 | `personal-ui.mjs` magazineCoverHTML；`app.js` openBookDialog / cover-font；`Models.swift` coverFontChosen | 选过字体的杂志封面跟随；旧书不自己变 | v179 9 项、v168 16 项 ✅；真机 ⏳ | — |
| TD-02 | 测试环境：容器 Chromium 竖排中文需要 Noto Sans CJK | P3 | Planned | Alpha UX Polish | 云端环境 setup | 新会话里 v172 自动做尺寸检查 | 本会话手动装了 `fonts-noto-cjk`；环境的 setup 脚本还没加 | — |
| TD-03 | `text-wrap: balance` 在 iOS 17.5 以下不生效（单字孤行） | P3 | Planned | Alpha UX Polish | `styles.css` | iOS 17.0～17.4 上没有单字孤行，或确认接受 | 已知限制，未处理 | — |

### 4.3 Data Safety Upgrade

DS-02、DS-04～08：**V10.78 已实施，等真机验收**（Founder 2026-11-15 批准开发；第 7 节的待决问题按推荐选项）。方案见 [ICLOUD_AUTO_BACKUP_PLAN.md](ICLOUD_AUTO_BACKUP_PLAN.md)。

| ID | 标题 | 优先级 | 状态 | 目标版本 | 相关模块 | 验收标准 | 测试结果 | 完成日期 |
|---|---|---|---|---|---|---|---|---|
| DS-02 | 流式 `.capiday` 备份包（取消 100 MiB 上限、manifest + sha256 回读校验；JSON v1 仍可恢复） | P0 | Testing | V10.78 | 新 Swift `CapidayArchive`；JS 分块；`spikes/s1-0/` | 计划第 6 节第 1～4 项 | JS `.capiday` 读写（`capiday-format.mjs`）：v182 单元 8 项 ✅；手动备份超过 100 MB 改用 .capiday、恢复支持 ✅（v163 更新）；Swift 原生流式写入没有做（JS 生成，内存约等于媒体大小） | — |
| DS-04 | iCloud 容器 `iCloud.com.capiday.app`（entitlements、`NSUbiquitousContainers`、登录 / 空间 / 换账号） | P1 | Testing | V10.78 | Xcode 工程；外壳 Swift | 计划第 6 节第 13、14 项 | `Capiday.entitlements`（iCloud Documents，`iCloud.com.capiday.app`）；开发签名归档已带上 iCloud 权限 ✅；**发布签名（上架）未验证**：本地导出被 Mac 权限规则拦下 | — |
| DS-05 | 自动备份（有改动 + 后台任务 + BGProcessingTask；生成 → 写入 → 已上传状态机；失败不影响写日记） | P0 | Testing | V10.78 | 外壳 Swift；`app.js` 备份入口 | 计划第 6 节第 4、8、16 项 | `LittleDaysICloudBackup.swift` + `runICloudBackup`：v182 浏览器 18 项（外壳由测试模拟）✅；模拟器构建 ✅；**真机 iCloud 未验证** | — |
| DS-06 | 设置「数据与备份」状态（iCloud 可用、开关、最近一次经验证的成功备份、等待 / 失败、立即备份、恢复、手动导出） | P1 | Testing | V10.78 | `app.js` 设置；i18n | 未上传时不显示成功 | 设置里开关、最近一次（已检查 / 等待上传 / 已上传）、失败原因、现在备份、从 iCloud 恢复：v182 ✅；真机 ⏳ | — |
| DS-07 | 从 iCloud 恢复（列表、下载进度、无网络、沿用恢复安全机制、不静默覆盖） | P0 | Testing | V10.78 | `restore-safety.mjs`；外壳 Swift | 计划第 6 节第 7、9、11、12 项 | 从 iCloud 恢复走原有恢复流程（预览、二次确认、快照、撤销）：v182 完整恢复含图片 ✅；真机 ⏳ | — |
| DS-08 | 保留与清理（最近 3 份 + 每月 1 份；新的一份上传后才删旧的） | P2 | Testing | V10.78 | 外壳 Swift | 永远至少有一份已上传的备份 | 3 份最近 + 每月 1 份，新的一份上传后才删旧的（Swift `prune`）：**只有代码，未测试**（需要真机 iCloud） | — |
| DS-11 | R5：恢复回滚失败后找不到恢复前的数据 | P2 | Planned | Data Safety Upgrade | `app.js` restore / undoRestore | 回滚失败时设置里仍有「恢复前的数据」入口 | — | — |
| DS-13 | R7：账户名、头像等 localStorage 设置是否加入备份 | P3 | Blocked | Data Safety Upgrade | `account.mjs`；备份格式 | Founder 决定 | **等 Founder 决定** | — |
| DS-14 | CloudKit 增量同步（路线 C）是否进入路线图 | P3 | Blocked | 以后 | — | Founder 决定 | **等 Founder 决定**（推荐等真实的多设备需求） | — |

### 4.4 Beta Features

Memory Wall v1.0：**V10.78 已实施，等真机验收**（Founder 2026-11-15 批准开发，待决问题按推荐选项，见计划第 8 节）。方案见 [MEMORY_WALL_V1_PLAN.md](MEMORY_WALL_V1_PLAN.md)。

| ID | 标题 | 优先级 | 状态 | 目标版本 | 相关模块 | 验收标准 | 测试结果 | 完成日期 |
|---|---|---|---|---|---|---|---|---|
| MW-01 | 自动生成照片墙（保留现有：只收手帐里的照片、双列瀑布流、按月分组、新到旧、看大图、关联原记录；不重复、不读相册） | P0 | Testing | V10.78 | `photo-wall.mjs` wallPhotos；`app.js` photoWallHTML | 现有 v152 + 新单元测试；5000 张性能基线 | v181 单元 + 浏览器 ✅；v152 ✅；真机 ⏳ | — |
| MW-02 | 管理模式：选择、隐藏、查看已隐藏、恢复；不影响原始数据；重开后仍生效 | P0 | Testing | V10.78 | `photo-wall.mjs` applyWall（新）；`app.js`；可选 `state.wall` | 计划第 7 节 Stage 3 | v181 浏览器 8 项 ✅；真机 ⏳ | — |
| MW-03 | 整页贴到照片墙（复用 `sharedCanvasHTML`，不复制页面，原页面改了卡片跟着变，点开回到原记录） | P0 | Testing | V10.78 | `app.js` 阅读器菜单；`canvas.mjs` | 整页卡片与阅读器缩略图一致 | v181 浏览器 5 项 ✅；真机 ⏳ | — |
| MW-04 | 自定义排序 +「恢复时间排序」 | P1 | Testing | V10.78 | `photo-wall.mjs`；`app.js` 拖动 | Founder 回答计划第 6 节问题 1～4 | v181 浏览器 6 项 ✅（按钮排序，长按拖动留到 v1.1）；真机 ⏳ | — |
| MW-05 | 数据安全与恢复（来源 ID 不含日期和 media id；坏配置只被忽略；备份恢复包含设置；旧备份兼容；Swift 可选字段） | P0 | Testing | V10.78 | `model.mjs`；`restore-safety.mjs`；`Models.swift` | 计划第 4 节 13 个边界情况的测试 | v181 单元 9 项 + 浏览器「手帐不变」4 项 ✅；Swift 模型待 Mac 编译 | — |


### 4.4b 写一句、说一句（V10.80，Founder 2026-11-18）

| ID | 标题 | 优先级 | 状态 | 目标 | 涉及 | 验收 | 结果 | 依赖 |
|---|---|---|---|---|---|---|---|---|
| QR-01 | 首页「自己写」→ 快速记录（写一句 / 录一段 / 加照片，实时预览，选日期，明确选手帐，草稿保留） | P1 | Testing | V10.80 | `app.js` openJot / jotPage / buildJotMoment / saveJot；`model.mjs` addPageToDay | BETA_RELEASE_PLAN「V10.80 真机复测」1、2、5 | v184 浏览器 ✅；真机 ⏳ | — |
| QR-02 | 每日一问（中英题库、写一句 / 说一句 / 换一题；题目作为页面小字） | P1 | Testing | V10.80 | `daily-prompts.mjs`；`canvas.mjs` canvas-prompt；`Models.swift` JournalPrompt | 同上 1、2 | v184 + 单元 ✅；真机 ⏳ | — |
| QR-03 | 录音先试听 / 重录 / 用这段；麦克风第一次「说一句」才申请，被拒绝时写字照常 | P1 | Testing | V10.80 | `app.js` startTake / keepTake | 同上 2、6 | v184（Chromium 假麦克风）✅；iPhone 麦克风 ⏳ | — |
| QR-04 | 照片墙：看这张照片的原话、直接点播录音；补一句 / 补段声音写回原页、只跟着这张照片 | P1 | Testing | V10.80 | `photo-notes.mjs`；`app.js` wallNotesHTML / addWallNote；`Models.swift` forPhoto | 同上 3、4 | v184 + 单元 ✅；真机 ⏳ | — |
| QR-05 | 每日提醒：开启先选时间、被拒绝回到关闭、当天保存后不再提醒（工作室保存也算）、新文案、点通知进快速记录且草稿保留 | P1 | Testing | V10.80 | `app.js` reminder；`LittleDaysReminders.swift`（只读 pending） | 同上 7 | v184（替身）✅；模拟器见 agent.md；真机 ⏳ | — |

### 4.5 其他已有规划（不在近期版本里）

| ID | 标题 | 优先级 | 状态 | 说明 |
|---|---|---|---|---|
| FT-01 | Captain Playroom 后续（素材与互动） | P3 | Planned | docs/CAPTAIN_PLAYROOM_PLAN.md；部分素材缺失（无领巾的 Yarn Play、开心反应） |
| FT-02 | Meme & Sticker Studio Phase A（静态 Meme 图层） | P3 | Planned | docs/MEME_STICKER_PLAN.md：设计已通过，**要等可靠存储和恢复验证完成**（DS 系列）才实施 |
| FT-03 | Quick Create v3（EXIF / PhotoKit 今天的照片等） | P3 | Blocked | docs/QUICK_CREATE_PLAN.md：提案，等 Founder 确认 |
| FT-04 | 社区、好友、协作的真实后端（ROADMAP Phase 3 / 4） | P3 | Blocked | 现在只有明确标注的本机演示；真实联网需要服务端访问控制，等 Founder 决定是否继续 |
| FT-05 | 一个 Moment 内继续拆分多页（ROADMAP V3.1 未完成项） | P3 | Inbox | 旧规划，待重新评估 |
| TD-04 | ROADMAP 旧项：原生 SwiftUI 逐项追平 Web | — | Blocked | 2026-11-07 已改为 WKWebView 外壳只维护 `Public/` 一份界面，**建议关闭**，等 Founder 确认 |
| TD-05 | ROADMAP 旧项：Windows 实机验证 | — | Blocked | 2026-11-09 起不再用 Windows localhost 查看，**建议关闭**，等 Founder 确认 |

## 5. Data Safety

- 调查完成（2026-11-15）：[ICLOUD_AUTO_BACKUP_PLAN.md](ICLOUD_AUTO_BACKUP_PLAN.md)。手动 JSON 备份**包含全部手帐内容和被引用的媒体**；真正的缺口是 R1（媒体 > 100 MiB 没有备份途径）和 R2（没有离开手机的自动副本），以及 R3～R7 几个边缘问题。
- 推荐路线：**B · iCloud Drive 自动备份**（前置：DS-02 流式 `.capiday`），A（整机备份）只验证和说明，C（CloudKit）暂缓。
- Alpha Stability 里：DS-01（真机演练）、DS-03（整机备份验证）；R3 / R4 / R6 的小修（DS-09 / 10 / 12）**等 Founder 批准**。
- 其余 DS-02、04～08、11 在 Data Safety Upgrade；DS-13、DS-14 等 Founder 决定。

## 6. Memory Wall v1.0

- 规划完成（2026-11-15）：[MEMORY_WALL_V1_PLAN.md](MEMORY_WALL_V1_PLAN.md)，状态 **Planned — Post-Alpha Stability**。本次没有改照片墙、Journal Studio 或数据结构。
- 方案：照片墙仍每次从手帐计算；新增一个可选的小配置 `state.wall`（隐藏、整页、顺序），只存来源 ID（`photo:<页 id>:<图层 id>`、`page:<页 id>`），不存图片、页面副本或 media id；整页卡片复用 `sharedCanvasHTML`。
- 13 个边界情况的分析见计划第 4 节；需要 Founder 决定的 10 个问题见第 6 节（MW-04 的 4 个排序问题按要求没有自行决定）。
- 开发顺序（Alpha 之后）：Stage 1 设计确认 → Stage 2 隐藏 / 管理模式 / 整页 / 排序 / 备份 → Stage 3 回归。

## 7. 变更记录

| 日期 | 变更 |
|---|---|
| 2026-11-15 | 建立本表：Backlog 的 CAP-001～020、CAP-E001～E004 全部收进来，并逐条核对代码中的修复标记和测试文件；新增 TD、REL、FT 条目；旧 ROADMAP 中已过时的两项标为建议关闭 |
| 2026-11-15 | CAP-016 升为 **P0**（Founder，IMG_9476 / 9477 合并进来，不新建 ID）；V10.76 编辑器只显示这本手帐的页、返回这本手帐，状态 Testing |
| 2026-11-15 | **Nightly Sprint**：Pending Inventory 核对——Founder 列出的 14 条线索都已有条目（1–2 → CAP-016；3–4 → CAP-018；5 → CAP-017；6 → CAP-020；7 → CAP-019；8 → **CAP-021（新）**；9 → **CAP-022（新）**；10 → CAP-014；11 → CAP-002 / 003 / 012 / 013 / 009；12 → CAP-010 / 011；13 → CAP-E004；14 → 其余 CAP-001～015）。Books 代码审查新增 CAP-023～027，回归发现 CAP-028。V10.77 修复 CAP-021～028，状态 Testing；构建号 4 → 5；全量回归 112/113 + v51 修复后通过；升级测试 4 → 5 通过；Release 归档 0.2.0 (5) 成功（7e3f6b4）；**上传被 Mac 权限规则拦下，未上传** |
| 2026-11-15 | 新增 DS-01 实际内容和 DS-02～DS-14（自动 iCloud 备份规划 + 风险 R1～R10）；新增 MW-01～MW-05（照片墙 v1.0 规划）；补齐第 2、5、6 节 |
| 2026-11-15 | **V10.78 / 构建 0.2.0 (6)**：DS-09、DS-10、DS-12、CAP-E003、CAP-E004、MW-01～05、DS-02 / 04～08 → Testing。全量回归 run-all15 118/118、单元 344/344、外壳测试 OK；Release 归档（0539d00）成功；模拟器升级 (4)→(6) 数据与媒体 9/9 一致；在线链接 Version 125。真机全部 ⏳；上传等 Founder |
| 2026-11-18 | **V10.79**：新增 CAP-029（P1）、CAP-030（P2）→ Testing。v183 68 项 + 单元 348/348；全量回归见 agent.md。未打新构建，真机 ⏳ |
| 2026-11-18 | **V10.80**：新增 QR-01～05（自己写 / 每日一问 / 录音试听 / 照片墙补记 / 每日提醒）→ Testing。v184 浏览器 58 项 + 单元 8 项；全量回归和模拟器结果见 agent.md |
| 2026-11-18 | 新增 CAP-031（P3，Founder IMG_9563）：弹窗「取消」10px、主按钮 16px；原因是 CAP-015 只放大了主按钮。只登记，没有改代码 |
| 2026-11-18 | **V10.81**：新增 CAP-032（P1）、CAP-033 / 034 / 035（P2）→ Testing（照片添加入口、工作室照片配文、全屏编辑器安全区、编辑器「完成」丢点按）。v185 浏览器 + 单元；全量回归、iOS 构建和模拟器结果见 agent.md。真机 ⏳ |
| 2026-11-18 | **V10.82**：新增 CAP-036（P2）→ Testing（存成图片直接存进照片）。v186 19 项；iOS Debug 构建成功；全量回归见 agent.md。真机 ⏳ |
| 2026-11-18 | **V10.83**（Founder 选方案 2）：首页「照片手帐」卡片优先显示自己最新两张照片（照片墙规则，隐藏的不显示），没有时素材照片每天换一组。v187 11 项。真机 ⏳ |
| 2026-11-18 | 全量回归 run-all19（V10.80～V10.83）：120/122，v44、v70 按新流程更新测试后通过 → 122/122（浏览器）。真机 ⏳ |
| 2026-11-18 | 设计轮 V10.84（只出设计）：集章卡（推荐）/ 小芽 / 星星瓶，这一周，首页一个主要动作；docs/DESIGN_ROUND_V10_84.md + 设计画布；待 Founder 确认 Q1–Q5 |
| 2026-11-18 | **V10.84**（Founder 夜间任务）：集章卡（`state.recordedDays`，只增不减、空章、补记同样盖章）、这一周（首页卡片 + 只读周页）、首页两种状态（一个主按钮 / 今天已记）、手绘改为小按钮。v188 单元 14 + 浏览器 64（A–R + 备份恢复）；构建号 → 0.2.0 (7)，**未构建、未上传**（Mac 未连接）。真机 ⏳ |
| 2026-11-18 | **V10.84 续**：首次盖章轻仪式感（数据事件：保存写好后才通知；恢复 / 历史 / 重复都不出现；light 触感；Reduce Motion 淡入）+ 中英文文案；首页去掉「今天的小计划 / 我的习惯」（数据保留）。v189 40 项（S1–S14）、单元 378。真机 ⏳ |
| 2026-11-18 | 设计方案 Visual Direction v1 + Captain 定位 v1（只出方案）：docs/VISUAL_DIRECTION_V1.md；待 Founder 确认 Q1–Q8 后分 Phase 1–3 实施 |
| 2026-11-18 | 全量回归 run-all21：118/125；5 个旧测试按新首页更新后通过，v119 / v185 为旧的偶发问题（V10.83 上同样失败）。连续标签 / 第 N 天弹窗退出首页（Labs 也不显示，数据保留）。固定链接 Version 131 |
| 2026-11-18 | **V10.85** Visual Direction v1 Phase 1：tokens（muted #756D63、bamboo、cinnabar、cinnabarInk）、宋体标题栈 + 去掉界面毛笔字后备、白底描边印章、浅竹青这一周、Captain 守册猫（首页标签 + 面板今天 / 回看 / 聊天降级 + 首次盖章出现规则）、3 个默认书封。v190 浏览器 42 + 单元 4；真机 ⏳ |
| 2026-11-18 | **V10.86** Typography System v2：typography tokens（design-tokens.json → tokens.css）+ Editorial Serif（首页 / 集章 / 这一周 / 阅读器标题）+ Functional Sans（操作层不变），用户字体不改；集章卡窄屏换行。v191 26 项；真机 ⏳ |
| 2026-11-18 | 全量回归 run-all23（V10.85 + V10.86）：122/127 → 更新 4 个按旧设计写的断言（v47 / v102 宋体标题、v151 25 个封面、v171 植物标本在「查看更多封面」）后 126/127；v119 为旧偶发问题（V10.84 上同样失败）。固定链接 Version 132 |
| 2026-11-18 | **V10.87** 植物装饰：`js/botanicals.mjs`（秋枝 + 小红果、梅枝、竹青叶枝，代码画的原创 SVG）放在首页日期旁、集章卡、这一周、页尾、月令集章页；只是点缀（aria-hidden、不能点、不压字，窄屏少放）；v192 34/34。固定链接 Version 133 |
| 2026-11-18 | **V10.88** Capiday Botanical Decorative System：visual audit（V10.87 九个问题）→ `botanicals.mjs` 统一素材（corner / sprig / berry / blossom / Captain vignette sit·sleep / paper grain）+ botanical tokens（--bot-*）+ `decorPlan` 密度控制；首页只剩日期旁一小枝 + 集章卡一角；集章页一个淡角落 + 纸纹，空月份 Captain 场景；3 个默认书封改用共享素材；植物不再用朱砂。v192 39/39 |
| 2026-11-18 | V10.88（续）：Founder 参考图插画作为正式素材——4 个灰色长毛 Captain 场景 + 3 个书封插画（`tools/cut_botanical_art.py` → `Public/botanical/`，multiply 融入纸面）；空月份与 Captain 书封已用；v192 41/41 |
| 2026-11-18 | V10.88（续 2）：12 个水彩植物素材裁出 + manifest（来源 / 像素）；按 3x 清晰度评估：8 直接可用、7 Phase 1 略软、5 NEEDS HI-RES REPLACEMENT；等待 Founder 确认后接入页面 |
| 2026-11-18 | V10.88（续 3）：Founder 高清 Captain 四场景（1536×1024）→ 540 px 宽素材，四张全部「直接可用」；建议 Captain 书封改用 captain-sit；等待确认后接入页面 |
| 2026-11-18 | 全量回归 run-all26（V10.88）：126/128 → v192 图片大小阈值按高清 Captain 调整后通过；v3 视频偶发超时，重跑通过（V10.86 代码上也通过）；合计 128/128。未发布，等待素材接入确认 |
| 2026-11-18 | V10.88（续 4）：按 Founder 规则接入——14 个上线资产（9 APPROVED、5 LIMITED SIZE，限制在清晰尺寸内）、4 个 NEEDS HI-RES 不上线、cover-captain 被 captain-sit 取代；SVG 植物删除；透明底 PNG；Captain 插画用于邀请卡、首次盖章、空月份、Captain 书封；v192 43/43 |
| 2026-11-18 | Captain Canonical Visual Identity：插画版为唯一长期形象；审查 21 处 Captain 位置（5 已迁移、4 READY、多处 NEEDS CHARACTER ASSET、Looks / Playroom BLOCKED）；Asset Pack v1 需求清单；数据保留规则；未改代码 |
| 2026-11-18 | Captain 真实照片收到 → 文字版身份规格（冷调蓝灰长毛、银色毛尖、琥珀浅金眼、楔形脸、三角立耳）；照片不入仓库；后续素材提示已记录 |
| 2026-11-18 | 全量回归 run-all27（V10.88 最终版）：125/128，v119 / v185 / v3 偶发项重跑通过 → 128/128。固定链接 Version 134 |
| 2026-11-18 | Captain Illustrated Asset Pack v1：4 张源图 → `tools/cut_captain_pack.py` → 13 个素材（lie / sit-up / face / 4 表情 / 柠檬帽 / 毛线球 / Playroom 4 帧），全部 APPROVED；STAGED 在 docs/visual/captain-pack-v1（不进 Public）；审查表更新；等 Founder 5 项决定。test_captain_pack 3/3 |
| 2026-11-18 | **V10.89** Captain Pack v1 接入：captain-face / captain-sit-up / expr-happy 上线到 `Public/captain/`；#6 第一页完成卡、#7 开场介绍、#8 引导大图、#9 引导小头像、#10 保存小章、#13 回复卡、#14 问 Captain 按钮 → 插画；3D 逻辑未删，outfit 不变。v193 11/11、v192 43/43、v71 / v158 通过 |
| 2026-11-18 | 全量回归 run-all28（V10.89）：127/129，v38 / v119 偶发项重跑通过 → 129/129。固定链接 Version 135 |
| 2026-11-18 | **V10.90** 新手引导微调：欢迎页 captain-lie 前爪搭在卡片上沿；照片步只高亮按钮、点击直接选图、引导暂停后继续（取消 → 其他方式；选图 → 做页 → 第一页卡）、去掉下一步；今天怎么记选中态 = 1px 橄榄绿 + 浅绿底。v194 6/6（390×844、375×667）、v158 / v193 / v192 / v71 通过 |
| 2026-11-18 | V10.90（续）：引导步骤卡头像 → expr-happy，contain 居中、圆形底、留空隙；v194 加头像检查 6/6，v158 / v193 / v71 通过 |
| 2026-11-18 | Playroom Asset Addendum v1.1：8 帧（柠檬帽毛线球、抱抱）入库，整画布 768×512 裁切 + v1 无帽 4 帧改按象限裁；21 项全部 APPROVED；对齐检查通过；Playroom 审查（缺戴帽抱抱；拖球 → 点一下播放）；README 提到的 reading-journal / weekly-recap 未收到。STAGED，未接入 |
| 2026-11-18 | 每周回看插画：reading-journal → captain-reading（739×514）、weekly-recap → captain-recap（758×613），APPROVED · staged；重复发送的抱抱 / 戴帽毛线球 WebP 与补充包 PNG 相同，未另存；#18 → READY AFTER CONFIRMATION |
| 2026-11-18 | **V10.91** Captain 全部插画：首页（探头 + 点一下眯眼，无眼睛跟随）、面板、书架、设置、装扮（不戴帽 / 柠檬帽 / 毛线球，默认不戴帽）、Playroom B（点一下播一轮停末帧：无帽抱抱 / 戴帽拍毛线球 / v1 毛线球）、每周回看（reading-journal / weekly-recap）；3D 不再绘制（模块保留）。v195 8/8；v108 / v117 退役。v1 原图压缩包未收到 |
| 2026-11-18 | 全量回归 run-all30（V10.90 + V10.91）：128/129，v113 随默认不戴帽更新后通过 → 129/129。固定链接 Version 136 |
| 2026-11-18 | **V10.92** v1 原图包接入：14 个素材换成原图（captain-lie → captain-peek = card-edge-peek），按原图尺寸更新清晰度上限；欢迎卡按 README 胸毛底线定位（爪子压边 9px）；首页探头适配正方形原图；4 张新图暂存。test_captain_pack / v193 / v194 / v195 等通过 |
| 2026-11-19 | **V10.93** Captain 首次引导只剩一个决定（让 Captain 加入 / 以后再说）；去掉三档模式，设置改为「允许 Captain 主动打招呼」开关（新用户默认关）；点击互动对所有人开放；页面回应 / 翻看以前页面暂不开放；老数据原样保留（mode 不再授权）。v196 8/8，相关 10 个浏览器测试 + v77 / v103 单元测试更新 |
| 2026-11-19 | **V10.94** Calendar × Stamp：日历成为唯一的整月页面，格子读 `Stamps.stampsByDate`（与首页章卡同源）；照片章 / 朱砂描边章 / 虚线空章 / 安静空日；衬线月份 + 纸面 + 角落枝叶 + 本月计数；独立集章页退役（stamps 路由 → 日历本月）；文案「记下一天，就留下一枚小印记。」。新 v197 35/35；v188 / v189 / v190 / v192 / v31 更新 |
| 2026-11-19 | 全量回归 run-all33（V10.92 + V10.93 + V10.94）：131/131。固定链接 Version 137 |
| 2026-11-19 | **V10.95** CAP-012 修复：iPhone App 外壳 / 嵌入的在线链接里，输入框有光标但量不到键盘时按估计的键盘线排版（实测值优先，量到过一次就不再估计）；写字面板标题和完成固定；键盘诊断开关（测试记录）；键盘估计 0.40 → 0.46。新 v198 20/20；CAP-012 → Fixed — Pending Device Verification |
| 2026-11-19 | **V10.96** 选照片：今天怎么记 / 首页照片按钮在 App 里直接进 PHPicker（多选），不再是 WKWebView 三选一菜单（根因：quick 路径没传 way）；「拍照」独立入口直接开相机；文件降为一行小字（仅 App）；取消相机回到面板。日历空月份 captain-sit（88 pt）+「这个月还安安静静的。」（关掉 Captain 只显示文字）。旧集章页样式记为技术债（~2.2 KB，不影响界面）。captain-hug-hat 等素材需求写入 CAPTAIN_IDENTITY_MIGRATION 2d。新 v199 21/21；v197 38/38；v192 43/43 |
| 2026-11-19 | 全量回归 run-all35（V10.95 + V10.96）：132/133，v132 期望更新 + 英文窄屏按钮符号隐藏后 133/133。固定链接 Version 138 |
| 2026-12-03 | **V10.97** Memory Studio P0：书架「＋ 回忆书」/ 首页一行入口 → 一次导入照片和视频（App：PHPicker 照片 + 视频、进度、iCloud 失败计数；网页：多选 input）→ 按拍摄日期分章（EXIF / 视频 mvhd；无时间归相邻）→ 每天变化的页面（≤4 张、视频单独、不删）→ `layoutStoryPage` 排版 → 照片封面 + 日期 + 默认书名 → 预览（改名、换风格、添一句、编辑单页、翻阅、保存 / 不要这本）。回忆书 = 普通手帐（`book.memory`）。取消 / 中途关闭不留文件。Swift：picker `media: "all"`、`JournalBook.memory`（未编译）。新 v200 8/8、v201 30/30、v202 34/34 |
| 2026-12-03 | 全量回归 run-all36（V10.97）：132/135。v31 测试日期过期（已修 → 通过）；v32、v185 C2 在 V10.96 上同样失败（日期 / 时序，待修）。固定链接 Version 139 |
