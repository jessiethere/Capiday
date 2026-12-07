# CAP-204 · 大媒体备份的内存：压力测试与 Streaming Backup 方案

第 7 轮（2026-12-07）。Founder 批准的范围：代码审查、内存测量、大媒体备份压力测试、原生分段写入 / Streaming Backup 的技术方案、**只用合成数据和隔离环境**做原型验证。**没有替换正式备份，没有改备份格式，没有迁移或改写任何用户数据。** 原型不在 App 里（`prototypes/cap204-streaming-backup/`，不进 `Public/`、不进 iOS 外壳、不进固定链接）。

**环境（如实写）**：Mac（24 GB 内存，649 GB 空闲）上的 iOS 27.2 模拟器「Capiday Memory Check」，里面的 **Mobile Safari**（和 App 用同一个 WebKit），在单独的网址 `http://localhost:8090` 上运行（和 App 的存储完全分开）。媒体是程序生成的伪随机字节，每个 25 MB，标成 `video/mp4`。内存用 Mac 的 `footprint` 每 0.4 秒读一次网页进程（WebContent）和网络进程（Networking）的 `phys_footprint` / `phys_footprint_peak`。**模拟器没有 iPhone 的内存上限（jetsam）**，所以这里不会因为内存被系统结束；下面的数字是「用了多少」，不是「iPhone 会不会结束它」。**没有真机数字。**

## 1. 现在的备份是怎么做的（代码审查）

- 媒体 ≤ 100 MB：`media.backup()` 把每个文件读成 base64 data URL 放进一个 JSON 字符串，再 `new Blob([JSON])`。base64 比原文件大 1/3，字符串和 Blob 各一份。
- 媒体 > 100 MB：`Capiday.buildCapiday()`（`Public/js/capiday-format.mjs`）。`StoreZip` 把**每个文件的字节都留在 `parts` 数组里**，最后 `new Blob(parts)`；接着 `readCapiday(blob)` 把每个文件再读出来算 CRC-32 和 SHA-256；最后用 blob 网址交给外壳的 `WKDownload` 写到临时文件。
- IndexedDB 里的媒体是 `ArrayBuffer`（不是 Blob），所以读出来就在网页进程内存里。
- 结论：峰值 ≈ 全部媒体在网页进程里同时存在一份以上，再加 Blob 在网络进程里的一份。只把「留在 parts 里」改成「Blob 引用」只是把内存搬到网络进程，不解决问题。要真正不占内存，必须**边读边写到磁盘**。

## 2. 原型（只在隔离环境）

`prototypes/cap204-streaming-backup/streaming-capiday.mjs`：

- 写出的文件和 `buildCapiday` **逐字节相同**（同样的 `mimetype`、`header.json`、`state.json`、`media/<id>.<ext>`、`manifest.json`，同样的顺序和字段）。单元测试 `tests/cap204-streaming.test.mjs` 固定 `backupId` 和时间后比较两边的字节：相同；现在的 `readCapiday` 读得出来，每个媒体字节一致。
- 每读一个媒体文件就写进磁盘（Origin Private File System，`createWritable()`），写完就放掉；同一时间内存里最多一个媒体文件。
- `createWritable()` 写的是一个临时副本，`close()` 时才变成正式文件：中途出错、取消或强退，留下的不是一个「看起来完整」的文件。
- 出错时：`abort()` 丢掉临时副本，删掉这个名字，抛出带原因的错误（`space` 空间不够 / `cancelled` 取消 / `write` 其他写入错误 / `too-large` 超过 4 GB）。
- 写完以后用 App 现在的 `readCapiday` 从磁盘读回、检查全部 CRC-32 和 SHA-256，通过了才算备份成功。

**测试中发现的 WebKit 问题（真实）**：在 iOS 27.2 模拟器的 Safari 里，`FileSystemWritableFileStream.write(view)` 会把 typed array **整个底层 ArrayBuffer** 写进去，不管 `byteOffset` / `byteLength`（`harness.mjs` 的 `diag` 步骤：写 4 个字节的 subarray，文件里多出 60 个字节）。第一次跑原型时生成的文件因此被 `readCapiday` 拒绝（`damaged`）——验证这一步起了作用，没有把坏文件当成备份。原型改为：只占底层一部分的 view 先复制一份再写。正式实现必须保留这个处理和写完读回的检查。

