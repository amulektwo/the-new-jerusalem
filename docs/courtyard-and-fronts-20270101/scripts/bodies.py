# The two house bodies the fronts stand on. python bodies.py <arcade|courtyard> <out.npz>
from fronts import *
from fronts import _ring
import crowns as CR
def frontwall(w, panels, acc=None):                                  # the street wall with the shared door, windows and heights, so that any front fits
    bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .4, skip='z-'); b0 = mark(); base(2.0, w, 0, round((w - 2) * 2.3), 5, ends=.05); litwindow(4.40, 2.7, 5.9, 1.05, 0, .30); crest(4.40, 7.3)
    for x, wd in panels: jadepanel(x, 0, wd, 2.95, 8.45, acc)
    for x in (w - .30, 5.72, 2.75): pilaster(x, 0, y0=2.3 if x < 3 else 2.75, w=.44)
    crown(2.0, w, 0, round((w - 2) * 1.05), ends=.05, merl=False); mirror_x(*b0)
    bx(-2.0, 2.0, 8.9, 10.5, 0, .12, MARBLE, .5, seg=2, skip='z-'); streetdoor(); litwindow(0, 5.96, 7.35, .72, .01, .20, False)
def streetdoor(hw=1.55, sl=.42, sp=3.55):                 # carved walnut and gold under an amber fan, in a moulded marble arch
    rad = lambda p: (lambda d: d / (np.linalg.norm(d) + 1e-9))(np.array([p[0], max(0, p[1] - sp), 0])); T = np.linspace(0, pi, 25)
    jamb = [(-hw, y, 0) for y in np.linspace(sl, sp, 5)[:-1]] + [(-hw * cos(t), sp + hw * sin(t), 0) for t in T] + [(hw, y, 0) for y in np.linspace(sp, sl, 5)[1:]]
    sweep(jamb, (0, 0, 1), [(-.02, 0), (.30, 0), (.40, .06), (.40, .18), (.30, .24), (.28, .34), (-.02, .34)], MARBLE, .3, rad=rad); sweep(jamb, (0, 0, 1), [(.08, -.045), (.26, -.045), (.26, .012), (.08, .012)], GOLD, .5, rad=rad); sweep(jamb, (0, 0, 1), [(.38, .08), (.44, .08), (.44, .15), (.38, .15)], GOLD, .5, rad=rad)
    P_ = [(hw * cos(t), sp + hw * sin(t)) for t in T]; K.part([(0, sp, .05)] + [(x, y, .05) for x, y in P_], [(0, i + 1, i + 2) for i in range(24)], AMBER, .5, toward=(nan, nan, 99)); [_ring([(x * q, sp + (y - sp) * q, .08) for x, y in P_], .07, .06, GOLD) for q in (.48, .88)]
    for k in range(1, 12): t = pi * k / 12; chain([(.48 * hw * cos(t), sp + .48 * hw * sin(t), .08), (.98 * hw * cos(t), sp + .98 * hw * sin(t), .08)], .024)
    small(lambda: palm(0, 0, 0, 1.5, n=11), 0, sp + .1, .09, .44); bx(-hw, hw, sp - .09, sp + .09, 0, .22, GOLD, .5, seg=3, skip='z-')
    for s in (-1, 1):
        x0, x1 = sorted((s * .015, s * (hw - .01))); xm = (x0 + x1) / 2; lw = x1 - x0; bx(x0, x1, sl + .005, sp - .09, 0, .10, WOOD, .5, seg=3, skip='z-')
        for y0, y1 in ((.14, .90), (1.04, 2.90)): frame(xm, sl + (y0 + y1) / 2, .11, lw - .22, y1 - y0, .055, .035); frame(xm, sl + (y0 + y1) / 2, .11, lw - .46, y1 - y0 - .22, .025, .03)
        small(lambda: (rosette((0, 0, 0), (0, 0, 1), .60), palm(0, .62, 0, 1.15, n=7), palm(0, -.62, 0, 1.15, n=7, up=-1)), xm, sl + 1.97, .10, .42); small(lambda: rosette((0, 0, 0), (0, 0, 1), .5), xm, sl + .52, .10, .40); lathe(s * .14, sl + 1.20, .17, [(0, -.18), (.03, -.16), (.03, .16), (0, .18)], 8, GOLD, .5)
