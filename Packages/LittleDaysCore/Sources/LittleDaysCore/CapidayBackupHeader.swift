import Foundation

/// CAP-303 · Round 11: reads `header.json` of a `.capiday` file (a plain ZIP,
/// every entry STORED — Public/js/capiday-format.mjs) without reading the
/// rest: the end record, the central directory, then that one entry. Used
/// before the app deletes one of its own automatic backups, to make sure the
/// file is still the backup it listed (same backupId). Anything unexpected
/// (not a ZIP, ZIP64, compressed, no header, not a Capiday backup) gives nil,
/// and a nil means "don't delete".
public enum CapidayBackupHeader {
    public static func backupId(of url: URL) -> String? {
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
            if name == "header.json" {
                guard method == 0, stored > 0, stored <= 64 * 1024 else { return nil }
                let local = u32(cd, at + 42)
                guard let head = read(local, 30), u32([UInt8](head), 0) == 0x0403_4b50 else { return nil }
                let h = [UInt8](head)
                let start = local + 30 + UInt64(u16(h, 26)) + UInt64(u16(h, 28))
                guard let json = read(start, Int(stored)),
                      let object = try? JSONSerialization.jsonObject(with: json) as? [String: Any],
                      object["format"] as? String == "capiday-backup",
                      let id = object["backupId"] as? String, !id.isEmpty else { return nil }
                return id
            }
            at = next
        }
        return nil
    }
}
