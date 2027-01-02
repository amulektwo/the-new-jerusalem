# every final picture, full size, two at a time
P="../v/bin/python -W ignore"; r(){ $P r_room.py "$@" final >/dev/null 2>&1; }; e(){ $P r_ext.py "$@" final >/dev/null 2>&1; }
(r in; r up; r wing; r tree; r in pav_room_tablet.npz; e porch; e rear; e wing; SKY=day e front) & (r verse; r water; r rest; e front; e air; e tent; e front pav_ext_tablet.npz; e air pav_ext_far.npz; SKY=night e front) & wait; touch out/FIN
