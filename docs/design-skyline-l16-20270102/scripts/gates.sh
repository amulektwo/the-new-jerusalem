# every strict test on the given models, all tests side by side (one thread each), four at a time
P=../v/bin/python; export OMP_NUM_THREADS=1
for n in "$@"; do echo "$P mine_b.py plane out/pl_$n.json $n.npz > out/pl_$n.txt 2>&1"; echo "$P mine_b.py float out/fl_$n.json $n.npz > out/fl_$n.txt 2>&1"; echo "$P coplanar.py $n.npz out/co_$n.json > out/co_$n.txt 2>&1; $P floating.py $n.npz > out/f2_$n.txt 2>&1"; echo "$P hidden.py test $n.npz > out/hi_$n.txt 2>&1"; done | xargs -P 4 -d '\n' -I{} bash -c '{}'
for n in "$@"; do echo "=== $n"; head -${L:-9} out/pl_$n.txt | cut -c1-210; head -${L:-9} out/fl_$n.txt | cut -c1-190; grep -A5 "same facing" out/co_$n.txt | cut -c1-170; tail -2 out/f2_$n.txt | cut -c1-200; cut -c1-240 out/hi_$n.txt | head -24; done
