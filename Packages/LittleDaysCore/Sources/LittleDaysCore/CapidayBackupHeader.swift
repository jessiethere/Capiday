import Foundation

/// CAP-303 · Round 11: reads `header.json` of a `.capiday` file (a plain ZIP,
/// every entry STORED — Public/js/capiday-format.mjs) without reading the
/// rest: the end record, the central directory, then that one entry. Used
/// before the app deletes one of its own automatic backups, to make sure the
/// file is still the backup it listed (same backupId). Anything unexpected
/// (not a ZIP, ZIP64, compressed, no header, not a Capiday backup) gives nil,
/// and a nil means "don't delete".
public enum CapidayBackupHeader {
    /// What the shell needs to know about one of its own backups.
    public struct Info: Equatable {
        public var backupId: String
        /// The backup's own manifest says every photo, video and sound the
        /// journal refers to is inside (`complete: true`, nothing `missing`).
        public var complete: Bool
    }

    public static func backupId(of url: URL) -> String? {
        guard let object = json(named: "header.json", in: url, limit: 64 * 1024),
              object["format"] as? String == "capiday-backup",
              let id = object["backupId"] as? String, !id.isEmpty else { return nil }
        return id
    }

    /// The header's backupId and whether the manifest calls the backup
    /// complete. Nil when either can't be read or they name different backups.
    /// (QA-134 D1: an incomplete backup — a photo missing on this device —
    /// must not join the list, or it could push complete backups out.)
    public static func info(of url: URL) -> Info? {
        guard let id = backupId(of: url),
              let manifest = json(named: "manifest.json", in: url, limit: 32 * 1024 * 1024),
              manifest["format"] as? String == "capiday-backup",
              manifest["backupId"] as? String == id else { return nil }
        let missing = (manifest["missing"] as? [Any])?.count ?? -1
        return Info(backupId: id, complete: manifest["complete"] as? Bool == true && missing == 0)
    }

    /// One STORED entry of the ZIP, parsed as a JSON object.
    static func json(named entryName: String, in url: URL, limit: UInt64) -> [String: Any]? {
        guard let handle = try? FileHandle(forReadingFrom: url) else { return nil }
        defer { try? handle.close() }
        guard let size = try? handle.seekToEnd(), size >= 22 else { return nil }
        func read(_ offset: UInt64, _ count: Int) -> Data? {
            guard offset + UInt64(count) <= size, (try? handle.seek(toOffset: offset)) != nil,
                  let data = try? handle.read(upToCount: count), data.count == count else { return nil }
            return data
        }
        // End of central directory: the last 22 bytes, or before a comment.
        let tailCount = Int(min(size, 22 + 65_535))
        guard let tail = read(size - UInt64(tailCount), tailCount) else { return nil }
        let bytes = [UInt8](tail)
        var eocd = -1
        var i = bytes.count - 22
        while i >= 0 {
            if bytes[i] == 0x50, bytes[i + 1] == 0x4b, bytes[i + 2] == 0x05, bytes[i + 3] == 0x06 { eocd = i; break }
            i -= 1
        }
        guard eocd >= 0 else { return nil }
        let u16 = { (b: [UInt8], at: Int) -> Int in Int(b[at]) | Int(b[at + 1]) << 8 }
        let u32 = { (b: [UInt8], at: Int) -> UInt64 in UInt64(b[at]) | UInt64(b[at + 1]) << 8 | UInt64(b[at + 2]) << 16 | UInt64(b[at + 3]) << 24 }
        let count = u16(bytes, eocd + 10)
        let cdSize = u32(bytes, eocd + 12)
        let cdOffset = u32(bytes, eocd + 16)
        guard cdOffset != 0xFFFF_FFFF, cdSize <= 16 * 1024 * 1024, let cdData = read(cdOffset, Int(cdSize)) else { return nil }
        let cd = [UInt8](cdData)
        var at = 0
        for _ in 0..<count {
            guard at + 46 <= cd.count, u32(cd, at) == 0x0201_4b50 else { return nil }
            let method = u16(cd, at + 10)
            let stored = u32(cd, at + 24)
            let nameLength = u16(cd, at + 28)
            let next = at + 46 + nameLength + u16(cd, at + 30) + u16(cd, at + 32)
            guard at + 46 + nameLength <= cd.count else { return nil }
            let name = String(decoding: cd[(at + 46)..<(at + 46 + nameLength)], as: UTF8.self)
            if name == entryName {
                guard method == 0, stored > 0, stored <= limit else { return nil }
                let local = u32(cd, at + 42)
                guard let head = read(local, 30), u32([UInt8](head), 0) == 0x0403_4b50 else { return nil }
                let h = [UInt8](head)
                let start = local + 30 + UInt64(u16(h, 26)) + UInt64(u16(h, 28))
                guard let json = read(start, Int(stored)) else { return nil }
                return try? JSONSerialization.jsonObject(with: json) as? [String: Any]
            }
            at = next
        }
        return nil
    }
}
