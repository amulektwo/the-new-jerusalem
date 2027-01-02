P="../v/bin/python -W ignore"
for m in "$@"; do for g in plane float; do $P mine_sp.py $g out/${g:0:2}_$m.json $m.npz > out/${g:0:2}_$m.txt 2>&1 & done; done; wait
for m in "$@"; do grep -hE "IN VIEW|Error" out/pl_$m.txt | cut -c1-140; grep -hE "FLOATING" out/fl_$m.txt | cut -c1-140; done
