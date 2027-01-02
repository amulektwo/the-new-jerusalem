"""The House of the Sunrise from across the city: the same outline and colors, drawn by hand."""
import nk
from nk import *
from sun_plan import *
nk.D = 1; clear(); nan = float('nan'); H_ = .07
def quad(x0, x1, y0, y1, z, m, t=.5): add([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m, t)
def plate(rings, z, mats, h=H_):                     # a raised plate: a skirt, then flat rings side by side, then the middle
    n = len(rings[0]); R0 = [(x, y, z - .01) for x, y in rings[0]] + [(x, y, z + h) for x, y in rings[0]]; add(R0, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mats[0])
    for a, b, m in zip(rings, rings[1:], mats): add([(x, y, z + h) for x, y in a + b], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m)
    add([(x, y, z + h) for x, y in rings[-1]], [tuple(range(n))], mats[len(rings) - 1])
def win(x, w, y0, sp, e=0.): return [(x - w - e, y0 - e), (x + w + e, y0 - e)] + [(x + (w + e) * cos(pi * i / 4), sp + (w + e) * sin(pi * i / 4)) for i in range(4)]
def lit(x, z): w, y0, sp = FW[0], FW[1] + FL, FW[2] + FL; plate([win(x, w, y0, sp, .15), win(x, w, y0, sp, -.06)], z, ['gold', 'lightglass']); add([(x + (w - .14) * cos(pi * i / 4), sp + (w - .14) * sin(pi * i / 4), z + H_ + .016) for i in range(5)], [(0, 1, 2, 3, 4)], 'amber')
def panel(x0, x1, y0, y1, z, m, t=.5, h=H_, sk=''): box(x0, x1, y0, y1, z - .01, z + h, m, t, skip='z- ' + sk)
def hf(r, n=12, e=0.): return [(r * cos(pi * i / n), CY + e + r * sin(pi * i / n)) for i in range(n + 1)]
def bands(a, b, z):
    panel(a, b, 0, .2, z, 'gold', h=.34, sk='y-'); w = (b - a) / 5; [add([(x, .2, z), (x, .2, z + .33), (x, 1.12, z + .33), (x, 1.42, z)], [(0, 1, 2, 3) if x == a else (3, 2, 1, 0)], 'gold') for x in (a, b)]; quad(a, b, 1.0, 1.12, z + .33, 'gold'); [quad(a + i * w, a + (i + 1) * w, .2, 1.0, z + .33, 'gem', ((5, 3, 7, 9, 5)[i] + .5) / 16) for i in range(5)]; add([(a, 1.12, z + .33), (b, 1.12, z + .33), (b, 1.42, z), (a, 1.42, z)], [(0, 1, 2, 3)], 'marble', .3)
def top(a, b, z): panel(a, b, 6.77, 7.42, z, 'bluestone', .35, .10, 'y- y+'); panel(a, b, 6.62, 6.77, z, 'gold', .5, .2); panel(a, b, 7.42, 7.60, z, 'gold', .5, .2, 'y+'); panel(a, b, 7.60, 7.93, z, 'marble', .3, .36)
def longside(z, front):
    fill([[(-SX, 1.1), (SX, 1.1), (SX, 7.9), (RO, 7.9)] + hf(RO) + [(-RO, 7.9), (-SX, 7.9)]], z, 'marble', .45); [lit(s * x, z) for x in FX for s in (-1, 1)]; top(-SX - .23, SX + .23, z)
    [panel(s * x - .15, s * x + .15, 1.4, 6.62, z, 'shaft', .5, .16, 'y- y+') for x in (2.15, 5.66, 9.42) for s in (-1, 1)]; o = hf(RO + .1); i_ = hf(RO - .42); add([(x, y, z + .16) for x, y in o + i_], [(i, i + 1, 14 + i, 13 + i) for i in range(12)], 'gold'); facing([(x, y, zz) for zz in (z + .16, z - .6) for x, y in o], [(i, i + 1, 14 + i, 13 + i) for i in range(12)], 'marble', .4, off=(0, CY, nan)); facing([(x, y, zz) for zz in (z + .16, z - .01) for x, y in i_], [(i, i + 1, 14 + i, 13 + i) for i in range(12)], 'gold', to=(0, CY, nan))
    L = [(RS + .1, 'gold'), (RS * .99, 'dawnblue'), (RS * .74, 'berylglass'), (RS * .52, 'amber'), (RS * .30, 'gold'), (RS * .25, None)]
    for (a, m), (b, _) in zip(L, L[1:]): p, q = hf(a), hf(b); add([(x, y, z + .05) for x, y in p + q], [(i, i + 1, 14 + i, 13 + i) for i in range(12)], m)
    add([(x, y, z + .05) for x, y in hf(RS * .25)], [tuple(range(13))], 'lightglass'); panel(-RS - .6, RS + .6, CY - .25, CY, z, 'gold', .5, .22)
    for i in range(NR): t = pi * (i + .5) / NR; o = np.array([cos(t), sin(t), 0]); u = np.array([-sin(t), cos(t), 0]); r1 = RS * (.95 if i % 2 == 0 else .82); c = np.array([0, CY, z + .065 + .015 * (i % 2)]); add([c + o * RS * .30 - u * .24, c + o * r1, c + o * RS * .30 + u * .24], [(0, 2, 1) if np.cross(u * .48, o)[2] > 0 else (0, 1, 2)], 'lightglass' if i % 2 == 0 else 'goldleaf')
def frontonly():
    longside(ZF, True); z = ZF; w, sp = DOOR[1], DOOR[3] + FL; quad(-5.5, 5.5, 0, 1.1, z + .12, 'marble', .5); add([(-5.5, 1.1, z + .12), (5.5, 1.1, z + .12), (5.5, 1.3, z), (-5.5, 1.3, z)], [(0, 1, 2, 3)], 'gold'); [bands(*sorted((s * 5.5, s * (SX + .2))), z) for s in (-1, 1)]
    D_ = lambda e: [(-w - e, FL), (w + e, FL)] + [((w + e) * cos(pi * i / 6), sp + (w + e) * sin(pi * i / 6)) for i in range(7)]; plate([D_(.85), D_(.42), D_(0)], z + .12, ['marble', 'gold', 'amber'], .42); panel(-w, w, FL, sp, z + .54, 'wood', .5, .05, 'y-')
    for i in range(9): t = pi * (i + .5) / 9; o = np.array([cos(t), sin(t), 0]); u = np.array([-sin(t), cos(t), 0]); c = np.array([0, sp, z + .5]); solid([c + o * 1.9 - u * .25, c + o * 1.9 + u * .25, c + o * 1.9 - [0, 0, .2], c + o * (2.45 if i % 2 == 0 else 2.25)], [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], 'gold')
    for s in (-1, 1): lathe(s * 1.69, FL, z + .55, [(.22, 0), (.2, 2.6), (0, 2.62)], 4, 'bluestone', .4); box(*sorted((s * 5.5, s * 10.0)), 0, .6, z + .36, 5.3, 'marble', .4, skip='y- z-'); quad(*sorted((s * 5.8, s * 9.7)), .15, .45, 5.314, 'gem', 5.5 / 16); box(*sorted((s * 5.7, s * 9.8)), .59, .95, z + .6, 5.05, 'leaf', .3, skip='y-'); [lathe(s * (6.3 + 1.0 * i), .96 + .02 * (i % 2), 4.75 + .18 * (i % 2), [(0, -.06), (.24, .10), (0, .26)], 4, 'goldleaf') for i in range(4)]
    A = [pi * i / 8 for i in range(9)]
    for k in range(2): a, b, y = (5.22, 1.84, .3) if k == 0 else (4.6, 1.28, .6); P = [(a * cos(t), ZF + b * sin(t)) for t in A]; facing([(x, yy, zz) for yy in (y - .3, y) for x, zz in P], [(i, i + 1, 10 + i, 9 + i) for i in range(8)], 'marble', .4, off=(0, nan, ZF)); facing([(x, y, zz) for x, zz in P], [tuple(range(9))], 'marble', .5, to=(nan, 99, nan))
def backonly(): longside(ZB, False); bands(-SX - .2, SX + .2, ZB); z = ZB; plate([win(0, 1.15, 1.9, 4.4, .2), win(0, 1.15, 1.9, 4.4)], z, ['gold', 'bluestone'])
def side(): z = SX; quad(-ZF, ZB, 1.1, 7.9, z, 'marble', .45); [lit(-q, z) for q in SZ]; bands(-ZF + .02, ZB - .02, z); top(-ZF + .02, ZB - .02, z); [panel(x - .15, x + .15, 1.4, 6.62, z, 'shaft', .5, .16, 'y- y+') for x in (-ZF + .48, -MID, ZB - .48)]
def crown():
    m = NR; P = lambda i, z: (-RO * cos(pi * i / m), CY + RO * sin(pi * i / m), z)
    for i in range(m): facing([P(i, ZF - .1), P(i + 1, ZF - .1), P(i + 1, -ZB + .1), P(i, -ZB + .1)], [(0, 1, 2, 3)], 'bluestone' if i % 2 else 'tile', .4, off=(0, CY, nan))
    for s in (-1, 1): facing([(s * RO, 7.9, ZF), (s * RO, 7.9, -ZB), (s * RO, CY, -ZB), (s * RO, CY, ZF)], [(0, 1, 2, 3)], 'marble', .4, off=(0, nan, nan)); x0, x1 = sorted((s * RO, s * (SX + .1))); add([(x0, 7.90, ZF + .1), (x1, 7.90, ZF + .1), (x1, 7.90, -ZB - .1), (x0, 7.90, -ZB - .1)], [(0, 1, 2, 3)], 'plaza')
    for s in (-1, 1):
        a, b = sorted((s * (RO + .2), s * (SX - .1))); [box(a, b, 7.89, 8.74, z - .1, z + .1, 'marble', .3, skip='y-') for z in (ZF, -ZB)]; box(*sorted((s * (SX - .1), s * (SX + .12))), 7.89, 8.74, -ZB + .2, ZF - .2, 'marble', .3, skip='y-')
        for z in (ZF, -ZB): x = s * SX; box(x - .3, x + .3, 7.89, 9.0, z - .3, z + .3, 'marble', .5, skip='y-'); lathe(x, 8.98, z, [(.15, 0), (.36, .35), (.28, .68), (0, .82)], 6, 'pearl'); lathe(x, 9.7, z, [(.1, 0), (0, .75)], 3, 'gold')
    for z in (ZF - .72, MID, -ZB + .72): facing([(-(RO + .025) * cos(pi * i / m), CY + (RO + .025) * sin(pi * i / m), z + o) for o in (-.3, .3) for i in range(m + 1)], [(i, i + 1, m + 2 + i, m + 1 + i) for i in range(m)], 'gold', off=(0, CY, nan))
    st = pi / 15
    def ray(a, z, r1, w, th, big, body):
        o = np.array([-cos(a), sin(a), 0]); t = np.array([sin(a), cos(a), 0]); c = np.array([0, CY, z]); k = np.array([0, 0, 1.]); r0 = RO - .03; r2 = r0 + (r1 - r0) * .42; q = 0 if big else w * .45
        for m, f in ((body, 1.), ('gold', 1.)) if big else (('gold', 1.),):
            W = w if m == body or not big else w; A_ = [c + o * r0 - t * W, c + o * r0 + k * th, c + o * r0 + t * W, c + o * r0 - k * th]; B_ = [c + o * r2 + t * q - t * W * .86, c + o * r2 + t * q + k * th * .7, c + o * r2 + t * q + t * W * .86, c + o * r2 + t * q - k * th * .7]; C_ = [c + o * r1 - t * q * .6]
            if m == body and big or not big: solid(A_ + B_ + C_, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4 + i, 4 + (i + 1) % 4, 8) for i in range(4)], m)
        if big and body == 'pearl': lathe_(c + o * (r1 - .02), .16)
    def lathe_(p, r): lathe(p[0], p[1], p[2], [(0, -r), (r, 0), (0, r)], 4, 'gold')
    for i in range(1, 14): a = st * (i + .5); big = i % 2 == 1; ray(a, MID, tip(a, .965 if big else .74), .92 if big else .64, .46 if big else .34, big, 'pearl')
    for z in (ZF - .72, -ZB + .72):
        for i in range(1, 13): a = st * (i + 1); big = i % 2 == 1; r1 = RO + (tip(a) - RO) * (.44 if big else .30); ray(a, z, max(r1, RO + 1.25), .68 if big else .48, .36 if big else .26, big, 'lightglass')
frontonly(); place(backonly, yaw=pi); r = lambda: place(side, yaw=pi / 2); r(); place(r, flip=True); crown(); save('sun_far.npz', EXT)
