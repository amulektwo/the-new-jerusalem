cd /tmp/claude-0/s/066766038085/scratchpad/hall28; P="../bl/v/bin/python -W ignore"
for k in front air porch rear; do $P r_ext.py $k final; done; SKY=day $P r_ext.py front final; SKY=night $P r_ext.py front final; $P r_ext.py front l28_ext_tablet.npz final; $P r_ext.py distant l28_ext_far.npz final; $P r_ext.py air l28_ext_far.npz final
for k in in up side close verse verse2 back; do $P r_room.py $k final; done; $P r_room.py in l28_room_tablet.npz final; touch out/FIN
