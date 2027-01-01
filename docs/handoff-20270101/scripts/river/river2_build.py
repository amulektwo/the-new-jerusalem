# River entry, second round. Design models only: bridge, gate (the short wing), colonnade bay, side steps, large golden tree,
# tablet light versions and hand-built far versions. Nothing is installed.
# usage: python river2_build.py        writes r2_*.npz beside this file and prints real triangle counts
# Local axes: y up (water -2.2). Wing parts: u runs outward from the river along +x, v across along z; all are symmetric in v.
import sys, os, math, random
_RIVER = os.path.dirname(os.path.abspath(__file__)); _SCRIPTS = os.path.dirname(_RIVER)
sys.path[:0] = [_RIVER, os.path.join(_SCRIPTS, 'fixed'), _SCRIPTS]; sys.dont_write_bytecode = True
import paths; S = paths.HANDOFF_DIR + os.sep
import numpy as np
from math import pi, sin, cos, sqrt
import river_bridge_build as B
import exterior_kit as K
from exterior_kit import V, FC, MID, TONE, MARBLE, GOLD, PEARL, LAMP, GREY, grid, box, lathe, sweep, part, place
from exterior_parts import lantern, finial, dome_on, bx
import rlib as R
GOLDLEAF, clear, snap, rect, seq, _unit = 12, B.clear, B.snap, B.rect, B.seq, B._unit
F, CT, ENT = 1.15, 7.30, 9.10          # floor, top of the bay columns, top of the gate columns
GATE_X, GATE_W, PITCH, HALF = 20.3, 2.9, 2.1, 2.75     # gate starts at |x| 20.3, is 2.9 long; bay pitch; plinth half width

SHADE, SHAFT = 20, 21                    # marble darkened / warmed by vertex colour: same material, no extra draw
def column(u, v, y0, y1, r, leaves, seg, light):
    n0 = len(MID); B.column(u, v, y0, y1, r, leaves, seg, light)
    for i in range(n0, len(MID)):
        if MID[i] == MARBLE: MID[i] = SHAFT

def plinth(u0, u1, light, panels=True, ends=(False, False)):
    bx(u0, u1, .15, .34, -HALF - .10, HALF + .10, MARBLE, .15, seg=30); bx(u0, u1, .34, .98, -HALF, HALF, MARBLE, .5, seg=30)
    bx(u0, u1, .98, 1.05, -HALF - .07, HALF + .07, GOLD, .5, seg=30); bx(u0, u1, 1.05, F, -HALF - .04, HALF + .04, MARBLE, .4, seg=30, skip='y+')
    for v0, v1, m, t in ((-HALF - .04, -1.76, MARBLE, .4), (-1.76, -1.66, GOLD, .5), (-1.66, 1.66, SHADE, .6), (1.66, 1.76, GOLD, .5), (1.76, HALF + .04, MARBLE, .4)):
        part([(u0, F, v0), (u1, F, v0), (u1, F, v1), (u0, F, v1)], [(0, 1, 2, 3)], m, t, toward=(u0, 99, v0))
    if not panels or light: return
    c, w = (u0 + u1) / 2, (u1 - u0) / 2 - .35
    for s in (-1, 1):
        v = s * (HALF + .005)
        for y0, y1 in ((.46, .50), (.84, .88)): bx(c - w, c + w, y0, y1, v - .02, v + .02, GOLD, .5, seg=30)
        for e in (-w, w): bx(c + e - .02, c + e + .02, .50, .84, v - .02, v + .02, GOLD, .5, seg=30)
        B.ros((c, .67, s * (HALF + .002)), (0, 0, s), .15, True)

