# the final pictures, three at a time, one thread each; before/after pictures use the same views as the "before" set
export TH=1; P=../v/bin/python; D=tab_ext_desktop.npz; G=tab_room_desktop.npz; X="$P r_ext.py"; Q="$P r_room.py"; mkdir -p pic; rm -f pic/DONE
cat <<L | xargs -P ${J:-3} -d '\n' -I{} bash -c '{} > /dev/null 2>> out/pics.log'
$X front $D pic/ext_front_dusk.png dusk 20 900
$Q tree $G pic/room_tree.png 18 950
$X terrace $D pic/ext_terrace_day.png day 18 900
$Q door $G pic/room_door.png 18 900
$X jewels $D pic/ext_jewels.png day 20 1000
$Q palm $G pic/room_tree_same_view.png 18 900
$X roof $D pic/ext_roof.png day 16 950
$X street $D pic/ext_street.png dusk 20 1000
$Q back $G pic/room_back.png 18 950
$Q side $G pic/room_side.png 18 950
$Q verse $G pic/room_verse.png 18 1100
$Q verse2 $G pic/room_verse_second_half.png 18 1100
$Q up $G pic/room_up.png 16 900
$Q divan $G pic/room_divan.png 16 900
$X porch $D pic/ext_porch.png dusk 18 950
$X front $D pic/ext_front_day.png day 16 900
$X front $D pic/ext_front_night.png night 18 900
$X rear $D pic/ext_rear.png day 14 850
$X air $D pic/ext_aerial.png day 14 850
L
echo done > pic/DONE
