# Capiday 备份来源识别架构方案（Device / Installation / Data Lineage）

> 状态：**设计稿，等 Founder 审查**（2026-12-08，CAP-303）。
> 本文只做设计，不改代码、不加持久化字段、不改备份格式和目录。
> 构建 20 的临时保护（不改格式）见 [DEVICE_MIGRATION_AND_ICLOUD_SYNC.md](DEVICE_MIGRATION_AND_ICLOUD_SYNC.md) 和 BUG_BACKLOG 的 CAP-303。

## 1. 问题

构建 19 及以前，App 每次自动备份到 iCloud 后，会按「保留最新 3 份 + 每月最新 1 份」删除更早的 `Capiday-Auto-*` 文件。

这条规则只看日期，不知道文件**是哪台设备、哪次安装、哪份手帐**做的。下面这些情况它都分不出来：

- 旧手机最后一份完整备份；
- 新手机上刚开始记录的一份很小的备份；
- 同一个 Apple ID 下另一台设备（iPad、第二台 iPhone）的备份。

所以新设备连续备份几次，就能把旧设备唯一的完整备份挤掉（CAP-303）。

构建 20 的做法是**暂停所有自动删除**，并给新的自动备份换名字（`Capiday-Backup-Auto-*`），让构建 19 不会删除它们。这个做法安全，但 iCloud 用量会一直增长。要安全地恢复自动清理，备份必须能回答三个问题：

1. 这份备份是哪次安装做的？（只有本次安装自己做的，才可能由本次安装自动清理）
2. 这份手帐从哪里来？（是从某份备份恢复出来的，还是全新开始的）
3. 删除它之后，同一份手帐是否还有更新、完整、已上传的备份？

## 2. 需要的标识

| 标识 | 含义 | 生成和保存 | 隐私 |
|---|---|---|---|
| **Installation ID** | 这台设备上这一次安装的 App | 第一次启动时随机生成 UUID，存在 App 自己的容器里（不进备份、不进 iCloud）。删除 App 就消失 | 随机值，不对应硬件，也不对应 Apple ID |
| **Device ID（可选）** | 同一台设备的多次安装 | 不建议用硬件标识。`identifierForVendor` 删除 App 后也会变，作用和 Installation ID 差不多 | 不收集硬件序列号、型号以外的信息 |
| **Journal ID（Data Lineage 的根）** | 一份手帐从诞生起的身份 | 第一次写入手帐时生成 UUID，存在手帐数据里（`state`），**跟随备份和恢复**。恢复一份备份时沿用它；「开始新的手帐」生成新的 | 随机值 |
| **Lineage（恢复关系）** | 这份手帐来自哪份备份 | 恢复时记下来源备份的 `backupId`、原 Journal ID 和恢复时间 | 只有随机 ID 和时间 |
| **Backup ID** | 每份备份 | 已经有：manifest / header 里的 `backupId`（UUID） | — |

建议只用 **Installation ID + Journal ID + 恢复记录**，不需要 Device ID：

- 删除 App 后重装，Installation ID 变了，旧安装做的备份就变成「来源不能证明」，得到保护，这正是我们想要的；
- 同一台设备、同一次安装期间，用 Installation ID 判断就够了。

## 3. 方案对比

### A. 在备份里加可选的 metadata（manifest / header 增加字段）

- 做法：在 `manifest.json` 加 `origin: { installationId, journalId, restoredFrom }`。按现有格式规则，未知字段可以忽略，`formatVersion` 仍为 1.0，`requires` 保持为空。
- 旧版能读吗：**能**。构建 17–19 的 `readCapiday` 只读它认识的字段，多出来的会被忽略（需要用旧版实际验证一次）。
- 旧版会删吗：它只看文件名前缀和日期，不读 manifest。只要文件名仍是 `Capiday-Backup-Auto-*`，**旧版就不会删**；如果改回 `Capiday-Auto-*`，旧版照样会删。
- 新版判断来源：要读每个文件的 manifest。文件可能还在 iCloud、没下载到这台设备，读取它要先下载，成本很高。
- 结论：来源信息跟着文件走，最可靠。但「清理前要读到它」是难点，所以应该和 B 一起用。

### B. 单独的备份索引（manifest 之外的小文件）

