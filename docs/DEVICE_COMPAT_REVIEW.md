# 开铺手帐 · Capiday · 屏幕尺寸与设备兼容性审查

- 日期：2026-12-06
- 对象：TestFlight 0.3.0 (14) 之后的当前工作区代码（分支 `v33-write-first-community`，含另一会话正在进行的 Round 6 未提交修改）。**这是待验收测试版本，不是 Release Ready。**
- 依据：Apple Xcode agent skills —— `app-resizability`（主，含 safe-area / scene-lifecycle / orientation / idiom / UIScreen 五个任务说明）、`device-interaction`（模拟器操作流程）、`swiftui-specialist`（本次只用到 `app-resizability` Rule 13 的 SwiftUI 安全区部分，没有其他 SwiftUI 问题需要它）。
- 范围约束（Founder 2026-12-06）：只审查和记录，**不改代码、不改工程设置/Info.plist/Bundle ID/签名**，不把本版扩大成 iPad 或新设备改版。本文件是唯一产出；条目由 Round 6 会话抄进 `BUG_BACKLOG.md`。

## 0. 证据类型与环境（如实说明）

| 标记 | 含义 |
|---|---|
| **[模拟器]** | 本次自己构建的 Debug 版（`xcodebuild … -configuration Debug`，DerivedData 在临时目录），在 iOS 27.2 模拟器里运行、截图，并用 Debug 专用 `-LittleDaysCheck` 在页面里测量尺寸。合成数据（本地账号 + 一行合成文字）。 |
| **[浏览器]** | 本机 `tools/preview.py` 预览（127.0.0.1:8080，单独的存储），把 `<html data-shell="ios">` 打开后用浏览器窗口尺寸模拟。只是 CSS/JS 行为的旁证，不是 WKWebView。 |
| **[读代码]** | 只读源码得出，未运行。 |

- **没有任何真机结果**。本文所有条目都不能写成「真机通过/真机复现」。
- 用到的模拟器：iPhone 18 Pro（402×874 pt）、iPhone Duo（外屏 466×678 pt，合上姿态）、iPad mini (A20 Pro)（iPhone App 在 iPad 上的兼容窗口）。
- **iPhone Duo 只测了合上（外屏）姿态**：模拟器控制工具需要 Founder 在桌面 App 的模拟器面板里授权该设备，本次没有获得授权，所以没能切换到展开（内屏 669×951 pt）和半开姿态。`simctl` 没有切换姿态的命令。**内屏 / 半开 / 姿态切换过程均未测**。
- **键盘没有在模拟器里实际弹出测试**（脚本无法替用户点出软键盘，控制工具未授权）。键盘部分是读代码结论。
- 截图都留在临时目录（不进仓库）：`/private/tmp/claude-501/s/981753795989/scratchpad/shots/`（duo-default-home-outer.png、duo-outer-canvas.png、duo-outer-reader.png、ipadmini-canvas.png、ipadmini-home2.png、p18-canvas.png 等）。

## 1. 先决检查（app-resizability Prerequisites，只读，未改任何键）

来源：`Native/App/Info.plist`、`Native/LittleDays.xcodeproj/project.pbxproj`（Debug/Release 相同），以及本次 Debug 构建产物里合并后的 Info.plist。仓库里没有 `.xcconfig`。

| 检查 | 结果 |
|---|---|
| 启动屏 | ✅ 已满足：`UILaunchScreen`（LaunchBackground 颜色 + LaunchMark 图，`UIImageRespectsSafeAreaInsets = YES`）。不会触发 iOS 27 的 `ITMS-90870`。 |
| iPad 方向 | ⚠️ 没有 `UISupportedInterfaceOrientations~ipad`，所以 iPad 也按通用键 `UISupportedInterfaceOrientations = Portrait` 处理，**缺少 PortraitUpsideDown、LandscapeLeft、LandscapeRight**。代码里没有 `supportedInterfaceOrientations` 覆盖（已 grep）。当前 `TARGETED_DEVICE_FAMILY = 1`（只 iPhone），所以这只在将来加入 iPad 设备族时才相关；iPhone 只竖屏是正常的。 |
| 全屏退出 (`UIRequiresFullScreen`) | ✅ 没有设置。也就是说 iOS 27 不会用旧的「锁全屏」行为——**实测 iPad 上这个 iPhone App 已经运行在可调整大小的窗口里**（见 F-07）。按技能要求，这两个键都保持原样，不建议现在去加 `UIRequiresFullScreen`（iOS 27 本来也会忽略它）。 |

