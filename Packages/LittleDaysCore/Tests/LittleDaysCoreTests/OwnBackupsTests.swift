import XCTest
@testable import LittleDaysCore

/// CAP-303 · Round 11, Founder decision B: this install's own list of the
/// automatic backups it wrote. Synthetic names and ids only.
final class OwnBackupsTests: XCTestCase {
    private let token = "token-this-phone"
    private func name(_ day: String, _ hhmm: String = "2100", legacy: Bool = false) -> String {
        "\(legacy ? "Capiday-Auto-" : "Capiday-Backup-Auto-")\(day)-\(hhmm).capiday"
    }
    private func item(_ day: String, _ hhmm: String = "2100", uploaded: Bool = true, legacy: Bool = false) -> CapidayBackupRetention.Item {
        .init(name: name(day, hhmm, legacy: legacy), date: "\(day)T\(hhmm.prefix(2)):\(hhmm.suffix(2)):00Z", uploaded: uploaded)
    }
    private func id(_ name: String) -> String { "id-" + name }
    /// This install wrote one automatic backup a day, 2026-12-01 … 12-<days>.
    private func ownList(days: Int, epoch: String = "e1") -> (CapidayOwnBackups, [CapidayBackupRetention.Item]) {
        var list = CapidayOwnBackups(installToken: token, epoch: epoch)
        var items: [CapidayBackupRetention.Item] = []
        for d in 1...days {
            let day = String(format: "2026-12-%02d", d)
            list.add(name: name(day), backupId: id(name(day)), at: "\(day)T21:00:00Z")
            items.append(item(day))
        }
        return (list, items)
    }
    private let oldPhone = ["2026-11-28", "2026-11-29", "2026-11-30"]

    func testOwnBackupsAreTidiedByTheOldRuleAndNothingElse() {
        let (list, own) = ownList(days: 10)
        let others = oldPhone.map { item($0, legacy: true) } + [item("2026-12-05", "0900"), item("2026-12-06", "0900")] // another phone, new names
        let gone = list.toDelete(own + others, token: token, headerId: id)
        XCTAssertEqual(Set(gone), Set((1...7).map { name(String(format: "2026-12-%02d", $0)) }))
        XCTAssertTrue(Set(gone).isDisjoint(with: others.map(\.name)), "another device's backups are never deleted")
    }

    func testNothingWhileTheNewestOwnBackupIsStillUploading() {
        var (list, own) = ownList(days: 10)
        list.add(name: name("2026-12-11"), backupId: id(name("2026-12-11")), at: "x")
        own.append(item("2026-12-11", uploaded: false))
        XCTAssertEqual(list.toDelete(own, token: token, headerId: id), [])
    }

    func testTheNewestBackupsAreAlwaysKept() {
        let (list, own) = ownList(days: 3)
        XCTAssertEqual(list.toDelete(own, token: token, headerId: id), [])
        let (list5, own5) = ownList(days: 5)
        let gone = list5.toDelete(own5, token: token, headerId: id)
        XCTAssertFalse(gone.contains(name("2026-12-05")))
        XCTAssertEqual(gone.count, 2)
    }

    // 5 · missing, damaged or another token: nothing
    func testAListFromAnotherInstallOrDeviceDeletesNothing() {
        let (list, own) = ownList(days: 10)
        XCTAssertEqual(list.toDelete(own, token: "token-new-phone", headerId: id), [])
        XCTAssertEqual(list.toDelete(own, token: nil, headerId: id), [])
        XCTAssertEqual(list.toDelete(own, token: "", headerId: id), [])
    }

    func testCurrentListStartsOverWhenMissingDamagedOrForeign() {
        let (list, own) = ownList(days: 10)
        let data = list.encoded()
        XCTAssertEqual(CapidayOwnBackups.current(stored: data, token: token).reason, "ok")
        for (stored, reason) in [(nil, "missing"), (Data("{broken".utf8), "damaged"), (data, "foreign")] as [(Data?, String)] {
            let (fresh, why) = CapidayOwnBackups.current(stored: stored, token: reason == "foreign" ? "token-new-phone" : token)
            XCTAssertEqual(why, reason)
            XCTAssertTrue(fresh.entries.isEmpty)
            // every file the old list named is now of unknown origin
            XCTAssertEqual(fresh.toDelete(own, token: fresh.installToken, headerId: id), [], reason)
        }
        var wrongVersion = list
        wrongVersion.version = 99
        XCTAssertEqual(CapidayOwnBackups.current(stored: wrongVersion.encoded(), token: token).reason, "damaged")
    }

    // 8 · a restore / new journal: earlier backups lose their clean-up right
    func testANewEpochProtectsEverythingBeforeIt() {
        var (list, own) = ownList(days: 10)
        list.newEpoch("e2")
        XCTAssertEqual(list.toDelete(own, token: token, headerId: id), [])
        for d in 11...15 {
            let day = String(format: "2026-12-%02d", d)
            list.add(name: name(day), backupId: id(name(day)), at: "x")
            own.append(item(day))
        }
        let gone = Set(list.toDelete(own, token: token, headerId: id))
        XCTAssertEqual(gone, [name("2026-12-11"), name("2026-12-12")])
    }

