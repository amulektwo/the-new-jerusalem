# The Arcade House: design model of the exterior. Building coordinates: x across the front, y up, z outward (the street).
# Footprint 16.0 x 10.5 m, the same as today's arcade hall plan, so every one of its 55 sites fits. Porch 2.9 m deep.
import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]
import exterior_kit as K
from exterior_parts import *
GOLDLEAF, TILE, WOOD, JADE = 12, 13, 14, 15
HX, HZ, FL = 8.0, 5.25, .42                       # half width, half depth, floor
PW, PZ, CR = 5.9, 7.75, .40                       # porch half width, column line, column radius
COLX = (-5.45, -3.35, -1.75, 1.75, 3.35, 5.45)
def clear(): [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]
def lit(cx, y0, spring, hw, z, **k):              # the room's own windows seen from the street: warm glass with a violet border
    arch_window(cx, y0, spring, hw, z, **k); q = .80; P = [(-hw * q, y0 + hw * (1 - q)), (hw * q, y0 + hw * (1 - q))] + [(hw * q * cos(t), spring + hw * q * sin(t)) for t in np.linspace(0, pi, 25)]
    c = (cx, (y0 + spring) / 2, z + .048); part([c] + [(cx + a, b, z + .048) for a, b in P], [(0, i + 1, (i + 1) % len(P) + 1) for i in range(len(P))], 16, .5, away=(nan, nan, z - 5)); sweep([(cx + a, b, z + .06) for a, b in P], (0, 0, 1), BAND(.05, .05), GOLD, .5, closed=True)
def balus(a, b, y, n=None, h=.86):                # roof balustrade
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; S = np.array([-d[2], 0, d[0]])
    for yy, w, t in ((y + .07, .30, .14), (y + h - .05, .30, .14)): sweep(line(a + [0, yy, 0], b + [0, yy, 0], 1.5), S, BAND(w, t), MARBLE, .35, rad=(0, 1, 0))
    sweep(line(a + [0, y + h + .035, 0], b + [0, y + h + .035, 0], 2), S, BAND(.12, .03), GOLD, .5, rad=(0, 1, 0)); m = n or int(L / .36)
    for i in range(m): p = a + d * (i + .5) * L / m; lathe(p[0], y + .13, p[2], [(r * 1.15, q * .92) for r, q in BAL], 8, MARBLE, .3)
def urn(x, y, z, k=1.0):                          # pearl globe in gold leaves, for posts and corners
    lathe(x, y, z, [(a * k, b * k) for a, b in ((.20, 0), (.22, .05), (.10, .12), (.08, .20), (.20, .30), (.30, .42), (.31, .50))], 14, GOLD, .5); lathe(x, y + .48 * k, z, [(.27 * k * sin(t) + .002, .27 * k * (1 - cos(t))) for t in np.linspace(.3, pi, 9)], 16, PEARL, .4)
    for i in range(6): a = i * pi / 3; grid(lambda u, v: (x + cos(a) * k * (.30 + .05 * v) - sin(a) * (u - .5) * .22 * k * (1 - v), y + k * (.42 + .30 * v), z + sin(a) * k * (.30 + .05 * v) + cos(a) * (u - .5) * .22 * k * (1 - v)), 2, 4, GOLD, .5, away=(x, y + .5 * k, z))
def post(x, y, z, w=.46, h=1.02): bx(x - w / 2, x + w / 2, y, y + h, z - w / 2, z + w / 2, MARBLE, .4); bx(x - w / 2 - .05, x + w / 2 + .05, y + h, y + h + .09, z - w / 2 - .05, z + w / 2 + .05, GOLD, .5); urn(x, y + h + .09, z, .95)
def coffers(x0, x1, z0, z1, y, nx, nz):           # porch ceiling, seen from below
    grid(lambda u, v: (x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v), 2, 2, MARBLE, .3, toward=(nan, -99, nan)); dx, dz = (x1 - x0) / nx, (z1 - z0) / nz
    for i in range(nx + 1): bx(x0 + i * dx - .07, x0 + i * dx + .07, y - .16, y, z0, z1, MARBLE, .4)
    for j in range(nz + 1): bx(x0, x1, y - .13, y, z0 + j * dz - .07, z0 + j * dz + .07, MARBLE, .4)
    for i in range(nx):
        for j in range(nz): c = (x0 + (i + .5) * dx, y - .02, z0 + (j + .5) * dz); rosette(c, (0, -1, 0), min(dx, dz) * .30); [bx(c[0] + s * (dx / 2 - .12) - .02, c[0] + s * (dx / 2 - .12) + .02, y - .07, y, c[2] - dz / 2 + .1, c[2] + dz / 2 - .1, GOLD, .5) for s in (-1, 1)]
