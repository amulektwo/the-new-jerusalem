# Throne Court exterior: marble outer walls, violet windows, jewel rungs, pedimented gallery fronts and domed corner towers.
#   Blender -b --python tools/blender/throne_court_exterior_build.py -- <out_dir> [geo|test|final]   (final: run it on a cloud GPU)
# Court-local coordinates, y up, origin (0, 25.4, -361.2) in the city. The court itself stays open to the sky; its front stays open to the stair and the Tree.
import sys, os
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from exterior_parts import *
OUT = sys.argv[sys.argv.index('--') + 1]; MODE = (sys.argv + ['final'])[sys.argv.index('--') + 2]; random.seed(21)
WX, HL, ZS, ZN = 53.2, 39.6, 41.8, -41.0       # outer wall face, half length, south and north front planes
TOP, G = 22.8, -25.2                            # wall top, city ground below the platform

# ---------------------------------------------------------------- the long outer wall (built facing z, turned to face east)
def bay(c, h, k):
    place(lambda: (base(-h / 1.5, h / 1.5, 0, round(2 * h / .84), k * 7), frieze_s(-h / 1.5, h / 1.5, 2.10, .03, .58, round(2 * h / .92))), (c, 0, 0), 0, 1.5)
    for i in (-1, 0, 1): arch_window(c + i * 4.5, 5.2, 13.4, 1.55, 0, .12 + .29 * (i + 1) + .05 * k, depth=.55)
    for i in (-1.5, -.5, .5, 1.5): column(c + i * 4.5, .62, 4.75, 13.9, .34, caph=.95, seg=16)
    for i in (-1.5, -.5, .5, 1.5): bx(c + i * 4.5 - .50, c + i * 4.5 + .50, 4.0, 4.75, 0, 1.10, MARBLE, .5); bx(c + i * 4.5 - .56, c + i * 4.5 + .56, 4.62, 4.78, 0, 1.18, GOLD, .5); bx(c + i * 4.5 - .52, c + i * 4.5 + .52, 13.9, 14.15, 0, 1.12, GOLD, .5)
    for i in (-1.5, -.5, .5, 1.5): place(lambda: palm(0, 0, 0, 2.2, n=9), (c + i * 4.5, 15.3, .02), 0, 1.0)
    for i in (-1, 0, 1): place(lambda: (disc(0, 0, 0, .62, 1, GOLD, .5), rosette((0, 0, .14), (0, 0, 1), .55)), (c + i * 4.5, 17.25, .02), 0, 1.0)
    w = h - 7.4
    for s in (-1, 1): place(lambda: panel(0, 0, w / 1.7, 5.2 / 1.7, 18.2 / 1.7), (c + s * (7.4 + w / 2 - .1), 0, .02), 0, 1.7)
    place(lambda: crown(-h / 2, h / 2, 0, round(2 * h / 1.55)), (c, 1.76, 0), 0, 2.0)
def long_side():
    bx(-HL, HL, -.3, TOP, -1.2, 0, MARBLE, .31, seg=.75, skip='y-')
    bay(0, 11.45, 0); bay(26.4, 10.7, 1); bay(-26.4, 10.7, 2)
place(long_side, (WX, 0, 0), pi / 2)
T = 1.5
for s in (-1, 1): place(lambda: tower(1.36, 17.2, None), (WX + .2, 0, s * 13.7), 0, T)
# roof over the gallery, and a low crenellated parapet on the side that looks into the court
bx(40.4, WX - .6, 22.5, 22.75, ZN + .5, ZS - .5, GREY, .4, seg=1.6)
def parapet(): bx(-HL + 1, HL - 1, 22.45, 23.3, -.6, 0, MARBLE, .35, seg=1.2, skip='y-'); bx(-HL + 1, HL - 1, 22.95, 23.12, -.65, .10, GOLD, .5, seg=1.4); place(lambda: merlon_row(-(HL - 1) / 1.7, (HL - 1) / 1.7, 0, -.15, 42), (0, 23.3, 0), 0, 1.7)
place(parapet, (40.4, 0, 0), -pi / 2)

