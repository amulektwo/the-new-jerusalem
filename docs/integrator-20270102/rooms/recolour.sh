#!/usr/bin/env bash
# recolour finished rooms from their stored light (seconds each), three at a time. usage: recolour.sh [key_level ...]
cd "$(dirname "$0")/../work"; PY=/tmp/claude-0/s/723917656569/scratchpad/v/bin/python
for i in ${@:-$(ls *.ok | sed 's/.ok//')}; do echo "${i%_*} ${i#*_}"; done | xargs -P 3 -L 1 bash -c 's=32; [ $1 = desktop ] && s=24; nice -n 3 '"$PY"' -W ignore ../tools/bake_room.py $0 $1 $s 2>&1 | tail -1'