- 做法：在备份文件夹里放一个小的索引文件，比如 `Capiday-Index-<installationId>.json`，每次安装只写自己的那份。里面列出本次安装做过的备份：文件名、backupId、大小、SHA-256、Journal ID、创建时间、是否已检查通过。
- 清理时只看自己的索引：只有索引里有记录、文件的大小和 SHA-256 都对得上、而且同一个 Journal ID 还有更新且已上传的完整备份时，才允许删除。
- 旧版能读吗：旧版的 `validName` 不认识这个文件名，会直接忽略，备份列表里也不显示。
- 旧版会删吗：旧版的清理只看 `Capiday-Auto-*`，不会删这个索引。
- 风险：
  - 索引本身也在 iCloud，可能没同步完、两台设备之间冲突。所以每次安装只写自己的文件，不改别人的。
  - 索引丢了的时候，那些备份就当作「来源不能证明」，不删。
- 结论：不用下载大文件也能判断，适合作为清理的依据。**推荐和 A 一起用：A 作为证据，B 作为快速索引。**

### C. 按设备或安装分目录

- 做法：`Backups/<installationId>/…`。
- 旧版能读吗：**不能**。构建 19 只列 `Backups/` 下面的文件，看不到子目录里的备份，「从 iCloud 恢复」里会是空的。
- 降级到构建 19 后，用户会以为备份没了（其实还在）。
- 换设备时，新安装要知道旧的目录名才能列出来。实现起来可以，但目录名本身就成了一种标识。
- 结论：和现有目录结构、旧版都不兼容，**不推荐**。

### D. 其他：iCloud 文件自己的属性（扩展属性 / 文件标签）

- 做法：把 installationId 写进文件的扩展属性（xattr）。
- 问题：iCloud Drive 是否会同步 xattr、跨设备能不能保留，不可靠；从「文件」App 导出、AirDrop 时会丢。
- 结论：只能作为辅助，**不能作为删除依据**。

## 4. 推荐：A + B，分两步

**第 1 步（需要 Founder 单独批准：新增持久化字段，并在格式中新增可选字段）**

- 新增 Installation ID（只在本机，不进备份）和 Journal ID（在 `state` 里，跟着备份走）。
- 恢复时记下来源（Lineage）。
- manifest 增加可选的 `origin`（方案 A）。
- 每次安装写自己的索引文件（方案 B）。
- **这一步仍然不自动删除任何东西**，只开始积累来源证据。

**第 2 步（下一个版本，再单独批准）**

满足下面所有条件的文件，才允许被自动删除：

1. 出现在本次安装自己的索引里；
2. 当前文件的大小和 SHA-256 与索引记录一致；
3. 同一个 Journal ID 至少有 3 份更新的、已上传的、通过恢复检查的完整备份；
4. 它不是任何 Journal ID 的最新一份，也不是某个月唯一的一份。

另外：

- 来源不明的文件（包括构建 20 之前的全部 `Capiday-Auto-*`，以及别的设备或安装做的）**永远不自动删除**，只在「管理 iCloud 备份」里由用户手动删。
- 空备份、失败、取消、不兼容的备份不会写进索引（构建 20 已经保证它们不会进入文件夹），所以不会触发任何清理。

## 5. 场景检查（按推荐方案）

| 场景 | 结果 |
|---|---|
| 更换 iPhone | 新手机是新的安装，旧手机的备份不在新手机的索引里，新手机永远不删它们。恢复后 Journal ID 沿用，之后新手机的备份属于同一份手帐，但由新的安装创建 |
| 同一 Apple ID 下两台 iPhone | 每台只删自己索引里的文件，两边互不影响 |
| iPhone + iPad | 同上。如果两台设备恢复自同一份手帐（同一个 Journal ID），双方都只删自己做的，「同一手帐还有更新的完整备份」这个条件也按自己的记录判断 |
| 删除 App 后重装 | Installation ID 变了，旧安装的备份都算「来源不能证明」，不删。用户可以手动删 |
| Apple 快速开始（Quick Start）/ 设备迁移 | App 容器可能被整个迁过来，Installation ID 也跟着过来。这时两台设备会有同一个 ID。缓解办法：把 ID 存在不随迁移复制的位置（例如设成「仅限本机」的钥匙串项），或者每次启动对比设备上的某个随迁移改变的值（例如 `identifierForVendor`），不一致就换新 ID。**需要在真机上验证**，模拟器测不了 |
| 从旧备份恢复 | 恢复之后，手帐的 Journal ID 等于备份里的 Journal ID，Lineage 记下来源备份。旧版做的、没有 Journal ID 的备份，恢复时生成一个新的 Journal ID，并记下来源 |
| TestFlight 升级到 App Store | 同一台设备覆盖安装，容器保留，Installation ID 不变 |
| 降级到构建 19 | 构建 19 看不懂新字段，只会删 `Capiday-Auto-*` 的文件，构建 20 之后的备份它不会删（风险见第 6 节） |
| 更换 Apple ID | 换成另一个 iCloud 容器，看到的是另一组备份，互不影响 |
| iCloud 空间不足 | 不会因为空间不足去删来源不明的备份；提示用户，并打开「管理 iCloud 备份」 |