其他读到的配置：
- 场景生命周期：SwiftUI `App` + `WindowGroup`，`INFOPLIST_KEY_UIApplicationSceneManifest_Generation = YES` → 已经是 scene-based，**不需要 scene-lifecycle 迁移**（iOS 27 SDK 不会因此启动崩溃）。
- 但生成的 Info.plist 里 **`UIApplicationSupportsMultipleScenes = true`**（见 F-10）。
- `UIScreen.main` / `interfaceOrientation` / `userInterfaceIdiom` / `safeAreaLayoutGuide` / `UIApplicationDelegate`：Swift 外壳里**都没有使用**（已 grep `Native/`、`Packages/`）。唯一相关的是键盘代码用 `window.screen.coordinateSpace` 做坐标转换（这是正确的用法，每次现读，不缓存）。

## 2. 影响现有 iPhone 用户的发现

> iPhone Duo 是 iPhone（设备族 1 会装上去），所以它的问题列在这里，但每条都注明「仅 Duo」。普通 iPhone（刘海/灵动岛、竖屏）上本次没有发现安全区问题：iPhone 18 Pro 上 `safe-area-inset-top 62 / bottom 34`，状态栏、底部导航、Studio、阅读器都避让正确 [模拟器]。

### F-01 · iPhone Duo 外屏：右侧竖向状态栏/摄像头区域盖住按钮和文字（仅 Duo）

- **区域**：响应式布局 / 安全区（全局，首页、Studio、阅读器都受影响）
- **看到了什么** [模拟器，iPhone Duo 合上姿态]：
  - 外屏的系统状态栏是一条**竖在右边的栏**（时间、Wi-Fi、摄像头胶囊），页面拿到的安全区是 `top 0 / right 84 / bottom 34 / left 0`（pt）。
  - 页面 CSS 只用了 `env(safe-area-inset-top)`（12 处）和 `env(safe-area-inset-bottom)`（35 处），**一次也没用 `safe-area-inset-left/right`**，`.phone` 宽度是 100%（466 pt），所以右边 84 pt 的内容都在竖栏下面。
  - 首页：右上角的**设置齿轮/头像被摄像头胶囊盖住**，通知铃铛的红点被切掉一半（截图 duo-default-home-outer.png / duo-outer-topright.png）。
  - Studio：右上角**「完成」按钮被摄像头胶囊盖住**；写一句页面的今日提示文字伸进竖栏下（duo-outer-canvas.png、duo-outer-studio.png）。纸张右边缘在 x=396，超出安全区 382；页面条（封面/第 1 页/「+」）右边缘 460，「+ 新的一页」在竖栏区域里。
  - 全屏阅读器：书封面右侧的「DEC 2026」被状态栏盖住（duo-outer-reader.png）。
- **技能依据**：safe-area-task Rule 6「不对称的水平安全区是常态；竖向栏作为 leading/trailing 安全区出现，在竖屏也可能存在；不能把水平 inset 当成横屏才有的东西」；Rule 13「无参数的 `ignoresSafeArea()` 会让内容伸到所有边，包括竖向栏所在的边，对用户要读、要点的内容是错的」。外壳 `LittleDaysWebShellView` 用了无参数 `.ignoresSafeArea()` 并把安全区全部交给 CSS，而 CSS 只处理了上下两边。
- **对现有 iPhone 使用的影响**：普通 iPhone 无影响（左右 inset 为 0）。Duo 用户合上手机使用时，主要按钮（设置、完成）被硬件遮住、难以点到；「完成」被挡时可以点左上返回，草稿会保存，所以**不是数据丢失**。
- **建议级别**：**P2**（仅 Duo；如果内测人员里有 Duo 用户，建议升 P1，因为「完成」是 Studio 的主操作）。
- **建议修复**：在 `html[data-shell="ios"]` 下给 `.phone`（以及用 `position: fixed` 贴屏幕边的浮层：toast、对话框、阅读器顶/底栏、引导卡）加 `padding-left/right: env(safe-area-inset-left/right)`；不需要改 Swift（WKWebView 已经正确上报 84 pt）。**规模：CSS 小（S），但要把所有全屏页面在普通 iPhone + Duo 外屏各走一遍回归（M）**。不要用设备型号或宽度去猜哪边有栏（Rule 6）。

### F-02 · Studio 和其他高频按钮小于 44 pt

> **状态（2026-12-07，第 7 轮，CAP-215）**：Partially Fixed（Browser）。完成、页条、放进《…》、写一句返回、打字栏字号 / 对齐 / 样式 / 完成、备份提醒、阅读器翻页、弹出面板关闭 ×、首页「全部 ›」、整本书风格应用 / 取消、抽出的书的按钮已到 44；B I U S 在 375 / 402 宽仍 37 – 41 宽等，见 BUG_BACKLOG 第 7 轮。模拟器 / 真机键盘下没有复测；本会话没有加载 app-resizability 技能，iPhone Duo 布局不在本轮。

