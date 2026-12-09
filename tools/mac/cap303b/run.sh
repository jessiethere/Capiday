#!/bin/zsh
# CAP-303 · Founder decision B (2026-12-09): this install's own list of the
# automatic backups it wrote, on a NEW, dedicated Simulator (deleted at the
# end). Synthetic data only.
#   tools/mac/cap303b/run.sh <Debug .app built for the Simulator>
# The Simulator has no iCloud account: the Debug-only CapidayFakeICloud folder
# stands in for the iCloud folder, and CapidayFakeICloudUploaded (Debug only)
# reports its files as uploaded. In the folder before the app starts: the old
# phone's 3 backups (Capiday-Auto-…) and another device's 2 automatic backups
# with the new name (Capiday-Backup-Auto-…, not on this install's list).
# Steps: A six backups → only this install's own are tidied (3 newest kept);
# B after a restore (new epoch) → nothing made before is tidied; C the
# Keychain reset (stands in for a phone whose Keychain item did not come over,
# as on a new device) → the old list is foreign: nothing on it is tidied;
# D delete and reinstall (the list goes with the app) → nothing earlier tidied.
set -e
setopt null_glob
APP=$1
HERE=${0:A:h}
W=${CAP_WORK:-/tmp/capiday-cap303b}
rm -rf $W && mkdir -p $W/cloud
node $HERE/../cap302-303/legacy-backups.mjs $W/cloud > /dev/null
FIRST=$(cd $W/cloud && ls Capiday-Auto-*.capiday | head -1)
cp $W/cloud/$FIRST $W/cloud/Capiday-Backup-Auto-2026-11-20-0800.capiday
cp $W/cloud/$FIRST $W/cloud/Capiday-Backup-Auto-2026-11-21-0800.capiday
touch -t 202611200800 $W/cloud/Capiday-Backup-Auto-2026-11-20-0800.capiday
touch -t 202611210800 $W/cloud/Capiday-Backup-Auto-2026-11-21-0800.capiday
# the old phone's and the other device's files (named inside the folder)
sums() { (cd $W/cloud && shasum -a 256 Capiday-Auto-*.capiday Capiday-Backup-Auto-2026-11-2*.capiday < /dev/null) }
OTHERS=$(sums)
[[ $(print -r -- "$OTHERS" | wc -l) -eq 5 ]] || { echo "expected 5 other files"; exit 1; }
DEV=$(xcrun simctl create "Capiday CAP303 B Check" com.apple.CoreSimulator.SimDeviceType.iPhone-17 com.apple.CoreSimulator.SimRuntime.iOS-27-2)
echo "simulator $DEV"
cleanup() { xcrun simctl shutdown $DEV 2>/dev/null || true; xcrun simctl delete $DEV 2>/dev/null || true; }
trap cleanup EXIT
BID=$(/usr/libexec/PlistBuddy -c "Print :CFBundleIdentifier" "$APP/Info.plist")
xcrun simctl boot $DEV
xcrun simctl bootstatus $DEV -b > /dev/null
install() {
  xcrun simctl install $DEV $APP
  xcrun simctl spawn $DEV defaults write $BID CapidayFakeICloud $W/cloud
  xcrun simctl spawn $DEV defaults write $BID CapidayFakeICloudUploaded -bool YES
}
install
check() { # $1 label, $2 backups to make, $3 minutes on, $4 lineage reason ("" = none)
  sed -e "s#__N__#$2#" -e "s#__SHIFT__#$3#" -e "s#__LINEAGE__#$4#g" $HERE/backup.js > $W/$1.js
  local LOG=$W/$1.log
  for round in 1 2; do
    : > $LOG
    xcrun simctl launch --console-pty $DEV $BID -CapidayFakeICloud $W/cloud -CapidayFakeICloudUploaded YES -LittleDaysCheck $W/$1.js > $LOG 2>&1 &
    for i in {1..400}; do sleep 1; grep -q 'LittleDaysCheck' $LOG && break; done
    sleep 2
    xcrun simctl terminate $DEV $BID 2>/dev/null || true
    grep -m1 'LittleDaysCheck' $LOG | grep -q '"seeded":true' || break
  done
  print -r -- "$1: $(grep -m1 'LittleDaysCheck' $LOG | cut -c1-1200)"
  echo "  folder: $(cd $W/cloud && ls *.capiday | tr '\n' ' ')"
  echo "  other devices' and the old phone's backups unchanged: $([[ "$(sums)" == "$OTHERS" ]] && echo "yes (5 files, sha256)" || echo NO)"
}
check A 6 0 ""
check B 2 100 restore
xcrun simctl keychain $DEV reset
check C 3 200 ""
xcrun simctl uninstall $DEV $BID
install
check D 3 300 ""
