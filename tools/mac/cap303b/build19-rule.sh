#!/bin/zsh
# CAP-303 · Founder decision A: Build 19's OWN clean-up rule (its
# CapidayBackupRetention.swift and the name check in its shell, taken from a
# frozen copy of Build 19) run on a folder listing holding both name styles:
# 12 Build 20 backups "Capiday-Backup-Auto-…" (all uploaded) and 8 old-style
# "Capiday-Auto-…". Build 19 must list every one and delete none of the new.
#   tools/mac/cap303b/build19-rule.sh <frozen Build 19 checkout>
set -e
B19=$1
W=$(mktemp -d)
trap 'rm -rf "${W:?}"' EXIT
cp $B19/Packages/LittleDaysCore/Sources/LittleDaysCore/CapidayBackupRetention.swift $W/rule.swift
# the shell's name check, as Build 19 has it
sed -n '/nonisolated static func validName/,/^    }/p' $B19/Native/Sources/LittleDaysUI/WebShell/LittleDaysICloudBackup.swift | sed 's/nonisolated static //' > $W/name.swift
cat > $W/main.swift <<'SWIFT'
import Foundation
var items: [CapidayBackupRetention.Item] = []
for d in 1...12 { items.append(.init(name: String(format: "Capiday-Backup-Auto-2026-12-%02d-2100.capiday", d), date: String(format: "2026-12-%02dT21:00:00Z", d), uploaded: true)) }
for d in 1...6 { items.append(.init(name: String(format: "Capiday-Backup-AutoHold-2026-12-%02d-2200.capiday", d), date: String(format: "2026-12-%02dT22:00:00Z", d), uploaded: true)) } // N1
for d in 1...8 { items.append(.init(name: String(format: "Capiday-Auto-2026-11-%02d-2100.capiday", d + 20), date: String(format: "2026-11-%02dT21:00:00Z", d + 20), uploaded: true)) }
let listed = items.filter { validName($0.name) }.count
let gone = CapidayBackupRetention.toDelete(items)
let newGone = gone.filter { $0.hasPrefix("Capiday-Backup-") }
print("Build 19 lists \(listed) of \(items.count); would delete \(gone.count) old-style, \(newGone.count) new-style")
exit(listed == items.count && newGone.isEmpty ? 0 : 1)
SWIFT
swiftc -O -o $W/rule $W/rule.swift $W/name.swift $W/main.swift 2>&1 | grep -v "^$" || true
$W/rule
