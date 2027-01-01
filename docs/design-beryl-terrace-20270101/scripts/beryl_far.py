"""The Beryl Terrace from across the city: the same outline and colors, drawn by hand."""
import nk
from nk import *
from beryl_plan import *
nk.D = 1; clear(); nan = float('nan')
def quad(x0, x1, y0, y1, z, m, t=.5): add([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m, t)
H_ = .07                                            # details stand 7 cm proud, so nothing flickers from far away
def plate(rings, z, mats, h=H_):                     # a raised plate: a skirt, then flat rings side by side, then the middle
    n = len(rings[0]); R0 = [(x, y, z - .01) for x, y in rings[0]] + [(x, y, z + h) for x, y in rings[0]]; add(R0, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mats[0])
    for a, b, m in zip(rings, rings[1:], mats): add([(x, y, z + h) for x, y in a + b], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m)
    add([(x, y, z + h) for x, y in rings[-1]], [tuple(range(n))], mats[len(rings) - 1])
def win(x, w, y0, sp, e=0.): return [(x - w - e, y0 - e), (x + w + e, y0 - e)] + [(x + (w + e) * cos(pi * i / 4), sp + (w + e) * sin(pi * i / 4)) for i in range(5)]
def lit(x, w, y0, sp, z): plate([win(x, w, y0, sp, .17), win(x, w, y0, sp), win(x, w, y0, sp, -.15)], z, ['gold', 'berylglass', 'amber'])
def panel(x0, x1, y0, y1, z, m, t=.5, h=H_): box(x0, x1, y0, y1, z - .01, z + h, m, t, skip='z-')
def roof():
    zz = [ZF + .22, 1.6, -.6, -2.6, -4.8, -7.2, -ZB - .22]; m = 12; P = lambda z, a: (-6.3 * cos(a), EAVE + (crown(z) + .10 - EAVE) * sin(a), z); A_ = [pi * j / m for j in range(m + 1)]
    for i in range(len(zz) - 1):
        for j in range(m): mat = 'berylglass' if j in (4, 7) else 'lightglass' if j in (5, 6) else 'tile'; facing([P(zz[i], A_[j]), P(zz[i], A_[j + 1]), P(zz[i + 1], A_[j + 1]), P(zz[i + 1], A_[j])], [(0, 1, 2, 3)], mat, .5, off=(0, 2, nan))
    for z in (.25, -2.75, -5.75): R_ = [[(-6.3 * cos(a) * k, EAVE + (crown(z) + .10 - EAVE) * sin(a) * k + .0, z + o) for a in A_[::2]] for k, o in ((1.022, .14), (1.022, -.14))]; vs = R_[0] + R_[1]; facing(vs, [(i, i + 1, 7 + i + 1, 7 + i) for i in range(6)], 'gold', .5, off=(0, 2, nan))
def side():
    z = SX; a, b = -ZF, ZB; quad(a, b, 1.9, EAVE + .1, z, 'marble', .45); [lit(-c, SW[0], SW[1] + FL, SW[2] + FL, z) for c in BAY]; panel(a, b, 6.5, 7.3, z, 'beryl', .35); panel(a + .01, b - .01, 7.3, 7.62, z, 'gold', .5, .16)
    for x in (-3.25, -.25, 2.75, 5.75): panel(x - .13, x + .13, 2.0, 6.5, z, 'beryl', .5, .12)
    c = z + .74; X = [a, -3.2, -2.1, .4, 1.5, 3.6, 4.7, 6.6, 7.7, b]; [quad(p, q, .25, 1.48, c, 'gem', ((5.5, 3.5, 5.5, 7.5, 5.5, 1.5, 5.5, 9.5, 5.5)[k]) / 16) for k, (p, q) in enumerate(zip(X, X[1:]))]; quad(a, b, 0, .25, c, 'gold'); add([(a, 1.48, c), (b, 1.48, c), (b, 2.05, z), (a, 2.05, z)], [(0, 1, 2, 3)], 'marble', .3); add([(a, 0, z), (a, 0, c), (a, 1.48, c), (a, 2.05, z)], [(0, 1, 2, 3)], 'marble')
def harp():
    x = NX; zz = np.linspace(Z0 - .05, Z1, 13); nb = [(-.25, -.42), (-.25, .40), (.25, .40), (.25, -.42)]; nv = lambda p: nrm([0, 1, -(neck(p[2] + .01) - neck(p[2] - .01)) / .02]); tube([(x, neck(z), z) for z in zz], nb, 'marble', .45, side=(1, 0, 0), up=nv)
    for z in np.linspace(-8.3, 6.7, 14): y1 = neck(z) - .30; y0 = 1.7 if z < 4 else 1.0; lathe(x, 0, z, [(.05, y0), (.05, y1)], 3, 'gold')
    lathe(6.36, 0, -9.36, [(.62, 0), (.62, 1.6), (.52, 2.0), (.50, 16.3)], 6, 'marble', .5); lathe(6.36, 0, -9.36, [(.50, 16.29), (.62, 17.6), (.62, 17.9), (.2, 18.55)], 6, 'gold'); lathe(6.36, 18.5, -9.36, [(.2, 0), (.5, .35), (.5, .75), (.1, 1.12)], 6, 'pearl'); lathe(6.36, 19.55, -9.36, [(.2, 0), (0, 1.8)], 4, 'gold')
    box(6.1, 6.895, 0, 6.55, 6.98, 7.78, 'marble', .6, skip='y- y+'); box(6.03, 6.97, 6.54, 7.02, 6.9, 7.86, 'gold'); lathe_x(x, 7.35, 7.90, .52, .23); panel(6.3, 6.7, 1.9, 5.6, 7.78, 'beryl'); box(6.89, 6.96, 1.9, 5.6, 7.18, 7.58, 'beryl', skip='x-')
def lathe_x(x, y, z, r, w):
    n = 8; vs = [(x + s * w, y + r * sin(TAU * i / n), z + r * cos(TAU * i / n)) for s in (-1, 1) for i in range(n)]; solid(vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], 'marble', .4)
