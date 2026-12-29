# City wall kit: jewel foundation, marble wall bay, tower and tribe gate, with baked light. Headless:
#   Blender -b --python tools/blender/city_walls_build.py -- <out_dir> [preview|final]
# Kit-local axes: x across the wall, y up, z outward. Palm, rosette and geometric ornament only.
import bpy, bmesh, sys, os, math, random
import numpy as np
from math import pi, sin, cos, sqrt
OUT = sys.argv[sys.argv.index('--') + 1]; MODE = (sys.argv + ['final'])[sys.argv.index('--') + 2]
os.makedirs(OUT, exist_ok=True); random.seed(21)
MARBLE, GOLD, GEM, PEARL, LEAF, DARK, GREY, FLOOR = range(8)
APPROACH = 'approach' in sys.argv   # bake only the landing plaza and bridge span; wall and gate stand by to cast light
V, FC, MID, TONE = [], [], [], []
def part(vs, fs, mid, tone=None, toward=None, away=None):
    vs = np.asarray(vs, float); tone = random.random() if tone is None else tone
    fs = [tuple(f) for f in fs]
    if toward is None and away is None:
        c = vs.mean(0); vol = 0.0
        for f in fs:
            a = vs[f[0]] - c
            for i in range(1, len(f) - 1): vol += np.dot(a, np.cross(vs[f[i]] - c, vs[f[i + 1]] - c))
        if vol < 0: fs = [f[::-1] for f in fs]
    else:
        t = np.asarray(toward if toward is not None else away, float); s = 1 if toward is not None else -1; o = []
        for f in fs:
            p = vs[list(f)]; n = np.cross(p[1] - p[0], p[2] - p[0]) if len(f) == 3 else np.cross(p[2] - p[0], p[3] - p[1])
            q = np.where(np.isnan(t), p.mean(0), t)
            o.append(f if s * np.dot(n, q - p.mean(0)) >= 0 else f[::-1])
        fs = o
    key, idx = {}, []; nv = []
    for p in vs:
        k = (round(p[0], 4), round(p[1], 4), round(p[2], 4))
        if k not in key: key[k] = len(nv); nv.append(tuple(p))
        idx.append(key[k])
    b = len(V); V.extend(nv)
    for f in fs:
        g = [idx[i] for i in f]; g = [x for i, x in enumerate(g) if x != g[i - 1]]
        if len(set(g)) >= 3 and len(set(g)) == len(g): FC.append(tuple(i + b for i in g))
    MID.extend([mid] * len(nv)); TONE.extend([tone] * len(nv))

def grid(fn, nu, nv, mid, tone=None, toward=None, away=None, closeu=False):
    vs = [fn(i / nu, j / nv) for i in range(nu + (0 if closeu else 1)) for j in range(nv + 1)]
    m = nu if closeu else nu + 1
    fs = [(i * (nv + 1) + j, ((i + 1) % m) * (nv + 1) + j, ((i + 1) % m) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]
    part(vs, fs, mid, tone, toward, away)

def box(cx, cy, cz, sx, sy, sz, mid, tone=None, seg=0.4, skip='', rot=0.0, tilt=0.0):
    tone = random.random() if tone is None else tone
    h = np.array([sx, sy, sz]) / 2; vs, fs = [], []
    for ax in range(3):
        a, b = [(1, 2), (2, 0), (0, 1)][ax]
        na, nb = max(1, math.ceil(2 * h[a] / seg)), max(1, math.ceil(2 * h[b] / seg))
        for s in (-1, 1):
            if ('xyz'[ax] + ('-' if s < 0 else '+')) in skip: continue
            o = len(vs)
            for i in range(na + 1):
                for j in range(nb + 1):
                    p = np.zeros(3); p[ax] = s * h[ax]; p[a] = -h[a] + 2 * h[a] * i / na; p[b] = -h[b] + 2 * h[b] * j / nb; vs.append(p)
            for i in range(na):
                for j in range(nb):
                    q = [o + i * (nb + 1) + j, o + (i + 1) * (nb + 1) + j, o + (i + 1) * (nb + 1) + j + 1, o + i * (nb + 1) + j + 1]
                    fs.append(tuple(q if s > 0 else q[::-1]))
    vs = np.array(vs)
    if tilt: c, s = cos(tilt), sin(tilt); vs = np.stack([vs[:, 0] * c - vs[:, 1] * s, vs[:, 0] * s + vs[:, 1] * c, vs[:, 2]], 1)
    if rot: c, s = cos(rot), sin(rot); vs = np.stack([vs[:, 0] * c + vs[:, 2] * s, vs[:, 1], -vs[:, 0] * s + vs[:, 2] * c], 1)
    b0 = len(V); V.extend(map(tuple, vs + [cx, cy, cz])); FC.extend(tuple(i + b0 for i in f) for f in fs)
    MID.extend([mid] * len(vs)); TONE.extend([tone] * len(vs))

def lathe(cx, y0, cz, prof, seg, mid, tone=None, sub=1):
    pr = []
    for (r0, a), (r1, b) in zip(prof, prof[1:]):
        for k in range(sub): pr.append((r0 + (r1 - r0) * k / sub, a + (b - a) * k / sub))
    pr.append(prof[-1]); n = len(pr) - 1
    def fn(u, v):
        r, y = pr[round(v * n)]; a = u * 2 * pi; return (cx + r * cos(a), y0 + y, cz + r * sin(a))
    grid(fn, seg, n, mid, tone, closeu=True)

def sweep(path, S, prof, mid, tone=None, rad=None, closed=False):
    P = np.asarray(path, float); n = len(P); S = np.asarray(S, float); m = len(prof); vs = []
    for i in range(n):
        t = P[(i + 1) % n if closed else min(i + 1, n - 1)] - P[(i - 1) % n if closed else max(i - 1, 0)]; t /= np.linalg.norm(t)
        r = np.asarray(rad, float) if rad is not None and not callable(rad) else (rad(P[i]) if rad else np.cross(t, S))
        s = S if S.ndim == 1 else S[i]
        for a, b in prof: vs.append(P[i] + a * s + b * r)
    fs = [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n if closed else n - 1) for j in range(m)]
    if not closed: fs += [tuple(range(m)), tuple(range((n - 1) * m + m - 1, (n - 1) * m - 1, -1))]
    part(vs, fs, mid, tone)

def line(a, b, seg=0.35):
    a, b = np.array(a, float), np.array(b, float); n = max(1, math.ceil(np.linalg.norm(b - a) / seg)); return [a + (b - a) * i / n for i in range(n + 1)]
MOLD = [(-.10, 0), (.02, 0), (.04, .05), (.09, .08), (.10, .14), (.16, .18), (.17, .24), (-.10, .24)]
def mold(k, h=1): return [(a * k, b * k * h) for a, b in MOLD]
BAND = lambda w, h: [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]

