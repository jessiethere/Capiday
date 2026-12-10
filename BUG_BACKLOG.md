# Capiday Bug Backlog

> 建立于 2026-11-15，用于 TestFlight 内测阶段。Founder 负责发现问题、收集反馈、决定优先级，开发按本文件的流程进行。
> 发布计划和发布前检查见 [BETA_RELEASE_PLAN.md](BETA_RELEASE_PLAN.md)。每次变更同时记在 `agent.md`（详细）和 `README.md`（摘要）。
> 规则：**不虚构信息，不知道的写 TBD**；**代码改了不等于问题解决**，只有通过对应验证（通常是真实 iPhone 上按复现步骤确认）才能标记 Verified。

## 1. 优先级（Severity）

| 级别 | 含义 | 举例 | 处理 |
|---|---|---|---|
| **P0 · Critical** | 数据或安全出事 | 日记或媒体丢失；恢复备份造成破坏；严重隐私或安全问题 | 立即处理，必要时暂停扩大内测 |
| **P1 · High** | 核心功能坏了 | 保存失败；主要功能完全不能用；频繁崩溃 | 优先修，尽快出新 Build |
| **P2 · Medium** | 明显影响体验，但有办法绕过 | 键盘遮挡输入区；字体面板遮挡预览；录音首次播放延迟（已排除更严重根因时） | 下一轮 Beta 修 |
| **P3 · Low** | 细节 | 视觉间距、文案、非关键动画 | 放进后续优化 |

优先级要按**实际影响、复现频率、数据风险**随时调整：例如一个 P2 查出会让用户误以为已备份、实际没有，就升到 P1 或 P0。调整时在该条目里写明原因和日期。

## 2. 状态（Status）

| 状态 | 什么时候用 |
|---|---|
| **New** | 刚记录，还没分析 |
| **Triaged** | 已确认是问题，定了优先级和目标版本，等 Founder 批准修复 |
| **In Progress** | Founder 已批准，正在修 |
| **Fixed** | 修复已进代码，自动化 / 模拟器测试通过（写作「Fixed — Pending Device Verification」）。**还没有在真机上确认**；如果还没有进 TestFlight 构建，Target Build 写「下一个构建（未上传）」 |
| **Verified** | 在 Target Build 的真实 iPhone 上，按复现步骤确认问题不再出现（写明谁、哪台设备、哪个 Build、哪天） |
| **Closed** | 已 Verified 并随版本发出；或确认不修 / 重复 / 无法复现（写明原因） |

一个 Fixed 的问题在真机上仍然出现时，状态退回 **Triaged**，在 Verification 里记下这次结果，不新建条目。

**验证层级**（2026-12-04 Founder 要求，每个 Fixed 条目都分开写，不合并成一句「已测试」）：

| 标记 | 含义 |
|---|---|
| **Browser Tested** | 浏览器自动化测试通过（Chromium 模拟 iPhone 尺寸 / 触摸 / 假麦克风），不是 iPhone |
| **Simulator Tested** | Xcode iOS 模拟器里、iOS 外壳加载同一份网页，按复现步骤走过 |
| **Real Device Tested** | 真实 iPhone 上、对应 TestFlight 构建里按复现步骤确认（写谁、哪台、哪个 Build、哪天）——只有这一项能让状态变成 Verified |
| **Pending Verification** | 上面任何一项还没做；真机没做时一律写这个，不写「通过」 |

## 3. 反馈处理流程（Founder 说「记录一个 Bug」时）

1. **先查重**：在下面的总表和条目里找相同或相关的问题。相同就在原条目补充证据和日期；相关就新建并互相引用。
2. 没有相同的，**新建 ID**（顺延编号，编号不复用）：
   - Bug（原本应该能用、但出错或体验受损）用 **CAP-001、CAP-002……**；
   - 功能改进（Enhancement，现在没有、希望增加或改进）用 **CAP-E001、CAP-E002……**，记在第 5 节之后的「功能改进」部分，同样有级别、状态和目标版本。
3. **分析影响和严重程度**：是否涉及数据丢失、隐私，影响多少人、多频繁，有没有绕过办法。
4. **写复现步骤和可能原因**（可能原因写成「推测」，确认后才写进 Root Cause）。
5. **提出修复建议和目标版本**。
6. **更新本文件**（条目 + 总表），并在 `agent.md` / `README.md` 记日志，提交推送。
7. **默认不改代码**。只有 Founder 明确说「开始修复」「修复 CAP-XXX」或批准一批修复时，才进入开发（状态 → In Progress）。

**例外**：发现 P0 或重大数据安全风险时，立即报告，建议暂停相关测试，并说明打算怎么做；仍然等 Founder 同意后再动手（除非只是停止一项正在进行的危险操作）。

## 4. 总表

| ID | 标题 | 级别 | 状态 | 发现于 | 目标 Build |
|---|---|---|---|---|---|
| [CAP-001](#cap-001) | 录音首次播放延迟（约 7 秒） | P2 | Fixed | TBD | 0.2.0 (4) |
| [CAP-002](#cap-002) | 标题编辑时键盘遮挡输入区 | P2 | Fixed — Pending Device Verification | TBD | 0.2.0 (4)；V10.70 加强，下一个构建（未上传） |
| [CAP-003](#cap-003) | 字体编辑面板遮挡正在编辑的页面 | P2 | Fixed — Pending Device Verification | TBD | 下一个构建（未上传，V10.70） |
| [CAP-004](#cap-004) | 备份流程不够直观 | P2 | Fixed | TBD | 0.2.0 (4) |
| [CAP-005](#cap-005) | 恢复备份缺少引导 | P2 | Fixed | TBD | 0.2.0 (4) |
| [CAP-006](#cap-006) | 新加的文字框要先打字才能移动 | P2 | Fixed | 固定链接 V10.68 | 0.2.0 (4) |
| [CAP-007](#cap-007) | 「只写几句话」的标题和正文不能移动 | P2 | Fixed | 固定链接 V10.68 | 0.2.0 (4) |
| [CAP-008](#cap-008) | Captain 起名后按回车键盘不收起 | P3 | Fixed | 固定链接 V10.68 | 0.2.0 (4) |
| [CAP-009](#cap-009) | 打字时字体工具条被键盘挡住 | P2 | Fixed | 固定链接 V10.68 | 0.2.0 (4) |
| [CAP-010](#cap-010) | 新建手帐本弹窗顶部离状态栏太近（Safe Area） | P2 | Fixed — Pending Device Verification | TBD | 下一个构建（未上传，V10.70） |
| [CAP-011](#cap-011) | 「查看更多封面」关闭键盘后弹窗布局 / 滚动异常 | P2 | Fixed — Pending Device Verification | TBD | 下一个构建（未上传，V10.70） |
| [CAP-012](#cap-012) | 「写字 · 改字体」打字时面板下半部被截断；2026-11-19 真机再次出现：打字时输入框在键盘下面、预览大图没收起 | P2 | **Fixed — Pending Device Verification**（V10.95：量不到键盘时也按键盘弹起排版） | 0.2.0 (4)（推断）；2026-11-19 复现，构建 TBD | 下一个构建 0.2.0 (7)（未上传）；在线链接 V10.95 |
| [CAP-013](#cap-013) | 改字体时「换照片 / 写文字 / 换个排版 / 保存」浮在页面中间 | P2 | Fixed — Pending Device Verification | 0.2.0 (4)（推断） | 下一个构建（未上传，V10.70） |
| [CAP-014](#cap-014) | 双击文字元素无法进入编辑 | P2 | Fixed — Pending Device Verification | 0.2.0 (4)（推断） | 下一个构建（未上传，V10.71） |
| [CAP-015](#cap-015) | 弹层里的主按钮（保存、创建）字号比「取消」小很多 | P3 | Fixed — Pending Device Verification | 0.2.0 (4)（推断） | 下一个构建（未上传，V10.71） |
| [CAP-016](#cap-016) | My Books「写一页」没有正确关联目标手帐；新手帐「记录新的一页」显示别的手帐的页 | **P0**（2026-11-15 由 P1 升级） | Fixed — Pending Device Verification | 0.2.0 (4)（推断） | 下一个构建（未上传，V10.72 + V10.76） |
| [CAP-017](#cap-017) | 长书名显示不完整：封面模板、书架卡片、书本页（Long Title / Cover Typography） | P2 | Fixed — Pending Device Verification | 0.2.0 (4)（推断） | 下一个构建（未上传，V10.73 + V10.75） |
| [CAP-018](#cap-018) | 封面不一致：选择页 / 大预览 / 创建后的示例照片不同（Cover Consistency） | **P1** | Fixed — Pending Device Verification | 0.2.0 (4)（推断） | 下一个构建（未上传，V10.73 + V10.74） |
| [CAP-019](#cap-019) | 新建手帐的中文封面标题默认用黑体（Founder 决定） | P2 | Fixed — Pending Device Verification | 2026-11-15 | 下一个构建（未上传，V10.73） |
| [CAP-020](#cap-020) | 书架书脊：中文标点竖排异常、长书名截断不完整（与 CAP-017 关联） | P2 | Fixed — Pending Device Verification | 0.2.0 (4)（推断） | 下一个构建（未上传，V10.75） |
| [CAP-021](#cap-021) | 首页「我的手帐」不按书架顺序，而是显示最近写过的一本 | P1 | Fixed — Pending Device Verification | 0.2.0 (4)（推断） | 0.2.0 (5)（V10.77） |
| [CAP-022](#cap-022) | 首页「X 月 X 日更新」晚上提前一天（用了 UTC 日期） | P1 | Fixed — Pending Device Verification | 0.2.0 (4)（推断） | 0.2.0 (5)（V10.77） |
| [CAP-023](#cap-023) | 删除「我的手帐」后，新的一天写进一本不存在的书 | P1 | Fixed — Pending Device Verification | 代码审查发现 | 0.2.0 (5)（V10.77） |
| [CAP-024](#cap-024) | 书本页写着「1 天 · 1 页」，列表却是空的（草稿里的一天没列出） | P1 | Fixed — Pending Device Verification | 代码审查发现 | 0.2.0 (5)（V10.77） |
| [CAP-025](#cap-025) | 书架「···」先给「删除」，确认后又拒绝 | P2 | Fixed — Pending Device Verification | 代码审查发现 | 0.2.0 (5)（V10.77） |
| [CAP-026](#cap-026) | 从书架「···」编辑后旧弹层不关；从阅读器封面编辑后离开阅读器 | P2 | Fixed — Pending Device Verification | 代码审查发现 | 0.2.0 (5)（V10.77） |
| [CAP-027](#cap-027) | 按标签筛选时「往前放 / 往后放」看起来没反应 | P2 | Fixed — Pending Device Verification | 代码审查发现 | 0.2.0 (5)（V10.77） |
| [CAP-028](#cap-028) | 小屏底部弹层里的输入框贴着键盘（Captain 起名字，375×667） | P3 | Fixed — Pending Device Verification | 回归测试发现 | 0.2.0 (5)（V10.77） |
| [CAP-029](#cap-029) | 首页「照片手帐」没有问放进哪本，编辑器里「放进」已替人选好 | P1 | Fixed — Pending Device Verification | 2026-11-18 | 下一个构建（V10.79） |
| [CAP-030](#cap-030) | 「换个页面背景」难找；点页面空白处弹出「写字 · 改字体」 | P2 | Fixed — Pending Device Verification | 2026-11-18 | 下一个构建（V10.79） |
| [CAP-031](#cap-031) | 弹窗里「取消」的字比主按钮小很多（删除空书等确认框；CAP-015 只修了主按钮） | P3 | Confirmed — 等 Founder 决定是否修复 | 2026-11-18 | TBD（建议下一个构建） |
| [CAP-032](#cap-032) | 「编辑图片」顶部「跳过 / 编辑图片 / 完成」顶到状态栏里（反复出现的安全区问题） | P1 | Fixed — Pending Device Verification | 2026-11-18（IMG_9566） | 下一个构建（V10.81） |
| [CAP-033](#cap-033) | 工作室里选中照片后没有「配文」入口（照片配文只在「今天的故事」里能写） | P2 | Fixed — Pending Device Verification | 2026-11-18（IMG_9567） | 下一个构建（V10.81） |
| [CAP-034](#cap-034) | 「从相册选择」弹出英文的 Photo Library / Take Photo / Choose Files 菜单，多点一步 | P2 | Fixed — Pending Device Verification | 2026-11-18（IMG_9564 / 9565） | 下一个构建（V10.81） |
| [CAP-035](#cap-035) | 「编辑图片 · 文字」里打完字直接点「完成」，第一下没反应 | P2 | Fixed — Pending Device Verification | 回归测试发现（V10.81） | 下一个构建（V10.81） |
| [CAP-036](#cap-036) | 「把这一页存成图片」打开分享面板（和「分享这一页」重复），面板里还没有「存储图像」 | P2 | Fixed — Pending Device Verification | 2026-11-18（Founder 真机） | 下一个构建（V10.82） |
| [CAP-037](#cap-037) | 书架显示「0 天 · 0 页」的手帐删不掉（「这本书还连着 1 天的记录……暂时不能删除」） | P1 | Fixed — Pending Device Verification | 2026-12-03（Founder 真机截图「看看」） | 下一个构建 0.3.0 (10)（未上传，V10.105） |
| [CAP-038](#cap-038) | 「今天怎么记 / 工作室」从相册选 Live Photo 时，动态没有一起导入（只有「分享与创作」会带动态） | P2 | Fixed — Pending Device Verification | 2026-12-03（V10.106 模拟器核对时发现） | 下一个构建 0.3.0 (10)（未上传，V10.106） |
| [CAP-039](#cap-039) | 「写一句 / 自己写」页打字不顺：键盘弹起后「保存 / 到手帐工作室里继续」那一栏停在屏幕中间，盖住「说一句」「加照片」，下面的内容在栏和键盘之间露出来；每打一个字页面都在动 | P2 | Fixed — Pending Device Verification | 2026-12-04（Founder 真机截图，英文 Write freely；模拟器已复现） | 下一个构建 0.3.0 (10)（未上传，V10.108） |
| [CAP-040](#cap-040) | 从「每日一问」进入时，问题被自动加进已有的旧草稿（Founder 不接受） | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.108 交付报告「未改的小问题」，Founder 要求修） | 下一个构建 0.3.0 (10)（未上传，V10.109） |
| [CAP-041](#cap-041) | 首页看不到没写完的草稿，也没有地方管理多份草稿 | P2 | Fixed — Pending Device Verification | 2026-12-04（同上） | 下一个构建 0.3.0 (10)（未上传，V10.109） |
| [CAP-042](#cap-042) | 录音状态不完整：准备 / 处理中没有提示，录音时「保存」只弹提示、按钮没变灰；离开页面会丢掉刚录完的一段 | P2 | Fixed — Pending Device Verification | 2026-12-04（同上；客户视角走查） | 下一个构建 0.3.0 (10)（未上传，V10.109） |
| [CAP-043](#cap-043) | 提示条（Toast）遮挡标题 / 返回 / 保存，打开弹层时提示条被挡在弹层后面 | P2 | Fixed — Pending Device Verification | 2026-12-04（同上；全局检查） | 下一个构建 0.3.0 (10)（未上传，V10.109） |
| [CAP-044](#cap-044) | 自动测试 v111（阅读器里改标题）在 Mac 上一直失败；完整回归里另有 8 个同类（v51 / v52 / v53 / v107 / v112 / v152 / v154 / v180） | P3 | Closed — 测试脚本问题，不是产品 Bug（V10.109 已改测试） | 2026-12-04（V10.108 回归） | —（不涉及构建） |
| [CAP-045](#cap-045) | 检查日期时看不出是哪段视频：固定链接里视频页没有封面（管理页面空白纸、阅读器黑块） | P2 | Fixed — Pending Device Verification | 2026-12-04（Founder 截图） | 0.3.0 (12)（V10.111） |
| [CAP-046](#cap-046) | 写一句 / 每日一问像表单或聊天：页面里有缩小预览、打字时会重画，三个并列按钮，虚线 pill | P1 | Fixed — Pending Device Verification | 2026-12-04（V10.110 设计审查） | 下一个构建（V10.110） |
| [CAP-047](#cap-047) | 主按钮有两种绿，浅的那种配白字对比度约 3.4:1 | P1 | Fixed — Pending Device Verification | 2026-12-04（V10.110 设计审查） | 下一个构建（V10.110） |
| [CAP-048](#cap-048) | 写一句返回时直接留成草稿没有选择；继续写旧草稿时「不要了」会把整份旧草稿删掉 | P1 | Fixed — Pending Device Verification | 2026-12-04（V10.110 设计审查） | 下一个构建（V10.110） |
| [CAP-049](#cap-049) | 图标混用 emoji 和符号（✎ ☰ ✦ ⇆ ↺ ◎ ↗ Aa） | P2 | Fixed — Pending Device Verification（V10.111 补完快速结果栏、录音、音乐、墙上便签；Labs 页面低优先级未改） | 2026-12-04（V10.110 设计审查） | 下一个构建（V10.110） |
| [CAP-050](#cap-050) | 角色名混用「Little Keeper / 小管家」和 Captain | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.110 设计审查） | 下一个构建（V10.110） |
| [CAP-051](#cap-051) | 日历这一天有两个同样醒目的「编辑」；标题和纸上的字重复显示 | P2 | Fixed — Pending Device Verification（V10.111：标题重复、单页不写第 01 页、「编辑这一天」） | 2026-12-04（V10.110 设计审查） | 下一个构建（V10.110） |
| [CAP-052](#cap-052) | 阅读器「更多」分组之间有两条线和一段空白；「12月4日 的小日子」多了空格；书架提示太粗 | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.110 设计审查） | 下一个构建（V10.110） |
| [CAP-055](#cap-055) | 书架：空书书脊「NO.00」；标题栏「＋」和书架上的虚线「＋」重复 | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.110 设计审查） | 0.3.0 (12)（V10.111） |
| [CAP-056](#cap-056) | 抽出的书卡片上「往前放 / 放回书架 / 往后放」三个按钮太抢眼 | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.110 设计审查） | 0.3.0 (12)（V10.111） |
| [CAP-057](#cap-057) | 设置里有普通用户用不到的项（测试记录、AI 占位、实验室、示例内容），备份说明太长 | P2 | Fixed — Pending Device Verification（四个部分；内部开发另放） | 2026-12-04（V10.110 设计审查） | 0.3.0 (12)（V10.111） |
| [CAP-058](#cap-058) | 中文界面里有英文品牌标语 | P3 | Keep（品牌文字；可以按需加中文版） | 2026-12-04（V10.110 设计审查） | — |
| [CAP-059](#cap-059-062) | 英文日历「这一天」写「1 pages · 1 photos」 | P3 | Fixed — Pending Device Verification | 2026-12-04（V10.111 走查） | 0.3.0 (12)（V10.111） |
| [CAP-060](#cap-059-062) | iPhone SE 写一句：键盘打开后问题被滚出去一半 | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.110 记录，V10.111 修） | 0.3.0 (12)（V10.111） |
| [CAP-061](#cap-059-062) | 弹层打开时 ×、取消 上带一圈聚焦描边（手机上） | P3 | Fixed — Pending Device Verification | 2026-12-04（V10.110 记录，V10.111 修） | 0.3.0 (12)（V10.111） |
| [CAP-062](#cap-059-062) | 「快速结果栏」页面已经没有入口（`quickPlaced()` 没有调用者） | P3 | Needs Founder Decision（删除属于功能删除，未动） | 2026-12-04（V10.111 走查） | — |
| [CAP-063](#cap-063) | 整本书风格：换边框 / 字体 / 装饰后预览不变；有的页其实不会被改，却写「将更新 22 页」 | P1（Founder 2026-12-04 升级） | Fixed — Pending Device Verification | 2026-12-04（0.3.0 (12) 真机，Founder 截图） | 0.3.0 (13)（V10.112）；第 3 轮重开（页数说法） → V10.116 — Pending QA |
| [CAP-064](#cap-064) | 页面管理（管理页面）打开时，左上角「取消」带一圈聚焦框（CAP-061 漏了这一处） | P3 | Fixed — Pending Device Verification | 2026-12-04（0.3.0 (12) 真机，Founder 截图） | 0.3.0 (13)（V10.112） |
| [CAP-065](#cap-065-073) | 长日记在页面上被截断、看不出后面还有字；写一句写长了只存一页 | P1 | Reopened → Fixed again (V10.115) — Pending QA + Pending Device Verification | 2026-12-04（V10.113 四位模拟用户试用） | 下一个构建（V10.113，未上传） |
| [CAP-066](#cap-065-073) | 回忆书里没有拍摄时间的照片混进别的页，日期是猜的却看不出来 | P1 | Fixed — Pending Device Verification | 2026-12-04（V10.113 四位模拟用户试用） | 下一个构建（V10.113，未上传） |
| [CAP-067](#cap-065-073) | 自定义顺序时新加 / 改了日期的页跑到最后；按拍摄时间整理把改过日期的页排到最后 | P1 | Reopened → Fixed again (V10.115) — Pending QA + Pending Device Verification | 2026-12-04（V10.113 四位模拟用户试用） | 下一个构建（V10.113，未上传）；第 3 轮重开（自定义顺序里改日期 / 恢复的页） → V10.116 — Pending QA |
| [CAP-068](#cap-065-073) | 补记 / 加页后什么都没写，留下空白页 | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.113 四位模拟用户试用） | 下一个构建（V10.113，未上传） |
| [CAP-069](#cap-065-073) | 标题里按回车会换行 | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.113 四位模拟用户试用） | 下一个构建（V10.113，未上传） |
| [CAP-070](#cap-065-073) | 整本书风格选完一项后弹层跳回顶部，看起来「选了不生效」；日期标签例子写今天 | P1 | Reopened（日期标签例子，P3）→ 第 3 轮复现 | 2026-12-04（V10.113 四位模拟用户试用） | 下一个构建（V10.113，未上传） |
| [CAP-071](#cap-065-073) | 写一句加照片后再打开有时「照片读取不到」 | P1 | Fixed — Pending Device Verification | 2026-12-04（V10.113 四位模拟用户试用） | 下一个构建（V10.113，未上传） |
| [CAP-072](#cap-065-073) | 阅读器里点照片直接看大图，点不出工具栏 | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.113 四位模拟用户试用） | 下一个构建（V10.113，未上传） |
| [CAP-073](#cap-065-073) | 回忆书封面写今天的月份；分享的日期范围从第一页算 | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.113 四位模拟用户试用） | 下一个构建（V10.113，未上传） |
| [CAP-074](#cap-065-073) | 格式条挡住正在写的那一行（陈阿姨） | P2 | Needs Device Repro（浏览器里没有键盘，要真机看） | 2026-12-04（V10.113 四位模拟用户试用） | — |
| [CAP-075](#cap-065-073) | i18n 里 `reader.hint` 重复两条；「手帐 / 手账」写法不一致 | P3 | Open | 2026-12-04（V10.113 四位模拟用户试用） | — |
| [CAP-076](#cap-076) | 「今天怎么记？」英文界面「Or」一行：Take Photo / Free layout 的字跑出按钮（宽屏 iPhone） | P2 | Fixed — Pending Device Verification | 2026-12-04（Founder 真机截图，0.3.0 (13)） | 下一个构建（V10.114） |
| [CAP-077](#cap-r2) | 导出 PDF 后一直「媒体正在保存…」，App 像卡住；刷新时弹「离开页面」 | P1 | Fixed — Pending QA（第 3 轮复验）+ Pending Device Verification（系统分享面板） | 2026-12-04（第 2 轮，小鹿 X1、周先生 Z2） | 下一个构建（V10.115）；第 3 轮继续（先显示已做好） → V10.116 — Pending QA |
| [CAP-078](#cap-r2) | 「接到下一页」再接一次时，多出来的字另起新页，不接进已有的下一页 | P1 | Fixed — Pending QA | 2026-12-04（第 2 轮，林夏 L2 一部分） | 下一个构建（V10.115）；第 3 轮继续（一次排完整条链） → V10.116 — Pending QA |
| [CAP-079](#cap-r2) | 工作室「页面信息」改日期后，这一页从书里消失（像丢了） | P1 | Fixed — Pending QA | 2026-12-04（第 2 轮，周先生 Z1） | 下一个构建（V10.115）；第 3 轮继续（封面位改日期 = 整天移动） → V10.116 — Pending QA |
| [CAP-080](#cap-r2) | 强制退出后，最近写下的内容和刚完成的页没了 | **P0 候选** | Fixed（代码层）— **Needs Device Repro / Pending Device Verification** | 2026-12-04（第 2 轮，QA 真机项 1） | 下一个构建（V10.115） |
| [CAP-081](#cap-r2) | 工作室里没点「完成」的修改看不到：不在草稿列表、搜不到、「继续编辑」打开第 1 页 | P1 | Fixed — Pending QA | 2026-12-04（第 2 轮，林夏 L1/L8、小鹿 X3、陈阿姨 C1、QA Q12） | 下一个构建（V10.115） |
| [CAP-082](#cap-r2) | 已经分好页的长文，改字或按 A+ 后字冲出纸面，不出现「接到下一页」 | P1 | Fixed — Pending QA | 2026-12-04（第 2 轮，林夏 L2） | 下一个构建（V10.115）；第 3 轮继续 → V10.116 — Pending QA |
| [CAP-083](#cap-r2) | 视频被照片盖住，放到最上面也存不住 | P1 | 部分修复（层级）— Pending QA；视频参与自动排版见 CAP-E015 | 2026-12-04（第 2 轮，小鹿 X2） | 下一个构建（V10.115） |
| [CAP-084](#cap-r2) | 从回忆书「管理页面 → 编辑这一页」再加的新页，存进了「我的手帐」 | P1 | Fixed — Pending QA | 2026-12-04（第 2 轮，QA Q2） | 下一个构建（V10.115） |
| [CAP-085](#cap-r2) | 空的一天，内容写在「封面」位：不能移动 / 复制，顶栏写「封面 · 共 0 页」 | P1 | Fixed — Pending QA（新的一天从第 1 页开始；已有的封面页不迁移） | 2026-12-04（第 2 轮，周先生 Z3、陈阿姨 C2、林夏 L7） | 下一个构建（V10.115） |
| [CAP-086](#cap-r2) | 补记只写字：照片位空着，字只露两行 + 「全文 ›」 | P1 | 部分修复（新的空白日走第 1 页、只写字的页面）— Pending QA；旧页面上的空照片位未清理 | 2026-12-04（第 2 轮，陈阿姨 C1、林夏 L7） | 下一个构建（V10.115） |
| [CAP-087](#cap-r2) | 粘贴 5000 字被悄悄截成 4000 字 | P1 | Fixed — Pending QA（明确提示没放进来的字数） | 2026-12-04（第 2 轮，QA Q9） | 下一个构建（V10.115） |
| [CAP-088](#cap-r2) | 整本书风格不改封面页，也不说明 | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，周先生 Z4） | 下一个构建（V10.115） |
| [CAP-089](#cap-r2) | 长文分页不连贯：每页重复时间、在逗号处断开 | P2 | 部分修复 — Pending QA + Pending Device Verification（真实字体下的页底空白） | 2026-12-04（第 2 轮，林夏 L3、QA Q6、陈阿姨 C8） | 下一个构建（V10.115）；第 3 轮继续（接续页无标题行） → V10.116 — Pending QA |
| [CAP-090](#cap-r2) | 页眉只有「21:19 · EVENING」，没有日期 | P2 | Fixed — Pending QA（集章「今」字是那天文字的第一个字，按设计，不是 Bug） | 2026-12-04（第 2 轮，陈阿姨 C8/C2） | 下一个构建（V10.115） |
| [CAP-091](#cap-r2) | 回忆书设置页底部被挡，点「拼贴」点到「日历」 | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，小鹿 X4） | 下一个构建（V10.115） |
| [CAP-092](#cap-r2) | 「选今天的照片」选了视频，只说「2 张无法读取」 | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，小鹿 X5） | 下一个构建（V10.115） |
| [CAP-093](#cap-r2) | 手绘放到页面上被压扁（约 82%） | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，小鹿 X6） | 下一个构建（V10.115） |
| [CAP-094](#cap-r2) | 字太小、按钮不到 44pt；「恢复」正下方就是「永久删除」 | P2 | 部分修复 — Pending QA | 2026-12-04（第 2 轮，陈阿姨 C3/C4） | 下一个构建（V10.115）；第 3 轮继续（字号 12px） → V10.116 — Pending QA |
| [CAP-095](#cap-r2) | SE 小屏布局一批（断行、遮挡、溢出） | P2 | 部分修复 — Pending QA | 2026-12-04（第 2 轮，周先生 Z6、QA Q11、小鹿 X8） | 下一个构建（V10.115） |
| [CAP-096](#cap-r2) | 新手引导走不完（第 1 步只有「跳过」） | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，陈阿姨 C6） | 下一个构建（V10.115） |
| [CAP-097](#cap-r2) | 首页「创建回忆书」后点返回，到了书架 | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，陈阿姨 C5） | 下一个构建（V10.115）；第 3 轮重开 → V10.116 — Pending QA |
| [CAP-098](#cap-r2) | 第二段录音叠在第一段上、名字一样；时长 0:15 / 0:14 不一致 | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，陈阿姨 C7、小鹿 X8） | 下一个构建（V10.115）；第 3 轮继续（时长取整、多段计数） → V10.116 — Pending QA |
| [CAP-099](#cap-r2) | 长文页单击正文不能打字，要双击 | P2 | Deferred（延后理由见第 2 轮小节） | 2026-12-04（第 2 轮，林夏 L6） | — |
| [CAP-100](#cap-r2) | 楷体正文编辑时行距大、书里变紧 | P2 | Deferred（和 CAP-E012 行距一起做） | 2026-12-04（第 2 轮，林夏 L4） | — |
| [CAP-101](#cap-r2) | 「接到下一页」后撤销是灰的 | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，QA Q5） | 下一个构建（V10.115） |
| [CAP-102](#cap-r2) | 空白随手写页点「完成」变成照片模板 | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，QA Q7） | 下一个构建（V10.115） |
| [CAP-103](#cap-r2) | 整本书风格选一项后下面的选项上移 24–44px | P2 | Fixed — Pending QA + Pending Device Verification（真手指） | 2026-12-04（第 2 轮，QA Q8） | 下一个构建（V10.115） |
| [CAP-104](#cap-r2) | 管理页面「自定义」顺序没点完成就离开，没保存 | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，QA Q13） | 下一个构建（V10.115） |
| [CAP-105](#cap-r2) | 隐私说明和首页「今天」卡片的默认行为不一致 | P2 | 文案已改成和现在的行为一致 — 默认值交 Founder | 2026-12-04（第 2 轮，周先生 Z9） | 下一个构建（V10.115）；第 3 轮继续（文案） → V10.116 — Pending QA |
| [CAP-106](#cap-r2) | 带拍摄时间的视频标「待确认」、放在 10:00 | P2 | Needs Device Repro（合成文件只有 mvhd；真实 iPhone 视频有 creationdate） | 2026-12-04（第 2 轮，小鹿 X7） | — |
| [CAP-107](#cap-r2) | 连点两下「完成」后停在编辑器里 | P2 | Fixed — Pending QA | 2026-12-04（第 2 轮，小鹿 X8） | 下一个构建（V10.115） |
| [CAP-108](#cap-r2) | 英文：1 pages、Move 1 pages 等单复数 | P3 | 部分修复（单复数）— 「Delete forever」、多个 Cancel 延后 | 2026-12-04（第 2 轮，周先生 Z7） | 下一个构建（V10.115） |
| [CAP-109](#cap-r2) | 中文界面里的英文和术语（EVENING、Daily Life…） | P3 | 部分修复（页眉 EVENING 已中文化）— 其余延后 | 2026-12-04（第 2 轮，陈阿姨 C9、周先生 Z8） | — |
| [CAP-110](#cap-r2) | 新装的 App 设置齿轮就有红点 | P3 | Fixed — Pending QA | 2026-12-04（第 2 轮，小鹿 X8、陈阿姨 C9） | 下一个构建（V10.115） |
| [CAP-111](#cap-r2) | 提示条停留太久 | P3 | Deferred | 2026-12-04（第 2 轮，小鹿 X8、陈阿姨 C10） | — |
| [CAP-112](#cap-r2) | 阅读器「返回书本」要点两次 | P3 | Deferred | 2026-12-04（第 2 轮，小鹿 X8） | — |
| [CAP-113](#cap-r2) | 「上次看到」引用整页全文 | P3 | Fixed — Pending QA | 2026-12-04（第 2 轮，林夏 L10、QA Q10） | 下一个构建（V10.115） |
| [CAP-114](#cap-r2) | 管理页面文案和计数小错 | P3 | 部分修复（选择提示）— 其余延后 | 2026-12-04（第 2 轮，周先生 Z10、林夏 L8） | — |
| [CAP-115](#cap-r2) | 图文叠放的小问题（配文盖照片、横图被裁…） | P3 | Deferred | 2026-12-04（第 2 轮，小鹿 X8、林夏 L9） | — |
| [CAP-116](#cap-r2) | 选好照片后点返回直接扔掉，不问 | P3 | Deferred | 2026-12-04（第 2 轮，小鹿 X8） | — |
| [CAP-117](#cap-r2) | 工作室第一次的提示盖在引导卡上 | P3 | Deferred | 2026-12-04（第 2 轮，林夏 L13） | — |
| [CAP-118](#cap-r3) | 打开「首页隐藏今天的内容」后，首页「继续创作」卡片仍整句显示草稿正文 | **P0**（隐私） | Fixed — Pending QA（第 4 轮复验） | 2026-12-05（第 3 轮，陈阿姨 C22） | 下一个构建（V10.116） |
| [CAP-119](#cap-r3) | 整本导出 PDF 悄悄只放最近 60 页，做完才说 | P1 | Fixed — Pending QA + Pending Device Verification（分享面板） | 2026-12-05（第 3 轮，QA Q1、周先生） | 下一个构建（V10.116） |
| [CAP-120](#cap-r3) | 整本书风格比例 4:5 → 9:16 → 4:5 后自由排版的页被不可逆缩小 | P1（是否按 P0 处理交 Founder） | Fixed — Pending QA（新增可选字段 ratioOrigin） | 2026-12-05（第 3 轮，周先生、QA） | 下一个构建（V10.116） |
| [CAP-121](#cap-r3) | 整本书风格只换纸张和字体，没手动排过的页却被整页重排 | P1 | Fixed — Pending QA | 2026-12-05（第 3 轮，周先生） | 下一个构建（V10.116） |
| [CAP-122](#cap-r3) | 搜索最多只列 60 条，没有「更多」 | P1 | Fixed — Pending QA | 2026-12-05（第 3 轮，陈阿姨 C1） | 下一个构建（V10.116） |
| [CAP-123](#cap-r3) | 「全部草稿」里「继续编辑」后草稿面板不关，工作室在面板后面 | P1 | Fixed — Pending QA | 2026-12-05（第 3 轮，林夏 L1） | 下一个构建（V10.116） |
| [CAP-124](#cap-r3) | 回忆书「移到其他日期」默认填上一次的日期；检查日期统一填同一天 | P1 | Fixed — Pending QA | 2026-12-05（第 3 轮，小鹿、QA） | 下一个构建（V10.116） |
| [CAP-125](#cap-r3) | PDF 里的视频页是空白牛皮纸 | P2 | Fixed — Pending QA + Pending Device Verification（真实视频封面） | 2026-12-05（第 3 轮，小鹿 X2） | 下一个构建（V10.116） |
| [CAP-126](#cap-r3) | 「自己写」的长文被存成页名：顶栏、日历、搜索显示 500 字粗体 | P2 | 部分修复（显示短名，title 不改）— 行距统一延后，交 Founder | 2026-12-05（第 3 轮，林夏） | 下一个构建（V10.116） |
| [CAP-127](#cap-r3) | 草稿卡片写错书；打开后顶栏写「已保存」 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，林夏、小鹿） | 下一个构建（V10.116） |
| [CAP-128](#cap-r3) | 接成多页的长文，A+ 只改当前一页 | P2 | Fixed — Pending QA + Pending Device Verification（真实字体） | 2026-12-05（第 3 轮，林夏 L3、陈阿姨） | 下一个构建（V10.116） |
| [CAP-129](#cap-r3) | 撤销把几步合成一步，接页撤不回去 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，林夏 L4） | 下一个构建（V10.116） |
| [CAP-130](#cap-r3) | 日历按书筛选不彻底：页数、本月天数、当天卡片都算全部手帐 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，小鹿、周先生） | 下一个构建（V10.116） |
| [CAP-131](#cap-r3) | 新页默认放进空的「我的手帐」 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，陈阿姨、周先生） | 下一个构建（V10.116） |
| [CAP-132](#cap-r3) | 首页「我的手帐」区第一本是空的默认本；「今天的故事」显示第 3 页 | P2 | Needs Founder Decision（和 CAP-021 冲突） | 2026-12-05（第 3 轮，陈阿姨、周先生） | — |
| [CAP-133](#cap-r3) | 管理页面卡片互相压住（视频卡变大、英文小屏第三列被切） | P2 | Deferred → 第 4 轮（和 CAP-095 小屏一起） | 2026-12-05（第 3 轮，周先生、QA） | — |
| [CAP-134](#cap-r3) | 补记点「完成」后书打开在这一篇的第 2 页 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，陈阿姨 C8） | 下一个构建（V10.116） |
| [CAP-135](#cap-r3) | 阅读器工具条隐藏时点左上 / 右上角会翻页 | P2 | Fixed — Pending QA + Pending Device Verification（真手指） | 2026-12-05（第 3 轮，陈阿姨 C9） | 下一个构建（V10.116） |
| [CAP-136](#cap-r3) | 删除确认框「删除」是绿色主按钮，不提 30 天能找回 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，陈阿姨） | 下一个构建（V10.116） |
| [CAP-137](#cap-r3) | 备份 / 媒体检查的说明让人以为照片没备份 | P2 | 部分修复（文案、文件名带时间、大小估算）— Pending Device Verification（persisted、真实照片进备份） | 2026-12-05（第 3 轮，陈阿姨 C20） | 下一个构建（V10.116） |
| [CAP-138](#cap-r3) | 自定义顺序的书：书页列表和阅读器顺序对不上 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，小鹿 X18） | 下一个构建（V10.116） |
| [CAP-139](#cap-r3) | 看不出是哪一天：PDF 没日期、阅读器只写页码、跨年不写年份 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，小鹿、周先生） | 下一个构建（V10.116） |
| [CAP-140](#cap-r3) | 回忆卡片「选择页面」没有全不选、计数不变、列表跳回顶部 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，周先生 Z8） | 下一个构建（V10.116） |
| [CAP-141](#cap-r3) | 贴纸：选中时再加会替换；新贴纸叠在旧位置 | P2 | Fixed — Pending QA | 2026-12-05（第 3 轮，小鹿 X13） | 下一个构建（V10.116） |
| [CAP-142](#cap-r3) | 回忆书做好以后找不到，提示写「放进我的手帐」 | P2 | Fixed — Pending QA（做好直接打开这本书） | 2026-12-05（第 3 轮，小鹿、陈阿姨） | 下一个构建（V10.116） |
| [CAP-143](#cap-r3) | 旧长文页底部字被切半行；「阅读全文」和「全文」两个面板 | P3 | Deferred | 2026-12-05（第 3 轮，林夏） | — |
| [CAP-144](#cap-r3) | 小遮挡：旋转手柄挡页眉、提示条盖按钮 | P3 | Deferred | 2026-12-05（第 3 轮，QA KB5/KB6） | — |
| [CAP-145](#cap-r3) | 工作室两个「完成」；删除紧挨编辑 | P3 | Deferred | 2026-12-05（第 3 轮，QA） | — |
| [CAP-146](#cap-r3) | 选手帐弹层、恢复弹窗读屏读成「Add a picture」 | P3 | Deferred | 2026-12-05（第 3 轮，QA Q13、周先生 Z16） | — |
| [CAP-147](#cap-r3) | 整本书风格面板小问题（撤销提示太快、比例按钮露半截） | P3 | Deferred | 2026-12-05（第 3 轮，周先生） | — |
| [CAP-148](#cap-r3) | 补记的页页眉用了现在的时间 | P3 | Deferred | 2026-12-05（第 3 轮，QA KB4） | — |
| [CAP-149](#cap-r3) | 接进已有页时提示仍写「新的一页」；回忆书「封」缩略图时有时无 | P3 | 部分修复（提示文案）— 缩略图延后 | 2026-12-05（第 3 轮，QA KA6/KA7） | 下一个构建（V10.116） |
| [CAP-150](#cap-r3) | 书脊「NO.414」看不出是页数；分类和书名撞在一起 | P3 | Deferred | 2026-12-05（第 3 轮，小鹿 X21、周先生 Z17） | — |
| [CAP-151](#cap-r3) | 搜索结果点进去是日历那天，不高亮；接续页标题写「一页记录」 | P3 | Deferred | 2026-12-05（第 3 轮，林夏 L15） | — |
| [CAP-152](#cap-r3) | 430 宽书架下半屏空白；日历小花占位不齐 | P3 | Deferred | 2026-12-05（第 3 轮，林夏） | — |
| [CAP-153](#cap-r3) | 同一天两页不按时间排 | P3 | 待查（可能是合成数据写入顺序） | 2026-12-05（第 3 轮，周先生 Z10） | — |

**功能改进（Enhancement）**

| ID | 标题 | 级别 | 状态 | 提出于 | 目标 Build |
|---|---|---|---|---|---|
| [CAP-E001](#cap-e001) | 封面等字体列表增加基础中文宋体、黑体 | P3 | Fixed — Pending Device Verification | 2026-11-15 | 下一个构建（未上传，V10.71） |
| [CAP-E002](#cap-e002) | 字体列表用每种字体本身显示，并实时预览 | P2 | Fixed — Pending Device Verification | 2026-11-15 | 下一个构建（未上传，V10.71） |
| [CAP-E003](#cap-e003) | 杂志类封面的标题也跟随所选字体 | P3 | Fixed — Pending Device Verification | 2026-11-15 | 下一个构建（V10.78） |
| [CAP-E004](#cap-e004) | 阅读器单页导出：PNG / 分享 / PDF（保留整本书 PDF） | P2 | Fixed — Pending Device Verification | 2026-11-15 | 下一个构建（V10.78） |
| [CAP-054](#cap-054) | 设置里的「主题颜色」让 App 品牌颜色不一致 → 归档主题，统一用「温柔」 | P2 | Fixed — Pending Device Verification | 2026-12-04（V10.110 设计审查） | 下一个构建（V10.110） |
| [CAP-E005](#cap-e005) | 页面管理界面精简：↑↓ 每张都有、「1 张照片」和「▢ 1」重复、排序一行四个按钮 | P3 | Done — Pending Device Verification | 2026-12-04（0.3.0 (12) 真机，Founder） | 0.3.0 (13)（V10.112） |
| [CAP-E006](#cap-e006) | 普通手帐也能选页面比例，默认 9:16（现在只有回忆书有，默认已是 9:16） | P2 | Done — Pending Device Verification（Founder 2026-12-04 决定） | 2026-12-04（0.3.0 (12) 真机，Founder） | 0.3.0 (13)（V10.112） |
| [CAP-E007 – E013](#cap-e007) | 模拟用户提出的改进：大字模式、PDF 默认含文字页、回忆书拼贴版式、分享到小红书、写一句加心情天气标签、字体一个列表 + 行距、配文对比度 / 贴纸把手 / 自己写被挡 / 示例页英文 | P2–P3 | Proposed（等 Founder 决定） | 2026-12-04（V10.113 四位模拟用户试用） | — |
| [CAP-E014 – E022](#cap-e014) | 第 2 轮模拟用户提出的改进：视频多选、视频参与自动排版、照片拍摄日不同时问记到哪天、每日一问印在书页、更多贴纸 / 相框入口、长按菜单、两小时内照片同页、简化术语、导出后一键分享 | P2–P3 | Proposed（等 Founder 决定） | 2026-12-04（第 2 轮） | — |
| [CAP-E023 – E028](#cap-e023) | 第 3 轮模拟用户提出的改进：搜索按月 / 按书筛选、日历跳到某年某月、长文自动流到下一页（交 Founder）、书架 / 日历的「最近删除」入口、回忆电影先预览、PDF 按日期分卷 | — | Proposed | 2026-12-05（第 3 轮） | — |

统计（2026-11-15 第八次更新，Books Alpha Stability Review 之后）：
- Bug 28 条：P0 1（CAP-016）· P1 5（CAP-018、021、022、023、024）· P2 19 · P3 3；Fixed 28（CAP-001、004～009 已随 0.2.0 (4) 上传，其余未上传；都还没有真机确认）、Verified 0。
- 功能改进 3 条：CAP-E001、CAP-E002 Fixed — Pending Device Verification；CAP-E003 Triaged（需要 Founder 决定）。

### Alpha Stabilization Sprint 01 · 分类（2026-11-15）

| 分类 | 条目 | 说明 |
|---|---|---|
| **Confirmed Open**（Sprint 开始时） | CAP-014、CAP-015、CAP-E001、CAP-E002 | 本 Sprint 已修，现为 Fixed — Pending Device Verification |
| **Sprint 中加入**（2026-11-15，Founder 授权修复） | CAP-016（P0，V10.76 第二部分）；封面系统 CAP-018（P1）、CAP-017、CAP-019；书架排版 CAP-020（关联 CAP-017） | 已修，Fixed — Pending Device Verification；**两个 P1 的真机验收优先** |
| **Possibly Fixed, Needs Verification** | CAP-001～013 | 代码已修（V10.66–V10.70），自动化 / 模拟器通过，真机未确认；本 Sprint 不重复修 |
| **Duplicate / Related** | Sprint 的 Priority A 七项 = CAP-002、012、003、011、010、013（Bottom Sheet 高度归入 011/012）；CAP-009 ↔ CAP-003；CAP-013 由 CAP-003 的修复引起 | 不新建重复条目 |
| **Requires Founder Clarification** | CAP-001（需要真机「点按到出声」秒数和媒体检查毫秒数）、CAP-E003（杂志封面要不要跟随字体）、CAP-008（App 里键盘 ✓ 是否正常，模拟器测不了） | 见各条目 |

### 根因分组（2026-11-15，避免同一个根因修两次）

最初都是推测。**2026-11-15 V10.70 在模拟器（iPhone 17，iOS 27.2，真实触摸 + 软键盘）里测量，K、S、W 三组已确认**，见 Beta 2 工作流（BETA_RELEASE_PLAN.md）和各条目。

| 分组 | 推测的共同原因 | 条目 | 建议 |
|---|---|---|---|
| **K · 键盘高度**（已确认 · V10.70 已修） | iOS 27 键盘弹出时页面会自己滚；键盘收起时 `--vv-h` / `--kb` 没有在键盘真正收起后再算一次；底部弹层、居中弹窗的高度都依赖这两个值 | CAP-011、CAP-012（已修待验证的相关条目：CAP-002、CAP-009） | 一起修：先在模拟器用软键盘复现，把键盘弹出 / 收起前后的数值记下来，再统一改一处测量逻辑 |
| **S · 安全区**（已确认 · V10.70 已修） | 弹窗和底部弹层没有算 `safe-area-inset-top`；键盘弹出时底部仍留着 `safe-area-inset-bottom`（约 34 pt）的空白 | CAP-010、CAP-012 | 和 K 组同一轮改，同一套截图测试 |
| **W · 写字面板（V10.66）的副作用**（已确认 · V10.70 已修） | 为了让文字能滚到面板上方，给页面加了 `padding-bottom: 60dvh`；底部操作栏是 `position: sticky; bottom: 0`，被这段留白一起「抬」到屏幕中间 | CAP-013（由 CAP-003 的修复引起，推测） | 单独小修，不影响 K / S |
| **F · 字体列表** | 封面字体用原生 `<select>`，只列打包字体 | CAP-E001、CAP-E002 | 一起做 |
| **T · 画布手势** | 双击由 App 自己判断（400 ms、8 px），每次轻点都会重画页面 | CAP-014（推测） | 先在模拟器复现，量出两次抬起的间隔 |

> 说明：CAP-001～005 是 Founder 指定录入的条目。CAP-006～009 是 Founder 2026-11-14 在固定链接上报告、已在 V10.69 修改的问题，为了真机验收不遗漏，一并录入。同一轮里「新文字框默认用黑体加粗」是改动请求，不是 Bug，不记在这里（见 BETA_RELEASE_PLAN.md 的 0.2.0 (4) 改动）。
> 2026-11-15 之前已经修完的问题（例如 0.1.0 (1) 上的手绘无法选中、语音保存后无声、媒体持久化）记录在 `docs/BUGFIX_LOG.md` 和 `agent.md`，不补录为 CAP 条目。

---

## 5. 条目

<a id="cap-001"></a>
### CAP-001 · 录音首次播放延迟（约 7 秒）

- **Title**：录音结束后立即播放，约 7 秒才听到声音；加到手帐页面后第一次播放也延迟。
- **Reported Date**：2026-11-14
- **Source**：Founder
- **Severity**：P2（待根因调查。如果真机上查出是录音丢失、无声或损坏，升级为 P0 / P1）
- **Status**：Fixed —— **真机上的根因没有确认**，模拟器无法复现 7 秒；代码修了所有找到的可能原因，必须真机验证。
- **Affected Build**：TBD（真实 iPhone 上的 TestFlight 构建，构建号当时没有记录；当时可装的是 0.1.0 (1) 或 0.2.0 (3)）
- **Target Build**：0.2.0 (4)
- **Steps to Reproduce**：
  1. 新建一页 → 更多方式 → 声音 → 开始录音，说 3–5 秒 → 停止。
  2. 立刻点面板里录音卡片的 ▶。
  3. 把录音放在页面上，点页面上播放器的 ▶（第一次）。
- **Expected Behavior**：点 ▶ 后约 1 秒内听到声音；真正出声前按钮显示「准备中」，不假装在播放；第二次播放马上出声。
- **Actual Behavior**：约 7 秒后才听到声音（Founder 描述）；页面上第一次播放同样延迟。
- **Evidence**：
  - Founder 文字描述（这次没有收到截图或录屏）。
  - 模拟器测量（iPhone 17，iOS 27.2，`tools/mac/uitest/voice-latency.js`、`voice-app-check.js`）：文件开头静音 0–7 ms；修复前播放器起步 0.1–0.3 s；修复后 App 流程录成 AAC，停止后 0.4 s 出现在页面，第一次播放 1.0 s、第二次 0.25 s。
  - 真机日志：0.2.0 (4) 起，设置 → 媒体检查 → 最近的媒体记录会有 `media_play` 的 playing / moving 毫秒数。TBD。
- **Root Cause**：**真机未确认**。已排除：文件开头是静音（模拟器测量）。代码里找到并已处理的可能原因（`docs/BUGFIX_LOG.md` V10.66）：
  1. 录成 WebM/Opus，iPhone 上走 WebKit 自己的 WebM 播放器，保存后时长丢失；
  2. 默认打开回声消除，Apple 的语音处理会压低声音或改走听筒，结束后还持续一段时间；
  3. 保存要等最长 6 秒的波形解码；
  4. 播放器在「请求播放」时就显示「正在播放」。
- **Fix Summary**（V10.66，`Public/app.js`、`Public/js/voice-skin.mjs`、`Public/js/canvas.mjs`）：Apple WebKit 上录 AAC/MP4；不开回声消除；录完立刻上页面，波形之后补上；`preload="auto"`；播放器以时间真正前进为准显示「准备中 → 正在播放」；记录起步毫秒数。已有录音不改动。
- **Verification**：
  - 自动化：`tests/v162-browser.cjs`、`v162-voice-format.test.mjs` 通过（Chromium，不等于 iPhone）。
  - 模拟器：见 Evidence（模拟器麦克风，不等于真机）。
  - 真机：**TBD**。固定链接在 Claude App 里不能录音，必须用 0.2.0 (4)。请记下「点按到听到声音」的秒数和媒体检查里的 moving 毫秒数。
  - **Sprint 01 复查（2026-11-15，V10.71 代码，模拟器，没有改代码）**：
    - 文件开头静音：0 ms（AAC），已排除。
    - 文件写入时机：停止后 0.4 s 出现在页面上，播放用的是内存里的文件，不等存储写完。
    - 播放器加载：读到时长 0.35–0.48 s。
    - WKWebView Bridge：播放不经过外壳（WebKit 自己的播放器），不涉及。
    - AudioSession：录音时是 play-and-record，之后切回 playback。App 里第一次播放 playing 1.18 s、moving 1.43 s，第二次 0.25 s。第一次多出的约 1 s，**推测**是录音后音频会话切换的预热（未确认）。
    - 7 秒在模拟器上无法复现。需要 Founder 用 0.2.0 (4) 实测：点按到听到声音的秒数，以及设置 → 媒体检查里 `media_play` 的 first / again 毫秒数。没有新证据之前，不做没有依据的改动。

<a id="cap-002"></a>
### CAP-002 · 标题编辑时键盘遮挡输入区

- **Title**：点「标题」编辑后，iOS 键盘挡住输入区域。
- **Reported Date**：2026-11-14
- **Source**：Founder
- **Severity**：P2
- **Status**：Fixed — Pending Device Verification（V10.66 起；V10.70 统一键盘处理后加强）
- **Affected Build**：TBD（同 CAP-001，构建号未记录）
- **Target Build**：0.2.0 (4)；V10.70 的加强在下一个构建（未上传）
- **Steps to Reproduce**：
  1. Studio 里选中一段声音 → 点「标题」。
  2. 用中文拼音输入（候选词栏出现）。
- **Expected Behavior**：输入框和「保存」都在键盘和候选栏上方，完整可见；后面的页面不跳、不放大；按「完成」或「保存」后恢复正常编辑。
- **Actual Behavior**：键盘遮挡输入区域（Founder 描述）。
- **Evidence**：Founder 文字描述（没有截图）。
- **Root Cause**（代码确认，`docs/BUGFIX_LOG.md` V10.66）：iPhone App（WKWebView）里键盘盖在页面上，不缩小布局。「标题」底部弹层没有使用 App 测到的键盘高度；任何输入框获得焦点都进入全局打字模式，弹层后面的编辑器跳动 46 px。
  - 2026-11-14 模拟器追加发现（V10.69）：iOS 27 上键盘弹出时页面会自己往上滚，App 原来的「键盘是否弹出」判断可能失效。是否影响这个弹层，真机 TBD。
- **Fix Summary**：
  - V10.66：底部弹层抬到键盘和候选栏上方；弹层内打字不改变 Studio 布局；标题输入框 16 px（避免 iOS 自动放大）。
  - V10.68：17 个能打字的地方都检查并修了键盘避让。
  - V10.69：iOS 外壳直接告诉网页键盘从哪里开始（含系统输入栏）。
  - V10.70（Beta 2，Issue 1）：底部弹层的键盘规则改为跟随统一的键盘状态（`html.kb-open`），不再依赖「输入框是否还有焦点」；弹层高度统一为 `--avail`（状态栏以下、键盘以上）；键盘弹出时去掉底部安全区留白。
- **Verification**：
  - 自动化：`tests/v162-browser.cjs`；`tests/v164-browser.cjs` 34/34（Chromium 模拟键盘，不算 iOS 自己的平移）；V10.70 后 v162 再次通过。
  - 模拟器：这个弹层没有用真实触摸单独测。
  - 真机：**TBD**。

<a id="cap-003"></a>
### CAP-003 · 字体编辑面板遮挡正在编辑的页面

- **Title**：修改字体时，底部面板挡住正在编辑的页面。
- **Reported Date**：2026-11-14
- **Source**：Founder
- **Severity**：P2
- **Status**：Fixed — Pending Device Verification（V10.66 的低矮面板 + V10.70 修掉 CAP-013 的副作用并让文字回到面板上方中部）
- **Affected Build**：TBD（同 CAP-001）
- **Target Build**：0.2.0 (4)
- **Steps to Reproduce**：
  1. 今天的故事（选 2–3 张照片）→ 写字，输入一句话。
  2. 点「Aa 字体」或展开「更多样式」，换字体、字号、颜色、对齐。
- **Expected Behavior**：面板收成低矮的工具栏，上面能看到真实页面和正在改的那句话，每次修改马上看到效果。
- **Actual Behavior**：底部面板盖住正在编辑的页面（Founder 描述）。
- **Evidence**：Founder 文字描述。
- **Root Cause**（代码确认，V10.66）：同一个面板（最高 62% 屏幕）里写字用的部分在调字体时仍然占着位置，盖住真实页面。
- **Fix Summary**（V10.66）：面板分「写字 / Aa 字体」两种高度；字体模式约 222 px，只留字体工具；正在改的文字滚到面板上方。
- **Verification**：
  - 自动化：`tests/v162-browser.cjs` 通过。
  - 真机：**TBD**。
  - 2026-11-14 Founder 在固定链接上说「打字换字体还是会挡到」（IMG_9432–9433）。截图是 Studio 纸上的文字框，不是「今天的故事」面板，所以另记为 CAP-009。**这个面板本身在真机上是否已不遮挡：TBD**。
  - 2026-11-15 Founder 真机截图 IMG_9459（推断是 0.2.0 (4)）：面板已经收成低矮的「改字体」模式，页面上的标题「今天吃了韩餐」在面板上方能看到。但同时，底部操作栏「换照片 / 写文字 / 换个排版 / 保存」浮到页面中间，挡住了预览，另记为 **CAP-013**；推测正是这次修复带来的副作用。所以**这条仍不能标 Verified**，等 CAP-013 修好后一起验收。
  - **V10.70（Beta 2，Issue 3）**：CAP-013 已修；面板换高度后（ResizeObserver，不用定时器）把正在改的字放到面板上方可见区域的中部。
    - 模拟器测量（真实触摸）：改字体时字在 88–122 / 173–207 pt，面板顶部 618 pt；
    - `tests/v166`：换字体后页面上的字体实时变化（宋体），字在面板上方、状态栏下方。
    - 真机：**Pending Device Verification**。

<a id="cap-004"></a>
### CAP-004 · 备份流程不够直观

- **Title**：导出后出现系统分享菜单，随后问「备份文件存好了吗？」，用户难以判断是否已经完成备份。
- **Reported Date**：2026-11-14
- **Source**：Founder
- **Severity**：P2。数据安全方面：旧流程会让用户**误以为已经备份**（文件可能只留在 App 自己的文件夹，删除 App 时会一起删掉）。App 内的手帐本身不会因此丢失，所以没有升级。如果真机上发现「已备份」的记录对应的文件不存在，升级为 P1。
- **Status**：Fixed（真机未验证）
- **Affected Build**：TBD（Founder 真机截图，构建号未记录）
- **Target Build**：0.2.0 (4)（V10.67 起）
- **Steps to Reproduce**（旧版）：设置 → 导出完整本机备份 → 出现 iOS 分享面板 → 选择或关闭 → 弹出「备份文件存好了吗？」。
- **Expected Behavior**：
  - 先说明会备份什么、不会备份什么、大约多大；
  - 用系统「存储到文件」选位置；
  - 存好后 App 自己确认（核对文件大小），取消时不记录；
  - 设置里写明是谁确认的。
- **Actual Behavior**：
  - 分享面板里有 AirDrop、信息、微信、存储到「文件」等选项，用户要自己猜点哪个；
  - App 收不到结果，只能问用户，并把用户点的「存好了」当成已备份。
- **Evidence**：Founder 截图 IMG_9420–9422（没有存入仓库）；审查 `docs/BACKUP_UX_REVIEW.md`。
- **Root Cause**（代码审查确认）：外壳把下载的备份放进 App 自己的 Documents 后弹出 `UIActivityViewController`；共享面板不把结果告诉网页。
- **Fix Summary**（V10.67）：
  - 「备份我的手帐」说明面板；
  - iPhone App 用 `UIDocumentPickerViewController(forExporting:asCopy:)` 选择保存位置，外壳读回文件、核对大小后才记为「系统已确认」；
  - 取消不记录，空间不够或写入失败时说明原因；
  - 浏览器里由用户确认，标注「你确认」；
  - 备份内容和格式不变。
- **Verification**：
  - 自动化：`tests/v163-browser.cjs` 通过。
  - 模拟器真实触摸（XCUITest `testBackupRoundTrip`）：取消 → 存到「我的 iPhone」→ 读回 → 出现预览，TEST SUCCEEDED。
  - 真机：**TBD**，包括存到 iCloud 云盘的路径。

<a id="cap-005"></a>
### CAP-005 · 恢复备份缺少引导

- **Title**：点「恢复」后直接进入 iOS 文件选择器，缺少备份内容预览和清晰的恢复说明。
- **Reported Date**：2026-11-14
- **Source**：Founder
- **Severity**：P2。意外覆盖风险：恢复会**替换**现在的手帐（不是合并）。S1-1（V10.65）起，替换前有预览、二次确认、恢复前快照（7 天内可撤销），失败时回到原来的手帐，所以没有升级。如果用的构建早于 V10.65（例如 0.1.0 (1)），这些保护都还没有，风险更高。
- **Status**：Fixed（真机未验证）
- **Affected Build**：TBD（同 CAP-004）
- **Target Build**：0.2.0 (4)（V10.67 起；恢复保护自 V10.65 / 0.2.0 (3)）
- **Steps to Reproduce**（旧版）：设置 → 从备份恢复 → 直接打开「文件」选择器。
- **Expected Behavior**：
  - 先说明：选一个备份，开始前会显示里面有什么；恢复会替换现在的手帐；替换前自动保留，7 天内可撤销。
  - 再选文件 → 校验 → 预览（日期、天数、页数、照片、视频、声音）→ 确认 → 恢复。
  - 失败时说明原因，手帐不变。
- **Actual Behavior**：直接打开文件选择器，用户不知道会发生什么（Founder 截图）。
- **Evidence**：IMG_9420–9422（没有存入仓库）；`docs/BACKUP_UX_REVIEW.md`。
- **Root Cause**（代码审查确认）：「从备份恢复」直接触发文件选择；预览只在选完文件之后出现。
- **Fix Summary**（V10.67）：先显示说明，再「选择备份文件」；之后沿用 S1-1 的校验、预览、二次确认、快照和回滚；空间不够时单独说明。恢复的「替换」含义没有改。
- **Verification**：
  - 自动化：`tests/v161-browser.cjs` 16/16（失败回滚、中断恢复、快照写入失败）、`v163` 通过。
  - 模拟器：`testBackupRoundTrip` 读回文件、出现预览。
  - 真机：**TBD**。两台 iPhone 之间互相恢复没有测过。

<a id="cap-006"></a>
### CAP-006 · 新加的文字框要先打字才能移动

- **Title**：插入文字框后不能拖动，必须先打一些字。
- **Reported Date**：2026-11-14
- **Source**：Founder
- **Severity**：P2（可以绕过：先打字、点完成，再拖）
- **Status**：Fixed（真机未验证）
- **Affected Build**：固定链接 V10.68（Web 预览，不是 TestFlight 构建）。同样的代码在 0.2.0 (4) 之前的构建里：TBD
- **Target Build**：0.2.0 (4)（V10.69）
- **Steps to Reproduce**：Studio → 文字 → 新文字框出现并进入打字状态 → 不打字，直接拖它。
- **Expected Behavior**：按住拖就能移动，拖完还能接着打字；轻点只放光标。
- **Actual Behavior**：拖不动（Founder，IMG_9427–9428）。
- **Evidence**：IMG_9427–9428（没有存入仓库）。
- **Root Cause**（代码确认）：画布的 `pointerdown` 碰到正在输入的文字时直接交给系统打字，不处理拖动。
- **Fix Summary**（V10.69）：碰到正在输入的文字时先记下，手指移动超过 12 px 才拿起来移动，按纸上的坐标跟手。
- **Verification**：
  - 自动化：`tests/v165-browser.cjs` 通过。
  - 模拟器真实触摸 XCUITest `testTextDrag`：空文字框从 60% 拖到约 30%，拖完仍在打字，TEST SUCCEEDED。
  - 真机：**TBD**。

<a id="cap-007"></a>
### CAP-007 · 「只写几句话」的标题和正文不能移动

- **Title**：首页选「只写几句话」进入后，标题和正文两个框只能打字，不能移动。
- **Reported Date**：2026-11-14
- **Source**：Founder
- **Severity**：P2（可以绕过：切换到「自由排版」后再移动）
- **Status**：Fixed（真机未验证）
- **Affected Build**：固定链接 V10.68；更早的构建 TBD
- **Target Build**：0.2.0 (4)（V10.69）
- **Steps to Reproduce**：首页 → 今天怎么记 → 只写几句话 → 开始 → 在标题或正文上拖动。
- **Expected Behavior**：可以把标题和正文拖到别处，文字不丢，能撤销。
- **Actual Behavior**：两个框都拖不动（Founder，IMG_9429–9430）。
- **Evidence**：IMG_9429–9430（没有存入仓库）。
- **Root Cause**（代码确认）：笔记页的标题和正文是固定在纸上的字段，不是可移动的图层；碰到它们时也直接交给系统打字。
- **Fix Summary**（V10.69）：拖动时，这一页按「自由排版」原有方式变成文字框，被拖的那个跟手；撤销一次回到原来的笔记页。
- **Verification**：
  - 自动化：`tests/v165-browser.cjs` 通过。
  - 模拟器真实触摸 `testTextDrag`：拖正文后变成文字框并移动，通过。
  - 真机：**TBD**。

<a id="cap-008"></a>
### CAP-008 · Captain 起名后按回车键盘不收起

- **Title**：给 Captain 起完名字，要点右上角的勾键盘才收起。
- **Reported Date**：2026-11-14
- **Source**：Founder
- **Severity**：P3（有替代操作）
- **Status**：Fixed（真机未验证）
- **Affected Build**：固定链接 V10.68。截图里右上角的勾是 Claude App 外框的按钮，不是 Capiday 的。App 里是否同样：TBD
- **Target Build**：0.2.0 (4)（V10.69）
- **Steps to Reproduce**：认识 Captain → 给它起个名字 → 输入名字 → 按键盘上的回车。
- **Expected Behavior**：键盘收起，名字保留，面板不关。
- **Actual Behavior**：键盘不收起（Founder，IMG_9431）。
- **Evidence**：IMG_9431（没有存入仓库）。
- **Root Cause**（代码确认）：单行输入框不在表单里时，iPhone 上的回车不会收起键盘，App 也没有处理。
- **Fix Summary**（V10.69）：不在表单里的单行输入框，按回车后（没有别的功能用它时）收起键盘，并显示「完成」键。今天的计划、标签等自己使用回车的输入框行为不变。
- **Verification**：
  - 自动化：`tests/v165-browser.cjs` 通过。
  - 真机：**TBD**。

<a id="cap-009"></a>
### CAP-009 · 打字时字体工具条被键盘挡住

- **Title**：在纸上打字时想换字体，文字工具条（Aa 样式 · B I U S · 完成）被挡住。
- **Reported Date**：2026-11-14
- **Source**：Founder（固定链接）。iOS App 里的另一个原因是 2026-11-14 在模拟器测试中发现的。
- **Severity**：P2（可以绕过：收起键盘后选中文字框，用底部工具改字体）
- **Status**：Fixed（真机未验证）
- **Affected Build**：
  - 固定链接 V10.68；
  - iOS App：在模拟器（iOS 27.2）上用 V10.69 开发中的代码复现；已发出的构建是否受影响 TBD。
- **Target Build**：0.2.0 (4)（V10.69）
- **Related**：CAP-003
- **Steps to Reproduce**：Studio → 文字 → 在新文字框里打字 → 找「Aa 样式」。
- **Expected Behavior**：工具条完整显示在键盘（和系统输入栏）上方。
- **Actual Behavior**：
  - 固定链接：工具条在键盘后面（Founder，IMG_9432–9433）。
  - iOS App（模拟器）：工具条被键盘上方系统自带的「⌃ ⌄ ✓」输入栏盖住。
- **Evidence**：
  - IMG_9432–9433（没有存入仓库）；
  - 模拟器截图 `/tmp/ld-uitest/shots/t3-added.png`（Mac 临时目录，不在仓库）；
  - 模拟器测量：`innerHeight` 613、可见区域高 477、偏移 261（屏幕 874 pt）。
- **Root Cause**（确认）：
  - 固定链接是嵌在 Claude App 里的一个框，键盘不会让框里能测到的可见区域变小，量不到键盘高度。
  - iOS 27 上键盘弹出时页面会自己往上滚，App 的键盘判断失效，工具条退回「不打字」的位置，正好在系统输入栏后面。
- **Fix Summary**（V10.69）：
  - iOS 外壳 `LittleDaysKeyboard` 把键盘（含系统输入栏）在网页里的顶端位置告诉网页，工具条、纸的上移、输入框滚动都以它为准；
  - 固定链接里在 iPhone 上按屏幕高度估算键盘，只用来摆放工具条。
- **Verification**：
  - 自动化：`tests/v165-browser.cjs`（嵌入时在估算线上方），`v164` 34/34。
  - 模拟器真实触摸 `testTextDrag`：工具条底边 471 pt，系统输入栏顶边 487 pt，完整可见。
  - 真机：**TBD**（App 和固定链接都要看）。

<a id="cap-010"></a>
### CAP-010 · 新建手帐本弹窗顶部离状态栏太近（Safe Area）

- **Title**：「新建手帐本」弹窗的标题离 iPhone 状态栏太近，上方空间不够。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone 测试）
- **Severity**：P2（影响观感和可读性，不影响保存；如果标题或按钮被状态栏 / 灵动岛挡住点不到，升级为 P1）
- **Status**：Fixed — Pending Device Verification（V10.70）
- **Affected Build**：TBD（Founder 没有说明是 TestFlight 哪个构建，还是固定链接）
- **Target Build**：下一个构建（未上传，V10.70）；Beta 2
- **Steps to Reproduce**：
  1. 在 iPhone 上打开 Capiday。
  2. 我的手帐 → ＋（或首页「新建手帐本」）。
  3. 看弹窗顶部「新建手帐本」标题和状态栏的距离；再点名字输入框，让键盘弹出。
- **Expected Behavior**：
  - 顶部避开 iOS 的安全区（状态栏、灵动岛）；
  - 标题、表单、操作按钮的布局合理；
  - 键盘弹出时仍能看到正在编辑的输入框。
- **Actual Behavior**：弹窗顶部标题距离状态栏过近，视觉空间不足（Founder 截图 1）。
- **Evidence**：Founder 截图 1（本次消息没有收到图片附件，按文字描述记录；截图不放进仓库）。
- **Root Cause**：**推测，未在设备上确认**（代码阅读，2026-11-15）：
  - 这个弹窗是居中的 `<dialog>`（`#form-dialog.book-editor-dialog`，`Public/styles.css` V10.54 段）。高度上限是 `min(90dvh, var(--vv-h) − 16px)`，**没有用 `env(safe-area-inset-top)`**。iOS App 里网页铺满全屏（外壳 `contentInsetAdjustmentBehavior = .never`），所以 90dvh 高的弹窗居中后，顶部只剩约 5dvh（874 pt 的屏幕上约 44 pt），比状态栏 / 灵动岛区域还小。
  - 键盘弹出时，V10.68 的规则 `html[style*="--kb"] dialog[open]:not(.choose-dialog):has(:focus)` 把弹窗顶到「可见区域顶部 + 10px」，同样没有算安全区。
  - V10.69 在模拟器上发现，iOS 27 键盘弹出时页面会自己往上滚，`--kb` 可能一直小于 80。这时上面那条规则不生效，弹窗位置由 iOS 自己的滚动决定。两种情况都要在真机上看。
- **Root Cause（已确认，2026-11-15 模拟器测量）**：
  - iPhone 17（iOS 27.2）上，状态栏 / 灵动岛区域高 62 pt；
  - 修复前弹窗顶边在 10 pt（键盘弹出时）或 16 pt（键盘收起后），标题「新的一本，小小期待。」在 31–37 pt，压在状态栏下面；
  - 和上面的推测一致：没有用 `safe-area-inset-top`，键盘规则顶到「可见顶部 + 10px」。
- **Fix Summary（V10.70）**：
  - `Public/styles.css`：新增 `--sat` / `--sab`（安全区）和 `--avail`（弹窗、弹层可用高度：状态栏以下；键盘弹出时为键盘以上）。
  - 表单弹窗在安全区内居中（`dialog:where(#form-dialog)[open]` 的 top / bottom），新建手帐本的最大高度改为 `min(90dvh, var(--avail))`。
  - 键盘弹出时的居中弹窗规则改为跟随 `html.kb-open`，顶部是 `可见顶部 + 安全区 + 8px`。
  - 模拟器测量（修复后）：标题在 91 pt（安全区 62 pt），名字输入框底边 201 pt，键盘上方的系统输入栏在 487 pt。
- **原来的建议方向**（保留）：
  - 弹窗的上下边距和最大高度都减去安全区，顶部至少 `safe-area-inset-top + 8px`；
  - 键盘弹出时，顶部同样留出安全区；
  - 正在编辑的输入框在弹窗内部滚到可见处；
  - 也可以考虑把「新建手帐本」改成全屏或底部表单。这是设计改动，需要 Founder 确认。
- **Verification**：
  - 浏览器：`tests/v166-browser.cjs`（402 × 874，安全区 62 / 34，模拟键盘 397）——没有键盘和键盘弹出时，标题都在状态栏下面，弹窗在安全区内，名字输入框在键盘上方。
  - 模拟器真实触摸：`tools/mac/uitest/editor-layout.sh` + `check-layout.py`，修复前失败，修复后通过。
  - 真机：**Pending Device Verification**（有灵动岛的机型，如有条件再加小屏机型）。
- **Related**：CAP-002（键盘遮挡）、CAP-011（同一个弹窗）。

<a id="cap-011"></a>
### CAP-011 · 「查看更多封面」关闭键盘后弹窗布局 / 滚动异常

- **Title**：从新建手帐本进入「查看更多封面」，关闭键盘后，封面选择弹窗出现布局或滚动异常，手动滚动后才显示更多内容。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone 测试）
- **Severity**：P2（可以绕过：手动滚动一下就恢复；不影响数据）
- **Status**：Fixed — Pending Device Verification（V10.70）
- **Affected Build**：TBD（同 CAP-010）
- **Target Build**：下一个构建（未上传，V10.70）；Beta 2
- **Steps to Reproduce**（按 Founder 描述整理，具体顺序待确认）：
  1. 我的手帐 → ＋ 新建手帐本。
  2. 点名字输入框，键盘弹出（可以输入几个字）。
  3. 点「查看更多封面」进入封面选择。
  4. 键盘收起后观察弹窗：高度、内容是否被截断或留白；不滚动时能看到多少封面。
  5. 手动上下滚动一下，内容才完整显示。
- **Expected Behavior**：
  - 键盘关闭后立即恢复正确布局，不需要用户额外滚动；
  - 弹窗高度和内部滚动区域分开管理；
  - 没有意外跳动、截断或空白。
- **Actual Behavior**：键盘关闭后封面选择弹窗布局或滚动异常，手动滚动后页面才显示更多内容（Founder 截图 2、3）。
- **Evidence**：Founder 截图 2、3（本次消息没有收到图片附件；截图不放进仓库）。
- **Root Cause**：**推测，未复现**（代码阅读，2026-11-15）。按可能性从高到低：
  1. **键盘收起后高度变量没有及时更新（visualViewport / keyboard inset）**。
     - 这个弹窗的最大高度用 `--vv-h`，底边距用 `--kb`（`.book-editor-dialog`）。这两个值只在三种时候更新：`visualViewport` 的 resize / scroll 事件，以及外壳发来的键盘消息。
     - 外壳在 `keyboardWillHide`，也就是键盘**开始**收起时就发 0。那一刻可见区域还是键盘弹出时的大小，所以按键盘弹出时的高度算出来的 `--vv-h` 会留下来。
     - V10.69 测到，iOS 27 键盘弹出时页面会自己滚（`innerHeight` 613、可见区域偏移 261）。如果键盘收起后 WebKit 没有再发一次 resize，这个旧值就一直不变，弹窗一直按「有键盘」时的高度显示。
     - 用户手动滚动会触发 `visualViewport` 的 scroll 事件，`updateVisibleArea` 才会清掉旧值，布局随之恢复。这和「手动滚动后才显示更多内容」完全吻合。
  2. **滚动位置复位的时机不对（scroll restoration）**：`openCoverBrowser` 在下一帧把弹窗滚到顶（`#form-dialog.scrollTop = 0`），那时键盘还在收起、弹窗高度还在变。
  3. **嵌套滚动（nested scrolling）**：弹窗本身可以滚动（`overflow-y: auto`），里面还有横向的封面行和照片区。封面浏览器和第一屏共用同一个弹窗和滚动容器（`.book-main` 隐藏、`#cover-browser` 显示），没有独立的滚动区域。
  4. **WebKit 重绘**：键盘收起后，最上层的 `<dialog>` 等到下一次滚动才重绘。这一条要在真机或模拟器上用截图加测量来区分。
  - 不太相关的一项：「Bottom Sheet 高度」。这里不是底部弹层（`.choose-dialog`），而是居中弹窗，但高度同样依赖键盘变量（见第 1 条）。
- **Root Cause（已确认，2026-11-15 模拟器测量）**：上面的第 1 条。
  - 键盘收起后 `--kb` 仍是 397px、`--vv-h` 仍是 477px，而这时可见区域已经是 874（没有键盘）。
  - 弹窗一直停在 [16, 461 高]，下半屏空白；用户在弹窗里滚动也不会更新（滚动的是弹窗，不是可见区域）。
  - 代码原因：`updateVisibleArea` 只绑在可见区域的 scroll 事件上；resize 时只经过 `keepFieldInView`，而它在没有输入框获得焦点时直接返回；外壳的 `keyboardWillHide` 在键盘**开始**收起时就发，那一刻量到的还是有键盘的高度。
  - 另外发现：键盘规则依赖「输入框是否还有焦点」（`:has(:focus)`）。手指按下按钮时焦点先离开，弹窗在手指抬起前就变了大小，点击落到别处，在 Chromium 里「查看更多封面」因此没有打开。
- **Fix Summary（V10.70，Editor Layout Coordinator）**：
  - `Public/app.js` `updateVisibleArea` 成为唯一判断键盘的地方：只有「有输入框获得焦点」**并且**量到键盘（外壳给出的位置，或可见区域变小）时，才设置 `html.kb-open`、`--vv-h`、`--kb`；否则全部清掉。
  - 在失去焦点、可见区域 resize / scroll、外壳通知时都重新计算。
  - 手指正按着时不改布局，等抬起、这次点击处理完再更新（由事件触发，不用固定延迟）。
  - `LittleDaysWebShellView.swift`：外壳在键盘动画结束后（`keyboardDidChangeFrame`、`keyboardDidHide`）再通知一次。
  - `Public/styles.css`：弹窗和弹层的键盘规则改为跟随 `html.kb-open`。
  - 模拟器测量（修复后）：键盘收起后变量清空，弹窗 [58, 787 高]，封面浏览器不滚动就能看到 9 个封面；返回上一级后刚选的封面保留（v166）。
- **原来的建议方向**（保留）：
  - 键盘真正收起后（外壳发 `keyboardDidHide`，网页在 focusout 后约 300–600 ms）再测一次，并清掉旧变量；
  - 没有输入框获得焦点时，弹窗高度不依赖键盘变量；
  - 封面浏览器用自己的滚动区域，打开时等布局稳定后再复位滚动；
  - 先在模拟器里用软键盘复现，并记录前后的 `visualViewport` 数值和弹窗高度，再决定改哪里。
- **Verification**：
  - 模拟器真实触摸：输入名字 → 查看更多封面 → 键盘收起 → 不滚动，截图并测量。修复前失败（弹窗 461 高、看到 0 个封面），修复后通过。
  - 浏览器 `tests/v166`：模拟键盘收起**不发** resize，键盘状态被清掉，弹窗恢复高度，封面可见，返回上一级保留选择；外壳路径（`capidayKeyboard`）失去焦点后立即清掉。
  - 真机：**Pending Device Verification**。
- **Related**：CAP-010（同一个弹窗），CAP-009（V10.69 的键盘位置修改）。

<a id="cap-012"></a>
### CAP-012 · 「写字 · 改字体」打字时面板下半部被截断

- **Title**：在「写字 · 改字体」面板里输入文字，中文键盘弹出后，面板下半部被截断，「可以不写，直接保存」下面的设置看不全。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone）
- **Severity**：P2（可以绕过：先收起键盘再改设置；不影响保存）
- **Status**：**Fixed — Pending Device Verification**（V10.95，2026-11-19 Founder 说「修复CAP-012」）。之前：2026-11-19 真机仍然出现 → Triaged；更早：Fixed — Pending Device Verification（V10.70）
- **Affected Build**：0.2.0 (4)（推断，待 Founder 确认）；2026-11-19 复现的构建 TBD（截图没有在线链接的外框，推断是 iPhone App，可能是 TestFlight 0.2.0 (6)，待确认）。依据：截图是 iPhone App（键盘上方有系统自带的「⌃ ⌄ ✓」输入栏，没有网页预览的标记），面板头部有 V10.66 才加的「Aa 字体」按钮，而 0.2.0 (4) 是唯一包含 V10.66 的 TestFlight 构建。
- **Target Build**：下一个构建（未上传，V10.70）；Beta 2
- **Steps to Reproduce**：
  1. 首页 → 今天的故事，选 2–3 张照片 → 生成。
  2. 点「写文字」，打开「写字 · 改字体」面板（写字模式）。
  3. 点「整个 Moment 的一句话」输入框，用中文拼音输入，候选栏出现。
  4. 看输入框下面：「可以不写，直接保存」和「字体与样式 ›」。
- **Expected Behavior**：
  - 输入框一直可见；
  - 面板不被键盘不合理地遮挡，能滚到并使用全部必要设置；
  - 中文候选栏出现或消失时布局稳定。
- **Actual Behavior**（截图 IMG_9458）：
  - 面板从状态栏下方一直铺到键盘上方的输入栏；
  - 输入框可见，但「可以不写，直接保存」下面的「字体与样式 ›」只露出半行，再往下是一段空白；
  - 看不出可以滚动。
- **Evidence**：IMG_9458（Founder 截图，含个人照片，不放进仓库）。
- **Root Cause**：**推测，未复现**（代码阅读）：
  1. **键盘高度（K 组）**：带焦点输入框的底部弹层规则（V10.66，`styles.css` 里 `.choose-dialog[open]:has(…:focus)`）用 `max-height: calc(var(--vv-h) - 8px)`、`margin-bottom: var(--kb)`。
     - V10.69 测到，iOS 27 上 `--kb` 可能一直小于 80，不会设置；`--vv-h` 改为由外壳提供的键盘位置得出。
     - 两者组合下，面板的高度和位置是否正确，没有在软键盘下测过（V10.68 的 34 处检查是 Chromium 模拟，V10.69 的模拟器测试只覆盖了 Studio 纸上的文字框）。
  2. **安全区（S 组）**：面板底部固定留了 `16px + env(safe-area-inset-bottom)`（`.choose-sheet`，约 50 pt）。键盘弹出时这段已经没有意义，但仍然占着位置，截图里截断线下面的空白就是它。顶部没有算 `safe-area-inset-top`，所以面板标题紧贴状态栏（和 CAP-010 同类）。
  3. **滚动区域**：最大高度设在 `<dialog>` 上，面板内容（预览小卡、照片条、输入框、提示、折叠的「字体与样式」）比这个高度更高。实际滚动的是哪一层、有没有滚动提示，要在设备上测。
- **Root Cause（已确认，2026-11-15 模拟器测量）**：
  - 面板 [0, 16, 461 高] → 顶部压在状态栏（62 pt）下面；
  - 面板里可滚动的区域只有 198 px（内容 263 px）；
  - 「字体与样式 ›」在 457–497，而键盘上方的系统输入栏在 487 → 被截断；
  - 底部还留着 `16px + 安全区`（约 50 pt）。三条推测都成立。
- **Fix Summary（V10.70）**：
  - 面板高度用 `--avail`（状态栏以下、键盘以上）；
  - 键盘弹出时：底部不留安全区；「可以不写，直接保存」提示隐藏；写给谁的标题改成一行；实时预览小窗变矮（矮屏手机上隐藏）；
  - 输入框和「字体与样式 ›」（点它切到字体工具，键盘收起）都在键盘上方，其余设置在面板里滚动；
  - 模拟器测量（修复后）：面板顶部 74 pt，输入框 351–407，「字体与样式 ›」425–465，系统输入栏 487。
- **原来的建议方向**（保留）：
  - 和 CAP-011、CAP-010 一起，按 K / S 组统一处理键盘高度和安全区；
  - 键盘弹出时去掉底部安全区留白；
  - 写字模式下，面板只保证输入框和「完成」可见，其余设置在面板内滚动，并有可见的滚动提示；
  - 或在键盘弹出时暂时收起预览小卡。具体由 Founder 选择。
- **Verification**：
  - 模拟器软键盘 + 真实触摸（拼音输入「你」）：修复前失败，修复后通过；
  - `tests/v166`：面板顶部在状态栏下面，输入框、「字体与样式 ›」在键盘上方；
  - 真机：~~Pending Device Verification~~ → **2026-11-19 真机复现，未通过**（见下面）。
- **真机复现（2026-11-19，Founder，IMG_9603 / IMG_9604，英文界面，单张照片，含个人照片不进仓库）**：
  - **步骤**：今天的故事（1 张照片）→ 写文字（Words & type）→ 选「照片 1」那一行 → 点输入框，打字（中文拼音键盘 / 英文键盘）。
  - **看到的**：
    1. 键盘弹起后，面板仍然是没有键盘时的样子：大张预览图（约 230 pt）占着面板上半部，**输入框被压在键盘下面，看不到自己在打什么**（IMG_9603）；
    2. 往上滑以后才看到输入框（「cheesecake」），但这时面板标题和「Done」已经滚出屏幕（IMG_9604）；
    3. 预览图和后面页面上的照片是同一张，键盘弹起时一张都没收起。
  - **网页复现（Linux / Chromium，402×874，模拟 397 pt 键盘，2026-11-19）**：
    - 程序**认出键盘**（`html.kb-open`）时：预览缩到 77 pt（158–235），输入框 355–407，在键盘（477）上方，标题和 Done 在顶部 —— 和 V10.70 的结果一样，正常；
    - 程序**没认出键盘**时：预览 230 pt（364–594），输入框 729–781，正好在键盘下面 —— **和真机截图一模一样**。
    - 结论：真机上这个面板打开时，App **没有进入「键盘已弹起」状态**，所以 V10.70 的布局规则都没生效。版面本身没问题，问题在键盘检测。
  - **可能原因（推测，需要确认）**：
    1. 手机上的构建不含 V10.69 / V10.70 的键盘处理（需要确认 TestFlight 构建号：0.2.0 (4) 不含，(6) 应该含）；
    2. iOS 外壳的键盘位置消息（`window.capidayKeyboard`，V10.69）在这台手机 / 这个系统版本上没有发到这个面板（模拟器 iOS 27.2 上发到了）；
    3. 如果是在 Claude App 里打开的在线链接：页面在 iframe 里，iOS 键盘弹出时 iframe 的 visualViewport 不变，网页无法知道键盘在哪里（在线链接里这个问题会一直存在）。
  - **修复建议**（等 Founder 批准）：
    1. 先确认环境：手机上是 TestFlight App 还是在线链接；App 的构建号；iOS 版本。
    2. **不再只靠键盘检测**：面板里的输入框获得焦点时，就按「键盘已弹起」排版（收起大预览、输入框和 Done 固定在上半部），不等键盘高度；键盘高度到了再微调。在线链接（iframe）和 App 都适用。
    3. 面板标题和「Done」固定在面板顶部，内容滚动时不跟着滚走。
    4. 开发者开关里加一行键盘诊断（kb-open、外壳给的键盘位置、visualViewport 高度），下次真机能直接截到数值。
    5. 补一个「没有键盘检测」的回归测试（现在的 v166 只测了能认出键盘的情况）。
  - **目标版本**：下一个构建 0.2.0 (7)；在线链接同时生效。
- **Fix Summary（V10.95，2026-11-19，Founder 批准「修复CAP-012」）**：
  1. **不再只靠测量键盘**（`Public/app.js` `updateVisibleArea` / `keyboardEstimate`）：在 iPhone App 外壳里、或在线链接被嵌在别的页面里（iPhone），输入框一获得焦点就按「键盘已弹起」排版（`html.kb-open` + `html.kb-est`），用估计的键盘线（屏幕高度 × 0.46，含系统 ⌃ ⌄ ✓ 栏；模拟器实测 397/874 = 0.45）。外壳或 visualViewport 一量到真实键盘，就改用实测值。
  2. **只要这次打开 App 后量到过键盘，就不再估计**：避免键盘收起后没有 resize 事件时留下键盘大小的空白（CAP-011 的规则不变）。Safari / 桌面浏览器直接打开时不估计（它们能自己测量），行为不变。
  3. **面板标题和「完成」固定在面板顶部**（键盘弹起时 `.sw-head` sticky，面板本身不滚动，只有下面的内容滚动）。
  4. **键盘诊断**：设置 → 测试记录 →「打开键盘诊断」。打开后打字时屏幕顶部有一行小字：`kb-open · 来源（estimate / shell / viewport / none）· 外壳给的键盘位置 · visualViewport 高度@偏移 · innerHeight · 估计值 · app / frame / web`。截图就能看到真机上的数值。
  5. 估计的键盘线从 0.40 改为 0.46（在线链接里打字条的估计位置也一起变高一点，更不容易被挡）。
- **Verification（V10.95）**：
  - 新 `tests/v198-browser.cjs` 20/20（Chromium，402×874，**完全不报告键盘**——和真机截图同样的情况）：iPhone App 外壳 / 嵌在页面里的在线链接 都进入键盘排版；输入框 350–402 在真实键盘线 477 上方；预览缩到 76 pt；标题和 Done 在 104，滚动内容后仍在；外壳的实测值到达后替换估计值；完成后没有残留；量到过一次之后不再估计；Safari 直接打开不估计；诊断开关可开关、不挡点击、读屏隐藏。
  - 键盘相关的 v124 / v162 / v164 / v165 / v166 / v185 通过。
  - **真机：未验证**。请在 0.2.0 (7) 或在线链接里按上面的步骤再试一次；如果还不对，打开「键盘诊断」后截图。

- **Related**：CAP-003（同一个面板，字体模式）、CAP-002 / CAP-009（键盘避让，已修待验证）、CAP-010 / CAP-011（同组根因）。**不是重复**：CAP-003 讲的是字体模式挡住页面，这条讲的是写字模式下键盘弹出后面板内容被截断。

<a id="cap-013"></a>
### CAP-013 · 改字体时「换照片 / 写文字 / 换个排版 / 保存」浮在页面中间

- **Title**：在「今天的故事」里已经打开「写字 · 改字体」面板，页面中间突然出现「换照片 / 写文字 / 换个排版 / 保存」操作栏，挡住预览。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone）
- **Severity**：P2（挡住正在编辑的预览，但不影响数据；可以关闭面板后操作）
- **Status**：Fixed — Pending Device Verification（V10.70）
- **Affected Build**：0.2.0 (4)（推断，依据同 CAP-012：截图里是 V10.66 的「✎ 写字」低矮面板）
- **Target Build**：下一个构建（未上传，V10.70）；Beta 2
- **Steps to Reproduce**（按截图推断，具体步骤待确认）：
  1. 首页 → 今天的故事，选 2–3 张照片 → 生成。
  2. 点「写文字」→ 输入一句话。
  3. 点「Aa 字体」（或换一个字体），面板收成低矮的改字体模式，键盘收起。
  4. 看页面：操作栏出现在预览中间；底部同时有字体面板。
- **Expected Behavior**：
  - 不同编辑模式的操作栏正确协调；字体面板打开时，「换照片 / 写文字 / 换个排版 / 保存」不出现，或者留在原来的底部、被面板盖住；
  - 不出现叠加的工具栏，不遮挡主要创作内容；
  - 切换照片编辑、文字编辑和预览时状态稳定。
- **Actual Behavior**（截图 IMG_9459）：
  - 操作栏横在预览的第一张照片上（约屏幕 30–36% 的高度）；
  - 下面是故事页的照片和标题；
  - 屏幕底部是「写字 · 改字体」面板（字体、字号、加粗、对齐、颜色）。
- **Evidence**：IMG_9459（Founder 截图，含个人照片，不放进仓库）。
- **Root Cause**：**推测，未复现**（代码阅读）。最可能是 **V10.66 修复 CAP-003 时带来的副作用**（W 组）：
  - 操作栏 `.story-actions.qe-bar` 是 `position: sticky; bottom: 0`，在页面的滚动容器 `#app-scroll` 里贴着底部（`styles.css` 约 12856 行、21333 行）。
  - V10.66 为了让正在改的文字能滚到低矮面板上方，在面板打开时给 `#app-scroll` 加了 `padding-bottom: 60dvh`（`body:has(#choose-dialog[open] .choose-sheet.sw) #app-scroll`）。
  - 粘性定位贴底时会扣掉滚动容器的这段内边距（WebKit 上是否如此，待测量确认），于是操作栏被抬到「屏幕底部往上 60% 屏高」的位置，正好在截图里的那个高度：屏幕 874 pt × 40% ≈ 350 pt，减去操作栏自身的下边距，大约 320 pt，和截图吻合。
  - 打开字体面板时没有隐藏这个操作栏，也没有其他「编辑模式」状态让两者互斥，所以两者同时出现。
  - 已排除的方向：这个操作栏不是 `position: fixed`，也不随键盘高度变量移动，所以和 K 组（键盘）无关。z-index：它是 3，字体面板在 `<dialog>` 顶层，层级正常；问题在位置，不在层级。
- **Root Cause（已确认，2026-11-15 模拟器测量）**：
  - 操作栏平时在 765 pt，面板打开时（写字和改字体都一样）在 241 pt，正好被抬高 524 pt，也就是 874 的 60%；
  - 关掉面板后回到 765；
  - 推测（粘性定位扣掉滚动容器的 `padding-bottom: 60dvh`）成立。
- **Fix Summary（V10.70）**：两项都做了：
  - 滚动空间改为页面末尾的占位（`#app::after`），不再给滚动容器加内边距；
  - 「写字 · 改字体」面板打开时，故事页操作栏让开（`visibility: hidden`，不改变布局，面板自己有「完成」），关掉面板后恢复；
  - 关掉面板后页面回到打开前的位置（`Public/app.js`，打开时记下 `#app-scroll` 的位置）。
- **原来的建议方向**（二选一，或组合）：
  - 字体面板打开时隐藏操作栏（给 `body` 或 `#app` 加一个状态类）；
  - 不再用 `#app-scroll` 的 `padding-bottom` 制造滚动空间，改成在内容末尾放一个不影响粘性定位的占位元素。
  - 修好后 CAP-003 一起重新验收。
- **Verification**：
  - 模拟器真实触摸：修复前操作栏在 241 pt 可见；修复后面板打开时隐藏，「完成」后回到 765 pt 可见；
  - `tests/v166`：面板打开时隐藏，完成后回到底部，没有残留，页面位置恢复；
  - 真机：**Pending Device Verification**（和 CAP-003 一起）。
- **Related**：**CAP-003（推测由它的修复引起）**；和 K / S 组无关，可以单独修。

<a id="cap-014"></a>
### CAP-014 · 双击文字元素无法进入编辑

- **Title**：在 Journal Studio 里，已经选中的文字元素（例如「你猜」），双击文字本身没有进入编辑模式。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone）
- **Severity**：P2（可以绕过：点底部「编辑」也能进入编辑——待 Founder 确认这条路径在真机上可用）
- **Status**：Fixed — Pending Device Verification（V10.71，Alpha Stabilization Sprint 01）
- **Affected Build**：0.2.0 (4)（推断：截图 IMG_9460 是 iPhone App；「你猜」用的是 V10.69 才有的默认黑体加粗，所以这个文字框是 0.2.0 (4) 里新建的）
- **Target Build**：Beta 2（暂定），归入 Editor Layout & Interaction Stability 工作流
- **Steps to Reproduce**：
  1. 打开 Journal Studio 里已有的手帐页面。
  2. 点一下文字元素（例如「你猜」），出现选中边框和操作控件。
  3. 双击文字本身。
- **Expected Behavior**：
  - 单击选中；双击直接进入文字编辑，显示当前文字并聚焦；点底部「编辑」是同样的入口；
  - 编辑完成后保留原有样式、位置和图层属性；
  - 双击不触发拖动、缩放或其他操作。
- **Actual Behavior**：双击后没有进入编辑（Founder 描述）。
- **Evidence**：Founder 截图 IMG_9460（2026-11-15 补充；不放进仓库）。截图显示：
  - 11月14日第 6 页，「你猜」是普通的自由排版文字框，选中边框、上方的旋转把手、右下的缩放圆点都在；
  - 底部是「文字 · 已选中」工具条：返回 / 编辑 / 字体 / 颜色 / 对齐 / 图层 / 删除。
  - 所以下面第 3 条（绑定文字或笔记页固定字段）基本可以排除；底部「编辑」这个替代入口是存在的。
- **Root Cause**：**推测，未复现**（代码阅读，`Public/app.js` `commitGesture`、`DOUBLE_TAP_MS`）。双击是 App 自己判断的：两次「轻点」（手指移动不超过 8 px）落在同一个文字框上，间隔小于 400 ms，相距小于 32 px。可能原因：
  1. **400 ms 太紧**：每次轻点都会重画页面（`render()`）；页面图层多时，在 WKWebView 里两次抬起之间可能超过 400 ms。
  2. **移动阈值**：手指在两次点按中移动超过 8 px 会被当成拖动，双击计数被清零。
  3. ~~**文字类型**：「今天的故事」生成的、与页面标题绑定的文字（`bind`），或笔记页固定在纸上的标题 / 正文（不是图层），走的是不同的路径。~~ IMG_9460 显示「你猜」是普通文字框，基本排除。
  4. **覆盖层**：选中边框 `.sel-frame` 是 `pointer-events: none`，不拦截；控制点在边框外面。已检查，暂时排除；真机上仍要确认没有别的透明层。
  5. **WKWebView 双击手势**：页面禁止缩放（`maximum-scale=1`），图层是 `touch-action: none`，系统双击缩放应当不会介入。待真机确认。
- **Root Cause（已确认，2026-11-15 模拟器真实触摸复现）**：
  - 在「只写几句话」页面上（Founder 截图的第 6 页也是这种页面：上方是这一页的文字，下面加了「你猜」），选中文字框后双击，焦点最后落在**这一页的正文**上，而不是文字框（`editing=body`）。
  - 事件记录：两次按下和抬起都落在文字框上，之后 iOS 又合成了一个 click 和一个 dblclick，目标在画布外面。
  - 原因：每次轻点都会重画页面，iOS 在手指抬起后才合成 click，那时被点的元素已经被替换掉；WebKit 随后把光标放进了手指下方能编辑的地方，也就是这一页的正文。
  - 上面的第 1 条（重画导致计时超时）在 Chromium 6 倍降速下没能复现，不是这次的主因，但一起做了加固。
- **Fix Summary（V10.71）**：`Public/app.js`。
  - 画布自己处理过的触摸（选中、拖动、双击开始打字），在那个触摸自己的 `touchend` 上取消默认动作，iOS 就不再合成 click。
    - 监听器挂在手指最初按下的那个元素上：重画后这个元素已经不在页面里，document 上的监听收不到它的 touchend。
    - 第一版用了 document 上的全局标记，结果它残留下来，拦掉了下一次正常点击（v112 发现），已改正。
  - 双击计时改为「两次按下之间」（事件时间戳），窗口 450 ms，不再在重画之后才计时。
  - 不影响：拖动、缩放、旋转、图层、撤销 / 重做；画布以外的按钮照常响应点击。
- **Verification**：
  - 模拟器真实触摸（`testTextDoubleTap`，iPhone 17 / iOS 27.2）：修复前双击后 `editing=body`，修复后 `editing=layer`，文字工具条出现。
  - `tests/v167-browser.cjs` 10 项通过：单击只选中；CPU 降速 6 倍、间隔 250 ms 的双击（已选中 / 未选中两种）进入编辑；相隔 1.2 s 不算双击；底部「编辑」可用；编辑后文字、位置、样式不变；拖动、撤销、重做正常。
  - `v111`、`v112`（已有的双击 / 文字测试）通过。
  - 真机：**Pending Device Verification**。
  - 注意：`testTextDoubleTap` 要单独运行；和别的模拟器测试同一次运行时，前面留下的页面会让入口按钮不同。
- **Related**：CAP-006（V10.69 改过「正在输入的文字可以拖动」，要确认没有影响双击）。

<a id="cap-015"></a>
### CAP-015 · 弹层里的主按钮（保存、创建）字号比「取消」小很多

- **Title**：录音「标题」弹层里，「保存」的字明显比下面的「取消」小，看起来不协调。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone）
- **Severity**：P3（只影响观感，按钮能用）
- **Status**：Fixed — Pending Device Verification（V10.71）
- **Affected Build**：0.2.0 (4)（推断：截图 IMG_9461 是 iPhone App）
- **Target Build**：Beta 2（暂定）
- **Steps to Reproduce**：Studio → 选中一段声音 → 更多工具 → 标题 → 看「保存」和「取消」。
- **Expected Behavior**：同一个弹层里的主按钮和次按钮字号协调，主按钮至少不比次按钮小。
- **Actual Behavior**（IMG_9461）：「保存」约 11px、常规字重；「取消」16px 加粗。
- **Evidence**：IMG_9461（Founder 截图，不放进仓库）。2026-11-15 的模拟器截图里，「新建手帐本」的「创建」也比「取消」小。
- **Root Cause（代码确认）**：
  - 主按钮用全局 `.primary`，字号 11px（`Public/styles.css` 约 666 行，早期网页预览手机框时的尺寸）；
  - 底部弹层的「取消」用 `.choose-cancel`，`600 16px`（约 7924 行）；
  - 很多地方给主按钮单独加了更大的字号（例如写字面板的「完成」、「今天怎么记」的开始按钮），但「标题」弹层的「保存」、新建手帐本的「创建」等没有，所以保留了 11px。
- **影响范围**：所有没有单独设置字号的 `.primary` 按钮。具体有哪些需要一次全面清点（TBD）。
- **清点结果（2026-11-15）**：新建手帐本「创建」、今天怎么记「开始写」、备份「下载备份文件」、恢复「选择备份文件」都是 11px；旁边的「取消 / 以后再说」是 16px 600。
- **Fix Summary（V10.71）**：`Public/styles.css` 新增 `dialog .primary { font: 600 16px var(--ui-sans) }`，只作用在弹窗和底部弹层里。
  - 页面里的 `.primary` 不变。
  - 弹窗里已经单独设置过字号的（`.export-choice .primary`、`.collab-invite .primary`）优先级更高，保持原样。
  - 修复后清点：创建、开始写、下载备份文件都是 16px 600。
- **原来的建议方向**：
  - 定一套按钮字号（例如弹层里的主 / 次按钮都是 16px 600，页面里的小按钮保持现状）；
  - 先改底部弹层和表单弹窗里的主按钮，避免一次改动全局 `.primary` 影响所有页面；
  - 修改前后各截一次图对比。
- **Verification**：`tests/v168-browser.cjs`（「创建」16px）；上面的清点。真机：**Pending Device Verification**（录音「标题」弹层的「保存」）。
- **Related**：CAP-002（同一个「标题」弹层）、CAP-010（「新建手帐本」的「创建」按钮）。

---

<a id="cap-016"></a>
### CAP-016 · My Books「写一页」没有正确关联目标手帐；新手帐「记录新的一页」显示别的手帐的页

> **2026-11-15 第二部分（P0，V10.76）**：Founder 报告「新手帐记录错误关联已有手帐」（IMG_9476、IMG_9477），按要求合并到本条，不新建 ID；级别升为 **P0**。详情见本条末尾「第二部分」。

- **Title**：在 My Books 里从某本手帐（例如「毛孩子」）点「写一页」，打开的不是这本手帐的新一页，而是今天已有的日记（其他手帐里的 6 页）。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone）
- **Severity**：**P1**
  - 核心写作流程走错地方；
  - 而且会**改动已有数据的归属**：只要点了「写一页」再返回，今天这一天就被整天移进了那本手帐（见 Root Cause）。
  - 不是 P0：没有内容被删除，页面、文字、照片都还在，可以改回来。
- **Status**：Fixed — Pending Device Verification（V10.72，加入 Alpha Stabilization Sprint 01）
- **Affected Build**：0.2.0 (4)（推断：截图 IMG_9462 / IMG_9463 是 iPhone App）。代码里这个行为由来已久，固定链接和更早的构建也一样。
- **Target Build**：下一个构建（未上传，V10.72）
- **Steps to Reproduce**：
  1. 今天已经在「我的手帐」里写了几页。
  2. My Books → 点开另一本手帐（例如「毛孩子」）→「写一页」；或者进入这本手帐的页面 →「添加一页」。
  3. 看打开的页面；什么都不写，点 ‹ 返回。
  4. 回到「我的手帐」和「毛孩子」，看今天这一天在哪本里。
- **Expected Behavior**：
  - 打开这本手帐的一张新的空白页，日期是今天，「记到」是这本手帐；
  - 不打开、不修改其他手帐里已有的页面；
  - 保存后这一页属于这本手帐；
  - 什么都不写就返回：不留下空白页，原来的数据一点不变。
- **Actual Behavior**（修复前）：
  - 打开的是今天已有的那一天（Founder 截图里是 6 页的日记）；
  - 同时把**这一天本身**的手帐改成了「毛孩子」，即使什么都没写，返回时也会保存这个改动。
- **Evidence**：IMG_9462、IMG_9463（Founder 截图，不放进仓库）。
- **Root Cause（代码确认）**：`Public/app.js`，书架的 `shelf-write` 和书本页的 `book-new-entry`。
  - 两处都是 `openStudio(今天)` 之后 `changeEditor((e) => { e.bookId = book })`：打开今天整天，再把**一天**的 `bookId` 改成这本手帐；
  - 一天里没有自己 `bookId` 的页都跟着这一天走，所以整天（封面和这些页）都显示到了另一本手帐里，原来的手帐里就看不到了；
  - `changeEditor` 会把编辑器标记为「改过」，返回时保存，所以只是点进去再出来也会改动数据。
  - 首页的「写一页」（`startPage`）一直是对的：在今天新加一页，只设置这一页的 `bookId`。
- **同一天多篇记录 · 数据模型检查**：
  - 现有模型**支持**：一天是一条记录（按日期），里面有多页，每一页可以有自己的 `bookId`（`page.bookId || day.bookId`）。首页「写一页」、今天的故事都已经这样用。
  - 所以**不需要改数据库结构，也没有做任何迁移**。
  - 已知限制（不是这次修的范围）：
    - 一天的封面和手帐的「记录项」（自定义字段）属于这一天的手帐；
    - 所以如果今天已经写在「我的手帐」，再从「毛孩子」加的一页上不会出现「毛孩子」的记录项。
    - 今天还没写任何东西时，「写一页」会让这一天直接属于那本手帐（和以前一样），记录项可以照常填。
    - 如果以后要让每一页都能填自己手帐的记录项，需要单独设计（把记录项存到每一页上，旧数据保持不变），先请 Founder 决定。
- **Fix Summary（V10.72）**：`Public/app.js` 新增 `writeInBook`，书架「写一页」和书本页「添加一页」都改用它。
  - **今天已经有内容**（任何手帐）：在今天新加一页，只给这一页设置 `bookId` = 这本手帐，打开这一页。今天这一天的 `bookId`、其他页、页面顺序都不动。
  - **今天还没有内容**（没有记录，或只有空白页 / 示例）：和以前一样打开今天，这一天属于这本手帐。不涉及任何其他手帐的数据。
  - **什么都不写就返回**：把新加的空白页拿掉。
    - 如果没有别的改动，把这一天的草稿恢复成打开之前的样子（原来有草稿就放回原来的草稿，没有就不留），不保存任何东西；
    - 如果同时改了别的地方（例如改了另一页），只拿掉空白页，其他改动照常保存。
    - 提示「这一页没有写内容，没有留下空白页。」
  - 从书架写一页**不再改变首页「随手写」默认的手帐**：首页「写一页」原来会记住上次选的手帐，同一个函数被书架用时也会记住，测试发现这样下一次首页随手写会写进刚才那本手帐，已关掉。
  - 没有任何自动的数据修复：已经被移走的那一天不会被自动改回去（见下）。
- **已经受影响的数据（Founder 需要自己确认，不做自动修复）**：
  - 如果修复前在「毛孩子」里点过「写一页」，那一天（例如 11 月 14 日）现在可能整天显示在「毛孩子」里，而不在「我的手帐」里。内容都在，没有丢。
  - 改回去：打开那一天 → 选中**封面** → 页面信息 →「记到」选「我的手帐」。没有单独设置手帐的页会一起回到「我的手帐」。如果那一天没有封面，就逐页在页面信息里把「记到」改回「我的手帐」。
  - 再逐页看一下：「记到」不是「我的手帐」的页，是当时在别的手帐写的，按需要改。
  - 为什么不自动修：App 分不清「一天属于毛孩子」是这个 Bug 造成的，还是用户自己选的；自动改会改错用户自己的选择。
- **Verification**：
  - `tests/v169-browser.cjs` 20 项通过（合成数据）：
    - 空白的一天：写一页后不写就返回，不留下空白日 / 空白页；
    - 今天已有「我的手帐」的一页：从 A 的「添加一页」打开的是新的空白页，不是原来那一页；提示「写进『A』」；页面信息「记到」是 A；
    - 场景 1：从 A 写的一页属于 A；今天这一天仍属于「我的手帐」，原来的页内容、顺序、归属都没变；日期是今天；
    - 场景 2：从书架 B「写一页」也是新的空白页，写的一页属于 B，A 的页和原来的页都没变；
    - 场景 5：已有页的一天，「添加一页」/「写一页」后不写就返回，记录和草稿与之前完全一样；
    - 场景 4：重新打开 App 后，A、B 各有 1 页，「我的手帐」只有原来的页；
    - 空白的一天从 A 写，这一天属于 A；再从 B 写，新的一页属于 B，A 的这一天一点没变；
    - 书架写一页不改变首页随手写的默认手帐。
  - 已有测试：`v3`（书本页「添加一页」后填记录项）、`v35`（书架写一页）通过；其他相关测试见 agent.md。
  - 真机：**Pending Device Verification**（步骤见 BETA_RELEASE_PLAN.md 的 CAP-016 验收）。
- **Related**：首页「写一页」（`startPage`，行为正确，没有改）。

#### 第二部分 · 新手帐「记录新的一页」显示别的手帐的页（P0，V10.76）

- **Reported Date**：2026-11-15 · **Source**：Founder（真实 iPhone）· **Evidence**：IMG_9476、IMG_9477（Founder 截图，不放进仓库）
- **Severity**：**P0**（Founder 定级）：新建的空手帐一打开就看到另一本手帐的 6 页，用户会以为数据串了、甚至在别的手帐的页上改动。
- **Steps to Reproduce**：
  1. 今天已经在「我的手帐」里写了几页（例如 6 页）。
  2. 新建一本手帐 A（书本页显示 0 天 · 0 页）→ 点「记录新的一页」。
  3. 看编辑器：页码、底部的页面条、「整理」。
- **Expected**：只看到 A 的一张新空白页（第 1 页 · 共 1 页）；看不到也改不到其他手帐的页；同一天在 A、B 各自记录互不串联；页数只算这本手帐的。
- **Actual（修复前，V10.72 之后）**：新的一页确实属于 A（归属在 V10.72 已修对），但编辑器打开的是**整一天**：页码「第 7 页 · 共 7 页」，页面条和「整理」里列出「我的手帐」的 6 页，可以翻过去改、删、合并、移动。
- **Root Cause（代码确认）**：
  - 数据模型：一天一条记录，里面的页各有自己的 `bookId`（`page.bookId || day.bookId`）。编辑器 `openStudio(date)` 按**日期**加载这一天的全部页，没有「当前手帐」的概念。
  - V10.72 只修了**写到哪里**（新页属于 A，不再整天搬走），没有修**显示哪些页**：页码、页面条（封/1/2…）、整理、合并、删除、移到另一页、上下移动都按整天的页计算。
  - 所以问题不在 bookId 传递，也不在保存：保存用的是正确的 A；是编辑器的显示和导航范围错了。
- **Fix Summary（V10.76，`Public/app.js`，只改显示和导航，不改数据）**：
  - 新增编辑器的「手帐范围」`studioScope`：从某本手帐打开（书本页「记录新的一页」/ 书架「写一页」/ 从这本手帐的阅读器或书本页「编辑」这一页）时，编辑器只显示、只能翻到、只能整理这本手帐的页；首页、日历等按天打开时照旧显示整天。
  - 范围内：页码「第 n 页 · 共 m 页」、页面条（封面只在这一天属于这本手帐时出现）、整理 / 合并 / 删除、移到另一页的目标、上下移动（只和同一本手帐的相邻页交换，其他手帐的页位置不动）、目录。
  - 在范围里新加的页属于这本手帐。
  - 删掉这本手帐在这一天的最后一页：离开编辑器回到这本手帐，**不清空这一天**，其他手帐的页都还在。
  - 写完 / 取消返回：回到打开它的那本手帐的书本页（以前 `navigate("books")` 会清掉 `selectedBook`，回到整个书架）。
  - 不改数据库结构、不迁移、不自动重新分配任何已有页的归属。
- **Verification**：`tests/v173-browser.cjs` 20 项通过（合成数据，Chromium）：
  1. 空白手帐 A 记录第一页：只显示「第 1 页 · 共 1 页」，页面条只有 [1]，没有 B 的内容；整理只列出 A 的页；写完 A 的页属于 A，B 的页没变；
  2. 同一天从 B 记录：只显示 B 的页，新的一页属于 B，A 的页没变；
  3. 写完返回回到手帐 A 的书本页；
  4. 不写就返回：没有空白页，数据没变；
  5. 从 A 的阅读器编辑：只显示 A 的页，改 A 不影响 B；删掉 A 唯一的一页，B 的页都还在、这一天没有被清空、B 的页顺序不变；
  6. 重新打开 App 后 A、B 的页数各自正确；
  7. 原有的页没有丢失、没有被移到别的手帐；没有页面错误。
  - 相关回归：v169（20）、v170（30）、v171（21）、v35、v158、v112、v160、v137（8）、v141（10）通过。
  - 真机：**Pending Device Verification**（步骤见 BETA_RELEASE_PLAN.md 的 CAP-016 验收，第二部分）。
- **V10.77 收窄范围**（全量回归 `tests/v51` 发现）：V10.76 把「只显示这本手帐的页」也加到了首页 ＋ 快速记录（它也走 `startPage`），于是首页记录完一页再打开今天，只看得到一本手帐的页、看不到这一天的封面。P0 要求的是**从某本手帐进入**时隔离，首页 ＋ 是按天记录的流程。现在只有 `writeInBook`（书架「写一页」、书本页「记录新的一页」）和从这本手帐的阅读器 / 书本页编辑时限定范围；首页 ＋ 和日历照旧显示整天。v51、v169、v173 和 26 个快速记录相关测试通过。

<a id="cap-017"></a>
### CAP-017 · 长书名显示不完整：封面模板、书架卡片、书本页（Long Title / Cover Typography）

- **Title**：较长的手帐本名字（例如「如果我的名字非常长」）在部分封面模板上被裁掉、挤压，或只剩一个字掉到下一行。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone）
- **Severity**：P2（名字看不全，但不影响数据；完整名字在封面下方也有）
- **Status**：Fixed — Pending Device Verification（V10.73 封面；V10.75 书架卡片、书本页，书脊见 CAP-020）
- **Affected Build**：0.2.0 (4)（推断：截图 IMG_9464 / IMG_9465 是 iPhone App）
- **Target Build**：下一个构建（未上传，V10.73 + V10.75）
- **Steps to Reproduce**：
  1. 新建手帐本，名字输入「如果我的名字非常长」；
  2. 在封面风格里切换模板，也打开「查看更多封面」。
- **Expected Behavior**：
  - 每个模板都完整显示名字，不超出封面，按模板的文字区自动换行，必要时缩小字号，但有合理的最小字号；
  - 特别窄的模板有自己的长标题排法；
  - 选择预览、创建后的封面、书架缩略图一致；
  - 中文、英文、中英混合、超长名字都要测。
- **Actual Behavior**（IMG_9464 / IMG_9465）：
  - 表单里日系杂志的小预览只显示「如果我的名」；
  - 咖啡小票、复古票根、食谱卡片等把最后一个「长」字单独放到下一行。
- **审查（2026-11-15，修复前）**：
  - 22 个模板 × 6 种名字 × 3 种尺寸（选择封面网格、书架拉出的书、书本页），共 396 个组合，125 个有问题。
  - 6 种名字：9 字中文、20 字中文、英文、长英文、中英混合、单字。
  - 问题类型：
    - 被模板的行数限制（line-clamp）藏掉、被省略号截断、超出封面被裁掉（经典封面在书本页上 4 行时裁掉最后一行）；
    - 单字落到最后一行；
    - 日系杂志的竖排标题字号按字数缩小，20 个字时只有约 3 px。
  - 另外两点：
    - 表单小预览（92 px 宽）给所有封面的标题强制了 13 px，这是给经典封面用的，杂志和主题封面因此在小预览里被裁掉（截图 1 的原因）；
    - 名字变长后，经典封面的第 4 行会压到底部的郁金香装饰，拼贴封面的英文长名会压到「DAILY LIFE · NOV 2026」。
- **Root Cause（代码确认）**：
  - 每个模板的标题框都是固定的：位置、宽度、字号（随封面宽度缩放）、最多几行；
  - 没有任何地方根据名字长度调整，只有日系杂志按字数缩字号。
- **Fix Summary（V10.73）**：
  - 新增 `Public/js/cover-fit.mjs`，封面画出来之后检查标题。适用于所有地方：选择封面、表单预览、书本页、书架、首页、阅读器。检查三点：
    - 每个字都在可见区域内；
    - 没有被行数限制或省略号藏掉；
    - 没有压到封面上的其他文字或装饰（贴纸、胶片孔、邮票、邮戳、条码）。照片除外：杂志封面本来就是字压在照片上。
  - 放不下时：
    - 逐步缩小字号，最小到模板原字号的 55%；
    - 模板限制了行数时，可以多用一行（不能碰到别的元素）；
    - 还放不下（例如 60 个字的名字）才保持最小字号，并在能显示的行数末尾用「…」。
  - CSS `text-wrap: balance`：换行更均匀，不会只剩一个字在最后一行。
  - 日系杂志：
    - 中文名字 ≤10 字竖排一列，11～20 字两列，更长三列，字号按每列字数算；
    - 英文或中英混合的名字（中日文字少于七成）横排在照片下方。
  - 拍立得（生活碎片）：白边里的名字可以两行。
  - 表单小预览的固定字号只用于经典封面。
  - 只改绘制，不存任何东西，不改数据。
- **Verification**：
  - 审查脚本修复后：528 个组合（加上表单小预览）0 个问题。
  - 字号：书本页（封面宽 190 px）上，9 字名字最小 13.9 px，20 字名字最小约 9 px；都不低于模板原字号的 55%。
  - `tests/v170-browser.cjs`（与 CAP-018 / 019 同一个文件）：6 种名字 × 22 个模板都完整、不碰到其他元素、没有单字一行；表单小预览完整；60 字名字不会跑到封面外面。
  - 真机：**Pending Device Verification**。
  - 注意：`text-wrap: balance` 需要 iOS 17.5 以上；更早的系统照常换行，最后一行可能只有一个字，但不会被裁掉。
- **范围扩大（2026-11-15 第二次，Founder「Bookshelf Typography Bugs」Bug B，合并到本条，不新建 ID）**：
  - 真实案例「如果我的名字非常长」，涉及：创建弹窗、封面模板缩略图、大封面预览、书架书脊、书本页、书架卡片。
  - 期望：
    - **书脊**：显示尽可能多的字，必要时用省略号，不裁切汉字和标点（见 CAP-020）；
    - **封面**：按模板文字区换行和适度缩放（V10.73 已做）；
    - **书架卡片**：最多两行，超出用省略号；
    - **书本页**：完整显示，自然换行。
  - 要求：优先检查共享排版逻辑，不对每个模板单独打补丁。
- **审查（V10.75）**：
  - 封面（缩略图、大预览、表单小预览、书本页大封面、书架拉出的封面、首页）V10.73 已经由同一个 `cover-fit.mjs` 处理，不需要再改。
  - 创建弹窗的名字输入框是普通单行输入框，长名字可以左右滚动，不需要改。
  - **书架拉出的卡片**（`.pulled-copy h2`）和**首页手帐卡片**（`.lib-now b`）：没有行数限制，长名字把卡片撑高，可能压到右上角的「···」。
  - **书本页标题**（`.book-detail-copy h2`）：没有换行规则，超长英文单词可能超出宽度。
- **Fix Summary（V10.75，共享 CSS，不分模板）**：
  - 卡片名字最多两行，超出用「…」（`-webkit-line-clamp: 2`），右边给「···」留出位置；
  - 书本页完整显示，自然换行（`overflow-wrap: anywhere`）；
  - 书脊：见 CAP-020，与封面共用 `cover-fit.mjs` 的「画好后检查」机制。
- **Verification（V10.75）**：
  - `tests/v172-browser.cjs`：书架卡片的长名字最多两行、不压到「···」；书本页完整显示中文长名字和长英文名、不超出宽度；首页卡片最多两行。
  - 真机：**Pending Device Verification**。
- **Related**：CAP-018、CAP-019（同一个封面系统）；CAP-020（书脊）；CAP-E003（杂志封面的标题字体）。

<a id="cap-018"></a>
### CAP-018 · 封面不一致：选择页 / 大预览 / 创建后的示例照片不同（Cover Consistency）

- **Title**：在「查看更多封面」选了「毛孩子名牌」，选择页上是比格犬，创建后封面上变成了柯基和约克夏。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone）
- **Severity**：**P1**：用户看到并选定的封面，创建时被不声不响地换了，违背「选什么就是什么」。
- **Status**：Fixed — Pending Device Verification（V10.73 修创建前后；V10.74 修同一页面缩略图和大预览，统一封面配置）
- **Affected Build**：0.2.0 (4)（推断：截图 IMG_9465 / IMG_9466 是 iPhone App）；这个行为从 V10.54（主题封面）起就有。
- **Target Build**：下一个构建（未上传，V10.73 + V10.74）
- **Steps to Reproduce**：
  1. 新建手帐本，输入名字；
  2. 「查看更多封面」→「毛孩子名牌」→「用这个封面」；
  3. 「创建」，看书本页的封面照片。
- **Expected Behavior**：
  - 模板、照片、装饰、布局、颜色、文字位置都和选择时一致；
  - 示例照片要说明是示例，不能在创建时无提示地换成另一张；
  - 区分模板示例图和用户自己的照片。
- **Actual Behavior**：选择页是一张照片，创建后的封面是另一张。
- **复现（2026-11-15，修复前，浏览器）**：
  - 选择封面网格、大预览、表单预览都是 `LD-photo-happy-dog.jpg`（比格犬）；
  - 创建后书本页是 `LD-photo-running-pups.jpg`（柯基和约克夏）；
  - 保存的数据：`coverTemplate: "pet-tag"`（正确），`coverImage: ""`（没有自己的照片，用示例照片）。
- **Root Cause（已确认，不是两套渲染逻辑）**：
  - 选择页、预览、书本页、书架都用同一个 `coverHTML`，模板 id 也正确保存了。
  - 问题在于：封面没有自己的照片时，示例照片是按这本书的「种子」从照片库的同一主题里挑的（`personal-ui.mjs` 的 `seedOf` / `coverPhotoRef` / `extraPhotoRefs`），种子是 `book.id || book.title`。
    - 新建时草稿还没有 id，于是按**名字**挑，选到比格犬；
    - 点「创建」时才生成 id，种子变了，就挑成了另一张。
  - 同样的问题也会出现在 6 个杂志封面和其他主题封面上（只要没有选自己的照片）。
  - 已有手帐本有 id，打开编辑时照片是稳定的，所以只影响新建。
- **Fix Summary（V10.73）**：
  - 打开「新建手帐本」时就生成这本书将来的 id（已有的 `pendingId` 字段，创建时本来就用它）；挑示例照片时，没有 id 就用这个 `pendingId`。选择页里看到的就是创建后的那一张，改名字也不会换照片。
  - 弹窗判断「新建 / 编辑」仍然看 `book.id`，没有改。
  - 示例照片在名字下方和「选择封面」里注明：「封面上是示例照片，创建后保持这一张；想用自己的照片，在『封面照片』里换。」选了自己的照片或图库照片之后，这句话不再显示。
  - **已有手帐本不变**：它们本来就按自己的 id 挑照片，这次没有改挑选规则，所以已有封面的照片一张都不会变。
  - 没有改数据结构，没有迁移。
- **Verification**：
  - 修复后同一流程：网格、大预览、表单、书本页都是同一张。
  - `tests/v170-browser.cjs`：
    - 网格 = 大预览 = 表单预览 = 书本页 = 书架 = 重新打开 App 后 = 编辑时，都是同一张照片；
    - 保存的是 `pet-tag`，没有写入别的照片；
    - 有示例说明；选了图库照片后说明消失；
    - 取消编辑，封面不变。
  - 真机：**Pending Device Verification**。
- **已受影响的手帐本**：修复前新建的手帐本，封面照片已经是创建后的那一张（例如柯基和约克夏），这次不会再变。想换回选择时看到的那张，在编辑 →「查看更多封面」→「封面照片」里选。App 不会自动改。
- **新证据（2026-11-15 第二次，Founder 真机 IMG_9467，合并到本条，不新建 ID）**：
  - 新建手帐，名字「看看」，选「植物标本」：选中的缩略图是彩色花束，顶部大预览却是粉色樱花；名字同步了，照片没有。
  - 说明问题不只在创建保存之后，创建过程中的预览阶段也有。
- **复现（V10.72，即 0.2.0 (4) 同一套代码，浏览器）**：
  - 名字「看看」→ 选「植物标本」：缩略图 `bouquet`，大预览 `cherry-blossom`，与截图一致。
  - 名字「我家的猫」：大预览 `succulent`，缩略图仍是 `bouquet`。
  - V10.73（第一次修复后）：植物标本已一致。但「日系杂志」在名字「我家的猫」时，缩略图仍是咖啡（`coffee-cheers`），大预览变成猫（`lazy-cat`）。所以 V10.73 只修了一半。
- **根因（第二部分，代码确认）**：
  1. **缩略图用的是过期状态**：
     - 封面风格的缩略图在打开弹窗时画一次（那时名字为空）；
     - 之后输入名字，`refreshBookPreview` 只把缩略图里的标题文字换掉，照片不重画；
     - 大预览每次都按最新草稿重画。
     - 同一份草稿，两个视图一个是旧状态、一个是新状态。改颜色、分类等也是同样的问题。
  2. **示例照片跟着名字变**：
     - 杂志封面和几个主题封面（生活碎片、复古票根、简约杂志）按「分类 + 名字」里的关键词选照片主题（猫 → 宠物，旅行 → 旅行）；
     - 第一次修复去掉了 id 的变化，但名字仍然会改变照片主题。
  3. **其他视图另有规则**：
     - 书架的书脊、分享 PDF 用的是另一个函数挑封面照片；
     - 主题封面在这两处可能和封面本身不同。
     - 缩略图对经典封面还会去掉你的照片，大预览不会。
  - 排除项：
    - 不是随机图：挑选是确定的；
    - 不是旧缓存或异步加载：图片地址在画的那一刻就定了；
    - 不是 React 状态：这是纯 HTML/JS，过期的是缩略图的 DOM；
    - 创建时没有重新生成模板配置（模板 id 一直正确）；
    - 保存和重新加载不会替换图片资源。
- **Fix Summary（V10.74，统一的 Cover Configuration）**：`Public/js/personal-ui.mjs` 的 `coverPhotos(book, catalog, template)` 是封面照片的**唯一来源**。
  - 使用它的地方：缩略图、大预览、「查看更多封面」、书本页、书架（封面和书脊）、首页、阅读器、分享 PDF。
  - 模板、文字、颜色、字体、装饰本来就只从这本书的数据画出来，没有第二套。
  - 顺序：
    1. **自己的照片**（`coverImage`）永远在第一位，不会被示例照片替换；
    2. **随书保存的示例照片**（新增可选字段 `coverSample: { template, own, photos }`），只在模板和自己的照片都没变时使用；
    3. 否则按 id（创建中用 `pendingId`）和模板主题算出来。
  - **创建 / 编辑过程中（草稿）示例照片不跟着名字变**：只看 id 和分类。所以输入名字不会换照片，切换风格也不会留着上一个风格的照片。
  - **创建或保存时，把当时显示的示例照片和书一起保存（`coverSample`）**：以后改名字、图库更新、规则调整都不会再换。
  - **缩略图不再停在旧状态**：草稿里任何影响封面样子的值变了（照片、分类、颜色、字体、装饰、模板），缩略图都重画；只有名字是原地替换文字（打字流畅），而名字已经不影响照片。
  - 缩略图对经典封面也保留你的照片，和大预览一致。
  - 草稿标记（`coverDraft`）、`pendingId` 不会被保存。
  - 「四季流转」按设计跟季节换照片，不保存示例照片。
  - 没有用强制刷新掩盖问题。
- **已有数据**：
  - 已有手帐本没有 `coverSample`，仍按原来的规则（id + 分类 + 名字）计算，封面一张都不变。
  - 打开编辑时，先把它**此刻显示的**示例照片固定在草稿里，所以在弹窗里改名字不会换照片；保存时一起存下。这一步只是把现在的样子存下来，不是迁移。
  - Swift `JournalBook` 增加可选的 `coverSample`（`CoverSample` 结构），Core 测试覆盖有和没有两种情况。
- **Verification（第二部分）**：
  - `tests/v171-browser.cjs` 21 项通过：
    - 「看看 + 植物标本」缩略图 = 大预览；封面风格里 6 个样式选中后大预览都立即等于缩略图；「查看更多封面」同样；
    - 「毛孩子名牌」切到「植物标本」不再是狗；
    - 依次输入 4 个名字，所有缩略图和大预览的照片都不变；
    - 创建后保存了植物标本和那张照片；草稿标记没有被保存；书本页、书架、重新打开 App 后都是同一张；
    - 编辑时改名、保存，照片不变；
    - 上传自己的照片后换 5 个样式，都用自己的照片，缩略图 = 大预览；保存为 `media:`，重新打开仍是；
    - 3 本已有手帐的封面没有变，打开编辑后不改直接保存也不变。
  - `tests/v170`（第一部分）仍通过。
  - 真机：**Pending Device Verification**。
- **Related**：CAP-017、CAP-019。

<a id="cap-019"></a>
### CAP-019 · 新建手帐的中文封面标题默认用黑体（Founder 决定）

- **Title**：中文封面标题默认使用黑体风格。
- **Reported Date**：2026-11-15
- **Source**：Founder 决定
- **Severity**：P2（观感；IMG_9466 里「毛孩子名牌」的标题是默认的楷体风格）
- **Status**：Fixed — Pending Device Verification（V10.73）
- **Affected Build**：0.2.0 (4)
- **Target Build**：下一个构建（未上传，V10.73）
- **现状（修复前）**：
  - 新建手帐的 `coverFont` 默认是 `elegant`：英文是 Cormorant，中文回退到打包的楷体风格字体（LD-chinese）；
  - 主题封面和经典封面跟随这个字体；6 个杂志封面的标题是固定的系统黑体（-apple-system / PingFang SC）。
- **需求**：
  - 新建手帐默认黑体；
  - 不覆盖已有手帐的字体，用户仍可选别的；
  - 预览、书架、书本页一致；中文、英文、混合都正常。
- **Fix Summary（V10.73）**：
  - 「新建手帐本」的草稿 `coverFont: "hei"`（V10.71 加入的系统黑体：PingFang SC / Hiragino Sans GB / 微软雅黑 / Noto Sans SC），字体列表里默认选中「黑体」。
  - 已有手帐本：存了字体的照旧；没存字体的，绘制时仍回退到原来的 `elegant`，所以样子不变。打开编辑再保存，也不会改成黑体。
  - 英文、数字在黑体下用同一字体族的西文字形（PingFang），中英混合正常。
  - 杂志封面的标题本来就是系统黑体，所以新手帐在所有封面上都是黑体。CAP-E003（杂志封面是否跟随所选字体）仍待决定。
- **Verification**：
  - `tests/v170-browser.cjs`：新建时默认选中黑体；创建后保存为 `hei`；书本页、书架的标题字体是黑体；编辑时仍是黑体；已有手帐本的字体没有被改。
  - `tests/v168`（字体列表）仍通过。
  - 真机：**Pending Device Verification**（iPhone 上应显示苹方）。
- **Related**：CAP-E001 / CAP-E002（字体列表）、CAP-E003。

<a id="cap-020"></a>
### CAP-020 · 书架书脊：中文标点竖排异常、长书名截断不完整（与 CAP-017 关联）

- **Title**：同一层书架放 5 本书时，书脊上的竖排书名里，中文标点位置不对、显示不完整，长书名断得不自然。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone，IMG_9468）
- **Severity**：P2（书名看不清，但不影响数据；完整书名在书架卡片和书本页上）
- **Status**：Fixed — Pending Device Verification（V10.75）
- **Affected Build**：0.2.0 (4)（推断：截图是 iPhone App）
- **Target Build**：下一个构建（未上传，V10.75）
- **Steps to Reproduce**：
  1. My Books 里建几本书，让同一层放满 5 本；
  2. 书名用带中文标点的，例如「一个书架放五本！」「？」「测试！？」「我的手帐：第一本」；
  3. 看书脊上的竖排文字。
- **Expected Behavior**：
  - 中文标点正确显示，不被裁切；竖排阅读顺序正确；标点不与相邻的字重叠；
  - 空间不够时有明确的截断方式；
  - 不出现半个汉字或不完整的符号；
  - 不能靠全局缩小字号解决。
- **Actual Behavior**（IMG_9468）：杂志类书脊上「一个书架放五本！」的「！」变成角落里的小记号，「？，3」的标点位置奇怪；经典书脊上长书名被截断。
- **Root Cause（代码确认）**：两种书脊用了两套不同的写法。
  1. **杂志类书脊**（深色照片）：
     - 没有用竖排，而是把文字放进「横排、宽 1.2 个字」的盒子里，让每个字自动换行叠下来；
     - 所以中文标点保持**横排**的字形和位置（「！」「，」「。」落在格子的左下角或靠边），半角符号和数字挤在一格里；
     - 字号按字数整体缩小（`124px / 字数`），长书名的字越来越小。
  2. **经典书脊**（纸质颜色）：
     - 用了 `writing-mode: vertical-rl`，但字体是封面字体（打包的楷体风格字体），不一定有竖排标点字形；
     - 超出时靠 CSS `text-overflow: ellipsis`，WebKit 在竖排下不画省略号，所以只是直接裁掉，可能裁到半个字。
  3. **书脊宽度**：固定 50～58 px，并且不允许收缩（`flex: 0 0 auto`），窄屏上 5 本加「＋」可能放不下，最后一本跑出书架。
- **Fix Summary（V10.75，一套共享的书脊排版，两种书脊共用）**：`Public/js/cover-fit.mjs` 新增 `spineTitleHTML` / `fitSpineTitle`，`Public/app.js` 的两种书脊都改用 `spineTitle()`。
  - **真正的竖排、单列不换行**：`writing-mode: vertical-rl` + `text-orientation: mixed`（汉字直立、拉丁文横躺，和印刷书脊一样）。
  - **标点用竖排字形**：中文标点和全角符号放在带竖排字形的系统字体里（苹方 / 冬青黑 / Noto CJK），所以「！？：，。「」——……」都是竖排的样子和位置。
  - **中文书名里的半角「!?」直立**；1～2 位数字**纵中横**（`text-combine-upright`），3 位以上的数字和拉丁文一样横躺。
  - **截断**：
    - 放不下时按**完整字符**截断，用 `Intl.Segmenter`，emoji 和组合字符不会被拆开；
    - 末尾加竖排「…」；
    - 用最后一个字形的实际边界判断是否放得下，不会出现半个字或半个符号；
    - 截断处不留下「、，。：」这类标点再接「…」。
  - **不按字数缩小字号**：杂志书脊固定 13px，经典书脊固定 14px。
  - 完整书名保存在 `data-title`，按钮的无障碍标签里也是完整书名。
  - **书脊宽度**：可以收缩到 38px，窄屏上 5 本加「＋」也放得下。
- **Verification**：
  - `tests/spine-title.test.mjs` 5 项通过：标点、直立、纵中横、拉丁文、转义、emoji 不拆。
  - `tests/v172-browser.cjs` 21 项通过：
    - Founder 的标题以及全角 / 半角标点、数字、英文、超长中文；
    - 1、3、5 本一层，393 / 320 / 375 / 430 宽；
    - 每个字形完整、在书脊里，显示的是书名开头，放不下才用「…」，书脊都在书架上；
    - 竖排、「!?」直立、纵中横；字号没有缩小；重新打开后一致。
  - 测试环境说明：
    - 容器里原来只有文泉驿字体，Chromium 竖排中文时每个字的高度几乎为零（字叠在一起），无法测量；
    - 装上 Noto Sans CJK 后正常，v172 才能做尺寸检查；没有可用竖排度量时，测试会跳过尺寸检查并打印说明。
  - **iOS 模拟器**（`tools/mac/ios-shelf-check.sh`，iOS 27.2 WebKit，iPhone 自带苹方，新建的模拟器、合成书名，用完删除）：
    - iPhone 17（402pt）、iPhone SE 3 代（375pt）、iPhone 17 Pro Max（440pt）：1、3、5 本一层，11 本书脊，**0 个问题**（每个字形完整、在书脊里、从书名开头显示、放不下才用「…」、都在书架上，字号 13 / 14px）。
    - 截图确认：「！」「？」「：」「「」」「——」「……」都是竖排字形；「第3本!?」的 3 和 !? 直立；英文横躺；「如果我的名字非常长」在杂志书脊上完整显示。
    - Pro Max + 系统最大字号（Dynamic Type accessibility-XXXL）：结果和正常字号**完全一样**。App 界面用固定 px 字号，不跟随系统字号，书架不会因此变样。
  - 真机：**Pending Device Verification**。
- **Related**：CAP-017（长书名，同一套共享排版）。

---

<a id="cap-021"></a>
### CAP-021 · 首页「我的手帐」不按书架顺序，而是显示最近写过的一本

- **Reported**：2026-11-15 · Founder · **P1** · **Status**：Fixed — Pending Device Verification（V10.77，0.2.0 (5)）
- **Steps**：书架上的第一本是 A；在 B 里写一页 → 回到首页。
- **Expected**：首页「我的手帐」显示书架第一本 A；写页、改内容、改封面都不改变首页显示哪一本；书架顺序重开后不变；第一本删除后换成新的第一本；书架为空显示空状态；不改任何页的归属和日期。
- **Actual（修复前）**：首页显示 B（最近写过的那本）。
- **Root Cause**：`homeLibraryHTML` 按 `bookLastWritten`（页的 `updatedAt`）排序选第一本；书架用的是 `state.books` 的数组顺序（拖动 / 往前放会直接改它）。两处用了两套规则。
- **Fix**：首页改用 `state.books` 的顺序（书架唯一的顺序来源），第一本在前，其余两本按书架顺序。Captain 的「最近在写哪本」仍按最近写过（那是它本来的意思）。不改数据。
- **Verification**：`tests/v174-browser.cjs` 17 项（书架第一本 = 首页；写别的手帐不换；往前放后首页跟着变；重开不变；改别的书名不换；第一本删除后自动换；书架为空显示空状态；页的日期和归属不变）。`tests/v102` 按新规则更新。真机 ⏳。

<a id="cap-022"></a>
### CAP-022 · 首页「X 月 X 日更新」晚上提前一天（用了 UTC 日期）

- **Reported**：2026-11-15 · Founder（iPhone 截图：手机 11 月 14 日 11:37，卡片「11 月 15 日更新」）· **P1** · **Status**：Fixed — Pending Device Verification（V10.77）
- **Root Cause（代码确认）**：页的 `updatedAt` 用 `toISOString()` 存（UTC），首页取了它的前 10 个字符，即 **UTC 日期**。美东晚上 7 点（夏令时 8 点）以后，UTC 已经是第二天。截图时间按 12 小时制应是晚上 11:37（= UTC 04:37，第二天），和这个原因一致。
- **检查范围**（逐项看过代码）：记录日期（`entry.date`）由 `dateKey()` 按本地日历生成，**一直正确**，从不经过 UTC；日期字符串都用 `T12:00:00` 本地正午解析，没有 `new Date("YYYY-MM-DD")` 的 UTC 午夜问题；EXIF 拍摄时间按本地时间解析；备份 / 提醒用的是本地 `dateKey()`；Swift `DayKey` 用设备时区。另一处同类问题：本机测试日志的「活跃天数」用了 UTC 日期，一并改了。
- **Fix**：`model.mjs` 新增 `localDayOf(stamp)`：时间戳 → 手机所在时区的日期；`YYYY-MM-DD` 原样返回。首页「更新」日期和 Captain 的「最近在写」都用它。存储格式不变（`updatedAt` 仍是 UTC ISO 时间）。
- **历史数据**：**没有日期偏移**。记录日期从来是本地日期，`updatedAt` 是正确的 UTC 时间；问题只在显示。不需要也没有做任何数据修改。
- **跨时区**：同一个修改时间按手机**当前**所在时区显示（例如纽约 11 月 14 日 23:37 写的，在上海看是 11 月 15 日更新）；页的记录日期在任何时区都不变。
- **Verification**：`tests/v174-dates.test.mjs` 8 项（在子进程里设 `TZ`：纽约 23:00–01:00、夏令时开始 / 结束两天、洛杉矶、上海、奥克兰、UTC、记录日期不变、旅行）；`tests/v174-browser.cjs`（浏览器时区 America/New_York，时钟拨到 11 月 14 日 23:37：记录日期 11-14，修改时间 04:37Z，首页写「今天更新」）。真机 ⏳。

<a id="cap-023"></a>
### CAP-023 · 删除「我的手帐」后，新的一天写进一本不存在的书

- **Found**：2026-11-15 · Books 代码审查（运行复现）· **P1** · **Status**：Fixed — Pending Device Verification（V10.77）
- **Steps**：只有「我的手帐」（空）→ 新建 X → 书架「···」删除「我的手帐」→ 日历 → 添加 → 写字。
- **Actual（修复前）**：这一天存成 `bookId: "daily"`，书架上没有这本书：页在日历里能看到，在 My Books、阅读器、PDF 里都看不到。
- **Root Cause**：`openStudio` 新建一天时写死 `bookId: "daily"`，没检查书架上还有没有这本。
- **Fix**：`defaultBookId()`：「我的手帐」在就用它；否则用首页上次写的那本，再否则书架第一本。**只用于新建的一天**，已有的天不改。
- **已受影响的数据**：如果有人以前删过「我的手帐」再写过，那些天的 `bookId` 仍是 `daily`。没有自动修复（不自动改归属）；在 Alpha 里发生的概率很低（需要先删掉「我的手帐」）。如需修复，单独设计「把无主的页移到某本书」并经 Founder 确认。
- **Verification**：`tests/v175-browser.cjs`（CAP-023 4 项）。

<a id="cap-024"></a>
### CAP-024 · 书本页写着「1 天 · 1 页」，列表却是空的

- **Found**：2026-11-15 · Books 代码审查（运行复现）· **P1** · **Status**：Fixed — Pending Device Verification（V10.77）
- **Steps**：新建手帐 →「记录新的一页」→ 写几个字 → 等自动保存 → 关掉 App（或刷新）→ 打开这本手帐。
- **Actual（修复前）**：页数「1 天 · 1 页」，下面的列表却显示「手帐本的第一页，等你来写」；书架「···」也因为「有 1 页」不能删除。
- **Root Cause**：书本页列表 `bookDays`（`day.mjs`）只读已保存的天；页数 `bookCounts` 用 `daysOf`（已保存 + 还在草稿里的天）。两套规则。
- **Fix**：`bookDays` 改用和页数相同的 `daysOf` + `dayPageShown`（隐藏的日封面也不列出），页的归属用 `page.bookId || day.bookId`。不改数据。
- **Verification**：`tests/v175-browser.cjs`（CAP-024 3 项）。

<a id="cap-025"></a>
### CAP-025 · 书架「···」先给「删除」，确认后又拒绝

- **Found**：代码审查 · **P2** · **Status**：Fixed — Pending Device Verification（V10.77）
- **Root Cause**：「···」按页数判断（0 页 → 给删除），删除时按「有没有一天还指向这本书」判断（一天的封面 / 记录项属于它、页在别的书里）。
- **Fix**：两处用同一个判断 `bookLinkedDays`；还连着记录时不给删除按钮，直接说明「这本书还连着 N 天的记录……暂时不能删除」。**不为了能删除而移动任何数据**。
- **Verification**：`tests/v175-browser.cjs`（4 项）。
- **2026-12-03 更新**：这个修法挡住了「0 天 · 0 页」但某天还写着这本书的手帐（Founder 真机「看看」），见 [CAP-037](#cap-037)。V10.105 起删除只看真正的内容，并有「最近删除」，不再出现阻止说明。

<a id="cap-026"></a>
### CAP-026 · 从书架「···」编辑后旧弹层不关；从阅读器封面编辑后离开阅读器

- **Found**：代码审查（运行复现）· **P2** · **Status**：Fixed — Pending Device Verification（V10.77）
- **Fix**：`saveBookForm` 保存后关掉书架的「···」弹层；在阅读器里编辑时留在阅读器（封面显示新名字）。
- **Verification**：`tests/v175-browser.cjs`（5 项）。

<a id="cap-027"></a>
### CAP-027 · 按标签筛选时「往前放 / 往后放」看起来没反应

- **Found**：代码审查（运行复现）· **P2** · **Status**：Fixed — Pending Device Verification（V10.77）
- **Root Cause**：`stepBook` 在完整书架里和相邻的书交换，邻居可能是被筛掉看不见的书；按钮是否可点也按完整书架算。
- **Fix**：按钮带上**看得见的**邻居（`data-to`），用 `moveBookTo` 移到它前 / 后；可点与否按看得见的书架。
- **Verification**：`tests/v175-browser.cjs`（4 项）。

<a id="cap-028"></a>
### CAP-028 · 小屏底部弹层里的输入框贴着键盘

- **Found**：全量回归 `tests/v164`（375×667，Captain 第一次起名字：输入框底边 = 键盘顶）· **P3** · **Status**：Fixed — Pending Device Verification（V10.77）
- **说明**：V10.69 的代码在这个容器里同样失败；原因是本会话为书脊测试装了 Noto CJK 字体，中文行高变了约 1 px，所以不是代码回归。但「贴着键盘」本身不好看。
- **Fix**：`styles.css` 给底部弹层里的输入框加 `scroll-margin-bottom: 14px`，滚到可见时下面留 14 px。只影响滚动位置。
- **Verification**：`tests/v164` 34/34。

<a id="cap-029"></a>
### CAP-029 · 首页「照片手帐」没有问放进哪本，编辑器里「放进」已替人选好

- **Reported Date**：2026-11-18 · **Source**：Founder · **Severity**：P1（有多本手帐时，不留意就会把页存进别的手帐；不丢数据，但归属错了）· **Status**：Fixed — Pending Device Verification（V10.79）
- **Steps to Reproduce**：书架有 A、B 两本 → 首页「照片手帐」→ 选两张照片 → 编辑器顶部「放进」已经是某一本（上次记的、今天这一天的或书架第一本）→ 直接保存。
- **Expected**：选完照片先问「这页放进哪本手帐？」，按书架顺序，点了才进编辑器；关掉不放进任何一本、照片还在。只有一本时直接进并写明；没有时先建一本。
- **Root Cause**：`today-photos` 的 `quick.book = lastQuickBook() || todayEntry()?.bookId || books[0]`，替人选好；`startStory` 再从页面上读这个值。另外两处隐患一起修：故事里改「放进」时，如果做了日封面，会改整天的 `bookId`，没有自己 `bookId` 的其他页会跟着搬；工作室「记到」改日封面时也一样。
- **Fix Summary**：一个共用的选择面板 `openBookPicker`（书架顺序、当前 ✓、「上次选的」只做标记）；首页照片选好后暂存 `pendingPhotos`，选了手帐才 `startPage` + `startStory(…, 选中的书)`；关掉保留照片（提示 + 「选手帐」，再点「照片手帐」直接回来）；一本直接进；没有手帐走现有新建表单，建好继续、取消保留照片。故事编辑器「放进」改成按钮（长名字截断，箭头和日期都在），打开同一面板。工作室顶部加「放进 · 书名」，读这一页真实的手帐；换本 = 只改这一页的 `bookId`（同一个 id，不复制），编辑器跟着这一页走；「记到」也走同一个规则。`model.mjs` `setPageBook`：日封面换本时，跟着天的其他页先固定在原来的手帐。保存时再按最后选的手帐核对一遍（手帐被删了就留草稿、请重新选），连点保存只存一次。
- **Verification**：`tests/v183` 68 项（A–E 全部 + 一本 / 没有手帐 / 长名字 / 连点保存）、`tests/v183-move.test.mjs` 4 项 ✅；真机 ⏳。

<a id="cap-030"></a>
### CAP-030 · 「换个页面背景」难找；点页面空白处弹出「写字 · 改字体」

- **Reported Date**：2026-11-18 · **Source**：Founder（截图）· **Severity**：P2 · **Status**：Fixed — Pending Device Verification（V10.79）
- **Steps to Reproduce**：今天的故事 → 想换页面背景 → 只有工作室「添加照片」面板底部有「换个页面背景」；在故事里点页面上不是照片的地方 → 弹出「写字 · 改字体」。
- **Root Cause**（浏览器复现）：故事编辑器里点纸上任何不是照片的地方都打开写字面板（`story-tap` 设计如此：「点别处 = 写字」），故事里没有背景入口，所以想换背景的人会点到写字。两个背景入口本身没有走错面板（工作室的入口打开的是「背景与纸张」）。另一个在 iPhone 上会出现的情况：关面板的那一下，系统补发的点击落到下面的页面上，也会打开写字面板。
- **Fix Summary**：「自定义」改成小菜单：「页面背景」和「更多编辑」（原来的工作室）。「页面背景」和工作室「添加照片 → 换个页面背景」打开同一个面板（用现有的 `backdropHTML`）：先在面板里的小页上预览，「应用」才写进这一页，「取消」或关掉什么都不变（连续预览多次也一样），只影响当前这一页；照片、文字、日期、排版不变；故事里「换个排版」后选好的背景保留。关面板后 400 ms 内、落在同一位置（40 px 内）的点击不再打开写字面板；点别处照常可以写字。
- **Verification**：`tests/v183` 入口 / 预览 / 应用 / 取消 / 保存重开 / 误弹检查 ✅（关掉保护后误弹检查会失败，确认测试有效）；真机 ⏳（系统补发点击只能在真机上确认）。

<a id="cap-031"></a>
### CAP-031 · 弹窗里「取消」的字比主按钮小很多（CAP-015 的修复不完整）

- **Reported Date**：2026-11-18 · **Source**：Founder（真实 iPhone，IMG_9563，不放进仓库）· **Severity**：P3（只影响观感，按钮能用）· **Status**：Confirmed — 等 Founder 决定是否修复（没有改代码）
- **Affected Build**：TestFlight 0.2.0 (6)（截图里是 iPhone App）；固定链接 V10.80 同样
- **Steps to Reproduce**：书架 → 一本空的手帐 →「···」→ 删除 → 看确认框里的「取消」和「删除」。
- **Expected**：同一个弹窗里两个按钮字号协调，「取消」不比主按钮小很多。
- **Actual**（IMG_9563）：「删除」16px 加粗，「取消」约 10px 常规字重，「取消」还带着一圈较粗的聚焦描边（弹窗打开时第一个按钮自动获得焦点）。
- **Root Cause（代码确认）**：CAP-015（V10.71）只加了 `dialog .primary { font: 600 16px }`；次按钮仍用全局 `.secondary`（`Public/styles.css` 约 682 行，`font-size: 10px`，早期网页预览时的尺寸）。所以以前是主按钮太小，现在变成次按钮太小。影响所有弹窗里用 `.secondary` 的按钮：通用确认框（`#confirm-cancel`：删除手帐 / 页面、放弃等所有 `askConfirm`）、导出视频的「取消」、以及 `app.js` 里弹层中的「关闭 / 取消」类按钮（`close-dialog`、`choose-close` 等）。
- **修复建议**：`dialog .secondary` 也用和主按钮同一套字（例如 `500 16px var(--ui-sans)`，最小高度一致），只作用在弹窗里，页面上的 `.secondary` 不变；同时把确认框打开时的焦点描边改成只在键盘操作时显示（`:focus-visible`），手指点开时不显示粗框。改完要清点所有弹窗截图对比（中英文、375 宽小屏），并在真机上看确认框。
- **Target**：建议下一个构建（等 Founder 说「开始修复」）。
- **Verification**：TBD。

<a id="cap-032"></a>
### CAP-032 · 「编辑图片」顶部按钮顶到状态栏里（反复出现的安全区问题）

- **Reported Date**：2026-11-18 · **Source**：Founder（真实 iPhone，IMG_9566，不放进仓库）· **Severity**：P1（「跳过 / 完成」在状态栏区域里，iOS 会抢走那里的点按，可能点不到；同类问题以前在手绘板出现过 P0）· **Status**：Fixed — Pending Device Verification（V10.81）
- **Steps to Reproduce**：工作室 → 照片 → 从相册选择一张 → 出现深色「编辑图片」→ 看顶部。
- **Actual**：「跳过」「编辑图片」「完成」贴着时间、信号栏；「跳过」上还有一个聚焦框；下面两角是圆角（说明是一个居中的卡片，不是全屏）。
- **Root Cause（代码确认）**：全屏弹窗的安全区一直是「一个页面一个页面」补的：手绘板（V10.46，`.draw-top`）和裁剪画面（`.ce-top`）各自在顶栏上加 `env(safe-area-inset-top)`，照片墙查看器、页面管理在容器上加；**编辑图片（`dialog.photo-editor`）和照片素材（`dialog.scene-dialog`）从来没有加**。它们是 `height: min(930px, 100dvh)`、居中、圆角 24 的卡片；iPhone App 里网页铺满整个屏幕（外壳 `contentInsetAdjustmentBehavior = .never`，`viewport-fit=cover`），所以卡片顶在 y≈0–13，顶栏只有 12px 内边距，正好落在状态栏 / 灵动岛里。「跳过」的框是 `showModal()` 把焦点给了第一个按钮。所以每做一个新的全屏页面，这个问题就会再出现一次。
- **Fix**：安全区只由一层负责——全屏弹窗本身（`Public/styles.css`「V10.81 · Full-screen dialogs own the safe area」）：iPhone App 里 `photo-editor / draw-dialog / scene-dialog` 正好是整个屏幕（top 0、不居中、无圆角），`photo-editor / draw-dialog / crop-editor` 用 `padding-top: var(--sat); padding-bottom: var(--sab)`，照片素材只加顶部；里面的顶栏（`.pe-top / .draw-top / .ce-top`）去掉自己的 `env()`，只留普通内边距——不会加两次。键盘弹起时（在「文字」里打字），这些弹窗跟着可见区域，不再额外加一次状态栏高度。照片墙查看器和页面管理原来就在容器上，统一改成同一个变量 `--sat / --sab`。顶栏改成三列网格，标题在正中间；「跳过」至少 44×44、15px；打开时焦点给标题，不再给「跳过」画框。
- **Regression test**：`tests/v185-browser.cjs` C 组：5 种 iPhone 尺寸（SE、13/14、15/16/17、15/16 Pro Max、17 Pro Max，安全区 20 / 47 / 59 / 59 / 62）× 两个入口（添加照片、已有照片「调整」）+ 裁剪画面 + 键盘弹起，量「跳过 / 标题 / 完成」在状态栏下方 0–22px、标题居中 ±2px、容器顶边 0 且只加一次安全区、工具栏在底部安全区上方。`tests/v145` 改为检查安全区在容器上、顶栏上没有。
- **Verification**：浏览器模拟 ✅；iOS 模拟器真实 `env()` 测量见 agent.md（V10.81）；**真机 ⏳**。

<a id="cap-033"></a>
### CAP-033 · 工作室里选中照片后没有「配文」入口

- **Reported Date**：2026-11-18 · **Source**：Founder（IMG_9567：选中照片后的工具是 形状、裁剪画面、调整、替换、移到、顺序、图层、删除）· **Severity**：P2 · **Status**：Fixed — Pending Device Verification（V10.81）
- **历史调查**：照片配文是 V10.19（「杂志模式：每张照片写一句」）做的：文字存在**照片图层自己身上**（`caption`，按照片图层 id 关联，不按时间或顺序），页面上由一个绑定的文字图层显示在照片正下方（`bind: "caption"`、`captionOf: <照片 id>`，显示时从照片读文字）。入口一直只在「今天的故事」：点照片 →「Aa 给这张写字」/「写字」面板里的照片条。工作室的照片工具从 V10.1 起就没有配文按钮（V10.20 改成 形状 / 裁剪画面 / 调整 / 替换），所以**不是被删、隐藏或改名**，而是入口不一致：从首页「今天的故事」进来可以写，从「自定义 → 更多编辑」、阅读器「编辑」、书里新建、工作室里加照片进来都不能写（已有配文只能在纸上点那行字改）。照片编辑器的「文字」是另一回事：把字画在照片**上面**（`edit.text`，会烧进图片），不是照片下方的配文，两者保持不变。
- **数据**：旧配文全部还在、能读（`caption` 字段从 V10.19 起没变，Swift `StickerLayer.caption / captionOf` 也在）；配文和整页文字（`title / body`）是不同字段，互不影响。
- **Fix（恢复历史设计，不新建配文系统）**：工作室选中照片时工具栏第一个是「配文」，打开和「写字」同样样子的面板（照片缩略图条、「照片 n / N」、输入框），写的就是同一个 `caption`；这一页上还没有这张照片的那行字时，在照片正下方加一行（标成排版生成的，重新排版时按照片的配文重新放，不会重复）；改字只改这一行；清空或「删除配文」去掉这张照片的配文和它那一行，别的照片不动。一次打开 = 一步撤销。替换照片沿用 V10.29 规则：同一个图层 id，所以配文跟着位置留下。新逻辑在 `Public/js/photo-caption.mjs`（单元测试 `tests/v185-caption.test.mjs`）。
- **Verification**：`tests/v185` B 组 ✅（新增 / 编辑 / 删除、两张独立、替换保留、自动排版后一行不重复、保存重开、旧页面配文读取和修改不影响另一张和整页文字、撤销）；**真机 ⏳**。

<a id="cap-034"></a>
### CAP-034 · 「从相册选择」弹出英文的系统菜单，多点一步

- **Reported Date**：2026-11-18 · **Source**：Founder（IMG_9564 / IMG_9565）· **Severity**：P2 · **Status**：Fixed — Pending Device Verification（V10.81，需要新的 iOS 构建）
- **Root Cause**：「从相册选择」点的是网页的 `<input type="file" accept="image/*" multiple>`。在 iPhone 的 WKWebView 里，这种输入框一定先弹 WebKit 自己的菜单「Photo Library / Take Photo / Choose Files」——网页没有办法让它直接进相册。菜单的语言跟着 **iPhone 的系统语言**，不跟 App 里选的界面语言（App 包里有 zh-Hans 资源；系统是英文时菜单就是英文）。
- **Fix**：「添加照片」最上面两个入口：
  - **从相册选择**：iPhone App 里由外壳直接打开系统照片图库（`LittleDaysPhotoPicker.swift`，PHPickerViewController：可多选、按选择顺序、不需要照片访问权限、只拿到选中的照片；HEIC 按最兼容格式给 JPEG，和以前 WebKit 给的一样）。照片写到临时文件夹，网页通过 `littledays://app/__picked/<名字>` 读回来，再交给**原来的同一个输入框**——导入、修图、排版、保存都是原来的代码。用完删掉临时文件。在线链接 / 浏览器里没有外壳，就照旧打开文件选择。
  - **拍一张照片**：新的 `<input type="file" accept="image/*" capture="environment">`，WebKit 直接打开相机（不弹菜单），拍好的照片交给同一个输入框。
  - 取消、拒绝相机权限、读不出来：草稿不变；读不出来时提示「这几张照片没能读进来，再试一次吧」，不加任何东西。
  - 「换照片 → 从相册选择」也走直接打开相册。
- **无法控制的部分**：系统照片图库和相机界面本身的文字跟随 iPhone 系统语言（系统是英文就显示英文），App 不能改。
- **Verification**：`tests/v185` A 组 ✅（替身代替原生图库）；iOS 模拟器真实图库见 agent.md；相机只能在真机上测；**真机 ⏳**。

<a id="cap-035"></a>
### CAP-035 · 「编辑图片 · 文字」打完字直接点「完成」，第一下没反应

- **Found**：2026-11-18，V10.81 回归测试（`tests/v185` C4）· **Severity**：P2 · **Status**：Fixed — Pending Device Verification（V10.81）
- **Root Cause**：标题输入框失去焦点时（`change` 事件）整个编辑器重画一遍（`photo-editor-ui.mjs`，V3.6 起），并把焦点放回输入框。点「完成 / 跳过 / 别的标签」时先失去焦点 → 重画把刚按下的按钮换掉 → 这一下点按丢了，键盘还会再弹回来。
- **Fix**：不再整体重画；只在需要时补上「删除文字」按钮。
- **Verification**：`tests/v185` C4 ✅；真机 ⏳。

<a id="cap-036"></a>
### CAP-036 · 「把这一页存成图片」打开分享面板，不是存进照片

- **Reported Date**：2026-11-18 · **Source**：Founder（真机，阅读器「···」→「把这一页存成图片」；截图里分享面板只有 AirDrop、信息、邮件、微信、拷贝、指定给联系人、打印、更多，没有「存储图像」；文件 Capiday-2026-11-17.png）· **Severity**：P2（功能能用但语义不对、多一步，且和「分享这一页」重复）· **Status**：Fixed — Pending Device Verification（V10.82，需要新构建）
- **Root Cause（代码确认）**：
  1. 网页里「存成图片」是用 `<a download>` **下载**这张 PNG（`Public/app.js` `exportReaderPage`，V10.78 CAP-E004）。
  2. iOS 外壳把所有不是备份的下载都交给 `UIActivityViewController`（`LittleDaysWebShellView.swift` `downloadDidFinish`）——也就是分享面板。所以「存成图片」和「分享这一页」最后都是同一个面板。
  3. App 的 Info.plist 没有 `NSPhotoLibraryAddUsageDescription`。没有这条说明，iOS 不会在分享面板里提供「存储图像」，所以面板里连「存到照片」都没有。
- **Fix**：
  - 新增 `LittleDaysPhotoSaver.swift`（消息 `littleDaysSavePhoto`）：网页把画好的 PNG（base64）交给外壳，外壳用 `PHPhotoLibrary` + `PHAssetCreationRequest.addResource(with: .photo, data:)` **原样**存进照片（不重新编码、不转 JPEG，仍是 2160 × 2700 PNG，文件名 `Capiday-日期.png`）。只申请「仅添加照片」（`.addOnly`），不读相册。
  - iOS 回答之后才告诉网页（`window.capidayPhotoSaved`）：成功才显示「已保存到照片」；不允许 → 页面内对话框说明「没有保存」，有「去设置」（打开系统设置里开铺手帐的页面）；受限制（屏幕使用时间）/ 写入失败 → 提示原因，不显示已保存。
  - 加了 `NSPhotoLibraryAddUsageDescription`（pbxproj 两个配置 + 中英文 InfoPlist.strings）。
  - 「分享这一页」不变（系统分享面板，同一张 PNG）；在线链接 / 浏览器里「存成图片」照旧下载。
  - 保存、分享都不改页面数据；当前页面和草稿不受影响。
- **Verification**：`tests/v186-browser.cjs` 19 项 ✅（照片桥替身）；iOS Debug 构建 ✅（BUILD SUCCEEDED，Info.plist 里有新说明）；模拟器 XCUITest（`SaveUITests`）已写好但**这次被 Mac 的自动安全检查拦下、没有运行**；**真机 ⏳**。

<a id="cap-037"></a>
### CAP-037 · 书架显示「0 天 · 0 页」的手帐删不掉

- **Reported Date**：2026-12-03 · **Source**：Founder（真机截图：手帐「看看」，书本页「私人 · 0 天 · 0 页」，「···」里红字「这本书还连着 1 天的记录……暂时不能删除」；另一本长书名手帐的「···」里是「这本书里有 3 页……请先把这些页面删除或换到别的书」）· **Severity**：P1（用户不能管理自己的书架，且没有任何办法自己解决）· **Status**：Fixed — Pending Device Verification（V10.105，需要新构建）
- **Related**：CAP-025（V10.77 的修法：删除前按 `bookLinkedDays` 判断，「还连着记录」就不给删除——本条就是这个规则挡住的情况）。
- **Root Cause（代码确认）**：书架、书本页、日历、阅读器的页数都用 `pages.mjs` 的 `visiblePages` / `bookCounts`；而删除前的判断 `bookLinkedDays` 用的是另一套规则：只要某天（已保存或草稿）的 `bookId` 还写着这本书，或者那天有一页属于它，就算「连着」。「看看」的情况是：某一天当初建在「看看」里，这一天自己的页面是空的，里面的页都在别的书里——计数规则不把它算作页（所以 0 天 0 页），删除规则却把它算作「连着 1 天」。两套规则不一致，结果是显示可以删、实际删不了。还有示例日、被草稿覆盖的旧记录也会出现同样的不一致。
- **Fix**（V10.105，没有清空数据库、没有跳过检查、没有删除任何还有内容的记录）：
  - 删除只看真正的内容（与计数同一个 `visiblePages` 规则）：0 页的手帐可以删除（轻确认），那天只是改为指向它的页所在的手帐，那天和它的页都不动；什么都没有的空日子随书进「最近删除」，恢复时原样回来。
  - 有内容的手帐不再被阻止：三种方式——移到「最近删除」（推荐，30 天可恢复）、把内容转到另一本再删除、永久删除（两次确认）。
  - 新增「最近删除」（`Public/js/trash.mjs`，`state.trash`，软删除），书架「···」菜单改为固定的五项，删除放最后、不显示红色阻止说明。
- **Verification**：`tests/v211.test.mjs`（10 项，含「0 天 0 页 + 那天还写着这本书」）、`tests/v211-browser.cjs`（118 项，zh / en，含「看看」场景 T2）、`tests/v175-browser.cjs` CAP-025 部分改为新规则（0 页的书给出「删除手帐本」）。**真机未确认**：需要在 0.3.0 (10) 上用原来的「看看」按截图步骤删除一次，确认那天的页面仍在原来的手帐里。


<a id="cap-038"></a>
### CAP-038 · 普通「从相册选择」时 Live Photo 的动态没有一起导入

- **Reported Date**：2026-12-03 · **Source**：开发自查（V10.106「Live / 静态」需求在 Xcode 模拟器里核对时发现）· **Severity**：P2（Live Photo 变成普通照片，没有数据丢失；相册里的原图不受影响）· **Status**：Fixed — Pending Device Verification（V10.106，需要新构建）
- **Related**：V10.104 原生 Live Photo；Founder 需求「上传照片要可以选择 live 或者静态」（V10.106）。
- **Steps to Reproduce**（V10.104 / V10.105 构建，模拟器）：首页 + → 今天怎么记 → 照片 + 一句话 → 选照片（可多选）→ 选两张 Live Photo → 完成 → 生成 → 保存。
- **Expected**：保存后的页面上有 LIVE 标记，长按会动。**Actual**：没有 LIVE，只有静态照片。同样两张照片从「分享与创作 → 选择照片和视频」导入时有动态（V10.104 当时只在这条路径上核对过）。
- **Root Cause（代码确认 + 模拟器确认）**：`LittleDaysPhotoPicker.swift` 普通选图用 `preferredAssetRepresentationMode = .compatible`（系统直接给转好的 JPEG），这种方式下拿不到 Live Photo 的配对视频；「分享与创作」用的是 `.current`（原始文件），所以只有那条路径有动态。
- **Fix**（V10.106）：需要动态时（「Live」或「每次询问」）普通选图也用 `.current`；静态照片仍由 `copyOne` 转成 JPEG（和「分享与创作」同一段代码）。用户选了「静态」时仍用 `.compatible`，并且不复制动态。
- **Verification**：Xcode 模拟器（「Capiday Memory Check」）用 V10.106 构建按上面的步骤：选两张 Live Photo + 一张普通照片 → 出现「Live Photo」询问，两张都列出 → 第二张切成静态 → 保存后第一页有 LIVE、第二页没有。**真机未确认**：iPhone 上 HEIC 原图、iCloud 里的照片要在 0.3.0 (10) 上确认。

<a id="cap-039"></a>
### CAP-039 · 「写一句 / 自己写」页打字时保存栏浮在屏幕中间、页面跟着每个字跳动

- **Reported Date**：2026-12-04 · **Source**：Founder 真机反馈（「write a line 有bug 页面 每次输入文字都很不顺畅」，3 张 iPhone 截图，英文界面 Write freely）· **Severity**：P2（凡是从首页「写一句」或每日一问「写下来」进来打字的人都会遇到，按钮被遮、内容乱跳，体验明显受损；没有数据丢失，草稿每个字都会存下）· **Status**：Fixed — Pending Device Verification（V10.108，2026-12-04 Founder「修复」后开发；需要新构建在真机确认）
- **Related**：CAP-002（标题编辑时键盘遮挡）、CAP-012（打字时面板布局，V10.95 键盘估算）、CAP-028。同属「键盘弹起后的排版」，但本条是「写一句」页自己的保存栏和预览，不是重复。
- **Steps to Reproduce**（V10.107，Xcode 模拟器「Capiday Memory Check」已复现；Founder 的 iPhone 上同样）：
  1. 首页往下 → 小卡片「写一句 / Write a line」（或每日一问卡片「写下来」）→ 进入「自己写 / Write freely」。
  2. 点输入框，键盘弹起。
  3. 输入几个字（中文或英文）。
- **Expected**：保存栏贴在键盘上方（或在内容最后面），不盖住任何按钮；打字时页面不动，只有输入框里的字在变。
- **Actual**：
  - 键盘一弹起，「到手帐工作室里继续 / 保存」那一栏就停在屏幕中间（模拟器里约在键盘上方 80pt 处），盖住「说一句」的下半截和「加照片」；「放进 · 选一本手帐 / 日期」和「手帐预览」反而露在这一栏和键盘之间（Founder 截图 1–3、模拟器截图一致）。
  - 打字后约 0.3 秒，下面的「手帐预览」整页重画一次，页面高度变化，iOS 为了让光标保持可见会重新滚动，所以每打几个字画面就跳一下；英文截图里「放进」那一行被顶出屏幕上方、「说一句」被栏盖住。
- **Root Cause（推测，代码已看过，尚未逐项验证）**：
  1. `.jot-actions` 用 `position: sticky; bottom: 0`（`Public/styles.css` 「保存 stays in reach」一段）。sticky 的「底」是页面滚动区 / 布局视口的底，而 iPhone 键盘弹起后 WKWebView 只缩可见区域（visualViewport），不缩布局视口；App 里已经有的键盘坐标（`html.kb-open`、`--vv-h`、`--vv-top`，见 `updateVisibleArea()`）这一页没有用上，所以这一栏落在两者之间的错误位置。
  2. 输入事件（`app.js` 的 `[data-jot-text]` input 监听）每个字都同步写一次 `localStorage` 草稿（`keepJotDraft`，含照片列表），并在 280ms 后用 `sharedCanvasHTML` 把整页预览重画（`refreshJotPreview` → `.jot-preview` innerHTML）。预览高度一变，整页高度跟着变，加上 sticky 栏的位置随滚动重新计算，就造成「每次输入都不顺」。
  3. 「舍弃」按钮、保存按钮可用状态随内容出现 / 变化，也会让这一栏换行、高度改变。
- **Fix 建议**（待批准后再做）：
  - 键盘弹起（`html.kb-open`）时，「写一句」页的保存栏不再 sticky：要么跟着可见区域固定在键盘正上方（`top: calc(var(--vv-top) + var(--vv-h))` 再上移自身高度），要么放回内容末尾、不浮动；同时给页面底部留出等高的空间，内容不再被盖住。
  - 打字时不重画预览：键盘弹起时把「手帐预览」收起或停止刷新，收起键盘 / 停止输入 1 秒后再画一次；预览容器固定最小高度，避免高度跳动。
  - 草稿写入改为节流（例如停止输入 500ms 后再写，离开页面 / App 进入后台时立刻写一次），保证不丢字。
  - 保存栏的按钮一开始就占好位置（「舍弃」用 visibility 而不是出现 / 消失），避免换行。
  - 验证：Xcode 模拟器中英文各走一遍复现步骤（空白、打字、长段落、带照片、带每日一问），并补浏览器测试（iPhone 尺寸 + 键盘估算）；最后在 0.3.0 (10) 真机上按复现步骤确认后才能标 Verified。
- **Target Version**：0.3.0 (10)（和 V10.104–V10.107 一起，待 Founder 批准修复）。
- **Verification**：未修复。复现：2026-12-04 模拟器 V10.107 构建，中文「自己写」页，键盘弹起后保存栏停在「说一句」上，输入英文后预览在键盘后面重画。
- **Fix**（V10.108，2026-12-04）：
  - 键盘弹起时保存栏改为贴在键盘线上（`position: fixed`，用键盘协调器的 `--vv-top` / `--vv-h`，和工具面板同一套），一行；页面底部留出栏的高度；栏下面到 iOS ⌃⌄✓ 之间不再露出页面。
  - 键盘弹起时不重画预览（收起后再画，空预览改说「收起键盘，就能看到这一页」）；草稿停手 400ms 后写，离开 / 保存 / 切后台立即写。
  - 「不要了」始终占位（不可见时 visibility: hidden），打第一个字时栏不换行；打字时不在栏里。
  - 打开页面不再自动放光标（iPhone 上程序聚焦不弹键盘，却让页面按「有键盘」排版——Founder 截图 1 的情况）。
  - 客户视角走查（两个 agent，中文 iPhone 17 / SE、英文 iPhone 17 Pro Max / 13，浏览器模拟）后追加：每日一问的问题在打字时缩成一小块、「试试每日一问」卡片收起；「说一句」「加照片」并排（加照片不再被栏盖住、不会误点到「到手帐工作室里继续」）；输入框随内容长高（键盘弹起时有上限，SE 上整框在栏上方）；SE 上栏一行；接近 4000 字显示字数；「不要了」确认不提不存在的录音、按钮红色；英文读屏的保存状态不再是中文；有每日一问的页面装饰贴纸避开问题行。
- **Verification（V10.108）**：`tests/v213-browser.cjs` 中英文 56 项（iPhone 17 / 13 / SE 尺寸、壳内键盘线、打字不滚动不移动、预览不重画、草稿、保存、每日一问、字数、不要了、电脑上仍自动放光标）；相关回归见 agent.md。Xcode 模拟器 V10.108 构建：中文「自己写」和「每日一问」各打一长段（含多次换行），保存栏贴着键盘、页面不动、说一句 / 加照片在栏上方、输入框长到上限后在框内滚动。**真机未确认**：需要在 0.3.0 (10) 上按复现步骤（中文拼音输入、英文各一次）确认后才能标 Verified。
- **验证层级（2026-12-04，V10.109 后）**：Browser Tested ✅（v213 56/56，V10.109 回归仍通过）· Simulator Tested ✅（V10.108 构建，中文）· Real Device Tested ❌ · **Pending Verification**——中文拼音输入法、iPhone SE 尺寸都还没在真机上测，不得标为通过。状态保持 **Fixed — Pending Device Verification**。

<a id="cap-040"></a>
### CAP-040 · 从「每日一问」进入时，问题被自动加进已有的旧草稿

- **Reported Date**：2026-12-04 · **Source**：Founder（V10.108 交付报告「未改的小问题」第一条；Founder：「不接受默认将新问题自动加入旧草稿的逻辑」）· **Severity**：P2（会改动用户已经写好的草稿，还会把两件不相关的事混成一页；没有丢数据）· **Status**：Fixed — Pending Device Verification（V10.109）
- **Steps to Reproduce**（V10.108）：
  1. 「自己写」写一句，不保存直接返回（留下草稿）。
  2. 首页每日一问 →「写一句」。
  3. 打开的是旧草稿，顶上多了今天的问题。
- **Expected**：有草稿时先问「开始新的记录（推荐）/ 继续已有草稿 / 取消」。只有选了继续、并确认「加入问题」后才改原草稿。同一天也不自动合并。
- **Root Cause**：`openJot()` 只有一份草稿（`little-days.jot`），有内容就直接打开；`asked && !jot.prompt` 时把问题写进去。
- **Fix（V10.109）**：
  - **草稿改为多份**（`Public/js/jot-drafts.mjs`，`little-days.jot-drafts`）。旧的那一份在第一次读取时原样搬进来；写入并读回成功后才删旧键。
  - **有草稿就先问**：从每日一问、自己写、提醒进入时，弹出三个选择：
    - 「开始新的记录（推荐）」；
    - 「或者继续一份草稿」（最多列 3 份，另有「全部草稿」）；
    - 「取消」。
  - **继续草稿时**：
    - 草稿没有问题：先问「把今天的问题加到这份草稿上吗？」。点「加入问题」才加；点「不加，直接继续」就原样打开。
    - 草稿已有自己的问题：保持不变。
  - **开始新的记录**：新建一份草稿，旧草稿一个字都不动。
- **验证层级**：
  - Browser Tested ✅：`tests/v214-browser.cjs` B 段测了取消不变、新记录不合并、不加 / 加入问题；`tests/v214-drafts.test.mjs` 测了旧草稿迁移、写入失败时旧键保留。
  - Simulator Tested ✅（V10.109 Debug 构建，「Capiday Memory Check」，中文）：
    - V10.108 留下的旧草稿「Line one」搬进了新列表；
    - 有草稿时进入先出现三选一；
    - 选「开始新的记录」后旧草稿原样保留，首页列出两份。
  - Real Device Tested ❌。
  - **Pending Verification**。
- **Target Build**：0.3.0 (10)（未上传）。

<a id="cap-041"></a>
### CAP-041 · 首页看不到没写完的草稿，也没有地方管理多份草稿

- **Reported Date**：2026-12-04 · **Source**：Founder（同上第二条）· **Severity**：P2 · **Status**：Fixed — Pending Device Verification（V10.109）
- **现状（V10.108）**：草稿只在再次打开「自己写」时出现。离开时提示「下次打开接着写」，首页没有任何入口。
- **Fix（V10.109）**：
  - **首页「继续创作」**：一张低调的虚线卡片，位于照片手帐卡片和小按钮下面、「我的手帐」上面。
    - 显示最近编辑的草稿第一行、放进哪本手帐、多久前编辑。
    - 有多份时，右下角显示「全部草稿 · N」。
    - 没有草稿时完全不出现。不弹提醒，不占 Hero 区域，不加底部导航。
  - **「全部草稿」列表**，每份有三个操作：
    - 「继续写」；
    - 「完成」：直接保存成手帐里的一页，没选手帐本时先问；
    - 「删除」：确认后进「最近删除」，30 天内可恢复，提示条上可「撤销」。
  - 「写一句」页里的「不要了」也改为进「最近删除」。
  - **草稿不算手帐**：草稿不在手帐数据里，不计入完成的手帐、印章和页数。在最近删除里标「草稿」，恢复后回到草稿列表（还是同一份，不会变成两份）。
  - **草稿的照片和声音文件**（和页面完全一样）：
    - 任何清理都不会删掉草稿还在用的文件（`removeUnusedMedia` 现在把草稿引用算作「在用」）。
    - 进了最近删除的草稿，它的文件也算在用，并随备份 / 恢复改名。
    - 只有在最近删除里永久删除（或 30 天到期）后，才清掉别处都不用的文件。
- **验证层级**：
  - Browser Tested ✅：v214 A、C、E 段（402×874 / 375×667 / 430×932，中英文）。
  - Simulator Tested ✅（同上）：
    - 首页「继续创作」卡片显示第一行、「还没选手帐本」、「9小时前编辑」；
    - 两份草稿按最近编辑排序；
    - 点卡片打开这份草稿 →「到手帐工作室里继续」正常。
  - Real Device Tested ❌。
  - **Pending Verification**。

<a id="cap-042"></a>
### CAP-042 · 录音状态不完整；录音时保存只弹提示；离开会丢刚录完的一段

- **Reported Date**：2026-12-04 · **Source**：Founder（同上第三条）+ V10.108 客户视角走查 · **Severity**：P2（离开页面会丢掉没点「用这段」的录音，接近数据丢失，但只影响刚录、还没保存的一段）· **Status**：Fixed — Pending Device Verification（V10.109）
- **现状（V10.108）**：
  - 点「说一句」后立刻显示「录音中 00:00」，其实麦克风还没开。
  - 点停止后，到能试听之前，页面什么都不显示。
  - 录音中「保存」按钮仍然可以点，只弹「先停止录音」。
  - 录完没点「用这段」就返回，这段录音直接丢掉。
  - Studio 录音中「完成」可以点。
- **Fix（V10.109）**：「写一句」和照片墙「补段声音」共用一套状态，每一步都写在页面上：
  1. **准备录音**：「正在准备麦克风…」，可以取消。
  2. **正在录音**：红色边框和红点、「正在录音」、实时计时、实时音量波形、红色「停止」。
  3. **正在处理录音**：「正在处理录音…」；10 秒还没完成就提示失败。
  4. **录音完成**：「录音完成 · 00:12」，可以试听、重录或「用这段」。
  5. **正在保存**：「正在保存录音…」。
  6. **保存成功**：「✓ 录音已保存」。文件写入后读回确认才算成功。
  7. **保存失败**：「录音还在，没有丢」，附「再试一次」。
- **保存按钮和离开页面**：
  - 准备、录音、处理、保存期间，「保存」按钮变灰。
  - 录音完成后点「保存」：先保存这段录音，再保存整页。
  - 录音中返回：先停止、处理完，再存进草稿。
  - 录完没点「用这段」就返回或切到后台：也存进草稿，不再丢。
- **Studio**：录音面板增加「准备」「处理中」两步；录音、处理、保存期间「完成」变灰，点了会提示。
- **录音保存后能否播放（回归）**：
  - 在浏览器里用假麦克风录 2 秒，保存后：
    - 阅读器里真的播放（currentTime 前进）；
    - Studio 里能播放；
    - 刷新页面后，阅读器里还能播放。
  - 都通过（v214 D 段）。
  - **真机 TBD**：iPhone 麦克风、扬声器、静音键。
- **验证层级**：
  - Browser Tested ✅。
  - Simulator Tested ❌：没在模拟器里录音（会弹系统麦克风权限，模拟器也没有真实麦克风）。
  - Real Device Tested ❌。
  - **Pending Verification**。

<a id="cap-043"></a>
### CAP-043 · 提示条遮挡标题 / 返回 / 保存；弹层打开时提示条看不见

- **Reported Date**：2026-12-04 · **Source**：Founder（同上第四条）· **Severity**：P2 · **Status**：Fixed — Pending Device Verification（V10.109）
- **Root Cause**：提示条的位置是每页写死的：
  - 默认离底 90px；
  - Studio 和阅读器里固定在 `top: 64px`（Studio 另一处是 98px）。

  所以出了三个问题：
  - iPhone 顶部安全区约 59px，标题栏正好在 59–110px，提示条压在标题和返回键上。
  - 键盘弹起时，离底 90px 的提示条落在键盘后面或保存栏上。
  - 弹层（`<dialog>`）在最上层，提示条在它后面看不见。
- **Fix（V10.109，全局，所有页面同一套）**：
  - 提示条每次出现时先量一次屏幕，看这些位置：
    - 可见区域：去掉安全区和键盘，键盘线用 iOS 外壳报的位置；
    - 标题栏、标题、返回；
    - 保存 / 完成；
    - 底部导航、键盘上的保存栏、Studio 工具栏；
    - 打开的弹层。
  - 然后显示在不挡住其中任何一个的地方：
    - 一般页面从底部往上找空位；
    - Studio 和阅读器从标题栏下面往下找。
    - 实在没有空位时，选挡得最少的地方。
  - 提示条用 popover 放到最上层；弹层打开时，显示在弹层上方的空白处。
  - 键盘弹起或收起时重新量。
- **验证层级**：
  - Browser Tested ✅：v214 共 15 处，包括首页、打开的草稿弹层、阅读器、Studio、写一句键盘弹起；中英文；402×874 / 375×667 / 430×932。
  - Simulator Tested ✅（同上）：
    - 首页提示条在底部导航上方；
    - Studio 里「写进「My Journal」」在标题栏和「放进 · My Journal」下面，不压标题、返回、完成。这一处是模拟器里发现后补的：`.sv-where` 加进避让列表。
    - 键盘弹起时的提示条没在模拟器里单独看。
  - Real Device Tested ❌。
  - **Pending Verification**：真机上的灵动岛 / 安全区、键盘。

<a id="cap-044"></a>
### CAP-044 · 自动测试 v111（阅读器里改标题）在 Mac 上一直失败（及另外 8 个 Mac 上失败的测试）

- **Reported Date**：2026-12-04 · **Source**：V10.108 回归（V10.107 代码同样失败）· **Severity**：P3 · **Status**：Closed — 测试脚本问题，不是产品 Bug（V10.109 改了测试；没有删测试，没有跳过或放宽断言）
- **现象**：
  - 测试步骤：在阅读器里点「编辑」→ 点标题 → 按 End → 输入「（改）」。
  - 期望「很长的一页（改）」，实际是「很长的（改）一页」。
- **调查**：
  - 点标题后，光标在点的位置（第 3 个字后），这是正确的。
  - 之后按 ArrowRight、⌘→ 或直接输入都正常：字准确出现在光标处，保存后阅读器里重画正确，状态是 Completed。
  - 只有 **End** 不动。在 macOS 的 Chromium 里，End 是「滚到文档末尾」，不是「到行尾」。页面能滚动时，第一次按 End 只滚页面，光标不动。（单独的小页面不能滚，所以 End 看起来能用。）
  - 这个测试是在 Linux 云端会话里写的；Linux 上 End 就是到行尾，所以在那边会通过。
- **结论**：
  - 原因是测试脚本依赖平台按键，**不是**焦点管理、输入框、保存逻辑或异步状态的问题。
  - 中英文输入和现有标题不受影响。同一个组件（Studio 页面上的标题、正文、文字框，`[data-inline]`）点哪里光标就在哪里，打字和保存都正确。
  - iPhone 没有 End 键。
- **改动**：
  - `tests/signed-in.cjs` 增加 `END_OF_LINE`：macOS 用 ⌘→，其他系统用 End。v111 改用它，断言不变。
  - v111 现在 12 组全部通过。
  - 完整回归（146 个浏览器测试）里，还有 8 个在这台 Mac 上失败。用 V10.108 提交单独起服务（8090 端口）跑，同样失败，所以不是 V10.109 引起的。逐个查了原因，都不是产品 Bug，改了测试，断言没有放宽：
    - **v107**（Studio 里改标题）、**v112**（文字框复制粘贴）：
      - 原因同上：End 在能滚的 Studio 页面里不到行尾。v112 还用 Control+C / V，这在 macOS 上不是复制粘贴。
      - 改为 `SS.END_OF_LINE` 和 `ControlOrMeta+C / V`。
    - **v152**（照片墙月份标题）：
      - 照片墙的月份段用了 `content-visibility: auto`，Chromium 在放进页面后的下一帧才排版这一段。在那之前 `innerText` 是空的，用户看到的是正常的。
      - 改为等标题有字后再检查年份。
    - **v51、v154**（手绘撤销 / 重做后像素数一致）：
      - 桌面 Chrome 的画布一开始在 GPU 上，被读取几次后转到 CPU，两种方式画出的笔画边缘差几十个像素（6989 和 6961）。所以第一次画和撤销后重画的数量对不上。
      - 关掉 GPU 画布（`--disable-accelerated-2d-canvas`）后每次都是 6961，撤销 / 重做仍要求完全相等。
      - Linux 上没有 GPU 画布，所以在那边通过。
    - **v52、v53、v180**（分享 / 导出等下载）：
      - 测试注释写的是「这个浏览器不能分享文件，所以保存」，这在 Linux Chromium 上成立。macOS 的 Chrome 有系统分享（`navigator.canShare({files})` 为 true），headless 下分享不会返回，测试一直等下载。
      - 新增 `SS.noFileShare(context)`，让这三个测试明确用「不能分享文件」的浏览器。
    - **v180**：下载修好后，又出现「导出前后手帐数据完全一样」不通过。
      - 差别是两部分：
        - 测试手写的数据第一次被 App 保存时补上了默认字段（mood、template、visibility 等）和记录日；
        - V2（V10.102）设计好的「分享选择记在这本书上（`book.share`）」。
      - 改为先让 App 保存一次再取「导出前」快照；另加一条断言：记住的分享选择必须是 PDF；除此以外数据必须一字不差。
    - v46、v101、v105、v106、v119、v213 也用 End，但落在不能滚动的输入框里，在 Mac 上通过，不改。

<a id="cap-046"></a><a id="cap-047"></a><a id="cap-048"></a><a id="cap-049"></a><a id="cap-050"></a><a id="cap-051"></a><a id="cap-052"></a><a id="cap-054"></a><a id="cap-055"></a><a id="cap-056"></a><a id="cap-057"></a><a id="cap-058"></a>
### CAP-046 – CAP-058 · V10.110 创作体验优化与全局 UI/UX 审查

- **Reported Date**：2026-12-04
- **Source**：Founder 要求做一次全 App 设计审查（「创作页面像手帐，管理页面才像工具」）。问题是按页面走查、截图时发现的。
- **完整报告**：[docs/UIUX_AUDIT_V10_110.md](docs/UIUX_AUDIT_V10_110.md)。里面有每一条的现象、改法、截图位置和真机检查清单。
- **P0**：没有。
- **已修**：
  - CAP-046 写一句改成纸张样式；
  - CAP-047 统一 `--primary`；
  - CAP-048 返回时给选择，放弃修改时恢复旧草稿，只有 1 份草稿时也能删除；
  - CAP-049 线条图标（主路径）；
  - CAP-050 统一叫 Captain；
  - CAP-051 日历这一天顶部「编辑」改为次要按钮；
  - CAP-052 阅读器「更多」分组线、日期空格、书架提示；
  - CAP-054 主题归档：偏好不改写，作品不受影响。
- **待确认（没有实施）**：
  - CAP-051 标题重复；
  - CAP-055 书架「＋」和 NO.00；
  - CAP-056 抽出的书的三个按钮；
  - CAP-057 设置精简；
  - 快速结果栏的图标。
- **数据**：
  - 没有迁移、删除或重建任何用户数据；存储键不变。
  - 新增一个开发用的本机键 `little-days.themes-archive`：默认不存在，等于主题归档。
  - 没有新增数据字段，所以 `Models.swift` 不用改。
- **Verification**：
  - Browser Tested ✅：v215 有 68 项，另外 v184、v213、v214、v52、v65、v192 都已更新并通过；全量回归见 agent.md。
  - Simulator：见 agent.md。
  - Real Device Tested ❌：清单在报告第 8 节。

<a id="cap-059-062"></a>
### CAP-055 – CAP-062 · V10.111 全局 UI Audit 第二轮（Founder 2026-12-04 确认）

- **Source**：Founder「全局 UI Audit 决策确认与下一轮实施」：CAP-055 同意；CAP-056 部分同意（往前 / 往后收进「···」，「放回书架」留在外面，点书架空白处也能放回）；CAP-057 分四部分、开发工具另放；主题归档保持；日历这一天去重复；补完图标；CAP-045 在下一个 TestFlight 前修。
- **已修**（0.3.0 (12)（V10.111））：
  - **CAP-055**：去掉书架上的虚线「＋」书脊，只留右上角「＋」；没有页面的书，书脊不写 NO.00 / 0，卡片写「还没有页面」；一本手帐都没有时，书架上一句话 + 「＋ 做第一本手帐」，木板还在。
  - **CAP-056**：抽出的书只留一个浅色「放回书架」；点书架空白处（不是书脊）也放回；「往前放 / 往后放」在书的「···」里，写「第 N 本，共 M 本」，挪完菜单不关、Toast 提示；按看得见的顺序挪（有标签筛选时也对）；长按拖动不变；没有改动任何现有书架顺序。
  - **CAP-057**：设置分成 个人空间 · 陪伴与偏好 · 数据与隐私 · 帮助与关于；测试记录、实验室、未接入的 AI 开关、「导出附今日清单」（Labs 的清单）放进「内部开发」：实验室开着时自动显示（不会把人关在里面），否则连点版本号七下显示，可以再收起；新本机键 `little-days.dev-mode`（默认不存在）。代码都没删。备份与恢复、最近删除、检查照片和视频、App 锁、首页隐藏今天、隐私说明都留在数据与隐私。没有真实的反馈渠道，所以没有加「反馈」。
  - **CAP-051**（剩下的部分）：纸上已经有同样的字时，页面上方不再重复标题（只是显示，不改数据；没标题的页仍有「＋ 加标题」）；只有一页时不写「第 01 页」；去掉「这一天的故事」这一行；顶部按钮叫「编辑这一天」。
  - **CAP-049**（剩下的部分）：快速结果栏（换一种 / 改一句 / 音乐 / 分享 / 编辑）、录音按钮、声音菜单、音乐弹层标题、墙上便签、故事灵感换成线条图标（新增 shuffle / music / share / mic / upload / spark）。Captain、品牌插画和贴纸没动；Labs 页面低优先级未改。
  - **CAP-059**：日历这一天的数量用单数（1 page · 1 photo · 1 video）。
  - **CAP-060**：SE 键盘打开时，问题缩成一行（放不下用「…」），页面滚动让问题的顶在页面顶部、写字卡片（含「说一句 / 加照片」）在保存栏上面；SE 写字框固定两行高，里面可以滚动。
  - **CAP-061**：手机上弹层打开时 ×、取消不再带聚焦描边（键盘操作仍有）。
  - 文案：「AI 小管家」改成「AI 功能」（角色统一叫 Captain）；Live Photo 的提示改成「设置 → 陪伴与偏好」。
- **待 Founder 决定**：
  - **CAP-062**：快速结果栏页面（`quickResultHTML` / `quickPlaced`）在现在的流程里进不去（没有调用者）。删掉属于功能删除，这次只换了图标、没删。
- **数据**：没有迁移、删除或重建用户数据；存储键不变；新增可选字段 `posterTries`（`Models.swift` 和 Core 测试已加）和本机键 `little-days.dev-mode`。
- **Verification**：Browser Tested ✅（`tests/v216-browser.cjs`；v35、v54、v104、v110、v52、v157、v174、v175、v211 已更新）；全量回归见 agent.md。Real Device Tested ❌ → Pending Device Verification。

<a id="cap-063"></a><a id="cap-064"></a><a id="cap-e005"></a><a id="cap-e006"></a>
### CAP-063 / CAP-064 / CAP-E005 / CAP-E006 · 0.3.0 (12) 真机反馈：整本书风格、管理页面、页面比例（2026-12-04）

- **Source**：Founder 在 TestFlight 0.3.0 (12) 上的 6 张截图：
  - 图 1、图 3：「daily」手帐的整本书风格，选了拍立得、文楷、自动装饰，预览还是原样；
  - 图 2：回忆书「十一月到十二月的回忆」的管理页面；
  - 图 4、图 5：新建手帐「dd」、新建弹层里没有页面比例；
  - 图 6：回忆书的整本书风格里有「页面比例 手机 9:16」。
- **查重**：
  - CAP-063 与 V10.101 的整本书风格功能相关，以前没有记录；
  - CAP-064 是 CAP-061（弹层 ×、取消的聚焦描边）漏掉的一处；
  - CAP-E005、CAP-E006 是新的。

**CAP-063 · 整本书风格：预览不跟着选项变，「将更新 N 页」不准**

- **Severity**：P2。不丢数据，「应用」只改样式，可以撤回到单页编辑。但用户以为选了就会变，实际可能什么都没变，还写着「将更新 22 页」。
- **Steps to Reproduce**：手帐里有一页是在手帐工作室里自己排的（图库照片铺满上半页，文字放在白色卡片里）。书架 → ··· → 整本书风格 → 照片边框选「拍立得」、默认字体选「文楷」、装饰选「自动装饰」。
- **Expected**：预览马上变成选的样子；下面写的页数是真的会变的页数。
- **Actual**：预览完全不变（图 1 和图 3 一样）；写「将更新 22 页」。
- **浏览器复现**（合成数据）：
  - 用「写一句」做的一页（自动排版的 scrapbook 页）：四个选项都会让预览变（方格、拍立得、Caveat 都看得出来）。
  - 所以问题出在**不是自动排版的页**。
- **可能原因（推测，代码已确认这几条规则）**：
  - 预览只画一页：第一张「没手动调整过」的页（`renderBookStyle` 的 `sample`）。那一页不是自动排版时，走 `applyBookStyleLook`，而它只会做这几件事：
    - **页面背景**：页面背景是照片时跳过；
    - **照片边框**：只改照片图层，页面背景照片不算；
    - **默认字体**：只改绑定为标题 / 图注的文字（`bind === "title" | "caption"`），在工作室里自己加的文字不改；
    - **装饰**：只处理「不要装饰」（删掉装饰），「自动装饰」对这种页不加任何东西。
  - 图 1 那页（照片 + 白卡片文字）很可能四项都不适用，所以预览和应用后都不变。
  - 「将更新 N 页」数的是「没手动调整过的页」，不是「真的会变的页」。
- **修复建议**（待批准）：
  1. 预览挑一页**会被这些选项改到**的页；没有会变的页时，写「这些页不会变：…」。
  2. 页数改成真的会变的页数（逐页比较应用前后），0 页时「应用」变灰并说明原因。
  3. 默认字体是否也改工作室里自己加的文字：只改字体、不改字，Founder 决定。
  4. 「自动装饰」对非自动排版的页：不加，并在选项下说明「只对自动排版的页加装饰」；或者按 Founder 决定加。
  - 不改用户写的字、照片和视频；应用前的样子仍然能在单页编辑里改回。
- **Target**：下一个构建，Founder 批准后。

**CAP-064 · 管理页面「取消」带聚焦框**

- **Severity**：P3（视觉）。图 2 左上角「取消」外面一圈绿色方框。
- **可能原因（推测）**：管理页面是自己的弹层（`pmDialog`），`showModal()` 把焦点放在第一个按钮「取消」上。V10.111 的 CAP-061 只处理了 `.kp-x`、`.choose-cancel`、`.kp-title .text-button`，没有包括 `.pm-top .text-button`。
- **修复建议**：触屏时同样不画这个描边（键盘操作仍然有）；顺便查一遍其他自己 `showModal()` 的弹层。

**CAP-E005 · 管理页面精简（方案，等 Founder 看）**

- **现状**（图 2）：
  - 每张卡片下面一对 ↑ ↓ 大按钮，一屏 9 页就有 18 个箭头；
  - 「1 张照片」下面又有「▢ 1」，是同一件事；
  - 排序一行四个：日期正序 / 日期倒序 / 自定义 / 按拍摄时间，但「按拍摄时间」是一次性的整理动作，不是一种排序方式。
- **方案方向**：
  1. ↑ ↓ 只在「自定义」时显示，而且改成卡片角上的小按钮。长按拖动不变。
  2. 页面描述已经写了照片数时，不再显示「▢ N」；LIVE、♪、Aa 这些不重复的标记照旧。
  3. 排序改成三段：正序 / 倒序 / 自定义；「按拍摄时间整理」挪到「选择」旁边，做成文字按钮，点了先确认。
  4. 修 CAP-064。
- 不删功能，不改页面顺序数据。

**CAP-E006 · 普通手帐也有页面比例，默认 9:16（等 Founder 决定）**

- **现状**：
  - 只有回忆书（照片书）有「页面比例」，新建回忆书默认已经是 9:16（`memory.ratio = PHONE_RATIO`）。
  - 普通手帐（图 4「dd」、图 5 新建弹层）的页一直是 4:5 纸本比例，没有选项。
  - 工作室已经能编辑 9:16 的页（回忆书在用）。
- **为什么要 Founder 决定**：这是产品方向，也会改新页面的数据（新页带 `pageRatio`）。会影响写一句、工作室新建页、模板、日页、导出、阅读器、书架封面比例；旧页面不会自动变形。
- **方案方向（待确认）**：
  1. 新建手帐弹层加「页面比例：手机 9:16（默认）/ 纸本 4:5」；
  2. 普通手帐的整本书风格也有「页面比例」，只改自动排版的页，手动排的页不动（和回忆书一样）；
  3. 已有手帐保持 4:5，不迁移；
  4. 写一句、工作室新页跟着手帐的比例。
- **数据**：书上加一个可选字段（比如 `pageRatio`），`Models.swift` 和 Core 测试要同步；不改旧数据。
- **Target**：TBD（Founder 确认方向后估工作量）。

#### Founder 决定与修复记录（2026-12-04，V10.112 / 0.3.0 (13)）

Founder 2026-12-04「产品决策确认 · 开始修复」：CAP-063 升为 P1；按 A（CAP-064、E005）→ B（CAP-063）→ C（E006）三阶段做，每阶段后跑测试。

**CAP-063 · 已修（Fixed — Pending Device Verification）**

- **决定**：整本书风格对自动排版页和工作室自由排版页都生效；三层：整本书风格 / 跟随整本书 / 单独调整。默认跟随，单独调整优先；照片、文字、视频、录音、贴纸、位置、图层都保留；已完成的自由排版页不重新排版；选作背景的照片不被换成纸张。自由排版页的自动装饰要单独打开，并避开内容。两种范围：「保留个人调整（推荐，默认）」和「统一所有页」（先确认、可预览，不改内容和位置）。旧数据分不清是不是用户选的，就保护。
- **改了什么**：
  - `applyBookStyleLook` 重写：纸张、照片边框、字体（页面字体 + 文字图层）都按「是不是用户自己选的」决定；`styleOwn` 标记（工作室里选字体 / 边框 / 纸张时写上），旧页没有标记时，「不是默认值、也不是之前整本书风格的值」就算用户选的，保留。
  - 页面背景是照片：不换纸；用户选的颜色背景：保留（统一时才换）。
  - 「自动装饰」对自由排版页默认不加；打开「自由排版页也加装饰」后用 `decorate()` 放在不挡内容的角上，最多 2 个。
  - 预览 = 应用：同一个函数（`styleOnePage`）在副本上算；‹ › 逐页看；每页写「会变 / 不会变」和原因（照片背景、你选过的字体 / 边框 / 纸张、没有照片、没有文字……）；「将更新 X 页」逐页比较应用前后；0 页时「应用」灰掉。
  - 统一：先 `askConfirm`；撤销：保存每页原样，toast 和弹层里都能撤销。
- **验收标准**：22 页混合手帐（8 自动 + 14 自由排版 / 照片背景 / 白卡片 / 自选字体 / 自选边框 / 标记页 / 纯文字）：
  1. 页数 = 实际改动页数；2. 照片背景保留；3. 自选楷体、标记宋体、拍立得、白卡片保留；4. 自由排版页位置不变；5. 应用后再打开「不会改变任何一页」；6. 统一先确认、之后自选字体也换；7. 撤销与之前完全一致。
- **验证**：`tests/v217-browser.cjs` B 组（Chromium，合成数据）全部通过。**真机未验证**。

**CAP-064 · 已修（Fixed — Pending Device Verification）**

- **改了什么**：不全局去掉 focus outline。包装 `HTMLDialogElement.prototype.showModal`：上一次输入是触摸 / 鼠标时，弹层打开后如果焦点落在按钮上，就把焦点放到弹层本身（`tabindex="-1"`、`tap-focus` 类，只有这个弹层自身不画轮廓）；上一次是键盘时不动，键盘焦点照常显示。所有 `showModal()` 的弹层（管理页面、确认、选择、表单……）都走这里。
- **验收**：轻点打开管理页面，「取消」没有焦点框；按 Tab 后有可见焦点（v217 A6）。**真机未验证**。

**CAP-E005 · 已做（Done — Pending Device Verification）**

- **改了什么**：排序只有日期正序 / 日期倒序 / 自定义；「按拍摄时间整理」是单独的文字按钮，先确认；自定义时长按拖动是主要方式，↑↓ 变成卡片上的小按钮；正序 / 倒序不显示移动按钮，提示「选自定义来调整顺序」。缩略图用线条图标标照片 / 文字 / 视频 / 语音 / LIVE，去掉重复的「▢ N」。从自定义换到正序 / 倒序时保留之前的自定义顺序（`customOrder` 不删），换回自定义时恢复。
- **数据规则**：拍摄时间（`capturedAt`）、记录日期（所在的天）、页面时间和阅读顺序分开；调整顺序只改 `book.pageOrder` / `book.customOrder`。阅读器、PDF、互动分享都用 `visiblePages()` 的同一个顺序。
- **验收**：v217 A 组：三个排序、单独的整理按钮并确认、正序无 ↑↓、无「▢」、缩略图标记、↓ 移动、完成后保存、换正序后保留、重启后阅读顺序一致、日期和拍摄时间不变。**真机未验证**（长按拖动要真机试）。

**CAP-E006 · 已做（Done — Pending Device Verification）**

- **决定**：新手帐默认 9:16，可选 4:5、1:1（新建手帐 → 手帐设置）；普通手帐和回忆书尽量一套比例；已有普通手帐保持 4:5、回忆书保持原比例，升级不自动改；整本书风格里可改比例（比例小图、即时预览）：自动排版页可重新排版，自由排版页保持构图、等比缩放，不拉伸照片、不裁文字、不移出画布；放不下的页标出来、可单独处理；确认 + 撤销；阅读器按每页实际比例最大化。
- **改了什么**：
  - 新模块 `Public/js/page-ratio.mjs`：`RATIOS`、`DEFAULT_NEW_RATIO`、`ratioKey`、`aspectOf`、`heightOf`、`setPageRatio`、`bookRatioKey`、`refitLayers`（以页面中心统一缩放，照片宽高一起缩、比例不变，文字整体缩放）、`refitSafe`（缩放到 0.7 以下且有文字的页不自动改）。
  - 书上新可选字段 `book.pageRatio`（新手帐写 "9:16"，旧手帐没有 = 4:5）；页面 `pageRatio` 新增 "1:1"；4:5 仍然是「没有字段」。
  - 新页跟着手帐比例：写一句 / 每日一问（`buildJotMoment`）、照片手帐（`makeStory`）、工作室新页（`addMomentNow` / `startPage`）；非 4:5 的手帐在空白的一天「记录新的一页」时新建一页（不用 4:5 的日页）。
  - 9:16 自动排版的长文字：字号逐步缩小到能放下（以前最多算 4 行，长字会出页）。1:1 自动排版：按 4:5 排好后整页放进方形。照片排版模板（智能 / 网格）在非 4:5 页上按页面比例放（`applyLayout`）。手绘画板按页面比例（以前固定 4:5，会在 9:16 页上拉伸）。
  - 整本书风格：所有手帐都有「页面比例」（回忆书 9:16 / 4:5）；字会太小的页列出来、「查看下一页」、「这一页也改比例」；改比例先确认；撤销恢复页面和书的比例；只改书的设置（没有页会变）也能保存。
  - 显示：`.ratio-11` 的 CSS（阅读器、缩略图、分享选择、工作室）；封面比例 `cover-11`；导出 `pageHeightOf` 1:1 = 1080、PDF 封面页 1080 高；PDF 页大小跟图片走。
  - `Models.swift`：`JournalBook.pageRatio`、`JournalMoment.styleOwn`、`StickerLayer.styleOwn`（都可选），Core 测试覆盖。
- **验收**：v217 C 组：新手帐默认 9:16 并提供 4:5 / 1:1；写一句存成 9:16、长字不出页；工作室新页 9:16；旧手帐重启后仍 4:5；4:5 → 9:16 先确认、照片不变形 / 不出页 / 不丢元素、撤销完全一致；9:16 → 1:1 字太小的页保留并可单独选；阅读器每页按自己的比例、在屏幕内；导出高度 1920 / 1350 / 1080，方形页导出为正方形；英文、375 / 430 宽。**真机未验证**。
- **已知限制**：回忆书的页面比例只有 9:16 / 4:5（回忆书的故事页、Memory Studio 重新生成页只按这两种排）；1:1 自动排版是 4:5 排版缩进方形（四周会留白），不是专门的方形版式；日页（日封面）保持 4:5。9:16 / 1:1 手帐的「记录项」（心情、天气等）仍在这一天的 4:5 日页上（从页面条打开），不在 9:16 页里。
- **回归中发现并修好**：9:16 手帐在空白日写第一页时，这一天没有归到这本手帐（v169 发现）。现在空白日从哪本手帐开始写，这一天就属于哪本，和以前一样；留空返回照样恢复原样。

<a id="cap-065-073"></a>
### CAP-065 – CAP-073 · V10.113 四位模拟用户试用（2026-12-04）

- **Reported Date**：2026-12-04
- **Source**：Founder 要求「找四个 agent 作为不同 profile 的客户来用」。四位模拟用户都在 Chromium（iPhone 尺寸、触摸）里用合成数据，从首页开始用 localhost 的同一套界面：
  - **小鹿**：21 岁，大学生，很会用手机，爱旅行和拍照；
  - **陈阿姨**：58 岁，不太会用手机，写日常和长日记，字要大；
  - **周先生**：42 岁，一般会用手机，旅行时拍很多照片，在意顺序和日期；
  - **林夏**：27 岁，文案，很会用手机，每天写字，在意排版和字。
- **注意**：这是模拟用户，不是真人测试，结论要和真机、真人反馈对照。截图只在本机临时目录，没有提交。
- **P0**：没有。没有发现数据丢失。

**已修（Fixed — Pending Device Verification，V10.113）**

| ID | 级别 | 谁遇到 | 问题 | 改法 |
|---|---|---|---|---|
| CAP-065 | P1 | 陈阿姨、林夏 | 长日记在页面上被截断，看不出后面还有字；写一句写长了只存一页，后面的字被藏起来 | 写一句：长字按句子分成几页一起存（4:5 和 9:16 都会），预览里写「会存成 N 页」；9:16 排版按每一段算行数。阅读时：被截断的文字页右下角出现「看全文」，打开一张纸片显示全部文字。工作室：字超出页面时出现「接到下一页」，把放不下的部分接到新的一页（会一直接到放完）。纯文字页字多时自动换小一号、上移 |
| CAP-066 | P1 | 周先生 | 没有拍摄时间的照片在回忆书里被混进别的照片页，日期看起来是对的，其实是猜的 | 没有可靠时间的照片单独成页，页面标「待确认」；照片一张不丢、顺序不变 |
| CAP-067 | P1 | 周先生 | 自定义顺序时「单独成一页」/ 改了日期的页跑到最后；「按拍摄时间整理」把改过日期的页排到最后 | 不在自定义顺序里的页放到同一天最后一页的后面（新的一天放在更晚的一天前面）；按拍摄时间整理时，先按日期，再在一天里按时间排；拍摄日和页面日期不同、或没有时间的页不移动 |
| CAP-068 | P2 | 陈阿姨、林夏 | 补记 / 加页后什么都没写，留下空白页，越积越多 | 点「完成」或返回时，这次新加的、完全空白的页（没有字、照片、背景）自动去掉；以前存过的页不动 |
| CAP-069 | P2 | 林夏 | 在标题里按回车会换行，标题变两行 | 标题里回车（不在输入法选字时）跳到正文；Shift+回车不受影响 |
| CAP-070 | P1 | 小鹿 | 整本书风格：选一个选项后弹层回到顶部，下一次点到别的选项上，看起来「选了不生效」；日期标签的例子写的是今天 | 重新画弹层时保持滚动位置；预览小纸片在选项旁边固定显示；日期标签例子用这本书自己的日期。书本页加「管理页面」「整本书风格」两个入口（周先生找不到） |
| CAP-071 | P1 | 陈阿姨 | 写一句加照片后，再打开有时显示「照片读取不到」 | 保存时立即登记这些照片在用（`media.acquire`），不会被当成没用的照片清掉 |
| CAP-072 | P2 | 小鹿、陈阿姨 | 阅读器里想点出工具栏，点到照片就直接全屏看大图 | 工具栏隐藏时点照片先显示工具栏，再点才看大图；提示文字改为「轻点页面显示工具 · 再点照片看大图 · 下拉退出」 |
| CAP-073 | P2 | 小鹿、周先生 | 回忆书封面写的是今天的月份（DEC 2026），不是旅行的月份；分享的日期范围从「第一页」算，换了顺序就错 | 封面用回忆书的开始日期；日期范围取最早和最晚的一天 |

- **顺手修的文字**：`layout.scrapbook`（界面上露出了 key）补上「手帐排版」；设置里「清理浏览器」改为「删除 App」；「下载备份」改为「把备份存成文件」（陈阿姨怕「下载」）。
- **数据**：没有迁移、删除或重建任何已存数据；没有新增数据字段（`Models.swift` 不用改）；存储键不变。CAP-068 只去掉这次编辑新加、从没存过的空白页。
- **Verification**：
  - 单元测试 `tests/v218.test.mjs` 5 项通过；浏览器测试 `tests/v218-browser.cjs` 32 项通过（Chromium、合成数据）；全量回归见 agent.md。
  - **Real Device Tested ❌**：要在真机上看：长日记的「看全文」和「接到下一页」、中文输入法下标题回车、阅读器点照片、回忆书「待确认」页。

**没有改，需要 Founder 决定或真机复现（记为 CAP-E007 – CAP-E013，以及下面两条）**

- **CAP-074（Needs Device Repro）**：陈阿姨说「格式条挡住了正在写的那一行」。只在没有键盘的浏览器里看到，真机上键盘会把格式条顶上去，要在 iPhone 上复现后再定。
- **CAP-075（P3）**：i18n 里 `reader.hint` 有两条（后一条生效），「手帐 / 手账」写法不一致。清理时要同时改测试，这次没动。

<a id="cap-076"></a>
### CAP-076 · 「今天怎么记？」英文界面「Or」一行的字跑出按钮

- **Reported Date**：2026-12-04
- **Source**：Founder 真机截图（0.3.0 (13)，英文界面，宽屏 iPhone，「How shall we keep today?」弹层）。
- **Severity**：P2（核心入口的界面错误；能点，但看起来坏了）。
- **复现步骤**：
  1. 语言设为 English；
  2. 首页 → 记录今天（How shall we keep today?）；
  3. 看「Or」下面一行：Take Photo / Video / Sound / Free layout。
- **现象**：四个按钮一样宽、名字不能换行。「Take Photo」的图标贴着左边，「Free layout」的字跑出按钮右边，超出屏幕。
- **原因**：
  - 四个按钮是 `flex: 1 1 0` + `white-space: nowrap` 平分一行，名字比按钮宽时溢出。
  - 宽度大于 400 pt 时图标还显示，更挤。
  - iOS 的系统字体比电脑上 Chrome 的字宽。v132 在 Chrome 里检查「名字放得下」能通过，所以没有发现。
- **修复**（V10.114）：
  - 按钮最少和「图标 + 名字」一样宽，放不下就换行，不再溢出。
  - 英文名字长，固定两列两行（带图标）；中文仍然一行。
- **验证**：
  - 新 `tests/v219-browser.cjs`：SE / 390 / Pro Max，中英文，正常字宽和故意加宽的字宽（模拟 iOS 字体），每个图标和名字都在按钮里、按钮都在这一行里；英文两行、四个一样宽、有图标。
  - v132 仍然通过。
- **Status**：Fixed — Pending Device Verification（要在真机英文界面看一次）。

<a id="cap-045"></a>
### CAP-045 · 检查日期时看不出是哪段视频：视频页没有封面，管理页面是空白页、阅读器是黑块

- **Title**：在固定链接里检查日期时，视频页没有封面，认不出是哪段视频。
- **Reported Date**：2026-12-04
- **Source**：Founder（两张截图：英文界面「December Memories」管理页面检查日期，两个「Check date」页只显示空白横线纸；阅读器 Dec 2 的视频页是深色块 + ▶ + 0:10）
- **Severity**：P2。没有丢数据：视频文件和播放都正常，点 ▶ 能看。但「检查日期」这一步要靠画面判断是哪天拍的，现在只能一个个点开看。
- **Status**：Fixed — Pending Device Verification（V10.111，0.3.0 (12)（V10.111））
- **Affected Build**：
  - 固定链接 V10.102 起（网页预览，iPhone 上的 Claude App / Safari）。
  - **TestFlight App 推测不受影响**：模拟器里 iOS 外壳导入同样的视频，封面正常；真机 TBD。
  - 也影响所有在 App 里第一次生成封面失败的视频（见根因第 2 点）。
- **Target Build**：0.3.0 (12)（V10.111）（Founder 2026-12-04：下一次 TestFlight 前修）
- **Steps to Reproduce**（iPhone 打开固定链接）：
  1. 书架 →「＋ 回忆书」→ 选几段没有可信拍摄日期的视频（例如剪辑过、导出过的视频）。
  2. 回忆书页「检查日期」，或「管理页面」。
  3. 视频页只显示空白横线纸和「1 段视频 ▶」。阅读器里这一页是深色块 + ▶。
- **Expected Behavior**：每个视频页显示视频里的一帧（不是黑的），检查日期时一眼认得出是哪段。
- **Actual Behavior**：
  - 没有封面。
  - 管理页面卡片退回到「只有字的页」样式，这一页没有字，所以是空白纸。
  - 阅读器显示没有封面时的深色底。
- **Evidence**：
  - Founder 截图两张。
  - **复现（2026-12-04，iOS 模拟器 Safari，iOS 18.7，合成 4 秒 H.264 视频）**：用 App 自己的 `lightFrame()`（`Public/js/poster-picker.mjs`）取封面：
    - 不点屏幕直接取（等于导入和启动时的情况）：**失败**，`timeout:loadeddata`，8 秒；
    - 点一下屏幕后再取：**成功**，180 毫秒，封面正确。
  - **对照**：同一个视频在模拟器的 Capiday App（iOS 外壳）里导入回忆书，「检查日期」显示正确的视频画面。
- **Root Cause**（已复现）：
  1. **iOS 网页里，不是用户点出来的视频不加载画面。**
     - 导入时（`importMemory`）和启动后（`fixVideoPosters`）都在后台、离用户那一下点击已经很久，用一个不显示的 `<video>` 取一帧。
     - iOS WebKit 的默认规则是没有用户手势就不加载视频数据，`loadeddata` 永远不来，8 秒后放弃，`poster` 留空。
     - iOS 外壳的 WKWebView 设了 `mediaTypesRequiringUserActionForPlayback = []`，所以 App 里不受影响。Claude App 和 Safari 里打开固定链接用的是默认规则。
  2. **失败一次就不再试。**
     - `fixVideoPosters()` 取封面失败时仍然写 `posterChecked = true`（`Public/app.js` 约 18985 行），以后启动都跳过这段视频。
     - App 里导入时如果正好超时（例如 iCloud 视频下载慢、同时导入很多），也会永远没有封面。
  3. **没有封面时没有任何辨认信息。**
     - 管理页面卡片 `pmThumb()` 只认 `clip.poster`；没有时显示空白纸，不显示视频本身、时长或文件名。
     - 阅读器显示深色块。
- **Fix 建议**（未改代码，待 Founder 批准）：
  1. **失败不标记为已检查**：记录失败次数和时间，下次启动或下次打开这本书时再试（例如最多 3 次）。
  2. **趁用户点的时候补封面**（主要修复，让固定链接里也能出封面）：用户在 App 里任意一次点按时，在这次手势里给还没有封面的视频开始加载，然后取一帧。打开「检查日期」「管理页面」或阅读器那一下也算。只处理当前这本书的视频，不影响打字和滚动。
  3. **没有封面时也认得出**：
     - 管理页面和检查日期的卡片显示 ▶、时长（例如 0:10）、拍摄时间或文件名；
     - 检查日期时可以点卡片直接预览这段视频（点按本身就是手势，能播放）。
  4. **测试**：
     - 单元测试：失败不标记已检查；
     - 浏览器测试：模拟「没有手势就不加载」，验证点按后补上封面、没有封面时卡片显示时长和 ▶；
     - 模拟器 Safari 用上面的合成视频复查。
- **Fix**（V10.111，按上面的建议 1–3）：
  1. **失败不再标记为已检查**：`fixVideoPosters()` 只有真的有了封面（或原来的封面没问题）才写 `posterChecked`；失败时 `posterTries + 1`，最多后台再试 3 次。以前失败过、被标成已检查但没有封面的视频也会重新排队。
  0. **取封面时先 `load()`**（`Public/js/poster-picker.mjs` `lightFrame()`）：设好 `src` 后马上调用 `video.load()`。模拟器 Safari 里这样不点屏幕也能读到视频（见下面 Simulator）。
  2. **趁点按补封面**：后台第一段就读不出来（iOS 网页没有手势）时不再一段段等 8 秒，剩下的交给点按；视频文件预先读成一个临时地址，下一次 `touchend` / `click` 时在这次手势里开始读取并取一帧（`lightFrame()` 在第一个 `await` 之前就 `load()`）。每次点按只做一段；打字时、在编辑器里、录音或导入时不做；做完只刷新管理页面或当前页面，不打断输入。回忆书导入时同样：第一段读不出来，后面的不再每段等。
  3. **没有封面时也认得出**：管理页面 / 检查日期卡片和日历目录显示 ▶、时长和文件名（深色小卡），不再是空白横线纸；阅读器仍用系统播放器（▶ 可以播放，加载中、失败由系统显示）。
  - **不会动原视频**：只新增一张封面图片和片段上的 `poster` 引用；视频文件、页面排版和别的数据都不改。浏览器测试比对了视频文件前后的大小和类型。
  - iOS App（WKWebView 设了 `mediaTypesRequiringUserActionForPlayback = []`）原来的路径不变；已经分享出去的链接、旧的封面都照常显示。
- **Verification**：
  - Browser Tested ✅：`tests/v216-browser.cjs` V 组（8 项）用「隐藏的视频只有在点按时才加载」模拟 iOS：导入后没有封面 → 管理页面显示 ▶ + 时长 → 重开后后台失败记 `posterTries: 1`、不标记已检查 → 下一次点按补上封面并标记 → 原视频文件不变 → 管理页面显示封面图。
  - Simulator Tested ✅（模拟器 Safari，iOS 18.7，同一个合成 2.5 秒 H.264 视频，临时探针页测完已删）：
    - 旧做法（只设 `src`，不调 `load()`）、不点屏幕：**失败**，8 秒超时（和原来的问题一样）；
    - 新的 `lightFrame()`（设 `src` 后马上 `load()`）、不点屏幕：**成功**，128 毫秒；
    - 在点按里取：**成功**，112 毫秒。
    - 也就是说，在 Safari 里，主要是补上的 `load()` 修好了后台取封面；「点按时补」是给更严格的网页视图（例如别的 App 里打开的固定链接）的后备。
  - Real Device Tested ❌ → **Pending Device Verification**：iPhone 上用固定链接导入一段视频，点几下屏幕后看管理页面 / 检查日期是否出现画面。

## 5b. 功能改进（Enhancement）

功能改进和 Bug 用同样的级别、状态和流程，只是 ID 用 CAP-E。没有「复现步骤」，改成「现状」和「需求」。

<a id="cap-e001"></a>
### CAP-E001 · 字体列表增加基础中文宋体、黑体

- **Title**：现在的字体列表里有多种英文字体和中文艺术字体，但没有清楚的基础宋体、黑体。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone 测试）
- **Severity**：P3
- **Status**：Fixed — Pending Device Verification（V10.71）
- **Affected Build**：TBD
- **Target Build**：下一个构建（未上传，V10.71）
- **现状**（代码核对，2026-11-15）：
  - Studio 里打字时的字体条和「今天的故事」字体面板（`TYPE_FONTS`）**已经有** 黑体、宋体、楷体。它们用设备自带的字体（`Public/js/library.mjs` `SYSTEM_FONTS`：iPhone 上是苹方 PingFang SC、宋体 Songti SC），App 里没有打包，也不需要授权。
  - **新建 / 编辑手帐本的「字体」**（`Public/js/personal-ui.mjs` 里的 `<select name="coverFont">`）只列出 `library.json` 里打包的 11 种字体：6 种英文（Cormorant、Caveat、Quicksand、Libre Baskerville、DM Sans、Pacifico）和 5 种中文艺术字（马善政、站酷快乐体、站酷小薇、龙藏体、霞鹜文楷）。**没有宋体、黑体**。
  - 英文字体遇到中文时，会落到马善政毛笔字（`fontFamily()` 的备用字体是 `LD-chinese`）。所以选英文字体时，中文书名也是毛笔风格。
  - Founder 看到的是哪个列表：推测是手帐本封面的字体，**TBD 确认**。
- **需求**：
  - 加宋体、黑体两个基础中文字体类别；
  - 选择合适的 iOS / Web 字体方案，考虑跨设备一致性、授权和字体加载；
  - 选择、保存、重新打开和导出时尽量一致。
- **方案比较**（初步，待 Founder 决定）：
  1. **用设备自带字体**（推荐先做）：复用已有的 `hei` / `song` ID。
     - 不增加 App 体积，不需要额外授权，加载即时；
     - iPhone 和 Mac 上效果一致；
     - Windows、Android 浏览器会显示成微软雅黑、宋体或 Noto 等，备份到别的平台后打开，样子可能不同；
     - 「Songti SC」在 iPhone 上是否不用下载就能用：**TBD，需真机确认**。
  2. **打包开源字体**（如 Noto Serif SC / Noto Sans SC，OFL 授权）：
     - 跨平台一致；
     - 但完整中文字体每种每个字重约 10–20 MB，App 和固定链接（现在约 44 MB）都会明显变大；
     - 用户自己写的字无法提前精简字库。
  - 无论哪种方案都要做到：
    - 书的数据里只存字体 ID（`coverFont` 是字符串），**不改数据结构**；
    - 改 `library.json` 后运行 `tools/sync_library.py`，保留来源和授权说明；
    - 导出 PNG 在同一台设备上用同一字体渲染，要实际导出一次确认。
- **Fix Summary（V10.71）**：采用方案 1（设备自带字体）。
  - 封面字体列表最前面加「黑体」「宋体」，复用已有的 `hei` / `song` ID：iPhone 上是苹方 PingFang SC、宋体 Songti SC。
  - 不打包，不增加 App 体积，不涉及授权。
  - i18n 新增 `font.heiPlain`、`font.songPlain`。只存字体 ID，**数据结构不变**。
- **Verification**：
  - `tests/v168`：选宋体后预览变宋体，保存的 ID 是 `song`，重新打开、书架、重启 App 后都是宋体。
  - 导出 PNG：没有单独测，Pending。
  - 「Songti SC」在 iPhone 上是否不用下载就能用：**Pending Device Verification**。
  - 原来列的验证项：
  - 新建手帐本选宋体、黑体 → 保存 → 重新打开 → 导出 PNG，三处字形一致；
  - 中英文书名各试一次；
  - iPhone 和固定链接各试一次。

<a id="cap-e002"></a>
### CAP-E002 · 字体列表用每种字体本身显示，并实时预览

- **Title**：字体列表里的字体名几乎都用同一种字体显示，用户无法直接判断每种字体的样子。
- **Reported Date**：2026-11-15
- **Source**：Founder（真实 iPhone 测试）
- **Severity**：P2
- **Status**：Fixed — Pending Device Verification（V10.71）
- **Affected Build**：TBD
- **Target Build**：下一个构建（未上传，V10.71）
- **现状**（代码核对，2026-11-15）：
  - 手帐本封面的字体是一个原生 `<select>`。在 iPhone 上点开是系统的滚轮选择器，选项一律用系统字体显示；给 `<option>` 设置字体在 iOS 上不起作用。这就是「名字几乎相同字体」的原因。
  - Studio「详情 / 文字」面板里还有两个同样的 `<select>` 字体选择（`fontOptions()`）。
  - Studio 打字时的字体条和「今天的故事」字体面板是按钮，**已经**用各自的字体显示。
  - 封面预览：`<select>` 改变时 `handleV3Input` → `refreshBookPreview()` 会**实时更新**封面预览（代码已有）。但在 iPhone 的滚轮选择器里，要选完才更新。
  - 取消：新建手帐本时取消就丢弃草稿；编辑手帐本时取消能否恢复原字体，**TBD，需要测试**。
  - 字体加载：打包字体用 `@font-face` 加 `font-display: swap`（`Public/fonts.css`）。没加载完时会先显示备用字体，没有「等加载完」的处理。
- **需求**：
  - 每个字体选项用它对应的字体显示；中文字体用中文预览文字，英文字体用英文预览文字；
  - 选择时封面预览实时更新；用户取消时恢复原来的字体；
  - 字体还没加载时，不显示错误的预览，也不保存错误的状态。
- **方案方向**（初步）：
  - 把 `<select>` 换成 App 自己的字体列表（按钮或卡片，和 Studio 字体条一致），每行用该字体写一段示例，例如「开铺手帐 小日子」/「Capiday Little Days」；
  - 打开列表时用 `document.fonts.load()` 预加载，没加载完的行先显示占位、不可选或标明「加载中」；
  - 选择只改草稿（`bookDraft`），按「创建 / 保存」才写入，取消就丢弃；
  - 三个 `<select>` 字体选择是否一起换，需要 Founder 确认范围。
- **Fix Summary（V10.71）**：`Public/js/personal-ui.mjs`、`Public/app.js`、`Public/styles.css`。
  - 封面字体的原生 `<select>` 换成横向列表；每个选项用自己的字体写示例（中文字体写「开铺手帐」，英文字体写「Capiday」），下面一行小字是字体名。
  - 点选后只改草稿和预览，「创建 / 保存」才写入，「取消」不改。
  - 打包字体在没加载完时半透明，并标「加载中」。字体在展开「个性化」时才加载（打包字体共约 28 MB，中文艺术字每个 5–7 MB）。
  - **发现的限制**：6 个杂志封面（日系杂志等）的标题本来就用固定字体，不跟随封面字体。选这些样式时，列表上方会提示这一点。要不要让它们也跟随，记为 CAP-E003，由 Founder 决定。
  - Studio 详情面板里的两个 `<select>` 字体选择，这次没有改（不在封面范围内）。
- **Verification**：
  - `tests/v168` 15 项通过：13 个选项都是自己的字体、中英文示例、加载状态会消失、杂志封面有提示、预览实时变化、只有一个被选中、保存、重新打开、编辑后取消不改、书架、重启。
  - 真机：**Pending Device Verification**。
  - 原来列的验证项：
  - 浏览器测试：每个选项的计算字体是否正确；选择后预览更新；取消后恢复；
  - 模拟器截图；
  - 真机确认，包括离线、首次打开时字体还没缓存的情况。

<a id="cap-e003"></a>
### CAP-E003 · 杂志类封面的标题也跟随所选字体

- **Title**：6 个杂志封面（日系、欧美、黑白、胶片、留白、拼贴）的标题字体是写死的，选了封面字体也不会变。
- **Reported Date**：2026-11-15（Sprint 01 实施 CAP-E002 时发现）
- **Source**：开发中发现（不是 Founder 报告）
- **Severity**：P3
- **Status**：Fixed — Pending Device Verification（V10.78；Founder 2026-11-15 决定：跟随所选字体）
- **Target Build**：下一个构建（V10.78）
- **现状**：
  - 杂志封面由 `magazineCoverHTML` 生成，不读 `coverFont`；
  - 「主题」封面和经典封面会跟随。
  - V10.71 在字体列表上方加了提示，没有改变任何封面的样子。
- **为什么没有直接改**：每本书都有 `coverFont`，默认是 `elegant`（Cormorant），而大部分用户从没主动选过。如果让杂志封面跟随这个值，所有已有的杂志封面标题都会立刻变样。
- **方案**（待决定）：
  1. 保持现状（只提示）；
  2. 增加一个可选字段（例如 `coverFontChosen`），只有用户在新列表里主动选过字体时，杂志封面才跟随。需要同时更新 `Packages/LittleDaysCore` 的 `Models.swift` 和 Core 测试；老数据没有这个字段，样子不变。
- **Fix Summary（V10.78，方案 2）**：可选字段 `book.coverFontChosen`。新建的手帐默认带上它（新书默认黑体，杂志封面标题也用黑体）；旧手帐在编辑时点选过任何字体并保存后带上它。带上后 6 种杂志封面的标题用所选字体（`mag-font-follow` + `--mag-font`）；没带的旧手帐保持每种杂志自己的标题字体，书架上不会自己变样；「用固定的标题字体」的提示只在这种情况下显示。Swift `Models.swift` 加可选字段 + Core 测试。
- **Verification**：`tests/v179-browser.cjs` 9 项（6 种模板选过字体都跟随；没选过的 6 种都不变；编辑旧书时提示、选字体后预览跟随、取消不改、保存后记下、重开仍在、其他书不变）；`tests/v168` 按新规则更新 16 项通过。真机 ⏳。

<a id="cap-e004"></a>
### CAP-E004 · 阅读器单页导出：PNG / 分享 / PDF（保留整本书 PDF）

- **Title**：在 My Books 阅读器里，把正在看的这一页单独保存或分享。
- **Reported Date**：2026-11-15
- **Source**：Founder 产品需求（截图 IMG_9469 / IMG_9470：阅读器第 7 页、第 11 页）
- **Severity**：P2（功能改进）
- **Status**：Planned。Founder 要求排在 Alpha 核心稳定性修复之后实施，不阻塞 Alpha Stabilization。
- **Target Build**：Alpha 稳定性交付（V10.73～V10.75 发布到固定链接）之后，网页 V10.76 起；不上传 TestFlight。
- **现状**：阅读器右上角「···」里有页面管理、打开这一天、这本书的音乐、回到封面、隐藏封面；整本书 PDF 在书本页的「分享」按钮里；没有单页导出。
- **需求**：「···」菜单增加
  1. 保存当前页为图片（PNG）；
  2. 分享当前页（iOS 分享面板）；
  3. 导出当前页 PDF；
  4. 导出整本书 PDF（已有功能，在这里也放一个入口）。
- **导出规则**：
  - 只导出当前页；保留照片、文字、贴纸、背景、字体、位置和排版；
  - 不包含阅读器界面（顶栏、翻页按钮、进度条）；
  - 页面原始宽高比，不拉伸不裁切；尽可能高清；
  - 等字体和图片都加载完再画；不修改手帐数据；
  - 失败时明确提示，不生成空白文件。
- **可复用能力审查（2026-11-15，代码确认，避免重复实现）**：
  - **页面绘制**：`Public/js/export.mjs` 的 `renderJournalCanvas(page, options)`，把一页画成 1080 × 1350（4:5）的 canvas，不包含任何阅读器界面。
    - 整本书 PDF（`shareBook`）、Studio 的 PNG（`exportJournalImage`）都用它。
    - 阅读器显示的页面和它用的是同一份页面数据：截图里的「— 20:38 · EVENING」「CAPIDAY · NO. 14」是排版生成在页面上的文字层，不是阅读器装饰，会一起导出。
  - **PDF**：`Public/js/book-share.mjs` 的 `buildPdf(images)`，传一页即可。
  - **分享 / 保存**：
    - 整本书 PDF 和 9:16 分享（`shareStory`）已经用 `navigator.share({ files })`，不支持时退回下载；
    - iOS 外壳把网页下载变成 `WKDownload`，下载完成后（备份以外的文件）弹出系统分享面板 `UIActivityViewController`（存储图像、AirDrop、存到「文件」等）。
    - 结论：WKWebView 和 iOS 原生分享之间已有现成的数据通道，不需要新的原生桥接；实施时要在模拟器里验证 PNG 和 PDF 两种文件都能到达分享面板。
  - **需要补的**：
    1. 高清：`renderJournalCanvas` 现在固定 1080 宽，加一个倍率参数（例如 2 倍 = 2160 × 2700）；
    2. 画之前等页面用到的字体都加载完（`document.fonts.load`），照片读不到时不导出并提示；
    3. 空白检查：画完后检查画布不是一片底色、文件大小正常，否则提示失败，不生成文件；
    4. 阅读器「···」菜单的新分组和多语言文案。
- **测试计划**：
  - 自动化：
    - 页面类型：单照片、多照片拼贴、纯文字、中英文混合字体、贴纸与图层、长文字、不同页面模板；
    - 结果：只有一页、宽高比 4:5、尺寸达到高清、不是空白；
    - 重新打开 App 后再导出，结果相同；导出前后手帐数据完全相同；
    - 照片读不到时提示失败、不生成文件。
  - iOS 模拟器：从阅读器导出 PNG 和 PDF，确认分享面板出现、文件类型正确。
  - 真机：Pending Device Verification。
- **实施（V10.78，Founder 2026-11-15 批准开发）**：
  - 阅读器「···」新增一组：把这一页存成图片 / 分享这一页 / 把这一页存成 PDF / 整本书做成 PDF（`exportReaderPage`、`app.js`）。
  - `renderJournalCanvas` 新增 `scale: 2`：同一套绘制，输出 2160 × 2700（4:5）；整本书 PDF 和 Studio 图片仍是原来的尺寸。
  - 画之前加载页面用到的字体（`document.fonts.load` + `fonts.ready`）；照片读不到时提示、不生成文件；画出来是一片底色时不交出（`canvasLooksBlank`），PNG / JPEG 太小也不交出。
  - 分享：能分享文件时用系统分享（`navigator.share`）；不能时保存。iPhone App 里保存走现有的 `WKDownload` → 系统分享面板（存储图像、AirDrop、存到「文件」）。没有新增原生代码。
  - 不改任何手帐数据。
- **Verification**：`tests/v180-browser.cjs` 14 项（菜单四项；PNG 是 2160 × 2700、有实际内容、照片 / 贴纸 / 文字都画上、文件名带日期；PDF 只有一页、里面是 2160 × 2700 的这一页；不能分享文件时改为保存；照片读不到不生成文件；整本书 PDF 入口；导出前后数据完全一样）；11 个已有导出相关测试通过；人工看过导出的 PNG（没有阅读器界面）。**iOS 模拟器分享面板 / 真机**：⏳。
- **Related**：整本书 PDF 分享（V6.x「分享给家人」）、9:16 分享、CAP-020 / CAP-017（同一个阅读器和书架）。

<a id="cap-e007"></a>
### CAP-E007 – CAP-E013 · V10.113 模拟用户提出、等 Founder 决定的改进（2026-12-04）

- **Status**：Proposed。都没有实施。
- **CAP-E007 · 大字模式**（陈阿姨）：A+ 在自动排版页上会让字压到照片。建议做一个全局「大字」设置，只放大界面文字，页面上的字用「看全文」读，而不是在页面上放大。
- **CAP-E008 · PDF 默认是否包含文字页**（周先生）：现在整本书 PDF 默认不含纯文字页，他以为字丢了。这是隐私上的选择，要 Founder 决定默认值。
- **CAP-E009 · 回忆书拼贴版式**（小鹿）：回忆书很多页是同一种版式，想要更多拼贴样式。
- **CAP-E010 · 分享到小红书**（小鹿）：卡片带封面、一键存进相册、配音乐。
- **CAP-E011 · 写一句加心情 / 天气 / 标签**（林夏）：现在只在日页上有。
- **CAP-E012 · 字体合成一个列表 + 行距**（林夏）：现在有两个字体列表（标题 / 正文），没有行距。
- **CAP-E013 · 其他小项**：照片上的配文在深色照片上看不清（加底色或描边）；贴纸太小、拖动的把手不好按；首页「自己写」在小屏上有一部分在标签栏下面；旧的示例故事页里还有英文字（存在页面数据里，不能直接改）。

<a id="cap-r2"></a>
### 第 2 轮 · 修复验证 + 异常与边界（V10.114 → V10.115，2026-12-04）

- **测试方式**：小鹿、陈阿姨、周先生、林夏四人各自独立做黑盒测试：不读源码、不看彼此结论，每人用全新的合成资料。另有一个独立 QA Agent 复验第 1 轮的修复，并做异常操作测试。PM Agent 去重、定级，分诊表在会话临时目录 `qa-r2/pm.md`，不提交。
- **环境**：Mac 上的 Chrome 无头模式，尺寸 390×844 / 375×667 / 430×932，开触摸和 iPhone User-Agent。地址是 `http://127.0.0.1:8080`，加载的就是 iOS App 里的同一套 `Public/`。**全部是 Browser Tested，没有真机结果。**
- **QA 复验第 1 轮的修复**：
  - CAP-066、068、069、071、072、073：浏览器里验证通过（Browser Verified）。
  - CAP-065、067、070：部分通过，已重开（见下）。
- **数据**：
  - 没有迁移、删除或重建任何已存数据，存储键不变，没有新增数据字段。
  - 已有的「封面位」页面不迁移（CAP-085 只改新的一天）。
  - 工作室草稿仍在原来的 `drafts[date]` 里，CAP-081 只是把它们显示出来、让搜索能找到。

#### P0 候选

- **CAP-080 · 强制退出后丢最近的修改**
  - **发现**：QA 真机项 1。
  - **场景**：写字或点「完成」后马上从多任务里划掉 App。
  - **根因推测**：写入有延迟；App 切到后台时没有立刻写进存储。
  - **修复**：
    - 网页里新增 `window.capidaySaveNow()`：立刻保存当前编辑和写一句草稿，等存储写完，最多等 4 秒。
    - iOS 外壳新增 `LittleDaysSaveOnLeave`：收到 `willResignActive` 和 `didEnterBackground` 时，申请后台时间（`beginBackgroundTask`），用 `callAsyncJavaScript` 调用它。
  - **验证**：
    - Browser Tested：`tests/v220.test.mjs` 检查这段代码接上了。
    - Simulator：**只做了编译**，`xcodebuild` 模拟器构建 BUILD SUCCEEDED。
    - **Real Device：Pending（Needs Device Repro）**。在 iPhone 上从多任务划掉 App，才能确认。

#### P1（第 2 轮新发现 10 条，另有 2 条重开）

- **CAP-077 · 导出 PDF 后一直显示「媒体正在保存…」**
  - **发现**：小鹿 X1、周先生 Z2。
  - **场景**：回忆书 → 分享 → 珍藏 PDF → 导出；之后一直显示「媒体正在保存…」，刷新时弹出「离开页面」。
  - **根因**：调用 `navigator.share` 之前没有把「媒体忙」的标记放开；分享面板一直不回应时，标记就一直不放。
  - **修复**：调用分享之前先放开标记。
  - **验证**：Browser Tested。**系统分享面板要真机确认。**
- **CAP-078 · 再按一次「接到下一页」时另起新页**
  - **发现**：林夏 L2 的一部分。
  - **问题**：再次「接到下一页」时，多出来的字没有接进已经存在的下一页，而是另起了一页。
  - **修复**：下一页本来就是这一页的接续页（`wordsFrom` 指向这一页）时，字接进它的开头。
  - **验证**：Browser Tested。
- **CAP-079 · 改日期后这一页从书里消失**
  - **发现**：周先生 Z1。
  - **问题**：在工作室「页面信息」里改日期，这一页从书里消失了。
  - **修复**：用同一个 `movePagesToDate` 把这一页移到新日期（问一次，不能移时说明原因、不改内容）。顶栏的说明改成「这一页的日期」。
  - **验证**：Browser Tested。
- **CAP-081 · 工作室里没点「完成」的修改看不到**
  - **发现**：林夏 L1/L8、小鹿 X3、陈阿姨 C1、QA Q12。
  - **根因**：工作室的修改按天存在 `drafts[date]` 里。首页的草稿、草稿列表和搜索只看写一句的草稿；「继续编辑」打开的是第 1 页。
  - **修复**：
    - 首页「继续创作」和草稿列表会列出「某天的修改」，并说明是改了还是新写的。
    - 搜索能找到草稿里的字，结果上标「草稿」，旧的字不再出现在结果里。
    - 「继续编辑」打开最后改过的那一页。
  - **验证**：Browser Tested（v220-browser A、B）。Q12「被关掉后多出空白页」：本轮没有复现，留到第 4 轮。
- **CAP-065（重开）· 写一句超过 8 页时只存成 1 页**
  - **发现**：QA Q1。
  - **修复**：写一句的分页上限从 8 页提到 60 页；接续页之间用 `wordsFrom` 连起来；只有字的接续页不再重复时间。
  - **验证**：Browser Tested。2337 字存成多页，拼起来和原文一字不差。
- **CAP-082 · 改字或按 A+ 后字冲出纸面**
  - **发现**：林夏 L2。
  - **问题**：已经分好页的长文，改字或按 A+ 后字冲出纸面，也不出现「接到下一页」。
  - **修复**：
    - 自动排版页上的正文也会检查放不放得下（`boundWordsEl`、`markClippedWords`），改字或按 A+ 之后都检查。
    - 「接到下一页」：放进已有的接续页，没有就新建一页，新页沿用原来的字体。
    - 断句先找句号，再找分号，最后才是逗号。
  - **验证**：Browser Tested（v220-browser C）。
- **CAP-083 · 视频被照片盖住**
  - **发现**：小鹿 X2。
  - **修复**（部分）：
    - 自动排版后，视频和录音放在照片上面、文字下面（`mediaAbovePhotos`）。
    - 拖动过的视频或录音放到最上层，并保存下来。
  - **未做**：视频参与自动排版，另记为 CAP-E015。
  - **验证**：Browser Tested。
- **CAP-084 · 新加的页存进了「我的手帐」**
  - **发现**：QA Q2。
  - **场景**：从回忆书「管理页面 → 编辑这一页」进工作室，再点「＋」加的新页，存进了「我的手帐」。
  - **修复**：从管理页面进入编辑时，工作室保持这本书。
  - **验证**：Browser Tested。
- **CAP-085 · 空的一天写在「封面」位**
  - **发现**：周先生 Z3、陈阿姨 C2、林夏 L7。
  - **修复**：
    - 空的一天从「第 1 页」开始。适用于补记、今天、书架上的「写一页」。带记录项的书仍从封面开始。
    - 已有的封面页不迁移：选中封面时，管理页面说明封面能做什么、不能做什么。
    - 「写一页」只在书有记录项时才走封面。
  - **验证**：Browser Tested。旧测试里依赖「空的一天开在封面」的 6 个文件已更新为先点「封面」或在第 1 页写。
- **CAP-086 · 只写字的页留着空照片位**
  - **发现**：陈阿姨 C1、林夏 L7。
  - **修复**（部分）：新的空白日走第 1 页，并直接是只写字的页面，不再出现空照片位和「全文 ›」。
  - **未做**：已有页面上的空照片位不自动清理（不改用户已存的数据）。
  - **验证**：Browser Tested。
- **CAP-087 · 粘贴 5000 字被悄悄截掉**
  - **发现**：QA Q9。
  - **修复**：粘贴超过上限时提示「还有 N 个字没放进来」。上限不变：写一句 4000 字。
  - **验证**：Browser Tested。
- **CAP-067（重开）· 改日期的页停在原位、列表不刷新**
  - **发现**：QA Q3、周先生 Z10。
  - **场景**：「移到其他日期」后，页面还在原来的位置；列表也不刷新。
  - **修复**：
    - 改了日期的页从自定义顺序里拿掉，按 CAP-067 的规则重新插在它新日期的位置。
    - 管理页面马上重新排序。
  - **验证**：Browser Tested。

#### P2（20 条）

- **已修复，等待 QA 复验**：
  - **CAP-088**：整本书风格的预览和提示写明「N 个封面保持原样」。
  - **CAP-090**：页眉带日期和中文时段，例如「— 12月1日 晚上 21:19」；英文是「— DEC 1 · 21:19 · EVENING」。补记那天的集章是那天文字的第一个字，按设计如此，不改。
  - **CAP-091**：回忆工坊确认页底部的操作条不再固定在底部，不再挡住选项。
  - **CAP-092**：选照片时选到视频，提示「N 段视频没有加入，请用「视频」」。
  - **CAP-093**：手绘画板按页面比例显示（之前高度 100% 让比例失效）。
  - **CAP-096**：引导里每个「点一下」的步骤也有「上一步 / 下一步」。
  - **CAP-097**：从首页创建回忆书后，返回首页（或日历、社区），不是书架。
  - **CAP-098**：第二段录音错开摆放，名字后面加「2」；所有地方的时长都四舍五入。
  - **CAP-101**：「接到下一页」后，一次撤销就回到接页之前。
  - **CAP-102**：空白页点「完成」只显示提示，页面不变。
  - **CAP-103**：整本书风格选完一项后，刚点的选项留在原来的位置。
  - **CAP-104**：从管理页面点「打开 / 编辑这一页」离开前，先保存自定义顺序。
  - **CAP-107**：连点两下「完成」，第二下不会再进编辑。只有离开后 0.7 秒内、点在原来位置附近的那一下才被忽略。
- **部分修复**：
  - **CAP-089**：接续页不重复时间，断句在句号处。真实字体下页底留白多少，要真机确认。
  - **CAP-094**：
    - 已改：最小字号 12px；返回、书本工具、管理页面按钮至少 44pt；回收站里「恢复」和「永久删除」放在同一行的两端。
    - 未改：所有按钮的逐个检查留到第 5 轮；大字模式见 CAP-E007。
  - **CAP-095**：
    - 已改：管理页面日期不再断行，底部按钮可以换行。
    - 未改：其余 SE 小屏项留到第 3 轮复测后逐个处理。
  - **CAP-105**：说明改成「打开后…（默认关闭）」，和现在的行为一致。默认值要不要改，交 Founder。
- **延后**：
  - **CAP-099（单击和双击）**：要统一两种文字页的点击规则，会影响 CAP-006、007、014 的交互，需要单独设计。
  - **CAP-100（楷体行高）**：和 CAP-E012 的行距一起做。
- **需要真机复现**：**CAP-106**。合成的视频文件只有文件生成时间（mvhd）；真实 iPhone 视频带拍摄时间（`creationdate`）。

#### P3（10 条，另有 1 条重开）

- **已修复**：
  - **CAP-108**：英文单复数，「1 page / 1 photo」。
  - **CAP-110**：新装的 App 没有红点；从旧版本升级的仍有红点。
  - **CAP-113**：「上次看到」只显示 18 个字。
- **部分修复**：
  - **CAP-109**：页眉里的 EVENING 已改成中文。
  - **CAP-114**：选择提示已写明复制、移动和删除。
- **延后**：CAP-111、112、115、116、117。都不影响数据和核心流程，在第 5 轮前按剩余时间处理。
- **CAP-070（重开）**：日期标签的例子。`v218-browser` D 项（从整本书风格进入时显示这本书的日期）通过；QA Q4 走的那条路要在第 3 轮再复现一次。

#### 自动化回归（这一轮加的）

- `tests/v220.test.mjs`：6 项。
- `tests/v220-browser.cjs`：32 项，分 A–J 组。
- 已有测试更新了 14 个文件，原因都是这次有意改变了行为。每个都查过不是代码回归：
  - 空的一天开在第 1 页；
  - 页眉格式；
  - 英文单复数；
  - 引导多了「下一步」；
  - 封面日期按最早的页；
  - 新装没有红点；
  - 「完成，留下这本」；
  - 时长四舍五入。
- 全量结果写在 agent.md 的 V10.115 条目里。

<a id="cap-e014"></a>
### CAP-E014 – CAP-E022 · 第 2 轮模拟用户提出、等 Founder 决定的改进（2026-12-04）

- **Status**：Proposed。都没有实施。
- **CAP-E014**：视频一次可以选多段；「选今天的照片」同时也能选视频。
- **CAP-E015**：视频完整参与回忆书和照片的自动排版（接着 CAP-083 做）。
- **CAP-E016**：新页面的照片都是别的日子拍的时，问一下要不要记到拍摄那天（周先生 Z5）。**交 Founder**。
- **CAP-E017**：把每日一问的题目印在书页上（要新增数据字段）。
- **CAP-E018**：
  - 增加更多贴纸；
  - 「回忆相框」做成真正的入口：现在藏在 照片 → 形状 的下拉里。
- **CAP-E019**：
  - 长按出菜单：首页卡片、书脊；
  - 输入框按 Tab 跳到下一个。
- **CAP-E020**：智能建议把相隔 2 小时以内的照片放在同一页。
- **CAP-E021**：
  - 简化术语：工作室、页面信息、回忆管理员、集章卡；
  - 说明 Captain 是谁。
- **CAP-E022**：导出完成后显示结果，可以一键分享（接着 CAP-077 做）。

---

<a id="cap-r3"></a>
### 第 3 轮 · 长期用户 + 大数据（V10.115 → V10.116，2026-12-05）

- **测试方式**：小鹿、陈阿姨、周先生、林夏四人独立黑盒测试，每人一份「用了一年」的合成手帐（约 400–640 页，多本书，含照片、视频、声音、草稿、自定义顺序）；独立 QA Agent 复验第 2 轮的 40 条修复。PM Agent 去重分级（原始记录不进仓库）。
- **环境**：Mac 上 Chrome 无头模式，390×844 / 375×667 / 430×932，开触摸和 iPhone User-Agent，`http://127.0.0.1:8080`。**全部是 Browser Tested；没有模拟器或真机的结果。**
- **数据**：没有迁移、删除或重建任何已存数据；存储键不变。新增 1 个可选字段 `ratioOrigin`（CAP-120，旧数据没有它照常打开），已同步 `Models.swift` 和 Core 测试。
- **第 2 轮修复的复验**（QA 40 条）：25 条 Browser Verified；10 条部分修好（077、078、079、082、089、094、095、098、108、109）；2 条没修好（097 重开、070 第二次重开）；2 条要真机（080、106）。
- **数量**：新 P0 1 · 新 P1 6 · 新 P2 18 · 新 P3 11 · 新功能改进 6；另有重开 / 继续 11 条。**QA 没有发现 V10.115 引起的回归**；CAP-118 是第 2 轮新加的草稿卡漏了隐私开关。
- **状态说明**：下面写「Fixed」的都是开发自己修完、自己测过，**还没有独立 QA 复验**（第 4 轮做），也没有真机确认。

#### P0

- **CAP-118 · 隐私开关没管住草稿卡**
  - **场景**：设置里打开「首页隐藏今天的内容」，首页「继续创作」卡片仍整句显示草稿正文。
  - **修复**：开关打开时，草稿卡只写「有 N 份草稿」，不显示任何字。
  - **验证**：Browser Tested（`tests/v221-browser.cjs` A）。

#### P1

- **CAP-119 · 整本 PDF 只放最近 60 页**：导出页先说清楚，并按 60 页一份分成几份（第 1–60 页、第 61–120 页…），每份一个按钮。系统分享面板要真机确认。
- **CAP-120 · 比例来回改后排版缩小**：第一次改比例时把原来的位置存在 `ratioOrigin`；改回原比例且中间没动过，就原样放回；中间动过，按现在的位置重新换算。代码测试：4:5 → 9:16 → 4:5 三次来回一点不差。**要不要按 P0 处理交 Founder。**
- **CAP-121 · 整本书风格重排了没选的东西**：只有改了比例、装饰或页码时才重新排版；只换纸张和字体时不动版面。
- **CAP-122 · 搜索只列 60 条**：先列 60 条，下面有「看更多」。
- **CAP-123 · 草稿面板不关**：「继续编辑」先关掉面板再打开工作室。
- **CAP-124 · 移到其他日期默认填错**：日期框默认是这一页自己的日期；「检查日期」每页各填各的；改好的页不再标「待确认」。
- **CAP-067（重开）**：自定义顺序的书里，改了日期 / 从最近删除恢复的页，按日期插到相邻的页旁边，不再跑到第 1 页。代码测试覆盖。
- **CAP-079（继续）**：在一天的封面位改日期 = 把整天移到那天（问一次；那天已有内容时说明、不改）。
- **CAP-082 / CAP-078（继续）**：点一次「接到下一页」就把整条接续链排完：放不下的字依次接进后面已有的接续页，最后不够才新开页；不再出现排完后还冲出纸面的页。点「完成」时如果还有字超出纸面，先问「接到下一页 / 直接完成」。Browser Tested（v221-browser B：+61 字、+150 字、A+ 后都排完，字的顺序和原文一致）。

#### P2

- **CAP-125**：PDF 的视频页画视频封面。
- **CAP-126（部分）**：存成页名的长文，在顶栏、日历、搜索里只显示前 20 个字左右的短名；`title` 本身不改。**行距统一（编辑 1.75 / PDF 1.4）要重排旧页，延后交 Founder。**
- **CAP-127**：草稿卡写这一页真正所在的书；有没点完成的修改时，顶栏写「有修改」。
- **CAP-128**：A+ / A− 改整条接续链的字号。
- **CAP-129**：点字号工具条算单独一步撤销；接页也能撤回。
- **CAP-130**：日历选了某本书后，每天的页数、「这个月留下了 N 天」、当天卡片都只算这本；没有内容时说明；可以「在书里看这一天」。
- **CAP-131**：新页默认放进：日历上选的书 → 这一天所在的书 → 最近写过的书，不再默认空的「我的手帐」。
- **CAP-134**：补记点「完成」后，书打开在这一篇的第一页。
- **CAP-135**：工具条隐藏时，点阅读器上下边缘把工具条叫回来，不翻页。真手指要真机确认。
- **CAP-136**：删除确认框里「删除」是红色；说明 30 天内可以在「最近删除」找回。
- **CAP-137（部分）**：备份说明写「你自己的照片 N 张 · 视频 N 段 · 声音 N 段」；文件名带时间（同一天两次备份不重名）；大小按实际字节估算，很小时写「< 0.1 MB」；「上次备份：今天」。`storage.persisted()` 的实际值、真实照片进备份要真机确认。
- **CAP-138**：自定义顺序的书，书页列表和阅读器用同一个顺序。
- **CAP-139**：PDF 日期开关打开时，没写日期的页印上日期；阅读器页码下面写日期；不是今年的日期带年份。
- **CAP-140**：回忆卡片「全选 / 全不选」，按钮的数字跟着变，点了不跳回顶部。
- **CAP-141**：选中贴纸时点「换一张」才替换，平时都是新加；新贴纸放到空的位置。
- **CAP-142 / CAP-097（重开）**：回忆书做好直接打开这本书；从首页 / 日历进来的返回回到原处；提示改成「回忆书做好了，已经放上书架」。
- **CAP-063（重开）**：整本书风格的页数说法统一。
- **CAP-089（继续）**：接续页不再有标题行，从页顶开始接字；打字时实时判断长文样式。
- **CAP-094（继续）**：日历、书架、回忆书里的小字从 9–11px 提到 12px；确认框字 15px、两个按钮一样大（44px）。44pt 触控区还有几处没改完。
- **CAP-098（继续）**：时长统一四舍五入；多段声音错开位置；首页写「N 段 · 总时长」。视频角标 0:03 / 0:02 不一致和角标重叠延后。
- **CAP-105（继续）**：文案和现在的行为一致；**默认值交 Founder。**

#### 延后 / 交 Founder

- **CAP-132**（P2）：首页先显示哪本书，和 CAP-021 的决定冲突 → **Needs Founder Decision**。
- **CAP-133**（P2）：管理页面卡片互相压住 → 第 4 轮和 CAP-095 小屏一起修。
- **CAP-070（第二次重开）**、**CAP-081 遗留空白页**、**CAP-095**：第 4 轮。
- **CAP-143 – CAP-153**（P3）：只改了 CAP-149 的提示文案，其余延后。
- **CAP-111、CAP-107、CAP-096 的 P3 遗留**：延后。

#### 浏览器测试环境造成的现象（不算 App 的 Bug）

- 「长期保存：否」是无头 Chrome 的 `storage.persisted()`；iPhone 上要看实际值（CAP-137）。
- 合成视频没有拍摄时间（CAP-106 同理）。

#### 回归

- 新增 `tests/v221.test.mjs`（7 项）、`tests/v221-browser.cjs`（24 项）。
- 全量浏览器回归 153 个脚本：7 个失败，查明 6 个是测试还按第 3 轮之前的行为写（备份文案、回忆书做好后去处、超出纸面时先问、阅读器页码的写法、「上次备份：今天」、页面信息改日期 = 移动整天），已按新的行为改测试；1 个是并行负载下超时，单独重跑通过。没有发现 App 回归。
- 顺手修：「从备份恢复」预览里写成「… MB MB」。

<a id="cap-e023"></a>
### CAP-E023 – CAP-E028 · 第 3 轮模拟用户提出的改进（2026-12-05）

- **Status**：Proposed。都没有实施。
- **CAP-E023**：搜索按月份、按书筛选，日期也能当搜索词（陈阿姨 C2）。
- **CAP-E024**：日历「跳到某年某月」，左右滑动换月份（小鹿 X11、周先生）。
- **CAP-E025**：中间页加字时，多出来的字自动排到下一页（林夏 L5）。**交 Founder 定交互。**
- **CAP-E026**：书架或日历上也有「最近删除」入口（陈阿姨 C15）。
- **CAP-E027**：回忆电影先预览再生成（小鹿 X24）。
- **CAP-E028**：PDF 按日期范围或按月份分卷导出（接着 CAP-119）。

### CAP-E029 · 回忆工坊续写已有手帐（Founder，2026-12-07）

- **Status**：Planned（第 7 轮后），只做了评估和方案，没写代码。详情见第 7 轮「Founder Experience Backlog」和 `docs/APPEND_TO_BOOK_PLAN.md`。

<a id="cap-r4"></a>
### Beta Stabilization · 第 3 轮独立复验 + 第 4 / 5 轮（V10.116 → V10.117，2026-12-05）

- **状态说明**：本节所有「Fixed」都是开发修完、在浏览器里自测（Browser Tested）；标了 iOS Simulator Verified 的另外在模拟器里跑过。**没有真机结果**；修复者不能自己宣布 Verified，等下一轮独立 QA 和 Founder 真机验收。

#### Founder 决定（2026-12-05）

- **CAP-132 首页「我的手帐」**：首页先显示**最近写过真实内容**的那本；空的默认本不排在有内容的本前面；一本都没写时，显示默认本和友好的空状态。首页顺序和书架顺序互不影响，**书架顺序不改**。新建记录可以推荐最近写的那本，但用户自己选。这一条替换了 CAP-021「首页按书架第一本」。
- **CAP-105 首页「今天」**：默认保留。已经关掉的设置要记住。不加连续打卡压力，不提示没完成的事，不强制每天建页。
- **CAP-120 页面比例**：不升 P0，但要独立复验：多次来回；编辑、保存、退出、重进；撤销重做；照片、文字、视频的位置和大小；旧页；阅读器和 PDF。发现内容丢失、无法恢复的版面损坏或旧数据被覆盖，立即升 P0、阻塞发布。
- **CAP-E025 中间页文字自动接到下一页**：暂不做，记为以后的编辑器改进。但必须保证：超出纸面的字不会悄悄丢；不覆盖别的元素或后面的页；用户看得到；保存、重开、导出时不会不提示就截掉。
- **CAP-126 编辑器和 PDF 行距**：暂不统一，不重排旧页，记为技术债。**PDF 如果实际漏了字，按数据完整性问题单独修，不能延后**（→ CAP-154）。
- **CAP-120 来回改比例**：独立复验发现符合 P0 条件的两处（N1 / N2），已按 P0 处理并修复（见下）。

#### 第 3 轮改过的浏览器测试 · 独立审查

- 审查人没有参与修改；比较 `git diff 2654d37 d7a9aae -- tests/` 和工作区里还没提交的 v174 / v102。
- 方法：旧测试在新版本上跑（8 个全部失败，原因都和批准的新行为对得上）；再做 5 个**故意做坏的版本**，看测试能不能发现。
- **结论：没有发现被测试改动掩盖的回归。** 但有 4 处断言太宽，故意做坏的版本也能通过：
  - QA-T1 · v68「上次备份」：写回「0 天前」也通过 → 已收紧为必须是「今天」。
  - QA-T2 · v163 备份大小：写回「文件约 0 MB」也通过 → 已收紧为「< 0.1 MB」并比较估算值和实际字节（差 < 15%）。
  - QA-T3 · v201 回忆书做好后：打开**另一本书**也通过 → 已收紧为阅读器里是这本新书、提示里没有「我的手帐」。
  - QA-T4 · v31 / v220：CAP-079 封面位改日期退回旧行为（打开空白的另一天）也通过 → 新增 `tests/v222-browser.cjs` A 部分。
  - QA-T5 · v174 / v102（CAP-132）：重写后检查不够细 → 已按审查版本收紧（第 1 项必须是「0 天」，第 8 项只加了一页且在 A 本）。
  - QA-T6 · v31 日期框：原来失败时会悄悄换一条路走 → 去掉退路，两条路（日期框 / 日历）分别指定。
- **审查同时发现的 App 问题**：
  - QA-A1（CAP-137 继续）· 同一分钟备份两次文件名一样 → 文件名加上秒（`Capiday-Backup-YYYY-MM-DD-HHMMSS.json`）。Browser Tested（v222 G）。
  - QA-A2 · 封面位改日期、这一天还没有页时说「封面和 0 页」→ 改成「把这一天（封面）移到…」。Browser Tested（v222 A）。
  - QA-A3 · 空白的一天改日期框会问「把这一页移到…」→ 空白的一天直接打开那一天。Browser Tested（v222 A4）。

#### 第 3 轮修复的独立复验（QA-A、QA-B，冻结版本 8081 = V10.116 + CAP-132）

- **Browser Verified（24 条）**：CAP-118、119、121、079、067、122、123、124、082 / 078、090、132（规则）、125、126（短名）、128、129、131、134、138、140（英文复数除外）、141、142、105、077。
- **部分修好 / 没修好，本轮继续修**：CAP-097（阅读器返回去处）、127（没改也写「有修改」）、130（按书筛选时日子页仍有别的书）、135（工具条隐藏时按钮还能点）、136（单页删除按钮是绿色「确定」）、137（技术词、估算 1 MB 实际 0.8 MB）、139（日子页、页面列表、卡片选择没有年份；PDF 日期被照片盖住）、081（草稿数对不上）、089（日子页有「＋起个名字」）、063（数量说法）、107（「打开这本」要点两下）、111（提示条一直挂着）、096（引导标成「跳过」）。
- **快照之后已修、需在开发版复验**：CAP-070（日期标签用书页日期）、094（44pt）、098（角标）、133、095。
- **CAP-120 · 升为 P0 并已修**：QA-A 发现两处符合 Founder 的 P0 条件：
  - **N1**：自己排过的页在 9:16 时被挪动，再回 4:5，每来回一次就整体缩小一圈（位置和大小被反复改写）。原因：按整页高度比例缩放，没看内容实际放在哪里。修复：只按内容实际占的范围缩，放得下就不缩（`page-ratio.mjs` 的 `contentScale`）。
  - **N2**：App 自动排的页来回三次后回不到原样。原因：回来时又跑了一次整本书风格（换掉图层 id）、页码和时间文字后来才填、页面字体后来才设，导致「中间没动过」判断失败。修复：改比例前存下原来的版面和一个「版面指纹」（新增可选字段 `ratioRelaid`，已同步 `Models.swift` 和 Core 测试）；回来时指纹一致就原样放回，不再重跑风格。
  - **验证**：Browser Tested（`tests/v224-browser.cjs` C：3 次来回，自动排的页逐层一致；手排的页照片宽度 40 → 40 → 40）；8081 旧版本上 C 部分 6 项失败。
  - **林夏 L4（另记 CAP-165）**：在 9:16 时**改过**的页，回 4:5 不会回到原来的 4:5 版式，而是把改过的 9:16 版式整体缩小放进 4:5。内容、改动都在，没有丢；只是原来的 4:5 版式回不来。PM 定为 P2，**交 Founder 判断是否算「无法恢复的版面损坏」**。

#### 第 4 轮 · 跨模块（草稿、最近删除、升级、离线、强退、备份恢复、两本书不串）

- **测试方式**：小鹿、陈阿姨、周先生、林夏四人独立黑盒测试（各自的「用了一年」合成手帐 + 新装手机），开发版 `http://127.0.0.1:8080`；PM 去重分级；开发修复并加回归测试；修复按 Founder 授权自主进行。
- **环境**：Mac 上 Chrome 无头模式，390×844 / 375×667 / 430×932，开触摸和 iPhone User-Agent。**全部是 Browser Tested**；iOS 模拟器另见 agent.md；没有真机结果。
- **数据**：没有迁移、删除或重建任何已存数据；存储键不变。新增可选字段：`ratioRelaid`（页面，CAP-120）、`orderAround`（最近删除里的页，CAP-160）；备份文件里新增 `state.jotDrafts`、`state.prefs`（只在备份文件里，恢复时取出，不进手帐数据）。
- **四人都确认没问题的**：升级后一年的数据完整（页数、各本页数、书架顺序、自定义顺序、比例）；删一页 / 一天 / 一本都能从最近删除恢复到原来的书，中间强退也不影响；离线写页、完成、导出不多页不少页；备份恢复到新手机 600+ 页一页不差，照片能显示、视频能播放；两本书之间不串（逐页核对 bookId）。

##### P1（数据完整性）

- **CAP-154 · PDF / 图片里长文字被悄悄截掉**（见上）。Fixed · Browser Tested（v223）。
- **CAP-157 · 备份没带「自己写」草稿和隐私开关**（陈阿姨 C3 / C4、小鹿 X2）
  - **复现**：写一份「自己写」草稿（带照片）、打开「首页隐藏今天的内容」→ 备份 → 新手机恢复：对比表「草稿 0」，草稿没了；隐私开关是关的，首页露出今天的正文。
  - **修复**：备份文件带上没写完的草稿（含照片、声音文件）和这个隐私开关；恢复时草稿合并回来（同一份不重复），开关照原样打开；对比表两边都数这些草稿。
  - **验证**：Browser Tested（v224 D：8081 上 7 项失败，新版本 11 项全过）。iPhone 上的备份 / 恢复要真机确认。
- **CAP-158 · 工作室「文字」框只存 500 字，多出的字不提示就丢**（林夏 L1 / L1b / L5）
  - **复现**：写一页 → 文字 → 打 673 字 → 完成：只存到第 500 字；超过 500 字后自动保存不再更新，顶部却写「已保存」。另外：纯文字页拖成自由排版时，标题和正文也被截成 500 字。
  - **修复**：文字框和转成自由排版都按 4000 字（和输入框本身的上限一样）；文字框超出纸面时，纸下面出现「这段字超出了纸面，字都在 · 看全文」，点开看全文（不自动接页，见 CAP-E025）；「完成」不对文字框问「接到下一页」。PDF 里文字框放在页面靠下时，整段往上挪到纸内（放得下的不动）。
  - **验证**：Browser Tested（v224 F：754 字全部存下、重开还在、PDF 每个字都画在纸内；8081 上只存 500/754）。**iOS Simulator Verified**（Capiday QA r4 模拟器，WKWebView + iOS 字体：754 字存下、出现提示、PDF 画了 754 字、0 个在纸外）。真机待确认。
- **CAP-159 · 同一天混了两本书，编辑另一本的页会出错**（陈阿姨 C1）
  - **复现**：同一天有《日常》的页，再用「自己写」写一页进《读书笔记》→ 在《读书笔记》里点这一页「编辑」→ 页面信息：弹出「操作未保存，请检查浏览器存储空间后重试」，打不开。
  - **原因**：「自己写」新加的页缺 `tags` 等字段，页面信息读 `tags.join` 出错，错误被当成存储失败。
  - **修复**：页面信息对没有 tags 的页照常显示；新加到某天的页（自己写 / 写一句 / 今天的照片）一加进去就补齐普通字段（和从存储读回时一样）。
  - **验证**：Browser Tested（v224 E2：8081 上出现「操作未保存」，新版本正常）。

##### P2

- **CAP-155 · 随手写的标题里打很多字**：多出的字接进这一页正文，再一页页往后接，不丢、不出纸。Browser Tested（v224 A）。
- **CAP-156 · 写一句长文按 A+ 后「接到下一页」丢了分段**：接页时保留换行。Browser Tested（v224 B）。
- **CAP-160 · 自定义顺序的书里页的位置**（小鹿 X3、周先生 Z4-3）
  - 删掉的页恢复后跑到别处（02 → 03），因为管理页面重新存顺序时把它去掉了 → 删除时记下它前后的页，恢复时放回原处。
  - 移出再移回的页排到最后、新写的 12 月 5 日排在第 2 页 → 移进来的页不再放到最后；倒序排的书（最新的在前）按倒序插到相邻日期旁边。
  - Browser / Unit Tested（`tests/v221.test.mjs`）。
- **CAP-161 · 「自己写」草稿里的照片重开 App 后是破图**（小鹿 X1）：打开草稿时先读照片。Browser Tested（v224 G；8081 上破图）。
- **CAP-162 · 离线导出 PDF 时一张图读不出来整份失败**（周先生 Z4-4、陈阿姨 C14）：读不出来的图用空白框代替，导出完成时说「有 N 张图读不出来，先用空白框代替」。**iPhone 上 App 自带的图在本机，要真机确认是否还会发生。**
- **CAP-163 · 回忆书没点「完成，留下这本」就关掉 App，变成正式的书**（小鹿 X4）：首页不把它当「正在记录」、不算进「N 本」和这周 / 这个月的天数；书架上抽出时写「这本回忆书还没做完」，第一个按钮是「继续整理」。数据不改。Browser Tested（v224 H；8081 上 5 项失败）。
- **CAP-164 · 同一天出现重复页**（林夏 L3）：上次写到一半的页还在当天草稿里，再从「创作」新写一页，点完成时会一起存。现在新写前先说「这一天还有 N 页是上次没写完的」，可以「先看看那几页」或「新写一页」。Browser Tested（v224 I）。
- **CAP-165 · 9:16 时改过的页回 4:5 后整体缩小**（林夏 L4）：见上，交 Founder。
- **CAP-166 · 「自己写」16 个字 + 1 张竖照片被分成 2 页**（陈阿姨 C5）：只差 0.01% 放不下；短句先略缩小字号（最多 15%）留在照片下面，不再单独成页。Browser Tested（v224 J；8081 上分成 2 页）。
- **CAP-132 / X5 / L11 · 首页「正在记录」**：「自己写」加的页现在带自己的时间，同一天两本书时也能分出最近写的是哪本。升级前的旧页没有自己的时间，第一次写新内容后就准确（林夏 L11 观察到的情况）。Unit Tested。

#### 数据完整性（第 4 轮整理 CAP-126 时发现）

- **CAP-154 · P1（数据完整性）· PDF / 图片里长文字被悄悄截掉**
  - **发现**：整理 CAP-126 技术债时检查 PDF 画字的代码。
  - **影响**：整本 PDF、阅读器单页导出、分享图片都用同一个画法。文字框最多画 6 行，「照片 + 一句话」最多 1–2 行，纯文字页名字 2 行、正文 3 行，Quick Create 说明 2 行，习惯卡备注 2 行。**多出来的字不画，也没有「…」。**写一句的长文（每页约 14 行）在 PDF 里只剩 6 行。
  - **复现**：写一句写 30 句，收进手帐（分成 5 页）→ 整本书 → PDF。每页只有前 6 行。
  - **旧版本实测**（冻结快照 8081）：14 行的文字框只画了 93/170 字；纯文字页正文 102/411 字；一句话页 41/102 字；说明 40/102 字；4000 字的框只画 93 字；习惯卡备注 45/136 字。
  - **修复**：每一行都画。放得下的页和以前**完全一样**（同样的行、同样的位置）。放不下时，先用页面下方的空间（一句话条、说明条往上长；纯文字页从上面开始排，和屏幕上长文页一样）；还不够才把字缩小。纯文字页没写名字时，不再印「今天的小美好」。
  - **没改**：编辑器和 PDF 的行距（CAP-126，Founder 决定延后）；存下来的数据一点没动。
  - **验证**：Browser Tested。`tests/v223-browser.cjs` 20 项：在 8081 旧版本上 11 项失败，在新版本上全部通过。同时重跑了和 PDF 有关的 7 个浏览器测试（v53 / v61 / v106 / v180 / v208 / v217 / v220），全部通过。**iPhone 上的 PDF 和分享面板待真机确认。**

#### 第 4 轮其余修复和延后

- **CAP-136（继续）· 删除和不能撤回的确认用红色按钮**（陈阿姨 C12、小鹿 X6）：删除页 / 整天、永久删除（两次确认）、删除书、清空最近删除、放弃录音 / 回忆书 / 画画、删除习惯等都用红色、写明动作（删除 / 永久删除 / 放弃）；永久删除第一次确认只写这一页的前 20 个字。Browser Tested（`tests/v225-browser.cjs` A）。
- **CAP-111（继续）· 提示条一直挂着**（陈阿姨 C7、QA-B N5）：时间到了提示条真正消失（文字也清掉）；换到别的页面或标签时也消失；刚说的「已收进《…》」打开阅读器时还在。Browser Tested（v225 C）。
- **CAP-127（继续）· 没改也写「有修改，还没点完成」**（陈阿姨 C6、小鹿 X7）：打开时补上的默认值不算修改；真的改了才写「有修改」。Browser Tested（v225 D）。
- **CAP-167 · 一次删 2 页，确认框说「这一页」**（周先生 Z4-5、陈阿姨 C8）：写「删除这 2 页」（中英文）。Browser Tested（v225 B / Ben）。
- **CAP-168 · 删了一天，日历还写「这个月留下了 29 天」**（周先生 Z4-6、陈阿姨 C9）：只数还有内容的天；恢复后加回来。Browser Tested（v225 B）。
- **CAP-169 · 隐私开关打开时，「自己写」的草稿选择框露出草稿正文**（陈阿姨 C11）：只写放进哪本和编辑时间。Browser Tested（v225 E）。
- **CAP-170 · 阅读器提示淡出后还盖在按钮上**（QA-B N5）：淡出后移除。只在前 3 次打开时出现（V10.99 起就是这样，两个版本都通过）。Browser Tested（v225 F）。
- **CAP-171 · 「恢复刚删除的这一天」像一行灰字**（陈阿姨 C13）：改成按钮样式；英文窄屏自动换行。Browser Tested（v225 B）。

##### 延后（都有理由；Status：Open）

- **要真机才能判断**：
  - **CAP-172**（P2，候选更高）· 断网时「选今天的照片」后网页崩溃（陈阿姨 C2，浏览器 Target crashed 两次），重开后那页一次是草稿、一次已存；用户重做后出现两页一样的。浏览器里像是无头 Chrome 的内存问题，**真机先复现**，复现了按 P1 处理。
  - **CAP-080 / X11** · 强退前最后零点几秒打的字（浏览器直接关掉不会先进后台）。
  - **CAP-190**（P2）· 系统分享面板 40 秒不回应时没有「做好了 / 没做成」（QA-A N7）。
  - **CAP-181**（P2）· PDF 里英文单词在中间断行、句号逗号在行首（林夏 L5 ②③）：和 CAP-126 同一个原因（PDF 自己分行），并入以后的「同一份排版结果」方案；**字没少**（CAP-154 已保证）。先看真机 WKWebView 的实际情况。
- **核心路径上的 P2，下一批修**（G4 因此还没达标）：
  - **CAP-185** · 补记的草稿在首页找不到，却算了一页（周先生 Z4-1）。
  - **CAP-186** · 「返回」有时存进书、有时留成草稿（周先生 Z4-2；QA-A N10「已保存为草稿」说法）。
  - **CAP-191** · 草稿卡的字来自另一本书的页（QA-A N9，CAP-127 遗留）。
  - **CAP-189** · 工作室底部页条 9 页以上滑不动，封 / 1 / 2 被撤销重做盖住（QA-A N3）。
  - **CAP-173** · 随手写没按回车时整篇当标题，页面上只显示 2–3 行（林夏 L2）：字没丢、「全文」能看、PDF 完整；改排法会动到旧页，下一批和 CAP-126 一起定。
  - 第 3 轮部分修好的：CAP-130（按书筛选时日子页）、CAP-139（年份、PDF 日期被照片盖住）、CAP-097（阅读器返回去处）、CAP-135（隐藏按钮还能点）、CAP-081（草稿数）、CAP-089（日子页「＋起个名字」）。
- **P3（低风险，延后）**：CAP-174 撤销一次退两段（L6）；CAP-175 最近删除里的页都叫「12月5日 的一页」、两次恢复后跨书当天顺序变（L7、C8 后半）；CAP-176 144 页的书选中一页后列表跳回顶部（L8）；CAP-177 只有草稿时首页算「今天记下来了」（L9）；CAP-178 编辑视频页自动弹「声音与影像」（L10）；CAP-179 接续页搜索标题「一页记录」（L12）；CAP-180 工作室教程弹出时机（L13）；CAP-182 恢复对比表被截（X8）；CAP-183「加照片」要点两下（X9）；CAP-184 视频日期把书的日期范围拉长（X12）；CAP-187 375 宽书本页按钮被盖（Z4-8）；CAP-188 默认文字放在照片上（Z4-9）；CAP-192 工作室第一次修改不能撤销（QA-B N4）；CAP-193 英文复数；QA-A N4 / N5 / N6 / N8；陈阿姨 C15 两个「完成」；CAP-107 双击「打开这本」；CAP-096 引导标成「跳过」；CAP-137 技术词和估算。
- **改进（Proposed）**：搜索时提示「有一页在最近删除里」（陈阿姨 C10）；日历里直接删除一天的入口（小鹿 X10）。

##### 第 4 轮修复的验证

- 每条修复都先在冻结的旧版本（8081）上确认测试会失败，再在新版本上通过：`tests/v224-browser.cjs` A – J（共 61 项）、`tests/v225-browser.cjs`（40 项，旧版本失败 18 项）、`tests/v221.test.mjs` 新增 5 项。
- **修复者没有自己宣布 Verified**：以上都是 Browser Tested，等下一轮独立 QA 和真机。
- 第 4 轮修改影响到的旧测试（如实记录）：
  - `v121-browser`：「今天再写」现在先问上次没写完的页（CAP-164），测试选「新写一页」，和以前一样往下走；提示条现在会真正消失（CAP-111），测试改成在提示出现时记下文字，不再在事后读一个已经隐藏的提示。断言没有放宽。
  - `v220-browser` G 一度失败：倒序插入的新规则（CAP-160）在只有 2 页的手排顺序上误判为「最新在前」。已收紧（至少 3 次往回、且往回是往前的 3 倍以上才算），v220 全部通过。

#### 技术债 · CAP-126 行距（Founder 2026-12-05：暂不统一）

- **差别**：
  - 屏幕：长文页正文行距 1.85，普通纯文字页 2，文字框随样式（约 1.4–1.75）。
  - PDF：文字框 1.4；纯文字页正文 58 px（字 34 px，约 1.7）；字号单位也不一样（屏幕 cqw，PDF 是字号 × 3.375）。
- **影响**：
  - 分页看的是屏幕的排法，PDF 行更密，所以 PDF 里每页底下会空一点。
  - 不会少字（CAP-154 已经保证每行都画）。
  - 纯文字页、一句话页超出平常行数时，PDF 的位置和屏幕不完全一样。
- **以后的方案**：屏幕、阅读器、PDF 用同一份排版结果（同一个分行和行距的函数，PDF 只负责画）。只对新页生效，旧页加版本号，不重排。

#### 编辑器改进 · CAP-E025（Founder 2026-12-05：暂不做）

- 中间页加字以后，多出来的字自动排到下一页。现在的保证是：「完成」前提示「后面还有字 · 接到下一页」；不提示就不截掉；PDF 每行都画（CAP-154）。
- 第 4 轮补上：工作室「文字」框不再截字（CAP-158，以前 500 字）；文字框超出纸面时纸下面提示「这段字超出了纸面，字都在 · 看全文」；PDF 里文字框挪回纸内。四项保证（不悄悄丢、不覆盖别的元素或后面的页、用户看得到、保存 / 重开 / 导出不截）现在对纯文字页、写一句、随手写和文字框都成立（Browser Tested；文字框另有 iOS Simulator Verified）。

#### 构建 · 0.3.0 (14)（2026-12-05）

- 本节所有「Fixed / Browser Tested」的条目都在 0.3.0 (14)（提交 c9977a1，网页 V10.117）里。2026-12-05 11:49 EST 上传 TestFlight，只限内部测试，标为**待验收测试版本**（Internal QA Build），**不是 Release Ready**。
- 模拟器升级 (13) → (14) 通过（合成数据）。**本节没有任何条目是 Verified**：要 Founder 按 BETA_RELEASE_PLAN「0.3.0 (14) 真机人工验收清单」在真机上确认后才能标 Verified。

### Beta Stabilization · 第 6 轮（V10.117 → V10.118，2026-12-06）

- **范围**：第 4 / 5 轮修复的独立复验（QA-C 数据完整性、QA-D 修复复验 + 测试审计）、CAP-158 长文字、CAP-154 PDF、CAP-165 比例原则、CAP-172 离线崩溃、核心路径 P2、带真实媒体的性能测试。完整报告：`docs/QA_ROUND6_REPORT.md`；CAP-165 评估：`docs/NON_DESTRUCTIVE_LAYOUT.md`。
- **环境**：Browser（Mac 无头 Chrome，iPhone 尺寸）/ Unit / Simulator（iOS 模拟器 Debug，Mac 内存）分开写。**没有真机结果**，下面所有条目都是 Pending Physical iPhone Verification。
- **独立性**：QA-C、QA-D 和性能测试是新开的代理（同一个模型的新实例，没参与修复、不看开发结论），独立性是流程上的。修完后用它们自己的脚本在修好的代码上重跑是开发做的，**不算独立**；新 P1 另由一个新代理独立复验（结果见 agent.md 第 6 轮日志）。
- **数据**：不迁移、不删除；存储键不变。只多一个可选字段：页面 `ratioOrigin.scale`（Swift `PageRatioOrigin.scale: Double?`）。

#### 新问题（CAP-194 – CAP-214；独立复验新增 CAP-224 – 230）

| ID | 级别 | 问题 | 来源 | 状态 |
|---|---|---|---|---|
| CAP-194 | P1 | 字体读不到（浏览器离线）时页面无限重排、反复写草稿，最后网页崩溃（CAP-172 的原因） | 开发，陈阿姨合成数据 | Fixed · Browser Tested（陈阿姨数据：修前约 16 秒崩溃，修后不崩溃）· **QA-E 独立确认**（挡住字体：构建 14 卡死，修好的 25 秒内稳定）；「大手帐的回忆书故事页」那条路线 QA-E 两版都没复现 |
| CAP-195 | P1 | iOS 外壳：网页进程第二次被系统结束后一直白屏 | 开发 | Fixed · Simulator Tested（连杀 3 次每次都回来；编辑中杀掉草稿还在）· QA-E 在浏览器里测不了；它读代码指出没有重载上限 → CAP-227 |
| CAP-196 | P1 | 9:16 → 4:5 / 1:1：多行文字框靠近上下边时跑出纸面约 45 px；9:16 → 1:1 不再提示「字会太小」（构建 14 新，CAP-120 N1 带出） | QA-C QC-1、QA-D R1 | **第一次修只修好中文**：独立复验 QA-E 发现英文 / 混排（大写、MEMORIES、日期数字）仍跑出纸面 15 – 26 px、1:1 不提示（字宽一律按 0.55 em 算、整词不换行，每段少算一行）。**第二次修**：每个字按自己的宽度算、整词换行、超长词断开、留 5% 宽度余量 → Fixed · Browser Tested（v226 F + 单元测试 2 项，用旧算法的副本会失败）· **QA-F 独立确认**：32 页贴边文字（英文、全大写、M/W、数字、网址长词、emoji、中英混排、17 种字体、字重 400 – 900、旁边有照片）改 4:5 后全部在纸内（最近 +9 px；构建 14 有 30 页超出，最多 −88 px）；1:1 提示 30 页，强制改的那页也在纸内；中间的短文字不缩小；来回和撤销完全一样 · 真机 Pending |
| CAP-197 | P1 | 已有接近 4000 字时在最前面打字，原文末尾被悄悄删掉 | QA-C QC-2 | Fixed · Browser Tested（v226 A；QA-C t158b）· **QA-E 独立确认**（打字、粘贴、中间粘贴、模拟输入法都对，重载后一致） |
| CAP-198 | P1 | 超过 4000 字：屏幕显示的比存下的多；「字都在」「一个字都没少」说法不对 | QA-C QC-3 | 屏幕 = 存储：QA-E 独立确认。**说法部分 QA-E 判为没修完（P2）**：截掉字以后，「接到下一页」仍说「一个字都没少」、文字框仍写「字都在」。第二次修：这次编辑里截过字，就换成不说「都在」的提示 → Fixed · Browser Tested（v226 A 看全文按钮；改坏的副本会失败）；「接到下一页」那句只做了代码，没有自动测试 · **QA-F 独立确认**（纯文字页粘贴 6000 → 接到下一页、打字超过、完成时接页、输入法超过、文字框，中英文；没截过字时仍是原来的说法） |
| CAP-199 | P2 | emoji 正好在第 4000 个字时只存下半个 | QA-C QC-4 | Fixed · Browser Tested（v226 A；按「看到的一个字」截断） |
| CAP-200 | P2 | PDF / 分享图：照片下方超出纸面的文字框被整段挪上去压在照片上（构建 14 新） | QA-C QC-5 | Fixed · Browser Tested（QA-C t154 在修好的代码上通过） |
| CAP-201 | P2 | PDF：长标题的纯文字页第一行压在日期上（构建 14 新） | QA-C QC-6 | Fixed · Browser Tested（t154） |
| CAP-202 | P2 | 整本 PDF「有 N 张图读不出来」马上被「已保存 PDF」盖掉（构建 14 新） | QA-D N1 | Fixed（代码）· 没有自动测试 |
| CAP-203 | P2 | 页面自己的照片文件不在这台设备上：PDF 里少了这张，没框没提示 | QA-D N4 | Fixed（代码：画空白框并计数）· 没有自动测试 |
| CAP-204 | P1 候选 | 备份时网页进程内存峰值约为媒体大小的 3 倍（模拟器：760 MB 媒体 → 3.4 GB） | 性能 | **Open** · 方案（原生分段写备份）等 Founder 批准；真机先测 |
| CAP-205 | P2 | 书本页一次画出整本书所有照片（650 页 1754 张） | 性能 | Fixed（懒加载）· 模拟器没复测 |
| CAP-206 | P2 | 管理页面缩略图用原图，滚完 650 页约 1.1 GB | 性能 | Open · 延后（要另存小图） |
| CAP-207 | P2 | 写一句 2 段 × 12 句 → 第 2 页 A+ 两次 → 接到下一页：最后一页仍超出，再点没反应；存储完整 | QA-D N2 | Open · 延后 |
| CAP-208 | P2 | 没点「完成」的回忆书仍算进「这一周」「今天的故事」「今天已经记下来了」和日历月份天数（CAP-163 遗留） | QA-D N5 | Open · 延后 |
| CAP-209 | P3 | CAP-164 的问题框按 Esc 等于「新写一页」，留下空白页 | QA-D N6 | Open |
| CAP-210 | P3 | 英文阅读器提示一行 512 px，窄屏被切 | QA-D N8 | Open |
| CAP-211 | P3 | 「恢复刚删除的这一天」按钮 36 px 高 | QA-D N9 | Open |
| CAP-212 | P3 | 同一秒做两次备份文件名相同 | QA-D N11 | Open |
| CAP-213 | P3 | 手排多行文字框在 PDF 里比以前上移约一行（更接近屏幕，算改进） | QA-C QC-7 | Open · 记录 |
| CAP-214 | P3 | 「自己写」输入法一次上屏超过 4000 字：多的字进不来，只有计数没有提示（没丢已显示的字） | QA-C QC-8 | Open |
| CAP-224 | **P2**（QA-F 升级） | 分两步改比例（9:16 → 4:5 → 1:1）不提示「字会太小」：QA-F 的贴边页最后整体只剩 0.56，12 号字在屏幕上约 8 px（直接改 1:1 会拒绝的结果）；字在纸内、可以撤销 | QA-E、QA-F | Open · 下一批（提示要按「从原来设计的比例」算，不只看这一步）；不丢数据，不挡构建 15 |
| CAP-228 | P3 | 「字会太小」按缩放倍数判断，不按最后的字号：1:1 时 30 号标题（约 17 px）被提示，4:5 时 12 号字缩到 0.70（约 10 px）不提示 | QA-F | Open |
| CAP-229 | P3 | 只有一个文字框的页，挪一下就放得下时仍整页缩小 30%（整页等比缩放是现在的设计，表上写了） | QA-F | Open · 设计备注，和 CAP-165 方案 B 一起看 |
| CAP-230 | P3 | 「截过字」按整天的编辑记：第 1 页文字框截过字，第 2 页接页也会说「刚才没放进来的字不在里面」；截字后「看全文」标题仍是「这一页的全部文字」 | QA-F | Open |
| CAP-225 | P3 | 「还有 N 个字没放进来」和 4000 上限按内部编码单位算，不是看到的字：两个家庭 emoji 算「22 个字」 | QA-E | Open |
| CAP-226 | P3 | 超过上限后逐个打字，每按一次都提示「还有 1 个字没放进来」，不是累计 | QA-E | Open |
| CAP-227 | P2 | iOS 外壳（代码阅读，没测）：网页进程被结束后按 0 / 2 / 4 / 6 / 8 / 10 秒一直重载，没有上限、没有安全模式也没有提示；如果启动本身每次都把进程弄崩（比如恢复一个坏草稿），会每 10 秒重载一次 | QA-E 代码阅读 | Open · 要 Simulator 复现后再定 |

QA-D N7 = CAP-193。N10（撤销提示 1.2 秒内跟到下一个标签）是设计如此。

#### 已有条目的状态（第 6 轮）

- **CAP-120 N1 / N2**：QA-C、QA-D 独立确认修好（8081 上会失败）。带出的 CAP-196 已修。
- **CAP-154**：每个字都画、都在纸内、分页顺序对（QA-C）。CAP-200 / 201 已修。不能完整放下时的方案：在原来的位置缩小字号（最小 0.5 倍），再放不下才整段挪进纸内；以后的方案是 PDF 里加「续页」（新功能，等 Founder 决定）。
- **CAP-155、156、160、161、164、166、168 – 171、136 / 111 / 127 继续、QA-A1、QA-A3**：QA-D Browser Verified（8081 对照失败）。CAP-167 对 2 页以上通过。
- **QA-A2**：行为对，但**没有测试覆盖**（QA-D 把修复改回去 v222 照样通过）；之前写的「Browser Tested（v222 A）」不准确，下一轮补测试。
- **CAP-157、CAP-159**：QA-C Browser Verified。
- **CAP-158**：4000 字以内逐字保住（QA-C，含 ZWJ / 国旗 / 组合字符 / 扩展 B）；超过 4000 的问题见 CAP-197 – 199。真机输入法、粘贴菜单、听写 Pending。
- **CAP-162**：部分 → CAP-202 / 203 已修。**CAP-163**：部分 → CAP-208 延后。
- **CAP-165**：回到原比例时，没动过的东西完全恢复、挪过的按反向换算放回且不越来越小（`page-ratio.mjs` `restoreOrigin`；Unit `tests/v226.test.mjs` 5 项，构建 14 上 5 项都不通过）。「每个比例各存一份排版」是数据结构改动，写在 `docs/NON_DESTRUCTIVE_LAYOUT.md`，**等 Founder 批准**。
- **CAP-172**：原因找到（CAP-194 + CAP-195），已修；真机离线项写进冒烟测试第 6 项。不再延后。
- **CAP-185 / 186**：离开工作室的提示写明去处（「已保存为草稿，放在《…》里，标着「草稿」」/「这一页已收进《…》」）。Browser Tested（v226 D）。草稿按「天」而不是按「页」记（`editorStatus`）是根本原因，统一要改数据模型，记为以后的方案，不在本轮做。
- **CAP-189**：页条从封面开始、能滑到最后（11 页）。Browser Tested（v226 B）。
- **CAP-191**：草稿卡的字取自卡片打开的那本书的页。Browser Tested（v226 C）。
- **CAP-173**：仍延后（和 CAP-126 一起定；字没丢）。**CAP-190**：仍延后（PDF 已在分享面板前说「PDF 做好了」；面板本身要真机看）。

#### 设备兼容性审查（Simulator / 代码阅读，未真机）

- **来源**：Founder 2026-12-06 导出 Xcode agent skills（app-resizability 等）后，由单独的会话按 Apple 指引审查，原文 `docs/DEVICE_COMPAT_REVIEW.md`（F-01 – F-11）。证据是模拟器（iPhone 18 Pro、iPhone Duo **只测了合上姿态**、iPad mini）、浏览器旁证和读代码；**没有真机**；键盘没在模拟器里弹出实测。
- **范围**：只记录，**不在这个版本做 iPad 或新设备的重新设计**；没有 P0。级别用审查的建议值。
- **本版不修 F-02**：页面条现在可以横向滑动（CAP-189），放大的点击区会被裁掉；B I U S 在键盘上方一行很紧，扩大热区会和相邻按钮重叠。这两处都要在 375 / 402 / 440 宽和英文界面逐个看，不是小改动，留到下一个构建。

**影响现在的 iPhone 用户**

| ID | 审查编号 | 级别 | 问题 | 状态 |
|---|---|---|---|---|
| CAP-215 | F-02 | P2（页面条、完成、B I U S）/ P3（其余） | 高频按钮小于 44 pt：工作室页面条缩略图 30×38、「完成」高 36、「放进《…》」高 32、键盘上方 B I U S 30×34、字号 / 对齐宽 34；写一句返回 40×40；首页「全部草稿」高 32、「全部 ›」宽 43 | Open · 下一个构建（用透明 `::after` 扩大点击区，不改外观；要多宽度 + 英文回归） |
| CAP-216 | F-01（含 F-04） | P2（只 iPhone Duo；有 Duo 内测者则 P1） | iPhone Duo 外屏右侧竖向状态栏 / 摄像头盖住设置齿轮、工作室「完成」、阅读器封面文字：CSS 只处理了上下安全区，没用 `safe-area-inset-left/right` | Open · 不丢数据（被挡时可点返回，草稿会存）；CSS 小改 + 全页回归 |
| CAP-217 | F-05（含 F-09） | P2（Duo 姿态切换 / 以后 iPad）/ P3（普通 iPhone） | 工作室纸张高度 `--studio-h` 只在重新渲染时量一次，窗口变高 / 变矮后纸张和页面条不跟着变（浏览器已复现；Duo 上是推断，没测展开姿态） | Open · 加 `ResizeObserver` |
| CAP-218 | F-03 | P3（观察） | 键盘避让：外壳每次现算键盘位置传给页面，逻辑完整；本次没在模拟器弹出键盘，没有新证据 | Open · 继续放真机清单 |

**只影响以后的 iPad / 可调大小窗口**

| ID | 审查编号 | 级别 | 问题 | 状态 |
|---|---|---|---|---|
| CAP-219 | F-10 | P1（以后 iPad 多窗口，数据完整性）/ P3（现在） | 自动生成的 Info.plist 有 `UIApplicationSupportsMultipleScenes = true`，但照片选择、存照片、iCloud 备份、提醒、离开时保存都是单例，只认最后一个窗口；两个窗口同时编辑同一天会互相覆盖 | Open · **关掉多窗口是工程设置修改，等 Founder 决定，本版不改**；iPhone 上不会出现第二个窗口 |
| CAP-220 | F-06 | P2（以后 iPad） | iPad 窗口左上角红黄绿按钮盖住工作室返回键和日期（安全区不描述角落） | Open |
| CAP-221 | F-07 | P3（设计项） | 宽窗口里整页拉伸，没有 600 – 1300 宽的布局 | Open |
| CAP-222 | F-08 | P3 | 键盘通知不区分本 App 的键盘，没考虑 iPad 浮动 / 分离键盘 | Open |
| CAP-223 | F-11 | P3 | iPad 方向只声明了竖屏（缺 3 个方向）；现在只装 iPhone 设备族，正常 | Open · 以后加 iPad 时一起改 |

#### 测试审计（QA-D）

- 改过的测试没有放松断言；v68、v163、v201、v111 收紧并用「改坏的副本」证明。
- v217：第 4 轮加的「tall」页有理由（从 4:5 来的页在 1:1 真的放得下），但当时没加「改比例后字在纸内」的检查，漏了 CAP-196 → 新加 v226 E。**教训写进 QA_TEST_PLAN**。
- v195：测量早于 Captain 0.7 秒出场动画结束（测试问题，不是 App 问题），已改成等动画结束。
- v203：25 次没复现，按环境偶发处理，保留。


### Beta Stabilization · 第 7 轮（V10.118 → V10.119，2026-12-07）

- **范围**：Founder 2026-12-07 决定：CAP-165 方案 B 不批准（保留现在的非破坏式排版，不改核心数据结构）；先修 CAP-224；CAP-204 只做调查和隔离原型（合成数据，不换正式备份、不改格式、不迁移）；CAP-219 延后。核心路径 P2：CAP-224、227、215、207、208。4000 字规则改成「在输入阶段先拦住」。第 6 轮修复由新代理独立复验（QA-G），第 7 轮修复由新代理独立复验（QA-H、QA-I）。中途加入 Founder 真机反馈（每日一问，CAP-231 – 233）。
- **环境**：Browser（Mac 无头 Chrome，iPhone 尺寸）/ Unit / Simulator（iOS 27.2 模拟器，Debug，Mac 内存）分开写。**没有真机结果**，下面全部是 Pending Physical iPhone Verification。
- **数据**：不迁移、不删除、存储键不变；数据模型没有新字段。

#### 本轮修复

| ID | 级别 | 问题 | 修改 | 状态 |
|---|---|---|---|---|
| CAP-224 | P2 | 分两步改比例（9:16 → 4:5 → 1:1）不提示「字会太小」 | `page-ratio.mjs`：`wordsAfter()` 按「最后的字相对原来的设计」和「最后的字号（pt）」判断，不只看这一步；`refitSafe()` 用它 | Fixed · Unit（`tests/v227.test.mjs` 7 项，含 300 页 × 5 步随机检查；构建 15 的 page-ratio 上 4 项不通过）· Browser（v227 A）· 独立复验见下 |
| CAP-228 | P3 | 「字会太小」按缩放倍数，不按最后的字号 | 同上：最后的字号小于 8 pt 也提示（`READABLE_FONT`） | **Partially Fixed** · Unit · QA-H：30 号标题直接改 1:1 仍提示（等 Founder 决定，见 QA-H 小节） |
| CAP-227 | P2 | iOS 外壳：网页进程被结束后无限重载 | 外壳：5 分钟内最多自动重开 2 次（0 秒、3 秒）；第 3 次显示恢复页「开铺手帐刚才停了几次」，说明东西都还在，「重新打开」/「简单模式打开」。简单模式（`?safe=1`）不读照片、不做后台整理，顶部一行说明和「正常打开」。**不清任何数据** | Fixed · **Simulator Tested**（iOS 27.2，连杀网页进程 3 次：前两次自动回来，第 3 次恢复页；简单模式打开、正常打开都对；前后手帐指纹相同：4 本、6 天、14 页、1 份草稿、24 个媒体）· Browser（v227 E） |
| CAP-215 | P2 / P3 | 高频按钮小于 44 pt | 见下面「CAP-215 结果」和 QA-H 后再修的一批 | Partially Fixed · Browser（v227 B 30 项、v227 I，375 / 402 / 440 × 中 / 英）· 剩下的见「第 7 轮修复的独立复验（QA-H）」 |
| CAP-207 | P2 | 长字接到下一页：最后一页仍超出 | 最后一页也重新排版，再检查一次 | Fixed · Browser（v227 C；构建 15 上复现） |
| CAP-208 | P2 | 没做完的回忆书算进今天 / 日历 / 每周回顾 | 首页今天、今天的故事、最近一篇、每周回顾、日历记录日都用 `homeState()`（不含没做完的回忆书）；QA-H 后第二次：集章记录里只属于没做完的回忆书的日期在显示时拿掉（只读） | Fixed（第二次）· Browser（v227 D、I）· QA-H 第一次部分不通过，第二次是开发复测 |
| CAP-197 / 198（规则更新） | P1 | Founder 新规则：超过 4000 字先在输入阶段拦住，不能先放进去再说截掉了 | 打字 / 粘贴 / 拖进来之前算一下：放得下就照常；放不下先问「只放前 N 个字 / 先不放」，问的时候什么都没放进去；已经写满时再打的字不进来并说明。文字框、纯文字页、写一句都一样；emoji 不切半 | Fixed · Browser（v227 F 10 项、v226 A、v220 B）· **输入法（拼音组字）**：组字过程中系统不允许中途拦，结束后放不下的字不会悄悄丢掉，会提示写满了（CAP-236，v227 H）；真实拼音键盘 Pending Physical iPhone Verification |
| CAP-231 | P2 | **Founder 真机反馈**：每日一问的回答被放进了「毛孩子」 | 见下面「Founder 真机反馈 · 每日一问」 | Fixed（手帐归属部分）· Browser（v227 G 9 项，构建 15 上复现 g-pet）· **独立复验 QA-I 通过**（13 项，见下）· Pending Physical iPhone Verification |

#### CAP-215 结果（Browser，`elementFromPoint` 实测点击区，375 / 402 / 440 宽，中文 / 英文）

- **达到 44 × 44**：存好 / 完成（工作室、写一句）、返回（写一句 40 → 44）、「放进《…》」、工作室页条缩略图（30×38 → 44 高、左右各 8 不重叠）、打字栏「完成」「样式」、字号、对齐、颜色、字体、备份提醒的两个按钮、阅读器「编辑」、阅读器翻页（英文 375 宽 42.5 → 44：页码文字改为可省略）。v227 B：20 个控件，6 种宽度 × 语言，互不覆盖、不超出打字栏。
- **没到 44 的（如实写）**：
  - 写一句的长打字栏（A− A+ B I U S，375 / 402 宽）：高 44.5，宽 38 – 43（I、U 最窄 38）。9 个键放不下 9 × 44，要改成两行或收进菜单，是设计改动 → 下一轮体验优化。
  - 写一句「放进我的手帐」在纸紧贴下面时（402 / 440 宽）高 37：再往下扩会盖住纸的上边。
  - 首页问候里的名字（40.5 高）、英文字体名小块「Kai」（40.75 宽）。
  - 工作室画布上的文字 / 照片不是按钮，不按 44 算。
- 键盘：浏览器里用视口高度模拟，没有真键盘；**真机清单第 8 项**。

#### 本轮新发现

| ID | 级别 | 问题 | 来源 | 状态 |
|---|---|---|---|---|
| CAP-231 | P2 | 每日一问回答「更多编辑」时自动用最近编辑的手帐（见下） | Founder 真机（构建 15） | Fixed · Browser · QA-I 通过 |
| CAP-246 | P2 | 今天有一份没完成的「这一天的修改」草稿（属于毛孩子）时，用「收进手帐」保存每日一问回答后，回答也被复制进这份草稿；首页「继续创作」写「放进《毛孩子》」，打开却是「放进 日常」，点完成后回答只在日常、没有重复。**没有放错手帐**，是标签不对 + 留下草稿。构建 15 上一样（旧问题） | QA-I | Open · 和 CAP-237（混了几本手帐时提示写错名字）一起在下一轮看；涉及草稿，不在本构建改 |
| CAP-232 | P2（体验） | 回答每日一问后首页问题入口消失；「自己写」里的问题固定不变、没有「换一题」 | Founder 真机（构建 15） | **Fixed（第 8 轮第二阶段，cf3609c，V10.121）· Browser（r8-reflection 21 项；冻结构建 17 上 7 项不通过）· 没上传 TestFlight · 真机 Pending** |
| CAP-233 | P2（体验） | 每日一问生成的页面内容都堆在顶部，没有专门的排版 | Founder 真机（构建 15） | **Partially Fixed（第 8 轮第二阶段，V10.121）**：只有文字 / 录音 / 文字 + 录音的回答页按内容和比例排；带照片、视频的回答页仍用原来的故事排版（CAP-242 未做）· Browser（r8-reflection-layout 35 项；冻结构建 17 上不通过）· 真机 Pending |
| CAP-234 | P2 | 简单模式（CAP-227 新加）的提示条固定在最顶上，盖住首页刊头、搜索和设置齿轮（简单模式里进不了设置做备份） | 开发，模拟器 | Fixed（构建 16 发出前）· **Simulator Tested**（修前 / 修后截图）· 浏览器检查不敏感（Chrome 没有顶部安全区） |
| CAP-235 | 测试基础设施 | Live Photo 测试辅助程序约 1/12 卡死（先写完视频再写声音，AVAssetWriter 互相等），v210 / v212 因此超时、留下进程 | 开发 | Fixed（辅助程序轮流写 + 30 秒自检 + 测试 60 秒上限；80 次 0 卡死）· 见 `docs/TEST_INFRA_REVIEW_R7.md` |
| CAP-204 | **P1（确认）** | 大媒体备份的内存 | 见下 | Open · 方案等 Founder 批准 |

#### Founder 真机反馈 · 每日一问（2026-12-07）

- **设备**：Founder iPhone（型号未写），Build 0.3.0 (15)，TestFlight。
- **截图（3 张，只作参考，没有放进仓库或测试数据，回答内容不引用）**：
  1. 日历 → 12月7日这一天的页（09:47，底部标签「毛孩子」）：左上角小字是问题（Founder 用蓝笔圈出）；下面居中一张录音卡「语音日记 · 12月7日」0:02；再下面是一行大字的简短回答；左下一片叶子贴纸，下半页空着。**Founder 说明：这是手动调整后的结果，不是系统原始的自动排版**；它确认了真机上这一页归在「毛孩子」。
  2. Founder 的排版对比稿：左「目前：内容集中在顶部」（问题、录音卡、回答堆在顶部，下面全空）；右「建议：有层次的回忆卡片」（居中，从上到下：小号字距拉开的标签 DAILY REFLECTION → 较小、柔和的两行问题 → 一条短分隔线 → 较大、深色的两行回答（视觉中心）→ 录音卡 → 底部柔和的日期）。**Founder 说明：这张只是视觉层次和审美方向的参考，不是所有回答都用的固定模板。**
  3. 10:21「自己写」新的一页（今天）：顶部提示「没想好写什么？试试今天的每日一问」+ 问题（已经回答过的同一题，Founder 圈出）；空的输入框；「收藏至 · 选择手帐 ›」（还没选，Founder 圈出）；记录日期；底部「在工作室继续创作」「收进手帐」（框空时不能点）。Founder 原话：「我发现有选择手帐的选项，还有就是我现在是今天新的写一页，这个问题还是固定的」。
- **CAP-231 · 手帐归属（P2）**
  - **根因**（读代码 + 浏览器复现）：「写一句 / 说一句」页面本身不替人选手帐（`openJot`：只有书架上只有一本时才自动用那本，`app.js` `openJot`）；点「保存」没有选手帐时会弹出选手帐（`saveJot`）。但点**「更多编辑」**（`jotToStudio`）时，手帐是这样定的：`j.book || lastQuickBook() || todayEntry()?.bookId || books[0]`。`lastQuickBook()` 读的是 `little-days.quick-book`——**每次在工作室开新的一页都会写进去**（`startPage`），也就是「最近在工作室里写过的那本」。所以只要 Founder 前面在「毛孩子」里写过一页、回答时点了「更多编辑」，回答就进了「毛孩子」。不是按手帐名字推断，也不是默认手帐。
  - **09:47 那一页走的是哪条路**（对照截图 3 和代码，没有设备日志，所以是推断）：每日一问从首页卡片（`prompt-write` / `prompt-say`）和从「自己写」点提示（`jot-prompt-on`）进的是**同一个写一句页面**（`openJot`），页面上就有「收藏至 · 选择手帐」这一行；没有单独的每日一问保存流程。这一页有录音卡「语音日记」（写一句里「说一句」录的），并且 Founder 在工作室里手动调整过。在构建 15 上，这个页面「不问就放进某本」的路**只有「在工作室继续创作」**（`jotToStudio` 用 `lastQuickBook()`，即最近在工作室开过新页的那本）；「收进手帐」没选手帐时会弹出选手帐（`saveJot`）。所以「收藏至」一行写着「选择手帐」、回答却进了「毛孩子」，就是这条退路。修复（见下）**用的就是同一个选手帐面板**（`openBookPicker`，和「收藏至」那一行、和「收进手帐」一样），没有新加选择器。「收藏至」一行本身是清楚的（绿色「选择手帐 ›」）；问题是「在工作室继续创作」绕过了它。
  - 另外两条会「不问就用某本」的路：继续一份**之前已经选过手帐的草稿**（用草稿自己的手帐，这是之前明确选的）；书架上只有一本。都保留。
  - **修复**（小、只改选手帐这一步）：「更多编辑」时，如果有内容、还没选手帐、书架上不止一本 → 先弹出和「保存」同一个选手帐的面板（「上次选的」只做标记，不替人选）；关掉面板，字还在、不建任何页；在回答页上已经选了手帐的，直接用那本。没有新建手帐、没有改书架顺序、没有动已保存的记录、没有改存储结构。
  - **回归测试**：v227 G（9 项）；在构建 15（8083）上第一项失败，页面进了 `g-pet`（毛孩子）——复现了 Founder 的情况。
  - **独立复验 QA-I**（新代理，没有参与修复，只用界面造的合成数据：我的手帐 / 日常 / 毛孩子，毛孩子里先有一页让它成为「最近编辑」；结果都查 localStorage）：构建 15（8083）上「在工作室继续创作」不问就放进毛孩子、完成后存进毛孩子——**复现 Founder 的情况**；候选（8080）上先问，什么都不预先选，毛孩子只标「上次选的」。另外 12 项都通过：收进手帐、返回时的四个选项、预览、加照片、说一句（Chrome 假麦克风）、各种取消（取消 / × / 点外面 / Esc）都不丢字也不建页、回答页上选的手帐在保存 / 工作室 / 预览都用、继续草稿也先问、只有一本时直接用、英文界面、`换一题` 不丢字；全程没有新建手帐、书架顺序没变、毛孩子原来那页没动。只在浏览器测（没有真麦克风、相册、WKWebView、iPhone）。另发现 CAP-246（旧问题）。
  - **没做的（体验优化里做）**：「每日一问默认手帐」设置（新设置项）；回答页顶部更显眼地显示目标手帐（现在是页面里的「放进」一行）。
- **CAP-232 · 回答后首页入口消失 + 自己写里的问题固定不变（P2，体验）**
  - **Founder 要求（原话，2026-12-07）**：「每日一问回答完成后，首页仍需保留记录灵感入口，支持「再答一题」和「换一题」。不要遗漏这个需求，也不要将每日一问设计成每日只能完成一次的任务。」——不限次数、不加连续打卡、不加「未完成」提示。
  - **截图 3 补充的根因**：「自己写」顶部的提示用的是 `todayPromptItem()` = `Prompts.promptFor(日期, 今天换过几次)`（`app.js` `todayPromptItem` / `jot-head is-free`），**完全不看今天已经回答过哪一题**，所以回答后再写新的一页，提示仍是同一题；这个提示位置也没有「换一题」（要先点提示把问题加上，页面上才有「换一题」`jot-prompt-next`）。中英文是同一段逻辑（`jot.tryPrompt`：「没想好写什么？试试今天的每日一问」/ "Not sure what to write? Try today's prompt"），所以两种语言表现一样（按代码判断，没有单独截英文图）。
  - **根因**：首页的每日一问卡片只在「今天还没有任何记录」时显示：`${done ? "" : dailyPromptHTML()}`，`done = hasTodayContent()`（`app.js` 首页 `homeHTML`）。所以不只是回答问题，今天写了任何东西，卡片都会消失。
  - **方案**（第 7 轮后的专项体验优化，不在这个构建）：首页卡片和「自己写」的提示用同一个「下一题」：今天已经回答过的问题不再推荐；「自己写」提示旁也有「换一题」；首页卡片回答后也一直显示，自动换成下一题（从今天已保存的页面的 `prompt.id` 算，不新加存储字段）；按钮「再答一题」「换一题」；每次回答都是新的一页，不覆盖；不自动打开下一题；不加连续打卡、未完成提示。名称：现在界面里只有「每日一问」/「Daily prompt」（`prompt.kicker`）、「换一题」/「Another one」（`prompt.next`）；仓库里没有「今日灵感」「Daily Reflection」「记录灵感」。改名（首页卡片、写一句标题、页面标签、更新记录）需要 Founder 定一个中英文对，之后统一换。会影响首页的测试（以前有测试按「写过就不显示」检查），要一起改并写明原因。
- **CAP-233 · 自动排版（P2，体验）**
  - **原始问题复现（2026-12-07，Browser，候选 8080，合成数据，iPhone 390 × 844）**：从首页每日一问「写一句」重新生成新的一页（不手动调整，只有一本手帐，直接「收进手帐」），读存下的图层位置并截图。回答用合成的一句话 / 长段落；录音用 Chrome 假麦克风（约 2 秒）；照片是合成的 PNG。y 是图层中心在页面高度上的百分比；问题不是图层，而是画在页面左上角的固定小字（`canvas.mjs` `.canvas-prompt`，`styles.css` `top: 2.6%`）。

    | 比例 | 只有短回答 | 短回答 + 录音 | 只有录音 | 长回答 | 短回答 + 照片 |
    |---|---|---|---|---|---|
    | 9:16 | 回答 y 9，下面约 85% 空白（截图确认） | 回答 y 9、录音卡 y 18，从约 22% 往下全空（截图确认）——**就是 Founder 对比稿左边「内容集中在顶部」** | 录音卡 y 7，其余全空 | 回答 y 31 | 照片 y 25 – 65、回答 y 71 |
    | 4:5 | 回答 y 14 | 回答 y 14、录音卡 y 90，中间约 70% 空白 | 问题在顶、录音卡在底（y 90），中间全空（截图确认） | 回答 y 31 | 照片 y 8 – 57、回答 y 68 |
    | 1:1 | 同 4:5 | 同 4:5 | 同 4:5 | 同 4:5 | 同 4:5 |

    结论：有照片时排版还算有层次；**只有字、字 + 录音、只有录音**时，9:16 全部堆在顶部、4:5 / 1:1 问题和回答在顶、录音卡在底，中间大片空白。没测：视频（没有合成视频文件，代码上和照片走同一条排版路）、英文界面。脚本和截图在本机临时目录，不进仓库。
  - **根因补充**：问题是叠在页面上的固定小字，不是排版的一部分，排版完全不知道它占了位置；回答用的是普通故事页的「标题」位置（9:16 `layoutPhonePage` 放在 y≈9，4:5 `layoutMoment` 放在 y≈14），录音卡在 9:16 紧跟其下、在 4:5 / 1:1 放到页底。
  - **Founder 要求（原话，2026-12-07）**：「第二张排版对比稿仅作为视觉层次和审美方向的参考，不是要求所有回答使用固定模板。应根据文字长度、照片、视频、录音及页面比例进行自适应排版。用户手动调整后的布局必须受到保护。」
  - **根因**：回答页用的是通用的故事页排版：`buildJotMoment` → `layoutStoryPage(moment)`（`app.js`），不知道「问题」「回答」「录音」各自的角色，所以内容从上往下堆在顶部。
  - **方案**（第 7 轮后的专项体验优化）：给每日一问的页加一个**自适应**排版（不是固定模板；以对比稿右边的层次为方向：标签 → 柔和的问题 → 分隔 → 回答为视觉中心 → 媒体 → 日期；问题变成排版的一部分，不再是叠在角上的固定字）；只在第一次生成时用；`layoutEdited` 之后不再自动重排，沿用现有规则，手动调整过的页永远不被覆盖：问题小号柔和、放在上方留白处；回答是主体——短字居中、多留白，长字按正文排；录音卡、照片、视频按数量放在回答下方或旁边；不出现整块顶部堆叠和大片无意义空白。覆盖纯短字、纯长字、纯录音、字 + 录音、字 + 照片、字 + 视频、多媒体；9:16 / 4:5 / 1:1；中英文；阅读器、PDF、分享图。验收用截图对比 + 「每个元素在纸内、不重叠」的自动检查。

#### Founder Experience Backlog（第 7 轮后专项体验优化，2026-12-07 登记）

不在构建 16 里，不扩大第 7 轮范围；第 7 轮验收后按下面顺序排期。

| ID | 类型 | 内容 | 状态 | 依赖 / 需要 Founder 决定 |
|---|---|---|---|---|
| CAP-232 | 体验（P2） | 每日一问：回答后首页入口保留，「再答一题」「换一题」不限次数；「自己写」提示不再固定同一题、旁边有「换一题」；不加打卡、不加「未完成」 | **Fixed · V10.121（cf3609c）· Browser** | Founder 第 8 轮定名：今日灵感 / Daily Reflection；首页标题「今天留下了 N 个小瞬间」 |
| CAP-233 | 体验（P2） | 每日一问页面自适应排版（按文字长度、照片、视频、录音、页面比例；对比稿只作方向）；手动调整过的页不重排 | **Partially Fixed · V10.121 · Browser**：短文字放大居中在页面中部，录音卡紧跟在文字下，只有录音时居中；长文字保持原排版（接到下一页照常）；问题留在页顶当小字；只在生成那一刻排，旧页和手动调过的页不重排。**带照片 / 视频的组合未做专门排版** | 截图（9:16 / 4:5 / 1:1 × 短文字 / 文字 + 录音 / 只有录音 / 长文字）给 Founder 看后再定照片 / 视频组合 |
| CAP-242 | 体验（P2） | 「照片 + 一句话」模板配长句时照片盖住字 | Open | 和 CAP-233 同一批排版改动 |
| **CAP-E029** | 功能改进 | **回忆工坊「续写已有手帐」（Append to Existing Book）**：同一套导入、日期识别、分组、单页生成，把新的回忆页加进已有手帐，而不是只能新建一本 | **Implemented · Developer Tested（Browser）· 第 9 轮 D 阶段（V10.122）**：内存预览方案（D1 不批准，不加字段、不加隐藏书、不改备份），D2 / D3 一次写入、防重、失败恢复；见 `docs/APPEND_TO_BOOK_PLAN.md` 第 8 节。Pending Simulator / Physical iPhone Verification | 新增可选字段 `memory.appendTo`（Founder 第 8 轮原则批准，但方案还要一本隐藏暂存书、改新页 `bookId`、自定义顺序的书追加 `customOrder`——超出「只记录目标 ID」）；按日期排的书「放到末尾」要改成自定义顺序（第二阶段，用户明确同意） |

**CAP-E029 · 回忆工坊续写已有手帐**（完整评估：`docs/APPEND_TO_BOOK_PLAN.md`）
- **来源**：Founder Experience Feedback，2026-12-07。要点：两种模式（新建回忆书 / 续写已有手帐）用同一套工具；入口 = 首页「续写已有手帐」+ 手帐书本页「添加一页 / 批量添加回忆」；支持所有兼容的手帐；插入位置 A 末尾（默认）/ B 按日期 / C 手动；同一天已有页时不覆盖、不合并。
- **复用**：选媒体 `pickMemoryMedia`、导入和清理 `importMemory` / `writeImportSession` / `cleanupMemoryImport`、日期识别和分组 `Mem.planDays` / `Mem.planPages`、单页生成 `memoryMoment`（要改成按目标手帐的比例）、预览编辑 `memoryPage` / `updateMemoryPage`、放弃 `discardMemoryBook` 都能用。**不能直接用的是保存**：`buildMemoryBook` 先把页写进一本新书再预览，续写要求预览时不动目标手帐。
- **推荐做法**：隐藏的「暂存回忆书」（`memory.appendTo = 目标`）承载预览；确认时一次 `store.update` 把页的 `bookId` 改成目标（暂存书已不在就什么都不做，防连点）、自定义顺序的书在 `customOrder` 末尾追加、删暂存书；取消走 `discardMemoryBook`。目标手帐的已有页、id、顺序、媒体引用、封面和设置在确认前后都不变；不对目标调用任何重排。
- **数据安全检查清单**：预览不写目标；取消 / 失败不留空白页、不多一本书；连点不导入两次；大批导入逐个写 IndexedDB（备份内存仍受 CAP-204 限制）；已有页 id / 顺序 / 媒体不变；手排页不重生成；不串到别的手帐；强退后显示「没完成的续写」可继续或放弃、不算进首页 / 日历 / 集章。
- **估计**：阶段 0（批准字段 + Swift 模型 + Core 测试）0.5 天；阶段 1 最小可用（自定义顺序的书放末尾、按日期的书按日期放、两个入口、确认 / 取消 / 防重、中英文）3 – 4 天 + 测试 2 天 + 独立 QA 1 – 2 天；阶段 2（按日期的书选「放到末尾」、手动选位置）2 – 3 天。
- **限制**：只读了代码，没有原型，工作量是估计；数据结构改动只是方案，**等 Founder 批准前不实现**。

#### CAP-204 · 大媒体备份（调查和隔离原型，完整报告 `docs/CAP204_STREAMING_BACKUP.md`）

- 模拟器 Safari（同一个 WebKit），合成媒体：现在的方式网页进程峰值 100 MB → 476 MB，500 MB → 2,686 MB，1 GB → 4,444 MB（另网络进程约 2 GB）；**1.5 GB、2 GB、3 GB 都让网页进程崩溃**（模拟器没有 iPhone 的内存上限，这是 WebKit 自己撑不住）。崩溃不影响手帐和媒体（备份只读）。
- Streaming 原型（边读边写到磁盘，文件和现在的逐字节相同）：网页进程约 250 MB，不随大小增长；3 GB 19.6 秒；取消、强退、模拟磁盘满都不留下能被当成备份的文件；恢复不受影响。
- 发现 WebKit 问题：`createWritable().write(view)` 会写整个底层 buffer，原型已处理。
- **级别：P1（确认）**；不是 P0（不丢数据）。正式实现推荐「原生分段写入 + 原子改名」，**等 Founder 批准**。

#### 第 6 轮修复的独立复验（QA-G）

新的独立代理（没有参与修复，不读修复说明，只用合成数据），在 Mac 无头 Chrome 上把构建 14（8082）、构建 15（8083）和本轮候选（8080）放在一起对照。**只有浏览器结果**，iOS 上的表现没有测。

| 第 6 轮修复 | QA-G 结论 |
|---|---|
| CAP-194（离线字体循环） | 确认修好（构建 14 上复现，15 / 候选上不再循环） |
| CAP-196（改比例后多行字留在纸内，含英文） | 确认修好 |
| CAP-197 / 198 / 199（4000 字） | 打字、粘贴两条路确认符合新规则（先问，不先放进去）；**输入法组字这条路发现 CAP-236** |
| CAP-201（PDF 标题）、202、203（PDF 照片框） | 确认修好 |
| CAP-205（书里照片懒加载） | 部分：单页的天确认；**一天多页的小图发现 CAP-239** |
| CAP-185 / 186（工作室退出、草稿卡） | 单本手帐时确认；多本混在一天时发现 CAP-237 |
| CAP-189（页条） | 确认；320 宽另有 CAP-245 |
| CAP-191（草稿卡继续创作） | 主要情况确认；只有贴纸的最后一页发现 CAP-238 |

QA-G 没有测的：满 4000 字的文字框导出 PDF、分享图、所有只在 iOS 上才有的行为。

QA-G 新发现（本轮编号）：

| ID | 级别 | 问题 | 状态 |
|---|---|---|---|
| CAP-236 | P2 | 写一句里用输入法（拼音组字）打到 4000 字以后，多出来的字被丢掉，什么都不说 | Fixed（本轮）：输入法组字结束后如果有字没放进去，提示「写满了」并记录 `words_limit`（`way: ime`）。组字过程中不打断（系统输入法的组字不能在中途拦）。Browser（v227 H，CDP 模拟输入法；构建 15 上失败）· 真实拼音键盘 Pending Physical iPhone Verification |
| CAP-237 | P3 | 一天里混了几本手帐时，离开工作室的提示写的是另一本手帐的名字 | Open · 只是文字，不影响保存位置 |
| CAP-238 | P3 | 最后一页只有贴纸时，「继续创作」卡片显示的是另一页的字 | Open |
| CAP-239 | P2 | 一天有好几页时，书页上的小图一次加载全部照片（CAP-205 没覆盖到这里） | Fixed（本轮）：书页小图里的照片也 `loading="lazy"`。Browser（v227 H；构建 15 上 6 张都不是懒加载）· 真机内存 Pending Physical iPhone Verification |
| CAP-240 | P3 | PDF 角上的日期画在顶部文字框上面 | Open |
| CAP-241 | P3 | 一天的页缺自己的照片时没有画框，但提示说有 | Open |
| CAP-242 | P2 | 「照片 + 一句话」模板配很长的一句话：照片盖住字 | Open · 排版改动，放进 CAP-233 的专项排版一起做 |
| CAP-243 | P3 | 4000 字按 UTF-16 计数（emoji 算 2 个） | Open · 不切半 emoji 已保证；改计数方式要同时改提示文字，下一轮 |
| CAP-244 | P3 | 4000 字的问里选「先不放」后，文字框退出了编辑状态 | Open |
| CAP-245 | P3 | 320 宽时工作室的「⌄」和「已完成」重叠 | Open · 320 宽不是支持的 iPhone 尺寸（最小 375），只在放大字体时可能出现 |

#### 第 7 轮修复的独立复验（QA-H）

新的独立代理（没参与修复，不读修复说明，合成数据），Mac 无头 Chrome（3 倍、触屏模拟），候选（8080）对照构建 15（8083）。**只有浏览器结果。**

| 检查 | QA-H 结论 | 处理 |
|---|---|---|
| CAP-224 分两步改比例（390 中 / 375 英 / 402 中） | 通过（构建 15 上不提示） | — |
| CAP-228 按最后的字号判断 | **不通过（一半）**：8 pt 下限有效（10 → 7.0 提示，12 → 8.4 不提示），但 30 号标题（最后 16.9 pt）直接改 1:1 仍提示 | 见下「CAP-228 剩下的一半」 |
| 来回改比例、重开、撤销 | 通过（不敏感）；撤销后没有「重做」（观察） | CAP-250 |
| CAP-196 字在纸内 | 通过（构建 15 已修好） | — |
| CAP-215 触控区 | **不通过（部分）** | 本轮再修一批（见下），剩下的写明 |
| CAP-207 接到下一页 | 通过（构建 15 最后一页超出 19 – 28 px）；24 / 24 句在草稿、保存、重开后各出现一次 | — |
| CAP-208 没做完的回忆书 | **不通过（部分）**：首页今天、日历已修；集章卡「已集 1 枚」、这一周「留下了 1 个小日子」仍算 | 本轮修（见下） |
| 4000 字先拦再放（打字、粘贴、中间插入、撤销 / 重做、emoji / ZWJ、工作室文字框） | 通过（构建 15 先放进去再说、存 3906 显示 4000、切开 ZWJ） | — |
| 真实拼音输入法 | 测不了 | Pending Physical iPhone Verification |
| CAP-227 简单模式 `?safe=1` | 通过：提示条 + 「正常打开」（80×44 / 114×44），localStorage 和 IndexedDB 不变 | — |

**QA-H 之后本轮又修的（开发修，复测是开发做的，不算独立）**：
- **CAP-208 第二次**：原因是集章记录 `state.recordedDays` 在每次保存时就记下了日期（回忆书的页存下时也记），首页只过滤了页面、没过滤这份记录。修法是**只读**：首页、集章卡、这一周、日历在显示时把「只有没做完的回忆书有页」的日期先拿掉（`homeState()`），**记录本身不改、不迁移**；回忆书做完后照常算。Browser：QA-H 的同一套步骤（中 390、英 375）在候选上不再算，做完后算 1；回归 v227 I（构建 15 上失败）。第 4 轮的 v227 D 没有种这份记录，所以没抓到——这是测试数据和真实保存不一致，已在 `docs/TEST_INFRA_REVIEW_R7.md` 记下；D 没改，另加 I。
- **CAP-215 再修一批**：弹出面板的关闭 ×（36 → 44，用透明 `::after`，外观不变）、首页「全部 ›」（34 → 44 宽）、书架上抽出的书「打开这本 / 写一页 / 放回书架」（38 / 40 → 44）、整本书风格「应用 / 取消」（38 / 40 → 44）、书页「从封面开始」和按月份 / 选日期（36 → 44）。QA-H 的触控脚本（375 英、390 中）在候选上这几项 0 个小于 44，原来点得中的没有变成点不中；回归 v227 I。
- **CAP-215 仍没到 44 的（如实写，下一轮体验优化）**：打字栏 B I U S（375 中 I / U 41；375 英 B 40、I 37、U 37、S 41；402 英 I / U 41；440 正常）；打字时工作室的撤销 44×42、重做 44×38、页条 46×38（被打字栏盖住一部分）；整本书风格里的选项小块（比例、背景、边框、字体）高 36；全屏阅读自动翻页的秒数 36 高；首页每日一问「写一句 / 说一句」40 高、问候名字 40 高；工作室「向上拉开更多」18 高。这些要改布局（两行 / 收进菜单 / 放大小块会让面板变长），不是「小而低风险」。

**CAP-228 剩下的一半（没在本构建改，写明原因）**：现在的规则是「整页相对原设计缩到 0.7 以下」**或**「最后的字小于 8 pt」就提示。QA-F / QA-H 要的是只看最后的字号。只看字号的话，9:16 → 1:1 时大部分 16 号正文的页（0.56 → 约 9 pt）都会被直接缩小，而不是像现在一样提示并保持原比例——这改变的是「整本书改比例时哪些页会被缩小」，属于第 6 轮 CAP-165「不破坏原设计」原则的取舍，不是小修。保留现状（宁可多提示，不会悄悄缩小）；**需要 Founder 决定**：大字标题（最后仍 ≥ 16 pt）是否允许整页缩到 0.56。状态：Partially Fixed。

QA-H 新发现：

| ID | 级别 | 问题 | 状态 |
|---|---|---|---|
| CAP-247 | P2 | 小屏（375 × 667）书页：「记录新的一页 / 分享」一行盖住「继续翻阅」主按钮的一部分（中文只有 32 px、英文 22 px 点得中，英文正中被盖住）。构建 15 一样（旧问题） | Open · 下一轮；要改书页布局，三种宽度 × 中英文回归 |
| CAP-248 | P3 | 4000 字：剩 10 个字时一次打进 50 个字，50 个都不进来，提示「已经写满 4,000 字了」——行为符合「先拦」规则，但「写满」不准确（还有 10 个空位） | Open · 文案 |
| CAP-249 | P3 | 长字接到下一页后，第一个接续页的标题文字框存的 `layer.text` 是旧的（225 字 vs 显示的 150 字）；屏幕和搜索（1 个正确结果）都不受影响，只是存的数据不干净 | Open · 涉及已存数据，不在本构建改 |
| CAP-250 | P3 | 整本书风格撤销后没有「重做」 | Open · 观察 |

#### 延后

- CAP-219（多窗口）：Founder 决定延后。
- CAP-165 方案 B：Founder 不批准。
- CAP-229、230、225、226、209 – 214：P3，没有改动。

---

### Beta Stabilization · 第 8 轮 · Data Safety & Experience Polish（V10.119 → V10.120，2026-12-07）

- **范围**：Founder 2026-12-07 批准：CAP-204 正式做「原生分段写入 + 校验 + 原子改名」；CAP-228 按最终字号分层提示；CAP-215 / CAP-247 触控区；第 7 轮修复独立复验。第二阶段（CAP-232 今日灵感、CAP-233、CAP-E029）要等 CAP-204 独立复验通过后另做、另提交。
- **环境**：Browser（Mac 无头 Chrome，iPhone 尺寸）/ Unit / Simulator（iOS 27.2 模拟器，Debug，Mac 内存）分开写。**没有真机结果**，下面全部是 Pending Physical iPhone Verification。
- **Xcode Skills**：本会话的技能列表里**没有** app-resizability（Xcode 导出的技能在本会话开始后才导出，没有加载）。CAP-215 / 247 用兼容性审查会话已写好的 F-01 – F-11（`docs/DEVICE_COMPAT_REVIEW.md`）。
- **独立 QA**（都是新开的代理，没参与修复，不读源码和开发说明，只用合成数据）：QA-J 复验第 7 轮修复（对照构建 15 / 16）；QA-K 复验 CAP-204（自己的模拟器，对照构建 16）；QA-L 复验本轮 QA-J / QA-K 发现后修的 CAP-255 – 258（冻结副本 8087，对照构建 16）。
- **数据**：不迁移、不删除、存储键和备份格式不变；数据模型没有新字段。

#### 本轮修复

| ID | 级别 | 问题 | 修改 | 状态 |
|---|---|---|---|---|
| CAP-204 | **P1** | 大媒体备份整份放在内存，1.5 GB 起网页进程崩溃 | iOS 外壳原生分段写入：4 MB 一块（每块独立 buffer，避开 WebKit subarray 范围问题）→ `.partial` → 逐项校验（CRC、SHA-256、清单）→ 原子改名；取消 / 失败 / 强退都删临时文件，下次启动清掉残留；同一时间只一份备份；失败不改走旧办法；备份开始时取快照，期间被引用的媒体不删 | **Fixed · Simulator Tested · QA-K 独立复验通过** · Pending Physical iPhone Verification（仍按 P1 记，直到真机） |
| CAP-251 | **P1**（新发现，旧问题） | 从 iCloud 自动备份恢复时整份读进内存（WebContent ≈ 2 × 备份大小，3 GB 时 6137 MB） | 外壳按字节范围回答（206），网页 8 MB 一段读；准备恢复的文件不被清理 | Fixed · Simulator Tested（100 MB – 3 GB 恢复，WebContent 300 – 376 MB，媒体 SHA 全对）· QA-K 通过 |
| CAP-252 | P2（新发现） | 媒体 ≤ 100 MiB 的手动备份仍走整份内存路径（100 MB 时 WebContent 约 1.1 GB） | iOS 外壳里媒体超过 32 MiB 就分段写 | Fixed · Simulator（100 MB：WebContent 327 MB） |
| CAP-253 | P3（新发现） | 整本书风格里的选项格只有 36 高 | 加到 44 | Fixed · Browser（v228 C） |
| CAP-254 | P3（新发现） | iCloud 复制失败时留下隐藏的 `.partial` | 失败时删除 | Fixed · 代码审查 + Simulator |
| CAP-228 | P3 | 改比例按缩放倍数警告 | 分层：清楚（照常）/ 变小但清楚（普通说明）/ 难读（明确警告，先保持原比例）/ 有丢失风险（阻止）；按最后显示的字号（含手机上的实际显示比例）判断；保留 CAP-224 的累计判断 | Fixed · Unit（r8-ratio 7 项）· Browser（v228 C）· **QA-J 独立通过**（30 pt → 约 16.9 pt 只说明；10 pt 警告；累计保护仍在） |
| CAP-247 | P2 | 小屏书页「继续翻阅」被「记录新的一页 / 分享」一行挡住 | 那一行的 sticky 只给新建书的对话框用 | Fixed · Browser（v228 A）· **QA-J 独立通过**（构建 16 上复现 329×18） |
| CAP-215 | P2 / P3 | 高频按钮小于 44 pt | 每日一问两个按钮、Captain 卡片、书本风格选项、日期格、上一步 / 下一步；剩下的逐项写明（`docs/DEVICE_COMPAT_REVIEW.md` F-02） | Partially Fixed（剩下的有理由和替代）· Browser（v228 B / E）· **QA-J 独立通过** |
| CAP-255 | P2（QA-J 发现，旧问题） | 一大段字（约 480 字以上）点「接到下一页」只说「已经放得下」，什么都不变；完成又说超出 | 字框从纸上方排到下面时，按「保持顶部」量可放的高度，切开后字框保持顶部 | Fixed · Browser（r8-continue A；构建 16 上不通过）· **QA-L 独立通过**（Browser：480 / 600 / 750 字、1600 个英文字符、40 行、290 / 360 字，375×667 和 390×844，一次点按全部放进纸面、顺序不变、一个字不少；撤销 / 重做；写一句路径；构建 16 复现） |
| CAP-256 | P2（QA-J 测试时发现，旧问题） | 在很长的自由文字框里打字后，整张纸一直滚动错位，页面自己的字看起来被截，出现无效的「接到下一页」 | 没有在纸上打字时纸回到原位；自由文字框照设计显示「看全文」 | Fixed · Browser（r8-continue B；构建 16 上不通过）· **QA-L 独立通过**（Browser：打字 / 粘贴 750 字，结束打字后纸回到原位，页面自己的字回到原位；英文和 390×844 一样；构建 16 复现） |
| CAP-257 | P2（QA-K 发现，旧问题；数据安全） | 刚装好的 App 15 秒后自动往 iCloud 存一份空备份，排在恢复列表最前，并占掉保留的 3 个最新位置之一 | 手帐里有用户自己的东西（页、草稿、便签、最近删除）才自动备份；「现在备份」不变 | Fixed · Browser（r8-icloud-auto A / B）· Simulator（新装 28 秒没有备份；有 4 页后自动备份 104,864,714 B 完整）· **QA-L 独立通过**（Simulator：3 次新装、不同的空操作，40 – 80 秒都没有备份；写一页后约 12 秒自动备份；手动「现在备份」在空 App 上照常可用） |
| CAP-258 | P3（QA-K 发现） | 自动备份中途关 App，设置里一直显示「正在备份到 iCloud…」 | 下次启动时改成「没有完成」 | Fixed · Browser（r8-icloud-auto C）· Simulator · **QA-L 独立通过**（Simulator：备份写到一半时强退，下次启动显示「没有完成，会再试」，没有「正在备份」；约 16 秒后重试成功，残留 `.partial` 被清掉） |

#### CAP-204 实测摘要（完整数字见 `docs/CAP204_STREAMING_BACKUP.md` 第 8 节）

- 开发自测（模拟器 iPhone 17 Pro，Debug）：手动备份 500 MB – 3 GB，构建 17 WebContent 425 – 582 MB、App 40 – 42 MB；构建 16 在 1.5 / 2 / 3 GB 网页进程崩溃。从 iCloud 恢复（修 CAP-251 后）WebContent 300 – 376 MB。
- 故障：取消、强退、空间不够、写入失败、校验失败、连点、备份时编辑、自动备份空间不够——都没有把未完成或校验失败的文件当成备份，原来的备份和手帐都不变，失败后不改走旧办法。
- 兼容：构建 16 / 17 写出的文件逐字节相同（同一 backupId）；互相能读；构建 16 读构建 17 的 1 GB 文件 40 / 40。
- **QA-K（独立，模拟器）**：0.5 / 1.5 GB 手动备份 WebContent 500 / 492 MB，1.5 GB 共 12 次以上 391 – 619 MB；iCloud 恢复 334 / 303 MB；4 个文件 `unzip -t` 通过、媒体哈希全对；故障全部通过；构建 16 的 JSON 和 `.capiday` 能在候选版恢复（页、顺序、媒体、草稿、设置）；构建 16 网页能读候选版文件。**没测**：2 – 3 GB（QA-K 每台模拟器限 3 GB）、构建 16 的 iCloud 恢复（没有假 iCloud 开关）。
- 结论：**Fixed · Simulator Tested · 独立复验通过 · Pending Physical iPhone Verification**。仍按 P1 记。

#### 第 7 轮修复的独立复验（QA-J，对照构建 15 / 16）

| 项 | 结果 | 说明 |
|---|---|---|
| CAP-231 每日一问选对手帐；取消不留记录 | 通过（Browser） | 构建 15 复现 Founder 的问题（直接放进最近用的手帐）；×、取消、Esc 都不建页、不留草稿 |
| CAP-236 输入法组字 + 4000 字 | 通过（Browser，模拟输入法） | 构建 15 静默丢字；发现 N3（剩 1 格时输入法提交 emoji 静默丢掉，P3 → CAP-259） |
| CAP-227 网页进程恢复 / 简单模式 | 通过（Browser 简单模式；Simulator 连杀 3 次：两次自动回来，第 3 次恢复页，不循环，数据不变） | 恢复页两个按钮没点到（模拟器点按工具没授权）→ 未验证；恢复页跟系统语言（N5 → CAP-260） |
| CAP-208 没做完的回忆书不算 | 通过（Browser） | 构建 15 复现；日历选中日的面板仍列出那一页（N8 → CAP-262） |
| CAP-207 接到下一页 | 中等长度通过；**一大段字不通过**（构建 15 / 16 也一样）→ CAP-255，本轮已修 | CAP-249 仍在（P3） |
| CAP-224 累计 + CAP-228 分层 | 通过 | 16 pt 正文 9:16 → 1:1 变成约 9 pt 只说明（N7，见下「等 Founder 决定」） |
| CAP-215 / 247 触控区 | 通过（Browser） | 构建 16 复现 CAP-247；修后「记录新的一页 / 分享」在 375×667 要往下滑才看到（N6 → CAP-261） |
| CAP-239 书页小图懒加载 | 通过（Browser） | 构建 15 复现；照片的字节在打开页面时都从存储读出，只是画到屏幕上会等（N11 → CAP-263，要真机看内存） |

注意（QA-J N9）：QA-J 拿到的模拟器包是构建 16（网页 V10.119），所以 CAP-227 的模拟器结果只覆盖原生外壳部分（外壳这部分本轮没改）。

#### 本轮新发现

| ID | 级别 | 问题 | 来源 | 状态 |
|---|---|---|---|---|
| CAP-251 | P1 | iCloud 恢复整份读进内存 | 开发实测 | Fixed（见上） |
| CAP-252 | P2 | ≤ 100 MiB 手动备份仍整份放内存 | 开发实测 | Fixed |
| CAP-253 | P3 | 书本风格选项格 36 高 | 开发（v228 B） | Fixed |
| CAP-254 | P3 | iCloud 复制失败留 `.partial` | 开发审查 | Fixed |
| CAP-255 | P2 | 一大段字接到下一页无效 | QA-J | Fixed · QA-L 通过 |
| CAP-256 | P2 | 长自由文字框打字后纸错位 | 开发（查 CAP-255 时） | Fixed · QA-L 通过 |
| CAP-257 | P2 | 新装 App 自动存空备份 | QA-K | Fixed · QA-L 通过 |
| CAP-258 | P3 | 强退后一直「正在备份」 | QA-K | Fixed · QA-L 通过 |
| CAP-259 | P3 | 写一句：剩 1 格时输入法提交 emoji 被静默丢掉（工作室里有提示） | QA-J N3 | Open |
| CAP-260 | P3 | 原生恢复页跟 iPhone 系统语言，不跟 App 语言 | QA-J N5 | Open |
| CAP-261 | P3 | 修 CAP-247 后，375×667 书页上「记录新的一页 / 分享」要往下滑才看到 | QA-J N6 | Open · 有意取舍（不挡「继续翻阅」优先） |
| CAP-262 | P3 | 日历选中日的面板把没做完的回忆书那一页写成「已保存」 | QA-J N8 | Open |
| CAP-263 | P3 | 书页打开时所有照片字节都先读出（只有画到屏幕上会等） | QA-J N11 | Open · 要真机看内存 |
| CAP-264 | P3 | 恢复列表按文件修改时间显示和排序（复制过的文件显示复制时间） | QA-K N3 | Open |
| CAP-265 | P3 | 自动备份空间不够时只说「稍后再试」，没提示清空间 | QA-K N4 | Open |
| CAP-266 | P3 | 手动备份进行中点「现在备份到 iCloud」没有任何提示 | QA-K N5 | Open |
| CAP-267 | P3 | 字放大（A+ 多次）后点「接到下一页」，新页大多只用了约 40%，页数偏多（290 字 A+ ×4 → 5 页，3 页就够）；字都在、顺序对 | QA-L N1 | **Fixed · 第 9 轮 A 阶段（V10.122）· Browser**（见第 9 轮） |
| CAP-268 | P3 | 「接到下一页」后点撤销，编辑器停在封面；这时点「完成」不提醒第 1 页字超出就保存（从封面完成不提醒，构建 16 也一样，撤销让它更容易遇到） | QA-L N2 | **Fixed · 第 9 轮 A 阶段（V10.122）· Browser**（见第 9 轮） |
| CAP-269 | P3 | 英文：自由文字框提示条 "These words run past the paper — all kept · See all ›" 在 375 宽被截，看不到 "See all"；"Continue on the next page ›" 也略被截；英文第 1 页文字比中文低约 100 px | QA-L N3 | **Fixed · 第 9 轮 A 阶段（V10.122）· Browser**（见第 9 轮） |
| （观察） | — | 播种后两次启动停在「正在打开你的文具店…」40 秒以上，第三次起正常；当时 8 台模拟器同时运行 | QA-J N10 | 未确认，不建 ID |

#### 等 Founder 决定

- **CAP-228 的取舍（QA-J N7）**：16 pt 正文 9:16 → 1:1 一步改，最后约 9 pt（手机上显示约 10 pt），现在只给普通说明、照改；构建 16 会警告并保持原比例。按批准的分层这是「变小但仍可读」；如果 Founder 觉得 9 – 10 pt 的正文应当警告，把「清楚」的分界从 8 pt 提高到 10 pt 即可（只改一个常数，测试 v228 C / v226 E / v217 C6 对应调整）。
  - **第 9 轮已定**：Founder 2026-12-07 给出统一分层（16 / 12 / 10 pt + 裁切强警告），见第 9 轮 A 阶段。

#### P0 / P1 统计（第 8 轮）

- **本轮新发现的 P0**：无。
- **本轮新发现的 P1**：1 条，CAP-251（iCloud 恢复整份读进内存；是旧问题，本轮实测时发现，已修，QA-K 独立复验通过）。
- **已知风险是否升级**：CAP-204 维持 P1（不是 P0：失败时不丢数据）；CAP-257 按数据安全看待，定为 P2（只多出一份空备份，不删除也不覆盖用户的备份；按保留规则最多让同月一份较旧的真实备份早一次被清掉）。
- **未解决的 P0 / P1**：P0 无；P1 有 CAP-204、CAP-251 两条「已修、模拟器 + 独立 QA 通过，但没有真机」——按 Release Gate 仍算未关闭。
- **连续两轮没有新 P0 / P1**：**不满足**。本轮有新 P1（CAP-251），计数从第 9 轮重新开始。
- **真机证据**：没有。

### Release Stabilization · 第 9 轮（V10.121 → V10.122，2026-12-07 起）

- **范围**：Founder 2026-12-07 批准第 9 轮，分阶段、各自提交：A 稳定性和发布阻塞项 → B 今日灵感视觉层（CAP-233）→ C 今日灵感媒体组合（CAP-233 / 242）→ D CAP-E029（D1 隐藏暂存书**不批准**；D2 / D3 有条件批准）→ E 独立 QA、完整回归、升级验证、发布准备。以构建 17 为基线。
- **环境**：Browser（Mac 无头 Chrome，iPhone 尺寸）/ Unit / Swift（`swift test`）/ Simulator 分开写。**没有真机结果**。
- **反向检查**：新测试都在构建 17 的冻结副本（d3aec1d，本机 8087）上跑过，确认能抓到旧问题。

#### A 阶段 · 稳定性（V10.122）

| ID | 级别 | 问题 | 修改 | 状态 |
|---|---|---|---|---|
| CAP-257 | P2（数据安全） | 空 / 失败 / 取消的备份会不会让保留规则清掉一份有效的旧备份 | 查代码：外壳只在复制成功、大小核对一致之后才清理；失败、取消、强退留下的 `.partial` 是隐藏文件，不算备份，也不触发清理；名字不对的文件不算。还剩的一条路是**空手帐上手动点「现在备份」**：会多出一份空的自动备份、挤掉一份真的。改：网页在手帐里没有用户自己的东西时，手动备份也不交出文件，提示「iCloud 里原来的备份都还在」。保留规则从外壳搬到 Core（`CapidayBackupRetention`），外壳调用同一个函数 | Implemented · Developer Tested：Unit（Swift 7 项：没上传完不删；3 份最新 + 每月一份；少于 3 份不删；手动备份 / 其他文件不碰；正在恢复的不删；同一列表同样结果；空文件会挤掉真备份，说明为什么网页要拦）· Browser（r8-icloud-auto D：空手帐手动备份不交文件、有一页时照常备份；构建 17 上不通过）· Simulator 构建通过。**模拟器限制**：假 iCloud 文件夹永远不会「已上传」，所以模拟器里清理不会跑；清理只能真机看。Pending Physical iPhone Verification |
| CAP-228 | P3 | 改页面比例的字号提示 | Founder 分层：手机上实际显示 ≥ 16 pt 照改不提示；12 – 16 轻提示（照改）；10 – 12 可读性提示（照改）；< 10 明确警告，先保持原排版，三个选择「保持原排版 / 自动优化排版 / 手动调整」（每个 ≥ 44 高）；字会超出纸面或小到看不见：强警告，只能「保持原排版 / 自动优化排版」，不缩放。手动调过的页不经选择不改；「手动调整」改完后直接打开那一页的编辑器。判断用实际显示字号：页宽 = 手机宽、阅读器里的页面大小（不再是固定的 1.07 – 1.24 倍）；有的字体看起来比字号小（手写、Pacifico、马善政等），按实测 x 高 / 汉字高打折；阅读器不能放大（viewport `user-scalable=no`），所以不加放大余量 | Implemented · Developer Tested：Unit（r8-ratio 10 项，含构建 16 / 17 反向）· Browser（r9-ratio 16 项；v228 / v226 / v217 / v227 按新分层更新）。**依据**：阅读器页宽 375 宽手机 348 – 367 px、390 宽 382 px、430 宽 422 px（Chromium 实测，数据在会话草稿区，不进仓库） |
| CAP-267 | P3 | A+ 以后「接到下一页」页数偏多、每页大半空白 | 只接字的页切开后按普通字号重新排，字框一半在纸上方，第二次看时按「中点两侧较短一边的两倍」量，又切一次、再切一次（102 → 51 → 36 字）。改：这种页每次都按整张纸的高度量；字放得下但字框越出纸面时，把字框移进纸面（顶在页边距），不再切。第 1 页（只有字和日期）字框从日期下面开始 | Implemented · Developer Tested：Browser（r9-continue A：290 字 A+ ×4 → 3 页（构建 17：5 页，每页 35 – 52 字）；600 字先接再 A+ ×3 → 5 页（构建 17：9 页）；普通字号不变；每页都在纸内、顺序不变、字一个不少） |
| CAP-268 | P3 | 「接到下一页」后撤销停在封面；从别的页完成不提醒超出 | 记住点「接到下一页」时的那一页，撤销后回到它；工作室记住「看到过字超出纸面的页」，在别的页（含封面）点完成时也先问「去那一页接上 / 直接完成」；「接到下一页」做完后清空这份记录（每页已重新排） | Implemented · Developer Tested：Browser（r9-continue B：撤销回到第 1 页、提示条在；从封面完成会问；去那一页接上后全部在纸内、再完成不问；直接完成保存全部字）。限制：没打开过的页不知道是否超出（和以前一样） |
| CAP-269 | P3 | 英文提示条被截；英文第 1 页字低约 100 px | 英文提示改短（"Past the paper, all kept · See all ›" / "More words · Next page ›"），放不下时提示条可以两行（不再 `nowrap`）；第 1 页按 CAP-267 的做法从日期下面开始，画出来后按实际高度校正一次位置 | Implemented · Developer Tested：Browser（r9-continue C：375 / 390 宽两种提示条都不截；英文第 1 页顶部距日期 ≤ 24 px（构建 17：124 px））。剩一点：英文长文切开后实际高度比量的高一点，第 1 页从日期下 8 px 开始（中文 18 px），不影响阅读 |
| CAP-204 / 251 | P1 | 大媒体备份 / 恢复的内存 | 本轮没有改代码 | 维持：Fixed · Simulator Tested · 独立复验通过 · **Pending Physical iPhone Verification**（按 Release Gate 仍算未关闭） |
| CAP-215 / 247 | P2 / P3 | 小屏、触控区 | 本轮没有改代码；CAP-261（修 247 后 375×667 书页要往下滑才看到「记录新的一页 / 分享」）维持有意取舍 | 维持：QA-J 独立通过（Browser）· Pending Physical iPhone Verification |

- **测试改动**（都写了原因）：r8-ratio / v227 / v228 / v226 / v217 原来写的是第 8 轮的分界和文案，按 Founder 第 9 轮分层更新；v111 的长文页在第 2 页点完成，现在会先问（CAP-268 的本意），测试选「直接完成」。
- **其余未关闭的 P3**（CAP-260、262 – 266）：不在本轮范围（Founder 本轮只点了 CAP-267 – 269），延后理由：都不丢数据、不挡主流程；CAP-263 要真机看内存。
- **需要 Founder 看的一点（CAP-228）**：按手机上实际显示的字号判断后，第 8 轮那个例子（16 pt 正文 9:16 → 1:1，设计字号约 9 pt）在 375 – 430 宽的手机上实际显示约 10.3 – 11.8 pt，落在「可读性提示」（照改），不是「明确警告」。如果希望按设计字号判断（约 9 pt → 明确警告），只要把 `ratioDisplay` 换成 1，或把警告线从 10 pt 提到 12 pt。

#### B 阶段 · 今日灵感视觉层（CAP-233，V10.122）

| 要求 | 做法 | 状态 |
|---|---|---|
| 问题居中、柔和、可读 | 问题画在保存的位置（`promptSpot.y`），居中，13 设计字号（375 宽手机上 ≥ 13 px）、行距 1.45、淡色 #8A8072；仍按界面语言显示 | Implemented · Developer Tested · Browser |
| 问题和回答之间轻分隔 | 一条 8% 宽的细线（`promptSpot.rule`），不是边框 | 同上 |
| 回答是视觉主体 | 系统黑体（`hei` = 苹方）；≤ 8 字 40 pt 起、≤ 18 字 34、≤ 40 字 27、≤ 120 字 20、更长 17 / 16 / 15；短回答居中 500 字重，长回答左对齐 400 字重行距 1.55；9:16 × 1.12 | 同上 |
| 底部日期 | 用已有的日期标签（`captureDate` + `dateTag`），页底居中淡色，跟随界面语言；这一页 / 整本书的「日期」里可以隐藏，隐藏后这一页重新排 | 同上 |
| 9:16 动态分配 | 问题 + 线 + 回答 + 语音这一组按实际高度放在光学中心（上方留 40 – 42% 的余白）；长回答从上面开始、放不下接下一页 | 同上 |
| 不加多余装饰 | 这种页不放贴纸、不放时间行、不加边框和标签 | 同上 |
| 新字段可选、向后兼容 | 只加 `promptSpot`（Swift `ReflectionPromptSpot?`，有单元测试）；没有它的旧页不重排；构建 16 / 17 打开新页只是看到原来的小字问题 | 同上 · Unit |

- **测试**：`tests/r9-reflection-look-browser.cjs` 130 项（9:16 / 4:5 / 1:1 × 中 / 英 × 390，另 375 宽）。开发中发现：英文问题画出来有 0.04em 字距，量的时候没算，刚好一行的问题实际折成两行、压到细线——量宽改为 76% / 1.12 后通过。
- **Pending Physical iPhone Verification**：真机上苹方的实际行高、9:16 全屏阅读。

#### C 阶段 · 今日灵感媒体组合（CAP-233 / CAP-242，V10.122）

| 组合 | 怎么来的 | 结果（Browser） |
|---|---|---|
| C1 短文 / C2 长文 / C3 语音 / C4 文字 + 语音 | 今日灵感表单 | B 阶段 r9-reflection-look 130 项 |
| C5 单张照片 / C6 照片 + 文字 / C7 三张（竖、横、方）+ 文字 / C9 照片 + 语音 | 今日灵感表单 | r9-reflection-media：比例一致、在纸内、在问题下、不重叠、够大、语音能播放、媒体都存好 |
| C6b 照片 + 英文长文 | 今日灵感表单 | 接到下一页、字一个不少、分页都在词与词之间 |
| C8 视频 + 文字 / C10 两张照片 + 视频 + 语音 + 文字 | 表单 + 编辑页加视频，再由用户在「排版」里选「自动」（9:16）或切换日期显示 | 视频按原片比例、阅读器里能播放、全部保留 |
| H 历史页 / 手动摆过的页 | 第 9 轮以前的页、`layoutEdited` 的页 | 读的时候不重排；手动摆过的页隐藏日期也不动照片 |

- **修的问题（开发中发现）**：编辑页里加的视频没有存比例，框按 4:5 算，重新排版时在 9:16 / 1:1 上被拉成 1.25 / 2.22（原片 1.78）——改为按片子自己的宽高；4:5 上竖 / 方视频的细边框算进去。英文长句被切到下一页时会在单词中间断开（`jotPhoneTexts` 按字符切，第 9 轮以前 9:16 页就有）——改为退到前一个空格。375 宽手机上回答比 1000 px 测量多折一行、压到图片和语音卡——测量留 4% 余量。宽度不到页面 1/4 的视频，播放和全屏按钮叠在一起——`is-narrow` 分开。
- **Experience Polish（新，P3）**：
  - **CAP-270**：1:1 页上两张照片 + 竖视频 + 语音 + 文字全有时，三张图只剩约页高 1/5，竖视频约页宽 11 – 12%（都在、比例对、能播放）。可选：语音卡改窄版放在回答旁边，或问题只占一行。状态：Open · 记录（本轮不改）。
  - **CAP-271**：9:16 上三张照片里有方图时，排成「两张一行 + 一张大方图」，大小不一。状态：Open · 记录。
- **Founder 决定事项**：今日灵感表单是否加「视频」入口（新功能，不在本轮批准范围）。
- **Pending Physical iPhone Verification**：真机上视频的实际宽高（iPhone 竖拍视频的旋转信息）、阅读器里播放、小屏按钮。

#### D 阶段 · CAP-E029 把回忆加进已有手帐（V10.122）

| 项 | 做法 | 状态 |
|---|---|---|
| D1 替代方案 | 内存预览（`memoryStudio.preview`）：确认前不写 `little-days.v1`、不进备份、书架看不到；不加任何字段 | Implemented · Developer Tested（Browser） |
| D2 | 确认时一次 `store.update`：新页 `bookId` = 目标手帐，放进各自日期 | 同上 |
| D3 | 目标手帐是自定义顺序时，新页 key 追加到 `customOrder` 末尾；已有 key 不动 | 同上 |
| 原子 / 防重 / 失败恢复 | 一次写入；`appendSaving` + 同 id 不重复加；写失败预览留着可再试；存好以后才清导入会话 | 同上 |
| 强退 | 预览中：下次启动清掉导入文件；确认时：全有或全无，文件和页对得上 | 同上 |

- 测试：`tests/r9-append-browser.cjs` 42 项（见 `docs/APPEND_TO_BOOK_PLAN.md` 8.2）；回忆工坊原有 11 个脚本通过。
- **Founder 决定事项**：要不要「强退后还能继续的续写草稿」（需要把预览存进 IndexedDB、不进备份——新的持久化结构，要先批准架构说明）；手帐书本页的入口；按日期排的手帐「放到末尾」（D4）。
- **Pending**：模拟器（iPhone 相册原生选择器）和真机都没跑过这个流程。

#### E 阶段 · 视觉 QA（新代理只看截图，Chromium 模拟 iPhone，不是真机）

- 范围：142 张截图（中英文、短 / 长、9:16 / 4:5 / 1:1、10 种媒体组合、375 / 390 宽、编辑页和阅读器），矩阵在仓库外 `/Users/jessie/Documents/Developer/Capiday-QA/round9-visual-matrix/`，总览 `contact-sheet.jpg`。
- 结论：0 P0、0 P1、1 P2、9 P3。达标的：问题居中、浅色、小于回答，375 宽阅读页约 14 – 15 px；细分隔线；短回答是主角；日期在页底、跟界面语言；照片和视频比例都对、没有裁切；没有多余贴纸。

| ID | 级别 | 问题 | 状态 |
|---|---|---|---|
| CAP-272 | P2 | （VQA-1）很窄的视频（1:1 上约 44 px 宽）播放钮、全屏按钮、时长三个叠在一起；全屏按钮被全局「按钮至少 44 px 高」拉成椭圆（VQA-4 的一半） | **Fixed · Independently QA Verified（Browser，复验代理）**：宽度不到页面 18% 的视频阅读时只留一个圆按钮，点它全屏播放；全屏按钮改回圆形，点按区仍 44 px。r9-reflection-media C8 / C10 加检查（改动前 12 项不通过）。**等真机** |
| CAP-273 | P3 | （VQA-2）1:1 页上照片、语音卡、日期之间只有 5 – 15 px，问题下面反而留白多 | Open · Experience Polish。延后理由：改间距会牵动所有今日灵感页的排版和测试，发布准备阶段不动 |
| CAP-274 | P3 | （VQA-3）阅读页语音卡标题「语音日记 · 12月7日」和页底日期重复，375 宽英文被截成 "Voice note · Decembe..."，标题是衬线字体 | Open · Experience Polish。语音卡是所有页共用的组件，单独为今日灵感改要 Founder 定样子 |
| CAP-275 | P3 | （VQA-4 另一半）4:5 页上视频有一圈白边，照片没有 | Open。白边是 4:5 页视频本来的样子（第 9 轮以前就有），统一与否 Founder 决定 |
| CAP-276 | P3 | （VQA-5）中文短回答折行把词拆开、最后一行只剩一个字（「汽 / 水。」「外 / 婆」） | Open · Experience Polish。可试 `text-wrap: balance`，要同时核对 PDF 和量字（行数不变才安全） |
| CAP-277 | P3 | （VQA-6）9:16 只有语音时下面约 40% 空白；9:16 混合页图片一行只有约 115 px 高 | Open · Experience Polish |
| CAP-278 | P3 | （VQA-7）1:1、375 宽、照片 + 英文长文时照片只有页宽约 31% | Open · 和 CAP-270 一起看（字放不下先让照片变小是 C 阶段定的顺序） |
| CAP-279 | P3 | （VQA-8）375 宽编辑页里 9:16 页面只占屏幕约 60% 宽，问题约 9 px | Open。编辑页整页缩小是原有设计（所有页都一样），阅读页满足 ≥ 13 px |
| CAP-280 | P3 | （VQA-9）375 高的屏幕上保存后的提示（「这一天，已经好好收藏」）暂时盖住问题或日期 | Open。提示几秒后消失 |
| CAP-281 | P3 | （VQA-10）中文页问题到分隔线的距离约是分隔线到回答的 2 倍（英文对称） | Open · Experience Polish |

#### E 阶段 · 独立黑盒 QA（新代理，不读源码，Chromium 模拟 iPhone 390 × 844 / 375 × 667，中英文，合成数据）

- 范围：今日灵感（三种比例、照片 / 语音、长答案接页、旧页不变）、把回忆加进已有手帐（正常、连点、取消、刷新、删手帐、多窗口）、改比例的字号分层、A+ 后接到下一页。脚本和截图在仓库外 `/private/tmp/claude-501/s/964617445583/scratchpad/r9/qa-func/`。
- 结论：0 P0、2 P1、3 P2、5 条 P3（第 10 条含 4 小项）。通过的：今日灵感版式和照片比例、长答案接页一字不少且英文不在词中间断、旧版（5f061d0）答的页逐像素不变、续写预览期间手帐不变、连点只加一次、按日期 / 自定义顺序放对、取消和刷新清理文件、同一窗口删手帐有提示、字号分层（17.5 / 13 / 11 / 7 pt 四档）、撤销、接到下一页。

| ID | 级别 | 问题 | 状态 |
|---|---|---|---|
| CAP-282 | **P1** | （QA-R9-1）9:16 手帐里接成几页的长答案，整本书改 1:1 时按新比例重新排版，字超出纸面（中文约 82 px，英文 4 页里 3 页超出 165 – 323 px），压住日期，没有任何警告，确认框还写「文字不裁切」（字都在「全文」里，撤销能恢复）。原因：App 排版的页改比例时重新排版，但不查字是否放得下（这条路径第 4 / 8 轮就有，长答案接页让它容易遇到） | **Fixed · Developer Tested（Browser）**：重新排版后字放不下的页不再重新排版，改为和自己排的页一样整页等比缩放，按第 9 轮字号分层提示（字会太小的页先保持原排版，可选）；`Ratio.wordsFitPaper` 只看本页自己的字（不看页底日期和页码）。新 `tests/r9-qa-ratio-browser.cjs` A；改动前不通过。复验：1:1 通过，4:5 仍压住日期（见下面「独立复验」，已再修）；第二次独立复验通过（Browser）。**等真机** |
| CAP-283 | **P1**（只在浏览器多窗口） | （QA-R9-2）「加进已有手帐」预览开着时，在另一个标签页打开 App，启动清理把预览导入的照片删掉；回来点「加进」，新页显示「照片读取不到」。iPhone App 只有一个 WebView，预计遇不到；在线链接可能 | **Fixed · Independently QA Verified（Browser，复验代理）**：导入 / 预览期间这个窗口持有 Web Lock，别的窗口启动时看到锁就不清理（不存任何东西）；点「加进」前先查每个文件都在，缺了就一页不加、手帐不动、提示重新选（`ms.appendLost`）。`tests/r9-append-browser.cjs` T / L（改动前 4 项不通过）。另一窗口删掉目标手帐时只提示「没加进去」、不给「选另一本」——P3，记录。**等真机** |
| CAP-284 | P2 | （QA-R9-3）改比例的字号判断不看今日灵感 / 写一句的回答（App 放的、绑定标题的字），自己排过的页回答 12 号改 1:1 被缩到约 8 pt 不提示 | **Fixed · Independently QA Verified（Browser，复验代理）**：回答算作本页自己的字（`ownWords`）。r9-qa-ratio B；改动前不通过。**等真机** |
| CAP-285 | P2 | （QA-R9-4）字号警告后选「自动优化排版」，用户自己加的一行字落在照片上，仍约 9.5 pt | **→ 第 10 轮 A 阶段 Fixed · Independently QA Verified（Browser，D 阶段功能 QA）**（原状态：Open · 延后。原因：自动排版不移动用户自己加的文字框（一直如此），要决定这些字放在哪里属于排版设计；不丢字，可撤销，默认选项是「保持原排版」。下一轮体验修复） |
| CAP-286 | P2 | （QA-R9-5）在编辑页拖动回答不算「自己排过」（只有拖照片算），之后改比例会把位置重排掉，不先问 | **Fixed · Independently QA Verified（Browser，复验代理）**：App 排版的页上拖动、缩放、旋转或方向键移动文字也记为自己排过（`layoutEdited`）。r9-qa-ratio C；改动前不通过。**等真机** |
| CAP-287 | P3 | （QA-R9-6）长答案的接续页（第 2 页起）用衬线体、左对齐、字号不一，和第 1 页的新样子不一致 | Open · Experience Polish（接续页沿用写一句的排版；改要连同 PDF 一起看） |
| CAP-288 | P3 | （QA-R9-7）录完音没点「用这段」，预览里没有语音条，但「收进手帐」会存进去 | Open |
| CAP-289 | P3 | （QA-R9-8）英文 375 宽，回答里有很长的单词或网址时表单横向错位约 10 px | Open |
| CAP-290 | P3 | （QA-R9-9）英文阅读器顶部提示条两端被截（可能早就有） | Open |
| CAP-291 | P3 | （QA-R9-10）b 英文 375 宽编辑页「More words · Next page ›」挤成 4 行；c 中文短答案最后一行一个字（同 CAP-276）；d 同一页编辑页标题中文显示回答、英文显示日期 | Open。a（预览说明写「加进去」、按钮是「加进《…》」）**已改文案** |

#### E 阶段 · 独立复验（新代理，不读源码，Chromium 模拟 iPhone 390 × 844 / 375 × 667，中英文，合成数据）

- 范围：CAP-272、282、283、284、286 复验，附近功能抽查（4:5 ↔ 9:16 来回三次逐字节复原、用户自己的字号分层 40 – 10、加进已有手帐的正常 / 双击 / 自定义顺序 / 取消 / 刷新、撤销）。脚本和截图在仓库外 `/private/tmp/claude-501/s/964617445583/scratchpad/r9/qa-verify/`。
- 结论：**CAP-283、284、286、272 独立确认通过**（Browser Verified；283 两个标签页、删光 / 删一条媒体都不加、手帐不变）；**CAP-282 部分通过**：9:16 → 1:1（中英文、375 宽、撤销）通过，**9:16 → 4:5 约 420 字的长回答第 1 页压住页底日期、没有提示**（N1）。附近功能抽查都通过。复验者提醒：上一位黑盒测试的脚本在第二个标签页里会重新写入种子数据（会让页数 1 → 0），是脚本问题；CAP-283 的媒体被清理部分开发用旧代码复现过（2 → 0 个文件），不受影响。

| ID | 级别 | 问题 | 状态 |
|---|---|---|---|
| CAP-282 | **P1**（N1 是它的剩余部分） | （复验 N1）9:16 → 4:5，约 420 字的长回答，第 1 页重新排版后字到纸的最底边，压住日期，没有任何提示（字没丢）。原因：重新排版后的检查只看「字在纸内」，不看日期；并且估算的高度比真实显示略矮（约 3%），把日期隐藏时字刚好贴到纸边 | **Fixed · Developer Tested（Browser）**：`Ratio.wordsFitPaper` 同时要求字在日期上面；App 传入按真实字体量出的高度（`shownWordsHeight`，取估算和实测的较大值），并在纸边和日期上面留一点距离（0.015 页宽）；放不下时按自己排的页整页缩放并分层提示。`tests/r9-qa-ratio-browser.cjs` 加 D（显示日期）、D2（隐藏日期）；用改动前的代码（cb524eb）两项都不通过。**Independently QA Verified（Browser，第二次复验代理）**；等真机 |
| CAP-293 | P2 | （复验 N2）4:5 或 1:1 的今日灵感页（2 张照片），编辑 →「排版」→「按照片形状自动排」：上面的照片盖住问题，回答出现两次（照片上一行大字 + 底部白色说明条），日期被盖住；页面上的视频不参与排版。9:16 正常。不确定是不是第 9 轮引入（问题位置改到上方是 B 阶段） | **→ 第 10 轮 A 阶段 Fixed · Independently QA Verified（Browser，D 阶段功能 QA）**（原状态：Open · 延后。原因：这是用户自己点的排版，可以撤销，不丢字、不改别的页；今日灵感页套用普通版式（模板 / 按照片形状）要先定样子（是否保留问题区、回答放哪），发布准备阶段不改。下一轮体验修复） |
| CAP-294 | P3 | （复验 N3）英文问题改 1:1 后换成两行，问题下的短分隔线横穿「laugh out」；9:16 正常 | Open · Experience Polish（分隔线位置按问题行数算） |

#### E 阶段 · 第二次独立复验 CAP-282（又一位新代理，不读源码，Chromium 390 × 844 / 375 × 667，中英文，合成数据，提交 c7380be）

- 结论：**CAP-282 通过**（Browser）。中文 14 / 300 / 360 / 420 / 480 / 600 字、英文 26 / 1084 / 2272 个字符，9:16 → 4:5 和 → 1:1，显示 / 隐藏日期，390 / 375 宽：没有字压住日期（间距 17 – 37 px）或出纸面、字数逐字一致、字会太小的页先提醒并默认保持原样、短回答直接重新排版没有多余警告、撤销后阅读器位置完全复原；普通「自己写」页、来回三次也通过。脚本和截图在仓库外 `/private/tmp/claude-501/s/964617445583/scratchpad/r9/qa-verify2/`。
- 新问题（都不丢字、不出纸面）：

| ID | 级别 | 问题 | 状态 |
|---|---|---|---|
| CAP-295 | P2 | （复验二 #1）改比例时对「字会小于 10 pt、先保持原排版」的页逐页选「自动优化排版」，预览仍写「这一页不会变」，应用后和「保持原排版」一样（中文 600 字 → 1:1、英文 2700 字符 → 4:5） | **→ 第 10 轮 A 阶段 Fixed · Independently QA Verified（Browser，D 阶段功能 QA）**（原状态：Open · 延后。原因：今日灵感长回答重新排版放不下新比例（CAP-282 的情况），现在为了不截字改走整页缩放，缩放后又太小，所以没有可用的「自动优化」结果；要做成「接到更多页」会改页数和顺序，属于排版设计。结果安全（页不变、可再改）。下一轮：没有可用结果时这个选项应写明原因或不显示） |
| CAP-296 | P2 | （复验二 #2）选「手动调整」应用后进编辑页，toast 没有「撤销」，编辑页的撤销是灰的，但确认框写「应用后可以撤销」；字约 9.4 px | **→ 第 10 轮 A 阶段 Fixed · Independently QA Verified（Browser，D 阶段功能 QA）**（原状态：Open · 延后。原因：CAP-228 第 9 轮 A 阶段的「手动调整」路径本来就进编辑页、不走整本书撤销；再改一次比例能回去（数据层不逐字节相同，差异未定位）。下一轮：保留整本书撤销或改确认框文案） |
| CAP-297 | P2 | （复验二 #3）长回答接页的第 2 页按新比例重新排版后，多出一行「— 12月7日 晚上 21:23」（隐藏日期标签时也出现），还多一个叶子贴纸（「装饰元素」选了「保持各页原样」） | **→ 第 10 轮 A 阶段 Fixed · Independently QA Verified（Browser，D 阶段功能 QA；隐藏层见 QA-R10D-3）**（原状态：Open · 延后。原因：接续页重新排版沿用写一句的排版（时间行、装饰），和 CAP-287 同一处；不丢字。如果产品认为这行时间不属于日期标签，可降为 P3） |
| CAP-298 | P3 | （复验二 P3）a 撤销后条目上多一个看不见的 `textStyle`；b 4:5 ↔ 9:16 来回后第 1 页问题下移约 27 px（之后稳定）；c 同一回答缩放后两页字号差很多（12.5 / 19 px）；d 确认框写「自动排版页会重新排版」，但今日灵感长回答页其实是整页缩小，也不提有些页保持原比例；e 第二次缩放不再提示字变小；f 小字判断随手机宽度（390 宽 10.0 px 照改、375 宽保持）；g 续页是宋体（同 CAP-287） | Open · Experience Polish |

### Feature Freeze & Release Stabilization · 第 10 轮（V10.122 → V10.124，2026-12-08）

- **范围**：Founder 2026-12-08 批准第 10 轮，分阶段、各自提交：A 第 9 轮留下的 P2（CAP-285 / 293 / 295 / 296 / 297）→ B 多日导入（CAP-E029 重新定位，V10.123；草稿持久恢复**不批准**，只写评估；不做隐藏暂存书）→ C 写一句 / 今日灵感表单加视频、CAP-275、CAP-228 约 9 pt 明确警告、CAP-215 剩余触控区报告、P3 分流、随手写自动排版（所有快速记录入口一套排版）、纯语音页 → D 独立 QA（功能、视觉、语音分开）→ E 完整回归、升级 18 → 19、发布准备。以构建 18（b02589d）为基线。
- **环境**：Browser（Mac 无头 Chrome，模拟 iPhone 尺寸）/ Unit / Python / Swift / Simulator 分开写。**没有真机结果**。
- **反向检查**：新测试都在构建 18 的冻结副本（b02589d，本机 8089）上跑过，确认能抓到旧问题。

#### A 阶段 · 第 9 轮的 P2

| ID | 级别 | 问题 | 修改 | 状态 |
|---|---|---|---|---|
| CAP-293 | P2 | 今日灵感页点「排版」只给普通版式（会把照片放到问题上、回答出现两次） | 今日灵感页的「排版」给自己的三种样子：均衡 / 照片为主 / 文字为主；普通版式不再提供（说明原因）。新可选字段 `reflectLayout`（Swift 已加，Core 测试 23） | Implemented · Developer Tested：Browser（r10-phaseA L：4:5 / 1:1 中文、4:5 英文、带视频；构建 18 上反向不通过）；**Independently QA Verified**（D 阶段功能 QA，Browser） |
| CAP-297 | P2 | 长回答接页的第 2 页改比例后多一行「— 12月8日 …」和一个贴纸 | 接续页重新排版时去掉第 1 页没有的时间行和贴纸（`settleContinuation`），显示 / 隐藏日期都一样 | Implemented · Developer Tested：Browser（r10-phaseA；构建 18 上隐藏日期的情况反向不通过）；**Independently QA Verified**（D 阶段功能 QA，Browser） |
| CAP-285 / 295 | P2 | 改比例时「保持原排版 / 自动优化排版 / 手动调整」三个选择结果一样或说明不符 | 「自动优化排版」真的分页（按句子切，字一个不少），最小字号：今日灵感页 15 设计 pt、其他页 12（375 宽手机阅读器里约 17 / 13.8 pt）；自己的字从照片上移开（避开问题和日期），做不到就不给自动优化并说明原因；预览按选择显示各自的结果说明 | Implemented · Developer Tested：Browser（r10-phaseA 189 项；关掉 `settleOwnText` 时测试不通过）；**Independently QA Verified**（D 阶段功能 QA，Browser） |
| CAP-296 | P2 | 整本书风格应用后不能撤销 / 「手动调整」后提示没有撤销 | 内存中的整批撤销：记下受影响的页和新加的页，撤销时全部换回（包括草稿副本）、删掉新加的页；之后又改过的一组不动；保存失败什么都不变；强退后撤销没有了（只在内存，已说明） | Implemented · Developer Tested：Browser（r10-phaseA R：先后两种顺序各跑两遍）。开发中发现并修了：撤销自己的保存会生成草稿副本，只换回存好的副本会让下一次保存写回旧草稿、丢掉一页接续的字；**Independently QA Verified**（D 阶段功能 QA，Browser） |

#### B 阶段 · 多日导入（V10.123）

- QA-R10-1（P1）创建新手帐时没有拍摄日期的照片被放到今天 → 先问（和已有手帐路径一样）：Fixed · Developer Tested（r10-import N，89 项）· 构建 18 没有这个入口，无法反向。 **D 阶段功能 QA 独立复验通过（Browser）**：3 张没有日期的图先问、选日期前什么都不建。
- QA-R10-2（P2）新手帐的草稿在确认前就写进存储，刷新后看起来像真的手帐：原有设计（第 2 版回忆书草稿）。要改就是持久化 / 架构改动，**本轮未获批准**，写评估、等 Founder 决定。Open。
- QA-R10-4（P2）导入已有手帐的预览不能调整：可调整的预览是新功能，Open（Deferred）。
- QA-R10-5（P3）选日期能填未来日期 → 两条路径都拦住（Fixed）；预览日期没有年份 → 分流延后。
- QA-R10-3、6 – 12（P3）→ 见 C 阶段 P3 分流。

#### C 阶段 · 快速记录排版、纯语音页、表单视频

| ID | 级别 | 问题 / 要求 | 修改 | 状态 |
|---|---|---|---|---|
| 随手写自动排版（Founder 真机反馈） | — | 随手写要自动排版；所有快速记录入口一套排版，只有今日灵感多问题区和分隔线 | 随手写、写一句里的录音、表单里的视频走今日灵感同一套排版（`promptSpot` 没有 `prompt` = 快速记录页，不加字段）：短的字大、居中、一行；中等整块居中、正文左对齐；长的正常阅读字号、接到下一页；字、标点、换行原样（不用 AI）；日期在页底、可隐藏。修了 V10.113 起 9:16 长文接回去多 1 – 4 个字的老问题（换行同时存在上一页末尾和 `wordsJoin`）。照片故事流程和快速记录面板的「声音 / 视频 / 随手写」本轮不接（原因见 `docs/QUICK_RECORD_LAYOUT.md`） | Implemented · Developer Tested：Browser（r10-phaseC Q：9:16 / 4:5 / 1:1 中文、4:5 英文、9:16 隐藏日期，按画出来的位置量） |
| 纯语音页 | — | 播放器是主角、按比例放大；标题可选；播放 / 暂停、进度、已播 / 总时长，各 ≥ 44 pt；波形要诚实；同时只响一段；翻页 / 离开 / 切到后台暂停；录音存、重开、备份（含 CAP-204 大文件路径）、恢复后字节一致 | 播放器按比例放大（9:16 × 1.55、4:5 × 1.35、1:1 × 1.2）；进度条是**普通进度条**，不画波形（iPhone 上解码整段算峰值最长 6 秒，V10.66 时影响过播放）；标题用黑体、不重复页底的日期；`visibilitychange` 暂停 | Implemented · Developer Tested：Browser（r10-phaseC V / P / H：SHA-256 在存、重开、JSON 备份、新浏览器恢复、模拟外壳的分段备份都一致） |
| 写一句 / 今日灵感表单加视频 | — | 复用现有选择器和播放器 | 「加视频」按钮，复用 `#video-input`、大小上限、封面；草稿记住视频；取消选择后工作室里再选视频不会跑进表单（开发中发现，已修、有反向检查） | Implemented · Developer Tested：Browser（r10-phaseC J） |
| CAP-275 | P3 | 视频不能被拉伸或不经确认被裁切 | 方形 / 原比例的视频框 `object-fit: contain`（米色底）；用户自己选的圆形 / 拱形 / 心形照旧裁成那个形状 | Implemented · Developer Tested：Browser（r10-phaseC J） |
| CAP-228 | P3 | 约 9 pt 的字要明确警告但允许 | 原有「明确警告」档已经是「警告但允许」（手动调整可以应用）；加测试：1:1 时显示「只有约 9 pt」、给「手动调整」、应用后约 9.0 pt | Implemented · Developer Tested：Browser（r10-phaseC W） |
| CAP-215 | P2 / P3 | 剩下的小于 44 pt 的控件，前后对比 | 见 `docs/DEVICE_COMPAT_REVIEW.md` F-02 第 10 轮表。本轮新发现并修：英文写一句工具行的字在按钮里折行（"Say / it"），加了「加视频」以后 402 宽出现 | Partially Fixed（剩下的有理由）· Browser |
| CAP-274 | P3 | 语音卡标题重复日期、英文被截 | 纯语音页的播放器只写「语音日记 / Voice note」，日期只在页底；D 阶段起有字或照片的新排版页也用同一个播放器（不带日期、不截字） | Fixed（新排版的页）· Independently QA Verified（Browser，D 阶段视觉 / 语音复验）；普通手帐页的语音卡没改（CAP-299） |
| CAP-277 | P3 | 9:16 只有语音时下面约 40% 空白 | 纯语音页播放器放大、在光学中心 | Partially Fixed · Browser（看视觉 QA） |
| CAP-299（新） | P3 | 有字或照片的页上，原来的语音卡画的是「波形」：工作室里加的录音用真实峰值，写一句里录的（和更早的录音）没有峰值，画的是按录音编号生成的固定图案，不是真的声音 | 没改（V10.63 起就这样）。纯语音页已改成普通进度条 | Open · Founder 决定（统一改成进度条，或在保存后补算峰值） |

#### D 阶段 · 独立 QA（功能、视觉、语音分开，各自新代理，不看彼此结论）

- **视觉 QA**（新代理；Browser，288 张矩阵 + 第 9 轮今日灵感矩阵重拍；报告在会话草稿区 `r10/qaD-visual/report.md`，不进仓库）：P1 1、P2 5、P3 7。
- **语音 QA**（新代理；Browser，假麦克风 + 合成 WAV；固定在 a85bf78 上测，见 QA-R10A-7）：P1 1、P2 2、P3 4，无 P0。录音字节：存、重开、工作室保存、JSON 备份、新浏览器恢复 SHA-256 都一致（CAP-204 的原生分段备份路径只在 iOS 外壳里有，浏览器测不了）。
- **功能 QA**：见下方（报告回来后补）。

| ID | 级别 | 问题 | 修改 | 状态 |
|---|---|---|---|---|
| VQA-R10-1 | P1 | 今日灵感（照片 + 语音 + 三行回答）在 1:1 全部和 4:5 英文显示日期时被切成两页，第 1 页的一半按「短回答」大字居中（1:1 中文 19 pt，64 个字只放了 37 个）。**构建 18 一样**（第 9 轮就有），不是本轮引入 | 被切开的回答每一部分都用长回答的阅读字号（17 – 15，左对齐）；先试整段放在一页（同样字号），放不下才切；照片的份额多一档（1/5）；今日灵感的接续页也用同一套排版（原来接续页是写一句的旧排版：衬线、24 pt，同 CAP-287），整本书风格「自动优化排版」切出的页也一样。结果：4:5 英文、1:1 中文隐藏日期变成一页；1:1 中文 / 英文显示日期、1:1 英文隐藏日期仍是两页，但两页一样的字号、左对齐 | **Partially Fixed · Independently QA Verified（部分）**：视觉 QA 复验（同一位视觉代理，看新矩阵、自己量）：每部分都左对齐 15 pt、不再有大字居中；4:5 英文和 1:1 中文隐藏日期变一页；**1:1 中文显示日期、英文显示 / 隐藏日期仍切两页**（第 1 页 37 / 64、88 / 148、124 / 148 字），1:1 中文显示日期时照片反而更大。QA 判定从 P1 降为 **P2**（剩下的是排版取舍，不丢字、不难读）——是 QA 的判定，不是开发降级。Open（P2）· 下一轮 Experience Polish。接续页 QA 截图里看不到，开发测试 S 覆盖 |
| VQA-R10-2 / 3 / 4 / 12 | P2 / P2 / P3 / P3 | 两种播放器（有字的页是小语音卡：画的竖条不是录音、名字里带日期、隐藏日期时也显示、英文 "Voice note · Decembe…" 被截、在别人写的字下面又写一次「语音日记」） | 所有新排版的页（快速记录、今日灵感）都用同一个播放器：普通进度条、没有画出来的竖条、名字不带日期；页上有自己的字时播放器不写名字。只有纯语音页放大 | **Independently QA Verified（Browser）**：视觉 QA 和语音 QA 复验都通过（同一个播放器、没有竖条、不带日期、不重复名字；静音录音不画任何像响度的东西） |
| VQA-R10-6 / 8 | P2 / P3 | 短回答折行（「想念外 / 婆的汤」）、最后一行一个字 | 「短回答尽量一行」的规则用到所有新排版的页（原来只有随手写没有照片时） | R10-8：**Independently QA Verified**（12 中文一行「合成：想念外婆的汤。」）；**R10-6：复验不通过（没变）**：只有文字的今日灵感短回答 9:16 中文仍 38 pt、两行「想念外 / 婆的汤。」，比随手写短句大。Open（P2，构建 18 一样） |
| VQA-R10-5 | P2 | 9:16 纯语音页：播放器只占约 36 – 49% 高，下面约一半空白 | 没改。要定纯语音页 9:16 的样子（播放器再大、标题位置），属于设计决定 | Open（P2）· Founder 决定（下一轮 Experience Polish） |
| VQA-R10-7 | P2 | 长文：9:16 中文 17 pt（显示日期）/ 15 pt（隐藏）；1:1 英文一段一页（8 页、每页约 24% 空白）；段落之间没有间距 | 没改。分页按段落是为了不在句子中间断页；段落间距要连同 PDF 一起改 | Open · Experience Polish |
| VQA-R10-9 / 10 / 11 / 13 | P3 | 1:1 竖视频只有约 67 pt 宽、控件盖住视频；4:5 横视频框内两侧米色边（CAP-275 的 contain 底色）；播放器离日期约 6 pt；1:1 / 4:5 中等文字旁的照片只占页宽 24 – 34% | 复验：R10-9 部分变好（1:1 竖视频 17% → 25% 宽，时长和全屏按钮都在了）；R10-11 被下面的 VQA-R10-D1 取代；其余没改 | Open · Experience Polish |
| VQA 备注 | — | 每页有一个看不见的 16 字文字层 | 待查：是否会出现在导出里 | Open · 待查 |
| QA-R10A-1 | P1 | 阅读器里拖动纯语音页播放器的进度条会翻页（拖 96 px 以上回到封面，短拖动只走 2 – 3%）；点按进度条正常 | 手指按在进度条上不开始翻页 / 下拉手势 | **Independently QA Verified（Browser）**：语音 QA 复验 12 种页（中英 × 三种比例 × 390 / 375）：长拖 / 往回 / 短拖 / 鼠标拖 / 播放中拖都停在目标附近、页不翻；在空白处滑动仍能翻页。开发测试 r10-phaseC P（去掉修复时不通过） |
| QA-R10A-2 / 3 | P2 / P3 | 有字的页上的小语音卡画 20 根竖条（静音录音也画到 30 – 97%），没有进度条；标题重复日期 | 同 VQA-R10-2 / 3 一起修（统一播放器）。其他页（普通手帐页）的语音卡仍是 CAP-299 | **Independently QA Verified（新排版的页，Browser）** |
| QA-R10A-4 | P3 | 播放时播放键读屏仍读「播放」，没有 `aria-pressed` | 播放时读「暂停」、`aria-pressed="true"` | **Independently QA Verified（Browser）** |
| QA-R10A-5 | P3 | 写一句录音区的按钮小于 44 pt（重录 / 删掉 33 × 36，试听 40 × 44，停止 / 用这段 40 高） | 没改：构建 18 一样，记进 CAP-215 表 | Open · Experience Polish（CAP-215） |
| QA-R10A-6 | P3 | 时间格式不同：表单「00:06」、页面「0:06」 | 没改 | Open · Experience Polish |
| QA-R10A-7 | P3（流程） | 测试中服务器上的代码变了（工作区直接服务） | 下一轮 QA 用冻结的副本（构建号对应的提交） | 流程改进（下一轮建议）|

**功能 QA**（新代理，不读源码；Browser，390 / 375，中英文，合成数据；报告在会话草稿区 `r10/qaD-func/report.md`）：P0 0、P1 0、P2 1、P3 7。复验全部通过：QA-R10-1（3 张没有日期的图先问、选日期前什么都不建）、CAP-285（9:16 → 1:1 标出约 7 pt 的页、给三个选择）、CAP-295（三个结果不同：保持 = 一页 9:16 11.9 px；自动 = 1:1 七页 17.9 – 38 px、949 个字都在；手动 = ×0.56 进工作室）、CAP-296（三种选择撤销都逐层还原、删掉新加的 2 页，构建 18 恢复的数据也一样）、CAP-293、CAP-297（看得见的部分）。随手写短 / 中 / 1000 字以上 × 三种比例、语音、两个表单里的视频（草稿保留）、构建 18 备份恢复（10 页图层完全一样，打开工作室不改）也通过。

| ID | 级别 | 问题 | 处理 | 状态 |
|---|---|---|---|---|
| QA-R10D-1 | P2 | 构建 18 的手帐恢复后整本改 9:16：快速记录页按 9:16 旧排版重排（短标题 28.6 → 16.7 px、跑到左上、看得见的日期没了、贴纸去掉）；1:1 正常；可以撤销 | 开发复现：同一份数据在冻结的构建 18 上做同样操作，10 页结果**逐层相同** → 不是本轮引入（第 8 轮起的 9:16 旧排版）。把旧页改成新排版会动旧页（NON_DESTRUCTIVE 原则），要 Founder 定 | Open · 延后（Founder 决定：旧的快速记录页改比例时要不要换成新排版） |
| QA-R10D-2 | P3 | 今日灵感第 2 页起是衬线体（第 1 页黑体）；改 9:16 后左右边距约 3.6% | 新回答：D 阶段起接续页也用共享排版（同 VQA-R10-1）。QA 测的是 D 阶段之前的代码 / 旧页；旧页不改 | Fixed（新页）· Developer Tested（r10-phaseC S）；视觉 QA 的截图只有第 1 页，接续页**没有独立复验**；旧页同 CAP-287 |
| QA-R10D-3 | P3 | 9:16 的接续页多一个隐藏的日期层，内容是时刻（如「02:55」） | 没改（旧排版的日期标签层，隐藏不显示） | Open · P3 |
| QA-R10D-4 | P3 | 一行开头的空格在它成为新一页第一行时不显示 | 没改：空格存在 `wordsJoin` 里，「全文 / 合并」时还在；页首不显示空格是排版取舍 | Open · P3 |
| QA-R10D-5 | P3 | 多处控件小于 44（视频删除 × 24 × 24、重录 33 × 36、工作室完成 63 × 36） | 视频 × 是写一句表单里的新按钮：QA 量的是画出来的框（24 × 24）；可点范围用 `elementFromPoint` 量 ≥ 44（CAP-215 表，透明外圈）。重录、工作室完成和构建 18 一样，记进 CAP-215 表 | Open · Experience Polish（× 已满足可点范围） |
| QA-R10D-6 | P3 | 英文阅读器提示条在 375 / 390 两端出屏（同 CAP-290） | 没改 | Open · P3 |
| QA-R10D-7 | P3 | 共用弹层的读屏名称总是 "Add a picture"（中文也是；同 CAP-146） | 没改 | Open · P3 |
| QA-R10D-8 | P3 | 换版式的提示条盖住工作室里今日灵感的问题 | 没改 | Open · P3 |

**D 阶段复验后新记**

| ID | 级别 | 问题 | 处理 | 状态 |
|---|---|---|---|---|
| VQA-R10-D1 | P2（**本轮 D 阶段引入**） | 为了把回答留在一页，播放器被挤到日期或纸边：4:5 英文显示日期时播放器离日期约 8 pt；1:1 中文隐藏日期时播放器离纸的下边约 9.5 pt（图层框到 97.6%），页面下重上轻 | 原因（开发查）：一页重试只看字放不放得下，没看语音卡画出来的高度。修法方向：一页重试同时要求语音卡在页底线以上，或缩小照片 / 间距。和 VQA-R10-1 是同一个取舍（再严一点就会多切页），发布准备阶段不再改排版 | Open（P2）· 下一轮第一项。没有重叠、没有出纸（0 / 0，QA 独立量过） |
| QA-R10A-8 | P3 | 拖动 13 px 以内不动（不能细调约 7% 以内） | 没改 | Open · P3 |
| QA-R10A-9 | P3 | 第一次播放前播放键没有 `aria-pressed` | 没改（加 `aria-pressed="false"` 一行，冻结期不动已回归的构建） | Open · P3 |
| QA-R10A-10 | P3 | 读屏名称仍是「播放 语音日记 · 12月8日」（页面上看不到这两样） | 保留：读屏需要知道这是哪段录音；要不要去掉日期请 Founder 定 | Open · Founder 确认 |

#### Experience Polish / Founder Experience Backlog（第 10 轮后，2026-12-08 登记）

不在构建 19 里（功能冻结）；按下面顺序排期。都不丢字、不丢媒体。

| 顺序 | ID | 级别 | 内容 | 需要 Founder 决定 |
|---|---|---|---|---|
| 1 | VQA-R10-D1 | P2（本轮引入） | 一页放下回答时播放器挤到日期 / 纸边 | 否（排版修正） |
| 2 | VQA-R10-1 剩余 | P2 | 1:1 照片 + 语音 + 三行回答仍切两页 | 照片缩小多少可以接受 |
| 3 | VQA-R10-6 | P2 | 只有文字的今日灵感短回答比随手写大、会拆词 | 今日灵感短回答的字号要不要和随手写一样 |
| 4 | VQA-R10-5 / CAP-277 | P2 | 9:16 纯语音页下面约一半空白 | 纯语音页 9:16 的样子 |
| 5 | VQA-R10-7 | P2 | 长文按段落分页、段落间没有间距 | 段落间距（要连同 PDF） |
| 6 | QA-R10D-1 | P2 | 构建 18 的快速记录页改 9:16 时按旧排版重排 | 旧页改比例时要不要换新排版（改旧页） |
| 7 | CAP-299 | P3 | 普通手帐页语音卡的竖条是装饰图案 | 统一进度条，或保存后补算峰值 |
| 8 | QA-R10-2 / 4 | P2 | 新手帐草稿确认前写入；导入已有手帐的预览不能调整 | 持久化方案（APPEND_TO_BOOK_PLAN 9.6） |
| 9 | CAP-215 剩余、QA-R10A-5 / 8 / 9、QA-R10D-5 | P3 | 小于 44 的旧控件、细调拖动、aria-pressed 初值 | 否 |
| 10 | 其余 P3 | P3 | CAP-273、278 – 281、287 – 291、294、298，QA-R10-3 / 5 年份 / 6 – 12，QA-R10D-3 / 4 / 6 / 7 / 8，QA-R10A-6 / 10，VQA-R10-9 / 10 / 13 | 部分（见各行） |
| 11 | EXP-HOME-STORY | 体验 | 首页「今天的故事」视觉优化和快速入口整理（Founder 2026-12-08，完整要求见下面第 11 条） | 「查看全部」上限 N、「更多」里放什么 |
| 12 | EXP-PAPER-TABS | 体验 | 背景与纸张改成分类 Tab（见下面第 12 条） | 否（原创 Tab 等第 13 条） |
| 13 | ORIGINALS-V1 | 设计 | Capiday Originals 纸品包：**Founder 已批准，第 11 轮已接入（V10.126，见本文件「第 11 轮 · Capiday Originals 接入」）** | 否（已决定） |
| 14 | SB-R10-1 / 2 | P3 | 深色背景上的 Logo 变体；单页视频加落款 | 深色背景用的 Logo 变体 |
| 15 | ORIGINALS-NEXT | 设计 | 原创纸品的后续（Founder 第 11 轮要求第 6 节：**只记录，不开发**）：更多系列；旅行 / 节日 / 季节限定纸；贴纸；印章；封面 | 是：做哪些、什么时候 |
| 16 | CAP-300 | P3 | 工作室里录音播放器画得比页面上大，普通纸上会盖到字和日期（V10.125 就这样；阅读和导出没有） | 否 |

#### C 阶段补充 · 分享品牌落款（Share Branding，V10.125，2026-12-08，构建 19 之后）

Founder 2026-12-08 要求加上，归在 C 阶段（现有分享体验的优化）。

- 这项是在构建 19 归档上传**之后**做的，所以**不在构建 19 里**。要进 TestFlight，需要新的构建号，并重新跑一遍回归。
- 设计和格式清单见 `docs/SHARE_BRANDING.md`。

| ID | 级别 | 内容 | 修改 | 状态 |
|---|---|---|---|---|
| SB-R10 | — | 分享 / 导出可选品牌标识：仅 Logo（默认）、Logo + Capiday、Logo + 开铺手帐、不显示；记住上次的选择；只画在导出层；不遮挡内容；有实时预览 | 新的 `Public/js/brand-mark.mjs` 管规则；`export.mjs` 的 `stampBrandMark` 负责画，按「全部内容」和「只有纸」两张图的像素差找空白；放在阅读器 ⋯、工作室预览、分享与创作（卡片 / PDF 最后一页 / 影片片尾）；去掉旧的「Capiday 标记（水印）」开关；Story 上原来一直有的「made with Capiday」改成跟这个选项走；选择记在这台设备上（localStorage `little-days.brand-mark`，不进手帐、不进备份） | Implemented · Developer Tested：Browser（`r10-brand`，加 MATRIX 完整矩阵）、Unit（`brand-mark.test.mjs`）；Simulator 只测了偏好保留和 WebKit 预览，见日志。iOS 分享面板、存到照片：Pending Physical iPhone Verification |
| SB-R10-1 | P3（待 Founder） | 很深的背景（如 `color-midnight`）上，Logo 的朱红框对比度偏低；字已经自动换成奶油色 | 没改：不擅自做反白 Logo | Open · Founder 决定：提供深色背景用的正式变体，或深色背景上只放字 |
| SB-R10-2 | P3 | 单页视频（工作室 → 导出视频）不加落款 | 需要在每一帧上叠加，属于录制流程的改动，先评估（`docs/SHARE_BRANDING.md` 第 5 节） | Deferred |
| SB-R10-3 | — | 快速记录结果页的「分享到 Story」没有品牌预览（按上次的选择） | 选择在阅读器 / 工作室 / 分享与创作里改 | 记录（设计取舍） |
| SB-R10-4 | P3 | 视觉 QA 第 1 轮：英文很满的页落款移到底部正中、贴在用户最后一行字下面；图案背景上绿色的字看不清；测试的 PDF 最后一页是满版照片，没能证明落款出现；很满的测试页比例不对 | 不放正中（右下 → 左下），空隙 14 → 22 单位，放不下先缩小再只放 Logo（预览说明）；字的颜色按后面最暗 / 最亮一成像素选，图案背景加淡光晕（在落款框里）；测试的固定页改到一天中间，比例按实际 | Developer Tested（`r10-brand` 496 / 496，矩阵 6 组 1806 项）· 视觉 QA 第 2 轮（新代理）确认四条都修好，没有 P1 |
| SB-R10-7 | P1（功能 QA） | 阅读器打开「页脚显示 CAPIDAY 水印」后，选「不显示」导出的图仍有「CAPIDAY · NO. xx」；选 Logo 时有两个品牌标记 | 导出的图不再画阅读器页脚（`exportOptionsFor` 里 `hideFolio: true`），页脚只管阅读界面；`r10-brand` F：页脚开 / 关导出的图底部完全一样，阅读界面仍显示页脚；冻结副本（修复前）上 F 不通过 | Independently QA Verified（Browser，2026-12-08 第 2 轮黑盒复验，`brand/qa-func2/`）；Pending Physical iPhone Verification：页脚开 / 关时阅读器 PNG、分享、单页 PDF、整本 PDF、卡片的导出逐像素相同 |
| SB-R10-8 | P2（功能 QA） | 工作室预览的「品牌标识 · … ›」这一行，在单子里改了选择以后还显示旧的 | 选择后立即更新这一行；`r10-brand` S 检查（修复前不通过） | Independently QA Verified（Browser，2026-12-08 第 2 轮黑盒复验，`brand/qa-func2/`）；Pending Physical iPhone Verification |
| SB-R10-9 | P2（功能 QA） | 工作室单子的预览和「分享」出来的 Story 不一样：Story 把落款放在页面下面的留白里；页面没有空白时，Story 上仍有落款 | Story 改成用「导出图片」那张带落款的页面图放进 9:16 画面；`r10-brand` S：Story 和「不显示」的差别只在页面自己的底部（修复前不通过） | Independently QA Verified（Browser，2026-12-08 第 2 轮黑盒复验，`brand/qa-func2/`）；Pending Physical iPhone Verification：Story 就是导出图缩放放进 9:16，没有空白的页四种模式都不加 |
| SB-R10-10 | P2（功能 QA，构建 18 就有） | 阅读器 ⋯「整本书做成 PDF」打开「分享与创作」时选中的是「回忆卡片」，主按钮生成卡片 | 没改（不在这次范围；构建 18 相同） | Open · 下一轮 |
| SB-R10-11 | P3（功能 QA） | 单子里提示 9 px、次要按钮 10 px；英文 375 宽主按钮 42 高；工作室提示写的按钮名不对；中文提示写「Capiday 落款」 | 提示 12.5 px、单子按钮 ≥ 48 高 15 px；提示改成「导出图片」「分享」；中文改成「开铺手帐落款」 | Independently QA Verified（Browser，2026-12-08 第 2 轮黑盒复验，`brand/qa-func2/`）；Pending Physical iPhone Verification；关闭 × 36 × 36 是所有单子共用的组件，没改（DEVICE_COMPAT F-02） |
| SB-R10-12 | P3（待 Founder） | 选「不显示」时，PDF 的元数据仍写 `/Producer (Capiday)`，文件名以 `Capiday-` 开头（图上看不到） | 没改：文件名按 AGENTS.md 用 Capiday | Open · Founder 确认 |
| SB-R10-13 | Info（功能 QA 第 2 轮） | 「珍藏」PDF 按钮写「导出 PDF · 3 页」，文件是 4 页（多一张封面） | 没改：可能是有意的，等 Founder 决定按钮是否把封面算进去 | Open · Founder 确认 |
| SB-R10-5 | P3 | 视觉 QA 第 2 轮的小问题：退让时边距和大小和平常不一样；「开铺手帐」看起来比「Capiday」小；图案背景上字的颜色时绿时奶油；深蓝背景上 Logo 的绿色小枝几乎看不见；中文很满的页落款和最后一行在同一高度 | 没改，按设计记录（字号、颜色是自适应的结果） | Open · 体验打磨 |
| SB-R10-6 | P2（待复现） | 视觉 QA 在 **None（不加落款）的导出图**里也看到的页面渲染问题，不是落款带来的：<br>- 手工写进测试数据的很满的页，最后两行字叠在一起，英文在单词中间断行（这两页是测试直接写的图层，不是用户在 App 里做出来的，可能是测试数据本身的问题）；<br>- 深色 / 图案背景上的日期几乎看不清；<br>- 「Voice note · Decem…」被截断；<br>- 中文 PDF 页有一行以「，」开头 | 这一轮没改（不在品牌落款范围内，构建 19 也一样） | Open · 下一轮先用 App 里正常做出来的页复现，再定级。2026-12-08 功能复验（第 2 轮）在它自己准备的合成短英文 / 中文页（不是上面那两张手写图层的页；是否经由 App 界面写入未核实）的卡片、整本 PDF、工作室导出图里也看到英文单词中间断行（如 pag / e）和行首「，」，阅读界面换行正确：可能不只是测试数据问题，下一轮优先复现 |

#### Experience Polish Backlog 新增（Founder 2026-12-08 真机反馈；第 10 轮已在最终回归后，**本轮不做**）

决定和原因：

- 第 10 轮的 D、E 阶段都已经结束：完整回归跑完，构建 19 已经归档并上传 TestFlight Internal，上面的表也写着「功能冻结」。
- 按交代的规则，「轮次已锁定或进入最终回归」的条目记进这里，写清完整要求，不影响发布的稳定性。
- 分享品牌落款（上一节）是明确要求放进 C 阶段、而且只改导出层的一项，所以先做了，并单独标注「不在构建 19 里」。

**11 · 首页「今天的故事」视觉优化（EXP-HOME-STORY）**

Founder 真机反馈：

- 横线纸太明显；
- 正文太大、太挤；
- 中英文混排的字体不协调；
- 阴影、叠纸、边框太多；
- 今天的页数出现了两次；
- 「再加一页 / 写一句 / 更多方式」和底部的创作按钮作用重叠；
- Captain 和内容之间没有联系；
- 整体像作业本。

要求：

- **标题区**：
  - 保留「今天的故事」；
  - 页数只出现一次；
  - 「查看全部」放在标题右边；
  - Captain 只用现有插画，缩小，和内容放在一起。
- **卡片**：
  - 只改首页预览卡片：去掉横线和红色竖线（最多留很轻的纸纹），减少阴影和叠纸；用户自己页面上的纸张样式不动；
  - 字号、行距、边距要舒适；
  - 日期和时间降为次要信息；
  - 手帐名和「翻开这一页」放在底部。
- **按内容选卡片样式**，都复用现有的媒体渲染和排版：
  - 纯文字；
  - 纯照片；
  - 照片 + 文字（照片为主）；
  - 纯录音：显示存下来的真实时长，不画假波形；
  - 视频：封面加播放标记，首页不自动播放；
  - 今日灵感：保留问题和回答的层次；
  - 混合。
- **截断**：
  - 按字（字素）截断，加省略号；
  - 尽量保留用户的换行；
  - 不改写、不总结、不用 AI。
- **快速入口**改成：写一句 / 录一段 / 拍一张 / 更多。「更多」里放手绘、视频、补记昨天和其他现有方式。保留底部的全局创作按钮。
- **改之前先列出现在首页的入口**（从代码里查到的）：
  - 有记录后：「再加一页」（`today-photos`）
  - 写一句 / 随手写（`today-write`）
  - 手绘（`today-draw`）
  - 更多（`quick-open`，打开快速记录面板：声音 / 视频 / 随手写等）
  - 补记昨天（`backfill`）
  - 没有记录时：「选照片」（`today-photos`）、「开始」（`ts-start`）、场景建议（`quick-open` 带 scene）
  - 今日灵感（`prompt-write`）
  - 多日导入卡片
  - 底部全局创作按钮

  新入口要逐一对应到旧入口；每个功能都要加测试，证明从新入口能打开。不删任何功能。可点范围 ≥ 44 pt，在 375 × 667、390 和 430 宽下量。
- **状态**：
  - 没有记录、一条、多条、只有录音、有照片或视频、今日灵感、超长文字加中英文混排；
  - 首页不能无限变长：最多 N 张卡片 + 「查看全部」，或者横向滑动，具体规则到时候定并写下来。
- **数据**：
  - 首页只读手帐数据，每种状态下渲染前后数据要深度相等；
  - 不改数据结构、备份格式和记录归属；
  - 编辑器、阅读器、播放器做回归测试。
- **证据**：
  - 每种状态 × 中英文 × 375 / 390 /（430）的前后截图，「前」用构建 18 的冻结副本拍；
  - 一张完整首页，看它和多日导入卡片、我的手帐是否一致；
  - 找一个新的独立视觉 QA 来看。
- Founder 提到的真机截图没有传到开发会话，「前」只能用合成数据在构建 18 上重新拍。

**12 · 背景与纸张选择器改成分类 Tab（EXP-PAPER-TABS，第 1 条线）**

- 分类和顺序：原创纸品 / 基础纸张 / 纯色 / 渐变 / 图片。
- 原创纸品还没接入之前，不显示空的「原创」Tab，默认进「基础纸张」。
- 风景照片和可爱图案放进「图片」，「不用背景」随时能点到。
- 不删除任何素材，旧页面用的背景 ID 照常显示；新纸张只是新增 ID，不改数据结构和备份格式。
- 换纸只改当前这一页（整本要先确认），不重排内容，撤销、重做、保存照旧。
- 要加的测试：备份里有不认识的纸张 ID 时，在冻结的构建 18 上恢复：不崩溃、内容不丢、不改写存着的 ID。
- 证据：新旧选择器对照（中英文，375 × 667 和 390）、实时预览、选中状态、撤销。
- 详细方案见 `docs/ORIGINALS_DESIGN_PACK_V1.md` 第 6 节。

**13 · Capiday Originals Design Pack V1（第 2 条线，单独的设计工作，不进第 10 轮的构建）**

- 已经交付设计方案，等 Founder 审查：
  - 12 张纸的总览；
  - 现有素材清单（来源和许可）；
  - 缺的素材清单（构图和尺寸）；
  - 内容安全区；
  - 重叠时的处理规则；
  - 体积。
- 文件：`docs/ORIGINALS_DESIGN_PACK_V1.md`。对照图在开发会话草稿区，不进仓库。
- 四季系列是开发画的概念草图，不是成品。Captain 系列只用了现有的正式插画，缺的姿势列进了清单，没有生成新的猫。
- 审查通过后再接入。

### 第 11 轮 · Capiday Originals 接入（V10.126，2026-12-08，构建 19 之后）

- Founder 2026-12-08 批准 Design Pack V1 全部 12 张（品牌经典 / Captain 陪伴 / 四季小记），要求补做「开铺」印章和四季插画、接进「背景与纸张」、全部免费、自动排版避开装饰、用户调整过的不动、旧纸和旧手帐不受影响。做法和证据见 `docs/ORIGINALS_DESIGN_PACK_V1.md` 第 10 节。
- **不在 TestFlight 构建 19 里**，没有新构建；单独的提交。只有浏览器结果（Chromium 模拟 iPhone），没有模拟器或真机结果。
- 开发中自己发现并修了（都只影响原创纸）：1:1 混合媒体页播放器压到日期（照片最小值改为 10%）；放不下的字没有「接到下一页」（日期位置和安全区）；自己摆的页上字压到 Captain 时会被当成「超出纸面」（只对 App 排的页用安全区）；冬日雪景整条雪景都算装饰（飘雪改为图案，只避开雪丘）；1:1 今日灵感短回答一下子从 26 变 14（改为一号一号变小）。
- 新记：CAP-300（见上表第 16 条，第 11 轮前就有）。第 6 节要求的后续只记录：上表第 15 条 ORIGINALS-NEXT。

### 第 11 轮 · 体验完成与发布稳定（A – C 阶段，V10.127，2026-12-08）

状态写法：**Implemented / Developer Tested**（开发自测，浏览器 Chromium 模拟 iPhone）≠ **Independently QA Verified** ≠ 真机。下面没有一条是真机结果；修复者不宣布自己修好。

| ID | 级别 | 内容 | 状态 |
|---|---|---|---|
| CAP-299 | P3 | 所有播放器改成一条跟随真实播放的进度条，不再画假的波形；导出画名字、空进度条和时长；保存的峰值不动 | Implemented · Developer Tested（Browser） |
| CAP-300 | P3 | 工作室里的播放器按页面比例画，与阅读器相差 < 0.6% | Implemented · Developer Tested（Browser） |
| VQA-R10-D1 | P2 | 为播放器留的高度 = 实际画出的高度；整组放不下才算放不下 → 不再压到日期或纸边。**取舍**：4:5 英文（照片 + 语音 + 148 字）变成 2 页，第 2 页只有一句；见 `docs/R11_FOUNDER_DECISIONS.md` 第三节第 6 条 | Implemented · Developer Tested；取舍待 Founder |
| VQA-R10-5 | P2 | 纯语音页播放器放大（9:16 1.55 → 1.85，4:5 1.35 → 1.45，1:1 1.2 → 1.25） | Implemented · Developer Tested |
| VQA-R10-1 剩余 | P2 | 1:1 照片 + 语音 + 三行回答 + 日期仍是 2 页；要一页只能让照片小于约 1/5 或字小于 14 | 待 Founder（最小照片尺寸） |
| VQA-R10-7 | P2 | 长文分页与段落间距 | **本轮没改**（Open） |
| CAP-215 | P2 / P3 | 透明点击圈（只改 CSS）：列出的控件都 ≥ 44 pt，**除了** 375 宽时笔记的打字栏（要改布局）。**行为变化**：点工作室面板的标题行会切换面板高度（抓手的点击圈覆盖到了标题行） | Partially Fixed · Developer Tested |
| 功能 QA P2-2 | P2 | 「接到下一页」提示占 3 行盖住字 → 改为页宽 2 行；字还溢出时日期先隐藏，点了以后正常 | Implemented · Developer Tested |
| 原创纸 P1-1 / P1-2 / P2-1 | P1 / P2 | 原创纸上「CAPIDAY · NO.」页脚只画在不压装饰的地方（`folioClear`）等 | Implemented · 回归测试通过 |
| SB-R10-6 | P2 | 导出按阅读器的规则断行：英文单词不拆、「，」等不在行首、开引号不落在行尾（`breakLines`，`Tests/linebreak.test.mjs`） | Implemented · Developer Tested |
| SB-R10-12 | P3 | 选「不显示」：文件名用手帐名或日期，不加 `Capiday-`；PDF 不写 `/Producer` | Implemented · Developer Tested |
| SB-R10-13 | Info | PDF 按钮和「已做好」提示的页数包含封面：「共 N+1 页（含封面）」 | Implemented · Developer Tested |
| SB-R10-10 | P2 | 阅读器 ⋯「整本书做成 PDF」打开时选中 PDF | Implemented · Developer Tested |
| SB-R10-1 | P3 | 落款下方背景比中灰更深时（`color-midnight` 测得 99 < 120）只画奶油色文字；预览和文件用同一个函数。浅 / 深对比稿在开发会话草稿区（不进仓库），**没有做新的正式素材** | Implemented；Logo 深色变体待 Founder |
| SB-R10-2 | P3 | 单页视频加落款 | Deferred |
| B2 文案 | — | 英文：Multi-day Import / Turn your memories into pages / Import Memories / Where would you like to add your memories? / Create a New Journal / Add to an Existing Journal；中文仍是「多日导入」 | Implemented |
| QA-R10-4 | P2 | 「导入已有手帐」的预览可以调整：点一页打开同样的「补一句」面板，加「这一页不导入 / 放回」；全部在内存里，不改存储；确认导入只加调整后的页 | Implemented · Developer Tested（`Tests/r11-phaseB-browser.cjs`） |
| A2 / QA-R10-2 | P2 | 导入草稿的存储：方案在 `docs/IMPORT_DRAFTS.md`，**没有实现**（涉及持久化，等 Founder 批准） | 待 Founder |
| QA-R10D-1 / QA-R10D-4 | P2 / P3 | 写成 Founder 决定稿（`docs/R11_FOUNDER_DECISIONS.md`），没改代码 | 待 Founder |
| EXP-HOME-STORY | 体验 | 首页一张卡 + 「查看全部 ›」；按内容类型显示；无横线 / 红页边；按字符截断保留换行；四个快捷方式「写一句 / 录一段 / 拍一张 / 更多」（更多里有手绘、视频、声音、补记昨天）；去掉重复的「再加一页」；页数只说一次（英文单复数）。规则写进 `docs/DESIGN_SYSTEM.md`、`docs/PRODUCT_SPEC.md` | Implemented · Developer Tested（`Tests/r11-home-browser.cjs` 270 / 0，375×667 / 390×844 / 430×932，中 / 英，绘制前后数据逐字节相同）；独立视觉 QA 待做 |
| EXP-PAPER-TABS | 体验 | 背景与纸张分类：原创纸品 → 基础纸张 → 纯色 → 渐变 → 图片；停在当前背景所在分类；旧背景和 id 全部保留；新增 6 个纯色 | Implemented · Developer Tested |
| D4（多日导入） | 体验 | 按日期排的手帐「放到末尾」要把这本书改成自定义顺序。**Founder 2026-12-08：本轮 Deferred。** 按日期排序的手帐继续按媒体对应日期插入新页；已使用自定义排序的手帐继续把新页追加到末尾；不因一次多日导入自动改变整本手帐的排序方式；将来实现「放到末尾」必须由用户主动选择，并明确说明排序方式会改变。不影响本轮发布。（`docs/R11_FOUNDER_DECISIONS.md` 第五节） | Deferred |
| 9:16 导出偶发超时 | 待定（按用户影响） | 4 次重跑没再出现；**Founder：保持 Open，不能凭重跑关闭**；加诊断和复现测试，回答发生阶段、与复杂度 / 解码 / 字体 / 资源释放的关系、能否安全重试、有无卡死 / 重复导出 / 数据损坏 | Open |
| 新记 | Info | 无界面 Chromium 里录音 `currentTime` 一直是 0（V10.125 基线同样），r10-phaseC 两项因此失败；是测试环境限制，要真机确认 | Open（环境） |

### 第 11 轮 · D – E 阶段（V10.128，2026-12-08，冻结 4d6af0a 之后）

状态写法同上。**全部只有浏览器结果（Chromium 模拟 iPhone）**；没有模拟器、没有真机；修复者不宣布自己修好，等独立 QA。

| ID | 级别 | 内容 | 状态 |
|---|---|---|---|
| QA-R10D-4 | P3 | 按 Founder 决定：接到下一页（自动分页和手动「接到下一页」）保留段首缩进、半角空格、换行和空行，新切的页从缩进开始；旧的页只打开不重排（`Tests/r11-indent-browser.cjs`） | Implemented · Developer Tested |
| QA-R10D-1 | P3 | 按 Founder 决定：构建 18 / 19 的快速记录页在手帐改成 9:16 时整页等比放进去（用已有方法，不加字段，不自己变成新排版），可撤销、改回原比例完全还原（`Tests/r11-oldquick-browser.cjs`） | Implemented · Developer Tested |
| QA-R10-2 导入草稿 | P2 | 按 Founder 2026-12-08 决定实现：草稿是 `little-days-meta` 的 `kv` 表里一条 `little-days.import-draft`（`MetaStore.putVerified` / `read` / `remove`），不升数据库版本、不加表、不改手帐和备份格式；只在本机，界面写明；点「创建这本手帐」才写进手帐；一次只有一份草稿（再导入时问继续 / 删除，不覆盖）；恢复备份保留草稿并重新检查目标手帐和文件；清理不删草稿或打开中的预览正在用的文件；构建 19 留下的草稿书不迁移，仍可继续整理或删除。`Tests/r11-import-draft-browser.cjs`（备份真实路径不含草稿、强退 Q1–Q3、写入被拒、空间不足、取消、连点、文件丢失、记录读不了、恢复后目标不见、20→19→20→19→20 手帐规范 JSON 一致、构建 19 草稿书）；旧的导入测试改成新流程 | Implemented · Developer Tested（Browser）· Pending Physical iPhone Verification |
| VQA-R10-1 | P2 | 短的回答（不分页时 ≤ 2.2 行）整段留在照片下面，不再拆成 17 + 4；1:1 放不下时用最小的可读字号再试，不留「接到下一页」。一页 / 两页对照图已交 | Implemented · Developer Tested · 等独立视觉 QA |
| 功能 QA N1 | P1 | 新纯色「墨夜蓝」等深色纸上深色字看不清（1.24:1）→ 深色纸上的字自动变浅（`inkOnDark`，工作室、阅读器、导出同一规则；贴纸标签不变）；`r11-originals` N 段冻结版 2 项失败、现在 4 项通过 | Implemented · Developer Tested |
| 功能 QA 5c | P3 | 整本书 PDF 完成提示的页数用实际画出的页数 | Implemented · Developer Tested |
| 功能 QA 8b | P3 | 在别的页用过原创纸后，普通「极简」页打开背景时停在「原创纸品」→ 工作室里没有背景的页停在「基础纸张」 | Implemented · Developer Tested |
| 功能 QA N2 | P2 | 首页「今天的故事」把图库背景图（如 云海）算成用户的照片 → 只算用户自己的照片（`r11-home` N 段：冻结版「2 张照片」，现在「1 张照片」） | Implemented · Developer Tested |
| 功能 QA N3 | P3 | 分享结果中文写「开铺手帐」；英文「1 card ready」；「Open today's 3 pages」已改。**恢复预览大小「0.1」没有单位：没改** | 部分 Implemented；单位 Open |
| 功能 QA 4b | P3 | A+ 连点 3 次后「后面还有字 · 接到下一页」提示压到最后一行和页脚（4:5 夏日植物） | Open |
| 功能 QA N4 – N10 | P3 / Info | 恢复后「第一篇手帐完成」庆祝盖在设置上；分享选页时列表跳回顶部（V10.125 就有）；所选标识样式没照做也没说明；英文工作室标题在 375 宽时挤；今天卡片混了两本手帐只写一本；A+ 后字压到叶子没有提示；导入预览的页面面板读屏名称在中文界面是英文 | Open |
| CAP-301 | P2 | **导出的图片不画「今日灵感」的问题**（页面上的 `canvas-prompt`），回答在、问题不在。构建 19 就这样（`export.mjs` 里没有问题这一项），不是本轮引入。修要加导出排版，**等 Founder 决定是否进构建 20** | Open（已有） |
| 回归发现（测试） | Info | 冻结 4d6af0a 全量回归：12 个旧测试（v126 / v129 / v130 / v133 / v135 / v138 / v139 / v145 / v149 / v154 / v183 / v60）还在点构建 19 首页的「选照片 / 手绘」。V10.127 首页（EXP-HOME-STORY）在今天有页以后只有 写一句 / 录一段 / 拍一张 / 更多，所以找不到按钮。这些测试改成先点首页现在有的入口（`Tests/signed-in.cjs` `homeStart`）。**给 Founder 的提醒**：今天已有页以后，首页一步能到的是「拍一张」（iPhone 上是相机，一次一张），从相册选多张要进「更多」，按设计如此，没有改 | 测试已改 |
| 9:16 导出偶发超时 | 待定 | 14:30 在多个测试同时跑时又出现 1 次（`r11-originals` R 段，那时测试还没打印诊断）；之后测试超时会打印 `window.__exportDiag` 和提示，单独重跑 T 段 6/6 通过。**保持 Open** | Open |
| 回归发现（测试 2） | Info | 冻结 bb52f4d 全量回归：`r11-home` S 段 4 项失败。原因是 E 阶段新加的首页状态 `bg`（带图库背景的页）没有写进 S 段「卡片样子」的预期表（预期值是 undefined，实际是 photo-words，卡片确实显示了这页的图和字），这是测试漏写，不是 App 问题。补上 `bg: "photo-words"` 以后 348 / 348。`r10-phaseA` 第一次失败是因为 8089 上的构建 18 副本没开（环境），把它开起来以后重跑 189 / 189 | Test fixed |

### 第 11 轮 · 冻结 bb52f4d 的独立 QA（功能 + 视觉）与修复（V10.129，2026-12-08）

- 两位独立 QA 测的都是冻结副本 bb52f4d（端口 8092），对照构建 19（8093）。**只在 Chromium 里测过**，没有模拟器或真机结果。
- 报告：
  - 功能：`/private/tmp/claude-501/s/964617445583/scratchpad/r11/qa-F-func/report.md`
  - 视觉：`/private/tmp/claude-501/s/964617445583/scratchpad/r11/qa-F-visual/report.md`（视觉 QA 代理没有写文件的权限，由开发会话按它的交回内容保存）
- **功能 QA 没有发现 P0 / P1。**
- 视觉 QA 发现 2 条 P1，都是本轮引入的回归。开发已修，**还要新的独立视觉 QA 复验**（修的人不能自己宣布解决）。

| 编号 | 级别 | 内容 | 状态 |
|---|---|---|---|
| VQA-F-A | **P1**（回归） | 今日灵感两三行的回答，带照片和录音时被拆成两页，第二页只剩「on the way.」或「风有点凉，但心情很好。」；1:1 中文在词中间断开（「…面包店买 / 了…」）。构建 19 是一页。**原因**：判断「短回答」时用的是这一档最小的字号 18，而回答在照片旁边可以用到 17；28 个字在 18 号量出来 3 行，被当成长回答。另外两三行的回答原来也会拆开。**修法**：按照片旁边实际能用的最小字号（17）判断；不超过 3 行的回答整段留在这一页，照片可以小于 65%（Founder 的优先级里阅读舒适度排在媒体展示前面）；长回答仍然分页，照片至少 65%。**需要 Founder 确认这个取舍。** `Tests/r11-vqa-f-browser.cjs` A / L 段：冻结版 A 段 3 项失败，修后通过 | Implemented · Developer Tested（Browser）· 等独立视觉 QA |
| VQA-F-D | **P1**（回归） | 「在工作室继续创作」→ 完成：录音卡压到日期上；长回答时录音卡超出纸面。**原因**：这条路线只生成第一页，不像「收进手帐」那样先试正文字号、放不下再分页。**修法**：用和「收进手帐」相同的分页结果，后面的页接在这一页之后（`wordsFrom`，「接到下一页」可以继续调整）。D 段：冻结版 4 项失败，修后通过 | Implemented · Developer Tested（Browser）· 等独立视觉 QA |
| VQA-F-B | P2 | 1:1 放不下时，第一页只留一行，中文可能在词中间断开 | Open |
| VQA-F-C | P2 | 1:1 带问题和录音时，照片达不到内容宽度的 65%（长回答约 54%）；短回答一页时更小（和构建 19 相同） | Open（和 A 的取舍有关，等 Founder） |
| VQA-F-G | P2 | 先选了文字颜色、再换浅色纸，文字变回默认墨色（工作室、阅读器、导出） | Open |
| VQA-F-H | P2 | 导出图片没有今日灵感的问题，等同 CAP-301 | Open（已有） |
| VQA-F-K | P2 | 多日导入预览：改了日期以后，书名仍然是「十二月的回忆」，建好的书却叫「十一月的回忆」 | Open |
| VQA-F-E / F / I / L / M | P3 | 同一篇回答各页字号不同；工作室「接到下一页」的页没有日期；湖上星夜地平线处对比度低；导入操作栏在标签栏下、字小、禁用状态对比度低；375 宽时页面磁贴表太挤 | Open |
| VQA-F-J / N | Info | 深色纸上明确选了深色字也会被改成浅色；中文日期框显示 mm/dd/yyyy（Chromium 自己的控件） | 记录 |
| QA-F-F1 | P2 | 重新打开 App 后，「继续整理」草稿里的缩略图是空的（文件还在，建好的书正常显示） | Open |
| QA-F-F2 | P2 | 照片 EXIF 是未来日期时，预览会建未来日期的页，「同一天」的建议也是未来日期（构建 19 一样） | Open（已有） |
| QA-F-F3 | P2 | 深色纸上自己选的深色字（墨黑）对比度 1.04:1，不会自动变浅（与 VQA-F-J 是同一规则的两面，等 Founder 定：尊重用户选择还是保证可读） | Open |
| QA-F-F4 – F6 | P3 / Info | 编辑导入书名时第一次点返回只收键盘；英文「Make 1 cards」等文案；深色背景页导出的卡片和阅读器排版不同（构建 19 一样） | Open |
| v66（测试） | Info | 本轮 D 阶段（功能 QA N2）起，图库背景（如云海）算纸张、不算这个人的照片。v66 仍期望首页统计「4 张照片」，现在是 3 张。测试改成 3 张，规则本身没变 | Test updated |
| v132（测试） | Info | 本轮 E 阶段把「更多」面板里的小入口从 40 改成 44 pt（视觉 QA F9 的点按区域要求）。英文 375 宽时它们排成两行两列，照片卡只有一个小入口的 2.33 倍，测试要求 2.5 倍。改成按 40 pt 的外观高度比较（照片卡仍然最大），**判断标准没有放宽** | Test updated |

**V10.129 的独立视觉 QA 复验（2026-12-08，冻结 beae0e4，端口 8094，对照 bb52f4d 8092；只在 Chromium，375 / 390 / 430 宽）**。报告：`/private/tmp/claude-501/s/964617445583/scratchpad/r11/qa-G-visual/report.md`（QA 代理不能写文件，由开发会话按交回内容保存；截图和数据在同一目录）。

| 编号 | 级别 | 复验结果 | 状态 |
|---|---|---|---|
| VQA-F-A | **P1** | **部分通过**。4:5 中文 2 行、英文 3 行（带照片和录音）已经整段留在一页，照片约占纸面 38 – 42%。**仍然失败**：1:1（中英文）第 1 页只留 1 行，其余到第 2 页，中文「黄了」被从中间切开；4:5 中文 3 行（48 字）同样。构建 19 这些都是一页 | **Open（P1，计入 Release Gate）**，并入排版高度根因审查 |
| VQA-F-D | P1 | **通过**。工作室路线 18 种情况 0 重叠、没有超出纸面；没有录音时「接到下一页」能用，接回的字完全一致 | Independently QA Verified（Browser） |
| VQA-G-1 | P3 | 本轮新出现：1:1、没有录音、中文 2 行，照片从纸面的 55% 缩到 42%，仍然一页 | Open |
| VQA-G-2 | P2 | 跨页的回答照片不到 65%：9:16 57%，4:5 62%，1:1 40%（bb52f4d 也一样） | Open（并入排版审查） |
| VQA-G-3 | P3 | 接续页正文 20.3 px，第 1 页 17.9 px（bb52f4d 也一样，同 VQA-F-E） | Open |
| VQA-G-4 | P2 | 选「直接完成」时文字跑到纸外、压在日期后面（bb52f4d 也一样） | Open |

**排版高度根因审查之后（2026-12-08，V10.131，见 [docs/LAYOUT_HEIGHT_REVIEW.md](docs/LAYOUT_HEIGHT_REVIEW.md)）**：

| 编号 | 级别 | 根因和修改 | 状态 |
|---|---|---|---|
| VQA-F-A | **P1** | 根因：测量时缩窄 4%（这个余量必须保留，否则 Chromium 和 WebKit 会画出比测量多一行的文字），刚好写满两三行的短回答因此被多算一行；照片缩到最小也放不下，于是被拆开。中文拆分只认空格，所以切在字中间。修改：(1) 照片已经最小仍放不下时，3 行以内的短回答可以用 16 / 15 号字留在本页；(2) 中文和日文在「，、；：」处拆分，其次在词的边界，「了 / 的 / 们」和闭合标点不放在下一页开头（今日灵感和工作室「接到下一页」两处）。视觉 QA 的 8 个用例：zh 30 字 1:1、zh 48 字 4:5 现在一页；zh 48 字 1:1 在「今天去公园散步，」后分页；英文 4 行以上仍是第一页一行（等 Founder 决定，见审查文档第 3.1 节） | **Implemented · Developer Tested（Browser）**，等独立 QA |
| v123（测试） | P3 | 「声音与影像」面板现在先显示「开始录音」卡片，375 × 667 的屏幕上视频的「换封面 / 从页面移除」要往下滑才看得到。v123 没有设 `VIDEO_DIR` 时会直接跳过，所以以前的回归一直没发现；本轮用合成视频在 WebKit 下跑才看到（之前的步骤都通过） | Open |
| VQA-H（V10.131 独立视觉 QA，2026-12-09，冻结 3400fd2，端口 8095 对照 8098，只在 Chromium，668 次） | — | **声明 1（短回答留在本页）部分通过**：4:5 中文 46 – 50 字、混排 60 字，1:1 中文 29 – 32 字（两行），9:16 竖图 48 / 50 字，都从 2 页变成 1 页。**1:1 配录音时三行的回答仍然分页**（中文 33 – 50、英文 79 – 99 字，两个版本一样）：照片缩到最小也放不下，交 Founder 决定。**声明 2（中文不在词中间分页）**：收进手帐通过（0 次切在词中间）；**工作室「接到下一页」不通过**（输出和 8098 完全一样）。**声明 3（其他没有变差）通过**：0 重叠、0 超出纸面、0 丢字、没有多出页。 | 见下两行 |
| VQA-H-2 | P2 | 工作室「接到下一页」在没有标点的长句里切在词中间（「吃｜了一碗」）。原因：它用的是另一个拆分函数（`charsThatFit`），V10.131 没有改到。V10.133 已改：附近没有标点时退回到词的边界 | Implemented · Developer Tested（Browser：用 QA 自己的 147 个用例在当前代码上重跑，切在词中间 0 次） |
| VQA-H-3 | P2 | 分页后最后一页只剩几个字（9:16 没有标点的 120 字：「明天。」）。原因：均衡只会挪整句。V10.133 已改：一句很长时按逗号挪，没有标点时按词挪。重跑：9:16 150 字最后一页从 6 字变成 45 字。工作室「接到下一页」不走这条路，4:5 100 字仍会剩一行（16 字） | 收进手帐：Implemented · Developer Tested；工作室：Open |
| VQA-H-4 – H-6 | P3 | 需要分页时第一页只留第一个分句（「今天去公园散步，」，半行）；英文第一页停在 "and"；接续页字号比第一页大（同 VQA-G-3） | Open（第一页只留半行是新行为，交 Founder 一起决定） |
| CAP-304 | P3 | 今日灵感 / 随手写如果在所选字体加载完之前保存，就保留按字数估算的排版（±1 行），之后不会重排；只影响选了非默认字体的书（默认黑体用系统字体）。只有回忆册会在字体到了以后重新排版（`fontsArrived`） | Open（本轮不改） |

### 设备迁移与 iCloud 同步审查（2026-12-08，只审查、不改代码）

来源：Founder「Capiday — Device Migration & iCloud Sync Architecture Review」。全文见 [docs/DEVICE_MIGRATION_AND_ICLOUD_SYNC.md](docs/DEVICE_MIGRATION_AND_ICLOUD_SYNC.md)。下面两条都是**已有问题**：V10.97（回忆工坊）以后就有，构建 19 里也有，不是第 11 轮引入的。级别是建议，由 Founder 决定。**都还没修**（Founder 明确要求修之前不改代码）。

<a id="cap-302"></a>
### CAP-302 · 回忆导入的视频超过 50 MB 时，整份备份不能恢复

- **Reported Date**：2026-12-08
- **Source**：设备迁移审查（读代码 + 单元检查）
- **Severity**：建议 **P1（P0 候选）**。备份看起来是完整的，用户要到换机或丢手机以后才发现恢复不了；原来的设备上不丢数据
- **Status**：New（Open）
- **Affected Build**：0.3.0 (19) 及以前（自 V10.97）；在线链接 V10.128
- **复现**（[单元]，合成数据）：用 `.capiday` 的媒体形式（Blob）调用真实的 `RS.analyzeBackup`：49 MB → ok；51、80、199 MB → `media-too-large`。**没有在浏览器、模拟器或真机上端到端跑过。**
- **真机复现步骤**：多日导入一段 60 – 150 MB 的视频 → 备份（iCloud 或「文件」）→ 在另一台设备，或者删除重装后恢复 → 预计提示文件太大，整份不能恢复。
- **可能原因**：
  - `MEMORY_VIDEO_MB = 200`（`Public/app.js:22496`、`22970-22980`）把原视频原样存进媒体库；
  - 恢复检查用 `MAX_RESTORE_MEDIA_BYTES = 50 MB`（`Public/js/restore-safety.mjs:17,118`），对 `.capiday` 里的文件也适用，而且一个文件超限就拒绝整份。
  - 普通添加视频的上限是 50 MB（`IMPORT_LIMIT`），所以只有回忆导入的视频受影响。
- **修复建议**：
  - (a) 推荐：`.capiday` 的单个文件上限提高到不小于导入上限。`.capiday` 本来就按 8 MB 分段读，不整份进内存。JSON 备份仍然 50 MB。不改格式。
  - (b) 或者：导入时就限制 50 MB。
  - 两种都要加回归测试：一个 51 – 200 MB 的视频，备份后能恢复。
- **目标版本**：等 Founder 决定（是否进构建 20）
- **Founder 决定（2026-12-08）**：**P0，构建 20 Release Blocker**。提高恢复的单文件上限，覆盖已经合法导入的 200 MB 视频；不降低旧数据的恢复兼容性；不改备份格式；导入、存储、备份、恢复的上限一起审查并统一定义；不能为了大视频重新整份读入内存；备份要先通过恢复检查才算成功。原则：「App 合法接受的任何用户数据，都必须能够完整备份和恢复。」
- **Target Build**：构建 20（在线链接 V10.130）
- **Fix Summary（V10.130）**：详见 [docs/MEDIA_LIMITS.md](docs/MEDIA_LIMITS.md)。
  - 新的共享定义 `Public/js/media-limits.mjs`：单位 MiB，恢复单文件上限 50 → 200 MiB，不低于构建 17–19 接受过的最大值。
  - 所有导入、录制、恢复、备份的上限都从这个模块读取；实况动态以前没有上限，现在 200 MiB。
  - 写备份时先用恢复规则检查（`manifestProblem`），不通过就不写完，报 `not-restorable`；JSON 备份保存前也检查。
  - `.capiday` 读取时按 8 MiB 分段计算 CRC-32 和 SHA-256；恢复写入时再核对一次 SHA-256。
  - 剩余：恢复写入 IndexedDB 时一次占用一个文件大小的内存（媒体库结构决定，本轮不改）。
- **Status**：**Implemented · Independently QA Verified（Browser）**（开发者 Unit + Browser + Simulator；独立 QA 只在浏览器，见下）。真机：**Pending Physical iPhone Verification**。
- **Verification（全部是开发者自测，Developer Tested；独立 QA 待做；真机 Pending）**：详见 [docs/MEDIA_LIMITS.md](docs/MEDIA_LIMITS.md) §6。
  - **Unit**：`Tests/media-limits.test.mjs` 10/10；`node --test Tests/*.test.mjs` 535/535。
  - **Browser（Chromium）**：`Tests/cap302-browser.cjs` 46 项通过。49 + 50、51、80（导入已有手帐）、199、正好 200 MiB、三个大视频一起（479.5 MiB）：用 App 自己的按钮导入 → 备份 → 新手机恢复，页面顺序、每个视频的 SHA-256、播放都一致；200 MiB + 1 字节不收；改一个字节的备份恢复前就拒绝；**构建 19 自己的多日导入**做的 80 MiB 备份在本版本恢复一致。
  - **Simulator**：199 和 200 MiB 各一次。App 自己的 iCloud 备份（Swift 分段写）→ 删除重装 → 从 iCloud 恢复 → SHA-256 一致、能播放。
  - **浏览器限制（只影响在线链接）**：Chromium 内存紧张时，约 480 MiB 的 `.capiday` 回读校验会报 `NotReadableError`，App 显示「备份没有完成」，手帐不变。任何构建都一样，内存空闲时可以完成。iPhone 不走这条路。记为 P3 观察。
  - **独立 QA（2026-12-08，冻结 91fbb2e，端口 8098，只在浏览器，Chromium）**：
    - 通过：多日导入到新手帐和已有手帐，2、49、50、51、80、199、正好 200 MiB，4 个视频共 230 MiB，200 + 199 + 80 MiB（约 490 MiB）；全部页面顺序一致、SHA-256 一致、能播放。
    - 通过：超限的 200 MiB + 1 字节不收（新手帐和已有手帐）；`.capiday` 改一位、改一位并重算 ZIP 校验、截断，都在恢复前拒绝，手帐不变；读不出来的文件会列出来，不会悄悄交出不完整的备份；构建 19 做的 80 MiB 备份能恢复。
    - 时间：199 MiB 备份 1.9 s、恢复预览 1.5 s、恢复 0.9 s；200 MiB 几乎一样；约 490 MiB 备份 4.5 s、预览 3.0 s、恢复 1.3 s。
    - **发现 D1（新条目 CAP-305）**：`.json` 备份里改一个 base64 字符，恢复照常成功，视频悄悄变了。这是 `.json` 格式本身没有逐个文件的校验，构建 19 及以前一样，不是本轮引入的。
    - D2 – D6（P2 / P3 文案和显示）V10.132 已改：设置里不再说媒体上限 100 MB；工作室导入超过 50 MB 的视频时直接提示上限，不再出现「too-big」和无效的「重试」；「撤销上次恢复」在 320 / 375 宽时不再挤坏；恢复预览的大小带单位、「现在」一列不折行；英文单复数。D7（读不出来的视频被叫作「照片」、恢复完成后没再提缺的文件）P3 未改。
    - CAP-303：浏览器里测不了（iCloud 只在 iPhone 外壳里），独立 QA 没有验证。

<a id="cap-303"></a>
### CAP-303 · iCloud 自动备份的保留规则不分设备，新机可能挤掉旧机的完整备份

- **Reported Date**：2026-12-08
- **Source**：设备迁移审查（读代码 + 单元检查）
- **Severity**：建议 **P1**。换机或丢手机时会实际丢失 iCloud 里最新的完整备份
- **Status**：New（Open）
- **Affected Build**：0.3.0 (19) 及以前（自 V10.78 iCloud 自动备份）
- **复现**（[单元]）：用真实的 `CapidayBackupRetention.swift` 编译一个小程序。旧机有 10-28、11-30、12-01、12-02、12-03 五份；新机没恢复就先写，产生 12-05、12-06、12-07 三份。三次清理依次删掉 12-01、12-02、12-03，剩下的旧机最新备份是 11-30。
- **真机复现步骤**：`docs/DEVICE_MIGRATION_AND_ICLOUD_SYNC.md` §11 T5。
- **可能原因**：
  - `CapidayBackupRetention.toDelete` 把文件夹里所有 `Capiday-Auto-` 文件放在一起，按「最新 3 份 + 每月最新 1 份」保留；
  - 同一个 Apple ID 的所有设备共用 `iCloud.com.capiday.app/Documents/Backups`，文件名和 header 都没有设备信息；
  - 新装的 App 也不会提示「iCloud 里有备份」（入口只在设置里），所以用户很容易先开始写。
- **修复建议**：
  - 按来源设备分开保留。需要在备份 header 或文件名里加一个可选的设备标识，属于备份格式的兼容扩展，要批准。
  - 或者：最近一个月里，比最新一份大很多的旧备份不删。
  - 同时在新装时提示从 iCloud 恢复。
  - 修好之前，换机说明写「新手机先恢复，再开始写」。
- **目标版本**：等 Founder 决定
- **Founder 决定（2026-12-08）**：**P0**。暂停无法可靠判断来源的自动备份清理；新设备不得删除旧设备的备份；新装时提示从 iCloud 恢复（可以跳过，跳过后备份仍受保护）；iCloud 暂时读不到时不能当成「没有备份」；不能只看大小删除；不能只靠恢复提醒关闭 CAP-303；设备 / 安装 / 数据来源标识只做架构设计，新增持久化字段或改格式前先单独批准。临时保护不能有效阻止误删时，CAP-303 保持 Open，继续阻塞构建 20。
- **Target Build**：构建 20（在线链接 V10.130）
- **Fix Summary（V10.130，临时保护，不改格式）**：
  - **暂停所有自动删除**：`CapidayBackupRetention.automaticCleanupPaused = true`，`toDeleteAutomatically` 一律返回空；`LittleDaysICloudBackup.prune()` 用它，所以不会再自动删任何备份。空备份、失败、取消、不兼容的备份本来就不会进入文件夹（CAP-302 的恢复检查），也不会触发清理。
  - **新的自动备份换名字**：`Capiday-Backup-Auto-YYYY-MM-DD-HHMM.capiday`。构建 19 只清理 `Capiday-Auto-*`，所以**构建 19 删不到构建 20 的备份**。
  - **新装提示**：App 打开约 2.5 秒后，如果这台设备还没有自己的内容、而且 iCloud 已经读到了备份，就提示「恢复已有手帐 / 暂时跳过 / 开始新的手帐」，并说明已有备份不会被自动删除。读不到、还在同步时**不会**下结论说「没有备份」，下次回到 App 再看。
  - **手动管理**：设置 › iCloud 备份 › 管理：每份显示日期、大小、是不是自动备份、读取后显示内容（几本手帐、几天、几页、几个媒体、哪个平台和版本做的）；删除要在页面内确认（显示日期、大小、内容；是最新一份或唯一一份时额外警告）。删除由 Swift 用 `NSFileCoordinator` 执行，正在恢复的那份不能删。空间不够的提示里有「管理」入口。
  - 来源标识的架构设计见 [docs/BACKUP_LINEAGE.md](docs/BACKUP_LINEAGE.md)（只设计，等批准）。
- **新版能保证的 / 不能保证的**：
  - 能：构建 20 不会自动删除任何备份（不管是谁做的）；构建 19 删不到构建 20 的自动备份；新装时会提示恢复。
  - **不能**：同一个 Apple ID 下还有设备装着构建 19 时，那台设备每次自动备份都会按旧规则删除旧式 `Capiday-Auto-*` 文件（包括别的设备做的）。新版拦不住旧版。缓解：所有测试者升级到构建 20。降级回构建 19 也会恢复旧的清理。
  - iCloud 用量会一直增长（大约每天一份完整备份），需要用户手动管理。
- **Status（2026-12-09，V10.135）**：**Mitigated — Internal Beta Accepted**（Founder 决定 A：独立 QA 通过后可以这样标；**不标 Fully Fixed**）· **Independently QA Verified（Unit / Browser / Simulator）** · 真机 **Pending Physical iPhone Verification**。V10.134 的独立 QA 没通过（D1 P1），V10.135 修复后独立 QA 复测通过（见下）。新发现 N1、N2（P3）未修，N1 请 Founder 知悉。以下是 V10.134 时写的：**Implemented · Developer Tested（Unit / Browser / Simulator）**。独立 QA 通过后改为 **Mitigated — Internal Beta Accepted**；本轮**不标 Fully Fixed**。真机：**Pending Physical iPhone Verification**。
- **Founder 决定 A、B（2026-12-09，经 PM 转达）**：
  - **A**：批准新前缀 `Capiday-Backup-Auto-` 作为构建 20 内部测试的临时风险控制。要求：
    - 全部测试设备（包括备用 iPhone、iPad）升级到构建 20，不降级；
    - 升级前建议另存一份独立备份；
    - 验证构建 19 不会删除新前缀的备份，也能发现并恢复它们（受 CAP-302 旧的 50 MiB 上限限制）。
  - **B**：批准本机备份清单和为此必要的最小本地存储字段；不改手帐结构、IndexedDB、备份格式。九条安全约束见 docs/BACKUP_LINEAGE.md 第 9.2 节。
  - 另外两条要求：删除最后一份已知完整备份要有明确风险警告和额外确认；iCloud 空间不够时说明新备份没成功，并显示最近一次已验证备份的时间，不自动删除历史备份。
  - 正式发布前仍要完成长期的来源识别和保留机制。
- **Fix Summary（V10.134，决定 B）**：
  - **本机清单**：`CapidayOwnBackups`（Core），存在 UserDefaults `CapidayOwnAutoBackups.v1`。
  - **安装标记**：钥匙串，「仅此设备」，不同步。
  - **清理范围**：只清理本次安装、当前阶段、清单上、文件头 backupId 一致的 `Capiday-Backup-Auto-*`，规则仍是「最新 3 份 + 每月最新 1 份」，并且要等清单上最新一份上传完成。
  - **一律不删的情况**：清单丢失、损坏或安装标记不一致 → 换空清单；钥匙串读不了 → 不删。
  - **恢复、撤销恢复、「开始新的手帐」之后**：换新阶段，之前的备份不再清理。
  - **页面**：
    - 「最新完整备份」的标签；
    - 删除它时问两次，第二次是风险警告；
    - iCloud 空间不够时，说明这次没有成功、没有删任何旧备份，以及最近一次已验证备份的时间；
    - 管理页的说明改为「只整理这台 iPhone 自己做的自动备份」。
  - **设计和九条约束的对照**：docs/BACKUP_LINEAGE.md 第 9 节。
- **Verification（V10.134，全部是开发者自测；独立 QA 待做；真机 Pending）**：
  - **Unit**：
    - Swift Core 42/42，新增 `OwnBackupsTests` 12 项：只删自己的；最新一份没上传不删；至少留 3 份；别的安装或设备的标记不删；丢失 / 损坏 / 版本不对换空清单；新阶段保护之前的备份；文件头不一致或读不了就跳过；旧式名字和手动备份进不了清单；新手机 30 天只整理自己的。文件头读取：合成 `.capiday` 读出 backupId；空文件、文本、截断文件读出 nil。
    - 原有 `BackupCleanupPausedTests` 仍然通过。
  - **Browser（Chromium，模拟的外壳）**：
    - `Tests/cap303-browser.cjs` 44/44，新增：「最新完整备份」标签；删除它要确认两次，第二次取消就不删；旧的一份只问一次；空间不够的说明和最近一次已验证的时间；还没有备份时说「还没有一份已验证的备份」；「开始新的手帐」发出 `lineage:new`。
    - `Tests/v182-browser.cjs` 19/19：从 iCloud 恢复后发出 `lineage:restore`。
    - 撤销恢复的 `lineage:undo` 只改了代码，**没有自动化测试**。
  - **Build 19 兼容（决定 A）**：
    - `Tests/cap303-build19-compat.cjs` 7/7（构建 19 冻结副本 V10.124，Chromium，模拟的外壳）：构建 19 能列出新前缀的备份；能恢复构建 20 做的小备份；构建 20 做的、含 51 MiB 视频的备份被构建 19 拒绝（旧的 50 MiB 上限，符合预期），手帐不变；构建 19 的页面不要求删除。
    - `tools/mac/cap303b/build19-rule.sh`：编译构建 19 自己的 `CapidayBackupRetention.swift` 和名字检查，20 份（12 份新前缀、8 份旧式）全部列出；按它的规则会删 5 份旧式、**0 份新前缀**。
    - 构建 19 的恢复列表会把新前缀的备份标成「手动备份」（只是文字，P3，不改旧版）。
  - **Simulator（iPhone 17 / iOS 27.2，Debug，本地签名，专用新模拟器，用完删除；`tools/mac/cap303b/run.sh`）**：Debug 专用文件夹代替 iCloud，Debug 专用开关把文件当作「已上传」。文件夹里先放旧手机 3 份 `Capiday-Auto-*` 和另一台设备 2 份 `Capiday-Backup-Auto-*`。
    - **A**：做 6 份，只留下本机最新 3 份；
    - **B**：恢复后（新阶段）再做 2 份，之前 3 份不删；
    - **C**：清空钥匙串（代替新设备上没有标记），清单被认作别人的，之前的一份不删；
    - **D**：删除重装，清单丢失，之前的一份不删。
    - 四步之后，旧手机和另一台设备的 5 份 SHA-256 都不变。
    - **限制**：模拟器没有 iCloud 账号，也不能做 Quick Start 或整机恢复；这几项按 Apple 文档推断，真机待验证。
  - **观察**：全新启动的模拟器上，有一次 iCloud 状态请求 15 秒没有回复（App 显示「iCloud 不可用」）。没有在第二次启动复现，和之前 F2 记录的「新模拟器第一次启动很慢」看起来是同一类，没有继续查。安装标记现在读一次后缓存在内存里。
- **独立 QA（2026-12-09，新代理，冻结副本 bf797f5 / V10.134）**：结论是**还不能标 Mitigated**。决定 A 成立；别的设备的、来源未知的备份都不会被自动删。发现：
  - **D1（P1）**：这台设备上缺照片的「不完整」自动备份也会进清单。3 份这样的备份会占掉「最新 3 份」的位置，规则就会删掉本机较早的完整备份。§9.2 第 3 行写错了。
  - **D2（P2）**：恢复中途闪退后，`lineage` 没有发；发送失败也不重试。约束 8 不能保证。
  - **D3（P2）**：`space` 其实是 iPhone 本机空间不够，iCloud 满只表现为上传失败，页面没有读 `uploadError`；「最近一次已验证」用的是本机写入时间，不是上传时间。
  - **D4（P2）**：「最新完整备份」没考虑上传状态，iCloud 里真正最新的一份删一次就删了。
  - **D5（P3）**：手动备份走流式路径时，空间不够显示的是一般失败提示。
  - **D6（P3）**：日期读不出的会被当作最旧删掉；时钟往前调过时可能删掉真正最新的；同名算两次；`icm.noAuto` 没提构建 19。
  - QA 自己的检查：Swift 53/53（含 11 项新测试、2000 组随机），浏览器 cap303 44/44、v182 19/19、自写 31/32，构建 19 兼容 7/7、规则 0 份新前缀被删，模拟器 A–D 加 E（同名替换、`.icloud` 占位都不删）。损坏清单（F）在模拟器上没测成（`simctl spawn defaults` 写到了别的域），只有单元测试。
- **修复（V10.135，Developer Tested，等独立 QA 复测）**：
  - D1：外壳读 `manifest.json`，`complete` 为 true 且 `missing` 为空才进清单（`CapidayBackupHeader.info`、`CapidayOwnBackups.add(complete:)`）；新增合成的不完整 fixture。
  - D2：换手帐**之前**在本机记下 `little-days.icloud-lineage-pending`，外壳回复成功才清掉；页面启动时再发；还没确认时**不做 iCloud 备份**（状态记为失败 `lineage`）。
  - D3：`space` 的文字改为「iPhone 的存储空间不够」；最新一份上传失败时设置里说「没能上传到 iCloud（常见原因是 iCloud 空间不够）」，并给「管理」入口；时间改为 iCloud 里最新一份**已上传**备份的时间。
  - D4：「最新完整备份」先找已上传的。
  - D5：流式路径的空间错误也用空间提示。
  - D6：日期读不出的不删；按写入顺序最近 3 份清单项一定保留；同名只算一次；`icm.noAuto` 加上构建 19 的说明。
  - 测试：Swift 46/46（新增 4 项）；cap303 54/54（新增 D4、L 两组和 S 的上传失败、未上传）；v182 19/19；单元 535/535；Python OK；模拟器编译通过（dd-cap303d）。
- **构建 20 的变化（2026-12-09，Founder「Build 20 产品决策」第 1、6 条，V10.136）**：
  - **N1 已修**（Implemented · Automated Tests Passed，等独立 QA）：备份和清理分开。新阶段没确认时备份照常做，文件名 `Capiday-Backup-AutoHold-…` 不进清单；状态请求带 `hold`，外壳不整理；只有已上传的备份算进保留的份数。失败提示改成实际会发生的事。
  - **自动清理在构建 20 暂停**（决定 6）：Apple 官方文档对 Quick Start 只有一般性说法，没有足够证据证明安装标记不会随设备迁移。`CapidayOwnBackups.automaticCleanupEnabled = false`，构建 20 **不自动删除任何 iCloud 备份**；清单照常记录。证据表见 docs/BACKUP_LINEAGE.md §10.2。
  - 状态仍是 **Mitigated — Internal Beta Accepted**，不是 Fully Fixed。
- **独立 QA 复测（2026-12-09，同一个 QA 代理，冻结副本 d5cd702 / V10.135）**：
  - 结论：**可以标 Mitigated — Internal Beta Accepted**，前提是 Founder 知悉 N1、真机检查仍要做。
  - 判定：D1 Fixed（模拟器 G 步：4 份缺照片的备份写入、读文件确认 `complete:false`，清单数不变，之前的完整备份一份没删）；D2 Fixed；D3 Partly（代码和浏览器里正确；真 iCloud 满是否报 `ubiquitousItemUploadingError` 只能真机看）；D4 Fixed；D5 Fixed；D6 Mostly（别的设备的文件正好用了清单上最新一份的名字时，会占一个「保留」位置，只保留 2 份真正自己的，P3）。
  - QA 的检查：Swift 60 项中 59 通过（唯一失败是 QA 自己手写 `"complete": 1` 的边界，JSON 数字会被当成 true；App 的写入器永远写布尔值）；浏览器 cap303 54/54、v182 19/19、qa134-ui 32/32、qa134-d2d3 12/12；构建 19 兼容 7/7；模拟器 A–E 加 G，其他设备的 5 份文件 SHA-256 全程不变。
  - **N1（P3，请 Founder 知悉）**：恢复之后，如果外壳一直确认不了新阶段（钥匙串长期读不了），iCloud 自动和手动备份都会一直不做，提示还是一般的「会再试」。修复前是备份照做、只停清理。建议修法：阶段未确认时照常备份，但这份备份**不进清单**（只少删，不多删），并换掉提示；需要再做一次独立 QA，本轮没有改。
  - **N2（P3）**：「iCloud 里最近一份已检查并上传的备份」取的是任何来源的最新已上传文件（别的设备、手动、不完整的都算），「已检查」说不上；同一页的「最近一次」可能显示更早的时间。
- **开发者自测（V10.135）**：模拟器 A–D（dd-cap303d）通过：本机完整备份照常进清单（listed 3）并整理到 3 份；恢复后、钥匙串重置后、重装后之前的一份不删；其他 5 份 SHA-256 不变。
- **剩余风险**：
  1. 还装着构建 19 的设备会删除旧式 `Capiday-Auto-*`（决定 A：全员升级）。
  2. 来源未知的备份只能手动删，iCloud 用量会增长。
  3. Quick Start 时钥匙串标记不迁移这一点，Apple 文档没有直接写到 Quick Start，要真机确认。
  4. 长期的来源识别（BACKUP_LINEAGE 第 4 节）要在正式发布前完成。
  5. iCloud 满时真机上的表现（上传错误的种类、`.icloud` 占位由 iOS 生成）只能真机确认。
  6. N1：恢复后新阶段一直确认不了时，iCloud 备份会一直停（P3，见上）。
  7. 损坏清单的情况在模拟器上没测成，只有单元测试。
- **Verification（全部是开发者自测，Developer Tested；独立 QA 待做；真机 Pending）**：
  - **Unit（Swift Core，30/30）**：`BackupCleanupPausedTests` 7 项：暂停时不删任何文件（包括构建 19 规则会删的旧手机备份）；空 / 失败 / 未上传的不触发清理；新旧两种文件名都认作自动备份；构建 19 的规则只删 `Capiday-Auto-*`，删不到 `Capiday-Backup-Auto-*`。
  - **Browser（Chromium，模拟的外壳）**：`Tests/cap303-browser.cjs` 35/35。覆盖：新装提示的三个选择；跳过后下次再问；读不到 iCloud 时不说「没有备份」；iCloud 前两次没准备好时会再问（F2）；管理页的日期、大小、内容；删除前的页面内确认（最新 / 唯一一份有额外警告）；删除失败和正在恢复时的提示；空间不足提示里的「管理」入口。`Tests/r8-icloud-auto-browser.cjs` 9/9（空手帐不备份）、`Tests/v182-browser.cjs` 18（新文件名）。
  - **Simulator（iPhone 17 / iOS 27.2，Debug，专用新模拟器，用完删除；`tools/mac/cap302-303/run.sh`）**：模拟器没有 iCloud 账号，用 Debug 才有的本机文件夹代替 iCloud 文件夹，里面先放 3 份「旧手机」的 `Capiday-Auto-*` 合成备份。199 MiB 和 200 MiB 两次：
    - 新装的 App 读到这 3 份，弹出恢复提示（重装后 1.8 秒；新模拟器第一次启动 44 秒，App 一直在重试，没有说「没有备份」）；
    - App 自己的 iCloud 自动备份写成 `Capiday-Backup-Auto-…`，**旧手机的 3 份逐字节不变**；
    - 删除 App、重装、从提示里恢复以后，App 又做了一份自动备份，**文件夹里一份都没被自动删除**；
    - 「管理 iCloud 备份」里手动删除一份：先在页面内确认（显示日期、大小、内容），删掉的只有那一份。
    - **限制**：这个代替文件夹永远不报告「已上传」，所以即使是构建 19 的规则在模拟器上也不会删。「暂停清理」本身由上面的单元测试证明，不是模拟器证明。
  - 发现并修好：新装时启动约 5 秒，原来 2.5 秒的定时器在手帐还没打开时就放弃了，那一次不会提示恢复。改成启动完成后再问，iCloud 没准备好时最多重试约 1.5 分钟，回到 App 时再问。
  - 观察（P3）：新装提示弹出时，首页引导也在后面打开了。

其他审查发现（不单独立项，见审查文档 §2.1）：
- M4：新装时不提示 iCloud 里有备份。
- M5：自动备份只在 App 打开时做。
- M7：手动备份存在「我的 iPhone › Capiday」时，删 App 会一起删掉。
- M8：备份列表没有设备名。
- M9：恢复时丢掉 `.capiday` 媒体记录里的未知字段，和格式规范不一致。
- M11：`docs/PRIVACY_TECH_FACTS.md` 还写着「没有使用 iCloud」（已过时）。
- iPad 的问题仍然是 CAP-217 – 223（DEVICE_COMPAT_REVIEW F-06 – F-11）。

<a id="cap-305"></a>
### CAP-305 · `.json` 备份没有逐个文件的校验，文件被改动时恢复不会发现

- **Reported Date**：2026-12-08
- **Source**：CAP-302 独立 QA（D1），Browser
- **Severity**：QA 建议 **P1**；开发者建议 **P2**，由 Founder 定。理由：`.json` 备份要被改动得仍然是合法的 JSON 和 base64，才会出现这种情况，正常的 iCloud / 「文件」传输很难做到（截断、改坏结构都会被拒绝）。但一旦发生，恢复会成功，而视频内容已经变了，用户看不出来
- **Status**：**Open · P2（Founder 2026-12-09 有条件批准暂定 P2，不阻挡构建 20 内部测试）**。**不得标 Fully Fixed。** 本轮没有改代码。
- **Founder 决定（2026-12-09）**：第 12 轮优先用方案 B。如果进一步测试发现正常备份或恢复流程也可能产生认不出的内容损坏，改评 P1 并暂停发布。
- **目标轮次**：第 12 轮。
- **验收标准**（第 12 轮）：
  1. 含照片、视频、录音或其他媒体的新备份，统一评估改用有完整性校验的 `.capiday`；
  2. 旧 `.json` 备份照样能恢复；
  3. 不强制转换、覆盖或删除已有的历史备份；
  4. 写明版本兼容性和降级限制（构建 17 之前读不了 `.capiday`）；
  5. 校验覆盖所有必要的媒体和相关元数据，不只是视频；
  6. 加测试：媒体内容被改了、但文件结构仍然合法时，恢复会发现并拒绝。
- **Affected Build**：所有会写 `.json` 备份的版本（媒体 100 MB 以下时写 `.json`），包括构建 19 和 V10.130
- **复现**（Browser）：手帐里放一个 49 MiB 视频，备份成 `.json` → 把视频数据中间的一个 base64 字符换成另一个合法字符 → 在另一个有自己手帐的浏览器里恢复 → 预览、确认、「已恢复并核对」都照常，原来的手帐被替换，视频 SHA-256 变了但能播放
- **原因**：`.capiday` 格式的 manifest 里每个文件都有 SHA-256，恢复前逐个核对；`.json` 格式只有文件本身，没有校验值
- **可选修法（需要 Founder 批准，都涉及备份内容）**：
  1. 在 `.json` 备份的每个媒体条目上加可选的 `sha256`，恢复时有就核对。旧版本会忽略这个字段，仍能恢复；旧的 `.json` 备份没有这个字段，仍然不能核对
  2. 有照片或视频的备份一律写成 `.capiday`。构建 19 能读 `.capiday`；更早的版本（构建 17 之前）不能
- **Target Build**：第 12 轮（构建 21 或之后）

<a id="b20-deferred"></a>
### 构建 20 的延期事项（2026-12-09，Founder「Build 20 产品决策」第 10 条）

每条都有编号、目标轮次、验收标准和当前状态。

| 编号 | 事项 | 级别 | 目标 | 验收标准 | 状态 |
|---|---|---|---|---|---|
| CAP-305 | `.json` 备份没有逐个文件的校验 | P2（暂定） | 第 12 轮 | 见上面 CAP-305 的 6 条 | Open |
| CAP-306 | 备份来源 Phase 1：记录来源（可选来源字段、每次安装独立的索引文件） | — | 第 12 轮 | 向后兼容；**不启用**按新索引自动删除；旧版本不会错误处理新索引；不用硬件标识（docs/BACKUP_LINEAGE.md §10.3） | Approved（只批准方向），未开始 |
| CAP-307 | 备份来源 Phase 2：按来源自动清理 | — | 待定 | **必须重新提交产品审批**；同时满足可靠归属、完整性验证、足够多份更新的完整备份、云端上传完成；来源不明的永不自动删 | Not approved |
| CAP-308 | 排版一致性：真机、浏览器、在线分享、PDF（含 4% 余量是否保留） | P2 | 第 12 轮或之后，独立任务 | 四种环境下同一页面的行数、分页一致或差异有记录；真机测量后再决定 4% 余量；不引入平台特定排版策略，除非另行批准 | Open（构建 20 保留 4%） |
| CAP-309 | iCloud 用量提醒 | — | Backlog | 产品另行定义；构建 20 只保留现有的失败提示和管理页 | Backlog |
| CAP-310 | v123：375 × 667 时视频卡的「换封面 / 从页面移除」要往下滑才看到（V10.132 记的 P3）。**2026-12-10：430 × 932 也一样**（以前测试在 375 就停下，430 没跑到）。截图显示：「开始录音」卡片在上，视频卡的两个按钮被面板底部挡住，要往下滑 | P3 | 第 12 轮 | 两种宽度按钮都在可见范围内，或测试按设计改为滚动后检查 | Open |
| CAP-311 | 设置里「iCloud 里最近一份已检查并上传的备份」取的是任何来源的最新已上传文件，说不上「已检查」（独立 QA N2） | P3 | 第 12 轮 | 只显示本机记录、已核对完整的备份时间，或改措辞 | Open |
| CAP-312 | 别的设备的文件正好用了清单上最新一份的名字时，会占一个「保留」位置（独立 QA D6 剩余） | P3 | 随 CAP-307 | 构建 20 自动清理已暂停，不会造成删除；打开清理前修 | Open（构建 20 无影响） |
| CAP-313 | 构建 19 的恢复列表把 `Capiday-Backup-Auto-…` / `…AutoHold-…` 标成「手动备份」 | P3 | 不修（旧版本） | 构建 20 全员升级后不再出现 | Won't fix（记录） |
| CAP-315 | 换纸只换当前这一页：回答已经接到的下一页（`wordsFrom`）保留原来的纸。以前长回答切页时就这样；构建 20 的 1:1 规则让它更常见（`r11-originals` R 1:1 mixed） | P3 | 第 12 轮 | 产品先决定：换纸是否带上同一篇回答的接续页；按决定加测试 | Open（构建 20 不改：Founder 要求只改分页逻辑） |
| CAP-316 | 独立功能 QA-136F D1：手动「现在备份」失败后，20 小时内不会自动再试，但 V10.136 的提示说「下次打开或回到 App 会再试」 | P2 | 构建 20 | 提示写实际规则（离上一份成功的备份满 20 小时后再试；马上再试点「现在备份」） | Fixed in V10.137（只改文字），等独立 QA 复验 |
| CAP-317 | QA-136F D2：恢复时如果一份旧的自动备份正好还没写完，它会记在新阶段里 | P3（潜在） | 随 CAP-307 之前 | 恢复前等正在进行的备份结束或取消；加测试 | Open（构建 20 不自动删除，无影响） |
| CAP-318 | QA-136F D3：同一分钟里的两份备份同名，后一份替换前一份（以前就有） | P3 | 第 12 轮 | 文件名带秒或序号；替换前先确认新文件写好 | Open |
| CAP-319 | QA-136F D4：工作室「接到下一页」后，第 2 页的字显示得比第 1 页小（14.3 px 对 17.9 px；V10.135 也这样） | P3 | 第 12 轮 | 接续页和第 1 页字号一致 | Open |
| CAP-320 | QA-136F D5：工作室「接到下一页」后，第 1 页文字图层的 `text` 仍是整段回答（`title` 是对的，阅读不重复） | P3 | 第 12 轮 | 图层文字和 `title` 一致，或确认没有地方读它；加测试 | Open |
| CAP-321 | `tools/sync_tokens.py` 和已提交的 `styles.css` / `themes.css` 不一致（运行后多 30 行颜色变量）；以前就有 | P3 | 第 12 轮 | 运行后没有差异 | Open（构建 20 不动 CSS） |
| VQA-136-D1 | 独立视觉 QA（V10.136）：1:1 今日灵感只放视频、40 – 60 字的回答，18 pt 四行压到日期（89 × 17 px）。**V10.136 引入**。原因：1:1 不再用 17/16/15 试整段放一页，但切页的计算在 17 pt 时整段放得下，只给出一份，又退回放不下的 18 pt 页 | **P1** | 构建 20 | 不重叠；整段到第二页或按规则切开 | Fixed in V10.137，等独立视觉 QA 复验 |
| VQA-136-D2 | 独立视觉 QA：1:1 只有照片、三张照片 + 录音、随手写照片 + 录音、视频 55 – 60 字时，第一页只留约一行（「…树叶都 / 黄了。」，1.19 行）；英文在句中切开。原因：按高度数行，第二行只有三个字也算一整行 | **P1** | 构建 20 | 第一页没有回答或至少两整行（按宽度算）；最后一页至少两整行 | Fixed in V10.137，等独立视觉 QA 复验 |
| VQA-136-D3 | 独立视觉 QA：4:5 上英文 119 字（照片 + 录音）第一页只留一行（句中）；中文长回答第一页只留「今天去公园散步，」。**V10.135 / 构建 19 也这样**（VQA-F-A 同类），不在 Founder 的 1:1 规则范围内 | P1（QA 评级，以前就有） | 待 Founder 决定 | 构建 20 内部测试接受，或把同一规则用到 4:5 | **等 Founder / PM 决定** |
| VQA-136-D4 | 1:1 横向照片（或视频）+ 录音时，照片保持 65% 宽后下面放不下回答，所以任何回答（11 个字也是）都整段到第二页，第二页只有一行字 | P2（产品后果） | 待 Founder 决定 | 产品确认可以接受，或给 1:1 定别的照片大小 | Open（按 Founder 规则的结果） |
| VQA-136-D5 | 整段移到第二页的长回答可能是 15 pt（V10.135 是 16），同一篇回答各页 16 / 17 pt 混用 | P3 | 第 12 轮 | 同一篇回答各页字号一致 | Open |
| VQA-137-N1 | 独立视觉 QA 复验（V10.137）：工作室 A+ 后「接到下一页」，1:1 第 1 页仍只留一行（「今天去公园散步，」0.60 整行）；英文最后一页只有「the lake.」。**V10.137 说已修，但检查从没运行**（量的是宽度为 0 的行内 span）。V10.135 也这样 | **P1** | 构建 20 | 第 1 页 0 或至少 1.9 整行；短回答整段移；接出的部分不到两整行时从前面挪回（前面至少留两整行） | **Independent QA Passed**（独立视觉 QA 复验 V10.138，浏览器模拟 50 次：每个以前只留一行的情况都整段移走；不是真机） |
| VQA-137-N2 | 独立视觉 QA 复验：「在工作室继续创作」只有照片或视频（没有录音）时，1:1 规则不生效：短回答缩小字号、照片缩到 53 – 55% 留在第 1 页；长回答超出纸面压到日期。V10.135 也这样（VQA-F-D 当时只修了带录音的） | **P1** | 构建 20 | 和「收进手帐」生成同样的页 | **Independent QA Passed**（16 / 16 和「收进手帐」相同；52 次运行没有重叠或超出纸面；浏览器模拟） |
| CAP-320 | （更新）「接到下一页」后，第 1 页文字图层的 `text` 仍是整段回答，所以存下来的手帐里字出现两次（阅读显示正确，阅读读的是 `title`）。**所有比例都这样，以前就有**：冻结的 V10.137 上 r8-continue 4 个用例，例：480 + 220 字对 480 字。`r8-continue` 旧断言只查「每句都在」，所以一直没发现 | P2（从 P3 升级） | 构建 20 | 图层文字和留下的部分一致 | 新的「接到下一页」：**Independent QA Passed**（48 / 48 运行图层文字 = title = 阅读）。**已有旧手帐**：重复仍在数据里，**用户能看到的路径都不显示**（阅读、工作室打开和编辑、图片 / PDF 导出、搜索、改形状、备份恢复、摘要），证据见 [docs/CAP320_OLD_DATA_CHECK.md](docs/CAP320_OLD_DATA_CHECK.md)。保持 P2。旧数据清理放到第 12 轮，**需要 Founder 批准**（修改旧数据） |
| CAP-322 | 工作室导入视频时，草稿状态在导入还没完成时短暂显示「已保存」（约 0.1 – 0.25 秒）。有一次在视频写入存储之前就显示。偶发，只在 WebKit 下看到（v123）。**以前就有**：构建 18 和构建 19 也会这样 | P2（PM 带给 Founder 决定；见右侧强制退出的结果） | 第 12 轮 | 视频存好之前不显示「已保存」 | Open。证据见 [docs/B20_REGRESSION.md](docs/B20_REGRESSION.md)。<br>**用户可能失去什么**（2026-12-10，WebKit 浏览器、合成视频，不是真机）：在「已保存」出现、导入还没完成时强制退出（结束 WebKit 进程，SIGKILL），再打开同一个配置。一共打中这个窗口 9 次（在导入 / 写入阶段 6 次，在封面阶段 3 次）：<br>· **7 / 9 次，刚导入的视频不在页面上，也不在草稿里**（导入 / 写入阶段 6 次里 6 次，封面阶段 3 次里 1 次）。打开后是空白页面，状态显示「已保存 草稿」，**没有任何提示**。不会自动重新导入，用户要自己再导入一次。原视频在 iPhone 相册里还在（App 只是复制）。**以前存好的内容不受影响**（草稿和当天的手帐都在）。<br>· **2 / 9 次（都在封面阶段）视频保留**：再打开时出现正常的「这一天还有 1 页是上次没写完的」提示，视频和封面都在，媒体检查正常。<br>· **在 7 次丢失里有 6 次**，完整的视频（3,145,728 字节，有时还有封面）已经写进本机存储，但没有任何页面引用它。App 不会清理这种导入中断留下的文件（`restore-orphans` 只记录恢复失败写的文件），它会一直占用空间。<br>按「不丢以前的内容、只丢正在导入的这一个、原文件还在相册、窗口约 0.1 – 0.25 秒」，我仍建议 P2。但状态说「已保存」而视频会丢，属于「界面要准确反映实际状态」的问题，**等 Founder / PM 决定** |
| VQA-138-E1 | 独立视觉 QA 复验 V10.138：1:1 有录音的页面，A+ 放大 6 – 8 次以后，文字盖住照片、视频或播放器 45 – 86 px，而且不出现「接到下一页」（文字没有超出纸面）。V10.137 / V10.135 也这样 | P3 | 第 12 轮 | 手动放大也不重叠 | Open（以前就有） |
| VQA-138-E2 | 工作室「接到下一页」生成的续页没有日期行（「收进手帐」生成的续页有） | P3 | 第 12 轮 | 两条路一致 | Open（以前就有） |
| VQA-138-E3 | 4:5 纯文字今日灵感页（没有照片 / 视频），走「在工作室继续创作」：长回答压到日期，「接到下一页」也不加页（zhLONG；zhL5 A+ 后）。9:16 会切开。V10.137 也这样。不在 1:1 规则范围内 | P2 | 第 12 轮（或 D3 一起决定） | 不压到日期 | Open（以前就有） |
| VQA-138-E4 | 工作室里第 1 页空的回答框显示占位文字「写一句…（可以不写）」，阅读里不显示 | P3 | 第 12 轮 | — | Open（以前就有） |
| CAP-314 | 损坏的本机清单在模拟器上没测成（`simctl spawn defaults` 写到别的域），只有单元测试 | P3（测试缺口） | 第 12 轮 | 用 App 内 Debug 开关或 UI 测试造出损坏清单，确认什么都不删 | Open |

其余未关闭的 P2 / P3 见第 11 轮 V10.129 视觉 QA 表（VQA-F-B / C / E – N、QA-F-F3 等）、CAP-273 – 301 各条，状态没有变。

## 6. 新条目模板

```markdown
<a id="cap-0XX"></a>
### CAP-0XX · 标题

- **Title**：
- **Reported Date**：YYYY-MM-DD
- **Source**：Founder / Beta Tester（名字或代号；不写真实联系方式）
- **Severity**：P0 / P1 / P2 / P3（理由）
- **Status**：New
- **Affected Build**：0.x.y (n) / 固定链接 Vx.y / TBD
- **Target Build**：TBD
- **Steps to Reproduce**：
  1.
- **Expected Behavior**：
- **Actual Behavior**：
- **Evidence**：截图编号 / 录屏 / 设置 → 媒体检查里的记录（不把真实手帐、照片、录音放进仓库）
- **Root Cause**：TBD（推测写在这里时标明「推测」）
- **Fix Summary**：TBD
- **Verification**：TBD
```

功能改进（CAP-E）用同样的模板，把「Steps to Reproduce / Expected / Actual」换成「现状」「需求」「方案方向」。