def crest(x, y, k=.42): small(lambda: (palm(0, 0, 0, 1.7, n=9), scroll(1.7, .25, 0, .55, 1, th=.10, dep=.12), scroll(-1.7, .25, 0, .55, -1, th=.10, dep=.12)), x, y, .03, k)
# ---------------------------------------------------------------- the kept Arcade House without its porch
def arcade(style):
    acc = dict(vault=BERYL, peristyle=JADE, pavilion=AMETH)[style]; A.panel = lambda x, z, w, *a: (bx(x - w / 2 + .06, x + w / 2 - .06, 3.02, 8.38, z - .02, z + .02, acc, .5, seg=3), panel(x, z + .02, w))
    A.lit = lambda cx, y0, spring, hw, z, **k: litwindow(cx, y0, spring, hw, z, k.get('depth', .26), k.get('sill', True))
    place(lambda: frontwall(A.HX, ((6.72, 1.45),), acc), (0, 0, A.HZ)); [place(A.side_wall, (s * A.HX, 0, 0), s * pi / 2) for s in (-1, 1)]; place(A.back_wall, (0, 0, -A.HZ), pi); getattr(CR, 'crown_' + style)(); corners(A.HX, A.HZ)
def corners(hx, hz):
    for sx in (-1, 1):
        for sz in (-1, 1): x, z = sx * (hx + .06), sz * (hz + .06); bx(x - .22, x + .22, 0, 2.0, z - .22, z + .22, MARBLE, .5, seg=2); [bx(x - .25, x + .25, y, y + .09, z - .25, z + .25, GOLD, .5, seg=2) for y in (.10, 1.93)]; bx(x - .14, x + .14, 2.0, 8.7, z - .14, z + .14, MARBLE, .6, seg=2)
# ---------------------------------------------------------------- the Courtyard House
CX, CZ = 9.0, 7.0                                           # outer wall, half width and half depth, the same plot as today
OX, OZ = 5.30, 3.40                                         # the open court, half width and half depth, to the line of the columns
YE, YR = 10.52, 12.15                                       # top of the walls; ridge of the roofs
LOWX, SIDZ = (-7.35, 7.35), (-4.9, 0, 4.9)
def courtyard():
    place(lambda: frontwall(CX, ((7.35, 1.9),) if False else ()), (0, 0, CZ))
    def extra():                                            # the wider wall: one more window each side, with beryl panels over it
        for s in (-1, 1): litwindow(s * 7.25, 2.7, 4.35, .68, 0, .26); berylpanel(s * 7.25, 1.75, 6.05, 8.45); pilaster(s * 6.10, 0, w=.30) if False else None
    place(extra, (0, 0, CZ))
    def side():
        w = CZ; bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .45, skip='z-'); base(-w, w, 0, 30, 3, ends=.05); crown(-w, w, 0, 13, ends=.05, merl=False)
        for z in SIDZ: litwindow(z, 2.75, 5.2 if z else 5.75, .95 if z else 1.25, 0, .28); crest(z, 6.75 if z else 7.55)
        for z in (-2.45, 2.45): berylpanel(z, 1.55, 2.95, 8.45)
        for z in (-6.55, -3.45, -1.55, 1.55, 3.45, 6.55): pilaster(z, 0, w=.40)
    [place(side, (s * CX, 0, 0), s * pi / 2) for s in (-1, 1)]
    def rear():
        w = CX; bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .5, skip='z-'); base(-w, w, 0, 40, 7, ends=.05); crown(-w, w, 0, 17, ends=.05, merl=False)
        litwindow(0, 3.2, 6.0, 1.45, 0, .34); rays(0, 6.0, 1.95, .05, D(-86), D(86), 15, .36, .58)
        for s in (-1, 1): litwindow(s * 4.4, 2.75, 5.4, 1.0, 0, .28); crest(s * 4.4, 7.05); berylpanel(s * 7.0, 1.7, 2.95, 8.45); [pilaster(s * x, 0, w=.40) for x in (2.75, 5.85, 8.45)]
    place(rear, (0, 0, -CZ), pi); corners(CX, CZ); roofs()
