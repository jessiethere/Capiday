import XCTest
@testable import LittleDaysCore

// Round 9 (CAP-257) · The iCloud retention rule (keep the 3 newest + the newest
// of each of the last 6 months; nothing until the newest has uploaded).
// Synthetic names and dates only.
final class BackupRetentionTests: XCTestCase {
    private func item(_ day: String, uploaded: Bool = true, auto: Bool = true) -> CapidayBackupRetention.Item {
        let stem = day.replacingOccurrences(of: "-", with: "")
        return .init(name: "\(auto ? "Capiday-Auto-" : "Capiday-Backup-")\(stem).capiday", date: "\(day)T12:00:00Z", uploaded: uploaded)
    }

    func testNothingDeletedUntilTheNewestHasUploaded() {
        let list = [item("2026-12-07", uploaded: false), item("2026-12-06"), item("2026-12-05"), item("2026-12-04"), item("2026-12-03")]
        XCTAssertEqual(CapidayBackupRetention.toDelete(list), [])
    }

    func testKeepsThreeNewestAndOnePerMonth() {
        let list = [item("2026-12-07"), item("2026-12-06"), item("2026-12-05"), item("2026-12-04"), item("2026-12-01"),
                    item("2026-11-20"), item("2026-11-02"), item("2026-10-15")]
        let gone = Set(CapidayBackupRetention.toDelete(list))
        XCTAssertEqual(gone, [item("2026-12-04").name, item("2026-12-01").name, item("2026-11-02").name])
    }

    func testFewerThanThreeNeverDeleted() {
        XCTAssertEqual(CapidayBackupRetention.toDelete([item("2026-12-07"), item("2026-12-06")]), [])
        XCTAssertEqual(CapidayBackupRetention.toDelete([]), [])
    }

    func testManualBackupsAndOtherFilesAreNeverTouched() {
        let list = [item("2026-12-07"), item("2026-12-06"), item("2026-12-05"),
                    item("2026-12-04", auto: false), item("2026-12-03", auto: false)]
        XCTAssertEqual(CapidayBackupRetention.toDelete(list), [])
    }

    func testABackupBeingRestoredIsKept() {
        let list = [item("2026-12-07"), item("2026-12-06"), item("2026-12-05"), item("2026-12-04")]
        XCTAssertEqual(CapidayBackupRetention.toDelete(list), [item("2026-12-04").name])
        XCTAssertEqual(CapidayBackupRetention.toDelete(list, protected: [item("2026-12-04").name]), [])
    }

    // What CAP-257 is about: each new file pushes the oldest of the "3 newest"
    // out. So every file that reaches the folder must be a real backup. The
    // page never hands over an empty journal (automatic or by hand, round 9),
    // and the shell copies in — then prunes — only a file whose size checked;
    // a failed or cancelled backup leaves the list as it was, so this rule is
    // never asked again because of it. Here: the same list, unchanged, gives
    // the same answer (nothing more is deleted by a second call).
    func testSameListSameAnswer() {
        let list = [item("2026-12-07"), item("2026-12-06"), item("2026-12-05"), item("2026-11-30")]
        let first = CapidayBackupRetention.toDelete(list)
        XCTAssertEqual(first, [])  // 11-30 is its month's newest
        XCTAssertEqual(CapidayBackupRetention.toDelete(list), first)
    }

    func testAnEmptyBackupWouldPushOutARealOne() {
        // Documents the risk the page now prevents: with three real backups
        // from one month, one more (empty) file makes the oldest real one go.
        let real = [item("2026-12-06"), item("2026-12-05"), item("2026-12-04")]
        XCTAssertEqual(CapidayBackupRetention.toDelete(real), [])
        XCTAssertEqual(CapidayBackupRetention.toDelete(real + [item("2026-12-07")]), [item("2026-12-04").name])
    }
}
