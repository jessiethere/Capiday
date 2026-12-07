import CryptoKit
import Foundation
import zlib

// CAP-204 · Round 8 (2026-12-07) · Streaming backup, the native half.
//
// The page builds the same `.capiday` 1.0 file it always has (stored ZIP:
// mimetype, header.json, state.json, media/<id>.<ext>, manifest.json —
// docs/CAPIDAY_BACKUP_FORMAT.md) but hands it over in pieces of a few MB
// instead of holding the whole file in the web process's memory. Here the
// pieces are appended to `<name>.partial` in a temporary folder. Only when the
// page says it is finished:
//   1. the file is flushed to disk and closed,
//   2. it is read back from disk and checked layer by layer (every entry's
//      CRC-32, the state's and every media file's size and SHA-256 against the
//      manifest, header and manifest naming the same backup),
//   3. only then is it renamed to its real name (a rename inside one folder
//      is atomic): a file that is unfinished or failed its check never has
//      the name of a backup.
// Cancel, a failed write, a failed check: the `.partial` is deleted. A
// `.partial` left by a force quit is deleted the next time the app starts.
// Nothing here reads or changes the journal or its media; the only files it
// ever creates or deletes are inside the temporary folder it was given.
public enum CapidayBackupError: Error, Equatable {
    case name            // not a backup name this code may write
    case busy            // another backup is being written
    case space           // not enough free space (before starting, or while writing)
    case write(String)   // the disk refused a write
    case order           // a piece arrived out of order
    case size            // the page and the disk disagree on how many bytes
    case cancelled
    case verify(String)  // the file on disk did not pass the check (what failed)

    public var code: String {
        switch self {
        case .name: return "name"
        case .busy: return "busy"
        case .space: return "space"
        case .write: return "write"
        case .order: return "order"
        case .size: return "size"
        case .cancelled: return "cancelled"
        case .verify: return "verify"
        }
    }
    public var detail: String {
        switch self {
        case .write(let d), .verify(let d): return d
        default: return ""
        }
    }
}

/// Test switches (set by the Debug shell or by tests only; Release never sets them).
public struct CapidayBackupFaults: Equatable, Sendable {
    public var failAfterBytes: Int64 = 0      // act like a full disk after this many bytes
    public var failWriteAtPiece: Int = 0      // act like a write error at this piece (1-based)
    public var corruptBeforeCheck = false     // flip one byte in the middle of the file before the check
    public init(failAfterBytes: Int64 = 0, failWriteAtPiece: Int = 0, corruptBeforeCheck: Bool = false) {
        self.failAfterBytes = failAfterBytes
        self.failWriteAtPiece = failWriteAtPiece
        self.corruptBeforeCheck = corruptBeforeCheck
    }
}

public final class CapidayBackupWriter {
    public static let partialSuffix = ".partial"
    public let folder: URL
    public let name: String
    public let partial: URL
    public private(set) var written: Int64 = 0
    public private(set) var pieces = 0
    private var handle: FileHandle?
    private let faults: CapidayBackupFaults

