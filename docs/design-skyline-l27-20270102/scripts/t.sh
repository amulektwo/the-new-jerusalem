P="../v/bin/python -W ignore"; export OMP_NUM_THREADS=1
for m in "$@"; do (timeout 280 $P mine_sp.py plane out/pl_$m.json $m.npz >out/pl_$m.txt 2>&1)& (timeout 280 $P mine_sp.py float out/fl_$m.json $m.npz >out/fl_$m.txt 2>&1)& (timeout 280 $P see.py $m.npz >out/se_$m.txt 2>&1)& done; wait
for m in "$@"; do grep -hE "IN VIEW|FLOATING|sight lines|Error" out/pl_$m.txt out/fl_$m.txt out/se_$m.txt | cut -c1-330; done