def berylpanel(x, w, y0, y1): jadepanel(x, 0, w, y0, y1, BERYL)
def tiled(q, n, toward, mid=TOPAZ, ribs=0, up=(0, 1, 0)):   # a sloping roof face: overlapping courses of honey tile with gold ribs. q = eave a, eave b, ridge b, ridge a
    q = [np.array(p, float) for p in q]; N = np.cross(q[1] - q[0], q[3] - q[0]); N = N / np.linalg.norm(N); N = N if N[1] > 0 else -N
    for i in range(n):
        a, b = i / n, (i + 1) / n; L = lambda t, s, h: (q[0] + (q[3] - q[0]) * t) * (1 - s) + (q[1] + (q[2] - q[1]) * t) * s + N * h
        K.part([L(a, 0, .10), L(a, 1, .10), L(b, 1, .03), L(b, 0, .03), L(a, 0, .0), L(a, 1, .0)], [(0, 1, 2, 3), (4, 5, 1, 0)], mid, (i * .37) % 1, toward=toward)
    for k in range(ribs + 1):
        s = k / ribs; a, b = q[0] * (1 - s) + q[1] * s + N * .10, q[3] * (1 - s) + q[2] * s + N * .10; sweep([a, b], np.cross(N, (b - a) / np.linalg.norm(b - a)), BAND(.08, .09), GOLD if k % 3 == 0 else mid, .5, rad=N)
def roofs():
    bx(-CX + .03, CX - .03, 10.40, 10.47, -CZ + .03, -OZ - .6, GREY, .4, seg=3); bx(-CX + .03, CX - .03, 10.40, 10.47, OZ + .6, CZ - .03, GREY, .4, seg=3); [bx(*sorted((s * (OX + .6), s * (CX - .03))), 10.40, 10.47, -OZ - .6, OZ + .6, GREY, .4, seg=3, skip='z-z+') for s in (-1, 1)]
    TX, TZ = CX - 2.95, CZ - 2.95; xo, xi, xr = CX - .62, OX + .10, (CX - .62 + OX + .10) / 2; zo, zi, zr = CZ - .62, OZ + .10, (CZ - .62 + OZ + .10) / 2; ye, yi = YE - .02, 9.72
    for s in (-1, 1):                                       # four ranges, each falling to the street and to the court, ending at the corner towers
        tiled([(-TX, ye, s * zo), (TX, ye, s * zo), (TX, YR, s * zr), (-TX, YR, s * zr)], 5, (nan, 99, s * 99), ribs=18); tiled([(-TX, yi, s * zi), (TX, yi, s * zi), (TX, YR, s * zr), (-TX, YR, s * zr)], 7, (nan, 99, 0), ribs=18)
        tiled([(s * xo, ye, -TZ), (s * xo, ye, TZ), (s * xr, YR, TZ), (s * xr, YR, -TZ)], 5, (s * 99, 99, nan), ribs=12); tiled([(s * xi, yi, -TZ), (s * xi, yi, TZ), (s * xr, YR, TZ), (s * xr, YR, -TZ)], 7, (0, 99, nan), ribs=12)
        sweep([(-TX, YR + .10, s * zr), (TX, YR + .10, s * zr)], (0, 0, 1), BAND(.24, .16), GOLD, .5, rad=(0, 1, 0)); sweep([(s * xr, YR + .10, -TZ), (s * xr, YR + .10, TZ)], (1, 0, 0), BAND(.24, .16), GOLD, .5, rad=(0, 1, 0))
        rail((-TX + .1, s * (CZ - .18)), (TX - .1, s * (CZ - .18)), 10.52, None, .86); rail((s * (CX - .18), -TZ + .1), (s * (CX - .18), TZ - .1), 10.52, None, .86)
        for x in (-3, 0, 3): postlamp(x, s * (CZ - .18))
        postlamp(s * (CX - .18), 0)
        for i in range(7): x = -4.8 + 1.6 * i; lathe(x, YR + .16, s * zr, [(.10, 0), (.16, .10), (.05, .24), (.10, .34), (0, .62)], 8, GOLD, .5)
    for sx in (-1, 1):
        for sz in (-1, 1): place(tower_, (sx * (CX - 1.52), 0, sz * (CZ - 1.52)))
