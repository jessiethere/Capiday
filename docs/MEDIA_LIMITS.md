# Capiday 媒体容量规范（CAP-302，2026-12-08）

> 状态：**审查完成；共享限制定义（第 3 节）在实现中**。每完成一项就在这里更新，不提前写成「已解决」。
> 依据：Founder 2026-12-08 批准修复 CAP-302（P0，构建 20 Release Blocker）。不改备份格式，不降低已有数据的恢复兼容性。

## 0. 单位

- 代码里所有「MB」都是 **MiB**（`n * 1024 * 1024` 字节）。App 文案里写的「MB」也按 MiB 计算。
- 本文写「200 MiB」= **209,715,200 字节**；「50 MiB」= 52,428,800 字节。
- 导入时的判断都是 `size > 上限 → 拒绝`，所以**正好等于上限的文件会被接受**。恢复时用同样的写法，边界一致。

## 1. 现状盘点（改动前）

### 1.1 导入、录制与存储：App 合法接受的最大单个文件

各入口的上限在构建 17（d3aec1d）、18（c7380be）、19（bbec419）和 bb52f4d 里**数值完全相同**。

| 入口 | 位置（bb52f4d） | 常量 / 判断 | 单个文件上限 |
|---|---|---|---|
| 普通照片（相册、拍照、工作室、首页） | `Public/app.js` `imageBlob` | `file.size > 20 * 1024 * 1024` | 原图 20 MiB。存的是重新编码的 JPEG，比原图小 |
| 工作室导入视频 | `Public/app.js` `IMPORT_LIMIT.video` | `50`（× 1024 × 1024） | **50 MiB** |
| 工作室导入音频 | `Public/app.js` `IMPORT_LIMIT.audio` | `20`（× 1024 × 1024） | 20 MiB |
| 工作室录音 | `Public/app.js` `saveVoice` | `> 20 * 1024 * 1024` | 20 MiB |
| 今日灵感 / 随手写录音 | `Public/app.js` 随手写保存 | `> 20 * 1024 * 1024` | 20 MiB |
| 回忆书 / 故事录音 | `Public/js/story-recorder.mjs` `MAX_BYTES` | 超过 60 MiB 时停止录音，保存时不再检查 | 约 60 MiB（最后一段可能略超） |
| **多日导入的视频（新手帐、加进已有手帐）** | `Public/app.js` `MEMORY_VIDEO_MB` | `200`（× 1024 × 1024） | **200 MiB** |
| 实况照片的动态部分 | `Public/app.js` `storeLiveMotion` | **没有上限** | 实际是几秒的短片（通常几 MB） |
| 本地存储（IndexedDB `little-days-media`） | `Public/js/media.mjs` `put` | 没有单独上限；整个文件读成一个 ArrayBuffer 再写入 | 跟着入口走 |

### 1.2 备份

| 环节 | 位置 | 限制 |
|---|---|---|
| JSON 备份（`.json`，base64） | `media.mjs` `MAX_BACKUP_MEDIA_BYTES`、`app.js` `MAX_BACKUP_MEDIA` | 媒体合计 100 MiB；整份文件不超过 150 MiB 才给出 |
| `.capiday`（浏览器 / 在线链接，内存里拼成一个文件） | `capiday-format.mjs` `buildCapiday` | 只受 ZIP32 限制（4 GiB、65,535 个条目） |
| `.capiday`（iPhone App，分段写到磁盘） | `backup-stream.mjs` `PIECE` = 4 MiB；Swift `CapidayBackupFile` | 媒体超过 32 MiB（`STREAM_FROM`）就走这条路；写完后 Swift 逐个检查 CRC-32 和 SHA-256；剩余空间要多留 64 MiB |
| iCloud 自动备份 | `LittleDaysICloudBackup.swift` | 与上一行相同的文件，复制到 iCloud Drive |
| 「文件」App 导出 | 同一个 `.capiday` / `.json` | 同上 |
| 备份文件数 | `media.mjs` `MAX_BACKUP_FILES` | 2000 |
| **单个文件** | — | **备份时没有单个文件上限** |

### 1.3 恢复

