# RESULT: NJ-L27-PAVILION-OF-PEACE-FIX-20270102
Status: KEEP, by Jason, Seat 0, 2027-01-02. Second version, after Jason's FIX of the same day. Design only, branch only. Nothing is installed.
Name: the Pavilion of Peace, by Jason, Seat 0, 2027-01-02.
Kept design: branch claude/skyline-l27-20270102, commit 8de017806a8b72a35c14f4b21788e49711487cfd. The KEEP record changed only words and checksums; models, pictures and test logs are the same files.
Integrator packet: packet/INTEGRATOR-PACKET.md and packet/LABELS.json. Staging, install, main and live each still need Jason's separate word.

## What Jason ordered, and what was done
- Living fruiting trees, Revelation 22:2: six trees with leaves on every twig and twelve kinds of fruit. Two stand inside on either side of the river, four outside behind running water. “which bare twelve manner of fruits,” is in gold on both inside beds.
- Gleaming deep gemstones, no pastels: every stone was made again in deep clear colors with a step cut. The pale stones, turquoise and colored lanterns are gone. No red stones.
- Royal silk, no circus: the cone tents, two-color roofs, scalloped awnings, bunting and striped hangings are gone. Crown-shaped roofs of folded gold-ivory silk stand on jeweled cornices, each with a gold crown. Curtains and borders are deep emerald silk.
- Water reads living: one clear rippling sheet over seven lips, a river with stones in its bed, a pool with a floor you can see, a fountain that overflows, and springs outside.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
| pav_ext_desktop | 119,575 | 120,000 | 0 | 0 | 0 of 759,421 sight lines | PASS |
| pav_ext_tablet | 43,928 | 45,000 | 0 | 0 | 0 of 760,689 sight lines | PASS |
| pav_ext_far | 2,496 | 2,500 | 0 | 0 | 0 of 769,181 sight lines | PASS |
| pav_room_desktop | 192,512 | 300,000 | 0 | 0 | 0 of 583,200 sight lines | PASS |
| pav_room_tablet | 57,313 | 100,000 | 0 | 0 | 0 of 588,600 sight lines | PASS |

- Gates were run by a separate Sonnet seat, medium effort, on the frozen files (hashes in test-logs/models.sha). On its first run the tablet room FAILED: one see-through sight line in 441,450, at the back of the water sheet. That was fixed in the tablet room only, and the same seat passed it again with five more draws (735,750 sight lines, 0 faults). Its report: test-logs/GATES-SEAT.md.
- The integrator packet and labels were written by a second Sonnet seat, medium effort: packet/INTEGRATOR-PACKET.md and packet/LABELS.json. Nothing in it is authorized for install.
- See-through counts are four separate random draws on each model. Control: walls turned the wrong way were caught on all five.
- Blocked openings: 0 on all five models. Control, a wall across one window: caught on all five.
- Scripture, letter for letter against data/sources/kjv.json: Isaiah 32:18 whole, one line on each wall; and the words “which bare twelve manner of fruits,” from Revelation 22:2. The plan will not build on a mismatch; one changed word in each was rejected.

## Site, desktop then tablet
- desk footprint 229 m2 | ground [0.25 0.25 0.25] | over 0.6 m inside 0 | smallest gap to anything tall 3.25 m at (176.6, -239.9, 16.0) | to any curb or paving edge 1.75 m at (169.3, -235.7, 0.6)
- way in, 3 m wide, open for 10.8 m | control, moved 12 m each way, cells hit [0, 0, 603, 2907]
- tab footprint 229 m2 | ground [0.25 0.25 0.25] | over 0.6 m inside 0 | smallest gap to anything tall 4.28 m at (191.8, -221.2, 8.5) | to any curb or paving edge 1.75 m at (169.3, -235.7, 0.4)
- way in, 3 m wide, open for 33.0 m | control, moved 12 m each way, cells hit [0, 0, 477, 0]
- Center x 181.8, z -231.6, 2.4 m from the listed center. Nothing is removed. Height 21.7 m.

## Walking, on the built desktop room
- door to the water 1.12 m
- door round the water to the left tree 0.72 m
- door round the water to the right tree 1.09 m
- door to the right resting place 1.37 m
- door to the left resting place 1.37 m
- to the right table, facing the Book 0.8 m
- to the end couch, right 0.8 m
- to the front couch, right 0.72 m
- to the back couch, left 0.72 m
- control, a wall across the room: 0.0 m | front door 2.3 m, wide arches 3.24 m

## Color, final room pictures
- room_in.png blue/violet 200-310: 0.3% warm 15-60: 72.4% green 60-170: 11.6% red (hue 345-10, strong): 0.00%
- room_up.png blue/violet 200-310: 0.5% warm 15-60: 77.5% green 60-170: 7.5% red (hue 345-10, strong): 0.01%
- room_verse.png blue/violet 200-310: 0.4% warm 15-60: 66.5% green 60-170: 15.1% red (hue 345-10, strong): 0.01%
- room_wing.png blue/violet 200-310: 0.0% warm 15-60: 91.3% green 60-170: 5.0% red (hue 345-10, strong): 0.01%
- room_rest.png blue/violet 200-310: 0.0% warm 15-60: 91.5% green 60-170: 2.8% red (hue 345-10, strong): 0.10%
- room_water.png blue/violet 200-310: 0.1% warm 15-60: 52.4% green 60-170: 21.1% red (hue 345-10, strong): 0.00%
- room_tree.png blue/violet 200-310: 0.1% warm 15-60: 49.5% green 60-170: 28.2% red (hue 345-10, strong): 0.00%
- room_in_pav_room_tablet.png blue/violet 200-310: 0.3% warm 15-60: 74.3% green 60-170: 12.4% red (hue 345-10, strong): 0.01%

## Coverage
All five models through every test on the final files. Site measured on desktop and tablet. 18 final full-size pictures. Every one was looked at by eye: five at full size, the rest on large review sheets.

## Limitations
- The water is shaped to look moving but stands still. The silk does not move.
- The ten outside pictures were made after the topaz and jacinth were given deeper colors in rlib.py. The eight room pictures were made just before that change, so their yellow and orange stones look a little lighter than they now are. The models are the same.
- Up close, one outside trunk shows a small step in its bark.
- Outside and tablet leaves are simpler than the leaves in the desktop room. On tablet the fruits are simpler too.
- Some same-plane pairs remain sealed inside, where no visitor can see them.
- The see-through test samples many sight lines, not every angle.
- The survey used a local copy of this branch's city, loaded near the site. It was not taken from live.
- Lighting is the design studio's. Light baking, textures, one-mesh merging and city code are not done. The silk, gem, leaf, fruit and water materials need city versions.
- Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No statues, figures, faces or animals. No other landmark was touched. The first version stays in the branch history at d0a9228.
