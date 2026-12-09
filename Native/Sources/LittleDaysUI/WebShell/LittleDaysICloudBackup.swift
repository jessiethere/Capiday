import Foundation
import Security
import WebKit
import LittleDaysCore

/// V10.78 · DS-04…DS-08 · Automatic backups to the app's own iCloud container
/// (iCloud Drive, `iCloud.com.capiday.app/Documents/Backups`).
///
/// The page makes the `.capiday` file and checks it (every size and SHA-256,
/// read back) before handing it over as a download named
/// `Capiday-Auto-….capiday` (see LittleDaysWebCoordinator). Here it is copied
/// into the container with a file coordinator and its size is checked.
/// CAP-303 (Round 11): only this install's own automatic backups, on its own
/// list (`CapidayOwnBackups`), are ever tidied — once the newest of them has
/// finished uploading; files of unknown origin are never deleted by the app.
/// The page asks through `capidayICloud` messages and hears back through
/// `window.capidayICloudReply(json)`; nothing here reads or changes the journal.
///
/// Without the iCloud capability (or with iCloud signed out / iCloud Drive
/// off) the container is nil: every answer says `available: false`, and the
/// manual backup stays as it was.
@MainActor
public final class LittleDaysICloudBackup: NSObject, WKScriptMessageHandler {
    public static let shared = LittleDaysICloudBackup()
    static let name = "capidayICloud"
    static let containerID = "iCloud.com.capiday.app"

    weak var webView: WKWebView?
    private let queue = DispatchQueue(label: "capiday.icloud", qos: .utility)

    // CAP-204 · Round 8: a backup being restored is read in place, piece by
    // piece (LittleDaysSchemeHandler answers byte ranges), so it must not be
    // pruned meanwhile. Names prepared for a restore are kept until the app
    // next starts. Touched only on `queue`.
    private nonisolated(unsafe) static var beingRestored = Set<String>()

