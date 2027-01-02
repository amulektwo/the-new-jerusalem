# assemble the branch folder from the work folder, with checksums
D=../nj/docs/design-skyline-l27-20270102; mkdir -p $D/pictures $D/packet $D/test-logs $D/scripts $D/models
cp pav_*.npz $D/models/; cp *.py *.sh $D/scripts/; cp $1/ext_*.png $D/pictures/; cp out/room_*.png out/site_map.jpg $D/pictures/; cp out/*.txt out/models.sha out/GATES-SEAT.md $D/test-logs/; cp packet/* $D/packet/; cp out/RESULT.md out/NJ-L27-PAVILION-OF-PEACE-DESIGN.html $D/; rm -f $D/CHECKPOINT.md
(cd $D; find . -type f ! -name SHA256SUMS | sort | xargs sha256sum > SHA256SUMS; echo "files $(wc -l < SHA256SUMS) bad $(sha256sum -c SHA256SUMS | grep -vc ': OK$')"; sha256sum RESULT.md packet/INTEGRATOR-PACKET.md; cut -c1-64 test-logs/models.sha | while read h; do grep -c $h SHA256SUMS; done | sort | uniq -c)
