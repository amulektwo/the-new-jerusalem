# the room again after the ceiling edge was closed
export TH=1; P=../v/bin/python; G=tab_room_desktop.npz; Q="$P r_room.py"; rm -f pic/DONE3; mkdir -p new
cat <<L | xargs -P 4 -d '\n' -I{} bash -c '{} > /dev/null 2>> out/pics.log'
$Q door $G new/room_door.png 16 900
$Q up $G new/room_up.png 14 900
$Q tree $G new/room_tree.png 18 950
$Q back $G new/room_back.png 15 900
$Q palm $G new/room_tree_same_view.png 16 900
$Q verse $G new/room_verse.png 16 1050
$Q verse2 $G new/room_verse_second_half.png 16 1050
$Q side $G new/room_side.png 16 950
$Q divan $G new/room_divan.png 14 900
$Q tree tab_room_tablet.npz new/room_tablet.png 15 850
L
echo done > pic/DONE3
