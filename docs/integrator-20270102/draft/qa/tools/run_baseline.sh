#!/bin/sh
# baseline: the city as it is now (no package). One browser at a time on the machine.
cd "$(dirname "$0")/.."; L=../browser.lock
for d in desktop tablet phone; do flock $L node tools/city.cjs --device $d --keep --places tools/places.json --out before --json before/raw-$d.json > before/run-$d.log 2>&1; echo "$d done $(date -u +%H:%M)" >> PROGRESS.md; done
flock $L node tools/city.cjs --device desktop --night --keep --places tools/places.json --only -door --out before --json before/raw-desktop-night.json > before/run-desktop-night.log 2>&1
echo "night done $(date -u +%H:%M)" >> PROGRESS.md; echo BASELINE-END