    /// CAP-303 · Round 11: "Capiday-Backup-Auto-…" (Build 20 on) or "Capiday-Auto-…" (earlier).
    nonisolated static func isAutoBackup(_ name: String) -> Bool {
        CapidayBackupRetention.isAuto(name) && validName(name)
    }
    /// Files this code may read or write: our own backups only —
    /// "Capiday-Auto-…" / "Capiday-Backup-…" + letters, digits, "-" + ".capiday".
    nonisolated static func validName(_ name: String) -> Bool {
        guard name.hasSuffix(".capiday") else { return false }
        let stem: Substring
        if name.hasPrefix("Capiday-Auto-") { stem = name.dropFirst("Capiday-Auto-".count).dropLast(".capiday".count) }
        else if name.hasPrefix("Capiday-Backup-") { stem = name.dropFirst("Capiday-Backup-".count).dropLast(".capiday".count) }
        else { return false }
        return (1...40).contains(stem.count) && stem.allSatisfy { $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "-") }
    }

    /// The backups folder in the container (created if needed); nil without iCloud.
    nonisolated static func folder() -> URL? {
        #if DEBUG
        // Debug builds only (round 8 Simulator tests, which have no iCloud
        // account): a folder on the Mac stands in for the iCloud folder.
        if let fake = UserDefaults.standard.string(forKey: "CapidayFakeICloud"), !fake.isEmpty {
            let folder = URL(fileURLWithPath: fake, isDirectory: true)
            try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
            return folder
        }
        #endif
        guard FileManager.default.ubiquityIdentityToken != nil,
              let root = FileManager.default.url(forUbiquityContainerIdentifier: containerID) else { return nil }
        let folder = root.appendingPathComponent("Documents", isDirectory: true).appendingPathComponent("Backups", isDirectory: true)
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        return folder
    }

    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == Self.name, let body = message.body as? [String: Any], let cmd = body["cmd"] as? String else { return }
        let id = body["id"] as? String ?? ""
        switch cmd {
        case "status": status(id: id, hold: body["hold"] as? Bool == true)
        case "prepare": prepare(id: id, name: body["name"] as? String ?? "")
        case "delete": delete(id: id, name: body["name"] as? String ?? "")
        case "lineage": lineage(id: id, reason: body["reason"] as? String ?? "")
        default: reply(["id": id, "cmd": cmd, "ok": false, "err": "unknown"])
        }
    }

    // MARK: status (available, and the backups there with their upload state)

    /// `hold` (N1, Founder Build 20): the page has not had a restore's new
    /// epoch confirmed yet. Backups go on; nothing is tidied.
    private func status(id: String, hold: Bool = false) {
        queue.async {
            guard let folder = Self.folder() else {
                Task { @MainActor in self.reply(["id": id, "cmd": "status", "ok": true, "available": false]) }
                return
            }
            if !hold { Self.prune(folder) }
            let list = Self.backups(in: folder)
            let own = Self.ownState()
            Task { @MainActor in self.reply(["id": id, "cmd": "status", "ok": true, "available": true, "backups": list, "own": own]) }
        }
    }

    nonisolated static func backups(in folder: URL) -> [[String: Any]] {
        let keys: [URLResourceKey] = [.fileSizeKey, .contentModificationDateKey, .ubiquitousItemIsUploadedKey, .ubiquitousItemIsUploadingKey, .ubiquitousItemDownloadingStatusKey, .ubiquitousItemUploadingErrorKey]
        let items = (try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: keys, options: [])) ?? []
        var out: [[String: Any]] = []
        let iso = ISO8601DateFormatter()
        var fakeUploaded = false
        #if DEBUG
        // Debug only (Simulator tests): the stand-in folder never uploads.
        fakeUploaded = UserDefaults.standard.bool(forKey: "CapidayFakeICloudUploaded") && UserDefaults.standard.string(forKey: "CapidayFakeICloud") != nil
        #endif
        for url in items {
            // A file not on this phone yet shows as ".Name.capiday.icloud".
            var name = url.lastPathComponent
            if name.hasPrefix("."), name.hasSuffix(".icloud") { name = String(name.dropFirst().dropLast(7)) }
            guard validName(name) else { continue }
            let v = try? url.resourceValues(forKeys: Set(keys))
            out.append([
                "name": name,
                "size": v?.fileSize ?? 0,
                "date": v?.contentModificationDate.map { iso.string(from: $0) } ?? "",
                "uploaded": (v?.ubiquitousItemIsUploaded ?? false) || fakeUploaded,
                "uploading": v?.ubiquitousItemIsUploading ?? false,
                "downloaded": v?.ubiquitousItemDownloadingStatus == .current || url.lastPathComponent == name && v?.ubiquitousItemDownloadingStatus == nil,
                "uploadError": v?.ubiquitousItemUploadingError != nil,
            ])
        }
        return out.sorted { ($0["date"] as? String ?? "") > ($1["date"] as? String ?? "") }
    }

    // MARK: save (called by the coordinator when an automatic backup finished downloading)

    func save(_ temporary: URL) {
        let name = temporary.lastPathComponent
        let expected = (try? temporary.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0
        queue.async {
            defer { try? FileManager.default.removeItem(at: temporary) }
            guard let folder = Self.folder() else {
                Task { @MainActor in self.done(["status": "unavailable"]) }
                return
            }
            let destination = folder.appendingPathComponent(name)
            var coordinationError: NSError?
            var writeError: Error?
            NSFileCoordinator().coordinate(writingItemAt: destination, options: .forReplacing, error: &coordinationError) { url in
                do {
                    let part = url.deletingLastPathComponent().appendingPathComponent(".\(name).partial")
                    try? FileManager.default.removeItem(at: part)
                    try FileManager.default.copyItem(at: temporary, to: part)
                    try? FileManager.default.removeItem(at: url)
                    try FileManager.default.moveItem(at: part, to: url)
                } catch {
                    writeError = error
                    // CAP-204 · Round 8: a copy cut short (iCloud full…) leaves no hidden part behind.
                    try? FileManager.default.removeItem(at: url.deletingLastPathComponent().appendingPathComponent(".\(name).partial"))
                }
            }
            let size = (try? destination.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? -1
            if coordinationError != nil || writeError != nil || size != expected || expected <= 0 {
                let space = (writeError as NSError?)?.code == NSFileWriteOutOfSpaceError
                Task { @MainActor in self.done(["status": "failed", "err": space ? "space" : "write", "name": name]) }
                return
            }
            // CAP-303 · Round 11 (Founder decision B): the backup goes on this
            // install's own list — only now, after it was written whole and
            // its size checked (the page read it back and checked it could be
            // restored before handing it over). Files of unknown origin are
            // never deleted; `prune` tidies only listed files, and only once
            // the newest listed one has finished uploading.
            // Only a complete backup joins the list (its own manifest says so).
            // N1: a backup whose name keeps it off the list ("…AutoHold-…",
            // made while a restore's new epoch was unconfirmed) is saved like
            // any other but never starts a clean-up.
            if CapidayBackupRetention.isOwnAutoName(name) {
                if let info = CapidayBackupHeader.info(of: destination) {
                    Self.recordOwn(name: name, backupId: info.backupId, complete: info.complete)
                }
                Self.prune(folder)
            }
            Task { @MainActor in self.done(["status": "saved", "name": name, "size": size]) }
        }
    }

    /// Keep the 3 newest plus the newest of each of the last 6 months of THIS
    /// install's own automatic backups (current epoch, on its own list, header
    /// backupId matching), and only when the newest of them has finished
    /// uploading. Nothing else is ever deleted automatically (CAP-303).
    /// Round 9 (CAP-257): the rule itself is `CapidayBackupRetention` (Core);
    /// the list and its checks are `CapidayOwnBackups` (Core, unit tested).
    nonisolated static func prune(_ folder: URL) {
        let items = backups(in: folder).map {
            CapidayBackupRetention.Item(name: $0["name"] as? String ?? "", date: $0["date"] as? String ?? "", uploaded: $0["uploaded"] as? Bool == true)
        }
        // Unknown origin: nothing (kept for the record; always empty).
        var names = CapidayBackupRetention.toDeleteAutomatically(items, protected: beingRestored)
        guard let token = installToken() else { return }
        var (list, reason) = CapidayOwnBackups.current(stored: UserDefaults.standard.data(forKey: ownKey), token: token)
        if reason != "ok" { lastOwnReason = reason }
        // Build 20: `toDeleteNow` is empty (Founder decision 6: automatic
        // clean-up paused until Quick Start is verified on real iPhones).
        names += list.toDeleteNow(items, token: token, protected: beingRestored) { name in
            // Only a file that is on this phone can be checked; else skip.
            let url = folder.appendingPathComponent(name)
            return FileManager.default.fileExists(atPath: url.path) ? CapidayBackupHeader.backupId(of: url) : nil
        }
        for name in names {
            let url = folder.appendingPathComponent(name)
            var error: NSError?
            NSFileCoordinator().coordinate(writingItemAt: url, options: .forDeleting, error: &error) { try? FileManager.default.removeItem(at: $0) }
        }
        // Names gone from the folder (tidied, or deleted by hand) leave the list.
        let before = list.entries.count
        list.forget(missingFrom: Set(backups(in: folder).compactMap { $0["name"] as? String }))
        if reason != "ok" || list.entries.count != before {
            UserDefaults.standard.set(list.encoded(), forKey: ownKey)
        }
    }

    // MARK: this install's own list (CAP-303 · Founder decision B)

    /// UserDefaults key of the list (app shell only; not the journal's keys).
    nonisolated static let ownKey = "CapidayOwnAutoBackups.v1"
    private nonisolated(unsafe) static var lastOwnReason = ""

    nonisolated static func recordOwn(name: String, backupId: String, complete: Bool) {
        guard let token = installToken() else { return }
        var (list, reason) = CapidayOwnBackups.current(stored: UserDefaults.standard.data(forKey: ownKey), token: token)
        if reason != "ok" { lastOwnReason = reason }
        list.add(name: name, backupId: backupId, complete: complete, at: ISO8601DateFormatter().string(from: Date()))
        UserDefaults.standard.set(list.encoded(), forKey: ownKey)
    }

    /// For the page (and tests): how many backups this install may tidy.
    nonisolated static func ownState() -> [String: Any] {
        guard let token = installToken() else { return ["token": false] }
        let (list, reason) = CapidayOwnBackups.current(stored: UserDefaults.standard.data(forKey: ownKey), token: token)
        return ["token": true, "reason": reason == "ok" ? (lastOwnReason.isEmpty ? "ok" : lastOwnReason) : reason, "listed": list.entries.filter { $0.epoch == list.epoch }.count, "earlier": list.entries.filter { $0.epoch != list.epoch }.count]
    }

    /// A restore, a new journal, undoing a restore: the backups listed so far
    /// keep their place but lose their clean-up right (a new epoch).
    private func lineage(id: String, reason: String) {
        queue.async {
            guard let token = Self.installToken() else {
                Task { @MainActor in self.reply(["id": id, "cmd": "lineage", "ok": false, "err": "token"]) }
                return
            }
            var (list, _) = CapidayOwnBackups.current(stored: UserDefaults.standard.data(forKey: Self.ownKey), token: token)
            list.newEpoch()
            UserDefaults.standard.set(list.encoded(), forKey: Self.ownKey)
            Task { @MainActor in self.reply(["id": id, "cmd": "lineage", "ok": true]) }
        }
    }

    /// A random token of this install, kept in the Keychain as "this device
    /// only" (kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly, never synced):
    /// Apple documents that such items do not move to a new device, so a list
    /// that came over with the app's other data (Quick Start, restoring
    /// another phone's backup) does not match it and counts as foreign. Nil
    /// when the Keychain can't be read (locked…): then nothing is deleted.
    /// An app-scoped random value only; no device or hardware identifier.
    private nonisolated(unsafe) static var cachedToken: String? // read once; touched only on `queue`
    nonisolated static func installToken() -> String? {
        if let cachedToken { return cachedToken }
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: "com.capiday.app.install-token",
            kSecAttrAccount as String: "v1",
        ]
        var found: CFTypeRef?
        var read = query
        read[kSecReturnData as String] = true
        read[kSecMatchLimit as String] = kSecMatchLimitOne
        let status = SecItemCopyMatching(read as CFDictionary, &found)
        if status == errSecSuccess, let data = found as? Data, let token = String(data: data, encoding: .utf8), !token.isEmpty {
            cachedToken = token
            return token
        }
        guard status == errSecItemNotFound else { return nil }
        var bytes = [UInt8](repeating: 0, count: 32)
        guard SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes) == errSecSuccess else { return nil }
        let token = bytes.map { String(format: "%02x", $0) }.joined()
        var add = query
        add[kSecValueData as String] = Data(token.utf8)
        add[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        add[kSecAttrSynchronizable as String] = false
        guard SecItemAdd(add as CFDictionary, nil) == errSecSuccess else { return nil }
        cachedToken = token
        return token
    }

    // MARK: restore (make sure the file is on this phone; the page then reads it
    // through littledays://app/__icloud/<name>)

    private func prepare(id: String, name: String) {
        guard Self.validName(name) else { return reply(["id": id, "cmd": "prepare", "ok": false, "err": "name"]) }
        queue.async {
            guard let folder = Self.folder() else {
                Task { @MainActor in self.reply(["id": id, "cmd": "prepare", "ok": false, "err": "unavailable"]) }
                return
            }
            let url = folder.appendingPathComponent(name)
            try? FileManager.default.startDownloadingUbiquitousItem(at: url)
            for _ in 0..<120 {
                let status = try? url.resourceValues(forKeys: [.ubiquitousItemDownloadingStatusKey]).ubiquitousItemDownloadingStatus
                if status == .current || (status == nil && FileManager.default.fileExists(atPath: url.path)) {
                    Self.beingRestored.insert(name)
                    let size = (try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0
                    Task { @MainActor in self.reply(["id": id, "cmd": "prepare", "ok": true, "size": size, "url": "\(LittleDaysWebResources.scheme)://\(LittleDaysWebResources.host)/__icloud/\(name)"]) }
                    return
                }
                Thread.sleep(forTimeInterval: 0.5)
            }
            Task { @MainActor in self.reply(["id": id, "cmd": "prepare", "ok": false, "err": "download"]) }
        }
    }

    // MARK: delete (CAP-303 · Round 11: only by the person, from 管理 iCloud
    // 备份, after the page showed the date, size and contents and asked)

    private func delete(id: String, name: String) {
        guard Self.validName(name) else { return reply(["id": id, "cmd": "delete", "ok": false, "err": "name"]) }
        queue.async {
            guard let folder = Self.folder() else {
                Task { @MainActor in self.reply(["id": id, "cmd": "delete", "ok": false, "err": "unavailable"]) }
                return
            }
            // A backup being read for a restore is never deleted meanwhile.
            if Self.beingRestored.contains(name) {
                Task { @MainActor in self.reply(["id": id, "cmd": "delete", "ok": false, "err": "restoring"]) }
                return
            }
            // A file not on this phone yet is listed as ".Name.capiday.icloud".
            let local = folder.appendingPathComponent(name)
            let placeholder = folder.appendingPathComponent(".\(name).icloud")
            let url = FileManager.default.fileExists(atPath: local.path) ? local : placeholder
            guard FileManager.default.fileExists(atPath: url.path) else {
                Task { @MainActor in self.reply(["id": id, "cmd": "delete", "ok": false, "err": "missing"]) }
                return
            }
            var coordinationError: NSError?
            var removeError: Error?
            NSFileCoordinator().coordinate(writingItemAt: url, options: .forDeleting, error: &coordinationError) { at in
                do { try FileManager.default.removeItem(at: at) } catch { removeError = error }
            }
            let ok = coordinationError == nil && removeError == nil && !FileManager.default.fileExists(atPath: url.path)
            Task { @MainActor in self.reply(["id": id, "cmd": "delete", "ok": ok, "err": ok ? "" : "delete"]) }
        }
    }

    /// The bytes of a backup in the container, for the scheme handler.
    nonisolated static func file(named name: String) -> URL? {
        guard validName(name), let folder = folder() else { return nil }
        let url = folder.appendingPathComponent(name)
        return FileManager.default.fileExists(atPath: url.path) ? url : nil
    }

    func failed(_ name: String, err: String) {
        done(["status": "failed", "err": err, "name": name])
    }

    private func reply(_ object: [String: Any]) {
        send("capidayICloudReply", object)
    }
    private func done(_ object: [String: Any]) {
        send("capidayAutoBackupDone", object)
    }
    private func send(_ function: String, _ object: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: object), let json = String(data: data, encoding: .utf8) else { return }
        webView?.evaluateJavaScript("window.\(function) && window.\(function)(\(json))", completionHandler: nil)
    }
}
