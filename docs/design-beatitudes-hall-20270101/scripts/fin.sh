P="../bl/v/bin/python -W ignore"
for k in in up side verse close; do $P r_room.py $k final; done; $P r_room.py in beatitudes_room_tablet.npz final
for k in front air porch rear; do $P r_ext.py $k final; done; SKY=day $P r_ext.py front final; SKY=night $P r_ext.py front final; $P r_ext.py front beatitudes_ext_tablet.npz final; $P r_ext.py air beatitudes_ext_far.npz final; touch out/FIN