## 3. 测量结果（模拟器 Safari，合成媒体）

每一步前都把 Safari 关掉重开，所以峰值是这一步自己的。

| 媒体大小 | 现在的方式：网页进程峰值 | 现在：网络进程峰值 | 现在：用时（做 + 检查） | Streaming：网页进程峰值 | Streaming：网络进程峰值 | Streaming：用时（写 + 读回检查） | 恢复（读 + 写回 IndexedDB 并逐个读回核对）：网页进程峰值 / 用时 |
|---|---|---|---|---|---|---|---|
| 100 MB（4 个） | 476 MB | 261 MB | 0.8 s | 202 MB | 86 MB | 0.6 s | 252 MB / 0.7 s |
| 500 MB（20 个） | **2,686 MB** | 1,012 MB | 3.3 s | 252 MB | 87 MB | 3.0 s | 249 MB / 3.4 s |
| 1 GB（40 个） | **4,444 MB** | 2,013 MB | 6.8 s | 251 MB | 87 MB | 5.8 s | 286 MB / 6.5 s |
| 1.5 GB（60 个） | **网页崩溃**：崩溃前 4,226 MB（补测） | 86 MB | 没做完 | 没测（2 GB 已证明不随大小增长） | | | |
| 2 GB（80 个） | **网页崩溃**（Safari：「A problem repeatedly occurred」）；补测崩溃前 4,525 MB | 88 MB | 没做完 | 251 MB | 87 MB | 11.4 s | 361 MB / 12.2 s |
| 3 GB（120 个） | **网页崩溃**：崩溃前 5,662 MB，Safari 自动重试一次到 3,126 MB 后放弃 | — | 没做完 | 251 MB | 87 MB | 19.6 s | 351 MB / 22.0 s |

- 现在的方式：网页进程峰值约为媒体大小的 **4.4 – 5.4 倍**（加上网络进程，1 GB 媒体时两者合计约 6.4 GB）。和第 6 轮在 App 里测的「760 MB 媒体 → 3.4 GB」同一个量级。
- **即使在没有内存上限的模拟器里，1.5 GB、2 GB 和 3 GB 也让网页进程崩溃了**（1 GB 做完时是 4,444 MB；崩溃都发生在 4.2 – 5.7 GB 之间，所以这台模拟器上的分界在 1 GB 和 1.5 GB 媒体之间）（不是 iPhone 的内存上限，是 WebKit 自己撑不住）。崩溃后备份没有做成；合成媒体没有受影响（崩溃后的 streaming 步骤读到全部 120 个文件，SHA-256 全对）。
- Streaming：网页进程峰值**不随媒体大小增长**（约 250 MB，其中约 180 MB 是空页面 + 一个 25 MB 文件的读入和检查），网络进程约 87 MB。用时和现在差不多或略快。4 GB 以上是格式本身的限制（没有 ZIP64，会明确报 `too-large`，不会写坏）。
- 恢复：`.capiday` 的恢复本来就是一个文件一个文件地从磁盘读（`File.slice`），峰值约 250 – 360 MB，不随大小增长。**恢复不是问题。**

### 3.1 补测

主矩阵里 2 GB 的「现在的方式」那一步卡在崩溃页上，测量脚本当时还没有「90 秒没有新记录就算崩溃」的判断，那一条记录被中断、没有留下峰值。加上判断后补测 2 GB 和 1.5 GB（每次 Safari 重开）：两次都崩溃，Safari 自动重试一次（重试的进程也到 1.4 – 2.1 GB 后崩溃）后显示「A problem repeatedly occurred」。崩溃后紧接着的步骤读到的合成媒体全部完好。

## 4. 八项对比