# ---------------------------------------------------------------- gallery fronts: a great arch between columns under a sunburst pediment
def front(cx, half):                             # facade frame: x across, z outward
    bx(-half, half, -.3, TOP - 1.2, -1.2, 0, MARBLE, .33, seg=.75, skip='y-'); hw = 2.75
    for s in (-1, 1):
        a, b = sorted((s * (hw + .75), s * half)); place(lambda: (base(a / 1.5, b / 1.5, 0, max(3, round((b - a) / .84)), 5 + s), frieze_s(a / 1.5, b / 1.5, 2.10, .03, .58, max(3, round((b - a) / .92)))), k=1.5)
    bx(-hw - .75, hw + .75, 0, .30, 0, 2.0, MARBLE, .4); bx(-hw - .75, hw + .75, .30, .60, 0, 1.55, MARBLE, .5); bx(-hw - .75, hw + .75, .60, .90, 0, 1.1, MARBLE, .6)
    arch_window(0, .90, 10.6, hw, 0, .62, depth=.80, sill=False); bx(-hw, hw, 7.3, 7.62, .02, .34, GOLD, .5); [rosette((x, 7.46, .34), (0, 0, 1), .13) for x in np.linspace(-hw + .3, hw - .3, 9)]
    for q in (-.08, .08): bx(q - .05, q + .05, .9, 7.3, .02, .20, GOLD, .5)
    for s in (-1, 1): sweep([(s * .34 + s * .10 * cos(t), 3.6 + .85 * sin(t), .24 + .16 * cos(t)) for t in np.linspace(-pi / 2, pi / 2, 11)], (1, 0, 0), BAND(.09, .09), GOLD, .5, rad=(0, 0, 1))
    A = np.linspace(0, pi, 41)
    for r, w, m, d in ((hw + .95, .34, MARBLE, .5), (hw + 1.22, .12, GOLD, .62)): sweep([(r * cos(t), 10.6 + r * sin(t), d / 2) for t in A], (0, 0, 1), BAND(d, w), m, .4)
    for s in (-1, 1): column(s * 4.35, 1.25, 0, 17.2, .72, ped=2.0, caph=1.75, seg=28)
    for s in (-1, 1): place(lambda: palm(0, 0, 0, 2.4, n=9, tilt=-s * .6), (s * 2.9, 14.6, .02)); 
    place(lambda: rosette((0, 0, 0), (0, 0, 1), .8), (0, 15.6, .04))
    bx(-5.35, 5.35, 17.2, 17.55, -.4, 2.12, MARBLE, .4); bx(-5.42, 5.42, 17.55, 17.68, -.4, 2.2, GOLD, .5); bx(-5.30, 5.30, 17.68, 19.2, -.4, 2.05, MARBLE, .35); frieze_s(-5.3, 5.3, 17.80, 2.07, 1.25, 11); bx(-5.5, 5.5, 19.2, 19.36, -.4, 2.3, GOLD, .5); bx(-5.7, 5.7, 19.36, 19.66, -.4, 2.5, MARBLE, .4)
    for i in range(34): x = -5.4 + (i + .5) * 10.8 / 34; bx(x - .08, x + .08, 19.06, 19.22, 2.05, 2.36, GOLD, .5, seg=1)
    k = 5.55 / 7.65; place(ped, (0, 19.66, 2.0), 0, k); bx(-half, half, TOP - 1.2, TOP, -1.2, 0, MARBLE, .33, seg=.75, skip='y-'); finial(0, 19.66 + 3.35 * k + .3, 2.2, .55)
    place(lambda: merlon_row(-half / 1.9, half / 1.9, 0, -.2, round(half * 1.05)), (0, TOP, 0), 0, 1.9)
place(lambda: front(0, 6.9), (45.0, 0, ZS), SOUTH); place(lambda: front(0, 6.9), (45.0, 0, ZN), NORTH)
for x, h, top, z in ((52.0, 1.62, 16.4, ZS - .2), (38.1, 1.18, 14.9, ZS - .4), (52.0, 1.62, 16.4, ZN + .2), (37.9, 1.18, 14.9, ZN - .6)): place(lambda: tower(h, top, True), (x, 0, z), 0, T)

