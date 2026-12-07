import Foundation
import LittleDaysCore
import WebKit

/// CAP-204 · Round 8 · A large backup (`.capiday`) written to disk in pieces.
///
/// The page (Public/js/backup-stream.mjs) sends the file in blocks of 4 MB
/// through `capidayBackupStream` messages and waits for each answer, so only
/// one block is ever on its way. Here every block is appended to
/// `tmp/capiday-backup/<name>.partial` (automatic iCloud backups:
/// `tmp/capiday-auto/`). On "finish" the file is flushed, read back from disk
/// and checked (LittleDaysCore · CapidayBackupCheck), and only then renamed to
/// its real name and handed on the way a backup always was: the system's
/// "Save to Files" panel (LittleDaysWebCoordinator.offerBackup) or the iCloud
/// folder (LittleDaysICloudBackup.save). A cancel, a failed write, a failed
/// check, the page's process ending or 2 minutes without a block: the
/// `.partial` is deleted. Leftovers of a force quit are deleted at the next
/// start. Only one backup is written at a time.
///
/// Messages (each answered with { ok, … } or { ok: false, err, detail }):
///   begin  { kind: "manual" | "auto", name, expected } → { token }
///   write  { token, seq, data (base64) }                → { written }
///   finish { token, total }                              → { name, size, check }
///   cancel { token }
/// Nothing here reads or changes the journal or its media.
@MainActor
final class LittleDaysBackupStream: NSObject, WKScriptMessageHandlerWithReply {
    static let shared = LittleDaysBackupStream()
    static let name = "capidayBackupStream"
    weak var webView: WKWebView?
    weak var coordinator: LittleDaysWebCoordinator?

    // Each block's temporary objects (the base64 text, the decoded bytes) are
    // released when its work item ends, not when the thread happens to drain.
    private let queue = DispatchQueue(label: "capiday.backup-stream", qos: .userInitiated, autoreleaseFrequency: .workItem)
    // Touched only on `queue`.
    private nonisolated(unsafe) var writer: CapidayBackupWriter?
    private nonisolated(unsafe) var token = ""
    private nonisolated(unsafe) var kind = ""
    private nonisolated(unsafe) var startedAt = Date()
    private var watchdog: DispatchWorkItem?

    nonisolated static func folder(_ kind: String) -> URL {
        FileManager.default.temporaryDirectory.appendingPathComponent(kind == "auto" ? "capiday-auto" : "capiday-backup", isDirectory: true)
    }

    /// At start-up: unfinished `.partial` files, and finished temporary copies
    /// a force quit left between "written" and "handed on" (the person's own
    /// saved backups are never in these temporary folders).
    func clearLeftovers() {
        queue.async {
            for kind in ["manual", "auto"] {
                let folder = Self.folder(kind)
                let gone = CapidayBackupWriter.clearLeftovers(in: folder)
                let names = (try? FileManager.default.contentsOfDirectory(atPath: folder.path)) ?? []
                var copies = 0
                for n in names where CapidayBackupWriter.validName(n) {
                    if (try? FileManager.default.removeItem(at: folder.appendingPathComponent(n))) != nil { copies += 1 }
                }
                if !gone.isEmpty || copies > 0 { NSLog("[LittleDays] backup leftovers cleared in %@: %d unfinished, %d temporary copies", folder.lastPathComponent, gone.count, copies) }
            }
        }
    }

    /// The page's process ended: whatever was being written is dropped.
    func abandon() {
        queue.async {
            guard let w = self.writer else { return }
            w.discard()
            self.writer = nil
            self.token = ""
            NSLog("[LittleDays] backup stream dropped: the page ended")
        }
        watchdog?.cancel()
    }