| 环节 | 位置 | 限制 |
|---|---|---|
| JSON 备份整份大小 | `restore-safety.mjs` `MAX_RESTORE_FILE_BYTES` | 150 MiB |
| `.capiday` 整份大小 | `checkRestoreFile` | 没有上限（按需分段读取） |
| 文件数 | `restore-safety.mjs` `MAX_RESTORE_FILES` | 2000 |
| **单个媒体文件** | `restore-safety.mjs` `MAX_RESTORE_MEDIA_BYTES` | **50 MiB** ← CAP-302 |
| 单个媒体文件（旧 `media.restore`） | `media.mjs` `restore` | **50 MiB**（硬写的数字） |
| 文件类型 | `restore-safety.mjs` `DATA_URL` / `BLOB_MIME`；`capiday-format.mjs` `MEDIA_MIME` | image/jpeg、png、webp、gif、heic、heif；audio/*；video/* |
| 路径 | `capiday-format.mjs` `SAFE_PATH` | 只接受固定的几个名字和 `media/<id>.<ext>` |
| 解压 | `.capiday` 只用「stored」（不压缩），压缩大小必须等于原始大小 | 没有解压炸弹的风险 |
| Swift 范围读取 | `CapidayBackupFile.parse` | 每次最多 32 MiB（每段只是一个读取窗口，不是文件上限） |

### 1.4 不一致的地方

1. **CAP-302**：多日导入接受最大 200 MiB 的视频；备份时照常写进去（没有单个文件上限）；恢复时超过 50 MiB 的文件让**整份备份**无法恢复（`media-too-large`）。
2. 同样会出问题的还有：工作室导入时正好 50 MiB 的视频（恢复按 `>` 判断，所以可以，边界一致）；**故事录音最多约 60 MiB → 超过 50 MiB 也无法恢复**；实况照片没有上限。
3. JSON 备份媒体合计最多 100 MiB，里面单个 51–99 MiB 的视频同样无法恢复。
4. 「备份成功」只看文件是否写完（iPhone 上还会检查 CRC 和 SHA-256），**没有检查是否符合恢复规则**。所以一份恢复不了的备份也显示「备份成功」，还会参与 iCloud 自动清理（CAP-303）。
5. 每个限制都由各个模块自己写数字，没有一处统一定义，也没有测试检查「导入能接受的 ≤ 恢复能接受的」。

### 1.5 内存（大文件路径）

一次只处理一个文件，但**每个文件都整个读进内存**：

- 导入时：`media.put` 把整个文件读成 ArrayBuffer。
- 写备份时：`writeCapiday` 读整个文件，算 SHA-256。
- 恢复前检查时：`readCapiday(verify)` 读整个文件，算 CRC 和 SHA-256。
- 恢复写入时：读整个文件，算 SHA-256；`putRestored` 写入，然后读回比对。

对 200 MiB 的文件，恢复时一个文件会同时占用 2–3 份 200 MiB。修复时要把「检查」改成分段计算，不再整份读入。

## 2. 原则（Founder 2026-12-08）

- App 合法接受的任何用户数据，都必须能完整备份和恢复。
- 只有通过恢复规则检查的备份才算成功的备份。
- 提高恢复上限不等于取消检查：完整性（CRC-32、SHA-256）、路径、类型、数量、总量、分段读写、内存保护、原子恢复都保留。

## 3. 共享定义（已实现，V10.130）

`Public/js/media-limits.mjs` 是所有数值的唯一来源（单位一律 MiB，`size > 上限` 才拒绝，恰好等于上限可以接受）：

| 常量 | 值 | 用在哪里 |
|---|---|---|
| `IMPORT_MIB`（media-limits.mjs:13） | 照片原图 20、工作室视频 50、工作室音频 20、录音 20、故事录音 60、多日导入视频 200、实况动态 200 | app.js 21183 照片、21677 工作室、11462 / 21933 录音、22641 多日导入、19267 实况动态（以前没有上限，现在 200）、story-recorder.mjs 故事录音 |
| `MAX_ACCEPTED_MEDIA_BYTES`（:23） | `IMPORT_MIB` 的最大值 = 200 MiB = 209,715,200 字节 | — |
| `HISTORIC_ACCEPTED_MEDIA_BYTES`（:25） | 200 MiB：构建 17–19 实际接受过的最大单个文件 | 恢复上限不得低于它，旧备份永远能恢复 |
| `MAX_RESTORE_MEDIA_BYTES`（:28） | 上面两者的最大值 = 200 MiB（以前 50 MiB） | restore-safety.mjs:22、media.mjs 恢复写入 |
| `MAX_MEDIA_FILES`（:29） | 2000 | 恢复、备份 |
| `MAX_RESTORE_JSON_BYTES`（:30） | 150 MiB | 旧格式 JSON 备份文件 |
| `MAX_JSON_BACKUP_MEDIA_BYTES`（:32） | 100 MiB | 超过就改写 `.capiday`（app.js 3450） |
| `HASH_PIECE`（:35） | 8 MiB | 分段计算 CRC-32 / SHA-256 |

**没有改的**：备份格式（`.capiday` 1.0，manifest 只是在每个媒体记录里多带上已经有的 `sha256`，旧版读的时候忽略）、导入上限（其他 50 MB 的入口保持不变）、存储键。

## 4. 修复（V10.130）

1. **恢复上限**：单个文件 50 → 200 MiB（共享值）。超过 200 MiB 的仍然拒绝，并说明原因：「超过 200 MB（开铺手帐能导入的最大文件）」。
   - **实况照片的动态部分**（2026-12-09 补记，PM 检查点 1）：构建 19 及以前收这一部分时没有上限，现在上限 200 MiB，和恢复上限一致。旧备份里如果有一段超过 200 MiB 的实况动态，恢复时仍会被拒绝。可以接受的理由：
     - 实际的实况动态只有几秒，通常几 MiB；
     - 以前的恢复上限是 50 MiB，这样的文件在任何版本里都从来没能恢复过，所以没有变差。
     - 没有找到能产生超过 200 MiB 实况动态的真实路径（系统相册导出的实况视频是几秒的短片）。
2. **备份成功前先过恢复检查**：`writeCapiday` / `buildCapiday` 的 `check` 选项用的就是恢复时的规则（`restore-safety.mjs` `manifestProblem`，36 行）。不通过时，manifest 写入前就停下，报 `not-restorable`，不会留下「看起来成功但恢复不了」的文件。JSON 备份在保存前跑一遍 `analyzeBackup`（app.js 3545）。三个写备份的入口（手动 `.capiday`、iCloud、存到文件）都传了这个检查。
3. **不整份读入内存的检查**：`.capiday` 读取时的检查改用 `checksumsOf`（capiday-format.mjs:234），每次 8 MiB 计算 CRC-32 和 SHA-256（`sha256-stream.mjs`，结果和 WebCrypto 一致）。iOS 上 32 MiB 以上的备份仍然由 Swift 流式写入和读回。
4. **恢复写入时再核对一次**：写进 IndexedDB 的字节的 SHA-256 必须等于 manifest 里记录的值，否则整次恢复失败，手帐保持原样（app.js 恢复第 2 步）。
5. **剩余的内存占用（如实记录）**：IndexedDB 里每个媒体是一个完整的 ArrayBuffer，写入时必须先有整份字节，所以「恢复写入」一次占用一个文件的大小（200 MiB 的文件占约 200 MiB）。检查阶段不再整份读入。要彻底去掉这一份，需要改媒体存储结构（分块存储），本轮不做。

## 5. 测试

| 层 | 内容 | 结果 |
|---|---|---|
| Unit | `Tests/media-limits.test.mjs`：单位、每个导入上限 ≤ 恢复上限、49 / 50 / 51 / 80 / 199 / 200 MiB 可以恢复、200 MiB + 1 字节拒绝、`manifestProblem`、分段 SHA-256 与 WebCrypto 一致、分段 CRC、51 MiB `.capiday` 往返、不能恢复的备份不会写完、大视频里改一个字节会被发现 | 10/10 |
| Browser（Chromium） | `Tests/cap302-browser.cjs`：用 App 自己的按钮，多日导入 → 备份 → 新手机恢复 → 每个视频 SHA-256 与源文件一致 → 能播放；页面和顺序一致 | 见第 6 节 |
| Simulator | `tools/mac/cap302-303/run.sh`：专用模拟器，Debug 构建，App 自己的 iCloud 备份（Swift 流式）→ 删除 App 重装 → 从 iCloud 恢复 | 见第 6 节 |
| 真机 | — | **Pending Physical iPhone Verification** |

合成视频在测试时用 `tools/mac/make-synthetic-video.swift` 生成（噪声画面 H.264，用 `free` box 补到精确字节数），不提交到仓库。

## 6. 结果（2026-12-08，全部是开发者自测：Developer Tested）

### 6.1 Browser（Chromium，Mac 上的 Chrome，模拟 iPhone；`Tests/cap302-browser.cjs`）

每个手机是一个新的、磁盘上的浏览器资料夹（Playwright 默认的内存资料夹配额太小，存 199 MiB 视频时 IndexedDB 报 UnknownError，构建 19 一样，不代表手机）。时间和内存是同一台 Mac 上的一次结果；内存是所有 Chrome 进程的 RSS 之和（含空闲基线约 0.9 – 1.0 GiB），只作对比。

| 用例 | 路径 | 备份文件 | 导入 / 备份 / 恢复 | 峰值内存 | 结果 |
|---|---|---|---|---|---|
| N 49 + 50 MiB | 多日导入新手帐 → 备份 → 新手机恢复 | JSON 132.5 MiB | 1.2 / 0.8 / 3.5 s | 2.1 GiB | 页面、顺序、SHA-256、播放都一致 |
| N51 51 MiB | 同上 | JSON 68.2 MiB | 1.6 / 0.4 / 2.3 s | 1.7 GiB | 一致（构建 19 会拒绝恢复） |
| A80 80 MiB | 导入到已有手帐 | JSON 106.9 MiB | 1.4 / 0.6 / 2.8 s | 1.9 GiB | 一致 |
| N199 199 MiB | 多日导入新手帐 | `.capiday` 199.2 MiB | 2.0 / 2.4 / 3.3 s | 2.0 GiB | 一致 |
| N200 正好 200 MiB | 同上 | `.capiday` 200.2 MiB | 1.2 / 2.2 / 3.3 s | 2.2 GiB | 一致 |
| OLD | **构建 19（8093）自己的多日导入**做的 80 MiB 备份，在本版本恢复 | JSON 106.9 MiB | 恢复 2.9 s | — | 一致 |
| MULTI 80 + 199 + 200 MiB | 一本手帐里三个大视频 | `.capiday` 479.5 MiB | 2.0 / 4.9 / 5.4 s | 2.6 GiB | 一致，三个都能播放 |
| OVER 200 MiB + 1 字节 | 和一个 2 MiB 视频一起选 | — | — | — | 超限的不收，2 MiB 的收下 |
| BAD | 199 MiB 备份里改一个字节 | — | — | — | 恢复前就拒绝（`checksum`），手帐不变 |

合计：两次运行 35 + 11 = **46 项通过，0 失败**（中间几次失败已查清：测试本身的等待写错、同一台 Mac 上同时跑两个模拟器时超时、Chromium 内存限制，见下）。

**浏览器限制（只影响在线链接）**：Chromium 在内存紧张时读不了很大的内存 Blob（约 480 MiB 的 `.capiday` 写完后回读校验时报 `NotReadableError`，App 显示「备份没有完成」，手帐不变）。单独复现：同一个 Chrome 里任何构建都一样，和 V10.130 无关；内存空闲时同样的备份可以完成。iPhone 上 32 MiB 以上的备份由 Swift 分段写盘，不走这条路。

### 6.2 Simulator（iPhone 17 · iOS 27.2 · Debug · 专用新模拟器，用完删除；`tools/mac/cap302-303/run.sh`）

| 步骤 | 199 MiB | 200 MiB（209,715,200 字节） |
|---|---|---|
| 合成视频放进 App 的媒体库（App 自己的 `MediaStore`，有一页用到它） | SHA-256 一致 | SHA-256 一致 |
| App 自己的「现在备份到 iCloud」（Swift 分段写入、校验） | 3.4 s，`Capiday-Backup-Auto-…`，208,669,937 字节 | 2.3 s，209,718,513 字节 |
| 在 Mac 上用恢复规则读这个文件 | 通过，视频 SHA-256 = 源文件 | 通过，SHA-256 = 源文件 |
| 删除 App、重装（相当于新手机），从提示「恢复已有手帐」 | 检查 6.0 s，通过 | 检查 3.3 s，写入 1.5 s，「恢复完成」 |
| 恢复后：页面、视频逐字节、播放 | 1 页、SHA-256 一致、1280×720 能播放 | 1 页、SHA-256 一致、1280×720 能播放 |
| 模拟器峰值内存（App + WebKit 进程 RSS） | 约 1.5 – 2.0 GiB | 约 1.8 – 2.0 GiB |

峰值内存包括测试脚本自己把整份视频读进页面（放进媒体库那一步），不全是 App 的备份或恢复。真机的内存上限更低，**Pending Physical iPhone Verification**（冒烟测试第 11 项、DEVICE_MIGRATION §11 T6）。

### 6.3 没有做的

- 「文件」App 导出 `.capiday` 在模拟器上没有单独跑（和 iCloud 用的是同一个 Swift 分段写入；文件面板需要人点）。
- 取消、空间不足：单元和浏览器测试覆盖了「不写完」的规则，没有在模拟器上制造真的空间不足。
- 真机：全部 Pending。