def door(w, h, spring, z):                        # open-work gold doors under a fanlight
    hw = w / 2; arch_window(0, FL, spring, hw, z, .2, depth=.55, sill=False, lattice=False, mid=GLASS); zz = z + .10
    for s in (-1, 1):
        x0, x1 = (0.03, hw - .03) if s > 0 else (-hw + .03, -.03); xm = (x0 + x1) / 2; lw = x1 - x0
        bx(x0, x1, FL, spring, zz - .05, zz + .02, GOLD, .5, seg=.5)
        for a, b in ((.25, 1.35), (1.55, spring - FL - .25)):
            frame(xm, FL + (a + b) / 2, zz + .03, lw - .26, b - a, .06, .05); frame(xm, FL + (a + b) / 2, zz + .03, lw - .50, b - a - .22, .03, .04)
            if b - a > 1.5:
                part([(xm + p * (lw / 2 - .30), FL + q, zz + .035) for p, q in ((-1, a + .2), (1, a + .2), (1, b - .2), (-1, b - .2))], [(0, 1, 2, 3)], GLASS, .3, away=(nan, nan, z - 9)); ym = FL + (a + b) / 2
                small(lambda: (vine(0, -(b - a) / .42 * .36, (b - a) / .42 * .36, 0, .55, waves=1.5), palm(0, -(b - a) / .42 * .40, .05, 1.2, n=7), palm(0, (b - a) / .42 * .40, .05, 1.2, n=7, up=-1), rosette((0, 0, .1), (0, 0, 1), .5)), xm, ym, zz + .06, .42)
            else: small(lambda: (rosette((0, 0, 0), (0, 0, 1), .62), palm(0, -.95, 0, .8, n=5), palm(0, .95, 0, .8, n=5, up=-1)), xm, FL + (a + b) / 2, zz + .05, .42)
        lathe(s * .16, FL + 1.38, zz + .10, [(0, -.07), (.055, -.05), (.06, 0), (.055, .05), (0, .07)], 10, GOLD, .5)
    bx(-hw, hw, spring - .06, spring + .10, z, z + .22, GOLD, .5)
    for t in np.linspace(0, pi, 9)[1:-1]: sweep(line((hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz), (hw * .97 * cos(t), spring + hw * .97 * sin(t), zz), .5), (0, 0, 1), BAND(.07, .05), GOLD, .5)
    sweep([(hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz) for t in np.linspace(0, pi, 13)], (0, 0, 1), BAND(.08, .06), GOLD, .5); small(lambda: palm(0, 0, 0, 1.2, n=9), 0, spring + .12, zz + .04, .42)

def side_wall():                                  # one end of the house, built on z = 0, 10.5 m wide
    w = HZ; bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .45, skip='z-'); base(-w, w, 0, 24, 3, ends=.05); crown(-w, w, 0, 10, ends=.05, merl=False)
    lit(0, 2.75, 6.0, 1.25, 0, tone=.3, depth=.34); small(lambda: (palm(0, 0, 0, 1.9, n=9), scroll(1.9, .25, 0, .6, 1, th=.10, dep=.12), scroll(-1.9, .25, 0, .6, -1, th=.10, dep=.12)), 0, 7.72, .03, .42); [panel(x, 0, 2.5) for x in (-3.3, 3.3)]
    for x in (-4.92, -1.65, 1.65, 4.92): pilaster(x, 0)
def back_wall():
    w = HX; bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .5, skip='z-'); base(-w, w, 0, 36, 7, ends=.05); crown(-w, w, 0, 15, ends=.05, merl=False)
    for x, hw, sp in ((0, 1.30, 5.37), (-4.55, 1.0, 5.12), (4.55, 1.0, 5.12)): lit(x, 2.75, sp, hw, 0, tone=.3 + .05 * x, depth=.30); small(lambda: (palm(0, 0, 0, 1.7, n=9), scroll(1.7, .25, 0, .55, 1, th=.10, dep=.12), scroll(-1.7, .25, 0, .55, -1, th=.10, dep=.12)), x, sp + hw + .45, .03, .42)
    for x in (-2.35, 2.35, -6.55, 6.55): panel(x, 0, 1.2)
    for x in (-7.62, -3.2, -1.6, 1.6, 3.2, 7.62): pilaster(x, 0)
