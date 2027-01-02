# every final picture, full size, two at a time
P="../v/bin/python -W ignore"; r(){ $P r_room.py "$@" final >/dev/null 2>&1; }; e(){ $P r_ext.py "$@" final >/dev/null 2>&1; }
(r verse; r in; r up; r stair; r in lamp_room_tablet.npz; e porch; SKY=day e front) & (e front; e air; r walk; r down; e lamp; e path; e rear; e front lamp_ext_tablet.npz; e air lamp_ext_far.npz; SKY=night e front) & wait; touch out/FIN