    // 6 · a listed file whose header names another backup (or can't be read)
    func testAHeaderThatDoesNotMatchIsSkipped() {
        let (list, own) = ownList(days: 10)
        let swapped = name("2026-12-02")
        let unreadable = name("2026-12-03")
        let gone = Set(list.toDelete(own, token: token) { n in n == swapped ? "id-someone-else" : n == unreadable ? nil : self.id(n) })
        XCTAssertFalse(gone.contains(swapped))
        XCTAssertFalse(gone.contains(unreadable))
        XCTAssertTrue(gone.contains(name("2026-12-01")))
    }

    // 1 · old-style names and manual backups are never on the list
    func testLegacyAndManualNamesNeverJoinTheList() {
        var list = CapidayOwnBackups(installToken: token)
        list.add(name: name("2026-12-01", legacy: true), backupId: "a", at: "x")
        list.add(name: "Capiday-Backup-2026-12-01.capiday", backupId: "b", at: "x")
        list.add(name: "../Capiday-Backup-Auto-x.capiday", backupId: "c", at: "x")
        list.add(name: name("2026-12-01"), backupId: "", at: "x")
        XCTAssertTrue(list.entries.isEmpty)
    }

    func testProtectedAndForgottenFiles() {
        var (list, own) = ownList(days: 10)
        let restoring = name("2026-12-01")
        XCTAssertFalse(list.toDelete(own, token: token, protected: [restoring], headerId: id).contains(restoring))
        own.removeAll { $0.name == name("2026-12-02") }
        list.forget(missingFrom: Set(own.map(\.name)))
        XCTAssertEqual(list.entries.count, 9)
    }

    // The 'new phone skipped the restore' story with the list in place.
    func testANewPhoneOnlyEverTidiesItsOwn() {
        var newPhone = CapidayOwnBackups(installToken: "token-new-phone")
        var folder = oldPhone.map { item($0, legacy: true) } + (1...3).map { item(String(format: "2026-11-%02d", $0 + 24), "0800") }
        let before = Set(folder.map(\.name))
        for d in 1...30 {
            let day = String(format: "2026-12-%02d", d)
            newPhone.add(name: name(day, "0700"), backupId: id(name(day, "0700")), at: "x")
            folder.append(item(day, "0700"))
            let gone = Set(newPhone.toDelete(folder, token: "token-new-phone", headerId: id))
            XCTAssertTrue(gone.isDisjoint(with: before))
            folder.removeAll { gone.contains($0.name) }
        }
        XCTAssertTrue(before.isSubset(of: Set(folder.map(\.name))))
        XCTAssertEqual(folder.filter { $0.name.contains("0700") }.count, 3)
    }

    // QA-134 D1: an incomplete backup never joins the list, so three of them
    // can't push this install's complete backups out.
    func testIncompleteBackupsNeverJoinTheListNorPushCompleteOnesOut() {
        var (list, own) = ownList(days: 4)
        for d in 5...7 {
            let day = String(format: "2026-12-%02d", d)
            list.add(name: name(day), backupId: id(name(day)), complete: false, at: "x")
            own.append(item(day))
        }
        XCTAssertEqual(list.entries.count, 4)
        let gone = Set(list.toDelete(own, token: token, headerId: id))
        XCTAssertEqual(gone, [name("2026-12-01")], "only the oldest complete one; the 3 newest complete ones stay")
        XCTAssertTrue(gone.isDisjoint(with: (5...7).map { name(String(format: "2026-12-%02d", $0)) }))
    }

    // QA-134 D6: a file whose date can't be read is never deleted; the 3 most
    // recently listed stay even if their file dates say they are old (clock).
    func testUnreadableDatesAndAClockThatJumped() {
        var (list, own) = ownList(days: 8)
        own[0].date = ""
        own[1].date = "not a date"
        XCTAssertFalse(Set(list.toDelete(own, token: token, headerId: id)).contains(own[0].name))
        XCTAssertFalse(Set(list.toDelete(own, token: token, headerId: id)).contains(own[1].name))
        // the next three were written with the clock set far back
        for (i, d) in ["2025-01-01", "2025-01-02", "2025-01-03"].enumerated() {
            let n = name("2026-12-2\(i)")
            list.add(name: n, backupId: id(n), at: "x")
            own.append(.init(name: n, date: "\(d)T09:00:00Z", uploaded: true))
        }
        let gone = Set(list.toDelete(own, token: token, headerId: id))
        XCTAssertTrue(gone.isDisjoint(with: (0...2).map { name("2026-12-2\($0)") }), "the 3 most recently listed are kept")
    }

    func testADuplicateNameIsReturnedOnce() {
        var (list, own) = ownList(days: 6)
        own.append(own[0])
        list.add(name: own[0].name, backupId: id(own[0].name), at: "x")
        let gone = list.toDelete(own, token: token, headerId: id)
        XCTAssertEqual(gone.count, Set(gone).count)
    }