def front_wall():                                 # wall behind the columns, on z = 0
    w = HX; bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .4, skip='z-'); b0 = (len(K.V), len(K.FC)); base(2.0, w, 0, 14, 5, ends=.05); panel(6.72, 0, 1.45); lit(4.40, 2.7, 5.9, 1.05, 0, tone=.35, depth=.30)
    small(lambda: (palm(0, 0, 0, 1.7, n=9), scroll(1.7, .25, 0, .55, 1, th=.10, dep=.12), scroll(-1.7, .25, 0, .55, -1, th=.10, dep=.12)), 4.40, 7.3, .03, .42)
    for x in (7.70, 5.72, 2.75): pilaster(x, 0, y0=2.3 if x < 3 else 2.75, w=.44)
    crown(PW + .2, w, 0, 2, ends=.05, merl=False); mirror_x(*b0)
    door(3.1, 0, 3.55, .02)
    bx(-1.75, 1.75, 5.72, 5.94, 0, 1.05, MARBLE, .4); hmold(-1.72, 1.72, 5.55, .9, .7); [small(lambda: scroll(0, 0, 0, .8, 1, turns=1.5, th=.16, dep=.5), x, 5.40, .42, .42) for x in (-1.35, 1.35)]        # balcony over the door
    balus((-1.7, 0, .95), (1.7, 0, .95), 5.94, 9, .80); [bx(s * 1.68 - .11, s * 1.68 + .11, 5.94, 6.84, .84, 1.06, MARBLE, .4) for s in (-1, 1)]; lit(0, 5.96, 7.35, .72, .01, tone=.1, depth=.26, sill=False)
def porch():
    zc = PZ; y1 = 8.72
    for k in range(3): bx(-PW - .55 + k * .0, PW + .55, k * .14, (k + 1) * .14, HZ, zc + .78 - k * .30 + .30, MARBLE if k else GREY, .3 + .1 * k, seg=.8)       # three low steps
    sweep(line((-PW - .5, FL + .008, zc + .47), (PW + .5, FL + .008, zc + .47), 2), (0, 1, 0), BAND(.02, .05), GOLD, .5)
    for x in COLX: column(x, zc, FL, y1, CR, ped=.62, caph=1.05, seg=28)
    for x in (-5.45, 5.45): column(x, HZ + .42, FL, y1, CR * .9, ped=.62, caph=1.05, seg=20)
    for z0, yaw, x0, x1, n in ((zc + .48, 0, -PW - .05, PW + .05, 11),): place(lambda: crown(x0, x1, 0, n, ends=.05, merl=False), (0, 0, z0), yaw)
    for s in (-1, 1): place(lambda: crown(-1.49, 1.49, 0, 3, ends=.02, merl=False), (s * (PW + .05), 0, HZ + 1.49), s * pi / 2)
    bx(-PW - .05, PW + .05, 8.60, 8.74, zc - .48, zc + .5, MARBLE, .4); coffers(-PW + .1, PW - .1, HZ + .05, zc - .46, 8.70, 7, 2); [lantern(x, 7.5, HZ + 1.45, 1.35) for x in (-4.3, 0, 4.3)]; [sweep([(x, 8.7, HZ + 1.45), (x, 8.30, HZ + 1.45)], (1, 0, 0), BAND(.03, .03), GOLD, .5) for x in (-4.3, 0, 4.3)]
    place(lambda: ped(7.65, 0, 2.81), (0, 10.52, zc + .30), 0, (PW + .35) / 7.65)