| 项 | 现在的方式 | Streaming（原型） | 证据 |
|---|---|---|---|
| 峰值内存 | 约媒体大小的 4.4 – 5.4 倍（网页）+ 约 2 倍（网络）；≥ 2 GB 崩溃 | 约 250 MB，不随大小增长 | 第 3 节表 |
| 备份用时 | 1 GB 6.8 s | 1 GB 5.8 s；3 GB 19.6 s | 第 3 节表（模拟器，Mac CPU） |
| 恢复用时 | 恢复走同一个读取器，两种方式做出的文件相同 | 1 GB 6.5 s；3 GB 22.0 s | 第 3 节表 |
| 旧备份兼容 | — | 文件逐字节相同，读取器不改，旧 `.json` / `.capiday` 照常恢复 | `tests/cap204-streaming.test.mjs` |
| 媒体完整 | 写完读回检查 | 写完从磁盘读回，每个 CRC-32 + SHA-256；恢复后每个文件再读回核对 SHA-256 | harness `stream` / `restore`，每个大小都通过 |
| 取消 | 没有取消 | 取消后不留文件（只留下之前那份完整备份） | `abort-*`：每个大小 `cancelled`，目录里只有之前的完整文件 |
| 强退 | 内存里的，什么也不留 | 写到一半关掉 Safari（1 GB、2 GB，开始写 1.5 秒后）：留下 0 字节的同名文件，`readCapiday` 拒绝（`not-capiday`）；下次启动清理 | `killmid-*` / `after-kill-*` |
| 磁盘满 / 写入失败 | 外壳写临时文件时报「空间不够」（已有，V10.67） | 写到 60 MB 时模拟「磁盘满」：报 `space`，临时副本丢掉，名字删掉，之前的完整备份还在 | `full-2000`、`full-3000`；真的写满磁盘这台 Mac 做不到（649 GB 空闲），所以是模拟的 |
| 原子写入（半个文件不会被当成有效备份） | 外壳先写临时文件再存到「文件」 | `createWritable` 的临时副本 + 关闭时才生效 + 读回检查；截断在任何位置的文件读取器都拒绝 | 单元测试「a file cut short anywhere is refused」；`after-kill-*` |

`full-100` / `full-500` / `full-1000` 第一次跑时是测试脚本的问题（WebKit 不允许页面改 `FileSystemWritableFileStream.prototype.write`，报 TypeError），不是原型的结果；改成原型自带的测试开关后重跑 2 GB、3 GB。

## 5. 级别重新评估

**CAP-204：P1（确认，不再是「候选」）。** 理由：

- 1 GB 媒体时网页进程用到约 4.4 GB、网络进程约 2 GB；2 GB 以上即使在没有内存上限的模拟器里也崩溃。iPhone 给网页进程的内存远小于这个（具体上限因机型而异，**没有在真机上测**），所以有几百 MB 媒体的用户在真机上很可能做不成备份。
- **不是 P0**：备份只读不写，崩溃不会改动手帐（第 6 轮已验证；本轮崩溃后合成媒体全部完好）。但「做不成备份」直接影响数据安全，而备份正是 Founder 要求每个测试者先做的事。
- 恢复不受影响。

## 6. 正式实现方案（需要 Founder 批准后才做）

**推荐：原生分段写入（iOS App） + OPFS Streaming（网页 / 固定链接）**，两者写出同一种 `.capiday` 1.0，不改格式。

1. **iOS App**：网页一个文件一个文件地从 IndexedDB 读出媒体，算好 CRC-32 和 SHA-256，按 4 MB 一段通过 `WKScriptMessageHandler` 交给 Swift；Swift 用 `FileHandle` 追加写到 `tmp/capiday-backup/<id>.partial`。
   - 开始前用 `volumeAvailableCapacityForImportantUsage` 检查空间，不够就直接说明，不开始。
   - 全部写完：`synchronize()` → 从磁盘读回检查（可以在 Swift 里按段读）→ 改名为 `.capiday`（同一目录内 rename 是原子的）→ 再交给「存到文件」面板（现有 V10.67 流程）。
   - 失败、取消、空间不够：删掉 `.partial`；App 启动时清理留下的 `.partial`。
   - 为什么不直接用 OPFS：App 最低支持 iOS 17.0，`createWritable` 在较早的 iOS 版本的 WKWebView 里不一定有（本轮只在 iOS 27.2 模拟器上验证过）；原生写入不依赖 WebKit 版本，也不需要再把 OPFS 文件交给 `WKDownload`（那一步会不会再读进内存，没有测过）。