## 6. 旧版兼容和剩余风险

- **旧版读新备份**：方案 A 增加的是可选字段，B 的索引文件旧版会忽略，C 不采用。所以构建 17–19 仍然能列出并恢复新版备份（发布前要用旧版实际恢复一次新版备份来确认）。
- **旧版删新备份**：构建 19 只删 `Capiday-Auto-*`。只要构建 20 及以后一直用 `Capiday-Backup-Auto-*`，旧版就删不到新版备份。
- **旧版删旧备份**：**这个新版拦不住。** 只要某台设备还装着构建 19，它每做一次自动备份，就会按旧规则删除旧式 `Capiday-Auto-*` 文件，其中可能包括另一台设备的完整备份。唯一的办法是让所有设备都升级到构建 20 或更新的版本（内测阶段就是让所有测试者升级）。是否接受这个残余风险，由 Founder 决定。

## 7. 对 iCloud 用量和维护的影响

| 阶段 | iCloud 用量 | 维护 |
|---|---|---|
| 构建 20（暂停清理） | 每次手帐有变化就多一份完整备份，最多 20 小时一次。例如手帐 1 GB、每天都在写，一个月大约多 30 GB | 用户在「管理 iCloud 备份」手动删；空间不足时有提示和入口 |
| 第 1 步（只积累证据） | 同上 | 新增的标识要写进存储规范，加单元测试 |
| 第 2 步（按来源清理） | 只清理本次安装自己做的、而且有更新替代的备份。来源不明的文件不会自动减少 | 清理规则写成纯函数，在 Core 里做单元测试，覆盖 CAP-303 的全部测试矩阵 |

## 8. 需要 Founder 决定

> **2026-12-09 更新**：第 3 项已决定（决定 A：全员升级到构建 20，作为内部测试阶段的临时风险控制）。构建 20 只做了第 9 节的「本机备份清单」（决定 B），不是这里的第 1 步。第 1、2、4 项仍等 Founder。

1. 是否批准第 1 步：新增 Installation ID（只在本机）、Journal ID（在 `state` 中，随备份走）、恢复记录，以及 manifest 的可选字段 `origin` 和每次安装各自的索引文件。
2. Quick Start 迁移后 Installation ID 的处理方式（第 5 节），需要真机验证。
3. 构建 19 删除旧式备份的残余风险，是否以「所有测试者升级到构建 20」作为缓解方式（第 6 节）。
4. 在第 2 步之前，是否要给构建 20 加一个用量上限提醒（例如 iCloud 里的 Capiday 备份超过某个大小时，在设置里提示）。

## 9. 构建 20 已实现：本机备份清单（Founder 决定 A、B，2026-12-09）

**范围**：只是 CAP-303 的最小安全修复。**不**改手帐结构、IndexedDB、备份文件格式和 iCloud 目录结构；**不是**第 4 节的完整方案（Installation ID、Journal ID、`origin` 字段、索引文件都没有做）。

### 9.1 做了什么