# ---------------------------------------------------------------- the platform below: tall blind arcades down to the city streets
def under(x0, x1, n):
    bx(x0, x1, G, -.32, -.5, 0, MARBLE, .45, seg=1.1, skip='y-y+'); p = (x1 - x0) / n
    bx(x0, x1, G, G + .9, 0, .55, GREY, .4, seg=1.1); jewels(x0, x1, .30, round((x1 - x0) / .86), G + 1.0, 4, .60, 3); bx(x0, x1, G + 3.42, G + 3.75, 0, .75, MARBLE, .4, seg=1.1); bx(x0, x1, G + 3.75, G + 3.9, 0, .85, GOLD, .5, seg=1.1)
    for y in (-10.4, -1.2): bx(x0, x1, y, y + .28, 0, .55, GOLD, .5, seg=1.1); bx(x0, x1, y + .28, y + .75, 0, .7, MARBLE, .4, seg=1.1)
    for i in range(n):
        c = x0 + (i + .5) * p
        for y0, sp in ((-20.4, -14.4), (-9.0, -5.2)): arch_window(c, y0, sp, p / 2 - .95, 0, .4, depth=.5, lattice=False, mid=MARBLE); place(lambda: rosette((0, 0, 0), (0, 0, 1), .7), (c, sp + .2, .06))
        for q in (0, 1) if i == n - 1 else (0,): bx(c - p / 2 + q * p - .42, c - p / 2 + q * p + .42, G + 3.9, -1.2, 0, .42, MARBLE, .6, seg=1.1)
place(lambda: under(-43.9, -14.8, 5), (WX + .25, 0, 0), pi / 2); place(lambda: under(30.0, 53.4, 4), (0, 0, 44.15), SOUTH)
for x, z, h, z0 in ((52.0, ZS - .2, 2.43, 0), (53.4, 13.7, 2.04, 0)):   # tower shafts run down to the ground
    bx(x - h, x + h, G, .2, z - h, z + h, MARBLE, .5, seg=1.1, skip='y+y-')
    for y in (G + .5, G + 3.7, -10.2, -1.0): bx(x - h - .3, x + h + .3, y, y + .5, z - h - .3, z + h + .3, MARBLE, .4, seg=1.1); bx(x - h - .38, x + h + .38, y + .5, y + .64, z - h - .38, z + h + .38, GOLD, .5, seg=1.1)
mirror_x(0, 0)

LAMPS = []
for s in (-1, 1):
    LAMPS += [((s * (WX + 3.2), 3.2, z + q * 4.5), 420) for z in (0, 26.4, -26.4) for q in (-1, 0, 1)] + [((s * (WX + 4.5), 17.0, z), 520) for z in (0, 26.4, -26.4)] + [((s * 45.0, 4.0, ZS + 4.2), 700), ((s * 45.0, 4.0, ZN - 4.2), 700), ((s * 45.0, 17.5, ZS + 6), 620), ((s * 45.0, 17.5, ZN - 6), 620), ((s * 45, -14, 48.5), 520), ((s * 58, -14, 30), 520)]
    LAMPS += [((s * 57.2, 29.5, ZS + 3), 200), ((s * 57.2, 29.5, ZN - 3), 200)]
D = (.72, .70, .66); SLABS = [(-300, 300, G, 44, 300, D), (54, 300, G, 16, 300, D), (-300, -54, G, 16, 300, D), (-120, 120, 0, -120, 16, D), (-53, 53, .2, 16, 44, D)]
VIEWS = [('south', (0, 17, 104), (0, 12, 0), 1.0, 1), ('east', (112, 24, 40), (46, 8, 0), 1.0, 1), ('front', (45, 9, 74), (45, 11, 40), .85, 1), ('east_night', (112, 24, 40), (46, 8, 0), 1.0, 0)]
import exterior_bake
exterior_bake.run('throne_court', OUT, MODE, (.66, -.64, -.40), [(-.62, -.55, .56), (-.45, -.5, -.75)], LAMPS, SLABS, VIEWS, lite=.17, full=.70)
print('DONE')
