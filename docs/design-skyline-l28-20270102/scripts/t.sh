P="../bl/v/bin/python -W ignore"
for m in "$@"; do (timeout 400 $P mine_sp.py plane out/pl_$m.json $m.npz >out/pl_$m.txt 2>&1; timeout 400 $P mine_sp.py float out/fl_$m.json $m.npz >out/fl_$m.txt 2>&1; timeout 400 $P see.py $m.npz >out/se_$m.txt 2>&1; touch out/done_$m) & done; wait