RW, RY, RH = PW + .30, 10.50, 2.36                 # central roof: half width, eaves, rise
def roof():
    bx(-HX + .03, HX - .03, 10.44, 10.49, -HZ + .03, HZ - .03, GREY, .4, seg=1.0); z0, z1 = -HZ - .25, PZ - .6
    for s in (-1, 1):
        n = 14
        for i in range(n):                        # overlapping courses of pearl tile
            a, b = i / n, (i + 1) / n; P = lambda t, lift: (s * RW * (1 - t), RY + RH * t + lift)
            (xa, ya), (xb, yb) = P(a, .10), P(b + .012, .05); part([(xa, ya, z0), (xa, ya, z1), (xb, yb, z1), (xb, yb, z0), (xa, ya - .06, z0), (xa, ya - .06, z1)], [(0, 1, 2, 3), (4, 5, 1, 0)], TILE, (i * .37) % 1, toward=(nan, 99, nan))
        m = 18
        for j in range(m + 1): z = z0 + (z1 - z0) * j / m; sweep(line((s * RW, RY + .12, z), (s * .10, RY + RH + .10, z), 1.6), (0, 0, 1), BAND(.07, .07), GOLD if j % 3 == 0 else TILE, .5, rad=(s * RH / 6.6, RW / 6.6, 0))
        sweep(line((s * (RW + .02), RY + .07, z0), (s * (RW + .02), RY + .07, z1), 1.5), (1, 0, 0), BAND(.16, .12), GOLD, .5, rad=(0, 1, 0))
    sweep(line((0, RY + RH + .12, z0 - .05), (0, RY + RH + .12, z1), 1.0), (1, 0, 0), BAND(.26, .16), GOLD, .5, rad=(0, 1, 0))
    place(lambda: ped(7.65, 0, 2.81), (0, RY, -HZ - .05), pi, (PW + .35) / 7.65)
    for s in (-1, 1):                             # side terraces with balustrades and corner pavilions
        x0, x1 = s * (RW + .25), s * (HX - .25); balus((s * (HX - .15), 0, -HZ + 1.55), (s * (HX - .15), 0, HZ - 1.55), 10.52); [balus((s * (RW + .1), 0, q * (HZ - .15)), (s * (HX - 1.5), 0, q * (HZ - .15)), 10.52, 1) for q in ()]
        for q in (-1, 1): place(lambda: pavilion(), (s * (HX - .80), 10.52, q * (HZ - .80)))
        post(s * (HX - .15), 10.52, 0)
    lantern_tower()
    place(lambda: small(lambda: palm(0, 0, 0, 2.0, n=9), 0, 0, 0, .6), (0, RY + RH + .30, PZ + .15)); [urn(s * (PW + .1), 10.95, PZ + .25, 1.15) for s in (-1, 1)]
def pavilion():                                   # small open belvedere under a gold-ribbed pearl dome
    r = .80; lathe(0, 0, 0, [(r * 1.18, 0), (r * 1.18, .22), (r * 1.05, .28)], 8, MARBLE, .4)
    for k in range(8): a = (k + .5) * pi / 4; column(r * .88 * cos(a), r * .88 * sin(a), .28, 2.25, .085, caph=.24, seg=10)
    lathe(0, 2.22, 0, [(r * .70, 0), (r * 1.06, 0), (r * 1.06, .16), (r * 1.20, .22), (r * 1.20, .32), (r * 1.02, .38)], 24, MARBLE, .4); lathe(0, 2.44, 0, [(r * 1.21, 0), (r * 1.24, .04), (r * 1.21, .09)], 24, GOLD, .5); dome_on(0, 2.58, 0, r * 1.02, r * 1.10, 8, .045, 24); finial(0, 2.58 + r * 1.08, 0, .42)
