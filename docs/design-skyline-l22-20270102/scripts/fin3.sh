# the remaining final pictures, outside first
P="../v/bin/python -W ignore"; r(){ $P r_room.py "$@" final >/dev/null 2>&1; }; e(){ $P r_ext.py "$@" final >/dev/null 2>&1; }
(e front; e porch; e dome; e air; e front well_ext_tablet.npz; SKY=day e front; r tree) & (e fall; e trees; e rear; SKY=night e front; e air well_ext_far.npz; r up; r in well_room_tablet.npz) & wait; touch out/FIN3