2. **网页 / 固定链接**：有 `createWritable` 时用原型的方式；没有时保持现在的方式（≤ 某个大小）并提示用 App 备份。
3. **保持不变**：备份格式、读取器、恢复流程、存储键、媒体存储方式。不迁移任何数据。
4. **要补的测试**：逐字节相同（已有）、取消 / 强退 / 空间不够、WebKit subarray 问题的回归、模拟器 1 / 2 / 3 GB 峰值、**真机**（至少一台内存最小的支持机型）500 MB 和 1 GB。

风险：外壳和网页之间多一条消息通道（要限制每段大小、校验顺序）；第一次做完后旧版 App 也能读（格式不变）。工作量估计：外壳约 150 行 Swift + 网页约 150 行 + 测试。

## 7. 复现

```bash
python3 prototypes/cap204-streaming-backup/serve.py 8090     # 单独的网址，只读地提供仓库文件
# 在模拟器 Safari 打开：
# http://localhost:8090/prototypes/cap204-streaming-backup/harness.html?step=seed&mb=1000
#   step = seed | current | stream | restore | abort | full | after | list | clean | diag
```

结果写在 `serve.py` 旁边的 `results.jsonl`（或 `CAP204_LOG` 指定的文件；本轮在 scratchpad，不进仓库）。模拟器驱动和内存采样脚本在本轮的 scratchpad（`cap204-sim.py`），只用 `xcrun simctl openurl / terminate` 和 `footprint`。

## 8. 第 8 轮 · 正式实现（2026-12-07，V10.120 / 0.3.0 (17)）

Founder 批准：iOS 外壳原生分段写入、临时文件、写完校验、校验后原子改名、失败 / 取消 / 中断后安全清理。下面的数字**全部是正式代码在模拟器上新测的**（不是第 7 轮原型的数字）。**没有任何 iPhone 真机结果**：CAP-204 保持 P1，状态 Pending Physical iPhone Verification。

### 8.1 怎么做的

