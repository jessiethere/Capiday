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

// CAP-303 · Round 11 (2026-12-08, Founder: P0). No backup can say which device
// or installation made it, so nothing is deleted automatically in Build 20.
// The matrix rows that a rule can decide (Unit); the others are in
// Tests/cap303-browser.cjs (Browser, the shell stubbed) or wait for a device.
final class BackupCleanupPausedTests: XCTestCase {
    private func auto(_ day: String, _ hhmm: String = "1200", uploaded: Bool = true, legacy: Bool = false) -> CapidayBackupRetention.Item {
        .init(name: "\(legacy ? "Capiday-Auto-" : "Capiday-Backup-Auto-")\(day)-\(hhmm).capiday", date: "\(day)T\(hhmm.prefix(2)):\(hhmm.suffix(2)):00Z", uploaded: uploaded)
    }
    private let oldPhone = ["2026-11-28", "2026-11-29", "2026-11-30"]

    func testPausedInThisBuild() {
        XCTAssertTrue(CapidayBackupRetention.automaticCleanupPaused)
    }

    // 旧设备存在三份完整备份，新设备首次安装，跳过恢复并开始记录，连续创建多份备份
    func testANewPhoneMakingManyBackupsNeverPushesOutTheOldPhonesBackups() {
        var list = oldPhone.map { auto($0, legacy: true) }
        for day in 1...20 {
            list.append(auto(String(format: "2026-12-%02d", day)))
            XCTAssertEqual(CapidayBackupRetention.toDeleteAutomatically(list), [], "after the new phone's backup \(day)")
        }
        // CAP-303 as found: the same story with the new phone on Build 19
        // (old-style names, the rule that ran until Build 19): the old phone's
        // two older full backups are deleted; 11-30 stays only as November's
        // newest (one a month), and only because the old phone's were in an
        // earlier month than the new phone's.
        let build19 = oldPhone.map { auto($0, legacy: true) } + (1...20).map { auto(String(format: "2026-12-%02d", $0), legacy: true) }
        XCTAssertEqual(Set(CapidayBackupRetention.toDelete(build19)).intersection(oldPhone.map { auto($0, legacy: true).name }), [auto("2026-11-28", legacy: true).name, auto("2026-11-29", legacy: true).name])
    }

    // 两台设备交替自动备份；两台设备拥有不同手帐内容；两份大小相近但内容不同的备份
    func testTwoDevicesTakingTurnsDeleteNothing() {
        var list: [CapidayBackupRetention.Item] = []
        for day in 1...15 {
            list.append(auto(String(format: "2026-12-%02d", day), "0900"))
            list.append(auto(String(format: "2026-12-%02d", day), "2100"))
            XCTAssertEqual(CapidayBackupRetention.toDeleteAutomatically(list), [])
        }
    }

    // 用户主动删除大量媒体后创建较小备份；空备份、失败、取消（never reach the folder, and
    // even if a small one did, size is never a reason to delete)
    func testASmallerNewerBackupDeletesNothing() {
        let list = oldPhone.map { auto($0, legacy: true) } + [auto("2026-12-01"), auto("2026-12-02")]
        XCTAssertEqual(CapidayBackupRetention.toDeleteAutomatically(list), [])
    }

    // 旧版本 App 与新版本 App 共用 iCloud: Build 19's rule (toDelete) only looks at
    // "Capiday-Auto-…"; the names Build 20 writes are never among its answers.
    func testBuild19sRuleNeverDeletesABuild20Backup() {
        var list = (1...12).map { auto(String(format: "2026-12-%02d", $0)) }
        list += (1...12).map { auto(String(format: "2026-11-%02d", $0), legacy: true) }
        let build19 = CapidayBackupRetention.toDelete(list)
        XCTAssertFalse(build19.isEmpty, "Build 19 still deletes its own old-style files (stated, not prevented)")
        XCTAssertTrue(build19.allSatisfy { $0.hasPrefix("Capiday-Auto-") })
        XCTAssertFalse(build19.contains { $0.hasPrefix("Capiday-Backup-Auto-") })
    }

    // 恢复失败 / iCloud 空间不足 / 自动清理执行中断: with nothing to delete there is no
    // half-finished cleanup; a backup being restored stays protected as before.
    func testRestoringAndUnuploadedStillProtected() {
        let list = [auto("2026-12-07", uploaded: false), auto("2026-12-06"), auto("2026-12-05"), auto("2026-12-04")]
        XCTAssertEqual(CapidayBackupRetention.toDeleteAutomatically(list, protected: [auto("2026-12-04").name]), [])
    }

    func testBothNamesAreAutomaticBackups() {
        XCTAssertTrue(CapidayBackupRetention.isAuto("Capiday-Backup-Auto-2026-12-08-1030.capiday"))
        XCTAssertTrue(CapidayBackupRetention.isAuto("Capiday-Auto-2026-11-30-1200.capiday"))
        XCTAssertFalse(CapidayBackupRetention.isAuto("Capiday-Backup-2026-12-08-103000.capiday"))
    }
}