def capital(cx, y, cz, r, h):
    big = r > .2; lu, lv, sp = (6, 9, 27) if big else (4, 5, 13)
    lathe(cx, y, cz, [(r * .98, 0), (r * 1.10, .03 * h), (r * 1.10, .07 * h), (r * .96, .10 * h), (r * .95, .45 * h), (r * 1.12, .75 * h), (r * 1.35, .88 * h)], 24 if big else 12, GOLD)
    for tier, (n, hh, w, off) in enumerate([(8, .46, .42, 0), (8, .72, .40, pi / 8)]):
        for k in range(n):
            a = off + k * 2 * pi / n
            def leaf(u, v, a=a, hh=hh, w=w, tier=tier):
                s = (u - .5) * 2; ww = r * w * (1 - .55 * v ** 3) * (1 + .20 * sin(v * 22)) * (.55 if v > .97 else 1)
                rr = r * (1.0 + .10 * v + .06 * tier + (1.5 * max(0, v - .62) ** 1.6) * 1.1) - .10 * r * s * s + .05 * r * (1 - abs(s)) ** 4
                yy = .08 * h + hh * h * (v if v < .82 else .82 - (v - .82) * .55) ; t = s * ww
                return (cx + rr * cos(a) - t * sin(a), y + yy, cz + rr * sin(a) + t * cos(a))
            grid(leaf, lu, lv, GOLD, away=(cx, np.nan, cz))
    for k in range(4):
        a = pi / 4 + k * pi / 2; d = np.array([cos(a), 0, sin(a)]); S = np.array([-sin(a), 0, cos(a)]); c = np.array([cx, y + .80 * h, cz]) + d * r * 1.36
        pts = [c + (d * cos(t) + np.array([0, 1, 0]) * sin(t)) * r * (.27 * (1 - t / 13)) for t in np.linspace(pi * .8, -3.0 * pi + 0, 26)[::1] for _ in [0]]
        pts = [c + (d * cos(t) + np.array([0, 1, 0]) * sin(t)) * r * (.29 - .021 * i * .42 * 27 / sp) for i, t in enumerate(np.linspace(pi * .9, -pi * 2.6, sp))]
        sweep(pts, S, BAND(r * .24, r * .06), GOLD, rad=lambda p, c=c: (p - c) / np.linalg.norm(p - c))
    def ab(u, v):
        a = u * 2 * pi; q = ((a + pi / 4) % (pi / 2)) - pi / 4; rr = r * (1.42 + .42 * abs(q / (pi / 4)) ** 2.4) * [0.0, .95, 1, .97, 1.05, 0][round(v * 5)]
        return (cx + rr * cos(a), y + h * [.88, .88, .92, .95, 1.0, 1.0][round(v * 5)], cz + rr * sin(a))
    grid(ab, 48 if big else 24, 5, MARBLE, .2, closeu=True)
    for k in range(4):
        a = k * pi / 2; lathe(cx + cos(a) * r * 1.42, y + .90 * h, cz + sin(a) * r * 1.42, [(0, 0), (r * .13, .02 * h), (r * .17, .06 * h), (r * .10, .11 * h), (0, .12 * h)], 8, GOLD)