| 步骤 | 在哪 | 做什么 |
|---|---|---|
| 拍快照 | `app.js` `streamCapidayBackup` | 开始时**一次**取下手帐 + 没写完的写一句草稿 + 隐私设置（`backupState()`，深拷贝）；之后再编辑不影响这份备份。快照里提到的媒体 id 被「扣住」（`media.holdForBackup`）：备份进行时删除它们（丢弃回忆书、取消导入）会**等备份结束**才执行；没被提到的照常删。媒体记录按 id 只写一次、不改写（put-once），所以扣住 = 内容不变。 |
| 写 | `capiday-format.mjs` `writeCapiday` → `backup-stream.mjs` `openNativeSink` | 和以前同一个 `.capiday` 1.0（stored ZIP，`buildCapiday` 现在就是 `writeCapiday` + 内存 sink，逐字节相同）。一片一片交出；sink 攒成 4 MB 一段，每段是**自己独占 buffer 的 Uint8Array**（`ownBytes` / `slice`，处理 WebKit subarray 把整个 buffer 写出去的问题），base64（`Uint8Array.toBase64`，没有时用 FileReader）后经 `capidayBackupStream`（`WKScriptMessageHandlerWithReply`）交给外壳，**等外壳回答写进磁盘后才发下一段**——任何时候最多一段在路上。 |
| 落盘 | `LittleDaysBackupStream.swift` → LittleDaysCore `CapidayBackupWriter` | 开始前检查空间（预计大小 + 64 MB，`volumeAvailableCapacityForImportantUsage`），不够直接说，不开始。每段按序号追加到 `tmp/capiday-backup/<名字>.partial`（自动备份：`tmp/capiday-auto/`）；序号不对、大小不对、名字不合规都拒绝。 |
| 校验 | `CapidayBackupCheck.verify` | `synchronize` + 关闭后**从磁盘重新读一遍**（每次 1 MB，`autoreleasepool`）：结尾目录必须在最后 22 字节；中央目录和每个本地头的每个字段（版本、标志、时间、大小、名字长度、额外字段、注释、属性）；条目从 0 开始首尾相接、`mimetype` 在第一个；每个条目 CRC-32（zlib）；`state.json` 和每个媒体的 SHA-256（CryptoKit）对上 manifest；header 和 manifest 的 backupId 一致；媒体数对上。单元测试把一个合成备份**在每个字节处截断（10,108 种）和每个字节翻转一位（10,109 种）**，全部被拒。 |
| 改名 | `CapidayBackupWriter.finish` | 只有校验通过，`.partial` 才在同一目录里改成真正的名字（原子）；校验不过就删掉，回答 `verify`。 |
| 交出 | `handOn` | 手动：现有的「存到文件」面板（`offerBackup`，和以前一样的确认与结果文字）；自动：`LittleDaysICloudBackup.save`（先复制成隐藏的 `.名字.partial`，成功才替换；复制中断时这个隐藏文件现在也删掉）。 |
| 清理 | `clearLeftovers` / `abandon` / 看门狗 | App 启动时删掉两个临时目录里的 `.partial` 和没交出去的临时副本（只在 App 自己的 `tmp/` 里，用户存好的备份不在这里）；网页进程结束时丢弃正在写的；2 分钟没收到新的一段也丢弃。 |
| 一次一个 | 页面 `backupRunning` + `manualBackupBusy`，外壳 `busy` | 再点「备份」或自动备份正好开始：不会开第二个。 |
| 不悄悄退回旧办法 | `runStreamedBackup` | App 说不行（空间、写入、校验、忙）就照实告诉用户并说明手帐没有改动；**不会**改用把整份文件放在内存里的旧办法。浏览器 / 固定链接没有这个外壳，仍用原来的方式。 |

**哪些备份走分段写入**：iPhone App 里媒体超过 **32 MiB** 的手动备份，以及**所有**自动（iCloud）备份。原来的分界是 100 MiB（以下用 JSON），但本轮实测 100 MB 媒体时 JSON 方式网页进程峰值约 **1.1 GB**（构建 16：1089 MB；构建 17 改分界前：1036 / 1136 MB），对内存小的 iPhone 已有风险，所以 App 里从 32 MiB 起也分段写。32 MiB 以下仍是 JSON（小、快、旧版也能读）。两种格式所有现有版本都能恢复。

**格式不变**：同样输入（固定 backupId 和时间）下，构建 16 的 `buildCapiday` 和本轮的写法**逐字节相同**；构建 16 的读取器读本轮做的 1 GB 备份：40 / 40 个媒体、全部 CRC 和 SHA-256 通过（2.5 秒）；本轮读取器读构建 16 做的备份：完整、草稿和隐私设置都在（node，合成数据）。

### 8.2 恢复：本轮发现并修好的问题（从 iCloud 自动备份恢复）

测正式实现时同时测了恢复，发现**原来从 iCloud 恢复要把整个备份文件读进网页**（`fetch` → `response.blob()`，外壳一次把整个文件推给网页），网页进程峰值约为文件大小的 **2 倍**（3 GB 备份时 6.1 GB）。模拟器没有内存上限所以都成功了，但在 iPhone 上 1 GB 左右的备份很可能恢复到一半网页进程就被结束（恢复中断时有日志和快照，手帐会回到恢复前，**不会损坏**；但备份恢复不了）。这是**已有的问题**（第 7 轮及以前都这样），本轮一起修：

- 外壳的 `littledays://app/__icloud/<名字>` 现在支持 `Range: bytes=a-b`（每次最多 32 MB，`CapidayByteRange.parse`，有单元测试），从磁盘只读那一段，回答 206。
- 页面用 `RangeFile`（`backup-stream.mjs`）代替整份 Blob：恢复只用到 `size` / `slice` / `arrayBuffer` / `text`，每次读 8 MB，长度不对就报错（不会猜）。读取器、校验和恢复流程完全不变。
- 准备恢复的那个 iCloud 文件在本次 App 运行期间**不会被自动备份的清理删掉**（以前整份在内存里不需要；现在是边读边用）。