# ------------------------------------------------------------------ GATE  (also the short wing)
def gate(light=False):
    clear(); random.seed(31); seg = 8 if light else 14
    plinth(0, GATE_W, light, False)
    piers = [(u0, u1, v0, v1) for u0, u1 in ((.05, .75), (GATE_W - .75, GATE_W - .05)) for v0, v1 in ((-2.70, -1.75), (1.75, 2.70))]
    for u0, u1, v0, v1 in piers:
        bx(u0 - .05, u1 + .05, F, F + .55, v0 - .05, v1 + .05, MARBLE, .35, seg=3); bx(u0, u1, F + .55, 5.95, v0, v1, MARBLE, .6, seg=3)
        bx(u0 - .06, u1 + .06, 5.95, 6.03, v0 - .06, v1 + .06, GOLD, .5, seg=3); bx(u0 - .03, u1 + .03, 6.03, 6.20, v0 - .03, v1 + .03, MARBLE, .5, seg=3)
        bx(u0 + .01, u1 - .01, 6.20, ENT, v0 + .01, v1 - .01, MARBLE, .55, seg=3)
    for v, yaw in ((2.66, 0), (-2.66, pi)):                       # narrow arches seen from the river
        place(lambda: B.arch_wall(.75, 6.75, ENT, .45, light, .22), (GATE_W / 2, 0, v), yaw)
    for u, yaw in ((.09, -pi / 2), (GATE_W - .09, pi / 2)):       # wide arches: the walk runs through them
        place(lambda: B.arch_wall(1.75, 6.20, ENT, .45, light, .28), (u, 0, 0), yaw)
    for u in (.38, GATE_W - .38):
        for v in (-2.86, 2.86): column(u, v, F, ENT, .23, True, seg, light)
    def ring(y0, y1, e, m, tone=.5): bx(.02 - e, GATE_W - .02 + e, y0, y1, -2.90 - e, 2.90 + e, m, tone, seg=30)
    ring(ENT, ENT + .22, .04, MARBLE); ring(ENT + .22, ENT + .27, .10, GOLD); ring(ENT + .27, ENT + .82, .01, MARBLE, .75); ring(ENT + .82, ENT + .89, .12, GOLD)
    ring(ENT + .89, ENT + 1.02, .24, MARBLE); ring(ENT + 1.02, ENT + 1.09, .31, GOLD)
    for s in (-1, 1):                                              # frieze on the river faces and on the ends
        place(lambda: B.frieze_run(-1.4, 1.4, ENT + .30, 0, 1, light, .56), (GATE_W / 2, 0, s * 2.915), 0 if s > 0 else pi)
    for u, yaw in ((.005, -pi / 2), (GATE_W - .005, pi / 2)):
        place(lambda: B.frieze_run(-2.7, 2.7, ENT + .30, 0, 1, light, .6), (u, 0, 0), yaw)
    ya, h, hw = ENT + 1.09, .85, 1.55
    for s, yaw in ((1, 0), (-1, pi)):                              # pediments to the river and back
        def gable():
            part([(-hw, ya, 0), (hw, ya, 0), (0, ya + h, 0), (-hw, ya, -.5), (hw, ya, -.5), (0, ya + h, -.5)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], MARBLE, .65)
            for a, b in (((-hw - .12, ya + .03), (0, ya + h + .05)), ((0, ya + h + .05), (hw + .12, ya + .03))):
                sweep([(a[0], a[1], .05), (b[0], b[1], .05)], (0, 0, 1), rect(-.4, .09, -.02, .14), MARBLE, .45)
                sweep([(a[0], a[1] + .12, .05), (b[0], b[1] + .12, .05)], (0, 0, 1), rect(-.38, .12, 0, .05), GOLD, .5)
            B.ros((0, ya + .33, .02), (0, 0, 1), .27, light)
        place(gable, (GATE_W / 2, 0, s * 3.13), yaw)
    c = GATE_W / 2; y = ENT + 1.09
    for u in (.10, GATE_W - .10):                                  # corner urns
        for v in (-2.85, 2.85):
            bx(u - .17, u + .17, y, y + .40, v - .17, v + .17, MARBLE, .5, seg=3)
            lathe(u, y + .40, v, [(.14, 0), (.05, .10), (.20, .28), (.17, .44), (.04, .55), (.07, .62), (0, .85)], 6 if light else 10, GOLD, .5)
    bx(c - 1.30, c + 1.30, y, y + .75, -2.0, 2.0, MARBLE, .6, seg=3); bx(c - 1.36, c + 1.36, y + .75, y + .83, -2.06, 2.06, GOLD, .5, seg=3)
    y += .83; sg = 12 if light else 24
    lathe(c, y, 0, [(1.30, 0), (1.30, .22), (1.16, .30), (1.16, .72), (1.30, .80), (1.30, .90), (1.18, .94)], sg, MARBLE, .45)
    lathe(c, y + .82, 0, [(1.30, 0), (1.36, .04), (1.30, .09)], sg, GOLD, .5)
    for k in range(8):                                             # eight bosses round the drum
        a = k * pi / 4; B.ros((c + 1.17 * sin(a), y + .51, 1.17 * cos(a)), (sin(a), 0, cos(a)), .15, light)
    y += .94
    lathe(c, y, 0, [(1.17 * cos(t), 1.30 * sin(t)) for t in seq(0, pi / 2 - .07, 5 if light else 12)], sg, PEARL, .4)
    for k in range(8):                                             # slim ribs, so the shell reads as one pearl
        a = k * pi / 4 + pi / 8; pr = [(1.178 * cos(t), 1.31 * sin(t)) for t in seq(0, pi / 2 - .09, 4 if light else 10)]
        sweep([(c + q * cos(a), y + p, q * sin(a)) for q, p in pr], (-sin(a), 0, cos(a)), rect(-.028, .028, -.015, .022), GOLD, .5)
    finial(c, y + 1.28, 0, .20)
    bx(c - .015, c + .015, 7.35, ENT - .02, -.015, .015, GOLD, .5, seg=30)
    bx(.16, GATE_W - .16, ENT - .28, ENT - .02, -2.55, 2.55, SHADE, .3, seg=30)      # shaded ceiling
    for v in (-1.75, 1.75):                                         # gold-framed panel on the passage face of each pier
        for u0, u1 in ((.20, .60), (GATE_W - .60, GATE_W - .20)):
            for y0, y1 in ((F + .85, F + .90), (5.45, 5.50)): bx(u0, u1, y0, y1, v - .015, v + .015, GOLD, .5, seg=30)
            for u in (u0 + .025, u1 - .025): bx(u - .025, u + .025, F + .90, 5.45, v - .015, v + .015, GOLD, .5, seg=30)
    if light: lathe(c, 6.75, 0, [(.10, 0), (.28, .45), (0, .72)], 6, LAMP, .5)
    else: lantern(c, 7.0, 0, 1.3)
    return snap()

