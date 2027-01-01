P=$PWD/../bl/v/bin/python; C=../qa/fixed/clip.py
$P dome_ext.py; $P dome_room.py; $P dome_far.py; cp dome_ext.npz dome_ext_raw.npz; cp dome_room.npz dome_room_raw.npz
$P $C dome_ext.npz & $P $C dome_room.npz & wait
for k in x1 x2; do $P lod_dome.py $k & done; $P lod_dome.py r1 & $P lod_dome.py r2 & wait
$P $C dome_ext_desktop.npz & $P $C dome_ext_tablet.npz & $P $C dome_room_desktop.npz & $P $C dome_room_tablet.npz & wait
for f in dome_far dome_ext_tablet dome_room_tablet dome_ext_desktop dome_room_desktop; do $P mine_dome.py plane out/pl_$f.json $f.npz > out/pl_$f.txt 2>&1 & $P mine_dome.py float out/fl_$f.json $f.npz > out/fl_$f.txt 2>&1; wait; done
echo done > out/PIPE_DONE
