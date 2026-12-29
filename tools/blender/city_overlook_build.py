# City Overlook interior: a high hall open to the city through seven arches. Headless:
#   Blender -b --python tools/blender/city_overlook_build.py -- <work_dir> [preview|final|geo|reuse]
# Room coordinates, Y up: x runs along the hall, -z faces the city, floor at y = 0. The page turns the room to its place.
import bpy, bmesh, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import interior_kit as K
from interior_kit import *
from interior_ornament import *
A_ = sys.argv[sys.argv.index('--') + 1:]; OUT = A_[0]; MODE = A_[1] if len(A_) > 1 else 'final'; os.makedirs(OUT, exist_ok=True)
ORIGIN = np.array([0.0, 0.0, 0.0]); ex, ez = np.array([1., 0, 0]), np.array([0, 0, 1.])
HX, ZA, ZB, ZC, EN = 25.3, -5.2, 9.2, 2.0, 10.6          # half length, arcade face, back wall face, axis, entablature foot
BX = [-21, -14, -7, 0, 7, 14, 21]; PX = [-24.4, -17.5, -10.5, -3.5, 3.5, 10.5, 17.5, 24.4]; DOORS = [-14, 0, 14]; LACE = [-21, -7, 7, 21]
SP, VA, VH = 13.0, 5.8, 4.2                              # vault springing, half width, rise
HW, AS = 2.5, 6.4                                        # arch half width and springing

def col(x, z): COLS.append((x, 0, z, .68, EN / CH, .68, 0))
def plinth(a, b, N, y=.36): sweep(line(np.array(a) + Y * y / 2, np.array(b) + Y * y / 2, 1.2), N, BAND(.26, y), GREY, .5, rad=Y); sweep(line(np.array(a) + Y * (y + .03) + N * .06, np.array(b) + Y * (y + .03) + N * .06, 2.4), N, BAND(.12, .06), GOLD, rad=Y)
def segs(ops, lo, hi, pad=.42):                          # wall runs between openings
    o = []; u = lo
    for c, w in sorted(ops): o.append((u, c - w - pad)); u = c + w + pad
    return [q for q in o + [(u, hi)] if q[1] - q[0] > .3]

# ---------------------------------------------------------------- arcade toward the city
mpa = lambda u, y: (u, y, ZA); wall(mpa, ez, -HX, HX, lambda u: EN + .3, [(x, HW, 0, AS, True) for x in BX], base=0, du=.45, dv=.45, depth=1.0, trim=2.1)
def ring_glass(M, hw, w, sp, y0, wid):                    # border of violet-blue glass that follows an arch; M maps (u, y, out) to the room
    pi_ = [(-(hw - w), y0), (-(hw - w), sp)] + [((hw - w) * -cos(t), sp + (hw - w) * sin(t)) for t in np.linspace(0, pi, 25)[1:-1]] + [(hw - w, sp), (hw - w, y0)]
    po = [(-hw, y0), (-hw, sp)] + [(hw * -cos(t), sp + hw * sin(t)) for t in np.linspace(0, pi, 25)[1:-1]] + [(hw, sp), (hw, y0)]
    s = 0.0
    for i in range(len(po) - 1):
        d = np.hypot(po[i + 1][0] - po[i][0], po[i + 1][1] - po[i][1]); K.GLASS.append(([M(*po[i], 0), M(*po[i + 1], 0), M(*pi_[i + 1], 0), M(*pi_[i], 0)], [(s / w, 0), ((s + d) / w, 0), ((s + d) / w, 1), (s / w, 1)], (0, 2 + wid))); s += d
    for q, r in ((po, .02), (pi_, 0)):
        P = [np.array(M(*p, .04)) for p in q]; dens = [P[0]]
        for a, b in zip(P, P[1:]): dens += line(a, b, 1.1)[1:]
        Nn = nrm(np.array(M(0, 0, 1)) - np.array(M(0, 0, 0))); ctr = np.array(M(0, sp, .04)); sweep(dens, Nn, BAND(.10, .09), GOLD, rad=lambda p: nrm(np.where(p[1] > sp, 1, [1, 0, 1]) * (p - ctr)))