# ------------------------------------------------------------------ BAY (one column pair; the run is 0 to 8 of these)
UC = 1.70
def bay(light=False):
    clear(); random.seed(37); seg = 8 if light else 12
    plinth(0, PITCH, light)
    for v in (-2.25, 2.25): column(UC, v, F, CT, .29, True, seg, light)
    for v, s in ((-2.25, -1), (2.25, 1)):
        if light:
            bx(0, PITCH, CT, CT + .34, v - .30, v + .30, MARBLE, .45, seg=30); bx(0, PITCH, CT + .34, CT + .38, v - .34, v + .34, GOLD, .5, seg=30)
            bx(0, PITCH, CT + .38, CT + .90, v - .28, v + .28, MARBLE, .7, seg=30); bx(0, PITCH, CT + .90, CT + .96, v - .34, v + .34, GOLD, .5, seg=30)
            bx(0, PITCH, CT + .96, CT + 1.14, v - .50, v + .50, MARBLE, .45, seg=30); bx(0, PITCH, CT + 1.14, CT + 1.19, v - .54, v + .54, GOLD, .5, seg=30)
            B.frieze_run(.1, PITCH - .1, CT + .39, v + s * .285, s, True, .7)
        else: B.entab_run(0, PITCH, CT, v, s, False)
        y = CT + 1.19                                               # roof rail
        bx(0, PITCH, y, y + .12, v - .15, v + .15, MARBLE, .4, seg=30); bx(0, PITCH, y + .64, y + .74, v - .16, v + .16, MARBLE, .45, seg=30)
        bx(0, PITCH, y + .74, y + .78, v - .17, v + .17, GOLD, .5, seg=30)
        bx(UC - .20, UC + .20, y, y + .86, v - .20, v + .20, MARBLE, .55, seg=3)
        lathe(UC, y + .86, v, [(.10, 0), (.14, .08), (.07, .18), (0, .30)], 5 if light else 8, GOLD, .5)
        for i in range(2 if light else 4):
            x = (i + .5) * (UC - .17) / (2 if light else 4); lathe(x, y + .12, v, [(r * 1.35, q * .52 / .68) for r, q in [B.BAL2[j] for j in ((0, 2, 4, 7) if light else (0, 1, 2, 4, 5, 7))]], 4 if light else 6, MARBLE, .35)
    bx(0, PITCH, CT + .92, CT + 1.08, -2.05, 2.05, MARBLE, .3, seg=30)                              # ceiling and roof
    bx(0, PITCH, CT + .885, CT + .915, -1.95, 1.95, SHADE, .3, seg=30, skip='y+')     # shaded ceiling
    bx(UC - .17, UC + .17, CT + .42, CT + .915, -2.0, 2.0, SHADE, .6, seg=30); bx(UC - .20, UC + .20, CT + .39, CT + .47, -2.02, 2.02, GOLD, .5, seg=30)
    c = UC / 2
    B.ros((c, CT + .915, 0), (0, -1, 0), .40, light)
    if not light:
        for z in (-1.55, 1.55): bx(.3, UC - .45, CT + .85, CT + .90, z - .035, z + .035, GOLD, .5, seg=30)
        for x in (.3, UC - .45): bx(x - .035, x + .035, CT + .85, CT + .90, -1.515, 1.515, GOLD, .5, seg=30)
    for z in (-1.45, 1.45): bx(.3, UC - .3, CT + 1.08, CT + 1.125, z - .05, z + .05, GOLD, .5, seg=30, skip='y-')
    for x in (.3, UC - .3): bx(x - .05, x + .05, CT + 1.08, CT + 1.125, -1.40, 1.40, GOLD, .5, seg=30, skip='y-')
    B.ros((c, CT + 1.085, 0), (0, 1, 0), .30, light)
    bx(c - .014, c + .014, 6.05, CT + .90, -.014, .014, GOLD, .5, seg=30)                           # hanging lantern
    if light: lathe(c, 4.95, 0, [(.06, 0), (.16, .20), (.17, .52), (0, .80)], 6, LAMP, .5)
    if light: bx(c - .19, c + .19, 5.72, 5.80, -.19, .19, GOLD, .5, seg=30)
    else: lantern(c, 5.20, 0, 1.35)
    return snap()

