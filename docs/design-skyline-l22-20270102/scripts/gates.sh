# every gate on the frozen files: same plane, floating, see-through (about 2 minutes)
sha256sum -c out/models.sha || exit 1
bash t.sh well_ext_desktop; bash t.sh well_room_desktop; bash t.sh well_ext_tablet well_ext_far; bash t.sh well_room_tablet