    /// Our own backup names only: "Capiday-Backup-…" / "Capiday-Auto-…" +
    /// letters, digits, "-" + ".capiday" (the same rule as the iCloud folder).
    public static func validName(_ name: String) -> Bool {
        guard name.hasSuffix(".capiday") else { return false }
        let stem: Substring
        if name.hasPrefix("Capiday-Auto-") { stem = name.dropFirst("Capiday-Auto-".count).dropLast(".capiday".count) }
        else if name.hasPrefix("Capiday-Backup-") { stem = name.dropFirst("Capiday-Backup-".count).dropLast(".capiday".count) }
        else { return false }
        return (1...40).contains(stem.count) && stem.allSatisfy { $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "-") }
    }

    /// Free space for the file, as the system counts it for important data.
    public static func freeSpace(at folder: URL) -> Int64? {
        let values = try? folder.resourceValues(forKeys: [.volumeAvailableCapacityForImportantUsageKey, .volumeAvailableCapacityKey])
        if let important = values?.volumeAvailableCapacityForImportantUsage, important > 0 { return important }
        return values?.volumeAvailableCapacity.map(Int64.init)
    }

    /// Starts `<folder>/<name>.partial`. `expected` is the page's estimate of
    /// the finished size; with less free space than that (+ 64 MB) nothing is
    /// started and `.space` is thrown.
    public init(folder: URL, name: String, expected: Int64, faults: CapidayBackupFaults = .init()) throws {
        guard Self.validName(name) else { throw CapidayBackupError.name }
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        if let free = Self.freeSpace(at: folder), free < max(0, expected) + 64 * 1024 * 1024 { throw CapidayBackupError.space }
        self.folder = folder
        self.name = name
        self.faults = faults
        partial = folder.appendingPathComponent(name + Self.partialSuffix)
        try? FileManager.default.removeItem(at: partial)
        guard FileManager.default.createFile(atPath: partial.path, contents: nil),
              let handle = try? FileHandle(forWritingTo: partial) else { throw CapidayBackupError.write("open") }
        self.handle = handle
    }

    /// Appends piece number `seq` (0-based, in order).
    public func append(_ data: Data, seq: Int) throws {
        guard let handle else { throw CapidayBackupError.cancelled }
        guard seq == pieces else { discard(); throw CapidayBackupError.order }
        if faults.failAfterBytes > 0, written + Int64(data.count) > faults.failAfterBytes { discard(); throw CapidayBackupError.space }
        if faults.failWriteAtPiece > 0, pieces + 1 == faults.failWriteAtPiece { discard(); throw CapidayBackupError.write("test") }
        do {
            try handle.write(contentsOf: data)
        } catch {
            discard()
            let ns = error as NSError
            if ns.code == NSFileWriteOutOfSpaceError || (ns.domain == NSPOSIXErrorDomain && ns.code == Int(ENOSPC)) { throw CapidayBackupError.space }
            throw CapidayBackupError.write("\(ns.domain) \(ns.code)")
        }
        written += Int64(data.count)
        pieces += 1
    }

    /// Flushes, closes, reads the whole file back and checks it, then renames
    /// it to `name`. Returns the finished file and what the check found.
    public func finish(totalBytes: Int64) throws -> (url: URL, summary: CapidayBackupCheck.Summary) {
        guard let handle else { throw CapidayBackupError.cancelled }
        guard totalBytes == written else { discard(); throw CapidayBackupError.size }
        do {
            try handle.synchronize()
            try handle.close()
        } catch {
            self.handle = nil
            discard()
            throw CapidayBackupError.write("sync")
        }
        self.handle = nil
        let onDisk = ((try? FileManager.default.attributesOfItem(atPath: partial.path))?[.size] as? NSNumber)?.int64Value ?? -1
        guard onDisk == written else { discard(); throw CapidayBackupError.size }
        if faults.corruptBeforeCheck { Self.flipMiddleByte(partial) }
        let summary: CapidayBackupCheck.Summary
        do {
            summary = try CapidayBackupCheck.verify(partial)
        } catch let error as CapidayBackupError {
            discard()
            throw error
        } catch {
            discard()
            throw CapidayBackupError.verify("read")
        }
        let final = folder.appendingPathComponent(name)
        do {
            try? FileManager.default.removeItem(at: final) // a temporary copy of ours, never a saved backup
            try FileManager.default.moveItem(at: partial, to: final)
        } catch {
            discard()
            throw CapidayBackupError.write("rename")
        }
        return (final, summary)
    }

    /// Cancel / failure: close and delete the `.partial`.
    public func discard() {
        try? handle?.close()
        handle = nil
        try? FileManager.default.removeItem(at: partial)
    }

    /// At start-up: the `.partial` files a force quit left behind (names only;
    /// files without that suffix are not touched).
    @discardableResult
    public static func clearLeftovers(in folder: URL) -> [String] {
        let names = (try? FileManager.default.contentsOfDirectory(atPath: folder.path)) ?? []
        var gone: [String] = []
        for n in names where n.hasSuffix(partialSuffix) {
            if (try? FileManager.default.removeItem(at: folder.appendingPathComponent(n))) != nil { gone.append(n) }
        }
        return gone
    }

    // Test switch only: change the byte in the middle of the file (inside a media file for any real backup).
    static func flipMiddleByte(_ url: URL) {
        guard let h = try? FileHandle(forUpdating: url), let size = try? h.seekToEnd(), size > 200 else { return }
        let at = size / 2
        try? h.seek(toOffset: at)
        let byte = (try? h.read(upToCount: 1))?.first ?? 0
        try? h.seek(toOffset: at)
        try? h.write(contentsOf: Data([byte ^ 0xFF]))
        try? h.close()
    }
}

