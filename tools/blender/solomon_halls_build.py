# Solomon temple interiors, touch-up: baked marble, gold and violet glass fitted inside the two halls that already stand. Headless:
#   Blender -b --python tools/blender/solomon_halls_build.py -- <work_dir> [preview|final|geo|reuse] <south|north>
# Room coordinates, Y up, floor at 0, +z is the open portal. One unit is 2.5 m in the south hall and 2.0 m in the north hall; the page scales the room.
# Doors, column places, lampstands, altar, table and veil keep the positions they have in the standing halls.
import bpy, bmesh, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import interior_kit as K
from interior_kit import *
from interior_ornament import *
A_ = sys.argv[sys.argv.index('--') + 1:]; OUT = A_[0]; MODE = A_[1]; ROOM = A_[2]; os.makedirs(OUT, exist_ok=True); SOUTH = ROOM == 'south'
ORIGIN = np.array([0.0, 0.0, 0.0]); ex, ez = np.array([1., 0, 0]), np.array([0, 0, 1.])

def plinth(a, b, N, y=.6):
    a, b = np.array(a, float), np.array(b, float); sweep(line(a + Y * y / 2, b + Y * y / 2, 1.2), N, BAND(.30, y), GREY, .5, rad=Y); sweep(line(a + Y * (y + .04) + N * .06, b + Y * (y + .04) + N * .06, 2.4), N, BAND(.14, .08), GOLD, rad=Y)
    sweep(line(a + Y * (y + .30) + N * .02, b + Y * (y + .30) + N * .02, 1.6), N, BAND(.10, .36), LAPIS, .5, rad=Y); sweep(line(a + Y * (y + .53) + N * .05, b + Y * (y + .53) + N * .05, 2.4), N, BAND(.12, .07), GOLD, rad=Y)
def palmtree(c, U, N, h, mid=GOLD):                        # gilded palm: ringed trunk, crown of fronds, spreading root
    c, U, N = [np.asarray(q, float) for q in (c, U, N)]; t = h * .58; w = h * .030
    sweep([c + Y * t * q for q in np.linspace(.06, 1, 9)], N, BAND(.06, 2 * w), mid, rad=U); [sweep([c + Y * t * q + U * e * w * 1.5 for e in (-1, 1)], N, BAND(.12, h * .012), mid, rad=Y) for q in np.linspace(.12, .94, 9)]
    def frond(a, L, w):                                    # a slim arching frond with a feathered edge
        sx, up = sin(a), cos(a)
        def f(u, v): q = (u - .5) * 2; m = c + Y * t + U * sx * L * v + Y * L * (up * v - .42 * abs(sx) * v * v) + N * L * (.05 + .10 * sin(v * pi)); g = nrm(U * sx + Y * (up - .84 * abs(sx) * v)); return m + np.cross(N, g) * q * w * sin(pi * min(1, .10 + .90 * v)) ** .7 * (1 - .45 * ((v * 7) % 1.0)) - N * w * .35 * q * q
        grid(f, 2, 14, mid, .5, away=c + Y * t - N * L * 4)
    for a in np.linspace(-1.95, 1.95, 13): frond(a, h * (.40 - .035 * abs(a)), h * .021)
    for a in np.linspace(-1.35, 1.35, 5): leafp(c + Y * h * .02, U, Y, N, a, h * .15, h * .025, mid)
    rosette(c + Y * t + N * .04, N, h * .035, lobes=8)