- **决定 A**：自动备份的文件名改成 `Capiday-Backup-Auto-YYYY-MM-DD-HHMM.capiday`（V10.130 已做）。构建 19 的清理只看 `Capiday-Auto-*`，删不到新名字。
- **决定 B**：每次安装的 App 在本机记一份清单，列出**它自己写的**自动备份，保留规则只用在清单上的文件。
  - **清单**：
    - 存在 App 外壳的 UserDefaults，键名 `CapidayOwnAutoBackups.v1`；
    - 内容：版本、安装标记、当前阶段（epoch），以及每份备份的文件名、`header.json` 里的 backupId、所属阶段和记录时间；
    - 代码：`Packages/LittleDaysCore/.../CapidayOwnBackups.swift`。
  - **安装标记**：
    - 32 字节随机值，存在钥匙串（Keychain）里，访问级别 `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`，不同步（`kSecAttrSynchronizable = false`）；
    - 只是 App 自己的随机值，不用任何设备或硬件标识，也没有用 identifierForVendor。
  - **清理规则**：还是原来的「最新 3 份 + 最近 6 个月每月最新 1 份」，只是现在只用在本次安装、当前阶段、清单上的 `Capiday-Backup-Auto-*` 文件上（`CapidayBackupRetention.toDelete(prefix:)`）。
  - **删除前核对**：读这份文件的 `header.json`（`CapidayBackupHeader.swift`，只读 ZIP 目录和这一项），backupId 必须和清单里记的一样；读不到或不一样就跳过。
  - **什么时候清理**：新备份写完、大小核对一致之后，以及 App 读取 iCloud 状态时（设置、恢复提示）。两种情况都要求清单上最新的一份**已经上传完成**。

### 9.2 九条约束怎么满足

| # | Founder 约束 | 实现 |
|---|---|---|
| 1 | 来源未知的历史备份一律不自动删除 | 只看清单上、当前阶段的文件。旧式 `Capiday-Auto-*`、手动备份、别的设备的、以前安装的，都不在清单上（`add` 只收 `Capiday-Backup-Auto-*`） |
| 2 | 新备份完整写入、上传完成、通过可恢复性检查后才清理 | 页面先读回检查（CAP-302）才交给外壳；外壳写完、核对大小后才记进清单；清单上最新一份没上传完就不清理 |
| 3 | 空、失败、取消、不完整的备份不触发清理 | 空、失败、取消的不会写进文件夹（CAP-257 / CAP-302）。**不完整的**（这台设备上缺照片、视频或声音）会写进文件夹，因为它可能是缺的那些之外唯一的一份；但外壳读文件里的 manifest，`complete` 不是 true 或 `missing` 不为空就**不进清单**（V10.135，独立 QA 发现 V10.134 的这一行写错了：当时不完整的也会进清单，可能挤掉完整的旧备份）。不在清单上，它就是来源未知的，不会被自动删除，也不占「最新 3 份」的位置 |
| 4 | 不删除最后一份已知有效的恢复来源 | 至少保留最新 3 份；清单上最新那份永远不删 |
| 5 | 清单丢失、损坏或无法确认来源时停止清理 | 丢失 / 损坏 / 安装标记不一致 → 换一份空清单（新阶段），原来清单上的文件全部成为「来源未知」，永远不自动删除；读不了钥匙串 → 一份也不删 |
| 6 | 清单和实际文件不一致时不猜 | 文件头的 backupId 不一样，或者文件不在本机（`.icloud` 占位）读不了 → 跳过 |
| 7 | Quick Start、系统恢复、重新安装不能让新设备以为自己拥有旧设备的备份 | 见 9.3 |
| 8 | 恢复旧备份、切换数据来源、重新开始后不沿用清理权限 | 页面在恢复完成、撤销恢复、新装提示里选「开始新的手帐」后，发 `lineage` 给外壳，外壳换新阶段。之前的备份留在清单上，但不再清理。V10.135 起，**换手帐之前**先在本机记下「要换阶段」（`little-days.icloud-lineage-pending`），外壳回复成功才清掉；没清掉时页面启动会再发，**并且不做新的 iCloud 备份**。这样恢复中途闪退、超时或读不了钥匙串，之后的备份也不会算进旧阶段（独立 QA D2）。恢复后来被撤回时多换一次阶段，只会少删，不会多删 |
| 9 | 无法可靠处理时保持全部暂停 | 清单、标记、文件头、上传状态、日期任何一项不确定都是「不删」。`automaticCleanupPaused` 仍然是 true：来源未知的文件永远不删。另外（V10.135，QA D6）：日期读不出的文件不删；按写入顺序最近 3 份清单项一定保留（不受设备时钟影响）；同名只算一次 |

### 9.3 安装标记在各种情况下的行为（约束 7）

来源：
- Apple 开发者文档 `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`：这类项 "do not migrate to a new device"，从别的设备的备份恢复后 "will not be present"；
- 《Restricting keychain item accessibility》：可以恢复到做备份的同一台设备，但从别的设备的备份恢复时不迁移；
- Apple 平台安全指南《Keychain data protection classes》《Keybags for Data Protection》：这类项用设备 UID 派生的密钥包装，换一台设备就用不了。