# ------------------------------------------------------------------ STEPS (1.7 m wide, 5 risers of 0.18 from the plaza to the floor)
STEP_RUN = 1.12
def steps(light=False):
    clear()
    for i in range(4):                                              # tread i: height .97 - .18 i
        bx(-.85, .85, .15, F - (i + 1) * .18, i * .28, (i + 1) * .28, MARBLE, .35 + .1 * (i % 2), seg=30)
    for s in (-1, 1):                                               # sloped cheek walls
        a, b = sorted((s * .85, s * 1.05))
        vs = [(a, .15, 0), (b, .15, 0), (b, .15, 1.24), (a, .15, 1.24), (a, F + .10, 0), (b, F + .10, 0), (b, .55, 1.24), (a, .55, 1.24)]
        part(vs, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], MARBLE, .6, toward=None) if False else None
        c = np.mean(np.array(vs), 0)
        for f in [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]:
            q = [vs[i] for i in f]; out = np.mean(np.array(q), 0) - c
            part(q, [(0, 1, 2, 3)], MARBLE, .6, toward=tuple(c + out * 40))
    return snap()

# ------------------------------------------------------------------ PARAPET closing the outer arch of a short wing (the floor is above the plaza there)
def rail(light=False):
    clear(); n = 5 if light else 9
    bx(-.15, .15, F, F + .14, -1.76, 1.76, MARBLE, .4, seg=30); bx(-.14, .14, F + .88, F + 1.02, -1.76, 1.76, MARBLE, .55, seg=30)
    for z in (-1.65, 0, 1.65):
        bx(-.19, .19, F + .01, F + 1.10, z - .16, z + .16, MARBLE, .65, seg=3)
    for half in (-1, 1):
        for i in range(n // 2 + 1):
            z = half * (.16 + (i + .5) * 1.33 / (n // 2 + 1))
            lathe(0, F + .14, z, [(r * 1.35, q * .74 / .68) for r, q in [B.BAL2[j] for j in ((0, 2, 4, 7) if light else range(8))]], 4 if light else 6, MARBLE, .35)
    return snap()
def rail_far():
    clear(); bx(-.15, .15, F, F + 1.05, -1.75, 1.75, MARBLE, .55, seg=30, skip='y-'); return snap()

# ------------------------------------------------------------------ LARGE GOLDEN TREE (about 10.5 m)
PHI = (1 + 5 ** .5) / 2
ICO_V = np.array([(-1, PHI, 0), (1, PHI, 0), (-1, -PHI, 0), (1, -PHI, 0), (0, -1, PHI), (0, 1, PHI), (0, -1, -PHI), (0, 1, -PHI), (PHI, 0, -1), (PHI, 0, 1), (-PHI, 0, -1), (-PHI, 0, 1)]) / sqrt(1 + PHI * PHI)
ICO_F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
def blob(c, r, g, sq=.8, jit=.22):
    vs = [np.asarray(c) + v * r * (1 + g.uniform(-jit, jit)) * np.array([1, sq, 1]) for v in ICO_V]
    part(vs, ICO_F, GOLDLEAF, g.uniform(.1, .5), away=tuple(c))
ENDS = [(1.9, 6.6, .4), (-1.9, 6.4, .6), (.4, 6.7, 1.9), (-.4, 6.2, -2.0), (1.3, 7.8, -1.1), (-1.1, 8.0, -.8), (.2, 8.9, .3), (1.6, 7.6, 1.3), (-1.5, 7.5, 1.4)]
CLUMPS = [(e, 1.20) for e in ENDS] + [((2.4, 5.5, -.6), .85), ((-2.4, 5.5, -.2), .88), ((.5, 5.3, 2.4), .85), ((-.6, 5.4, -2.5), .82), ((.2, 6.4, .1), 1.4), ((-.2, 7.7, .2), 1.3), ((1.7, 6.0, -1.6), .85), ((-1.8, 5.9, -1.4), .85), ((.3, 9.5, -.2), .8)]
def limb(pts, r0, r1, n, m, tone=.8):
    pts = np.asarray(pts, float); t = np.linspace(0, 1, n); k = np.linspace(0, 1, len(pts))
    P = np.stack([np.interp(t, k, pts[:, i]) for i in range(3)], 1); vs = []
    for i, p in enumerate(P):
        d = P[min(i + 1, n - 1)] - P[max(i - 1, 0)]; d /= np.linalg.norm(d); a = np.cross(d, [0, 0, 1.0]); a /= np.linalg.norm(a); b = np.cross(d, a); r = r0 + (r1 - r0) * i / (n - 1)
        vs += [p + (a * cos(2 * pi * j / m) + b * sin(2 * pi * j / m)) * r for j in range(m)]
    part(vs, [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m)], MARBLE, tone)
def tree(light=False):
    clear(); g = random.Random(8); sg = 10 if light else 20
    lathe(0, 0, 0, [(1.22, 0), (1.28, .10), (1.12, .18), (1.14, .50), (1.30, .60), (1.32, .70), (1.14, .72), (1.10, .60)], sg, MARBLE, .45)
    for y, r in ((.50, 1.17), (.69, 1.335)): lathe(0, y, 0, [(r - .02, 0), (r + .03, .04), (r - .02, .08)], sg, GOLDLEAF, .6)
    lathe(0, .58, 0, [(1.10, 0), (.001, .08)], sg, MARBLE, .05)
    limb([(0, .6, 0), (.12, 1.8, .04), (-.08, 3.1, -.05), (.03, 4.4, 0)], .36, .22, 4 if light else 9, 5 if light else 9)
    for e in ENDS: limb([(0, 4.2, 0), (e[0] * .45, 4.2 + (e[1] - 4.2) * .65, e[2] * .45), e], .15, .03, 3 if light else 5, 4 if light else 6)
    for c, r in CLUMPS: blob(c, r * (.62 if light else .55), g)
    total = 760 if light else 3400; W = sum(r * r for _, r in CLUMPS); L = .50 if light else .24
    for c, r in CLUMPS:
        for i in range(int(total * r * r / W)):
            while True:
                d = np.array([g.uniform(-1, 1), g.uniform(-1, 1), g.uniform(-1, 1)]); q = np.linalg.norm(d)
                if .3 < q <= 1: break
            p = np.array(c) + d / q * r * q ** .35 * np.array([1, .80, 1])
            n = _unit(d / q + np.array([g.uniform(-.7, .7), g.uniform(-.2, 1.0), g.uniform(-.7, .7)]))
            a = _unit(np.cross(n, [g.uniform(-1, 1), -1.0, g.uniform(-1, 1)])); b = np.cross(n, a); l = L * g.uniform(.75, 1.2)
            part([p - a * l, p + b * l * .6 + n * l * .16, p + a * l, p - b * l * .6 + n * l * .16], [(0, 1, 2, 3)], GOLDLEAF, g.random(), keep=True)
    return snap()

# ------------------------------------------------------------------ FAR VERSIONS, built by hand
def bridge_far():
    clear(); XE, HW, YS, D = B.XE, B.HW, B.YS, B.D
    for s in (-1, 1):
        z = s * HW; out = (np.nan, np.nan, s * 99)
        for c, a in B.ARCHES:
            n = 8 if a > 5 else 5; cr = B.crown(c)
            def f(u, v, c=c, a=a, cr=cr):
                x, y = B.ell(c, a, cr, u * pi); return (x, y + (D(x) - .28 - y) * v, z)
            grid(f, n, 1, MARBLE, .3, toward=out)
            sweep([(*B.ell(c, a, cr, t), z) for t in seq(0, pi, n)], (0, 0, s), rect(0, .40, 0, .30), MARBLE, .6, rad=lambda p, c=c: _unit((p[0] - c, (p[1] - YS) * 3, 0)))
        for x0, x1 in ((-XE, -16.5), (-10.3, -8.5), (8.5, 10.3), (16.5, XE)):
            grid(lambda u, v: (x0 + (x1 - x0) * u, -3.6 + (D(x0 + (x1 - x0) * u) - .28 + 3.6) * v, z), 1, 1, MARBLE, .3, toward=out)
        for x in (-9.4, 9.4):
            part([(x - .9, -3.6, z), (x, -3.6, z + s * 1.75), (x + .9, -3.6, z), (x - .9, -.4, z), (x, -.4, z + s * 1.75), (x + .9, -.4, z)], [(0, 1, 4, 3), (1, 2, 5, 4), (3, 4, 5)], MARBLE, .45, toward=(x, 0, z + s * 9))
            bx(x - .5, x + .5, -.4, D(x) - .28, min(z, z + s * .34), max(z, z + s * .34), MARBLE, .65, seg=30)
        P = [(x, D(x) - .30, z) for x in seq(-XE, XE, 10)]
        sweep(P, (0, 0, s), [(0, 0), (.45, .23), (.45, .33), (0, .33)], MARBLE, .5, rad=(0, 1, 0))
        zr = s * (HW + .22)
        sweep([(x, D(x), zr) for x in seq(-XE, XE, 10)], (0, 0, 1), rect(-.14, .14, .02, 1.0), MARBLE, .5, rad=(0, 1, 0))
        sweep([(x, D(x), zr) for x in seq(-XE, XE, 10)], (0, 0, 1), rect(-.19, .19, 1.0, 1.13), GOLD, .5, rad=(0, 1, 0))
    for c, a in B.ARCHES:
        cr = B.crown(c); grid(lambda u, v: (*B.ell(c, a, cr, u * pi), -HW + 2 * HW * v), 8 if a > 5 else 5, 1, MARBLE, .42, toward=(c, YS, np.nan))
    grid(lambda u, v: (-XE + 2 * XE * u, D(-XE + 2 * XE * u) + .012, -HW + 2 * HW * v), 10, 1, MARBLE, .22, toward=(np.nan, 99, np.nan))
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * 19.0, sz * (HW + .22)
            bx(x - .92, x + .92, .15, 1.35, z - .92, z + .92, MARBLE, .45, seg=30); bx(x - .74, x + .74, 1.35, 3.75, z - .74, z + .74, MARBLE, .55, seg=30)
            bx(x - .95, x + .95, 3.75, 4.17, z - .95, z + .95, GOLD, .5, seg=30)
            lathe(x, 4.17, z, [(.4, 0), (.18, .3), (.48, .9), (.3, 1.35), (0, 1.75)], 6, PEARL, .4)
    return snap()
def ngon(x, z, y0, y1, r0, r1, n, m, tone=.5):
    lathe(x, y0, z, [(r0, 0), (r1, y1 - y0)], n, m, tone)
def gate_far():
    clear(); c = GATE_W / 2
    bx(0, GATE_W, .15, F, -HALF, HALF, MARBLE, .5, seg=30)
    for u0, u1 in ((.05, .75), (GATE_W - .75, GATE_W - .05)):
        for v0, v1 in ((-2.70, -1.75), (1.75, 2.70)): bx(u0, u1, F, ENT, v0, v1, MARBLE, .6, seg=30, skip='y-')
    for half, spring, pts in ((.75, 6.75, [((c, 0, 2.66), 0), ((c, 0, -2.66), pi)]), (1.75, 6.20, [((.09, 0, 0), -pi / 2), ((GATE_W - .09, 0, 0), pi / 2)])):
        for at, yaw in pts:
            def face(half=half, spring=spring):
                grid(lambda u, v: (-half * cos(u * pi), spring + half * sin(u * pi) + (ENT - spring - half * sin(u * pi)) * v, 0), 6, 1, MARBLE, .5, toward=(np.nan, np.nan, 99))
            place(face, at, yaw)
    for u in (.34, GATE_W - .34):
        for v in (-2.86, 2.86): ngon(u, v, F, ENT - .5, .26, .21, 6, MARBLE, .65); ngon(u, v, ENT - .5, ENT, .22, .36, 6, GOLD)
    bx(-.04, GATE_W + .04, ENT, ENT + .82, -2.94, 2.94, MARBLE, .7, seg=30); bx(-.28, GATE_W + .28, ENT + .82, ENT + 1.09, -3.18, 3.18, GOLD, .5, seg=30)
    y = ENT + 1.09
    for s in (-1, 1):
        part([(c - 1.6, y, s * 3.1), (c + 1.6, y, s * 3.1), (c, y + .9, s * 3.1), (c - 1.6, y, s * 2.6), (c + 1.6, y, s * 2.6), (c, y + .9, s * 2.6)], [(0, 1, 2), (3, 4, 5), (0, 2, 5, 3), (1, 4, 5, 2)], MARBLE, .65, toward=(c, y - 3, 0) if False else (c, y + .3, s * 99))
    bx(c - 1.3, c + 1.3, y, y + .83, -2.0, 2.0, MARBLE, .6, seg=30)
    y += .83; ngon(c, 0, y, y + .94, 1.24, 1.24, 8, MARBLE); y += .94
    lathe(c, y, 0, [(1.17, 0), (1.0, .68), (.6, 1.12), (.08, 1.30)], 8, PEARL, .4)
    ngon(c, 0, y + 1.26, y + 2.2, .14, .01, 4, GOLD)
    return snap()
def bay_far():
    clear()
    bx(0, PITCH, .15, .98, -HALF, HALF, MARBLE, .5, seg=30, skip='y-'); bx(0, PITCH, .98, F, -HALF - .05, HALF + .05, GOLD, .5, seg=30, skip='y-')
    for v in (-2.25, 2.25):
        ngon(UC, v, F, CT - .75, .36, .27, 6, MARBLE, .65); ngon(UC, v, CT - .75, CT, .28, .52, 6, GOLD)
        bx(0, PITCH, CT, CT + .96, v - .30, v + .30, MARBLE, .65, seg=30); bx(0, PITCH, CT + .96, CT + 1.19, v - .52, v + .52, GOLD, .5, seg=30)
        bx(0, PITCH, CT + 1.19, CT + 1.97, v - .12, v + .12, MARBLE, .45, seg=30, skip='y-')
    bx(0, PITCH, CT + .92, CT + 1.08, -2.0, 2.0, MARBLE, .3, seg=30)
    return snap()
def steps_far():
    clear(); a, b = -1.05, 1.05
    vs = [(a, .25, 0), (b, .25, 0), (b, .25, 1.18), (a, .25, 1.18), (a, F, 0), (b, F, 0)]
    for f, t in (((4, 5, 2, 3), (0, 9, 9)), ((0, 4, 3), (-9, .5, .5)), ((1, 2, 5), (9, .5, .5))):
        q = [vs[i] for i in f]; part(q, [tuple(range(len(q)))], MARBLE, .5, toward=t)
    return snap()
def tree_far():
    clear(); g = random.Random(8)
    lathe(0, 0, 0, [(1.25, 0), (1.3, .7), (1.1, .72)], 8, MARBLE, .45)
    lathe(0, .65, 0, [(.34, 0), (.20, 4.2)], 5, MARBLE, .8)
    for c, r in [((0, 6.5, 0), 2.35), ((1.8, 6.4, .5), 1.65), ((-1.8, 6.2, .5), 1.65), ((.3, 6.0, 2.0), 1.5), ((-.4, 6.0, -2.0), 1.5), ((.9, 8.2, -.7), 1.6), ((-1.0, 8.1, .4), 1.55), ((.3, 9.2, .2), 1.15)]:
        blob(c, r, g, .82, .16)
    for i in range(90):                                              # a few loose leaf cards break the outline
        c, r = CLUMPS[i % len(CLUMPS)]; d = _unit([g.uniform(-1, 1), g.uniform(-.7, 1), g.uniform(-1, 1)]); p = np.array(c) + d * r * 1.02
        a = _unit(np.cross(d, [g.uniform(-1, 1), -1, g.uniform(-1, 1)])); b = np.cross(d, a); l = .5
        part([p - a * l, p + b * l * .6, p + a * l], [(0, 1, 2)], GOLDLEAF, g.random(), keep=True)
    return snap()

MODS = dict(bridge=(lambda: B.build_bridge(False), lambda: B.build_bridge(True), bridge_far),
            gate=(lambda: gate(False), lambda: gate(True), gate_far), bay=(lambda: bay(False), lambda: bay(True), bay_far),
            steps=(lambda: steps(False), lambda: steps(True), steps_far), rail=(lambda: rail(False), lambda: rail(True), rail_far), tree=(lambda: tree(False), lambda: tree(True), tree_far))
if __name__ == '__main__':
    for name, fns in MODS.items():
        for lvl, fn in zip(('full', 'light', 'far'), fns):
            v, f, m, t = fn(); R.save(paths.out_path('r2_%s_%s.npz' % (name, lvl), 'river'), v, f, m, t)
            a = np.array(v)
            print('%-7s %-6s tris %6d mats %s bbox %s %s' % (name, lvl, R.tris(f), sorted(set((R.EXT + ['shade (marble)', 'shaft (marble)'])[i] for i in m)), a.min(0).round(2).tolist(), a.max(0).round(2).tolist()))
