#!/bin/zsh
# CAP-302 / CAP-303 · Round 11 (2026-12-08): the iPhone app's own paths on a NEW,
# dedicated Simulator (deleted at the end). Synthetic data only.
#   tools/mac/cap302-303/run.sh <Debug .app built for the Simulator> <synthetic .mp4>
# The Simulator has no iCloud account: the Debug-only CapidayFakeICloud folder
# (on the Mac) stands in for the iCloud Drive folder. Upload state is never
# "uploaded" there, so even Build 19's clean-up would delete nothing on it:
# that the app deletes nothing is shown by the Core unit tests
# (BackupCleanupPausedTests), not here. Here: the first-start offer, the
# streamed backup of a large video into the folder (named Capiday-Backup-Auto-…,
# the old phone's backups untouched), a reinstall (a new phone) restoring it
# from the folder byte for byte and playing it, and deleting by hand.
set -e
setopt null_glob
APP=$1; VIDEO=$2
HERE=${0:A:h}
W=${CAP_WORK:-/tmp/capiday-cap302-303}
PORT=${CAP_PORT:-8099}
rm -rf $W && mkdir -p $W/cloud $W/videos
cp $VIDEO $W/videos/v.mp4
MIB=$(( $(stat -f %z $VIDEO) / 1048576 ))
WANT=$(shasum -a 256 $VIDEO | cut -d' ' -f1)
node $HERE/legacy-backups.mjs $W/cloud > /dev/null
OLD_SUMS=$(cd $W/cloud && shasum -a 256 Capiday-Auto-*.capiday)
python3 $HERE/serve.py $W/videos $PORT &
SRV=$!
DEV=$(xcrun simctl create "Capiday CAP302-303 Check" com.apple.CoreSimulator.SimDeviceType.iPhone-17 com.apple.CoreSimulator.SimRuntime.iOS-27-2)
echo "simulator $DEV · video ${MIB} MiB sha256 ${WANT:0:12}…"
cleanup() { kill $SRV 2>/dev/null || true; kill $MEM 2>/dev/null || true; xcrun simctl shutdown $DEV 2>/dev/null || true; xcrun simctl delete $DEV 2>/dev/null || true; }
trap cleanup EXIT
BID=$(/usr/libexec/PlistBuddy -c "Print :CFBundleIdentifier" "$APP/Info.plist")
xcrun simctl boot $DEV
xcrun simctl bootstatus $DEV -b > /dev/null
xcrun simctl install $DEV $APP
fake() { xcrun simctl spawn $DEV defaults write $BID CapidayFakeICloud $W/cloud; }
fake
# Memory: the app's process and its WebKit content process(es) on this Simulator
# (children of its launchd_sim), total RSS, sampled every 0.5 s.
: > $W/mem.txt
( while true; do
    L=$(ps -A -o pid=,command= | grep "launchd_sim" | grep "$DEV" | grep -v grep | awk '{print $1}' | head -1)
    if [[ -n $L ]]; then
      T=$(ps -A -o ppid=,rss=,command= | awk -v root=$L '$1==root && ($0 ~ /WebKit.WebContent/ || $0 ~ /LittleDays.app\/LittleDays/) {t+=$2} END{print t+0}')
      echo "$(date +%s) $T" >> $W/mem.txt
    fi
    sleep 0.5
  done ) &
MEM=$!
check() { # $1 script, $2 label, $3 seconds, $4 "reload": also wait (up to $3 s) for the App to open again after the check
  local LOG=$W/$2.log
  : > $LOG
  xcrun simctl launch --console-pty $DEV $BID -CapidayFakeICloud $W/cloud -LittleDaysCheck $W/$1 > $LOG 2>&1 &
  for i in {1..$3}; do sleep 1; grep -q 'LittleDaysCheck' $LOG && break; done
  if [[ $4 == reload ]]; then
    for i in {1..$3}; do sleep 1; sed -n '/LittleDaysCheck/,$p' $LOG | grep -q 'home rendered' && break; done
    RELOADED_AT=$(date +%s)
  fi
  sleep 3
  xcrun simctl terminate $DEV $BID 2>/dev/null || true
  print -r -- "$2: $(grep -m1 'LittleDaysCheck' $LOG | cut -c1-900)"
}
peak() { awk -v a=$1 -v b=$2 '$1>=a && $1<=b && $2>m {m=$2} END{printf "%.0f MiB", m/1024}' $W/mem.txt; }
for f in s1-seed s1-backup s2-restore s2-verify s3-manage; do
  sed -e "s#__URL__#http://127.0.0.1:$PORT/v.mp4#" -e "s#__MIB__#$MIB#g" -e "s#__NAME__#Capiday-Auto-2026-11-28-2100.capiday#" $HERE/$f.js > $W/$f.js
done
A=$(date +%s); check s1-seed.js seed 300; B=$(date +%s); echo "  simulator peak (seed): $(peak $A $B)"
A=$(date +%s); check s1-backup.js backup 900; B=$(date +%s); echo "  simulator peak (backup): $(peak $A $B)"
echo "folder after the backup:"; (cd $W/cloud && ls -l *.capiday | awk '{print "  " $5, $9}')
NEW=$(cd $W/cloud && ls Capiday-Backup-Auto-*.capiday | head -1)
echo "  the old phone's backups unchanged: $([[ "$(cd $W/cloud && shasum -a 256 Capiday-Auto-*.capiday)" == "$OLD_SUMS" ]] && echo yes || echo NO)"
echo "  read back on the Mac: $(node $HERE/verify.mjs $W/cloud/$NEW)"
echo "  expected video sha256: $WANT"
xcrun simctl uninstall $DEV $BID
xcrun simctl install $DEV $APP
fake
A=$(date +%s); check s2-restore.js restore 900; B=$(date +%s); echo "  simulator peak (restore, launch included): $(peak $A $B)"
check s2-verify.js verify 300
check s3-manage.js manage 120
echo "folder at the end:"; (cd $W/cloud && ls *.capiday | sed 's/^/  /')
