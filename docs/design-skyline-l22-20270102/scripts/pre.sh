P="../v/bin/python -W ignore"
$P ext.py & $P room.py & wait
(for v in in well; do $P r_room.py $v; done) & (for v in front dome; do $P r_ext.py $v; done) & $P mine_sp.py plane out/pl_well_room_desktop.json well_room_desktop.npz > out/pl_well_room_desktop.txt & wait
