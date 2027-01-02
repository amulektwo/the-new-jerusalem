#!/bin/sh
# after: the same views with the packages in. PKGS = package folders in index order.
cd "$(dirname "$0")/.."; L=../browser.lock
PKGS="$(for d in ../ext/dist ../src/l15/stage-room ../rooms/dist; do [ -f $d/PACKAGE.json ] || [ -f $d/MANIFEST.json ] && printf -- '--pkg %s ' $d; done)"
mkdir -p after
for d in desktop tablet phone; do flock $L node tools/city.cjs --device $d $PKGS --places tools/places.json --out after --json after/raw-$d.json > after/run-$d.log 2>&1; echo "after $d done $(date -u +%H:%M)" >> PROGRESS.md; done
flock $L node tools/city.cjs --device desktop --night $PKGS --places tools/places.json --only -door --out after --json after/raw-desktop-night.json > after/run-desktop-night.log 2>&1
echo "after night done $(date -u +%H:%M)" >> PROGRESS.md; echo AFTER-END