（2026-12-09 读取，读取方式见 agent.md。）

| 情况 | 清单（UserDefaults） | 安装标记（钥匙串，仅此设备） | 结果 | 依据 |
|---|---|---|---|---|
| App 更新（同一台设备） | 留着 | 留着 | 一致，照常只清理自己的 | 正常行为 |
| 删除 App 后重装 | **随 App 删掉** | 可能还在（Apple 没有文档说明） | 清单是新的、空的；以前的备份都不在上面，不删 | 不依赖钥匙串是否还在 |
| 新设备：Quick Start 设备间传输 | 可能被带过来 | 按文档**不迁移**到新设备 | 新设备生成新标记 → 清单不一致 → 当作别人的，换空清单 | Apple 文档没有直接提到 Quick Start；按「不迁移到新设备」推断，**Pending Physical iPhone Verification** |
| 新设备：从旧机的加密备份（Finder / iCloud）恢复 | 被带过来 | 不迁移 | 同上，当作别人的 | Apple 文档明确写了 |
| 同一台设备：从自己的加密备份恢复 | 恢复成备份时的样子 | 恢复（同一台设备） | 一致。清单只列备份那一刻之前这台设备自己写的文件，之后写的不在上面，不删 | Apple 文档；**真机未验证** |
| 钥匙串读不了（设备刚开机还没解锁等） | — | 读不到 | 一份也不删 | 代码 |

**模拟器能代替的**：用 `xcrun simctl keychain reset` 清空钥匙串，代替「标记没有带过来」；删除重装代替重装。真机上的 Quick Start 和整机恢复，列入真机清单（BETA_RELEASE_PLAN 构建 20 一节、RELEASE_GATE 第 3 节）。

### 9.4 还没有解决的（正式发布前要做）

- 同一个 Apple ID 下还装着构建 19 的设备，仍会按旧规则删除旧式 `Capiday-Auto-*` 文件。缓解是决定 A：全员升级、不降级。
- 来源未知的备份只能手动删，iCloud 用量会增长。
- 换机以后，旧机写的新式备份在新机上是「来源未知」，永远不会被自动清理。这是有意的。
- iCloud 空间满在 iOS 上表现为文件**上传失败**（`ubiquitousItemUploadingError`），不是写入失败。V10.135 起设置里会说「没能上传到 iCloud」，但具体原因要真机确认；「iPhone 存储空间不够」是本机写不进去。两种情况都不删任何备份（上传没完成时规则本来就不清理）。
- 恢复后外壳一直确认不了新阶段时，iCloud 备份会一直不做（独立 QA N1，P3）。更好的做法是照常备份、但这份不进清单；需要 Founder 知悉后再改。
- 完整的来源识别和保留机制（本文第 4 节）要在**正式发布前**完成（Founder 决定 A）。CAP-303 本轮最多标为 **Mitigated — Internal Beta Accepted**，不标 Fully Fixed。

## 10. Founder 决定（2026-12-09，构建 20 发布前）与构建 20 的实际状态

**长期安全原则（Founder）**：*Backup should fail safe. Cleanup should fail closed.* 宁可多占一点存储，也不能错误删除用户的历史回忆。

### 10.1 N1：备份和清理分开（已实现，V10.136）

- 恢复后，如果 App 确认不了新阶段（`lineage` 没有成功回复），**备份照常做、照常上传**。文件名改用 `Capiday-Backup-AutoHold-…`，这个名字不会进本机清单（`isOwnAutoName` 为假），所以既不会被整理，也不算进「保留的最新几份」。
- 换阶段还没确认的时候，页面每次查状态都带 `hold`，外壳**这时什么也不整理**。
- 构建 19 能列出、恢复 `AutoHold` 备份，它的旧规则也删不到这个名字（`tools/mac/cap303b/build19-rule.sh`：26 份里删 0 份新名字）。
- 只有**已上传**的本机完整备份才算进「保留的最新 3 份」：同一条规则还要只按已上传的那几份再算一遍，两次都允许才删。上传中、上传失败的备份永远不能顶替已上传的。
- 失败提示不再说「稍后会再试」，改成实际会发生的事：自动备份大约一天一次，离上一份**成功**的备份满 20 小时后，打开或回到 App 才会再试；想马上再试就点「现在备份」（独立功能 QA-136F D1：手动备份失败后，20 小时内不会自动再试，V10.136 的文字说得不对，V10.137 改正）。