    static var faults: CapidayBackupFaults {
        #if DEBUG
        // Debug builds only (tests): -CapidayBackupFailAfterMB 60 · -CapidayBackupFailWriteAt 3 · -CapidayBackupCorrupt YES
        let d = UserDefaults.standard
        return CapidayBackupFaults(failAfterBytes: Int64(d.integer(forKey: "CapidayBackupFailAfterMB")) * 1_048_576, failWriteAtPiece: d.integer(forKey: "CapidayBackupFailWriteAt"), corruptBeforeCheck: d.bool(forKey: "CapidayBackupCorrupt"))
        #else
        return CapidayBackupFaults()
        #endif
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.name == Self.name, let body = message.body as? [String: Any], let cmd = body["cmd"] as? String else {
            return replyHandler(["ok": false, "err": "bridge"], nil)
        }
        let answer: ([String: Any]) -> Void = { object in
            Task { @MainActor in replyHandler(object, nil) }
        }
        let refused: (Error) -> [String: Any] = { error in
            let e = error as? CapidayBackupError ?? .write(String(describing: error).prefix(40).description)
            return ["ok": false, "err": e.code, "detail": e.detail]
        }
        armWatchdog()
        switch cmd {
        case "begin":
            let name = body["name"] as? String ?? ""
            let kind = body["kind"] as? String == "auto" ? "auto" : "manual"
            let expected = (body["expected"] as? NSNumber)?.int64Value ?? 0
            let faults = Self.faults
            queue.async {
                if self.writer != nil { return answer(["ok": false, "err": "busy"]) }
                do {
                    self.writer = try CapidayBackupWriter(folder: Self.folder(kind), name: name, expected: expected, faults: faults)
                    self.token = UUID().uuidString
                    self.kind = kind
                    self.startedAt = Date()
                    answer(["ok": true, "token": self.token])
                } catch { answer(refused(error)) }
            }
        case "write":
            let token = body["token"] as? String ?? ""
            let seq = (body["seq"] as? NSNumber)?.intValue ?? -1
            var text: String? = body["data"] as? String
            queue.async {
                autoreleasepool {
                    guard let w = self.writer, token == self.token else { return answer(["ok": false, "err": "cancelled"]) }
                    guard let data = text.flatMap({ Data(base64Encoded: $0) }) else {
                        w.discard()
                        self.writer = nil
                        return answer(["ok": false, "err": "write", "detail": "decode"])
                    }
                    text = nil
                    do {
                        try w.append(data, seq: seq)
                        answer(["ok": true, "written": w.written])
                    } catch {
                        self.writer = nil
                        answer(refused(error))
                    }
                }
            }
        case "finish":
            let token = body["token"] as? String ?? ""
            let total = (body["total"] as? NSNumber)?.int64Value ?? -1
            queue.async {
                guard let w = self.writer, token == self.token else { return answer(["ok": false, "err": "cancelled"]) }
                self.writer = nil
                self.token = ""
                let kind = self.kind
                let writeSeconds = Date().timeIntervalSince(self.startedAt)
                let checkStart = Date()
                do {
                    let (url, summary) = try w.finish(totalBytes: total)
                    let checkSeconds = Date().timeIntervalSince(checkStart)
                    NSLog("[LittleDays] backup written and checked: %lld bytes, %d media, write %.1f s, check %.1f s", summary.bytes, summary.mediaCount, writeSeconds, checkSeconds)
                    answer(["ok": true, "name": url.lastPathComponent, "size": summary.bytes, "check": ["entries": summary.entries, "media": summary.mediaCount, "mediaBytes": summary.mediaBytes, "complete": summary.complete, "writeSeconds": writeSeconds, "checkSeconds": checkSeconds]])
                    Task { @MainActor in self.handOn(url, kind: kind, size: summary.bytes) }
                } catch {
                    NSLog("[LittleDays] backup not kept: %@", String(describing: error))
                    answer(refused(error))
                }
            }
        case "cancel":
            let token = body["token"] as? String ?? ""
            queue.async {
                if let w = self.writer, token == self.token {
                    w.discard()
                    self.writer = nil
                    self.token = ""
                }
                answer(["ok": true])
            }
            watchdog?.cancel()
        default:
            replyHandler(["ok": false, "err": "unknown"], nil)
        }
    }

    // A finished, checked file goes where a backup always went.
    private func handOn(_ url: URL, kind: String, size: Int64) {
        watchdog?.cancel()
        if kind == "auto" {
            LittleDaysICloudBackup.shared.save(url)
            return
        }
        guard let webView else {
            try? FileManager.default.removeItem(at: url)
            return
        }
        #if DEBUG
        // Debug builds only (round 8 measurements on the Simulator): keep the
        // checked file in a folder on the Mac instead of showing the Files panel.
        if let keep = UserDefaults.standard.string(forKey: "CapidayBenchKeep"), !keep.isEmpty {
            let dest = URL(fileURLWithPath: keep).appendingPathComponent(url.lastPathComponent)
            try? FileManager.default.createDirectory(at: dest.deletingLastPathComponent(), withIntermediateDirectories: true)
            try? FileManager.default.removeItem(at: dest)
            let moved = (try? FileManager.default.moveItem(at: url, to: dest)) != nil
            let json = "{\"status\":\"\(moved ? "saved" : "failed")\",\"verified\":\(moved),\"size\":\(size),\"expected\":\(size),\"place\":\"phone\",\"folder\":\"bench\",\"cloud\":false}"
            webView.evaluateJavaScript("window.capidayBackupSaved && window.capidayBackupSaved(\(json))", completionHandler: nil)
            return
        }
        #endif
        coordinator?.offerBackup(url, size: Int(size), webView: webView)
    }

    // 2 minutes without a message while a backup is open: drop it.
    private func armWatchdog() {
        watchdog?.cancel()
        let item = DispatchWorkItem { [weak self] in
            self?.queue.async {
                guard let self, let w = self.writer else { return }
                w.discard()
                self.writer = nil
                self.token = ""
                NSLog("[LittleDays] backup stream dropped: no data for 2 minutes")
            }
        }
        watchdog = item
        DispatchQueue.main.asyncAfter(deadline: .now() + 120, execute: item)
    }
}
