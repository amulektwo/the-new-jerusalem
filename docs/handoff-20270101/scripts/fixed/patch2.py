def sub(f, old, new, n=1):
    s = open(f).read(); assert s.count(old) == n, (f, s.count(old), old[:70]); open(f, 'w').write(s.replace(old, new))
# strings of crystal get the thread they hang on (full chandelier; the light one is already one piece)
sub('arcade_room_build.py', "for t in np.linspace(.06, .94, 9): q = c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 + .62 * t - .24 * sin(t * pi)); lathe(",
    "sweep([c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 * min(1, t * 16.7) + .62 * t - .24 * sin(t * pi)) for t in [0, .06, .17, .28, .39, .50, .61, .72, .83, .94, 1.0]], np.cross(d, Y), BAND(.007 * k, .007 * k), GOLD, rad=Y)\n            for t in np.linspace(.06, .94, 9): q = c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 + .62 * t - .24 * sin(t * pi)); lathe(")
sub('arcade_room_build.py', "            for j in range(5): lathe(*(p - Y * (.10 + .085 * j) * k),",
    "            lathe(*(p - Y * .60 * k), [(.005 * k, 0), (.005 * k, .62 * k)], 4, GOLD, .5)\n            for j in range(5): lathe(*(p - Y * (.10 + .085 * j) * k),")
# two lines that only made invisible specks (palmettes scaled to one ten-thousandth) at the house centre
sub('arcade_house_build.py', "    for j in range(23): z = z0 + .3 + j * (z1 - z0 - .6) / 22; (abs(z) > 2.3) and small(lambda: palm(0, 0, 0, 1.0, n=5), 0, 0, 0, .0001)\n", "")
sub('arcade_house_build.py', "        place(lambda: small(lambda: palm(0, 0, 0, 1.0, n=7), 0, 2.62, .0, .0001), (0, 0, 0))\n", "")
# far house: the drum under the dome gets its lid
sub('arcade_house_far_build.py', "D = 15.65; n = 16;", "turn(0, 0, [(2.7, 15.6), (0.0, 15.66)], 16, 0, .5)\nD = 15.65; n = 16;")
# tablet and desktop house: keep the marble sill and its gold line on the base (they vanished and left the line in the air)
s = open('lod.py').read()
s = s.replace("r'(^|<)lantern:'),'arcade_house_near_lite'", "r'(^|<)lantern:|(bx|hmold):\\d+<base:'),'arcade_house_near_lite'").replace("45000,45000,r'(^|<)lantern:'),", "45000,45000,r'(^|<)lantern:|(bx|hmold):\\d+<base:'),")
open('lod.py', 'w').write(s)
print('patched 2')
