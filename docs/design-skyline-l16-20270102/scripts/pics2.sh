# real-place, tablet and far pictures
export TH=1; P=../v/bin/python; mkdir -p pic
cat <<L | xargs -P 3 -d '\n' -I{} bash -c '{} > /dev/null 2>> out/pics.log'
$P r_site.py road pic/site_from_the_road.png 14 1000
$P r_site.py garden pic/site_from_behind.png 14 1000
$P r_site.py aerial pic/site_aerial.png 12 950
$P r_room.py tree tab_room_tablet.npz pic/room_tablet.png 16 850
$P r_ext.py front tab_ext_tablet.npz pic/ext_tablet.png dusk 16 800
$P r_ext.py far tab_far.npz pic/far.png dusk 14 800
L
echo done > pic/DONE2
