#!/usr/bin/env bash
# bakes every room, two at a time, low priority; finished ones are skipped
cd "$(dirname "$0")/../work"; PY=/tmp/claude-0/s/723917656569/scratchpad/v/bin/python
{ for k in l13 l20 l24 l25 l14 l17 l22 l27 l28 l12 l16 l18 l23; do echo "$k tablet 32"; done; for k in l13 l20 l24 l25 l14 l17 l22 l27 l28 l12 l16 l18 l23; do echo "$k desktop 24"; done; } |
xargs -P 2 -L 1 bash -c 'k=$0; l=$1; s=$2; if [ -s "${k}_$l.ok" ]; then exit 0; fi; if THREADS=2 nice -n 10 '"$PY"' -W ignore ../tools/bake_room.py $k $l $s > ../logs/bake_${k}_$l.log 2>&1; then date > ${k}_$l.ok; else echo "FAIL $k $l" >> ../logs/queue.fail; fi'
echo "queue finished $(date -u +%H:%M)" >> ../logs/queue.done