    func testHeaderInfoReadsCompleteness() throws {
        let url = try XCTUnwrap(Bundle.module.url(forResource: "synthetic-small", withExtension: "capiday", subdirectory: "Fixtures"))
        XCTAssertEqual(CapidayBackupHeader.info(of: url), .init(backupId: "00000000-0000-4000-8000-000000000001", complete: true))
        // made by the same JS writer with a photo missing on the device
        let incomplete = try XCTUnwrap(Bundle.module.url(forResource: "synthetic-incomplete", withExtension: "capiday", subdirectory: "Fixtures"))
        XCTAssertEqual(CapidayBackupHeader.info(of: incomplete), .init(backupId: "00000000-0000-4000-8000-000000000002", complete: false))
    }

    // N1: backups whose upload failed (or is still going) never count among
    // the newest kept: 3 newer uploaded ones must exist before one is deleted.
    func testOnlyUploadedBackupsCountTowardTheOnesKept() {
        var (list, own) = ownList(days: 5)
        // 12-06, 12-07 written later; 12-06's upload failed, 12-07 uploaded
        for (d, up) in [("2026-12-06", false), ("2026-12-07", true)] {
            list.add(name: name(d), backupId: id(name(d)), at: "x")
            own.append(item(d, uploaded: up))
        }
        let gone = Set(list.toDelete(own, token: token, headerId: id))
        // uploaded, newest first: 12-07, 12-05, 12-04 → only 12-01..12-03 may go
        XCTAssertFalse(gone.contains(name("2026-12-04")))
        XCTAssertFalse(gone.contains(name("2026-12-06")))
        XCTAssertTrue(gone.isSubset(of: (1...3).map { name(String(format: "2026-12-%02d", $0)) }))
        XCTAssertEqual(own.filter { $0.uploaded && !gone.contains($0.name) }.count >= 3, true)
    }

    // N1: a backup made while the new epoch was unconfirmed ("AutoHold") never
    // joins the list and is never deleted.
    func testHoldBackupsNeverJoinTheListNorAreDeleted() {
        var (list, own) = ownList(days: 8)
        let hold = "Capiday-Backup-AutoHold-2026-12-09-2100.capiday"
        XCTAssertFalse(CapidayBackupRetention.isOwnAutoName(hold))
        XCTAssertTrue(CapidayBackupRetention.isAuto(hold), "the shell still saves it as an automatic backup")
        XCTAssertTrue(CapidayBackupWriter.validName(hold))
        // Build 19's rule (legacy prefix only) never deletes it either
        XCTAssertFalse(CapidayBackupRetention.toDelete((0..<12).map { .init(name: "Capiday-Backup-AutoHold-2026-12-\(String(format: "%02d", $0 + 1))-2100.capiday", date: "2026-12-\(String(format: "%02d", $0 + 1))T21:00:00Z", uploaded: true) }).contains { $0.hasPrefix("Capiday-Backup-AutoHold-") })
        list.add(name: hold, backupId: "id-hold", at: "x")
        XCTAssertFalse(list.entries.contains { $0.name == hold })
        own.append(.init(name: hold, date: "2026-12-09T21:00:00Z", uploaded: true))
        XCTAssertFalse(list.toDelete(own, token: token, headerId: { _ in "id-hold" }).contains(hold))
    }

    // Build 20 (Founder decision 6): automatic clean-up is off; the rule
    // above is kept and tested for a later build.
    func testBuild20DeletesNothingAutomatically() {
        let (list, own) = ownList(days: 30)
        XCTAssertFalse(CapidayOwnBackups.automaticCleanupEnabled)
        XCTAssertFalse(list.toDelete(own, token: token, headerId: id).isEmpty, "the rule itself would tidy")
        XCTAssertEqual(list.toDeleteNow(own, token: token, headerId: id), [])
    }

    // The header reader, on the synthetic fixture the JS writer made.
    func testHeaderReaderReadsTheBackupId() throws {
        let url = try XCTUnwrap(Bundle.module.url(forResource: "synthetic-small", withExtension: "capiday", subdirectory: "Fixtures"))
        XCTAssertEqual(CapidayBackupHeader.backupId(of: url), "00000000-0000-4000-8000-000000000001")
    }

    func testHeaderReaderRefusesWhatIsNotABackup() throws {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: dir) }
        let fixture = try XCTUnwrap(Bundle.module.url(forResource: "synthetic-small", withExtension: "capiday", subdirectory: "Fixtures"))
        let whole = try Data(contentsOf: fixture)
        let cases: [String: Data] = [
            "empty": Data(),
            "text": Data("not a zip at all, just words".utf8),
            "cut": whole.prefix(whole.count / 2),
        ]
        for (label, data) in cases {
            let url = dir.appendingPathComponent(label)
            try data.write(to: url)
            XCTAssertNil(CapidayBackupHeader.backupId(of: url), label)
        }
        XCTAssertNil(CapidayBackupHeader.backupId(of: dir.appendingPathComponent("missing")))
    }
}