def column(cx, cz, y0, y1, r, ped=0.0, caph=None, seg=32):
    caph = caph or r * 2.5; t = random.random()
    if ped:
        w = r * 2.9
        box(cx, y0 + .07, cz, w * 1.14, .14, w * 1.14, GREY, .4); box(cx, y0 + .17, cz, w * 1.06, .06, w * 1.06, GOLD)
        box(cx, y0 + ped / 2 + .06, cz, w * .94, ped - .24, w * .94, MARBLE, t); box(cx, y0 + ped - .05, cz, w * 1.08, .10, w * 1.08, MARBLE, t)
        for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)):   # raised gold panel frame on every pedestal face
            H, W = ped - .42, w * .66; c = np.array([cx + (s * w * .47 if ax == 0 else 0), y0 + ped / 2 + .05, cz + (s * w * .47 if ax else 0)])
            U = np.array([0, 0, 1.]) if ax == 0 else np.array([1., 0, 0]); N = np.array([s, 0, 0.]) if ax == 0 else np.array([0, 0, 1. * s])
            q = [c + U * a * W / 2 + np.array([0, b * H / 2, 0]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            for i in range(4): sweep(line(q[i], q[(i + 1) % 4], .3), N, BAND(.03, .03), GOLD)
        y0 += ped
    lathe(cx, y0, cz, [(r * 1.36, 0), (r * 1.36, .10 * r), (0.001 + r * 1.36, .22 * r)], 4 if False else seg, MARBLE, t)
    lathe(cx, y0 + .2 * r, cz, [(r * 1.20, 0), (r * 1.34, .08 * r), (r * 1.36, .17 * r), (r * 1.28, .27 * r), (r * 1.10, .32 * r), (r * 1.08, .42 * r), (r * 1.18, .47 * r), (r * 1.20, .54 * r), (r * 1.12, .60 * r), (r * 1.02, .64 * r)], seg, GOLD)
    H = y1 - caph - y0 - .8 * r
    lathe(cx, y0 + .8 * r, cz, [(r * 1.04, 0), (r, .06), (r, H * .33), (r * .96, H * .66), (r * .87, H - .02), (r * .87, H)], seg, MARBLE, t, sub=5)
    lathe(cx, y1 - caph - .05, cz, [(r * .87, 0), (r * .97, .015), (r * .97, .04), (r * .87, .055)], seg, GOLD)
    capital(cx, y1 - caph, cz, r * .88, caph)

BAL = [(.055, 0), (.055, .05), (.035, .07), (.03, .10), (.052, .17), (.064, .24), (.055, .32), (.032, .42), (.026, .50), (.038, .53), (.038, .56), (.028, .58), (.05, .62), (.05, .68)]
def rosette(c, N, r, tone=None):
    c = np.asarray(c, float); N = np.asarray(N, float); N = N / np.linalg.norm(N); A = np.cross(N, [0, 1, 0] if abs(N[1]) < .9 else [1, 0, 0]); A /= np.linalg.norm(A); B = np.cross(N, A)
    def fn(u, v):
        a = u * 2 * pi; k = [0, .28, .36, .75, 1.0][round(v * 4)]; hh = [.34, .26, .10, .20, 0][round(v * 4)]; rr = r * k * (1 + (.18 * cos(8 * a) if v > .6 else 0)); return c + (A * cos(a) + B * sin(a)) * rr + N * r * hh
    grid(fn, 16, 4, GOLD, tone, away=c - N * r * 3, closeu=True)


KIT = {}
def finish(name): KIT[name] = (list(V), list(FC), list(MID), list(TONE)); [l.clear() for l in (V, FC, MID, TONE)]
TRIBE = 15.5 / 16
# all twelve stones, weighted toward deep blue, green, red and gold; never two alike side by side
SEQ = [1, 3, 8, 5, 1, 9, 0, 11, 3, 5, 8, 1, 7, 4, 3, 10, 5, 8, 2, 1, 6, 5, 3]
def gem_tone(i): return (SEQ[i % len(SEQ)] + .5) / 16
def jewel(cx, cy, z, w, h, d, tone, s=1):
    """emerald-cut block: clipped corners, two crown steps and a table"""
    def ring(k, zz):
        a, b = w / 2 * k, h / 2 * (1 - (1 - k) * w / h * .8); c = min(a, b) * .34
        return [(cx + x, cy + y, z + s * zz) for x, y in ((-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c))]
    vs = ring(1, 0) + ring(1, d * .30) + ring(.86, d * .72) + ring(.62, d); fs = [tuple(range(24, 32))]
    for k in range(3):
        for i in range(8): j = (i + 1) % 8; fs.append((k * 8 + i, k * 8 + j, k * 8 + 8 + j, k * 8 + 8 + i))
    part(vs, fs, GEM, tone, away=(cx, cy, z - s * 3))
def frame(cx, cy, z, w, h, t=.12, d=.12, s=1, mid=GOLD):
    q = [np.array([cx + a * w / 2, cy + b * h / 2, z]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for i in range(4):
        a, b = q[i], q[(i + 1) % 4]; m = (a + b) / 2; e = np.abs(b - a); box(m[0], m[1], z, e[0] + t, e[1] + t, d * 2, mid, .5, seg=1.6)
def palm(cx, y, z, h, s=1, up=1, n=9, mid=GOLD, tilt=0.0):
    """raised palmette: a fan of fronds from a small base"""
    for k in range(n):
        a = (k / (n - 1) - .5) * 2.35 + tilt; L = h * (1 - .30 * abs(k / (n - 1) - .5) * 2) ; w = h * .085
        def fr(u, v, a=a, L=L, w=w):
            t = (u - .5) * 2; ww = w * sin(pi * min(1, .12 + .88 * v)) ** .7 + .004; aa = a * (1 + .22 * v); r = L * (.10 + .90 * v)
            return (cx + sin(aa) * r + cos(aa) * t * ww, y + up * (cos(aa) * r - sin(aa) * t * ww), z + s * h * (.02 + .10 * sin(pi * min(1, v * .9 + .1)) * (1 - .55 * t * t)))
        grid(fr, 2, 5, mid, .5, away=(np.nan, np.nan, z - s * 5))
    rosette((cx, y + up * h * .06, z), (0, 0, s), h * .15)
def disc(cx, cy, z, r, s, mid, tone, ringw=.12):
    grid(lambda u, v: (cx + r * v * cos(u * 2 * pi), cy + r * v * sin(u * 2 * pi), z + s * r * .22 * (1 - v * v)), 24, 3, mid, tone, away=(np.nan, np.nan, z - s * 5), closeu=True)
    sweep([(cx + r * cos(t), cy + r * sin(t), z) for t in np.linspace(0, 2 * pi, 29)[:-1]], (0, 0, 1), BAND(ringw * 1.6, ringw), GOLD, closed=True)
def scroll(cx, cy, z, r, side, turns=1.35, a0=-pi / 2, th=.10, dep=.16, mid=GOLD, s=1, n=26):
    pts = [(cx + side * rr * cos(a), cy + rr * sin(a), z) for a, rr in ((a0 + 2 * pi * turns * t, r * (1 - .80 * t)) for t in np.linspace(0, 1, n))]
    sweep(pts, (0, 0, 1), BAND(dep, th), mid, .5); c = pts[-1]; lathe_z(c[0], c[1], z, r * .17, dep * .8, mid)
def lathe_z(cx, cy, z, r, d, mid):
    grid(lambda u, v: (cx + r * sin(v * pi) * cos(u * 2 * pi), cy + r * sin(v * pi) * sin(u * 2 * pi), z + d * cos(v * pi)), 8, 4, mid, .5, closeu=True)
def leaf(c, ang, L, s=1, mid=GOLD):
    def f(u, v): t = (u - .5) * 2; w = L * .24 * sin(pi * (.06 + .94 * v)); return (c[0] + cos(ang) * v * L - sin(ang) * t * w, c[1] + sin(ang) * v * L + cos(ang) * t * w, c[2] + s * (.03 + .10 * L * sin(pi * v) * (1 - .6 * abs(t))))
    grid(f, 2, 4, mid, .5, away=(np.nan, np.nan, c[2] - s * 5))
def vine(cx, y0, y1, z, amp, s=1, waves=2.0, flip=1):
    P = [(cx + flip * amp * sin((y - y0) / (y1 - y0) * waves * 2 * pi), y, z + s * .06) for y in np.linspace(y0, y1, 46)]
    sweep(P, (0, 0, 1), BAND(.10, .10), GOLD, .5)
    for i in range(2, 45, 3): d = np.array(P[i + 1]) - np.array(P[i - 1]); a = math.atan2(d[1], d[0]); leaf(P[i], a + .85, .62, s); leaf(P[i], a - .85, .62, s)
def diamond(cx, cy, z, r, s=1):
    for k, w in ((1, .13), (.72, .09), (.42, .09)):
        q = [np.array([cx + a * r * k, cy + b * r * k, z]) for a, b in ((0, -1), (1, 0), (0, 1), (-1, 0))]
        for i in range(4): sweep(line(q[i], q[(i + 1) % 4], 1.2), (0, 0, 1), BAND(.22, w), GOLD, .5)
    for i in range(4): a = i * pi / 2; rosette((cx + r * .72 * cos(a + pi / 4) * .74, cy + r * .72 * sin(a + pi / 4) * .74, z), (0, 0, s), r * .13)
    rosette((cx, cy, z), (0, 0, s), r * .30)
def hmold(x0, x1, y, z, k, mid=GOLD, s=1, h=1): sweep(line((x0, y, z), (x1, y, z), 1.0), (0, 0, s), mold(k, h), mid, .4, rad=(0, 1, 0))
def merlons(x0, x1, y, z, n, w, dep=.95, h=1.75):
    p = (x1 - x0) / n
    for i in range(n):
        c = x0 + (i + .5) * p; box(c, y + h / 2, z, w, h, dep, MARBLE, .3 + .1 * (i % 3), seg=1.0, skip='y-'); part([(c + a * (w / 2 + .06), y + h, z + b * (dep / 2 + .06)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(c + a * w * .2, y + h + .42, z + b * .1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)], MARBLE, .3)
CUT = 2 * 1.72   # Seat 0: two fewer courses; the lowest two are gone and the marble base rises to meet the rest
def courses(x0, x1, z, n, off=0, y0=-6.6 + CUT, rows=4, pitch=1.72, s=1):
    """layered courses of small jewels, each in its own gold setting"""
    box((x0 + x1) / 2, y0 + rows * pitch / 2, z - .1, x1 - x0, rows * pitch, .2, GOLD, .5, seg=1.3, skip='z-'); p = (x1 - x0) / n
    for r in range(rows + 1): box((x0 + x1) / 2, y0 + r * pitch, z + .32, x1 - x0, .24, .72, GOLD, .5, seg=1.3)
    for r in range(rows):
        sh = .5 * (r % 2); y = y0 + (r + .5) * pitch
        for i in range(n + (1 if sh else 0)):
            a, b = max(x0, x0 + (i - sh) * p), min(x1, x0 + (i + 1 - sh) * p); w = b - a - .24
            jewel((a + b) / 2, y, z + .04, w, pitch - .36, .62, gem_tone(i + (r + 2) * 9 + off), s); box(b if i < n + (1 if sh else 0) - 1 else x1 - .06, y, z + .24, .18, pitch, .52, GOLD, .5, seg=1.8)
def socle(x0, x1, z, n):
    p = (x1 - x0) / n
    for r in range(6):
        for i in range(n): y0, y1 = -22.8 + r * 3.18, -22.8 + (r + 1) * 3.18; box(x0 + (i + .5) * p, (y0 + y1) / 2, z - 2, p - .07, y1 - y0 - .07, 4, MARBLE, seg=1.6, skip='z-y-')
    box((x0 + x1) / 2, -14.9 + CUT / 2, z - 2.2, x1 - x0, 15.7 + CUT, 4, GREY, .4, seg=3, skip='z-')
def frieze(x0, x1, y, z, h, n, arcade=False, s=1):
    p = (x1 - x0) / n; box((x0 + x1) / 2, y + h / 2, z, x1 - x0, h, .16, GOLD if arcade else MARBLE, .5, seg=.9)
    for e in (y, y + h): box((x0 + x1) / 2, e, z + s * .06, x1 - x0, .16, .34, GOLD, .5, seg=1.3)
    for i in range(n):
        c = x0 + (i + .5) * p
        if arcade:
            R_ = p * .40; ys = y + h * .52; sweep([(c + R_ * cos(t), ys + R_ * sin(t), z + s * .12) for t in np.linspace(0, pi, 11)], (0, 0, 1), BAND(.26, .10), GOLD, .5)
            box(c + p / 2 if i < n - 1 else x1 - .07, y + h * .27, z + s * .14, .16, h * .54, .30, GOLD, .5, seg=1.2)
        if i % 2 == 0 or arcade: palm(c, y + h * .16, z + s * .10, h * (.62 if arcade else .72), s, n=7)
        else: rosette((c, y + h / 2, z + s * .08), (0, 0, s), h * .30)

# ================================================================ WALL BAY, 26 m, symmetric
B2 = 13.0; ZF = 3.3
box(0, 7.4, 0, 26, 28.2, ZF * 2, MARBLE, .31, seg=1.0, skip='x-x+y-')
socle(-B2, B2, 4.0, 4); box(0, -6.95 + CUT, 2.2, 26, .5, 5.3, GOLD, .5, seg=1.3); courses(-B2, B2, 4.0, 11)
box(0, 3.98, 2.2, 26, .34, 5.4, MARBLE, .4, seg=1.0); hmold(-B2, B2, 4.12, ZF, 4.2, GOLD, h=.62)
frieze(-B2, B2, 4.9, ZF + .06, 1.55, 20)
for s in (1, -1):
    z = s * ZF
    for x in (-12.5, -6.6, 6.6, 12.5):   # pilasters between panels
        box(x, 12.0, z + s * .16, 1.0, 10.6, .34, MARBLE, .7, seg=.8); frame(x, 12.0, z + s * .34, .62, 9.6, .07, .05, s)
        if s > 0: palm(x, 7.6, z + .36, 1.5, s, n=7); palm(x, 16.5, z + .36, 1.5, s, up=-1, n=7); rosette((x, 12, z + .36), (0, 0, s), .32)
    for x, w in ((-9.55, 4.5), (0, 11.6), (9.55, 4.5)):
        frame(x, 12.0, z, w, 10.0, .16, .14, s); frame(x, 12.0, z, w - .7, 9.3, .07, .08, s)
        if s < 0: continue
        if w > 6:
            diamond(x, 12.0, z + .05, 2.3, s)
            for a in (-1, 1):
                for b in (-1, 1): palm(x + a * 4.7, 12 + b * 4.0, z + .02, 1.9, s, up=-b, n=7, tilt=-a * .75)
                scroll(x + a * 3.2, 12.0, z + .05, .62, a, a0=pi, s=s); leaf((x + a * 3.8, 12.0, z), 0 if a > 0 else pi, 1.0, s)
        else: disc(x, 12.0, z + .05, .85, s, GOLD, .5); rosette((x, 12.0, z + .22), (0, 0, s), .6); palm(x, 13.6, z + .02, 2.3, s); palm(x, 10.4, z + .02, 2.3, s, up=-1)
frieze(-B2, B2, 17.55, ZF + .10, 2.3, 18, arcade=True); frieze(-B2, B2, 17.55, -ZF - .10, 2.3, 9, s=-1)
for s in (1, -1):
    hmold(-B2, B2, 20.0, s * ZF, 4.2, MARBLE, s, h=.9); hmold(-B2, B2, 20.75, s * (ZF + .25), 4.0, GOLD, s, h=.62)
    for i in range(36): box(-B2 + (i + .5) * 26 / 36, 20.45, s * (ZF + .55), .36, .34, .5, GOLD, .5, seg=1)
    box(0, 21.75, s * (ZF + .25), 26, .6, .95, MARBLE, .4, seg=1.0); merlons(-B2, B2, 22.0, s * (ZF + .25), 10, 1.65)
finish('bay')

# ================================================================ TOWER, 8.4 m, symmetric
W2 = 4.2; Z1 = 5.0
box(0, 8.4, .6, W2 * 2, 30.4, 8.8, MARBLE, .52, seg=.9, skip='y-')
box(0, -14.9 + CUT / 2, 1.4, W2 * 2, 15.8 + CUT, 7.4, MARBLE, .6, seg=1.5, skip='y-z-')
for y in (-20, -16.9, -13.8, -10.7, -7.4): box(0, y, 1.45, W2 * 2 + .14, .22, 7.5, GOLD, .5, seg=1.4, skip='z-')
box(0, -6.95 + CUT, 1.2, W2 * 2 + .5, .5, 9.3, GOLD, .5, seg=1.2); courses(-W2, W2, Z1 + .05, 4, 3)
for sx in (-1, 1): box(sx * (W2 + .08), -1.4 + CUT / 2, 4.4, .16, 10.6 - CUT, 2.2, GOLD, .5, seg=1.2)
box(0, 3.98, .7, W2 * 2 + .5, .4, 9.8, MARBLE, .4, seg=1.0); hmold(-W2 - .1, W2 + .1, 4.2, Z1, 4.0, GOLD, h=.62); frieze(-W2, W2, 4.95, Z1 + .05, 1.5, 6)
for sx in (-1, 1): box(sx * (W2 - .45), 13.4, Z1 + .12, .9, 13.8, .3, MARBLE, .7, seg=.9); frame(sx * (W2 - .45), 13.4, Z1 + .28, .5, 12.6, .07, .05); palm(sx * (W2 - .45), 7.6, Z1 + .3, 1.3, n=7); palm(sx * (W2 - .45), 19.2, Z1 + .3, 1.3, up=-1, n=7)
frame(0, 13.4, Z1, 6.0, 12.4, .15, .13)
def lancet(cx, y0, y1, hw, z, s=1):
    P = [(-hw, y0), (hw, y0)] + [(hw * cos(t), y1 + hw * sin(t)) for t in np.linspace(0, pi, 13)]; part([(cx + a, b, z + s * .06) for a, b in P], [tuple(range(len(P)))], DARK, .5, away=(cx, y0, z - s * 5))
    sweep([(cx + a, b, z + s * .1) for a, b in P[1:] + P[:1]], (0, 0, 1), BAND(.34, .16), GOLD, .5)
lancet(0, 12.6, 15.8, .52, Z1); rosette((0, 18.2, Z1), (0, 0, 1), .62); palm(0, 8.1, Z1 + .02, 3.0)
for sx in (-1, 1):
    n = np.array([sx, 0, 0]); rosette((sx * W2, 24.6, 4.0), n, .4)
for k, (y, e, m, h) in enumerate(((21.2, .18, GOLD, .3), (21.55, .10, MARBLE, .4), (23.0, .16, GOLD, 2.4), (24.45, .42, GOLD, .34), (24.8, .62, MARBLE, .4), (25.2, .82, GOLD, .3), (25.6, .92, MARBLE, .6))): box(0, y, .6, (W2 + e) * 2, h, 8.8 + e * 2, m, .5, seg=.8)
frieze(-W2 - .1, W2 + .1, 21.95, Z1 + .24, 2.1, 6, arcade=True)
merlons(-W2 - .9, W2 + .9, 25.9, Z1 + .45, 4, 1.65); merlons(-W2 - .9, W2 + .9, 25.9, -3.8 - .45, 4, 1.65)
for sx in (-1, 1):
    for zz in (-1.6, .6, 2.8): box(sx * (W2 + .45), 26.8, zz, .95, 1.8, 1.4, MARBLE, .4, seg=.9)
finish('tower')

# ================================================================ TRIBE GATE, 28 m
G2, RA, SY, ZG = 14.0, 5.7, 11.5, 4.0; FL = 2.42
for sx in (-1, 1):
    box(sx * 9.95, 5.2, .1, 8.1, 24.6, 7.8, MARBLE, .22, seg=.75, skip='y-')
    box(sx * 9.95, -14.9 + CUT / 2, .3, 8.1, 15.8 + CUT, 8.2, MARBLE, .6, seg=1.5, skip='y-')
    for y in (-20, -16.9, -13.8, -10.7, -7.4): box(sx * 9.95, y, .3, 8.26, .22, 8.4, GOLD, .5, seg=1.4)
    box(sx * 9.95, -6.95 + CUT, .4, 8.5, .5, 9.2, GOLD, .5, seg=1.2); x0, x1 = sorted((sx * 6.0, sx * 13.9)); courses(x0, x1, (ZG + .05), 4, 2 if sx > 0 else 8, rows=3)
    box(sx * 9.95, 2.2, .6, 8.7, .45, 9.6, MARBLE, .4, seg=1); hmold(x0, x1, 2.4, ZG + .1, 3.4, GOLD, h=.6)
box(0, FL - .2, -.6, 11.9, .4, 10.6, GREY, .3, seg=.9); box(0, FL + .004, -.6, 1.5, .02, 10.4, GOLD, .5, seg=1.5)
arc = lambda r, z, a0=0, a1=pi, n=61: [(r * cos(t), SY + r * sin(t), z) for t in np.linspace(a0, a1, n)]
rd = lambda p: np.array([p[0], p[1] - SY, 0]) / max(1e-6, np.linalg.norm([p[0], p[1] - SY]))
grid(lambda u, v: (RA * cos(u * pi), SY + RA * sin(u * pi), -3.8 + 7.8 * v), 44, 9, MARBLE, .4, toward=(0, SY - 1, np.nan))
for i in range(1, 12):   # coffered passage vault
    t = pi * i / 12
    for zz in (-2.4, 0, 2.4): rosette((RA * cos(t) * .985, SY + RA * sin(t) * .985, zz), (-cos(t), -sin(t), 0), .42)
for zz in (-3.4, -1.2, 1.2, 3.4): sweep(arc(RA, zz, n=45), (0, 0, 1), [(-.12, .03), (-.12, -.12), (.12, -.12), (.12, .03)], GOLD, .5, rad=rd)
RO = 12.3
def half(u, v):   # solid gable behind the great arch
    a = u * pi; r = RA + (RO - RA) * v; return r * cos(a), SY + r * sin(a)
for s, z in ((1, ZG), (-1, -3.8)): grid(lambda u, v: (*half(u, v), z), 64, 9, MARBLE, .22, away=(np.nan, np.nan, 0))
grid(lambda u, v: (RO * cos(u * pi), SY + RO * sin(u * pi), -3.8 + (ZG + 3.8) * v), 64, 8, MARBLE, .3, away=(0, SY, np.nan))
STEPS = [(5.75, .35, .55, MARBLE), (6.25, .55, .16, GOLD), (6.65, .75, .60, MARBLE), (7.10, .95, .14, GOLD), (7.50, 1.15, .62, MARBLE), (7.95, 1.32, .20, GOLD), (8.40, 1.45, .60, MARBLE), (8.86, 1.60, .26, GOLD)]
for s in (1, -1):
    zb = ZG if s > 0 else -3.8
    for r, d, w, m in STEPS[:: 1 if s > 0 else 1]: sweep(arc(r, zb + s * d / 2, n=57), (0, 0, 1), [(-d / 2, -w / 2), (d / 2 - .1, -w / 2), (d / 2, 0), (d / 2 - .1, w / 2), (-d / 2, w / 2)], m, .35, rad=rd)
    for r, d, w, m in ((11.75, 1.5, .85, MARBLE), (12.25, 1.7, .22, GOLD), (11.25, 1.4, .16, GOLD)): sweep(arc(r, zb + s * d / 2, n=65), (0, 0, 1), [(-d / 2, -w / 2), (d / 2 - .12, -w / 2), (d / 2, 0), (d / 2 - .12, w / 2), (-d / 2, w / 2)], m, .3, rad=rd)
    for i in range(1, 30): t = pi * i / 30; rosette((7.5 * cos(t), SY + 7.5 * sin(t), zb + s * 1.14), (0, 0, s), .24)
    for sx in (-1, 1):   # jewel ring with gold palm tracery
        a0, a1 = (.10, 1.22) if sx > 0 else (pi - 1.22, pi - .10); n = 9
        for i in range(n):
            t0, t1 = a0 + (a1 - a0) * i / n + .012, a0 + (a1 - a0) * (i + 1) / n - .012; tm = (t0 + t1) / 2; z = zb + s * .35
            P = [(r * cos(t), SY + r * sin(t)) for r, t in ((9.05, t0), (11.15, t0), (11.15, t1), (9.05, t1))]; c = np.mean(P, 0); vs = [(*p, z) for p in P] + [(*(c + (np.array(p) - c) * .80), z + s * .34) for p in P] + [(*(c + (np.array(p) - c) * .45), z + s * .46) for p in P]
            part(vs, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10), (7, 4, 8, 11), (8, 9, 10, 11)], GEM, TRIBE, away=(np.nan, np.nan, z - s * 5))
            for t in (t0 - .012, t1 + .012): sweep([(r * cos(t), SY + r * sin(t), zb + s * .5) for r in np.linspace(9.0, 11.2, 4)], (0, 0, 1), BAND(.7, .13), GOLD, .5)
            for q in (-1, 1): r0 = 10.1 + q * .52; scroll(r0 * cos(tm), SY + r0 * sin(tm), zb + s * .86, .40, q * sx, turns=1.1, a0=tm - pi / 2, th=.06, dep=.08, n=14)
    # crown field that carries the gate name
    grid(lambda u, v: ((9.0 + 2.2 * v) * cos(1.26 + (pi - 2.52) * u), SY + (9.0 + 2.2 * v) * sin(1.26 + (pi - 2.52) * u), zb + s * 1.05), 14, 3, MARBLE, .3, away=(np.nan, np.nan, 0)); frame(0, 21.62, zb + s * 1.16, 5.1, 1.45, .13, .12, s)
    for sx in (-1, 1):   # pier fronts
        box(sx * 9.95, 17.95, zb + s * .55, 8.3, .5, 1.1, MARBLE, .4, seg=.9); frieze(min(sx * 5.9, sx * 14), max(sx * 5.9, sx * 14), 15.9, zb + s * .12, 1.7, 7, s=s); hmold(min(sx * 5.9, sx * 14), max(sx * 5.9, sx * 14), 18.15, zb + s * .2, 6.0, GOLD, s, h=.45)
        for x in ((8.9, 13.3) if s > 0 else (13.3,)): column(sx * x, zb + s * .95, 2.42 if s > 0 else 2.0, 15.85, .56, ped=1.9, caph=1.75, seg=20)
        if s < 0: frame(sx * 9.6, 9.6, zb, 5.6, 11.0, .16, .14, s); diamond(sx * 9.6, 9.6, zb - .05, 1.9, s); continue
        c = sx * 11.1; hw = 1.15   # arched jewel niche behind a gold lattice
        P = [(-hw, 3.4), (hw, 3.4), (hw, 7.4)] + [(hw * cos(t), 7.4 + hw * sin(t)) for t in np.linspace(0, pi, 15)[1:]]
        for iy in range(6):
            for ix in (-1, 0, 1):
                y = 3.95 + iy * .82
                if y > 7.6 and ix: continue
                jewel(c + ix * .74, y, zb + .10, .68, .76, .26, TRIBE)
        part([(c + a, b, zb + .09) for a, b in P], [tuple(range(len(P)))], GEM, TRIBE, away=(np.nan, np.nan, zb - 5))
        sweep([(c + a, b, zb + .18) for a, b in P + P[:1]], (0, 0, 1), BAND(.42, .22), GOLD, .5)
        for q in (-1, 1):
            for yy in (4.2, 5.8, 7.2): scroll(c + q * .42, yy, zb + .44, .44, q, turns=1.15, th=.06, dep=.07, n=16)
        sweep(line((c, 3.4, zb + .44), (c, 8.5, zb + .44), .6), (0, 0, 1), BAND(.09, .09), GOLD, .5)
        disc(c, 10.45, zb + .06, .98, s, PEARL, .5); palm(c, 8.75, zb + .05, .95, s, n=7); vine(c, 11.9, 15.6, zb, .75, s, 1.0, sx); disc(c, 13.7, zb + .10, .5, s, PEARL, .5, .08)
        vine(sx * 6.9, 3.2, 15.4, zb, .42, s, 2.5, sx)
# pier cornice, balustrade blocks, domed turrets
for sx in (-1, 1):
    x = sx * 11.2
    for y, e, h, m in ((18.6, .5, .5, MARBLE), (19.05, .72, .3, GOLD), (19.4, .3, .5, MARBLE)): box(sx * 11.0, y, .1, 6.0 + e, h, 7.8 + e, m, .4, seg=.9)
    lathe(x, 19.6, .4, [(2.35, 0), (2.35, .5), (2.15, .6), (2.0, .75), (2.0, 1.2)], 8, MARBLE, .4); lathe(x, 20.6, .4, [(1.45, 0), (1.45, 4.0)], 8, GEM, TRIBE, sub=5)
    for k in range(8): a = pi / 8 + k * pi / 4; lathe(x + 1.75 * cos(a), 20.75, .4 + 1.75 * sin(a), [(.30, 0), (.30, .16), (.21, .28), (.19, 3.1), (.30, 3.3), (.34, 3.55)], 8, MARBLE if k % 2 else GOLD, .4)
    lathe(x, 24.25, .4, [(1.9, 0), (2.35, .12), (2.35, .4), (2.5, .55), (2.5, .75), (2.1, .85)], 24, GOLD, .5)
    dome = [(2.12 * cos(t), 2.5 * sin(t)) for t in np.linspace(0, pi / 2 - .08, 10)]; lathe(x, 25.05, .4, dome, 24, PEARL, .4)
    for k in range(8): a = k * pi / 4; sweep([(x + r * 1.02 * cos(a), 25.05 + y * 1.02, .4 + r * 1.02 * sin(a)) for r, y in dome], (-sin(a), 0, cos(a)), BAND(.14, .10), GOLD, .5)
    lathe(x, 27.45, .4, [(.5, 0), (.62, .2), (.3, .45), (.22, .8), (.46, 1.1), (.46, 1.35), (.16, 1.7), (.10, 2.6), (.22, 2.8), (.08, 3.05), (0, 5.0)], 12, GOLD, .5)
    for zz in (3.3, -3.1): lathe(sx * 13.3, 19.6, zz, [(.5, 0), (.5, .3), (.25, .5), (.5, .95), (.5, 1.25), (.2, 1.6), (.12, 2.2), (0, 2.8)], 10, GOLD, .5)
# filigree crest: open scrolls climbing to a small pearl and spire
TOP = SY + RO
for sx in (-1, 1):
    for i, a in enumerate(np.linspace(.62, 1.42, 7)):
        h = .75 + 1.35 * (i / 6) ** 1.4; r = RO + .15 + h; x, y = sx * r * cos(a), SY + r * sin(a)
        scroll(x, y, .5, h, sx, turns=1.4, a0=a - pi, th=.15, dep=.42, mid=MARBLE if i % 2 else GOLD); scroll(x, y, .5, h * .52, -sx, turns=1.0, a0=a, th=.09, dep=.5); r2 = r + h * .95; lathe(sx * r2 * cos(a), SY + r2 * sin(a) - .1, .5, [(.16, 0), (.26, .2), (.10, .45), (0, 1.0)], 8, GOLD, .5)
    for i, (y, w) in enumerate(((TOP + 3.4, 1.75), (TOP + 5.6, 1.35), (TOP + 7.3, 1.0))):
        scroll(sx * w, y, .5, w * .80, sx, turns=1.4, a0=pi, th=.13, dep=.38, mid=MARBLE if i % 2 else GOLD); scroll(sx * w * .5, y + w * .85, .5, w * .42, -sx, turns=1.2, a0=0, th=.09, dep=.34)
    sweep([(sx * (3.6 * (1 - t) ** 1.7 + .28), TOP + 9.0 * t, .5) for t in np.linspace(0, 1, 24)], (0, 0, 1), BAND(.46, .22), MARBLE, .4)
    sweep([(sx * (3.95 * (1 - t) ** 1.7 + .36), TOP + 9.0 * t, .5) for t in np.linspace(0, 1, 24)], (0, 0, 1), BAND(.30, .10), GOLD, .5)
palm(0, TOP + .3, .75, 2.9); palm(0, TOP + .3, .25, 2.9, -1)
lathe(0, TOP + 8.8, .5, [(.5, 0), (.8, .25), (.45, .5)], 16, GOLD, .5); lathe(0, TOP + 9.3, .5, [(.02, 0)] + [(.72 * sin(t), .72 - .72 * cos(t)) for t in np.linspace(.2, pi - .2, 10)] + [(.02, 1.44)], 20, PEARL, .5)
for k in range(4): a = pi / 4 + k * pi / 2; sweep([(.80 * sin(t) * cos(a), TOP + 10.02 - .80 * cos(t), .5 + .80 * sin(t) * sin(a)) for t in np.linspace(.1, pi - .1, 13)], (-sin(a), 0, cos(a)), BAND(.10, .07), GOLD, .5)
lathe(0, TOP + 10.8, .5, [(.45, 0), (.5, .2), (.22, .45), (.17, 1.3), (.34, 1.5), (.34, 1.7), (.12, 1.9), (.08, 3.4), (.17, 3.55), (.05, 3.75), (0, 6.2)], 12, GOLD, .5)
# open doors, swung into the city
for sx in (-1, 1):
    an = 1.22; ex = np.array([-sx * cos(an), 0, -sin(an)]); nz = np.array([sx * sin(an), 0, -cos(an)]); H0 = np.array([sx * 5.55, 0, -1.4]); at = lambda u, y, d: tuple(H0 + ex * u + nz * d + np.array([0, y, 0]))
    ty = lambda u: SY - .15 + sqrt(max(0, 5.5 ** 2 - (5.5 - u) ** 2))
    for d, s in ((.16, 1), (-.16, -1)): grid(lambda u, v: at(5.4 * u, FL + .1 + (ty(5.4 * u) - FL - .1) * v, d), 9, 18, MARBLE, .85, away=at(2.7, 9, -d * 20))
    grid(lambda u, v: at(5.4 * u, ty(5.4 * u), -.16 + .32 * v), 12, 1, GOLD, .5, away=at(2.7, 5, 0)); grid(lambda u, v: at(5.4, FL + .1 + (ty(5.4) - FL - .1) * u, -.16 + .32 * v), 12, 1, GOLD, .5, away=at(0, 9, 0))
    for s in (1, -1):
        for y0, y1 in ((FL + .7, 7.0), (7.5, 11.2)):
            q = [at(.6, y0, s * .2), at(4.85, y0, s * .2), at(4.85, y1, s * .2), at(.6, y1, s * .2)]
            for i in range(4): sweep(line(q[i], q[(i + 1) % 4], 1.2), nz, BAND(.16, .18), GOLD, .5)
        sweep([at(u, ty(u) - .5, s * .2) for u in np.linspace(.6, 5.0, 14)], nz, BAND(.16, .18), GOLD, .5)
        for yy, rr in ((4.9, 1.25), (9.35, 1.1)):
            sweep([at(2.72 + rr * .9 * cos(t), yy + rr * 1.25 * sin(t), s * .2) for t in np.linspace(0, 2 * pi, 25)[:-1]], nz, BAND(.12, .12), GOLD, .5, closed=True); rosette(at(2.72, yy, s * .17), nz * s, rr * .5)
        rosette(at(4.5, 7.25, s * .17), nz * s, .22); sweep([at(4.5 + .3 * cos(t), 6.95 + .3 * sin(t), s * .32) for t in np.linspace(0, 2 * pi, 15)[:-1]], nz, BAND(.07, .07), GOLD, .5, closed=True)
# the gate stands a quarter larger than the wall; its foundation courses keep the wall's course heights
for i, (x, y, z) in enumerate(V): V[i] = (x * 1.25, y if y < FL else FL + (y - FL) * 1.25, z * 1.12)
finish('gate')

# ================================================================ LANDING PLAZA (gate frame, floor at the walking height 2.4)
def turned(fn, c, s_, ox, oz):   # build facing +z, then turn about y and move
    n = len(V); fn()
    for i in range(n, len(V)): x, y, z = V[i]; V[i] = (x * c + z * s_ + ox, y, -x * s_ + z * c + oz)
PX, PZ0, PZ1, PY = 18.0, 4.8, 24.0, 2.38
if APPROACH:
    grid(lambda u, v: (-PX + 2 * PX * u, PY, PZ0 + (PZ1 - PZ0) * v), 36, 20, FLOOR, .5, away=(0, -50, 14))
    flat = lambda pts, w, m=GOLD, closed=False: sweep(pts, (0, 1, 0), BAND(.02, w), m, .5, closed=closed)
    fy = PY + .008
    for x in (-7.4, 7.4): flat(line((x, fy, PZ0), (x, fy, PZ1), 1.2), .34)
    for x in (-1.0, 1.0): flat(line((x, fy, PZ0), (x, fy, PZ1), 1.2), .16)
    for sx in (-1, 1):
        cx, cz = sx * 12.4, 14.2
        for r, w in ((4.1, .26), (3.6, .10), (1.5, .16)): flat([(cx + r * cos(t), fy, cz + r * sin(t)) for t in np.linspace(0, 2 * pi, 49)[:-1]], w, closed=True)
        for k in range(8):   # flush star of the tribe's stone and gold palm leaves
            a = k * pi / 4; q = lambda r, b: (cx + r * cos(a + b), fy + .004, cz + r * sin(a + b)); part([q(1.65, 0), q(2.5, .20), q(3.45, 0), q(2.5, -.20)], [(0, 1, 2, 3)], GEM, TRIBE, away=(cx, -50, cz))
            b0 = a + pi / 8; part([(cx + r * cos(b0 + d), fy + .004, cz + r * sin(b0 + d)) for r, d in ((1.7, 0), (2.4, .11), (3.3, 0), (2.4, -.11))], [(0, 1, 2, 3)], GOLD, .5, away=(cx, -50, cz))
        part([(cx + 1.3 * cos(t), fy + .004, cz + 1.3 * sin(t)) for t in np.linspace(0, 2 * pi, 17)[:-1]], [tuple(range(16))], GEM, TRIBE, away=(cx, -50, cz))
        rect_ = [(sx * 8.0, fy, PZ0 + .9), (sx * 17.0, fy, PZ0 + .9), (sx * 17.0, fy, PZ1 - 1.0), (sx * 8.0, fy, PZ1 - 1.0)]
        for i in range(4): flat(line(rect_[i], rect_[(i + 1) % 4], 1.2), .18)
    def face(x0, x1, n):   # one side of the landing: four jewel courses between gold, marble to the water
        courses(x0, x1, 0, n, 4, y0=-5.2, rows=4); box((x0 + x1) / 2, -5.45, .2, x1 - x0 + .5, .5, 1.5, GOLD, .5, seg=1.2)
        box((x0 + x1) / 2, 2.02, -.1, x1 - x0 + .5, .5, 1.5, MARBLE, .4, seg=1); hmold(x0 - .1, x1 + .1, 2.02, .5, 2.6, GOLD, h=.5)
        k = max(2, round((x1 - x0) / 3.3)); p = (x1 - x0) / k   # pierced parapet: palms between posts
        for i in range(k + 1): x = x0 + i * p; box(x, 3.05, -.35, .46, 1.35, .46, MARBLE, .5, seg=.8); box(x, 3.78, -.35, .62, .14, .62, GOLD, .5, seg=.8); lathe(x, 3.84, -.35, [(.22, 0), (.27, .16), (.16, .36), (0, .62)], 8, GEM if i % 2 == 0 else GOLD, TRIBE)
        box((x0 + x1) / 2, 3.52, -.35, x1 - x0, .16, .36, GOLD, .5, seg=1.2); box((x0 + x1) / 2, 2.46, -.35, x1 - x0, .16, .36, GOLD, .5, seg=1.2)
        for i in range(k):
            c = x0 + (i + .5) * p; palm(c, 2.52, -.35, .94, n=7)
            for q in (-1, 1): scroll(c + q * p * .28, 3.0, -.35, .36, q, turns=1.1, th=.06, dep=.09, n=14)
    for sx in (-1, 1): x0, x1 = sorted((sx * 7.7, sx * PX)); turned(lambda: face(x0, x1, 4), 1, 0, 0, PZ1)
    for sx in (-1, 1): turned(lambda: face(-(PZ1 - PZ0) / 2, (PZ1 - PZ0) / 2, 8), 0, sx, sx * PX, (PZ0 + PZ1) / 2)
    box(0, -14.2, (PZ0 + PZ1) / 2, PX * 2, 17.2, PZ1 - PZ0, MARBLE, .55, seg=1.4, skip='y-z-y+'); box(0, -1.8, PZ1 - .3, 15.6, 8, .6, MARBLE, .5, seg=1.4, skip='y-z-')
    for y in (-19, -15.4, -11.8, -8.2): box(0, y, (PZ0 + PZ1) / 2, PX * 2 + .16, .2, PZ1 - PZ0 + .16, GOLD, .5, seg=1.4, skip='z-')
    finish('plaza')

    # ================================================================ BRIDGE SPAN, 40 m along z, pier in the middle, deck top at 0
    BW, HL, PW = 7.35, 20.0, 2.6
    box(0, -.30, 0, BW * 2, .6, HL * 2, FLOOR, .3, seg=1.8, skip='z-z+y-')
    for x, w in ((-6.55, .22), (6.55, .22), (-1.0, .14), (1.0, .14)): flat(line((x, .008, -HL), (x, .008, HL), 2.0), w)
    for z in np.arange(-16, 17, 8): flat(line((-6.4, .008, z), (6.4, .008, z), 2.0), .10); part([(0, .012, z - .8), (.55, .012, z), (0, .012, z + .8), (-.55, .012, z)], [(0, 1, 2, 3)], GEM, TRIBE, away=(0, -50, z))
    low = lambda z: -1.75 - 8.6 * (1 - sqrt(max(0, 1 - ((HL - abs(z)) / (HL - PW)) ** 2)))
    def flank(s):
        X = s * (BW - .1)
        for h in (-1, 1):
            zz = lambda u: h * (PW + (HL - PW) * u ** 1.6)
            grid(lambda u, v: (X, -.5 + (low(zz(u)) + .5) * v, zz(u)), 22, 4, MARBLE, .35, away=(0, np.nan, np.nan)); arc_ = [(X + s * .08, low(zz(u)), zz(u)) for u in np.linspace(0, 1, 25)]
            sweep(arc_, (s, 0, 0), BAND(.46, .30), GOLD, .5); sweep([(X + s * .06, y + .62, z) for _, y, z in arc_[1:]], (s, 0, 0), BAND(.16, .09), GOLD, .5)
        turned(lambda: (disc(0, -4.3, .02, .95, 1, GEM, TRIBE, .2), palm(0, -3.2, .02, 1.7, n=9), palm(0, -5.5, .02, 1.7, up=-1, n=9)), 0, s, X, 0)
        def rail():
            hmold(-HL, HL, -.62, 0, 2.4, GOLD, h=.5); box(0, .12, -.30, HL * 2, .24, .42, MARBLE, .5, seg=1.6); box(0, 1.16, -.30, HL * 2, .15, .44, GOLD, .5, seg=1.6)
            for i in range(10):
                c = -HL + (i + .5) * 4; box(c - 2 + .001, .72, -.30, .5, 1.44, .5, MARBLE, .5, seg=.9); box(c - 2, 1.50, -.30, .66, .12, .66, GOLD, .5, seg=.9); lathe(c - 2, 1.55, -.30, [(.22, 0), (.27, .16), (.15, .36), (0, .6)], 8, GEM if i % 2 else GOLD, TRIBE)
                palm(c, .26, -.30, .86, n=7)
                for q in (-1, 1): scroll(c + q * 1.05, .66, -.30, .36, q, turns=1.1, th=.06, dep=.09, n=12)
            for i in range(20): rosette((-HL + (i + .5) * 2, -1.0, .02), (0, 0, 1), .26)
        turned(rail, 0, s, s * (BW - .02), 0)
    for s in (1, -1): flank(s)
    for h in (-1, 1): grid(lambda u, v: (-BW + .2 + (2 * BW - .4) * v, low(h * (PW + (HL - PW) * u)), h * (PW + (HL - PW) * u)), 20, 6, MARBLE, .45, away=(0, 9, h * HL))
    for s in (1, -1):   # pier with its own four jewel courses
        turned(lambda: (courses(-PW - .5, PW + .5, 0, 3, 7, y0=-17.4, rows=4), box(0, -10.25, 0, 2 * PW + 1.6, .5, 1.6, GOLD, .5, seg=1), box(0, -17.65, .1, 2 * PW + 1.8, .5, 1.6, GOLD, .5, seg=1)), 0, s, s * (BW + .5), 0)
        turned(lambda: (courses(-BW - .5, BW + .5, 0, 6, 2, y0=-17.4, rows=4), box(0, -10.25, 0, 2 * BW + 1.6, .5, 1.4, GOLD, .5, seg=1), box(0, -17.65, .1, 2 * BW + 1.8, .5, 1.6, GOLD, .5, seg=1)), s, 0, 0, s * (PW + .5))
    box(0, -22.5, 0, 2 * BW + 1.4, 9.8, 2 * PW + 1.4, MARBLE, .5, seg=1.8, skip='y-'); box(0, -9.95, 0, 2 * BW + .8, .5, 2 * PW + .8, MARBLE, .4, seg=1.4)
    box(0, -5.3, 0, 2 * BW - .24, 9.4, 2 * PW, MARBLE, .4, seg=.9, skip='y+y-')
    finish('span')

# ================================================================ to Blender: bake every part in place
from mathutils import Vector, kdtree
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def B(p): return (p[0], -p[2], p[1])
ALB = [(.80, .77, .72), (.80, .58, .25), (.30, .32, .36), (.85, .82, .80), (.3, .4, .2), (.10, .09, .12), (.62, .60, .60), (.78, .74, .68)]
mats = []
for i, c in enumerate(ALB): m = bpy.data.materials.new('m%d' % i); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .8; mats.append(m)
OB = {}; PLACE = {'gate': 0, 'bay': 28.75, 'tower': 44.2, 'plaza': 0, 'span': 0}
for name, (vv, ff, mm, tt) in KIT.items():
    me = bpy.data.meshes.new(name); me.from_pydata([B(p) for p in vv], [], ff)
    for n, d in (('mid', mm), ('tone', tt)): me.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', np.array(d, np.float32))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges); bmesh.ops.triangulate(bm, faces=bm.faces)
    ml = bm.verts.layers.float['mid']; bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len(e.link_faces) == 2 and (e.calc_face_angle(0) > .60 or (e.verts[0][ml] == GEM and e.calc_face_angle(0) > .05))]); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); [me.materials.append(m) for m in mats]
    mv = np.empty(len(me.vertices), np.float32); me.attributes['mid'].data.foreach_get('value', mv); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); me.polygons.foreach_set('material_index', mv[lv[::3]].round().astype(np.int32))
    ob = bpy.data.objects.new(name, me); ob.location = B((PLACE[name], 0, 0)); ob.scale.x = .8654 if name == 'bay' else 1; sc.collection.objects.link(ob); OB[name] = (ob, mv, lv); print('MESH', name, len(me.vertices), len(me.polygons))
    if name == 'span': ob.location = B((0, 2.38, 44)); d2 = bpy.data.objects.new('span_2', me); d2.location = B((0, 1.6, 84)); sc.collection.objects.link(d2)
    if name in ('bay', 'tower'): dup = bpy.data.objects.new(name + '_l', me); dup.location = B((-PLACE[name], 0, 0)); dup.scale.x = ob.scale.x; sc.collection.objects.link(dup)