### 8.3 实测（iOS 27.2 模拟器 · iPhone 17 Pro 设备类型 · Debug 构建 · 合成 25 MB「视频」）

方法：专用模拟器（"Capiday R8 Bench B17" / "… B16"），每个大小都重装 App、播种合成数据，`-LittleDaysCheck` 在 App 里点同样的按钮（备份我的手帐 → 开始；现在备份；从 iCloud 恢复 → 选 → 继续 → 确认）；宿主 `footprint` 每 0.4 秒量 App 进程、WebContent、Networking 的 `phys_footprint`（峰值取 `phys_footprint_peak`）。iCloud 用 DEBUG 参数 `-CapidayFakeICloud` 换成 Mac 上的文件夹；手动备份用 `-CapidayBenchKeep` 把校验过的文件移到 Mac 文件夹（代替「存到文件」面板，只在 Debug 构建里有）。空闲基线：WebContent 173 – 180 MB、App 27 MB、Networking 85 MB。

**手动备份（峰值 MB；构建 16 = 旧办法）**

| 媒体 | 构建 16 WebContent / Networking | 构建 17 WebContent / App / Networking | 构建 17 用时 | 输出 |
|---|---|---|---|---|
| 100 MB | 1089 / 304（JSON） | 1036 – 1136 / 27 / 277 – 302（JSON，改 32 MiB 分界前；改后见 8.4） | 0.5 s | — |
| 500 MB | 2110 / 1011 | 449 – 582 / 40 / 86 – 105 | 2.3 – 2.4 s | 524,313,780 B（校验通过） |
| 1 GB | 3648 / 2012 | 425 – 582 / 40 / 110 – 112 | 4.5 s | 1,048,625,421 B |
| 1.5 GB | **网页进程崩溃**（2916） | 450 – 525 / 40 / 111 – 135 | 6.8 – 8.1 s | 1,572,937,061 B |
| 2 GB | **崩溃**（4510） | 451 / 40 / 101 – 103 | 8.7 – 9.3 s | 2,097,248,701 B |
| 3 GB | **崩溃**（4911） | 508 – 550 / 40 – 42 / 88 – 111 | 13.8 – 15.2 s | 3,145,872,085 B |

**自动（iCloud）备份**：构建 17 WebContent 304 – 650、App 40 – 43、Networking 86 – 131；100 MB 0.6 s … 3 GB 13.8 – 14.5 s；全部「已保存」。

**从 iCloud 恢复（含预览和逐个文件写回、每个文件 SHA-256 对照播种时记下的值）**

| 备份 | 修前 WebContent / Networking | 修后 WebContent / App / Networking | 修后用时（预览） | 核对 |
|---|---|---|---|---|
| 100 MB | 350 / 195 | 300 / 40 / 84 | 0.6 s（0.3） | 4 / 4 |
| 500 MB | 1137 / 588 | 308 / 40 / 85 | 2.5 s（1.5） | 20 / 20 |
| 1 GB | 2112 / 1091 | 326 / 40 / 85 | 4.6 s（3.0） | 40 / 40 |
| 1.5 GB | 3095 / 1589 | 318 / 40 / 85 | 6.6 s（4.4） | 60 / 60 |
| 2 GB | 4078 / 2120 | 324 / 40 / 85 | 9.0 s（5.9） | 80 / 80 |
| 3 GB | 6137 / 3105 | 376 / 42 / 112 | 16.6 s（10.1） | 120 / 120 |

「整体内存压力」：同一时刻三个进程加起来的最大值，构建 17 备份 507 – 738 MB、恢复（修后）335 – 474 MB；构建 16 备份 1 GB 时 2973 MB。模拟器用的是 Mac 的内存，**不代表 iPhone 的上限**；用时也是 Mac 的磁盘速度。

