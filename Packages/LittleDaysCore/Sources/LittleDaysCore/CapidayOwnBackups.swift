import Foundation

/// CAP-303 · Round 11 (Founder decision B, 2026-12-09): a list, kept by this
/// installation of the app, of the automatic iCloud backups it wrote itself.
/// With it, the app may again tidy up its OWN automatic backups by the old
/// rule (the 3 newest plus the newest of each of the last 6 months), while
/// every backup of unknown origin — another device's, an earlier install's,
/// one written before this list existed — is never deleted automatically.
///
/// The list is not part of the journal, IndexedDB or the backup file format;
/// it is a small record in the app shell (UserDefaults). It is bound to an
/// `installToken`: a random value the shell keeps in the Keychain as
/// "this device only", which does not move to another device (device-to-device
/// transfer, restoring another device's backup). If the list arrives on a new
/// phone with the app's other data, its token does not match the new phone's,
/// and the list counts as foreign: nothing on it may be deleted.
///
/// Safety rules (Founder, constraints 1–9), all enforced in `toDelete`:
///  1. a file not on the current list, or written under an earlier lineage
///     epoch, is never deleted automatically;
///  2. nothing is deleted unless this install's newest automatic backup is on
///     the list and has finished uploading (the shell lists a backup only
///     after it was written whole, its size checked, and — in the page — read
///     back and checked restorable, CAP-302);
///  3. empty, failed, cancelled or incomplete backups never reach the list
///     (`add` refuses one whose manifest is not complete), so they never
///     trigger a clean-up or take a place among the newest kept;
///  4. the newest backups (at least 3) are always kept;
///  5. a list missing, damaged, or with another token: nothing is deleted;
///  6. a listed file whose own header names a different backupId (or whose
///     header can't be read here) is skipped, never guessed;
///  8. a restore, "start a new journal" or any other change of the data
///     source starts a new epoch: the backups before it lose their clean-up
///     right, and only those written afterwards can be tidied.
public struct CapidayOwnBackups: Codable, Equatable {
    public static let version = 1

    /// Build 20 (Founder decision 6, 2026-12-09): Apple documents that
    /// "ThisDeviceOnly" Keychain items "do not migrate to a new device", but
    /// no official page names Quick Start / direct device-to-device transfer.
    /// Without that evidence the install token's origin can't be confirmed
    /// after a Quick Start, so automatic clean-up stays OFF in Build 20: the
    /// list is still kept (for a later build, after real-device checks and a
    /// new approval), backups go on, nothing is deleted automatically.
    public static let automaticCleanupEnabled = false

    /// What the shell may delete now: `toDelete`, while clean-up is enabled;
    /// otherwise nothing.
    public func toDeleteNow(_ items: [CapidayBackupRetention.Item], token: String?, protected: Set<String> = [], headerId: (String) -> String?) -> [String] {
        Self.automaticCleanupEnabled ? toDelete(items, token: token, protected: protected, headerId: headerId) : []
    }

    public struct Entry: Codable, Equatable {
        public var name: String
        public var backupId: String
        public var epoch: String
        /// ISO 8601, when this install listed it.
        public var at: String
        public init(name: String, backupId: String, epoch: String, at: String) {
            self.name = name
            self.backupId = backupId
            self.epoch = epoch
            self.at = at
        }
    }

    public var version: Int
    /// The Keychain install token this list belongs to.
    public var installToken: String
    /// The current lineage epoch (a new random value after a restore etc.).
    public var epoch: String
    public var entries: [Entry]

    public init(installToken: String, epoch: String = UUID().uuidString, entries: [Entry] = []) {
        self.version = Self.version
        self.installToken = installToken
        self.epoch = epoch
        self.entries = entries
    }

    /// The list as stored, or nil when it is missing or damaged.
    public static func decode(_ data: Data?) -> CapidayOwnBackups? {
        guard let data, let list = try? JSONDecoder().decode(CapidayOwnBackups.self, from: data),
              list.version == version, !list.installToken.isEmpty, !list.epoch.isEmpty else { return nil }
        return list
    }

    public func encoded() -> Data? { try? JSONEncoder().encode(self) }

    /// Whether this list may be trusted on this install.
    public func belongs(to token: String?) -> Bool {
        guard let token, !token.isEmpty else { return false }
        return installToken == token
    }

