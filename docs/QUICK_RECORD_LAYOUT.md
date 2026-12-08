# 快速记录的共用排版（第 10 轮 C 阶段 · 复用说明）

> 2026-12-08 · Founder 真机反馈：随手写要自动排版；所有快速记录入口（随手写、录一段音、照片、视频、今日灵感）用同一套排版，只有今日灵感多一个问题区和分隔线。
> 这份说明写在改代码之前：每个入口现在走哪条代码、怎么接到共用排版、这一轮做哪些、不做哪些和原因。行号是 2026-12-08 的 `Public/app.js`。

## 1. 现在每个入口走哪里

| 入口 | 按钮 → 处理 | 生成页面 | 谁决定位置 |
|---|---|---|---|
| 随手写（首页「随手写」/ 写一句表单） | `today-write` → `openJot({from:"free"})` → `jot-save` → `saveJot` → `jotMoments` → `buildJotMoment` | `buildJotMoment` | `layoutStoryPage` → `layoutMoment`（scrapbook-layout.mjs）/ 9:16 用 `layoutPhonePage`；长文 `jotPhoneTexts` / `suggestTextSplit` 分页 |
| 随手写（快速记录面板「随手写」） | `quick-way` write → `startQuickRecord` → `startPage` + `setPageMode("note")` | 工作室的文字页（`layoutTemplate: "text"`） | 不排版（文字页模板） |
| 录一段音（写一句表单的「说一句」、今日灵感「说一句」） | `take-start` → `startTake("jot")` → `keepTake` → `buildJotMoment` 加音频 | `buildJotMoment` | `layoutStoryPage`（同随手写） |
| 录一段音（快速记录面板「声音」） | `quick-way` voice → `quickMore("voice")` → `startPage` → `add-record` → `startRecording` → `attachClip` | 工作室页 | `clipSpot`（固定几个位置），不排版 |
| 照片（首页照片、拍照、文件） | `today-photos` / `quick-camera` / `quick-files` → `startQuickRecord` → `chooseAttachment({kind:"quick"})` → `startStory` → `makeStory` → `layoutStory` | `makeStory` | `layoutStoryPage`（故事排版，第 4 – 9 轮 QA 过） |
| 视频（快速记录面板「视频」） | `quick-way` video → `quickMore("video")` → `startPage` → `#video-input` → `attachClip` | 工作室页 | `clipSpot`，不排版 |
| 今日灵感 | `prompt-write` / `prompt-say` → `openJot({from:"prompt"|"say"})` → `buildJotMoment` | `buildJotMoment` | `layoutStoryPage` 然后 `layoutReflectionPage`（第 9 轮 CAP-233 / 242） |

写一句表单只能加照片（`#attachment-image-input` 只接受 `image/*`），不能加视频。

## 2. 共用排版是什么

就是今日灵感已经在用的 `layoutReflectionPage`（第 9 轮 B / C 阶段，CAP-233 / 242 QA 过）：从上往下「（问题 + 分隔线）→ 照片 / 视频（各自原比例、不裁切）→ 文字 → 语音」，日期在页底（日期标签，可隐藏），整组放在光学中心。它本来就不读 `m.prompt`：没有问题时问题高度是 0。要改的只有：

1. 没有问题时不留问题和分隔线的空（现在还留 2 × 间距）。
2. 文字分三档（Founder 原话）：**短**——字大、居中；**中**——整块居中、正文左对齐；**长**——正常阅读字号、放不下接到下一页。用户的字、标点、换行原样保留，不用 AI。
3. 只有语音时：播放器是主角，按页面比例放大；标题可选；日期在页底、可隐藏。

页面怎么记住「用共用排版排的」：沿用第 9 轮的 `promptSpot`（已有的可选字段，Swift 已有）。有 `prompt` + `promptSpot` = 今日灵感页（画问题和线）；**没有 `prompt`、有 `promptSpot`** = 共用排版的快速记录页（不画问题，画面上不会多任何东西——`canvas.mjs` 的 `reflectSpot` 要 `page.prompt` 才画问题）。这样**不加新字段**，换比例、隐藏日期时 `layoutStoryPage` 按同一套重新排。旧版本（构建 18）打开这种页：按已存的图层位置显示，和新版一样（问题本来就不画）。

## 3. 这一轮接进共用排版的入口

| 入口 | 做法 | 理由 |
|---|---|---|
| 随手写（写一句表单） | `buildJotMoment` 没有问题时也走 `layoutReflectionPage`（不画问题）；长文用同一个按版面量的分页（`jotPhoneTexts` 已经按 `promptSpot` 走这条） | Founder 指定至少随手写、录一段音 |
| 录一段音（写一句表单 / 说一句） | 同上；只有语音时用新的「语音为主」排法 | 同上 |
| 视频（写一句表单新加的「视频」） | 本轮 C 阶段在表单里加视频入口（复用现有的选择器和播放器），页面走同一套 | Founder：今日灵感表单加视频入口 |
| 今日灵感 | 不变（多问题区和线） | — |