**没测到的**：从「文件」里选备份恢复（系统文件面板无法在无界面脚本里操作；那里拿到的是磁盘上的文件，读取器按段 `slice`，预计不会整份读入，**未实测**）；真机。

### 8.4 100 MB 一档改为也分段写（32 MiB 分界）

实测发现：媒体 ≤ 100 MiB 时手动备份仍走旧的「整份放进内存」路径（Files 面板前先做完整个文件），100 MB 时 WebContent 到 1036 – 1136 MB。在 iOS 外壳里改成：媒体超过 32 MiB（`STREAM_FROM`）就分段写。改后 100 MB：WebContent 327、App 40，0.5 s。网页版（在线链接、localhost）没有原生写入，仍是旧办法，只适合小手帐。

### 8.5 故障测试（构建 17，模拟器，1 GB 合成手帐，`faults.sh`）

| 情况 | 怎么做 | 结果 | 留下的文件 |
|---|---|---|---|
| 正常 | 备份我的手帐 → 开始 | 已保存；写 3.7 s、校验 0.5 s | 只有校验通过的 `.capiday` |
| 取消 | 1.5 s 时点「停下」（7 / 40 个文件，175 MB） | 「已停止」，文字说明这份没有当成备份 | 无 `.partial` |
| 强制退出 | 写到 13 / 40 时结束 App 进程 | 下次打开日志「leftovers cleared: 1 unfinished」 | 退出时有 390,070,272 B 的 `.partial`；下次打开清掉；**从未被当成备份** |
| 磁盘不够 | `-CapidayBackupFailAfterMB 200` | 「空间不够」的说明 | 无 |
| 写入失败 | `-CapidayBackupFailWriteAt N` | streamFailed 的说明 | 无 |
| 校验失败 | `-CapidayBackupCorrupt YES`（写完改坏一个字节） | 日志「backup not kept: verify(crc media/…)」；verifyFailed 的说明 | 无（不改名、删掉 `.partial`） |
| 连点 | 连点两次「开始」 | 只保存一份 | 一份 |
| 备份时继续编辑 | 自动备份进行中加一页 | 备份里 40 页（开始那一刻的快照，完整、40 个媒体）；手帐现在 41 页 | 一份完整的备份 |
| 自动备份磁盘不够 | 同上 FailAfterMB | 失败「space」；**iCloud 里原来那份备份还在** | 原来的备份 |

失败后**都不会**改走旧的整份内存方式（`v228-browser` D 部分在浏览器里也检查：失败后没有大 Blob、没有下载）。

### 8.6 一致性机制（备份时继续编辑）

- 开始时取一次快照（`backupState()`：书、页、草稿、设置都在这一刻定下）。
- 快照里引用的媒体在备份期间不会被删除：`media.holdForBackup` 把清理推迟到备份结束（`tests/r8-backup-stream` 有一项专门测）。
- 同一时间只跑一份备份（手动和自动共用一把锁），连点不会写两份。
- 结果：备份是「开始那一刻」的完整手帐；之后的修改进下一次备份。不会出现页和媒体对不上的备份。

### 8.7 格式兼容（Node，`compat.mjs`，构建 16 和 17 的代码对照）

- 相同 `backupId` 时，构建 16 和 17 的 `buildCapiday` 写出的文件**逐字节相同**（格式没有改）。
- 构建 17 能读构建 16 的文件（含草稿、设置）；构建 16 能读构建 17 的文件。
- 构建 16 的读取器读构建 17 写的 1 GB 文件：40 / 40 个媒体、完整，2.5 s。
- 照片、视频、录音、草稿、页面顺序、设置：合成手帐里都有，恢复后逐项对照（SHA-256 和字段）。

### 8.8 仍是 P1 的原因

正式实现已完成，模拟器和浏览器数据都好；**没有 iPhone 真机数据**（WebContent 在 iPhone 上的上限比 Mac 低得多）。状态：**Fixed · Simulator Tested · Pending Physical iPhone Verification**。独立 QA（QA-K）结果见 BUG_BACKLOG 第 8 轮。
