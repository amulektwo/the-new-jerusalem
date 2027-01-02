P="../bl/v/bin/python -W ignore"
K=$(grep -oE "'[a-z]+':\(\(" r_room.py | tr -d "':(" ); X=$(grep -oE "'[a-z]+':\(\(" r_ext.py | tr -d "':(")
for k in $X; do $P r_ext.py $k final; done; for k in $K; do $P r_room.py $k final; done
SKY=day $P r_ext.py front final; SKY=night $P r_ext.py front final; $P r_room.py in emerald_room_tablet.npz final; $P r_ext.py front emerald_ext_tablet.npz final; $P r_ext.py air emerald_ext_far.npz final; touch out/FIN
