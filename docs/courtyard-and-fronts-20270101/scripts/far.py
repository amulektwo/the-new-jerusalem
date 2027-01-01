# The houses seen across the city and from the air: closed shapes built by hand. python far.py <courtyard|vault|peristyle|pavilion>
from plan import *
B = lambda *a, **k: bx(*a, seg=99, **k); N_ = nan; PW = 5.9
def P4(q, mid, tw): K.part(q, [tuple(range(len(q)))], mid, .5, toward=tw)
def win(x, y0, sp, hw, mid=AMBER): P4([(x - hw, y0, .05), (x + hw, y0, .05), (x + hw, sp, .05), (x + hw * .6, sp + hw * .8, .05), (x, sp + hw, .05), (x - hw * .6, sp + hw * .8, .05), (x - hw, sp, .05)], mid, (N_, N_, 9))
def pan(x, w, y0, y1, mid): P4([(x - w / 2, y0, .05), (x + w / 2, y0, .05), (x + w / 2, y1, .05), (x - w / 2, y1, .05)], mid, (N_, N_, 9))
def cyl(x, z, r, y0, y1, n, mid, r1=None): K.lathe(x, y0, z, [(r, 0), (r1 or r, y1 - y0)], n, mid, .5)
def dome(x, z, r, h, y, n, mid, k=5): K.lathe(x, y, z, [(r * cos(t), h * sin(t)) for t in np.linspace(0, 1.45, k)] + [(0, h * 1.02)], n, mid, .5); K.lathe(x, y + h, z, [(r * .10, 0), (0, h * .55)], 4, GOLD, .5)
def bell(x, z, r, h, y, n): K.lathe(x, y, z, [(r * 1.06, 0), (r * .97, .10 * h), (r * .78, .33 * h), (r * .41, .59 * h), (r * .15, .86 * h), (0, 1.15 * h)], n, AMETH, .5)
def walls(hx, hz, acc, front, side, rear):
    B(-hx, hx, 0, 9.0, -hz, hz, MARBLE, skip='y-y+'); B(-hx - .1, hx + .1, 0, 1.8, -hz - .1, hz + .1, JADE, skip='y-'); B(-hx - .15, hx + .15, 9.0, 9.7, -hz - .15, hz + .15, GOLD, skip='y+'); B(-hx - .32, hx + .32, 9.7, 10.5, -hz - .32, hz + .32, MARBLE)
    for (x, y0, sp, hw) in front: place(lambda: win(x, y0, sp, hw), (0, 0, hz))
    for s in (-1, 1): [place(lambda: win(x, y0, sp, hw), (s * hx, 0, 0), s * pi / 2) for x, y0, sp, hw in side]
    [place(lambda: win(x, y0, sp, hw), (0, 0, -hz), pi) for x, y0, sp, hw in rear]
def porch(kind, hz):
    def f():
        B(-PW - .5, PW + .5, 0, .42, 0, 3.4, IVORY, skip='y-z-'); B(-1.5, 1.5, .42, 4.6, .03, .16, WOOD, skip='z-y-')
        if kind == 'vault':
            for s in (-1, 1): [cyl(s * x, 2.56, .3, .42, 5.55, 5, SHAFT) for x in (2.66, 3.98)]; B(*sorted((s * 2.34, s * 2.98)), 5.55, 6.5, 0, 3.05, LAPIS, skip='z-'); B(*sorted((s * 2.98, s * 4.4)), 5.55, 6.5, 2.1, 3.05, LAPIS)
            T = np.linspace(0, pi, 9); [K.part([(r * cos(t), 6.55 + r * sin(t), z) for t in T for z in (0, 3.05)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(8)], m, .5, **{w: (0, 6.55, N_)}) for r, m, w in ((2.4, LAPIS, 'toward'), (2.9, BERYL, 'away'))]; K.part([(r * cos(t), 6.55 + r * sin(t), 3.05) for t in T for r in (2.4, 2.9)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(8)], GOLD, .5, toward=(N_, N_, 9))
        elif kind == 'peristyle':
            for s in (-1, 1): [(cyl(s * x, 2.62, .22, .42, 5.0, 4, SHAFT), cyl(s * x, 2.62, .15, 5.6, 8.6, 4, SHAFT)) for x in (1.95, 3.25, 4.55, 5.72)]
            B(-6.05, 6.05, 5.0, 5.62, 0, 3.0, BERYL, skip='z-'); B(-5.9, 5.9, 5.62, 6.45, 2.5, 2.7, MARBLE, skip='y-'); B(-6.05, 6.05, 8.6, 8.9, 2.4, 2.9, GOLD); B(-5.9, 5.9, 9.1, 9.6, .3, 2.3, LEAF)
        else:
            for s in (-1, 1): [cyl(s * x, 2.9, .2, .42, 5.35, 5, SHAFT) for x in (2.12, 2.6)]; B(*sorted((s * 3.1, s * 5.95)), .42, 2.6, 1.5, 1.75, LEAF, skip='y-')
            B(-2.9, 2.9, 5.35, 6.15, 0, 3.25, AMETH, skip='z-'); cyl(0, 1.57, 1.86, 6.15, 7.4, 8, MARBLE); bell(0, 1.57, 1.86, 3.1, 7.4, 8)
    place(f, (0, 0, hz))