## 4. 这一轮不接的入口（和原因）

| 入口 | 原因 | 以后怎么接 |
|---|---|---|
| 照片（首页照片 / 拍照 / 文件 → 故事排版） | 这条是「一天好几张照片自动分页、选风格、换版式」的故事流程，第 4 – 9 轮 QA 过；换成共用排版会改变已 QA 的结果（页数、版式、换个排版的选项）。Founder 要求「已 QA 的输出不变」 | 单独一轮：只在「一次只选了 1 – 3 张、没有故事」的情况下改走共用排版，要先定样子 |
| 快速记录面板的「声音」「视频」「随手写」 | 这三条直接进工作室、由用户自己摆（`clipSpot` 只是放一个初始位置），没有「保存时排版」这一步；要接就得在完成时加一次自动排版，会改变用户已经摆好的位置 | 在完成时、只对用户没动过的页（不是 `layoutEdited`）排一次；要 Founder 确认 |

## 5. 不变的东西（要测）

- 已经存在的页（包括构建 18 做的随手写 / 语音页）不重排：它们没有共用排版的标记，读、编辑都按原图层显示。测试用构建 18 的冻结副本做页，再用新版本打开，比对图层逐字节相同。
- 手动摆过的页（`layoutEdited`）任何时候都不自动重排。
- 今日灵感页的结果不变（第 9 轮矩阵重拍对比）。

## 6. 风险

- `jotMoments` 对有 `promptSpot` 的页走「按版面量着切」的分页：随手写长文以后也这样切（以前 4:5 / 1:1 用 `suggestTextSplit`）。页数可能和以前不同（新页才会，旧页不动）。
- 只有语音的页变成播放器为主，和以前（语音卡在页中间偏下）不同，只影响新页。

## 7. 实际做了什么（2026-12-08 写完代码后补）

- **标记**：没有 `prompt`、有 `promptSpot` = 快速记录页（`isQuickPage`）；有 `prompt` = 今日灵感页（`isReflectPage`）；两者都走 `layoutReflectionPage`（`sharedLayoutPage`）。快速记录页的日期标签在页底（`captureDate = j.date`），可隐藏，隐藏后按同一套重新排。没有加新字段。
- **文字三档**：短（一行能放下就用放得下一行的最大字号、居中，避免一个字单独掉到第二行）；中（整块居中、正文左对齐）；长（正常阅读字号，按版面量着分页，用户的字、标点、换行原样保留——分页处的换行只记在下一页的 `wordsJoin`，见 `takeJoins`，修了 V10.113 起 9:16 长文接回去会多 1 – 4 个字的老问题）。
- **语音为主**（`voiceFocusPage`，canvas.mjs 与排版共用同一判断）：只有一段录音、没有照片/视频、标题 ≤ 40 字且 ≤ 2 行时，播放器放大（9:16 × 1.55、4:5 × 1.35、1:1 × 1.2），有播放/暂停、进度条（可拖）、已播/总时长，点按区域都 ≥ 44 pt。**波形用的是普通进度条，不是真实波形**：在 iPhone 上解码整段音频取峰值最长要 6 秒，V10.66 时还影响过播放；不画假波形。
- **同一时间只响一段**：原来就有（全局 `play` 监听）；翻页、离开阅读原来就暂停；本轮加 `visibilitychange`（切到后台）暂停所有音视频。
- **视频入口**：写一句 / 今日灵感表单加「视频」按钮，复用现有选择器（`#video-input`）、大小上限和封面生成；草稿记住视频（`jot-drafts.mjs` 的可选 `video`）。CAP-275：方形 / 原比例的视频框用 `object-fit: contain`（米色底），圆形 / 拱形 / 心形是用户选的形状，保持原样。
- **今日灵感续页**（`quick:false`）保持第 9 轮的排法不变。
- **工作室里随手写**（`jotToStudio`）仍是一页：试过在这里分页，会改变第 9 轮已 QA 的「接到下一页」流程，已撤回；改为「接到下一页」提示也考虑页底日期（`wordsIntoDate`），续页的字框不会压到日期。
- **快速记录页的「换个排版」**：显示和今日灵感一样的三种样子（均衡 / 照片为主 / 文字为主），外加「回到普通排版」（`quick-classic`：去掉 `promptSpot`，按原来的故事排版重排，可撤销）。
- **不变**：构建 18 做的页（没有 `promptSpot`）按原图层显示，测试逐字节比对；`layoutEdited` 的页任何时候不自动重排。