def lantern_tower():                              # the crown of the house: a drum of windows under a gold-ribbed dome
    y = RY + 1.05; R_ = 2.30; bx(-R_ - .25, R_ + .25, RY, y + .95, -R_ - .25, R_ + .25, MARBLE, .5); hmold(0, 0, 0, 0, .01) if 0 else None
    for q in range(4): place(lambda: (hmold(-R_ - .25, R_ + .25, y + .80, 0, .8), [small(lambda: rosette((0, 0, 0), (0, 0, 1), .6), x, y + .42, .02, .42) for x in (-1.5, -.5, .5, 1.5)]), (sin(q * pi / 2) * (R_ + .25), 0, cos(q * pi / 2) * (R_ + .25)), q * pi / 2)
    b = y + .95; lathe(0, b, 0, [(R_ * 1.06, 0), (R_ * 1.06, .25), (R_, .32), (R_, 2.55), (R_ * 1.06, 2.62), (R_ * 1.06, 2.86), (R_ * 1.18, 2.96), (R_ * 1.18, 3.14), (R_ * 1.0, 3.22)], 48, MARBLE, .45)
    for k in range(8):
        a = k * pi / 4; place(lambda: lit(0, .57, 1.64, .46, 0, tone=.1 * k, depth=.16, sill=False), (R_ * .995 * sin(a), b, R_ * .995 * cos(a)), a); c = a + pi / 8; column((R_ + .12) * sin(c), (R_ + .12) * cos(c), b + .30, b + 2.66, .115, caph=.32, seg=12)
    lathe(0, b + 2.98, 0, [(R_ * 1.19, 0), (R_ * 1.215, .07), (R_ * 1.19, .15)], 48, GOLD, .5); D = b + 3.20; dome_on(0, D, 0, R_ * 1.0, R_ * 1.12, 16, .075, 64); lathe(0, D + .02, 0, [(R_ * 1.02, 0), (R_ * 1.04, .10), (R_ * 1.01, .22)], 48, GOLD, .5)
    for k in range(16): a = (k + .5) * pi / 8; t = .22; place(lambda: small(lambda: palm(0, 0, 0, 1.5, n=7), 0, 0, 0, .42), (R_ * cos(t) * 1.015 * sin(a), D + .28, R_ * cos(t) * 1.015 * cos(a)), a)
    yt = D + R_ * 1.11; lathe(0, yt - .10, 0, [(.50, 0), (.52, .10), (.40, .16), (.38, .80), (.46, .86), (.46, .96), (.30, 1.02)], 16, MARBLE, .4); [place(lambda: bx(-.05, .05, .2, .78, 0, .05, GOLD, .5), (.38 * sin(k * pi / 4), yt - .1, .38 * cos(k * pi / 4)), k * pi / 4) for k in range(8)]; lathe(0, yt + .90, 0, [(.47 * cos(t), .42 * sin(t)) for t in np.linspace(0, pi / 2 - .05, 7)], 16, GOLD, .5); finial(0, yt + 1.30, 0, .50)
def planting():
    for s in (-1, 1):
        x, z = s * 7.25, HZ + 1.05; lathe(x, 0, z, [(.62, 0), (.64, .08), (.56, .14), (.60, .62), (.68, .68), (.68, .78), (.58, .78), (.56, .66)], 20, MARBLE, .4); lathe(x, .66, z, [(.69, 0), (.71, .04), (.69, .08)], 20, GOLD, .5)
        foliage(x, 1.05, z, .62, .42, 170, .55); lathe(x, .75, z, [(.085, 0), (.07, .9), (.06, 1.5)], 8, WOOD, .5); foliage(x, 2.75, z, .78, .80, 420, .12)
def build(planted=True):
    clear(); place(front_wall, (0, 0, HZ), 0); [place(side_wall, (s * HX, 0, 0), s * pi / 2) for s in (-1, 1)]; place(back_wall, (0, 0, -HZ), pi); porch(); roof(); planted and planting()
    for sx in (-1, 1):
        for sz in (-1, 1): x, z = sx * (HX + .06), sz * (HZ + .06); bx(x - .22, x + .22, 0, 2.0, z - .22, z + .22, MARBLE, .5); [bx(x - .25, x + .25, y, y + .09, z - .25, z + .25, GOLD, .5) for y in (.10, 1.93)]; bx(x - .14, x + .14, 2.0, 8.7, z - .14, z + .14, MARBLE, .6)
    return list(K.V), list(K.FC), list(K.MID), list(K.TONE)
if __name__ == '__main__':
    import rlib as R, time, paths; t = time.time(); V, FC, MID, TONE = build(); print('TRIS', R.tris(FC), 'top', max(v[1] for v in V), 'box', [round(min(v[i] for v in V), 2) for i in (0, 2)], [round(max(v[i] for v in V), 2) for i in (0, 2)], 'T', round(time.time() - t, 1)); R.save(paths.out_path('arcade_house_ext.npz', 'arcade'), V, FC, MID, TONE)
    import tags; np.savez_compressed(paths.out_path('arcade_house_ext.tags.npz', 'arcade'), pid=np.array(tags.PID[:len(V)]), lab=np.array(tags.LAB[:len(V)]), names=np.array(tags.NAMES))
