"""Applies the fault fixes to the COPIED build scripts. Every edit is checked to hit exactly once."""
def sub(f, old, new):
    s = open(f).read(); assert s.count(old) == 1, (f, s.count(old), old[:70]); open(f, 'w').write(s.replace(old, new))
# ---- frames: the upright pieces now stop where the level pieces begin (same outline, no crossing layer)
sub('exterior_kit.py', "a, b = q[i], q[(i + 1) % 4]; m = (a + b) / 2; e = np.abs(b - a); box(m[0], m[1], z, e[0] + t, e[1] + t, d * 2, mid, .5, seg=1.6)",
    "a, b = q[i], q[(i + 1) % 4]; m = (a + b) / 2; e = np.abs(b - a); sy = e[1] - t if i % 2 else e[1] + t\n        if sy > .005: box(m[0], m[1], z, e[0] + t, sy, d * 2, mid, .5, seg=1.6)")
sub('interior_ornament.py', "for i in range(4): sweep(line(q[i], q[(i + 1) % 4], 1.2), N, BAND(h, w), mid)",
    "for i in range(4):\n        a, b = np.asarray(q[i], float), np.asarray(q[(i + 1) % 4], float)\n        if i % 2 and np.linalg.norm(b - a) > 2 * w: u = (b - a) / np.linalg.norm(b - a); a, b = a + u * w / 2, b - u * w / 2\n        sweep(line(a, b, 1.2), N, BAND(h, w), mid)")
# ---- jewel-band backing: was flush with the wall face, now 3 cm proud of it
sub('exterior_kit.py', "box((x0 + x1) / 2, y0 + rows * pitch / 2, z - .03,", "box((x0 + x1) / 2, y0 + rows * pitch / 2, z + .0,")
# ---- porch ceiling: cross ribs 3 cm shallower than the long ribs
sub('arcade_house_build.py', "bx(x0, x1, y - .16, y, z0 + j * dz - .07, z0 + j * dz + .07, MARBLE, .4)", "bx(x0, x1, y - .13, y, z0 + j * dz - .07, z0 + j * dz + .07, MARBLE, .4)")
# ---- Arcade walls and roof slab parted 3 cm from their neighbours
sub('arcade_house_build.py', "    w = HX; bx(-w, w, 0, 10.5, -.9, 0, MARBLE, .5, skip='z-')", "    w = HX; bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .5, skip='z-')")
sub('arcade_house_build.py', "    w = HX; bx(-w, w, 0, 10.5, -.9, 0, MARBLE, .4, skip='z-')", "    w = HX; bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .4, skip='z-')")
sub('arcade_house_build.py', "bx(-HX, HX, 10.44, 10.52, -HZ, HZ, GREY, .4, seg=1.0)", "bx(-HX + .03, HX - .03, 10.44, 10.49, -HZ + .03, HZ - .03, GREY, .4, seg=1.0)")
# ---- Arcade chandelier: rod from its hook up into the dome rosette
sub('arcade_room_build.py', "chandelier(0, 11.2, 0, 1.05)\n", "chandelier(0, 11.2, 0, 1.05); lathe(0, 11.18, 0, [(.032, 0), (.032, DS + DH - .06 - 11.18)], 8, GOLD, .5)\n")
# ---- the jasper drop gets a short stem to the chandelier (both buildings use this)
sub('arcade_room_build.py', "    lathe(x, y0 - 2.32 * k, z,", "    lathe(x, y0 - 2.21 * k, z, [(.014 * k, 0), (.014 * k, .13 * k)], 6, GOLD, .5)\n    lathe(x, y0 - 2.32 * k, z,")
# ---- Sapphire outside: filler walls removed; top of the platform opened under the room floor
sub('sapphire_ext_build.py', "    [bx(s * 12.1 - .88, s * 12.1 + .88, 0, EV + 1, ZB, ZF - .05, MARBLE, .4, seg=2, skip='y+y-') for s in (-1, 1)]; apse()", "    apse()")
sub('sapphire_ext_build.py', "part([(0, y1, 5)] + [(x, y1, z) for x, z in P], [(0, j + 1, (j + 1) % n + 1) for j in range(n)], MARBLE, .3 + .1 * i, toward=(nan, 99, nan))",
    "top_of_step(P, y1, i)")