> **状态（2026-12-07，第 8 轮，CAP-215 / CAP-247）**：Fixed in Browser，Pending Simulator Keyboard / Physical iPhone Verification。**本轮会话没有加载 Xcode 的 app-resizability 技能**（本会话的技能列表里没有它），按本文件 F-01 – F-11 的结论做；iPhone Duo 布局不在本轮。本轮新修：书页「继续翻阅」被 sticky 的「记录新的一页 / 分享」盖住（CAP-247，375 × 667 时 0% 点得中 → 每个滚动位置 100%）、首页每日一问「写一句 / 说一句」40 → 44、Captain 卡片按钮 32 → 44、整本书风格的选项小块 36 → 44（及日期标签行、‹ › 翻页）。全部用透明 `::after` 或只改作用范围，外观不变，相邻热区不重叠。量法：Chromium，`elementFromPoint` 从控件中心向四周测能点中的范围，先把控件滚到屏幕中间；375 / 402 / 440 宽 × 中 / 英；键盘打开用外壳同样的 `window.capidayKeyboard(键盘顶部)`（375：260 和 305 pt 键盘；402：336；440：346）。首页、书架、书页（顶部和底部）、设置、写一句（键盘打开）、工作室、打字栏、全屏阅读、整本书风格：除下表外全部 ≥ 44 × 44（`tests/v228-browser.cjs` B / C / E；构建 16 上同一测试 B 部分 6 组都不通过）。
>
> **仍小于 44 pt 的控件（逐项）**
>
> | 控件 | 实际可点范围 (pt) | 原因 | 影响 | 替代 / 下一步 |
> |---|---|---|---|---|
> | 打字栏一行的 B / I / U / S / 字号 / 对齐 / 颜色（375 – 402 宽） | 高 ≥ 44；宽 37.5 – 41 | 一行 8 个键放在 375 宽里，每个都 44 宽会把行撑出屏幕（以前多次修过溢出：CAP-076 等）；Founder 要求紧凑工具栏不要机械放大 | 相邻键之间没有重叠热区，点偏时点不到而不是点错 | 「Aa 样式」面板里同样的键都是 44 × 44；440 宽时全部 ≥ 44 |
> | 打字时顶部「放进《…》」 | 80 × 32（375）/ 80 × 37（402、440）；不打字时 44 | 打字时顶部区域被压缩 | 打字时一般不会换手帐；点「完成」后恢复 44 | 体验优化阶段再看顶部布局 |
> | 首页问候语「Hi! It's …」（英文） | 80 × 40.5 | 这是一行标题，点它可以改称呼（不是常用操作） | 很少用 | 设置里也能改 |
> | 设置最下面的版本号一行 | 80 × 32.5 | 隐藏的开发者入口（连点），故意不像按钮 | 用户不需要点 | 不改 |
>
> 真机和模拟器的真实键盘（含中文输入法候选栏高度）**没有测**；Founder Critical Smoke Test 第 8、13 项。

> **状态（2026-12-07，第 9 轮 E 阶段，CAP-272）**：阅读器里视频的「全屏」按钮原来被全局 `button { min-height: 44px }` 拉成 34 × 44 的椭圆；改成 34 × 34 圆形，外面一圈透明 `::before`（各边 5 px），可点范围仍是 44 × 44。宽度不到页面 18% 的视频（今日灵感页三张一行时，1:1 页上约 43 – 58 px 宽）阅读时只留这一个按钮（播放三角），点它打开全屏播放器，不再和小播放钮、时长叠在一起。量法：Chromium 375 / 390 宽，`tests/r9-reflection-media-browser.cjs` C8 / C10（按钮不重叠、都在视频上、全屏按钮是圆的）。**Pending Physical iPhone Verification**（iPhone 上全屏是系统播放器）。本轮会话同样没有加载 app-resizability 技能；iPhone Duo 布局不在本轮。

