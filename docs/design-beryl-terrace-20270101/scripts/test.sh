# strict tests on the given models, two at a time
P=../v/bin/python
for n in "$@"; do
 ( $P mine_b.py plane out/pl_$n.json $n.npz > out/pl_$n.txt 2>&1; $P mine_b.py float out/fl_$n.json $n.npz > out/fl_$n.txt 2>&1 ) &
 ( $P coplanar.py $n.npz out/co_$n.json > out/co_$n.txt 2>&1; $P floating.py $n.npz > out/f2_$n.txt 2>&1; $P hidden.py test $n.npz > out/hi_$n.txt 2>&1 ) &
 wait
 head -9 out/pl_$n.txt | cut -c1-230; head -14 out/fl_$n.txt | cut -c1-200; grep -A14 "same facing" out/co_$n.txt | cut -c1-200; cat out/f2_$n.txt | head -5; cat out/hi_$n.txt | cut -c1-260
done
