# every gate on the frozen files, one model at a time; logs go to out/
P="../v/bin/python -W ignore"; sha256sum -c out/models.sha || exit 1
for m in pav_ext_desktop pav_room_desktop pav_ext_tablet pav_room_tablet pav_ext_far; do bash t.sh $m; done