def plane(n, y, z0, z1, col, x=300):
    me = bpy.data.meshes.new(n); me.from_pydata([B(p) for p in ((-x, y, z0), (-x, y, z1), (x, y, z1), (x, y, z0))], [], [(0, 1, 2, 3)]); m = bpy.data.materials.new(n); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*col, 1); me.materials.append(m); sc.collection.objects.link(bpy.data.objects.new(n, me))
plane('sea', -21.9, 3, 300, (.35, .55, .62)); plane('court', 1.6, -200, -3.4, (.75, .70, .62)); 
if not APPROACH: plane('deck', 2.3, 4.5, 90, (.75, .72, .66), 6.6)
sc.render.engine = 'CYCLES'; pf = bpy.context.preferences.addons['cycles'].preferences
try: pf.compute_device_type = 'METAL'; pf.get_devices(); [setattr(d, 'use', True) for d in pf.devices]; sc.cycles.device = 'GPU'
except Exception as e: print('CPU bake', e)
sc.cycles.samples = 48 if MODE == 'preview' else 220; sc.cycles.diffuse_bounces = 5; sc.cycles.sample_clamp_indirect = 6
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
sun = bpy.data.lights.new('sun', 'SUN'); sun.angle = .05; sun.color = (1, .86, .64); so = bpy.data.objects.new('sun', sun); so.rotation_euler = Vector(B((-.52, -.66, -.62))).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so)
lamps = []
if APPROACH: LX = [((sx * 9.5, 5.5, z), 700) for sx in (-1, 1) for z in (30, 44, 58)] + [((sx * 12, -12, 44), 900) for sx in (-1, 1)] + [((sx * 14, 5.5, 14), 600) for sx in (-1, 1)] + [((sx * 23, -2, 14), 900) for sx in (-1, 1)] + [((sx * 13, -2, 29), 900) for sx in (-1, 1)]
else: LX = []
for p, e in [((sx * 11, 3.4, 9.5), 1500) for sx in (-1, 1)] + [((0, 10.5, 0), 1300), ((0, 24, 10), 1500), ((0, 9, -8), 900)] + [((x, 4.6, 10), 1500) for x in (-44, -33, -21, 21, 33, 44)] + [((x, -3.5, 8.5), 700) for x in (-40, -27, -14, 14, 27, 40)] + LX:
    l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.shadow_soft_size = .8; o = bpy.data.objects.new('l', l); o.location = B(p); sc.collection.objects.link(o); lamps.append(o)
