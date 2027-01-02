# three more random draws on each model, openings, walking, site, scripture with one-word controls (about 2 minutes)
P="../v/bin/python -W ignore"; sha256sum -c out/models.sha || exit 1
(for m in ext_desktop ext_tablet ext_far; do $P probe.py well_$m.npz > out/s2_well_$m.npz.txt 2>&1 & done; wait); (for m in room_desktop room_tablet; do $P probe.py well_$m.npz > out/s2_well_$m.npz.txt 2>&1 & done; $P sitefit.py > out/site.txt & wait); ($P openings.py > out/openings.txt & $P walk.py > out/walk.txt & wait)
mkdir -p ctl; cp ck.py ctl/
for e in 's/draw water/drew water/' 's/the water of/the waters of/'; do sed "$e" plan.py > ctl/plan.py; (cd ctl; KJV=../../city/data/sources/kjv.json ../../v/bin/python -c "import plan; print('CONTROL NOT CAUGHT')" 2>&1 | tail -1 | cut -c1-120); done > out/verse_control.txt
$P -c "import plan;print('exact Isaiah 12:3:',' '.join(plan.WORDS)==plan.KJ,'| the well carries the last words of Revelation 22:17:',plan.KR.endswith(' '.join(plan.WELL)))" >> out/verse_control.txt
cat out/s2_well_*.txt out/site.txt out/openings.txt out/walk.txt out/verse_control.txt | cut -c1-260; sha256sum -c out/models.sha