def gable(zs, face, yc):                           # the curved end wall
    n = 8; w = 6.24; pts = [(-w, 1.0), (w, 1.0)] + [(w * cos(pi * i / n), EAVE + (crown(zs) + .16 - EAVE) * sin(pi * i / n)) for i in range(n + 1)]; fill([pts], face, 'marble', .45)
    vs = [(6.34 * cos(pi * i / 10) * k, EAVE + (crown(zs) + .22 - EAVE) * sin(pi * i / 10) * k, face + .03) for k in (1, .955) for i in range(11)]; facing(vs, [(i, i + 1, 11 + i + 1, 11 + i) for i in range(10)], 'gold', to=(nan, nan, 99))
def front():
    z = ZF + .20; gable(ZF, z, 0); c, w, a, s = DOOR; D_ = win(0, w, FL + .17, s + FL, .17); plate([D_, win(0, w, FL + .17, s + FL)], z, ['gold', 'amber']); panel(-w, w, FL + .17, s + FL, z + H_, 'wood', .5, .05); [lit(q * FW[0], FW[1], FW[2] + FL, FW[3] + FL, z) for q in (-1, 1)]; y = LUN[0] + FL
    hf = lambda r, e=0.: [(r * cos(pi * i / 6), y + e + r * sin(pi * i / 6)) for i in range(7)]; plate([hf(LUN[1] + .3, -.1), hf(LUN[1]), hf(LUN[1] * .82, .08)], z, ['gold', 'berylglass', 'amber'])
    for q in (-1, 1): a_, b_ = sorted((q * 2.1, q * 6.2)); panel(a_, b_, 6.55, 7.25, z, 'beryl', .35); [panel(q * x - .15, q * x + .15, FL, 6.5, z, 'beryl', .5, .15) for x in (2.0, 5.15)]; lathe(q * 2.55, FL - .01, 5.0, [(.34, 0), (.42, .65), (.0, .66)], 5, 'marble'); lathe(q * 2.55, FL + .6, 5.0, [(.06, 0), (.06, .9), (.55, 1.3), (.55, 1.8), (0, 2.25)], 5, 'leaf')
def back():
    z = ZB + .12; gable(-ZB, z, 0); y, r = ROSE[0] + FL, ROSE[1]
    ci = lambda q: [(q * cos(TAU * i / 12), y + q * sin(TAU * i / 12)) for i in range(12)]; plate([ci(r + .3), ci(r), ci(r * .8), ci(r * .3)], z, ['gold', 'berylglass', 'amber', 'berylglass'])
    for x in (-3.9, -1.3, 1.3, 3.9): plate([win(x, .8, 2.5, 4.6, .12), win(x, .8, 2.5, 4.6)], z, ['gold', 'beryl'])
    quad(-5.75, 5.75, .25, 1.48, z + .20, 'gem', 7.5 / 16); quad(-5.75, 5.75, 0, .25, z + .20, 'gold'); add([(-5.75, 1.48, z + .2), (5.75, 1.48, z + .2), (5.75, 1.95, z), (-5.75, 1.95, z)], [(0, 1, 2, 3)], 'marble')
def terrace():
    zf = 8.05; add([(-6.9, FL, zf), (6.9, FL, zf), (6.9, FL, ZF), (-6.9, FL, ZF)], [(0, 1, 2, 3)], 'plaza'); lathe(0, 0, ZF + .5, [(3.02, FL - .01), (3.0, FL + .05), (0, FL + .05)], 12, 'beryl', .3, a0=-pi / 2, a1=pi / 2)
    for s in (-1, 1):
        q = lambda y0, y1, m, o=0.: add([(s * (6.9 + o), y0, zf), (s * (6.9 + o), y0, ZF), (s * (6.9 + o), y1, ZF), (s * (6.9 + o), y1, zf)], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], m); q(0, FL + .9, 'marble'); q(FL, FL + .9, 'marble', -.2) if False else None; x0, x1 = sorted((s * 3.15, s * 6.92)); box(x0, x1, 0, .95, 8.02, 9.9, 'marble', .4, skip='y- z-'); panel(x0 + .1, x1 - .1, .25, .7, 9.9, 'gem', 5.5 / 16, .05); box(x0 + .25, x1 - .25, .9, 1.35, 8.3, 9.6, 'leaf', .5, skip='y-'); a, b = sorted((s * 3.3, s * 6.0)); box(a, b, FL - .05, FL + .95, 7.85, 7.97, 'marble', .3, skip='y-')
    add([(-3.15, 0, 9.75), (3.15, 0, 9.75), (3.15, .15, 9.75), (-3.15, .15, 9.75), (3.15, FL, 8.05), (-3.15, FL, 8.05)], [(0, 1, 2, 3), (3, 2, 4, 5)], 'marble', .6)
roof(); r = lambda: place(side, yaw=pi / 2); r(); place(r, flip=True); harp(); place(harp, flip=True); front(); place(back, yaw=pi); terrace(); save('beryl_far.npz', EXT)