> **状态（2026-12-08，第 10 轮 C 阶段，CAP-215 前后对比）**：Browser（Chromium，375 × 667 / 402 × 874 / 440 × 956 × 中 / 英；`elementFromPoint` 从控件中心向四周测能点中的范围，同第 8 轮的量法；脚本在会话草稿区 `r10/cap215.cjs`，不进仓库）。**构建 18（b02589d，冻结副本 8089）和本轮（8080）同样的操作各量一遍**：写一句（键盘打开时的高度）、写一句里加了视频、阅读器里的纯语音页、工作室里的纯语音页和打开的「排版」面板、整本书风格选 1:1、多日导入第一页。本会话同样**没有加载 app-resizability 技能**；iPhone Duo 不在本轮。
>
> | 控件 | 构建 18 | 本轮 | 说明 |
> |---|---|---|---|
> | 写一句工具行（说一句 / 加照片 / 加视频） | 说一句、加照片：高 44 | 三个都高 44、宽 ≥ 83；375 – 440 宽中英文都在一行 | 加了「加视频」后英文 402 宽字在按钮里折成两行（"Say / it"），本轮已修（字不折行、按钮内边距 10 → 6，放不下时整个按钮换到第二行） |
> | 纯语音页播放器：播放 / 进度条（阅读器） | 原语音卡：播放 46.5 × 40（375 宽工作室） | 都 ≥ 44 × 44（阅读器） | 新 |
> | 写一句表单里视频缩略图的 × | — | ≥ 44 | 新 |
> | 工作室打开面板后的进度条 | — | 375 宽 17 × 69 | 面板打开时整页缩小，进度条是页面内容（跟着页面缩放）；阅读器里 ≥ 44。不改 |
> | 工作室里的日期标签图层 | — | 高 5 – 18 | 页面上的图层（文字有多大就有多大），不是按钮。不改 |
> | 弹出面板「向上拉开更多」 | 17.5 高 | 17.5 高 | 第 7 轮已记，不变 |
> | 面板标题行的返回 ‹ | 36.5 × 36.5 | 36.5 × 36.5 | 两个版本一样，本轮新列出；下一轮体验优化 |
> | 多日导入第一页的「返回」 | 40.5 × 40.5 | 40.5 × 40.5 | 两个版本一样；下一轮体验优化 |
> | 整本书风格里部分选项行 | 英文 375：28.5 高；402：8.5 高；440：18 高 | 同 | 量的时候这些行一部分在底部「应用」栏下面（滚动位置），两个版本一样；滚到中间时 ≥ 44（第 8 轮 v228 B）。不是本轮引入 |
> | 写一句在矮屏幕、键盘打开时的工具行 | `min-height: 40px`（高度 ≤ 700 时） | 同 | 第 8 轮有意的取舍（键盘上方空间），不变 |
>
> 结论：本轮新加的控件都 ≥ 44；剩下小于 44 的都是两个版本一样的旧项（上表），没有因为本轮变小的。真机键盘（含中文输入法候选栏）**没有测**；Pending Physical iPhone Verification。
>
> **补充（2026-12-08，C 阶段补充 · 分享品牌落款，V10.125）**：新加的控件，Browser 量的结果：
> - 品牌标识的四个选项（2 × 2）：375 × 667 中文下每个都 ≥ 44 × 44（`r10-brand` A）；
> - 工作室预览下的「品牌标识 · … ›」一行：高 44（`r10-brand` S）；
> - 阅读器 ⋯ 里的「品牌标识」一行：用的是现有的行样式。
> 导出图上的落款不是按钮。iOS 分享面板、存到照片：Pending Physical iPhone Verification。
>
> **补充（2026-12-08，第 10 轮 D 阶段，独立语音 QA）**：写一句录音区的按钮小于 44（重录 / 删掉 33 × 36、试听 40 × 44、停止 / 用这段 40 高，QA-R10A-5）。构建 18 一样，不是本轮引入；Open · Experience Polish。阅读器里纯语音页的播放器拖动进度条会翻页（QA-R10A-1，P1）已修：手指按在进度条上不开始翻页手势（Browser，`Tests/r10-phaseC-browser.cjs` P）。

- **区域**：触控目标（Journal Studio 顶栏、底部页面条、文字工具条；写一句；首页）
- **看到了什么** [模拟器，iPhone 18 Pro，`-LittleDaysCheck` 量每个可见按钮的实际框；已排除用 `::after` 扩大点击区的按钮，如 `greeting-name`]：
  | 位置 | 元素 | 实测尺寸 (pt) |
  |---|---|---|
  | Studio 底部页面条 | 封面 / 第 N 页 / 「+ 新的一页」缩略图 `.chapter-chip` | **30 × 38** |
  | Studio 顶栏 | 「完成」`save-entry` | 62 × **36** |
  | Studio 顶栏下 | 「放进《我的手帐》」`page-book` | 137 × **32** |
  | 写一句 | 返回 `jot-back` | **40 × 40** |
  | 首页 | 「全部草稿 · N」`jotdrafts-open` | 72 × **32** |
  | 首页 | 「全部 ›」`hs-aside` | **43** × 44 |
  | 文字工具条（读代码，键盘未在模拟器弹出） | B / I / U / S `.type-marks button` | **30 × 34**（`styles.css` 约 18188 行） |
  | 文字工具条（读代码） | 字号 / 对齐按钮 | 宽 **34**（约 18229 行），字体胶囊高 **34**（约 11560 行） |
  - 日历、书架两页本次没有发现小于 44 pt 的按钮 [模拟器]；设置页脚本也报告 0 个，但没有截图确认设置页确实打开，不计入结论。
  - 文字表单页（`.type-sheet`）里的 B I U S 已经是 44 × 44，只有键盘上方的紧凑工具条是 30 × 34。