def lace(M, hw, sp, y0):                                  # gilded tracery: slender mullions, crossing arcs and a wheel of petals
    N = nrm(np.array(M(0, 0, 1)) - np.array(M(0, 0, 0))); U = nrm(np.array(M(1, 0, 0)) - np.array(M(0, 0, 0))); m = hw * .37
    def cur(pts, w=.055, n=16): p = [np.array(M(*q, .02)) for q in pts]; sweep([(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t * t * p[2] for t in np.linspace(0, 1, n)], N, BAND(.05, w), GOLD)
    wy, wr = sp + hw * .30, hw * .42; c = np.array(M(0, wy, .02))
    for s in (-1, 1):
        sweep(line(M(s * m, y0, .02), M(s * m, sp - 2.0, .02), 1.0), N, BAND(.06, .06), GOLD); cur([(s * m, sp - 2.0), (s * m, sp - .6), (-s * hw * .10, wy - wr)]); cur([(s * m, sp - 2.0), (s * m * 1.1, sp - .2), (s * hw * .97, sp + .1)]); cur([(s * hw, sp - 2.0), (s * hw * .9, sp - .5), (s * wr, wy)]); cur([(s * hw, sp - 3.4), (s * hw * .72, sp - 2.6), (s * m, sp - 2.0)]); cur([(s * m, sp - 3.4), (s * hw * .66, sp - 2.6), (s * hw, sp - 2.0)])
        rosette(M(s * m, sp - 2.0, .05), N, .10)
    for r, w in ((wr, .07), (wr * .86, .03), (wr * .34, .04)): sweep(ringp(c, U, Y, r, 40), N, BAND(.05, w), GOLD, rad=lambda p: nrm(p - c), closed=True)
    for k in range(8): a = k * pi / 4; d = U * cos(a) + Y * sin(a); t = -U * sin(a) + Y * cos(a); [sweep([c + d * wr * (.34 + .52 * q) + t * e * wr * .17 * sin(q * pi) for q in np.linspace(0, 1, 9)], N, BAND(.04, .028), GOLD) for e in (-1, 1)]
    rosette(c + N * .03, N, wr * .28, lobes=8)
for x in BX:
    M = lambda u, y, o, x=x: (x + u, y, ZA - .52 + o); ring_glass(M, HW, .50, AS, 0.02, .1 * BX.index(x))
    if x in LACE: lace(M, HW - .5, AS, 1.0)
    rail((x - 1.95, 0, ZA - .30), (x + 1.95, 0, ZA - .30))
    for s in (-1, 1): post(x + s * 2.18, 0, ZA - .22, .50, 1.14, 0); flowers(x + s * 2.18, 1.24, ZA - .22, .92, 30, int(x * 7 + s))
    rosette((x, AS + HW + .62, ZA + .04), ez, .30, lobes=8); [scroll((x + s * .62, AS + HW + .60, ZA + .03), ex, Y, ez, .26, 1.7, .09, .05, s) for s in (-1, 1)]     # keystone ornament
for x in PX[1:-1]: panel((x, 8.9, ZA + .02), ex, ez, .95, 1.7); 
for u0, u1 in segs([(x, HW) for x in BX], -HX, HX): plinth((u0, 0, ZA + .08), (u1, 0, ZA + .08), ez)

# ---------------------------------------------------------------- back wall: gilded doors under violet-blue fanlights, vases in shallow niches
mpb = lambda u, y: (u, y, ZB); DW, NW = 1.62, 1.5
wall(mpb, -ez, -HX, HX, lambda u: EN + .3, [(x, DW, 0, 5.4, True) for x in DOORS] + [(x, NW, .02, 5.4, True) for x in LACE], base=0, du=.36, dv=.36, depth=.62, trim=2.0)
for x in DOORS:
    door((x, 0, ZB + .30), ex, -ez, 2 * DW - .70, 4.9); K.glass(lambda u, y: (u, y, ZB + .28), x, DW, 5.56, 5.40, True, .17 * DOORS.index(x)); grid(lambda u, v: (x - DW + 2 * DW * u, 7.2 * v, ZB + .36), 4, 10, MARBLE, .3, toward=(nan, nan, 0))
    for s in (-1, 1):                                     # candle sconces
        c = np.array([x + s * 2.28, 3.55, ZB - .03]); rosette(c, -ez, .19); leafp(c, ex, -Y, -ez, 0, .55, .12); leafp(c, ex, Y, -ez, 0, .45, .10)
        for q in (-1, 1): e = c + ex * q * .20 - ez * .24 + Y * .10; sweep([c + (e - c) * t - Y * .13 * sin(t * pi) for t in np.linspace(0, 1, 9)], ex, BAND(.035, .035), GOLD, rad=Y); lathe(*e, [(.02, 0), (.065, .035), (.065, .055), (.03, .06)], 10, GOLD); lathe(e[0], e[1] + .055, e[2], [(.026, 0), (.026, .19), (0, .195)], 8, FLAME, .1); lathe(e[0], e[1] + .25, e[2], [(.003, 0), (.030, .04), (.02, .09), (0, .14)], 8, FLAME, .95)
        LAMPS.append((tuple(c - ez * .45 + Y * .35), 95))
for i, x in enumerate(LACE):
    grid(lambda u, v: (x + NW * sin((u - .5) * pi), .02 + 7.0 * v, ZB + .14 + .46 * cos((u - .5) * pi)), 14, 20, SHAFT if i % 2 else SHAFT, .25 + .2 * i, toward=(x, nan, 0)); post(x, 0, ZB + .10, .74, 1.05, 0); flowers(x, 1.15, ZB + .10, 1.75, 44, 40 + i)
    [palmette((x, 5.55 + .02, ZB + .50), -ez, ex, 1.15, 9, 1.45)]
for x in BX: rosette((x, 5.4 + 1.62 + .62, ZB - .03), -ez, .30, lobes=8); panel((x, 9.15, ZB - .02), ex, -ez, 4.3, 1.45); palmette((x, 8.72, ZB - .07), -ez, ex, .82, 7); [scroll((x + s * 1.05, 9.12, ZB - .06), ex, Y, -ez, .36, 1.8, .10, .06, s) for s in (-1, 1)]; [scroll((x + s * 1.70, 9.0, ZB - .06), ex, -Y, -ez, .22, 1.5, .07, .05, s) for s in (-1, 1)]
for x in DOORS: [panel((x + s * 2.42, 5.9, ZB - .02), ex, -ez, .58, 2.6) for s in (-1, 1)]
for x in LACE: [panel((x + s * 2.30, 3.9, ZB - .02), ex, -ez, .62, 5.6) for s in (-1, 1)]
for u0, u1 in segs([(x, DW if x in DOORS else NW) for x in BX], -HX, HX): plinth((u0, 0, ZB - .08), (u1, 0, ZB - .08), -ez)

# ---------------------------------------------------------------- ends: one great window each, with a balustrade
EW, ES = 3.7, 6.3
for s in (-1, 1):
    I = np.array([-s, 0, 0.]); mpe = lambda u, y, s=s: (s * HX, y, u); wall(mpe, I, ZA, ZB, lambda u: EN + .3, [(ZC, EW, 0, ES, True)], base=0, du=.4, dv=.4, depth=1.0, trim=2.4)
    M = lambda u, y, o, s=s: (s * (HX + .55 - o), y, ZC + u); ring_glass(M, EW, .62, ES, .02, .3 + .1 * s); rail((s * (HX + .25), 0, ZC - 3.1), (s * (HX + .25), 0, ZC + 3.1))
    for q in (-1, 1): post(s * (HX + .22), 0, ZC + q * 3.38, .56, 1.14, 0); flowers(s * (HX + .22), 1.24, ZC + q * 3.38, 1.0, 32, int(60 + s * 3 + q)); panel((s * (HX - .02), 5.4, ZC + q * 4.55), ez, I, .55, 5.0); plinth((s * (HX - .08), 0, ZC + q * 4.2), (s * (HX - .08), 0, ZC + q * 7.2), I)
    entab((s * (HX - .7), EN, ZA + 1.75), (s * (HX - .7), EN, ZB - 1.75), I, .7, plain=True)
    # lunette under the vault: a fan of gilded leaves
    grid(lambda u, v: (s * (HX - .3), SP - .1 + (VH + .25) * sin(u * pi) * v, ZC + VA * 1.02 * cos(u * pi) * (1 if v else 1)), 30, 8, PLASTER, .5, toward=(0, nan, nan)); c = np.array([s * (HX - .36), SP + .30, ZC]); [leafp(c, ez, Y, I, a, 3.1 * (1 - .10 * abs(a)), .30, nu=4, nv=10) for a in np.linspace(-1.35, 1.35, 13)]; rosette(c + I * .1, I, .62, lobes=8); P = [np.array([s * (HX - .36), SP + VH * .93 * sin(t), ZC + VA * .93 * cos(t)]) for t in np.linspace(.03, pi - .03, 40)]; sweep(P, I, BAND(.09, .12), GOLD, rad=lambda p: nrm(p - c))

# ---------------------------------------------------------------- columns, entablature, vault
for x in PX: col(x, ZA + 1.0); col(x, ZB - 1.0)
for z, N in ((ZA, ez), (ZB, -ez)): entab((-HX, EN, z + N[2] * 1.75), (HX, EN, z + N[2] * 1.75), N, 1.75, plain=True)
VP = lambda x, t, o=0: np.array([x, SP + (VH - o) * sin(t), ZC + (VA - o) * cos(t)]); VN = lambda t: -nrm([0, sin(t) / VH, cos(t) / VA])
ts = np.linspace(0, pi, 41); nx = 90; grid(lambda u, v: VP(-HX + 2 * HX * u, pi * v), nx, 40, PLASTER, .5, toward=(nan, SP + .4, ZC))
for x in PX[1:-1]: rib((x, SP, ZC), ez, VA, VH, .62, ex, True, 40)
for x in (-HX + .45, HX - .45): rib((x, SP, ZC), ez, VA, VH, .5, ex, False, 40)
TB = np.linspace(.10, .90, 8) * pi
for t in TB:
    n = VN(t); tg = np.cross(ex, n)
    for a, b in zip(PX, PX[1:]): L = line(VP(a + .7, t) + n * .05, VP(b - .7, t) + n * .05, .9); sweep(L, tg, [(-.15, -.06), (.15, -.06), (.15, .05), (.09, .10), (-.09, .10), (-.15, .05)], MARBLE, .3, rad=n); sweep([p + n * .11 for p in L], tg, BAND(.06, .05), GOLD, rad=n)
def vframe(x0, x1, t0, t1, off, w, h, mid=GOLD):
    q = [(x0, t0), (x1, t0), (x1, t1), (x0, t1)]; P = []
    for (a, b), (c, d) in zip(q, q[1:] + q[:1]): k = 5; P += [(a + (c - a) * i / k, b + (d - b) * i / k) for i in range(k)]
    pts = [VP(x, t) + VN(t) * off for x, t in P]; n = len(pts); S = []
    for i in range(n): g = nrm(pts[(i + 1) % n] - pts[i - 1]); S.append(np.cross(g, VN(P[i][1])))
    look = {tuple(np.round(p, 5)): VN(t) for p, (x, t) in zip(pts, P)}; sweep(pts, np.array(S), BAND(w, h), mid, rad=lambda p: look[tuple(np.round(p, 5))], closed=True)
for x in BX:
    xs = (max(x - 3.5, -24.4) + .85, x, min(x + 3.5, 24.4) - .85)
    for k, (t0, t1) in enumerate(zip(TB, TB[1:])):
        tm = (t0 + t1) / 2; g = .075
        if x in DOORS and k == 3: continue                # the medallion over each chandelier
        for a, b in zip(xs, xs[1:]):
            a_, b_ = a + .14, b - .14; vframe(a_, b_, t0 + g, t1 - g, .02, .15, .08, MARBLE); vframe(a_ + .02, b_ - .02, t0 + g + .01, t1 - g - .01, .06, .045, .05); vframe(a_ + .30, b_ - .30, t0 + g + .065, t1 - g - .065, .02, .035, .05); c = VP((a + b) / 2, tm) + VN(tm) * .02; tg = np.cross(ex, VN(tm)); rosette(c, VN(tm), .34, lobes=8)
            for e in (-1, 1):
                leafp(c + ex * e * .34, tg, ex * e, VN(tm), 0, .42, .11); [scroll(c + ex * e * .62 + tg * q * .22, ex * e, tg * q, VN(tm), .15, 1.4, .05, .04) for q in (-1, 1)]
for x in DOORS:
    c = VP(x, pi / 2) - Y * .10
    for r, w in ((2.15, .16), (1.95, .05), (1.12, .10), (.62, .07)): cc = np.array([x, c[1] - .06, ZC]); sweep(ringp(cc, ex, ez, r, 56), Y, BAND(.10, w), GOLD if w != .16 else MARBLE, rad=lambda p: nrm(p - cc), closed=True)
    for i in range(20): a = i * pi / 10; leafp(np.array([x, c[1] - .02, ZC]) + (ex * cos(a) + ez * sin(a)) * 1.16, ex, ez, -Y, pi / 2 - a, .76, .15)
    for i in range(12): a = i * pi / 6; leafp(np.array([x, c[1] - .05, ZC]) + (ex * cos(a) + ez * sin(a)) * .30, ex, ez, -Y, pi / 2 - a, .74, .13)
    grid(lambda u, v: (x + 2.15 * v * cos(u * 2 * pi), c[1] + .02, ZC + 2.15 * v * sin(u * 2 * pi)), 48, 5, PLASTER, .5, toward=(nan, 0, nan), closeu=True); rosette((x, c[1] - .05, ZC), -Y, .42, lobes=8); CHAND.append((x, 9.7, ZC, 2.05)); LAMPS.append(((x, 9.9, ZC), 2600))

# ---------------------------------------------------------------- light: late sun through the arches, sky, and warm light returning from the city below
NAME, FLOOR_, PROBE_AT, SKY_E = 'overlook', (26.3, -6.2, 9.95, .012, 2048, 1024), (0, 3.4, ZC), 1.35
SUN_DEF = (((.60, -.46, .62), (1, .80, .52), 7.0),)
WIN_DEF = [((x, 5.2, ZA - .9), (0, -.05, 1), 4.4, 8.0, (.86, .88, 1.0), 260) for x in BX] + [((s * (HX + .9), 5.4, ZC), (-s, -.05, 0), 6.6, 8.6, (.88, .88, 1.0), 380) for s in (-1, 1)]
def stay(): quad('g', ((-900, -1500), (-900, -9), (900, -9), (900, -1500)), -148, st)
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'interior_bake.py')).read(), 'interior_bake.py', 'exec'))
