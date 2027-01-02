# the ten outside pictures again, with deeper topaz and jacinth
P="../v/bin/python -W ignore"; e(){ $P r_ext.py "$@" final >/dev/null 2>&1; }
(e porch; e wing; e tent; e rear; SKY=day e front) & (e front; SKY=night e front; e air; e front pav_ext_tablet.npz; e air pav_ext_far.npz) & wait; touch out/FIN2