- **技能依据**：任务要求的 Apple HIG 44 × 44 pt 最小触控区；device-interaction「总是报告可能由代码造成的 UI 问题」。（`app-resizability` safe-area 任务也提醒 44 这个数可能是触控尺寸，不要误当成导航栏高度去删。）
- **对现有 iPhone 使用的影响**：所有 iPhone 用户。页面条缩略图和 B I U S 最常误点（相邻按钮间距小）；不影响数据。
- **建议级别**：**P2**（页面条、完成、B I U S）；其余 **P3**。
- **建议修复**：优先用透明 `::after { inset: -Npx }` 扩大点击区，不改视觉尺寸（仓库里已有这个做法，如 `greeting-name`、`pm-edit`）；文字工具条一行空间很紧（之前多次修过溢出：CAP-076 等），扩大点击区时注意不要让相邻按钮的热区重叠。**规模：S（CSS），回归 M（键盘上方工具条要在 375/402/440 宽和英文界面各看一次）**。

### F-03 · 键盘避让：外壳 + 页面自己算，iPhone 上逻辑完整，但只验证过浏览器/以往记录

- **区域**：键盘避让（Studio 文字工具条、底部表单、对话框）
- **看到了什么** [读代码]：
  - 外壳 `LittleDaysKeyboard`（`LittleDaysWebShellView.swift` 约 138–171 行）监听 `keyboardWillChangeFrame / DidChangeFrame / WillHide / DidHide`，每次都用 `webView.convert(end, from: window.screen.coordinateSpace)` 现算键盘顶端相对 web view 的位置，传给页面 `window.capidayKeyboard(top)`；不缓存。
  - 页面 `updateVisibleArea()`（`Public/app.js` 约 22390–22450 行）把外壳值、`visualViewport` 和一个「估计值」合成 `html.kb-open`、`--vv-h`、`--kb`。估计值只在 iPhone UA 且还没测到过时使用，用 `screen.height × 0.46` 猜键盘高度。
  - 本次**没有在模拟器里弹出键盘**，所以没有新的运行证据；以往 CAP-011 / CAP-012 的记录说明这里在真机上出过问题、修过。
- **技能依据**：safe-area-task Rule 10「用 `keyboardLayoutGuide` 做键盘避让；手算键盘通知的 frame 要从屏幕坐标转换，且转换值在下一次窗口尺寸变化时就过期」。对 WKWebView 来说没法直接用 `keyboardLayoutGuide` 约束网页内部，所以外壳传值是合理做法；现有实现已满足「每次现转、不存」。
- **对现有 iPhone 使用的影响**：普通 iPhone 竖屏下逻辑完整，**本次没发现新问题**；风险在于估计值用的是整块屏幕（`screen`）而不是窗口——在 iPhone 上屏幕 = 窗口，所以目前不出错。
- **建议级别**：**P3**（观察项）。
- **建议修复**：不改代码；把「键盘弹出时文字工具条完整可见、不被 iOS 自己的 ⌃⌄✓ 栏挡住」继续放在真机验收清单里（Release Gate 已有键盘相关项的话沿用）。将来如果改外壳，可以考虑在 SwiftUI 侧给 web view 下方加一个跟随 `keyboardLayoutGuide` 的透明视图来测量，替代通知 —— **规模：M，不建议本版做**。

### F-04 · 全屏阅读器：普通 iPhone 正常，Duo 外屏右侧被挡（并入 F-01）

- **区域**：全屏阅读器
- **看到了什么** [模拟器]：iPhone 18 Pro 上阅读器全屏、上下安全区让开、封面不裁切（p18-reader.png）；阅读器页面用容器查询 `min(100cqw − 8px, 100cqh × 比例)` 计算 4:5 / 9:16 / 1:1，**会随容器尺寸自动重算**，这是对可变窗口友好的写法 [读代码，`styles.css` 约 29334、29377 行]。阅读器控制按钮 44 × 44 [读代码]。Duo 外屏上同 F-01：内容伸进右侧竖栏。
- **技能依据**：safe-area-task Rule 6、Rule 13。
- **影响 / 级别 / 修复**：随 F-01 一起修即可，不单独立项。