### 10.2 决定 6：安装标记和 Quick Start → 构建 20 暂停自动清理

代码里的实际设置（`LittleDaysICloudBackup.installToken()`）：

- 钥匙串类型：普通密码项（`kSecClassGenericPassword`），service `com.capiday.app.install-token`，account `v1`；
- `kSecAttrAccessible = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`；
- `kSecAttrSynchronizable = false`；
- 值：32 字节随机数（`SecRandomCopyBytes`），只属于 App，不用任何设备或硬件标识。

Apple 官方文档（2026-12-09 由子代理读取；只用 developer.apple.com、support.apple.com 和 Apple 平台安全指南 PDF 2026 年 8 月版）：

| 问题 | Apple 原文要点 | 来源 | 回答得多直接 |
|---|---|---|---|
| 「仅此设备」项会不会迁移到新设备 | 这类项 "do not migrate to a new device"，从别的设备的备份恢复后 "will not be present" | `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`（developer.apple.com/documentation/security/ksecattraccessibleafterfirstunlockthisdeviceonly） | 直接，但只举了「从备份恢复」的例子 |
| 同一台设备 / 别的设备的备份 | 可以恢复到做备份的同一台设备，从别的设备的备份恢复时不迁移 | 《Restricting keychain item accessibility》（…/restricting-keychain-item-accessibility） | 直接 |
| 加密备份（Finder / iCloud 云备份） | 复制出设备时用设备 UID 包装，恢复到别的设备就用不了 | 平台安全指南《Keychain data protection》《Keybags for Data Protection》《Security of iCloud Backup》（support.apple.com/guide/security/…） | 直接 |
| 不同步到 iCloud 钥匙串 | `kSecAttrSynchronizable` 为 false 时不加入、不返回可同步的项；可同步的项不能用 ThisDeviceOnly | `kSecAttrSynchronizable`（…/ksecattrsynchronizable） | 直接 |
| **Quick Start / 设备之间直接传输** | **没有任何官方页面提到 Quick Start 或设备间直接传输和钥匙串项的关系**；Quick Start 的支持文章（support.apple.com/en-us/102659）没有列出传哪些数据，也没提钥匙串 | 平台安全指南全文、support.apple.com | **只有一般性说法**（"do not migrate to a new device"），**没有明确覆盖** |
| 删除 App 再装，钥匙串项还在不在 | 官方文档没有写 | — | **没有文档** |

**结论（按 Founder 决定 6 执行）**：没有足够证据证明构建 20 的安装标记在 Quick Start 时一定不会被带到新设备。所以**构建 20 默认暂停本机清单的自动清理**：`CapidayOwnBackups.automaticCleanupEnabled = false`，外壳调用的 `toDeleteNow` 永远返回空。

- 备份照常做；本机清单照常记录（只记，不用来删），留给以后的构建；
- 自动清理什么也不删，iCloud 里的备份只能由用户在「管理 iCloud 备份」里自己删；
- 规则本身和全部单元测试保留，将来要打开，需要真机证据加上新的产品审批（见 10.3 的 Phase 2）。
- **不靠模拟器推断 Quick Start 的真实行为**：模拟器的「重置钥匙串」只代替「标记没有带过来」，不能证明 Quick Start 会怎样。Quick Start 列入真机清单，标为**未验证**。

### 10.3 决定 5：长期方案只批准方向，第 12 轮分阶段做

- **Phase 1：记录来源**（第 12 轮，CAP-306）：
  - 加可选的来源字段；
  - 每次安装一份独立的索引文件；
  - 保持向后兼容；
  - **不启用**按新索引自动删除；
  - 验证旧版本不会错误处理新索引；
  - 不用硬件标识。
- **Phase 2：按来源自动清理**（CAP-307）：**必须重新提交产品审批**。Phase 1 获批不等于 Phase 2 获批。
- 以后任何自动清理都要**同时**满足：
  - 归属可靠；
  - 完整性验证通过；
  - 有足够多份更新的完整备份；
  - 云端上传完成。
- **来源不明的备份永久禁止自动清理**，只能由用户自己管理。
- 本次**没有**改备份格式。
