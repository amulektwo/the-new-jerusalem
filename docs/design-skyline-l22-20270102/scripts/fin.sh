# every final picture, full size
P="../v/bin/python -W ignore"; r(){ $P r_room.py "$@" final >/dev/null 2>&1; }; e(){ $P r_ext.py "$@" final >/dev/null 2>&1; }
(r in; r well; r up; r tree; r in well_room_tablet.npz; r door; e porch; e rear; SKY=day e front) & (r verse; r water; r rest; e front; e fall; e dome; e trees; e air; e front well_ext_tablet.npz; e air well_ext_far.npz; SKY=night e front) & wait; touch out/FIN