### F-05 · Studio 画布高度只在重新渲染时测量，窗口变高/变矮后纸张不跟着变（Duo 姿态切换会遇到）

- **区域**：Journal Studio 画布（4:5 / 9:16 / 1:1）、底部页面条
- **看到了什么**：
  - [读代码] 纸张宽度 = `(var(--studio-h) − 204px 等固定值) × 比例`（`styles.css` 约 15664–15678、29346–29408 行），而 `--studio-h` 只在 `render()` 里写一次：`$("#phone").style.setProperty("--studio-h", $("#app-scroll").clientHeight + "px")`（`app.js` 约 10724 行）。窗口尺寸变化时没有任何监听去更新它（`resize` 监听只重新放置图层工具条、引导、长字标记等）。
  - [浏览器] 在 Studio 里把窗口从 1133×744 改成 1133×520：`--studio-h` 仍是 744px，纸张仍高 506 px、底边到 y=594（超出 520 的窗口），**撤销/重做和底部页面条被挤到窗口外、纸张下半部分被工具栏盖住**；要等下一次重新渲染（比如点别的东西）才恢复。
- **技能依据**：safe-area-task Rule 9「不要存储尺寸/安全区；在布局时读」；app-resizability 总则「窗口在运行中会改变大小」。
- **对现有 iPhone 使用的影响**：普通 iPhone 只竖屏，Studio 里容器高度不会变，**不受影响**。iPhone Duo 在 Studio 里展开/合上（外屏 678 ↔ 内屏 951 pt 高）会遇到——本次因姿态未授权**没有在 Duo 上实测**，是推断。
- **建议级别**：**P2**（Duo / 将来 iPad）；对普通 iPhone 为 P3。
- **建议修复**：给 `#app-scroll` 加一个 `ResizeObserver`，尺寸变了就更新 `--studio-h`（或直接用容器查询单位替代这个变量）；同时把 `204px / 238px / 260px / 190px` 这些写死的顶栏+工具栏高度逐步换成测量值。**规模：S（只加观察者）/ M（去掉写死高度）**。

## 3. 仅影响将来 iPad / 可调整窗口的发现

> 现状：`TARGETED_DEVICE_FAMILY = 1`。但 iPhone App 默认也能装到 iPad 上，**iOS 27 的 iPad 把它放在可以拖动改变大小的窗口里**（[模拟器] iPad mini：窗口 378×1158，屏幕 756×1158，左上角有红黄绿窗口按钮、右下角有拖拽把手）。所以下面的问题内测人员用 iPad 装 TestFlight 时就可能看到，但不属于本版范围。

### F-06 · iPad 窗口按钮（红黄绿）盖住 Studio 返回键和日期

- **区域**：安全区 / 角落侵入（iPad 窗口）
- **看到了什么** [模拟器，iPad mini]：页面拿到的安全区是 `top 32 / bottom 20 / left 0 / right 0`，但窗口按钮在窗口内大约 y=54 pt，**低于 32**。结果：Studio 左上角的返回「‹」被窗口按钮完全盖住，「12月6日」的「1」也被盖住（ipadmini-canvas.png / ipad-topleft.png）；首页的开铺手帐图标上沿也碰到窗口按钮（ipadmini-home2.png）。
- **技能依据**：safe-area-task Rule 12「`safeAreaInsets` 不描述角落；需要时用角落适配区域 `layoutGuide(for: .safeArea(cornerAdaptation: .horizontal))` / `directionalEdgeInsets(for:)`（iOS 26）」。
- **对现有 iPhone 使用的影响**：无。
- **建议级别**：**P2**（将来 iPad；若有内测人员在 iPad 上用，返回键点不到会卡在 Studio，可用「完成」离开）。
- **建议修复**：外壳在布局变化时读取 web view 的角落适配安全区，作为 CSS 变量（如 `--cap-safe-top-leading`）传给页面；页面顶栏左右用它而不是只用 `env()`。**规模：M（Swift 一小段 + CSS 若干顶栏）**。

### F-07 · 宽窗口：界面整页拉伸，没有为大宽度设计