def arcade(kind):
    acc = dict(vault=BERYL, peristyle=JADE, pavilion=AMETH)[kind]; fr = [(s * 4.4, 2.7, 5.9, 1.05) for s in (-1, 1)]
    walls(8, 5.25, acc, fr, [(0, 2.75, 6.0, 1.25)], [(0, 2.75, 5.37, 1.3), (-4.55, 2.75, 5.12, 1.0), (4.55, 2.75, 5.12, 1.0)]); Y = 10.5
    place(lambda: [pan(s * 6.72, 1.4, 2.95, 8.45, acc) for s in (-1, 1)], (0, 0, 5.25)); [place(lambda: [pan(q * 3.3, 2.3, 2.95, 8.45, acc) for q in (-1, 1)], (s * 8, 0, 0), s * pi / 2) for s in (-1, 1)]; place(lambda: [pan(s * x, 1.1, 2.95, 8.45, acc) for s in (-1, 1) for x in (2.35, 6.55)], (0, 0, -5.25), pi)
    if kind == 'vault':
        R_, YC, H, Z = 5.05, 11.45, 3.75, 4.83; B(-R_ - .1, R_ + .1, Y, YC, -Z, Z, MARBLE, skip='y-'); n = 12; T = np.linspace(0, pi, n + 1); K.part([(-R_ * cos(t), YC + H * sin(t), z) for t in T for z in (-Z, Z)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], BERYL, .5, away=(0, YC, N_))
        for s in (-1, 1): P4([(0, YC, s * Z)][:0] + [(-R_ * cos(t), YC + H * sin(t), s * Z) for t in T], MARBLE, (N_, N_, s * 99)); place(lambda: P4([(2.75 * cos(t), YC + .3 + 2.75 * sin(t), .05) for t in np.linspace(0, pi, 9)], AMBER, (N_, N_, 9)), (0, 0, s * Z), 0 if s > 0 else pi)
        for z in (-Z + .1, -Z / 2, 0, Z / 2, Z - .1): K.part([(-(R_ + .06) * cos(t), YC + (H + .06) * sin(t), z + e) for t in T for e in (-.1, .1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], GOLD, .5, away=(0, YC, N_))
        cyl(0, 0, .95, 15.0, 17.7, 8, MARBLE); dome(0, 0, 1.0, 1.1, 17.7, 8, BERYL, 4)
    elif kind == 'peristyle':
        for s in (-1, 1): [cyl(x, s * 3.15, .16, Y, Y + 3.05, 4, SHAFT) for x in np.linspace(-5.75, 5.75, 7)]; B(-5.95, 5.95, Y + 3.05, Y + 3.75, *sorted((s * 2.95, s * 3.4)), JADE); B(*sorted((s * 5.5, s * 5.95)), Y + 3.05, Y + 3.75, -2.95, 2.95, JADE, skip='z-z+'); B(-5.7, 5.7, Y + 3.9, Y + 4.4, *sorted((s * 2.6, s * 3.6)), LEAF); B(*sorted((s * 1.5, s * 5.0)), Y, Y + .7, -1.5, 1.5, LEAF, skip='y-'); [(cyl(s * 3.2, z, .08, Y + .6, Y + 1.8, 3, WOOD), K.lathe(s * 3.2, Y + 1.6, z, [(0, 0), (.8, .5), (.9, 1.0), (.5, 1.6), (0, 1.8)], 6, 12, .5)) for z in (-.75, .75)]
        cyl(0, 0, 1.0, Y, Y + .45, 8, MARBLE); K.part([(.9 * cos(t), Y + .42, .9 * sin(t)) for t in np.linspace(0, 2 * pi, 9)[:-1]], [tuple(range(8))], WATER, .5, toward=(N_, 99, N_))
    else:
        B(-3.5, 3.5, Y, Y + 1.1, -3.5, 3.5, MARBLE, skip='y-'); cyl(0, 0, 3.05, Y + 1.1, Y + 4.5, 16, MARBLE); cyl(0, 0, 3.25, Y + 4.4, Y + 5.1, 16, AMETH); K.lathe(0, Y + 5.1, 0, [(3.25, 0), (3.5, 0.02)], 16, GOLD, .5); bell(0, 0, 3.05, 5.2, Y + 5.12, 16); [place(lambda: win(0, Y + 1.8, Y + 3.2, .7), (3.02 * sin(a), 0, 3.02 * cos(a)), a) for a in np.arange(8) * pi / 4]
        for sx in (-1, 1): [(cyl(sx * 7.28, sz * 4.53, .62, Y, Y + 2.8, 6, MARBLE), bell(sx * 7.28, sz * 4.53, .7, 1.7, Y + 2.8, 6)) for sz in (-1, 1)]
    for s in (-1, 1): B(-7.7, 7.7, Y, Y + .88, *sorted((s * 4.95, s * 5.15)), MARBLE, skip='y-'); B(*sorted((s * 7.7, s * 7.9)), Y, Y + .88, -4.95, 4.95, MARBLE, skip='y-')
    porch(kind, 5.25)
def courtyard():
    CX, CZ = 9.0, 7.0; W1 = [(s * 4.4, 2.7, 5.9, 1.05) for s in (-1, 1)] + [(s * 7.25, 2.7, 4.35, .68) for s in (-1, 1)]; x, z = 5.1, 3.2
    B(-CX, CX, 0, 9.0, -CZ, CZ, MARBLE, skip='y-y+'); B(-CX - .1, CX + .1, 0, 1.8, -CZ - .1, CZ + .1, JADE, skip='y-y+')
    for y0, y1, e, m in ((9.0, 9.7, .15, GOLD), (9.7, 10.6, .32, MARBLE)): B(-CX - e, CX + e, y0, y1, -CZ - e, CZ + e, m, skip='y-y+')
    place(lambda: [win(*w) for w in W1] + [pan(s * 7.25, 1.6, 6.05, 8.45, BERYL) for s in (-1, 1)], (0, 0, CZ)); place(lambda: [win(0, 3.2, 6.0, 1.45)] + [win(s * 4.4, 2.75, 5.4, 1.0) for s in (-1, 1)] + [pan(s * 7.0, 1.6, 2.95, 8.45, BERYL) for s in (-1, 1)], (0, 0, -CZ), pi)
    for s in (-1, 1): place(lambda: [win(q, 2.75, 5.3, 1.0) for q in (-4.9, 0, 4.9)] + [pan(q, 1.5, 2.95, 8.45, BERYL) for q in (-2.45, 2.45)], (s * CX, 0, 0), s * pi / 2)
    for a, b, h in (((CX + .32, CZ + .32), (7.0, 5.0), (10.6, 12.1)), ((7.0, 5.0), (x, z), (12.1, 9.7))):        # roofs: up from the street, down to the court
        o = [(-a[0], h[0], -a[1]), (a[0], h[0], -a[1]), (a[0], h[0], a[1]), (-a[0], h[0], a[1])]; i_ = [(-b[0], h[1], -b[1]), (b[0], h[1], -b[1]), (b[0], h[1], b[1]), (-b[0], h[1], b[1])]; K.part(o + i_, [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)], TOPAZ, .5, toward=(N_, 999, N_))
    for s in (-1, 1): K.sweep([(-7.0, 12.15, s * 5.0), (7.0, 12.15, s * 5.0)], (0, 0, 1), BAND(.3, .2), GOLD, .5, rad=(0, 1, 0)); K.sweep([(s * 7.0, 12.15, -4.8), (s * 7.0, 12.15, 4.8)], (1, 0, 0), BAND(.3, .2), GOLD, .5, rad=(0, 1, 0))
    q = [(-x, -z), (x, -z), (x, z), (-x, z)]                 # the court: garden floor, arcade walls, gallery band, verse band
    for y0, y1, m in ((.28, 4.5, AMBER), (4.5, 5.3, MARBLE), (5.3, 8.5, WOOD), (8.5, 9.7, LAPIS)): K.part([(a, y, b) for y in (y0, y1) for a, b in q], [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)], m, .5, toward=(0, N_, 0))
    P4([(a, .28, b) for a, b in q], IVORY, (N_, 9, N_)); cyl(0, 0, 1.3, .28, .8, 8, MARBLE); K.part([(1.2 * cos(t), .78, 1.2 * sin(t)) for t in np.linspace(0, 2 * pi, 9)[:-1]], [tuple(range(8))], WATER, .5, toward=(N_, 9, N_))
    for s in (-1, 1):
        for r in (-1, 1): B(*sorted((s * 1.72, s * 4.55)), .28, .8, *sorted((r * .78, r * 2.72)), LEAF, skip='y-'); cyl(s * 3.1, r * 1.75, .08, .7, 2.3, 3, WOOD); K.lathe(s * 3.1, 2.2, r * 1.75, [(0, 0), (.7, .4), (.75, .8), (.4, 1.2), (0, 1.35)], 6, 12, .5)
        for c in (-1, 0, 1): cyl(c * 3.3, s * z, .2, .4, 5.0, 4, SHAFT)
        for r in (-1, 1): X, Z = s * 7.48, r * 5.48; B(X - 1.42, X + 1.42, 10.3, 11.7, Z - 1.42, Z + 1.42, MARBLE, skip='y-'); [B(X + u * 1.14 - .2, X + u * 1.14 + .2, 11.7, 14.0, Z + v * 1.14 - .2, Z + v * 1.14 + .2, MARBLE, skip='y-y+') for u in (-1, 1) for v in (-1, 1)]; B(X - 1.45, X + 1.45, 14.0, 14.7, Z - 1.45, Z + 1.45, BERYL); dome(X, Z, 1.24, 1.5, 14.7, 10, PEARL, 4)
    porch('peristyle', CZ)
if __name__ == '__main__': reset(5); n = sys.argv[1]; courtyard() if n == 'courtyard' else arcade(n); save(HERE + ('courtyard' if n == 'courtyard' else 'arcade_' + n) + '_far.npz')
