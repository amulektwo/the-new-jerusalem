# the final pictures, four at a time, one thread each
export TH=1; P=../v/bin/python; D=sun_ext_desktop.npz; G=sun_room_desktop.npz; X="$P r_ext.py"; Q="$P r_room.py"; mkdir -p pic; rm -f pic/DONE
cat <<L | xargs -P 4 -d '\n' -I{} bash -c '{} > /dev/null 2>> out/pics.log'
$X front $D pic/ext_front_dusk.png dusk 24 1100
$Q door $G pic/room_door.png 20 1000
$Q sun $G pic/room_sun.png 20 1000
$X street $D pic/ext_street.png dusk 24 1100
$P r_site.py aerial pic/site_aerial.png 14 1100
$P r_site.py road pic/site_from_the_road.png 16 1100
$X front $D pic/ext_front_day.png day 18 1000
$P r_site.py garden pic/site_from_the_garden.png 16 1100
$P r_site.py front pic/site_front_side.png 12 1000
$X front $D pic/ext_front_night.png night 24 1000
$X rear $D pic/ext_rear.png day 18 1000
$X air $D pic/ext_aerial.png day 18 1000
$X porch $D pic/ext_porch.png dusk 22 1100
$X bed $D pic/ext_sunflowers.png day 18 1000
$Q up $G pic/room_up.png 20 1000
$Q side $G pic/room_side.png 20 1000
$Q verse $G pic/room_verse.png 20 1000
$Q water $G pic/room_water.png 20 1000
$Q back $G pic/room_back.png 20 1000
$Q bay $G pic/room_bay.png 20 1000
$Q door sun_room_tablet.npz pic/room_tablet.png 20 1000
$X front sun_ext_tablet.npz pic/ext_tablet.png dusk 18 900
$X far sun_far.npz pic/far.png dusk 18 900
L
echo done > pic/DONE