- **区域**：响应式布局
- **看到了什么**：
  - [模拟器] iPad 窄窗口（378 宽）下就是手机布局，正常可用（ipadmini-home2.png）。
  - [浏览器] 1133×744（iPad 横向全屏大小）下：首页卡片横跨整个宽度、底部导航 4 个按钮分散在两端；Studio 顶栏「‹ 日期」和「完成」分在最左最右，页面条宽 1033 px、缩略图挤在最右；纸张按高度适配（405×506）是正常的。
  - [读代码] 外壳 `.phone { width: 100% }`，CSS 里只有 `max-width` 类媒体查询（359/389/400/520/920 px）和一处 `min-width: 1300px`，没有为 600–1300 宽的窗口设计的布局。
- **技能依据**：idiom-task「用尺寸类别/可用空间决定布局，不要用设备类型」；app-resizability 总则。好的一面：代码里没有用 `iPad` / UA 判断布局，以宽度为准（如 `innerWidth >= 700 ? 3 : 2` 列），方向是对的。
- **对现有 iPhone 使用的影响**：无。
- **建议级别**：**P3**（设计项，不是 bug）。
- **建议修复**：若将来支持 iPad，先给 `html[data-shell="ios"] .phone` 一个最大内容宽度并居中（如 `max-width: 600px; margin-inline: auto`），再逐页设计宽布局。**规模：S（临时居中）/ L（真正的 iPad 布局）**。

### F-08 · 键盘通知没有区分「本 App 的键盘」，也没考虑 iPad 浮动/分离键盘

- **区域**：键盘避让
- **看到了什么** [读代码]：`LittleDaysKeyboard.changed(_:)` 不检查 `UIResponder.keyboardIsLocalUserInfoKey`；只要键盘框的顶端在 web view 内就当作「键盘从这里开始」。iPad 的浮动小键盘、分离键盘会在屏幕中间给出一个小框，页面会把下面整片区域都当成被键盘占用。页面里的估计算法用 `screen.height / screen.width`（整块屏幕，不是窗口）和 `innerHeight >= min(screen)` 判断竖屏——在 iPad 窗口里不对，但它只对 iPhone UA 生效，iPad 上不会走到。另：iPad 接触控板时 `(pointer: coarse)` 为假，`app.js` 约 22582 行等几处「触屏才做」的键盘处理会关掉。
- **技能依据**：safe-area-task Rule 10、Rule 11（不要读全局屏幕状态，读自己这个视图的）；uiscreen-task（`screen` 是共享状态）。
- **对现有 iPhone 使用的影响**：无（iPhone 只有一个窗口、键盘总在底部、屏幕 = 窗口）。
- **建议级别**：**P3**。
- **建议修复**：外壳只在 `keyboardIsLocalUserInfoKey == true` 且键盘框贴着 web view 底边时才传值，否则传 0；页面估计值改用 `innerWidth/innerHeight`。**规模：S**。

### F-09 · Studio 画布 / 首页等在窗口拖动时不重新适配（同 F-05）

- 将来 iPad 窗口拖动大小时 F-05 必然出现（[浏览器] 已复现）。级别和修复同 F-05，不重复立项。

### F-10 · 生成的 Info.plist 允许多窗口，但外壳的原生桥接都是单例，第二个窗口会抢走第一个

- **区域**：场景设置 / 多窗口 / 数据完整性
- **看到了什么**：
  - [模拟器构建产物] `UIApplicationSupportsMultipleScenes = true`（由 `INFOPLIST_KEY_UIApplicationSceneManifest_Generation = YES` 自动生成，工程里没有显式写）。
  - [读代码] `LittleDaysPrivacy.shared`、`LittleDaysPhotoPicker.shared.webView`、`LittleDaysPhotoSaver.shared.webView`、`LittleDaysICloudBackup.shared.webView`、`LittleDaysReminders.shared.webView`、`LittleDaysSaveOnLeave.shared` 都只记住**最后创建的那个** web view；`LittleDaysSaveOnLeave` 听的是 App 级的 `UIApplication.willResignActive / didEnterBackground`，不是每个场景的。两个窗口共用同一份 LocalStorage / IndexedDB。
  - 如果出现第二个窗口：第一个窗口里选的照片、iCloud 备份结果会送到第二个窗口；离开 App 时只保存第二个窗口的编辑；两个窗口同时编辑同一天的页面会互相覆盖（后写的赢）。