/// Reads a `.capiday` from disk in pieces and checks it the way the app's
/// reader does (Public/js/capiday-format.mjs readCapiday), without holding
/// more than one piece in memory.
public enum CapidayBackupCheck {
    public static let mimetype = "application/vnd.capiday.backup+zip"
    public struct Summary: Equatable {
        public var bytes: Int64
        public var entries: Int
        public var mediaCount: Int
        public var mediaBytes: Int64
        public var backupId: String
        public var complete: Bool
    }
    private struct Entry { let name: String; let crc: UInt32; let size: Int64; let offset: Int64 }
    private static let piece = 1 << 20
    private static let safePath = try! NSRegularExpression(pattern: "^(mimetype|header\\.json|state\\.json|manifest\\.json|manifest\\.sig\\.json|media/[A-Za-z0-9-]{1,64}\\.[a-z0-9]{1,8})$")

    public static func verify(_ url: URL) throws -> Summary {
        let fail = { (d: String) in CapidayBackupError.verify(d) }
        guard let h = try? FileHandle(forReadingFrom: url) else { throw fail("open") }
        defer { try? h.close() }
        let size = Int64((try? h.seekToEnd()) ?? 0)
        func read(_ at: Int64, _ count: Int) throws -> Data {
            try h.seek(toOffset: UInt64(at))
            let d = try h.read(upToCount: count) ?? Data()
            guard d.count == count else { throw fail("short") }
            return d
        }
        func u16(_ d: Data, _ at: Int) -> Int { Int(d[d.startIndex + at]) | Int(d[d.startIndex + at + 1]) << 8 }
        func u32(_ d: Data, _ at: Int) -> UInt32 { UInt32(u16(d, at)) | UInt32(u16(d, at + 2)) << 16 }
        // First entry is `mimetype`, at offset 0.
        let lead = 30 + 8 + mimetype.utf8.count
        guard size >= Int64(lead) else { throw fail("not-capiday") }
        let head = try read(0, lead)
        guard u32(head, 0) == 0x04034b50, String(decoding: head[head.startIndex + 30 ..< head.startIndex + 38], as: UTF8.self) == "mimetype",
              String(decoding: head[head.startIndex + 38 ..< head.endIndex], as: UTF8.self) == mimetype else { throw fail("not-capiday") }
        // End of central directory (no comment written, but search like the reader does).
        let tailLen = Int(min(size, Int64(22 + 0xffff)))
        let tail = try read(size - Int64(tailLen), tailLen)
        var eocd = -1
        var i = tail.count - 22
        while i >= 0 {
            if u32(tail, i) == 0x06054b50 { eocd = i; break }
            i -= 1
        }
        // Written by our own writer: the end record is the last 22 bytes, with
        // no comment, one disk, and both counts equal.
        guard eocd >= 0, eocd == tail.count - 22 else { throw fail("no-end") }
        guard u16(tail, eocd + 4) == 0, u16(tail, eocd + 6) == 0, u16(tail, eocd + 8) == u16(tail, eocd + 10), u16(tail, eocd + 20) == 0 else { throw fail("end-fields") }
        let count = u16(tail, eocd + 10)
        let cdSize = Int64(u32(tail, eocd + 12))
        let cdStart = Int64(u32(tail, eocd + 16))
        guard cdStart + cdSize <= size else { throw fail("cd-range") }
        let cd = try read(cdStart, Int(cdSize))
        var entries: [String: Entry] = [:]
        var order: [Entry] = []
        var names: [String: Data] = [:]
        var at = 0
        for _ in 0..<count {
            guard at + 46 <= cd.count, u32(cd, at) == 0x02014b50 else { throw fail("cd-entry") }
            let method = u16(cd, at + 10)
            let crc = u32(cd, at + 16)
            let csize = Int64(u32(cd, at + 20))
            let usize = Int64(u32(cd, at + 24))
            let nameLen = u16(cd, at + 28), extraLen = u16(cd, at + 30), commentLen = u16(cd, at + 32)
            let offset = Int64(u32(cd, at + 42))
            guard at + 46 + nameLen + extraLen + commentLen <= cd.count else { throw fail("cd-entry") }
            let name = String(decoding: cd[cd.startIndex + at + 46 ..< cd.startIndex + at + 46 + nameLen], as: UTF8.self)
            guard method == 0, csize == usize else { throw fail("not-stored") }
            // Every fixed field exactly as the writer puts it (versions 20, UTF-8
            // names, time 0, date 1980-01-01, nothing extra) — a changed byte
            // anywhere in the file is caught, not only in the data.
            guard u16(cd, at + 4) == 20, u16(cd, at + 6) == 20, u16(cd, at + 8) == 0x0800, u16(cd, at + 12) == 0, u16(cd, at + 14) == 0x21,
                  extraLen == 0, commentLen == 0, u16(cd, at + 34) == 0, u16(cd, at + 36) == 0, u32(cd, at + 38) == 0 else { throw fail("cd-fields") }
            guard safePath.firstMatch(in: name, range: NSRange(name.startIndex..., in: name)) != nil, entries[name] == nil else { throw fail("path") }
            let e = Entry(name: name, crc: crc, size: usize, offset: offset)
            entries[name] = e
            order.append(e)
            names[name] = cd.subdata(in: cd.startIndex + at + 46 ..< cd.startIndex + at + 46 + nameLen)
            at += 46 + nameLen + extraLen + commentLen
        }
        guard at == cd.count, order.first?.name == "mimetype", order.first?.offset == 0 else { throw fail("cd-size") }
        // Entries one after another, nothing between them and the central directory.
        var expectedOffset: Int64 = 0
        // Every entry: local header, CRC-32 and (for state and media) SHA-256, one piece at a time.
        var sha: [String: String] = [:]
        var small: [String: Data] = [:]
        for e in order {
            guard e.offset == expectedOffset, let nameBytes = names[e.name] else { throw fail("offset") }
            let local = try read(e.offset, 30 + nameBytes.count)
            guard u32(local, 0) == 0x04034b50, u16(local, 4) == 20, u16(local, 6) == 0x0800, u16(local, 8) == 0, u16(local, 10) == 0, u16(local, 12) == 0x21,
                  u32(local, 14) == e.crc, Int64(u32(local, 18)) == e.size, Int64(u32(local, 22)) == e.size,
                  u16(local, 26) == nameBytes.count, u16(local, 28) == 0, local.suffix(nameBytes.count) == nameBytes else { throw fail("local") }
            let start = e.offset + 30 + Int64(nameBytes.count)
            guard start + e.size <= cdStart else { throw fail("range") }
            expectedOffset = start + e.size
            try h.seek(toOffset: UInt64(start))
            var left = e.size
            var crc: uLong = 0
            var hasher = SHA256()
            var keep = Data()
            let keepIt = e.name == "mimetype" || e.name == "header.json" || e.name == "manifest.json"
            while left > 0 {
                let n = Int(min(Int64(piece), left))
                // Each piece is let go as soon as it is counted (without the
                // pool, every piece read stayed in memory until the whole check
                // ended: a 500 MB file briefly took 500 MB — found in round 8).
                let ok: Bool = try autoreleasepool {
                    guard let d = try h.read(upToCount: n), d.count == n else { return false }
                    d.withUnsafeBytes { p in crc = zlib.crc32(crc, p.bindMemory(to: Bytef.self).baseAddress, uInt(n)) }
                    hasher.update(data: d)
                    if keepIt { keep.append(d) }
                    return true
                }
                guard ok else { throw fail("short") }
                left -= Int64(n)
            }
            guard UInt32(truncatingIfNeeded: crc) == e.crc else { throw fail("crc " + e.name) }
            sha[e.name] = hasher.finalize().map { String(format: "%02x", $0) }.joined()
            if keepIt { small[e.name] = keep }
        }
        guard expectedOffset == cdStart else { throw fail("gap") }
        guard let mt = small["mimetype"], String(decoding: mt, as: UTF8.self) == mimetype else { throw fail("not-capiday") }
        guard let manifestData = small["manifest.json"], let headerData = small["header.json"],
              let manifest = try? JSONSerialization.jsonObject(with: manifestData) as? [String: Any],
              let header = try? JSONSerialization.jsonObject(with: headerData) as? [String: Any] else { throw fail("json") }
        guard manifest["format"] as? String == "capiday-backup" else { throw fail("not-capiday") }
        let backupId = manifest["backupId"] as? String ?? ""
        guard !backupId.isEmpty, header["backupId"] as? String == backupId else { throw fail("backup-id") }
        guard let state = manifest["state"] as? [String: Any], let stateEntry = entries["state.json"],
              (state["size"] as? NSNumber)?.int64Value == stateEntry.size, state["sha256"] as? String == sha["state.json"] else { throw fail("state") }
        let media = manifest["media"] as? [[String: Any]] ?? []
        if let totals = manifest["totals"] as? [String: Any], (totals["mediaCount"] as? NSNumber)?.intValue != media.count { throw fail("count") }
        var mediaBytes: Int64 = 0
        for item in media {
            guard let path = item["path"] as? String, let e = entries[path],
                  (item["size"] as? NSNumber)?.int64Value == e.size, item["sha256"] as? String == sha[path] else { throw fail("media " + String(describing: item["path"] ?? "")) }
            mediaBytes += e.size
        }
        return Summary(bytes: size, entries: order.count, mediaCount: media.count, mediaBytes: mediaBytes, backupId: backupId, complete: manifest["complete"] as? Bool == true)
    }
}

/// CAP-204 · Round 8 · A "Range: bytes=a-b" header for a file of `total`
/// bytes (the iCloud restore reads a backup piece by piece). Returns the
/// first and last byte, or nil when the range is not one we answer: not
/// "bytes=", past the end, backwards, several ranges, or more than `limit`.
public enum CapidayByteRange {
    public static func parse(_ header: String, total: Int64, limit: Int64 = 32 << 20) -> (Int64, Int64)? {
        guard header.hasPrefix("bytes="), total > 0 else { return nil }
        let spec = header.dropFirst("bytes=".count)
        guard !spec.contains(",") else { return nil }
        let parts = spec.split(separator: "-", omittingEmptySubsequences: false)
        guard parts.count == 2, let from = Int64(parts[0]), from >= 0, from < total else { return nil }
        let to: Int64
        if parts[1].isEmpty { to = total - 1 } else {
            guard let asked = Int64(parts[1]) else { return nil }
            to = min(asked, total - 1)
        }
        guard to >= from, to - from < limit else { return nil }
        return (from, to)
    }
}