ENC = 8.0; enc = lambda x: np.sqrt(np.clip(x / ENC, 0, 1))
if APPROACH: OB = {k: v for k, v in OB.items() if k in ('plaza', 'span')}
for name, (ob, mv, lv) in OB.items():
    me = ob.data; att = me.color_attributes.new('bake', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = att; res = {}
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    for k in ('day', 'lamp'):
        bg.inputs[0].default_value = (.62, .70, 1, 1); bg.inputs[1].default_value = 1.15 if k == 'day' else 0; sun.energy = 5.5 if k == 'day' else 0
        for o in lamps: o.hide_render = k == 'day'
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS'); a = np.empty(len(me.vertices) * 4, np.float32); att.data.foreach_get('color', a); res[k] = a.reshape(-1, 4)[:, :3].copy()
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); s = res['day'].sum(1) + res['lamp'].sum(1); dark = s < .05; good = np.flatnonzero(~dark); kd = kdtree.KDTree(len(good)); [kd.insert(co[i], int(i)) for i in good]; kd.balance()
    for i in np.flatnonzero(dark):
        near = kd.find_n(co[i], 6); ww = [1 / (d + .05) for _, _, d in near]
        for k in res: res[k][i] = sum(res[k][j] * q for (_, j, _), q in zip(near, ww)) / sum(ww) * .55
    # large faces whose corner happens to sit under an ornament: take the light of their open neighbors
    no = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3); key = np.round(no).astype(int); fixed = 0; stone = np.isin(mv.round().astype(int), (MARBLE, GREY, FLOOR))
    for ax in {tuple(k) for k in key[stone]}:
        ids = np.flatnonzero(stone & (key == ax).all(1))
        if len(ids) < 14: continue
        kt = kdtree.KDTree(len(ids)); [kt.insert(co[i], n) for n, i in enumerate(ids)]; kt.balance(); src = {k: res[k][ids].copy() for k in res}
        for i in ids:
            nb = [n for _, n, d in kt.find_n(co[i], 14) if d < 3.2]
            for k in res:
                m = np.percentile(src[k][nb], 60, axis=0)
                if res[k][i].sum() < .60 * m.sum(): res[k][i] = m * .74; fixed += 1
    print('SMUDGES', fixed); lum = res['lamp'] @ np.array([.30, .55, .15]); att.data.foreach_set('color', np.concatenate([enc(res['day']), enc(lum * 2)[:, None]], 1).astype(np.float32).ravel()); print('BAKE', name, 'day p50/p90', np.percentile(res['day'], (50, 90)), 'lamp', np.percentile(lum, (50, 90)), 'buried', dark.sum())
    tv = np.empty(len(me.vertices), np.float32); me.attributes['tone'].data.foreach_get('value', tv); me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.stack([(mv[lv] + .5) / 8, tv[lv]], 1).astype(np.float32).ravel())
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(s[v.index] < .0008 for v in f.verts)], context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(bpy.data.materials.new('MAT_CityWalls_' + name)); me.polygons.foreach_set('material_index', np.zeros(len(me.polygons), np.int32)); print('EXPORT', name, len(me.polygons))
bpy.ops.object.select_all(action='DESELECT')
for ob, _, _ in OB.values(): ob.location = (0, 0, 0); ob.scale = (1, 1, 1); ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT + ('/city_walls_approach.glb' if APPROACH else '/city_walls_kit.glb'), export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=14, export_draco_normal_quantization=8, export_draco_texcoord_quantization=12, export_draco_color_quantization=10)
print('DONE')