- **技能依据**：scene-lifecycle-task「系统按场景而不是按 App 分发前后台」；app-resizability 总则 11「不要走全局状态」；safe-area-task Rule 11「同一进程的两个场景在同一时刻几何不同，没有全局答案」。
- **对现有 iPhone 使用的影响**：**iPhone 上不会出现第二个窗口**，本次在 iPad 兼容窗口里也没有看到「新建窗口」入口（未专门测试）。所以现在无影响。
- **建议级别**：**P1（仅将来 iPad 多窗口；一旦出现就是数据完整性风险）**；对当前版本 **P3 观察**。
- **建议修复**：在决定支持 iPad 之前，先显式设置 `UIApplicationSupportsMultipleScenes = NO`（这是工程设置修改，**本版不改**，需要 Founder 决定），或者把桥接改成每个场景一份、并给编辑加跨窗口锁。**规模：S（关掉多窗口）/ L（真正支持多窗口）**。

### F-11 · iPad 方向声明缺 3 个方向（先决检查结果）

- **区域**：Info.plist / 方向
- **看到了什么** [读代码]：iPad 沿用 `UISupportedInterfaceOrientations = Portrait`，缺 PortraitUpsideDown、LandscapeLeft、LandscapeRight；没有 `~ipad` 键。
- **技能依据**：app-resizability Prerequisites「iPad 声明应列出全部四个方向」。
- **对现有 iPhone 使用的影响**：无（iPhone 竖屏锁定是正常的）。
- **建议级别**：**P3**（将来加入 iPad 设备族时一并处理）。
- **建议修复**：将来加 `INFOPLIST_KEY_UISupportedInterfaceOrientations_iPad` 四个方向，并配合 F-05/F-07。**规模：S（键）+ 依赖 F-05/F-07**。**本版不改**。

## 4. 检查过、没有问题的地方

- 普通 iPhone（iPhone 18 Pro）上：状态栏、底部导航（高度 71 + 底部安全区）、Studio、写一句、阅读器的上下安全区都正确 [模拟器]。
- 外壳没有使用 `UIScreen.main`、`interfaceOrientation`、`userInterfaceIdiom`、`statusBarOrientation`、`keyWindow` 等过时共享状态 API；弹出原生面板用的是 `webView.window?.rootViewController`（就近取，符合技能原则 1）[读代码]。
- `scrollView.contentInsetAdjustmentBehavior = .never` + `viewport-fit=cover`：对网页外壳是常见且正确的组合（安全区交给 CSS `env()`）。技能把 `.never` 列为检测项，这里保留它是对的，前提是 CSS 处理全部四边（见 F-01）。
- 阅读器页面用容器查询单位适配尺寸，会随容器变化重算 [读代码]。
- 启动屏、场景生命周期满足 iOS 27 要求 [读代码 + 构建产物]。

## 5. 建议优先级小结

| ID | 区域 | 影响范围 | 建议级别 | 规模 |
|---|---|---|---|---|
| F-01 | Duo 外屏右侧竖栏盖住设置/完成/内容 | iPhone Duo | P2（有 Duo 内测者则 P1） | S 改 + M 回归 |
| F-02 | 页面条 30×38、完成高 36、B I U S 30×34 等 | 所有 iPhone | P2 / P3 | S 改 + M 回归 |
| F-05 | Studio 纸张高度不随窗口变化 | Duo 姿态切换、将来 iPad | P2 | S |
| F-03 | 键盘避让（观察项） | 所有 iPhone | P3 | — |
| F-10 | 允许多窗口但桥接是单例 | 将来 iPad | P1（将来）/ P3（现在） | S 关多窗口（需 Founder 决定，本版不改） |
| F-06 | iPad 窗口按钮盖住返回键 | iPad 上装 iPhone 版 | P2（将来） | M |
| F-07 | 宽窗口整页拉伸 | 将来 iPad | P3 | S / L |
| F-08 | 键盘通知不区分本地/浮动键盘 | 将来 iPad | P3 | S |
| F-11 | iPad 方向声明缺 3 个 | 将来 iPad | P3 | S |

**没有发现 P0。** 普通 iPhone 用户最值得在本轮考虑的是 F-02（触控目标）；F-01 / F-05 只在 iPhone Duo 上出现。

## 6. 未完成 / 下一步

- iPhone Duo **展开（内屏）、半开、姿态来回切换**没有测：需要 Founder 在桌面 App 的模拟器面板里授权 “iPhone Duo (iOS 27.2)” 后重跑（合上 → 展开时 F-05 预计会复现）。
- 键盘弹出状态下的文字工具条触控尺寸和位置没有在模拟器里实测。
- 全部结论都需要真机确认后才能标 Verified；本文件不改变任何 CAP 状态。
- 本次在 iPhone 18 Pro、iPhone Duo、iPad mini 三台模拟器上各留下一份合成的本地账号和一页「今天在公园散步…Synthetic test line」草稿/页面（没有删除，以免误删这些模拟器上原有的数据）。