sub('sapphire_ext_build.py', "def steps():", """def top_of_step(P, y1, i):
    n = len(P)
    if i < 3: part([(0, y1, 5)] + [(x, y1, z) for x, z in P], [(0, j + 1, (j + 1) % n + 1) for j in range(n)], MARBLE, .3 + .1 * i, toward=(nan, 99, nan)); return
    # the top step is a ring: the hole is the outline of the room floor, which takes its place
    Q = [(12.0, ZF - .3)] + [(12.0 * cos(t), ZB - 12.0 * sin(t)) for t in np.linspace(0, pi, n - 2)] + [(-12.0, ZF - .3)]
    part([(x, y1, z) for x, z in P] + [(x, y1, z) for x, z in Q], [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)], MARBLE, .3 + .1 * i, toward=(nan, 99, nan))
def steps():""")
# ---- porch lanterns get chains to the porch ceiling
sub('sapphire_ext_build.py', "[lantern(x, FL + 7.6, 1.75, 1.7) for x in (-7.7, 7.7)]", "[lantern(x, FL + 7.6, 1.75, 1.7) for x in (-7.7, 7.7)]; [chain(x, FL + 7.6 + .64 * 1.7, y - .03, 1.75) for x in (-7.7, 7.7)]")
sub('sapphire_ext_build.py', "def front():", """def chain(x, y0, y1, z, r=.11):
    n = int(np.ceil((y1 - y0) / (1.55 * r)))
    for i in range(n):
        c = y0 + (i + .5) * (y1 - y0) / n; a = (1, 0, 0) if i % 2 else (0, 0, 1); face = (0, 0, 1) if i % 2 else (1, 0, 0)
        sweep([(x + a[0] * r * .55 * cos(t), c + r * sin(t), z + a[2] * r * .55 * cos(t)) for t in np.linspace(0, 2 * pi, 11)[:-1]], face, BAND(.028, .028), GOLD, .5, closed=True)
def front():""")
# ---- tower finials seated: a gold socket from the crystal tip to the finial's rim
sub('sapphire_ext_build.py', "    finial(0, y + 13.2, 0, 1.3)\n", "    finial(0, y + 13.2, 0, 1.3); lathe(0, y + 13.2, 0, [(.07, -.55), (.16, -.38), (.806, -.195)], 14, GOLD, .5)\n")
# ---- Bible stand: closed steps, leaves laid flat on the stone
sub('sapphire_room_build.py', "oct_([(.95, 1.84), (1.45, 2.10), (1.45, 2.16), (0, 2.16)], MARBLE)", """oct_([(.95, 1.84), (1.45, 2.10), (1.45, 2.16), (0, 2.16)], MARBLE)
    for h_, ri, ro, m_ in ((.20, 1.62, 1.80, MARBLE), (.32, 1.45, 1.62, GOLD), (.58, .98, 1.30, MARBLE), (1.72, .84, .86, MARBLE), (1.84, .95, 1.12, GOLD)):
        for k in range(8):
            a0, a1 = k * pi / 4, (k + 1) * pi / 4; part([(r_ * cos(a_), y + h_, z + r_ * sin(a_)) for r_, a_ in ((ri, a0), (ro, a0), (ro, a1), (ri, a1))], [(0, 1, 2, 3)], m_, .4, toward=(nan, 99, nan))""")
sub('sapphire_room_build.py', "leafp(np.array([0, y + .36, z]) + d * 1.48, nrm(np.cross(Y, d)), Y, d, 0, .55, .12)", "flat_leaf(y, z, k * pi / 4 + pi / 8)")
sub('sapphire_room_build.py', "def olive2(x, z, s):", """def flat_leaf(y, z, a):                       # lies on the sloping face of the second stone step, 1.5 cm off it
    d = np.array([cos(a), 0, sin(a)]); t = np.array([-sin(a), 0, cos(a)]); c = cos(pi / 8)
    p0 = np.array([0, y + .325, z]) + d * 1.448 * c; p1 = np.array([0, y + .575, z]) + d * 1.303 * c; up = p1 - p0; N = nrm(np.cross(t, up)); N = N if np.dot(N, d) > 0 else -N
    def fn(u, v): q = (u - .5) * 2; w = .10 * sin(pi * min(1, .12 + .88 * v) ** .8) * (1 + .12 * sin(v * 20)); return p0 + up * v + t * q * w + N * (.015 + .008 * (1 - q * q))
    grid(fn, 2, 6, GOLD, .5, away=p0 - N * 4 + up * .5)
def olive2(x, z, s):""")
# ---- far versions
sub('far_sap.py', "turn(x,z,[(.3,36.8),(.35,37.4),(0,39.6)],6,1)", "turn(x,z,[(.06,36.6),(.35,37.4),(0,39.6)],6,1)")
print('patched')