    /// The list to keep using on this install: the stored one when it is
    /// whole and ours; otherwise a new, empty one (new epoch) — so every file
    /// the old list named becomes "unknown origin" and is never deleted.
    /// `reason` says which ("ok", "missing", "damaged", "foreign").
    public static func current(stored: Data?, token: String) -> (list: CapidayOwnBackups, reason: String) {
        guard let stored else { return (CapidayOwnBackups(installToken: token), "missing") }
        guard let list = decode(stored) else { return (CapidayOwnBackups(installToken: token), "damaged") }
        guard list.belongs(to: token) else { return (CapidayOwnBackups(installToken: token), "foreign") }
        return (list, "ok")
    }

    /// After a backup this install wrote was saved whole (and checked).
    /// Only a COMPLETE backup joins the list (QA-134 D1): one with a photo,
    /// video or sound missing on this device must never count among the
    /// newest kept, or it could push this install's complete backups out.
    /// It stays in iCloud as a file of unknown origin (never deleted).
    public mutating func add(name: String, backupId: String, complete: Bool = true, at: String) {
        guard complete, CapidayBackupRetention.isOwnAutoName(name), !backupId.isEmpty else { return }
        entries.removeAll { $0.name == name }
        entries.append(Entry(name: name, backupId: backupId, epoch: epoch, at: at))
    }

    /// A restore, a new journal, or any other change of the data source.
    public mutating func newEpoch(_ epoch: String = UUID().uuidString) {
        self.epoch = epoch
    }

    /// Forget names no longer in the folder (deleted by hand, or tidied).
    public mutating func forget(missingFrom names: Set<String>) {
        entries.removeAll { !names.contains($0.name) }
    }

    /// The automatic backups this install may delete now.
    /// - items: everything in the backups folder (any origin).
    /// - token: this install's Keychain token (nil when it can't be read).
    /// - headerId: the backupId written in a file's own header, or nil when
    ///   it can't be read on this device (not downloaded, damaged…).
    public func toDelete(_ items: [CapidayBackupRetention.Item], token: String?, protected: Set<String> = [], headerId: (String) -> String?) -> [String] {
        guard belongs(to: token) else { return [] }
        let current = entries.filter { $0.epoch == epoch }
        let mine = Dictionary(current.map { ($0.name, $0) }, uniquingKeysWith: { _, last in last })
        // QA-134 D6: the 3 most recently LISTED (in the order this install
        // wrote them, whatever the file dates or the clock say) are kept too.
        let lastListed = Set(current.suffix(3).map(\.name))
        // Only this install's own automatic backups of the current epoch,
        // each named once, with a date that can be read (a file whose date
        // can't be read is never deleted).
        var seen = Set<String>()
        let own = items.filter { item in
            mine[item.name] != nil && CapidayBackupRetention.isOwnAutoName(item.name)
                && ISO8601DateFormatter().date(from: item.date) != nil && seen.insert(item.name).inserted
        }
        let keep = protected.union(lastListed)
        let byRule = CapidayBackupRetention.toDelete(own, prefix: CapidayBackupRetention.autoPrefix, protected: keep)
        // N1 (Founder, Build 20): only backups already uploaded count toward
        // the ones kept. The same rule over the uploaded ones alone must also
        // allow the deletion, so at least the 3 newest UPLOADED own backups
        // (and each month's newest uploaded) always stay; a backup still
        // uploading or whose upload failed never stands in for them.
        let byUploaded = Set(CapidayBackupRetention.toDelete(own.filter(\.uploaded), prefix: CapidayBackupRetention.autoPrefix, protected: keep))
        let names = byRule.filter { byUploaded.contains($0) }
        return names.filter { name in
            guard let entry = mine[name], let id = headerId(name) else { return false }
            return id == entry.backupId
        }
    }
}

extension CapidayBackupRetention {
    /// The automatic backups Build 20 on writes (letters, digits, "-").
    public static func isOwnAutoName(_ name: String) -> Bool {
        guard name.hasPrefix(autoPrefix), name.hasSuffix(".capiday") else { return false }
        let stem = name.dropFirst(autoPrefix.count).dropLast(".capiday".count)
        return (1...40).contains(stem.count) && stem.allSatisfy { $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "-") }
    }
}