def bay(s_mp, N, U, u, hw, sl, sp, wid, depth=.30, vase=True, seed=1):      # violet-blue leaded glass with a gilded palm standing in front of it
    mp = lambda a, y: tuple(np.array(s_mp(a, y), float) - np.asarray(N) * depth); K.glass(mp, u, hw, sl, sp, True, wid % 1)
    c = np.array(s_mp(u, 0), float) - np.asarray(N) * (depth - .08); palmtree(c + Y * (sl + .15), U, N, sp + hw * .55 - sl)
    for e in (-1, 1): sweep(line(c + np.asarray(U) * e * hw * .80 + Y * sl, c + np.asarray(U) * e * hw * .80 + Y * (sp + hw * .45), 1.6), N, BAND(.05, .06), GOLD, rad=U)
    q = np.array(s_mp(u, 0), float); bx(q + Y * (sl - .06) + np.asarray(N) * .14, np.asarray(U), np.asarray(N), 2 * hw + .9, .18, .62, MARBLE, .3, seg=.8); sweep(line(q + Y * (sl - .05) + np.asarray(N) * .47 - np.asarray(U) * (hw + .45), q + Y * (sl - .05) + np.asarray(N) * .47 + np.asarray(U) * (hw + .45), 2), N, BAND(.05, .09), GOLD, rad=Y)
    rosette(q + Y * (sp + hw + .78) + np.asarray(N) * .06, N, .42, lobes=8); [scroll(q + Y * (sp + hw + .74) + np.asarray(U) * e * .86 + np.asarray(N) * .06, U, Y, N, .34, 1.7, .10, .06, e) for e in (-1, 1)]
    if vase: p = q + np.asarray(N) * 1.25; post(p[0], 0, p[2], .85, 1.0, 0); flowers(p[0], 1.10, p[2], 1.9, 34, seed)
def attic(a, b, N, U, y0, y1, step=3.4):                   # frieze of palms and open flowers under the ceiling
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); n = max(1, round(L / step)); d = (b - a) / L; m = (y0 + y1) / 2; h = y1 - y0
    for y in (y0 + .35, y1 - .55): sweep(line(a + Y * y + N * .05, b + Y * y + N * .05, 1.6), N, BAND(.12, .12), GOLD, rad=Y); sweep(line(a + Y * (y + .26) + N * .03, b + Y * (y + .26) + N * .03, 1.6), N, BAND(.08, .05), GOLD, rad=Y)
    for i in range(n):
        p = a + d * (i + .5) * L / n + N * .05
        if i % 2: rosette(p + Y * m, N, h * .17, lobes=8); [leafp(p + Y * m, U, Y, N, t, h * .30, h * .045) for t in np.arange(8) * pi / 4 + pi / 8]
        else: palmette(p + Y * (m - h * .26), N, U, h * .56, 9, 1.35); [scroll(p + Y * (m - h * .27) + U * e * h * .24, U, Y, N, h * .10, 1.7, .10, .06, e) for e in (-1, 1)]
def cove(a, b, N, y):                                      # crown moulding with a line of hidden light above it
    a, b = np.array(a, float), np.array(b, float); mould(a + Y * (y - .75), b + Y * (y - .75), N, 3.0); sweep(line(a + Y * (y + .06) + N * .30, b + Y * (y + .06) + N * .30, 1.6), N, BAND(.18, .08), FLAME, .9, rad=Y)
