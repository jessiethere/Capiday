import Foundation

/// Round 9 (CAP-257) · Which automatic iCloud backups the app may delete.
/// The same rule the iOS shell has used since V10.78, moved here unchanged so
/// it can be tested: keep the 3 newest plus the newest of each of the last 6
/// months, and delete nothing unless the newest backup has finished
/// uploading (so a complete copy is always in iCloud). Only
/// "Capiday-Auto-…" files are ever considered; a file being restored is never
/// deleted. The shell calls this only after a new backup was copied in and
/// its size checked — a failed, cancelled or unfinished backup never reaches it.
public enum CapidayBackupRetention {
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
    public static func toDelete(_ items: [Item], keepNewest: Int = 3, months: Int = 6, protected: Set<String> = []) -> [String] {
        let list = items.filter { $0.name.hasPrefix("Capiday-Auto-") }.sorted { $0.date > $1.date }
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
