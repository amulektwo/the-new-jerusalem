# three fresh random draws on each model, then openings, walking, site, and the scripture controls
P="../v/bin/python -W ignore"; sha256sum -c out/models.sha || exit 1
(for m in ext_desktop ext_tablet ext_far room_desktop room_tablet; do $P probe.py pav_$m.npz > out/s2_pav_$m.npz.txt 2>&1 & done; wait); cat out/s2_*
$P openings.py | cut -c1-260 | tee out/openings.txt; $P walk.py | tee out/walk.txt; $P sitefit.py | tee out/site.txt
for e in 's/peaceable habitation/peaceful habitation/' 's/manner of fruits/manners of fruits/'; do mkdir -p ctl; sed "$e" plan.py > ctl/plan.py; cp ck.py ctl/; (cd ctl; KJV=../../city/data/sources/kjv.json ../../v/bin/python -c "import plan; print('CONTROL NOT CAUGHT')" 2>&1 | tail -1 | cut -c1-80); rm -r ctl; done | tee out/verse_control.txt
$P -c "import plan;print('exact Isaiah 32:18:',' '.join(plan.WORDS)==plan.KJ,'| words on the tree beds inside Revelation 22:2:',' '.join(plan.TREE) in plan.KR)" | tee -a out/verse_control.txt; sha256sum -c out/models.sha