def coffers(x0, x1, z0, z1, nx, nz, y, rise=1.15, bw=1.0):
    dx, dz = (x1 - x0) / nx, (z1 - z0) / nz
    for i in range(nx + 1): box(x0 + i * dx, y + rise / 2, (z0 + z1) / 2, bw, rise, z1 - z0, MARBLE, .3, seg=.8, skip='y+'); sweep(line((x0 + i * dx, y - .03, z0), (x0 + i * dx, y - .03, z1), 1.8), ex, BAND(.16, .06), GOLD, rad=Y)
    for j in range(nz + 1): box((x0 + x1) / 2, y + rise / 2, z0 + j * dz, x1 - x0, rise * .98, bw, MARBLE, .3, seg=.8, skip='y+'); sweep(line((x0, y - .03, z0 + j * dz), (x1, y - .03, z0 + j * dz), 1.8), ez, BAND(.16, .06), GOLD, rad=Y)
    for i in range(nx + 1):
        for j in range(nz + 1): rosette((x0 + i * dx, y - .05, z0 + j * dz), -Y, .48, lobes=8)
    for i in range(nx):
        for j in range(nz):
            cx, cz, a, b = x0 + (i + .5) * dx, z0 + (j + .5) * dz, (dx - bw) / 2, (dz - bw) / 2; q = lambda k, h: [np.array([cx + u * (a - k), h, cz + v * (b - k)]) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            grid(lambda u, v: (cx + (u * 2 - 1) * a, y + rise, cz + (v * 2 - 1) * b), 9, 9, PLASTER, .5, toward=(nan, 0, nan))
            for k, h, w, t in ((.10, .20, .20, .20), (.34, .62, .22, .22), (.66, .98, .14, .14)): frame(q(k, y + h), -Y, w, t, MARBLE if t > .21 else GOLD)
            for k in (1.05, 1.9): frame(q(k, y + rise - .06), -Y, .10, .09)
            grid(lambda u, v: (cx + (u * 2 - 1) * (a - 1.12), y + rise - .03, cz + (v * 2 - 1) * (b - 1.12)), 6, 6, LAPIS, .5, toward=(nan, 0, nan)); c = np.array([cx, y + rise - .07, cz]); rosette(c, -Y, .85, lobes=8)
            for k in range(8): t = k * pi / 4; leafp(c + (ex * cos(t) + ez * sin(t)) * .7, ex, ez, -Y, pi / 2 - t, min(a, b) * (.50 if k % 2 else .36), .20, nu=2, nv=6)
def lampstand(x, y, z, s, U=ex):                           # seven lamps on one stem
    U = np.asarray(U, float); N = np.cross(U, Y); c = np.array([x, y, z], float)
    lathe(x, y, z, [(.62 * s, 0), (.62 * s, .10 * s), (.46 * s, .16 * s), (.40 * s, .30 * s), (.16 * s, .44 * s), (.09 * s, .62 * s), (.16 * s, .78 * s), (.09 * s, .92 * s), (.075 * s, 1.35 * s), (.15 * s, 1.48 * s), (.075 * s, 1.6 * s), (.065 * s, 3.0 * s)], 18, GOLD); [sweep(ringp((x, y + h * s, z), ex, ez, r * s, 20), Y, BAND(.05 * s, .04 * s), GOLD, rad=lambda p: nrm(p - np.array([x, p[1], z])), closed=True) for h, r in ((.12, .60), (.78, .16), (1.48, .15))]
    top = 3.0
    for k in range(4):
        r = .42 * k
        if k: sweep([c + Y * s * (top - 1.25 * (r / 1.26) * sin(t) - .02) + U * s * r * cos(t) for t in np.linspace(0, pi, 25)], N, BAND(.075 * s, .075 * s), GOLD, rad=lambda p: nrm(p - c - Y * s * top)); 
        for e in ((-1, 1) if k else (0,)):
            p = c + U * e * r * s + Y * top * s; lathe(p[0], p[1], p[2], [(.05 * s, -.10 * s), (.10 * s, .02 * s), (.17 * s, .12 * s), (.17 * s, .16 * s), (.06 * s, .17 * s)], 12, GOLD); lathe(p[0], p[1] + .16 * s, p[2], [(.045 * s, 0), (.045 * s, .20 * s), (0, .21 * s)], 8, FLAME, .1); lathe(p[0], p[1] + .37 * s, p[2], [(.004, 0), (.075 * s, .09 * s), (.05 * s, .20 * s), (0, .34 * s)], 9, FLAME, .95)
            if k: [rosette(c + Y * s * (top - 1.25 * (r / 1.26) * sin(t)) + U * s * r * cos(t) + N * .05 * s * f, N * f, .085 * s) for t in ((.9,) if e > 0 else (pi - .9,)) for f in (-1, 1)]
    LAMPS.append(((x, y + 3.6 * s, z), 220 * s))
def altar(x, z, w, h, y=0.0, bowl=True):                   # gilded chest: lapis panels under a moulded top, a horn at each corner, a bowl of flame
    box(x, y + .16, z, w * 1.12, .32, w * 1.12, MARBLE, .4, seg=.6); box(x, y + h / 2, z, w, h - .2, w, GOLD, .5, seg=.6)
    for U, N in ((ex, ez), (ex, -ez), (ez, ex), (ez, -ex)):
        c = np.array([x, y + h * .50, z]) + N * (w / 2 + .01); panel(c, U, N, w * .84, h * .66, LAPIS); palmette(c - Y * h * .17 + N * .05, N, U, h * .36, 9, 1.4); rosette(c - Y * h * .20 + N * .05, N, h * .06, lobes=8); a, b = np.array([x, y + h - .34, z]) + N * w / 2 - U * w / 2, np.array([x, y + h - .34, z]) + N * w / 2 + U * w / 2; mould(a, b, N, 1.5 * min(1, w / 4)); [scroll(c + U * e * w * .26 - Y * h * .12 + N * .05, U, Y, N, h * .08, 1.7, .09, .05, e) for e in (-1, 1)]
    box(x, y + h + .02, z, w * 1.10, .12, w * 1.10, GOLD, .5, seg=.6)
    for i in (-1, 1):
        for j in (-1, 1): lathe(x + i * w * .46, y + h + .07, z + j * w * .46, [(w * .075, 0), (w * .06, w * .05), (w * .045, w * .13), (.004, w * .24)], 10, GOLD)
    if bowl:
        lathe(x, y + h + .07, z, [(w * .16, 0), (w * .07, w * .05), (w * .07, w * .10), (w * .26, w * .20), (w * .33, w * .30), (w * .30, w * .31), (w * .10, w * .22)], 28, GOLD)
        for k in range(7): a = k * 2 * pi / 6; r = w * .15 if k < 6 else 0; lathe(x + r * cos(a), y + h + w * .30, z + r * sin(a), [(.004, 0), (w * .055, w * .08), (w * .035, w * .17), (0, w * (.28 if k < 6 else .42))], 9, FLAME, .95)
        LAMPS.append(((x, y + h + w * .7, z), 420))
def rod(a, b): sweep(line(a, b, 1.2), ez, BAND(.18, .18), GOLD, rad=Y); [rosette(np.array(p, float) + ez * .1, ez, .30, lobes=8) for p in (a, b)]
def drape(s, W, H, zf, tie=.60, n=6, amp=.26):             # violet-blue curtain gathered to one side, gold hem, embroidered flowers
    wid = lambda v: W * (1 - .72 * sin(min(1, v / tie) * pi / 2) ** 2.2) if v < tie else W * (.28 + .20 * ((v - tie) / (1 - tie)) ** .7)
    P = lambda u, v, o=0: np.array([s * (W - wid(v) * u), H * (1 - v) + .05, zf + o + amp * (.55 + .45 * wid(v) / W) * sin(u * 2 * pi * n) + .25 * sin(v * pi)])
    grid(lambda u, v: P(u, v), n * 10, 40, VELVET, .30, away=(nan, nan, -99)); 
    for u, w in ((1.0, .16), (.93, .05)): sweep([P(u, v, .05) for v in np.linspace(.01, .995, 44)], ez, BAND(.05, w), GOLD, rad=ex)
    for v, w in ((.985, .20), (.955, .05)): sweep([P(u, v, .06) for u in np.linspace(0, 1, n * 10 + 1)], ez, BAND(.05, w), GOLD, rad=Y)
    sweep([P(u, tie, .16) for u in np.linspace(-.04, 1.04, 30)], ez, BAND(.12, .30), GOLD, rad=Y); q = P(1.0, tie, .3); rosette(q, ez, .42, lobes=8); lathe(q[0], q[1] - 1.3, q[2], [(.16, 0), (.18, .5), (.07, .72), (.10, .85), (.03, 1.2)], 10, GOLD)
    for v in np.linspace(.07, .50, 6):
        for k in range(1, 4):
            u = k / 4 + (.0 if round(v * 100) % 2 else .02); m = wid(v); 
            if m * .25 > .55: rosette(P(u, v, .10), ez, .24 if k % 2 else .30, lobes=8)
def veil(W, H, zf, n=11, amp=.24):                         # the closed veil: soft pleats, palms and open flowers in gold thread
    P = lambda x, y, o=0: np.array([x, y, zf + o + amp * sin((x / W) * pi * n)]); grid(lambda u, v: P(-W + 2 * W * u, .05 + (H - .05) * v), n * 14, 26, VELVET, .30, away=(nan, nan, -99))
    X = np.linspace(-W, W, n * 14 + 1)
    for y, w in ((.35, .34), (.85, .07), (H - .5, .30), (H - 1.0, .07), (H * .53, .07), (H * .53 + 1.9, .07)): sweep([P(x, y, .05) for x in X], ez, BAND(.05, w), GOLD, rad=Y)
    for i in range(9): rosette((-W + (i + .5) * 2 * W / 9, H * .53 + .95, zf + amp + .05), ez, .50 if i % 2 else .62, lobes=8)
    for i in range(3): palmtree((-W * .64 + i * W * .64, 1.15, zf + amp + .04), ex, ez, H * .46)
    for i in range(3): q = np.array([-W * .64 + i * W * .64, H * .53 + 2.4, zf + amp + .04]); palmette(q, ez, ex, H * .20, 9, 1.4); [scroll(q + ex * e * .9 + Y * .1, ex, Y, ez, .42, 1.8, .12, .07, e) for e in (-1, 1)]

if SOUTH:                                                  # ------------------------------------------------ the south hall: broad, two great columns inside the door
    HX, HZ, EN, CE, DW, DH = 33.9, 22.2, 20.0, 29.4, 10.85, 24.0
    ZC = [21.0, 13.0, 5.0, -4.0, -13.0, -21.0]; ZB = [17.0, 9.0, .5, -8.5, -17.0]; r = 1.28; ky = EN / CH
    for s in (-1, 1):                                      # side walls
        I = np.array([-s, 0, 0.]); mp = lambda u, y, s=s: (s * HX, y, u); wall(mp, I, -HZ, HZ, lambda u: CE + .4, [(z, 2.25, 2.3, 12.6, True) for z in ZB], du=.6, dv=.6, depth=.32, trim=2.4)
        for i, z in enumerate(ZB): bay(mp, I, ez, z, 2.25, 2.3, 12.6, .17 * i + (.5 if s > 0 else 0), vase=i in (0, 2, 4), seed=10 + i)
        for z in ZC: COLS.append((s * (HX - 1.3), 0, z, r, ky, r, 0))
        plinth((s * (HX - .06), 0, -HZ), (s * (HX - .06), 0, HZ), I); entab((s * (HX - 1.1), EN, -HZ), (s * (HX - 1.1), EN, HZ), I, 1.2, plain=True); attic((s * HX, 0, -HZ), (s * HX, 0, HZ), I, ez, EN + 2.4, CE - .6); cove((s * HX, 0, -HZ), (s * HX, 0, HZ), I, CE)
    XC, XB, W, HR = [9.0, 19.5, 31.0], [14.2, 25.3], 6.4, 21.1       # rear wall: the great niche between violet windows
    mr = lambda u, y: (u, y, -HR); wall(mr, ez, -HX, HX, lambda u: CE + .4, [(0, W, .02, 12.0, True)] + [(s * x, 2.6, 2.3, 12.4, True) for s in (-1, 1) for x in XB], du=.6, dv=.6, depth=1.1, trim=2.6)
    K.glass(lambda a, y: (a, y, -HR - 1.0), 0, W, .02, 12.0, True, .37); palmtree((0, .4, -HR - .9), ex, ez, 15.5); [palmtree((e * 3.7, .4, -HR - .9), ex, ez, 10.5) for e in (-1, 1)]
    rod((-W - .5, 12.9, -HR + .75), (W + .5, 12.9, -HR + .75)); [drape(e, W + .2, 12.8, -HR + .75) for e in (-1, 1)]
    for s in (-1, 1):
        for i, x in enumerate(XB): bay(mr, ez, ex, s * x, 2.6, 2.3, 12.4, .21 + .3 * i + .1 * s, depth=.32, vase=True, seed=30 + i + s)
        for x in XC: COLS.append((s * x, 0, -HR + 1.3, r, ky, r, 0))
        plinth((s * (W + .6), 0, -HR + .06), (s * HX, 0, -HR + .06), ez); rail((s * 11.5, 0, -HR + 3.4), (s * 28.5, 0, -HR + 3.4), sc=1.5); [post(s * x, 0, -HR + 3.4, .8, 1.35, .8) for x in (11.0, 19.8, 29.0)]
    entab((-HX, EN, -HR + 1.1), (HX, EN, -HR + 1.1), ez, 1.2, plain=True); attic((-HX, 0, -HR), (HX, 0, -HR), ez, ex, EN + 2.4, CE - .6); cove((-HX, 0, -HR), (HX, 0, -HR), ez, CE)
    mf = lambda u, y: (u, y, HZ); wall(mf, -ez, -HX, HX, lambda u: CE + .4, [(0, DW, 0, DH, False)] + [(s * 25.3, 2.6, 2.3, 12.4, True) for s in (-1, 1)], du=.6, dv=.6, depth=.32, trim=2.0)      # door wall
    for s in (-1, 1):
        bay(mf, -ez, ex, s * 25.3, 2.6, 2.3, 12.4, .4 + .2 * s, depth=.12, vase=True, seed=50 + s); [COLS.append((s * x, 0, HZ - 1.3, r, ky, r, 0)) for x in (13.8, 20.2, 31.0)]
        u = sorted((s * (DW + .7), s * HX)); plinth((u[0], 0, HZ - .06), (u[1], 0, HZ - .06), -ez); entab((u[0], EN, HZ - 1.1), (u[1], EN, HZ - 1.1), -ez, 1.2, plain=True); attic((u[0], 0, HZ), (u[1], 0, HZ), -ez, ex, EN + 2.4, CE - .6)
        panel((s * 17.0, 7.6, HZ - .03), ex, -ez, 2.6, 11.0); palmtree((s * 17.0, 3.2, HZ - .08), ex, -ez, 8.6); COLS.append((s * 9.5, 0, 5.0, 1.55, ky, 1.55, 1))
    cove((-HX, 0, HZ), (HX, 0, HZ), -ez, CE); [rosette((x, 26.9, HZ - .06), -ez, 1.0 if x else 1.35, lobes=8) for x in (-6, 0, 6)]; [palmette((x, 26.0, HZ - .06), -ez, ex, 1.9, 9, 1.4) for x in (-3, 3, -9, 9)]
    for n_ in (ez, -ez): entab((-HX, EN, 5.0 + n_[2] * .9), (HX, EN, 5.0 + n_[2] * .9), n_, .9, plain=True)      # the lintel of the two columns, carried from wall to wall
    grid(lambda u, v: (-HX + 2 * HX * u, EN - .01, 4.1 + 1.8 * v), 60, 3, MARBLE, .3, toward=(nan, 0, nan)); grid(lambda u, v: (-HX + 2 * HX * u, EN + 2.4, 3.4 + 3.2 * v), 60, 3, MARBLE, .3, toward=(nan, 90, nan))
    coffers(-HX, HX, -HZ, HZ, 8, 5, CE)
    box(0, .16, -12, 9.4, .32, 9.4, MARBLE, .4, seg=.6); box(0, .46, -12, 8.2, .32, 8.2, MARBLE, .5, seg=.6); [frame([np.array([a * w / 2, y, -12 + b * w / 2]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], Y, .10, .06) for w, y in ((9.42, .31), (8.22, .61))]
    altar(0, -12, 5.2, 4.6, .62)
    for x, z in ((6.8, -5.8), (15.5, -14.5), (17.5, -2.0), (25.5, 14.5)): [lampstand(s * x, 0, z, 1.75) for s in (-1, 1)]
    CHANDS = [(0, 15.4, -3.4, 4.3), (18.6, 14.6, -7.4, 3.6), (-18.6, 14.6, -7.4, 3.6), (19, 14.6, 12.8, 3.4), (-19, 14.6, 12.8, 3.4)]
    NAME, FLOOR_, PROBE_AT, SKY_E = 'south', (HX, -HZ - 1.0, 26.0, .06, 1536, 1024), (0, 6.5, -3), 1.6
    SUN_DEF = (((.30, -.50, -.81), (1, .82, .56), 7.0),)
    WIN_DEF = [((s * (HX - .4), 8.4, z), (-s, -.15, 0), 4.2, 10, (.80, .80, 1.0), 640) for s in (-1, 1) for z in ZB] + [((s * x, 8.4, -HR + .4), (0, -.1, 1), 4.6, 10, (.80, .80, 1.0), 560) for s in (-1, 1) for x in XB] + [((0, 9, -HR + 1.8), (0, -.1, 1), 7, 9, (.84, .82, 1.0), 900), ((0, 12, HZ + 1.0), (0, -.05, -1), 20, 23, (1, .95, .88), 5200)] + [((x, CE - .2, z), (0, -1, 0), 16, 12, (1, .92, .80), 900) for x in (-20, 0, 20) for z in (-12, 12)]
    def stay(): quad('g', ((-300, -300), (-300, 300), (300, 300), (300, -300)), -.25, st); px(-40, 40, CE + 1.6, CE + 3, -28, 28); px(-40, 40, -.2, CE + 2, -28, -HZ - 2.0); [px(*sorted((s * (HX + 1.0), s * (HX + 3))), -.2, CE + 2, -28, 28) for s in (-1, 1)]; [px(*sorted((s * 11.2, s * 40)), -.2, CE + 2, HZ + .8, 26) for s in (-1, 1)]; px(-12, 12, 24.2, CE + 2, HZ + .8, 26)
else:                                                      # ------------------------------------------------ the north hall: long nave, seven columns a side, clerestory, closed veil
    HX, Z0, Z1, SP, EN, CE, DW, DH, CX, UX = 11.9, -15.6, 15.7, 15.5, 18.7, 29.0, 7.42, 27.8, 10.75, 11.1
    ZC = [12.9 - 4.3 * i for i in range(7)]; ZB = [10.75 - 4.3 * i for i in range(6)]; r = .82; ky = SP / CH
    for s in (-1, 1):
        I = np.array([-s, 0, 0.]); mp = lambda u, y, s=s: (s * HX, y, u); wall(mp, I, Z0, Z1, lambda u: EN + .2, [(z, 1.22, 2.1, 11.2, True) for z in ZB], du=.45, dv=.5, depth=.30, trim=1.7)
        for i, z in enumerate(ZB): bay(mp, I, ez, z, 1.22, 2.1, 11.2, .16 * i + (.5 if s > 0 else 0), vase=False)
        for z in ZC: COLS.append((s * CX, 0, z, r, ky, r, 0))
        ma = lambda u, y, s=s: (s * (CX - .5), y, u); wall(ma, I, Z0, Z1, lambda u: EN + .1, [(z, 1.42, SP, SP + .12, True) for z in ZB], base=SP, du=.35, dv=.4, depth=1.0, trim=1.3); [rosette((s * (CX - .56), SP + 2.15, z), I, .42, lobes=8) for z in ZC]
        plinth((s * (HX - .04), 0, Z0), (s * (HX - .04), 0, Z1), I); entab((s * (CX - .5), EN, Z0), (s * (CX - .5), EN, Z1), I, .7, plain=True)
        mu = lambda u, y, s=s: (s * UX, y, u); wall(mu, I, Z0, Z1, lambda u: CE + .3, [(z, 1.25, 22.2, 25.2, True) for z in ZC], base=EN + 2.0, du=.45, dv=.45, depth=.4, trim=1.6)      # clerestory: one window above every column, as it stands
        for i, z in enumerate(ZC): K.glass(lambda a, y, s=s: (s * (UX + .36), y, a), z, 1.25, 22.2, 25.2, True, (.11 * i + (.4 if s > 0 else 0)) % 1)
        for z in ZB: palmette((s * (UX - .04), 22.3, z), I, ez, 2.5, 9, 1.3); rosette((s * (UX - .04), 26.4, z), I, .42, lobes=8)
        cove((s * UX, 0, Z0), (s * UX, 0, Z1), I, CE)
    mr = lambda u, y: (u, y, Z0); wall(mr, ez, -HX, HX, lambda u: CE + .3, [(0, 4.6, 19.9, 21.2, True)], du=.5, dv=.5, depth=.5, trim=2.2); K.glass(lambda a, y: (a, y, Z0 - .45), 0, 4.6, 19.9, 21.2, True, .37); palmette((0, 19.9, Z0 - .35), ez, ex, 4.4, 13, 1.5); rosette((0, 20.0, Z0 - .3), ez, .8, lobes=8)
    veil(6.55, 15.1, Z0 + .95); rod((-7.0, 15.25, Z0 + .95), (7.0, 15.25, Z0 + .95))
    for s in (-1, 1): COLS.append((s * 7.95, 0, Z0 + 1.35, r, ky, r, 1)); plinth((s * 6.7, 0, Z0 + .05), (s * HX, 0, Z0 + .05), ez)
    entab((-HX, SP, Z0 + 1.55), (HX, SP, Z0 + 1.55), ez, 1.5, plain=True); cove((-UX, 0, Z0), (UX, 0, Z0), ez, CE); [palmette((s * 8.2, 20.6, Z0 + .05), ez, ex, 3.4, 9, 1.35) for s in (-1, 1)]; [rosette((s * 8.2, 26.2, Z0 + .05), ez, .7, lobes=8) for s in (-1, 1)]
    mf = lambda u, y: (u, y, Z1); wall(mf, -ez, -HX, HX, lambda u: CE + .3, [(0, DW, 0, DH, False)], du=.5, dv=.6, depth=.3, trim=1.4); cove((-UX, 0, Z1), (UX, 0, Z1), -ez, CE)
    for s in (-1, 1):
        u = sorted((s * (DW + .5), s * HX)); plinth((u[0], 0, Z1 - .05), (u[1], 0, Z1 - .05), -ez); entab((u[0], EN, Z1 - .05), (u[1], EN, Z1 - .05), -ez, .3, plain=True)
        I = np.array([-s, 0, 0.]); grid(lambda a, v, s=s: (s * DW, DH * v, Z1 + 11.6 * a), 24, 50, MARBLE, .31, away=(s * 99, nan, nan)); plinth((s * (DW - .04), 0, Z1 + .1), (s * (DW - .04), 0, Z1 + 11.4), I)      # the porch passage behind the doors
        for y, h in ((8.2, 11.5), (20.6, 10.5)): panel((s * (DW - .03), y, Z1 + 3.0), ez, I, 4.2, h, SHAFT if y < 9 else LAPIS); palmtree((s * (DW - .10), y - h * .40, Z1 + 3.0), ez, I, h * .80)
    coffers(-UX, UX, Z0, Z1, 3, 4, CE)
    gx, gz, gy = -4.75, -8.75, 1.75; box(gx, gy, gz, 2.5, .22, 3.0, GOLD, .5, seg=.6); box(gx, gy - .26, gz, 2.3, .30, 2.8, GOLD, .5, seg=.6); [lathe(gx + i * 1.02, 0, gz + j * 1.27, [(.16, 0), (.17, .12), (.08, .25), (.11, .8), (.08, 1.3), (.13, 1.6)], 12, GOLD) for i in (-1, 1) for j in (-1, 1)]      # table with twelve loaves
    [panel((gx + e * 1.16, gy - .26, gz), ez, ex * e, 2.4, .30, LAPIS) for e in (-1, 1)]; [lathe(gx + i * .55, gy + .11 + k * .20, gz - .95 + j * .95, [(.36, 0), (.40, .06), (.36, .15), (.16, .20), (0, .20)], 16, SHAFT, .6) for i in (-1, 1) for j in range(3) for k in range(2)]
    altar(4.75, -8.75, 1.6, 2.2)
    for i in range(5): [lampstand(s * 7.5, 0, 10.75 - 5.25 * i, 1.15) for s in (-1, 1)]
    [rail((s * 7.0, 0, -12.2), (s * 3.2, 0, -12.2), sc=1.0) for s in (-1, 1)]; [post(s * 3.0, 0, -12.2, .5, 1.0, .5) for s in (-1, 1)]
    CHANDS = [(0, 17.2, .75, 3.7), (0, 18.4, 9.9, 2.6), (0, 18.4, -8.4, 2.6)]
    NAME, FLOOR_, PROBE_AT, SKY_E = 'north', (HX, Z0, 28.4, .06, 768, 1536), (0, 5.5, 1), 1.6
    SUN_DEF = (((.24, -.62, -.75), (1, .82, .56), 7.0),)
    WIN_DEF = [((s * (HX - .35), 7.2, z), (-s, -.1, 0), 2.2, 9, (.80, .80, 1.0), 150) for s in (-1, 1) for z in ZB] + [((s * (UX - .3), 24, z), (-s, -.5, 0), 2.3, 4, (.86, .86, 1.0), 300) for s in (-1, 1) for z in ZC] + [((0, 22.6, Z0 + .5), (0, -.3, 1), 8, 5, (.84, .82, 1.0), 420), ((0, 13, Z1 + 12), (0, -.05, -1), 14, 26, (1, .95, .88), 4200)]
    def stay(): quad('g', ((-300, -300), (-300, 300), (300, 300), (300, -300)), -.25, st); px(-16, 16, CE + 1.5, CE + 3, -19, 28); px(-16, 16, -.2, CE + 2, -19, Z0 - .7); [px(*sorted((s * (HX + .6), s * 16)), -.2, CE + 2, -19, 28) for s in (-1, 1)]; [px(*sorted((s * (DW + .15), s * 16)), -.2, CE + 2, Z1 + .5, 28) for s in (-1, 1)]; px(-9, 9, 28.05, CE + 2, Z1 + .5, 28)
LITE_LIT = True
for x, y, z, s in CHANDS: CHAND.append((x, y, z, s)); LAMPS.append(((x, y - .3, z), (9000 if SOUTH else 5200) * (s / 4) ** 2))
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'interior_bake.py')).read(), 'interior_bake.py', 'exec'))
