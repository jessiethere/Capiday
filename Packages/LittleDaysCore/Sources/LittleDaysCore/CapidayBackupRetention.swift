import Foundation

/// Round 9 (CAP-257) · Which automatic iCloud backups the app may delete.
/// The same rule the iOS shell has used since V10.78, moved here unchanged so
/// it can be tested: keep the 3 newest plus the newest of each of the last 6
/// months, and delete nothing unless the newest backup has finished
/// uploading (so a complete copy is always in iCloud). Only
/// "Capiday-Auto-…" files are ever considered; a file being restored is never
/// deleted. The shell calls this only after a new backup was copied in and
/// its size checked — a failed, cancelled or unfinished backup never reaches it.
///
/// CAP-303 · Round 11 (2026-12-08, Founder: P0): no backup can say which
/// device or installation made it, so the app cannot tell an old phone's last
/// full backup from its own. Until it can (docs/BACKUP_LINEAGE.md, waiting for
/// the Founder), nothing is deleted automatically: `toDeleteAutomatically`
/// returns no names while `automaticCleanupPaused` is true. Deleting is the
/// person's own choice (管理 iCloud 备份). Automatic backups written from Build
/// 20 on are named "Capiday-Backup-Auto-…", which Build 19's rule (above, only
/// "Capiday-Auto-…") never deletes.
public enum CapidayBackupRetention {
    /// Automatic backups from Build 20 on; earlier ones are `legacyAutoPrefix`.
    public static let autoPrefix = "Capiday-Backup-Auto-"
    public static let legacyAutoPrefix = "Capiday-Auto-"
    /// N1 (Founder, Build 20): an automatic backup made while a restore's new
    /// epoch was not yet confirmed. Saved like any automatic backup, but never
    /// on the own list (`isOwnAutoName` is false), so never tidied.
    public static let holdPrefix = "Capiday-Backup-AutoHold-"
    public static func isAuto(_ name: String) -> Bool {
        name.hasPrefix(autoPrefix) || name.hasPrefix(legacyAutoPrefix) || name.hasPrefix(holdPrefix)
    }
    /// CAP-303: no automatic deletion while a backup's origin can't be proven.
    /// Still true: a file of unknown origin is never deleted automatically.
    /// From Founder decision B (2026-12-09) the shell may tidy this install's
    /// OWN automatic backups through `CapidayOwnBackups.toDelete`, which
    /// looks only at files on its own list.
    public static let automaticCleanupPaused = true
    /// What the app deletes by itself after an automatic backup: nothing
    /// (while paused). `items` and `protected` as for `toDelete`.
    public static func toDeleteAutomatically(_ items: [Item], protected: Set<String> = []) -> [String] {
        automaticCleanupPaused ? [] : toDelete(items, protected: protected)
    }

    public struct Item: Equatable {
        public var name: String
        /// ISO 8601 modification date.
        public var date: String
        public var uploaded: Bool
        public init(name: String, date: String, uploaded: Bool) {
            self.name = name
            self.date = date
            self.uploaded = uploaded
        }
    }

    /// Names to delete. `items` in any order.
    /// `prefix`: which files the rule looks at — "Capiday-Auto-" is the rule
    /// as it ran until Build 19; `CapidayOwnBackups` passes `autoPrefix` with
    /// only this install's own listed files.
    public static func toDelete(_ items: [Item], keepNewest: Int = 3, months: Int = 6, prefix: String = "Capiday-Auto-", protected: Set<String> = []) -> [String] {
        let list = items.filter { $0.name.hasPrefix(prefix) }.sorted { $0.date > $1.date }
        guard let newest = list.first, newest.uploaded else { return [] }
        var keep = Set(list.prefix(keepNewest).map(\.name))
        var seen = Set<String>()
        for item in list {
            let month = String(item.date.prefix(7))
            guard !month.isEmpty, seen.count < months else { continue }
            if seen.insert(month).inserted { keep.insert(item.name) }
        }
        return list.map(\.name).filter { !keep.contains($0) && !protected.contains($0) }
    }
}