def postlamp(x, z): bx(x - .18, x + .18, 10.52, 11.50, z - .18, z + .18, MARBLE, .5, seg=2); bx(x - .23, x + .23, 11.50, 11.58, z - .23, z + .23, GOLD, .5, seg=2); urnlamp(x, 11.58, z, .70)
def tower_():                                               # corner belvedere: arches on four sides, a beryl frieze, a pearl dome ribbed in gold
    H = 1.42; bx(-H, H, 10.45, 11.62, -H, H, MARBLE, .5, seg=2, skip='y-'); bx(-H - .07, H + .07, 11.62, 11.76, -H - .07, H + .07, GOLD, .5, seg=3); [place(lambda: [rosette((x, 11.10, .02), (0, 0, 1), .19) for x in (-.9, -.3, .3, .9)], (sin(q * pi / 2) * H, 0, cos(q * pi / 2) * H), q * pi / 2) for q in range(4)]
    for sx in (-1, 1):
        for sz in (-1, 1): bx(sx * 1.14 - .17, sx * 1.14 + .17, 11.76, 13.98, sz * 1.14 - .17, sz * 1.14 + .17, MARBLE, .55, seg=3); column(sx * .80, sz * 1.16, 11.76, 13.35, .085, caph=.26, seg=10); column(sx * 1.16, sz * .80, 11.76, 13.35, .085, caph=.26, seg=10)
    def arch():
        T = np.linspace(0, pi, 15); _ring([(.74 * cos(t), 13.35 + .58 * sin(t), .0) for t in T], .11, .30, MARBLE); _ring([(.74 * cos(t), 13.35 + .58 * sin(t), .17) for t in T], .05, .05, GOLD)
        P = [(.79 * cos(t), 13.35 + .63 * sin(t)) for t in T]; K.part([(x, y, .05) for x, y in P] + [(x, 14.02, .05) for x, y in P], [(i, i + 1, 16 + i, 15 + i) for i in range(14)], BERYL, .5, toward=(nan, nan, 9))
    for q in range(4): place(arch, (sin(q * pi / 2) * 1.16, 0, cos(q * pi / 2) * 1.16), q * pi / 2)
    for y0, y1, h, m in ((13.98, 14.16, 1.36, MARBLE), (14.16, 14.46, 1.33, BERYL), (14.46, 14.62, 1.48, MARBLE), (14.62, 14.70, 1.56, GOLD)): bx(-h, h, y0, y1, -h, h, m, .5, seg=3)
    bx(-1.1, 1.1, 13.93, 13.98, -1.1, 1.1, LAPIS, .5, seg=3); lantern(0, 13.05, 0, .9); chain([(0, 13.95, 0), (0, 13.6, 0)], .014)
    for q in range(4): place(lambda: [rosette((x, 14.31, .02), (0, 0, 1), .10) for x in (-.9, -.45, 0, .45, .9)], (sin(q * pi / 2) * 1.33, 0, cos(q * pi / 2) * 1.33), q * pi / 2)
    lathe(0, 14.70, 0, [(1.34, 0), (1.34, .24), (1.22, .30)], 24, MARBLE, .4); dome_on(0, 14.96, 0, 1.22, 1.42, 12, .05, 32); finial(0, 16.34, 0, .30); [lathe(x, 14.70, z, [(.11, 0), (.15, .12), (.05, .26), (0, .55)], 8, GOLD, .5) for x in (-1.38, 1.38) for z in (-1.38, 1.38)]
if __name__ == '__main__': reset(7); courtyard() if sys.argv[1] == 'courtyard' else arcade(sys.argv[1]); save(HERE + sys.argv[2])
