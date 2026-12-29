# Bridge landings: the last arch of each bridge and the marble pier where it meets its island, with baked light. Headless:
#   Blender -b --python tools/blender/bridge_landings_build.py -- <out_dir> [samples]
# Kit-local axes: x across the bridge, y up from the deck, z outward to the island. Palm, rosette and geometric ornament only.
import bpy, bmesh, sys, os, math, random
import numpy as np
from math import pi, sin, cos, sqrt
OUT, SAMPLES = (sys.argv[sys.argv.index('--') + 1:] + ['96'])[:2]
os.makedirs(OUT, exist_ok=True); random.seed(29)
MARBLE, GOLD, GEM, PEARL, LEAF, DARK, GREY, FLOOR = range(8)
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
# every foundation stone but the red one, which the bridges keep for Naphtali alone
SEQ = [1, 3, 8, 1, 9, 0, 11, 3, 8, 1, 7, 4, 3, 10, 8, 2, 1, 6, 3]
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


def turned(fn, c, s_, ox, oz):   # build facing +z, then turn about y and move
    n = len(V); fn()
    for i in range(n, len(V)): x, y, z = V[i]; V[i] = (x * c + z * s_ + ox, y, -x * s_ + z * c + oz)
def flat(pts, w): sweep(pts, (0, 1, 0), BAND(.02, w), GOLD, .5)
BW, HB, D = 7.35, 8.3, 6.0   # half width of the bridge, half width and depth of the landing pier
def rail(L, n):   # palms and scrolls between posts, the same rail as the rest of the bridge
    p = L / n; hmold(-L / 2, L / 2, -.62, 0, 2.4, GOLD, h=.5); box(0, .12, -.30, L, .24, .42, MARBLE, .5, seg=1.6); box(0, 1.16, -.30, L, .15, .44, GOLD, .5, seg=1.6)
    for i in range(n):
        c = -L / 2 + (i + .5) * p; box(c - p / 2, .72, -.30, .5, 1.44, .5, MARBLE, .5, seg=.9); box(c - p / 2, 1.50, -.30, .66, .12, .66, GOLD, .5, seg=.9); lathe(c - p / 2, 1.55, -.30, [(.22, 0), (.27, .16), (.15, .36), (0, .6)], 8, GEM if i % 2 else GOLD, TRIBE)
        palm(c, .26, -.30, .86, n=7)
        for q in (-1, 1): scroll(c + q * p * .26, .66, -.30, .36, q, turns=1.1, th=.06, dep=.09, n=12)
    m = max(2, round(L / 2))
    for i in range(m): rosette((-L / 2 + (i + .5) * L / m, -1.0, .02), (0, 0, 1), .26)
def deck(z0, z1, hw):
    L = z1 - z0; box(0, -.30, (z0 + z1) / 2, hw * 2, .6, L, FLOOR, .3, seg=1.8, skip='y-')
    for x, w in ((-6.55, .22), (6.55, .22), (-1.0, .14), (1.0, .14)): flat(line((x, .008, z0), (x, .008, z1), 2.0), w)
def lozenge(z): flat(line((-6.4, .008, z), (6.4, .008, z), 2.0), .10); part([(0, .012, z - .8), (.55, .012, z), (0, .012, z + .8), (-.55, .012, z)], [(0, 1, 2, 3)], GEM, TRIBE, away=(0, -50, z))
# ================================================================ CLOSING ARCH: from the crown of the last span down to the pier, in three lengths
def arch(L):
    rise = min(8.6, 1.4 + .62 * L); low = lambda z: -1.75 - rise * (1 - sqrt(max(0, 1 - ((z + L) / L) ** 2)))   # z = -L crown, z = 0 springing
    zz = lambda u: -L * u ** 1.6; deck(-L, 0, BW)
    for i in range(max(1, round(L / 8))): lozenge(-L + (i + .5) * L / max(1, round(L / 8)))
    for s in (1, -1):
        X = s * (BW - .1); grid(lambda u, v: (X, -.5 + (low(zz(u)) + .5) * v, zz(u)), 22, 4, MARBLE, .35, away=(0, np.nan, np.nan))
        pts = [(X + s * .08, low(zz(u)), zz(u)) for u in np.linspace(0, 1, 25)]
        sweep(pts, (s, 0, 0), BAND(.46, .30), GOLD, .5); sweep([(X + s * .06, y + .62, z) for _, y, z in pts[1:]], (s, 0, 0), BAND(.16, .09), GOLD, .5)
        turned(lambda: rail(L, max(1, round(L / 4))), 0, s, s * (BW - .02), -L / 2)
    grid(lambda u, v: (-BW + .2 + (2 * BW - .4) * v, low(zz(u)), zz(u)), 20, 6, MARBLE, .45, away=(0, 9, -L))
ARCH = {'short': 5.5, 'mid': 10.3, 'long': 19.0}
for n, L in ARCH.items(): arch(L); finish('arch_' + n)
# ================================================================ LANDING PIER, z = -D (bridge side) to 0 (island quay)
deck(-D, .2, 6.98); lozenge(-D / 2); finish('floor')   # its own part, so it can slope between the bridge and the quay
box(0, -8.95, -D / 2, 2 * HB - .3, 14.9, D - .3, MARBLE, .45, seg=1.4, skip='y-z+')
for s in (1, -1):
    box(s * 7.6, -.72, -D / 2 + .05, 1.3, 1.60, D + .1, MARBLE, .4, seg=.8)   # side walls carry the rail, the floor runs between them
    box(s * (HB + .02), -8.2, -D - .06, 1.0, 14.9, 1.0, MARBLE, .62, seg=.9, skip='y-'); box(s * (HB + .02), -.66, -D - .06, 1.24, .22, 1.24, GOLD, .5, seg=.7)   # corner piers close the angle between the jewel faces
    for y in (-9.75, -2.45): box(s * (HB + .02), y, -D - .06, 1.2, .24, 1.2, GOLD, .5, seg=.7)
def face(W, n, off):
    courses(-W, W, 0, n, off, y0=-9.5, rows=4); box(0, -9.75, .1, 2 * W + .5, .5, 1.5, GOLD, .5, seg=1.2)
    box(0, -2.45, .05, 2 * W + .5, .34, 1.3, MARBLE, .4, seg=1.2); frieze(-W, W, -2.25, .10, 1.35, max(4, round(W * 1.4)))
    box(0, -13.2, .15, 2 * W + .5, 6.6, .9, MARBLE, .5, seg=1.3, skip='y-z-')
    for y in (-10.55, -12.3): box(0, y, .30, 2 * W + .64, .16, .9, GOLD, .5, seg=1.4, skip='z-')
for s in (1, -1): turned(lambda: (face(D / 2, 3, 5 + s), hmold(-D / 2, D / 2, -.62, .1, 2.8, GOLD, h=.5)), 0, s, s * (HB - .1), -D / 2)
turned(lambda: face(HB - .1, 8, 3), -1, 0, 0, -D)
for s in (1, -1):
    turned(lambda: rail(3.6, 1), 0, s, s * (BW + .28), -4.2)
    x, z, w = s * 7.35, -1.35, 1.75   # gate post of the landing: marble, gold frames, palm, and the tribe's stone held in gold leaves
    box(x, .16, z, w * 1.16, .32, w * 1.16, GREY, .4, seg=.8); box(x, .40, z, w * 1.08, .16, w * 1.08, GOLD, .5, seg=.8); box(x, 1.86, z, w, 2.8, w, MARBLE, .6, seg=.7, skip='y-'); box(x, 3.34, z, w * 1.12, .18, w * 1.12, GOLD, .5, seg=.8); box(x, 3.54, z, w * 1.2, .24, w * 1.2, MARBLE, .4, seg=.8); box(x, 3.72, z, w * 1.05, .12, w * 1.05, GOLD, .5, seg=.8)
    for c, q in ((1, 0), (-1, 0), (0, 1), (0, -1)): turned(lambda: (frame(0, 1.86, w / 2, w * .76, 2.3, .07, .05), palm(0, 1.95, w / 2 + .02, .92, n=7), palm(0, 1.72, w / 2 + .02, .78, up=-1, n=7)), c, q, x, z)
    lathe(x, 3.78, z, [(.62, 0), (.66, .10), (.30, .26), (.24, .48), (.44, .62), (.50, .72)], 16, GOLD, .5)
    for k in range(8):
        a = k * pi / 4; ca, sa = cos(a), sin(a)
        grid(lambda u, v: (x + ca * (.40 + .26 * sin(v * 2.2)) - sa * (u - .5) * .42 * sin(pi * (.12 + .86 * v)), 4.42 + .95 * v, z + sa * (.40 + .26 * sin(v * 2.2)) + ca * (u - .5) * .42 * sin(pi * (.12 + .86 * v))), 2, 5, GOLD, .5, away=(x, np.nan, z))
    lathe(x, 4.46, z, [(.10, 0), (.46, .42), (.52, .80), (.34, 1.22), (0, 1.62)], 8, GEM, TRIBE)
finish('pier')

# ================================================================ to Blender: bake every part in place
from mathutils import Vector, kdtree
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def B(p): return (p[0], -p[2], p[1])
ALB = [(.80, .77, .72), (.80, .58, .25), (.30, .32, .36), (.85, .82, .80), (.3, .4, .2), (.10, .09, .12), (.62, .60, .60), (.78, .74, .68)]
mats = []
for i, c in enumerate(ALB): m = bpy.data.materials.new('m%d' % i); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .8; mats.append(m)
OB = {}
PLACE = {'pier': (270, 0), 'floor': (270, 0), 'arch_long': (0, -D),   # the pier is lit on its own: at two bridges no closing arch stands before it
          'arch_mid': (90, -D), 'arch_short': (180, -D)}
for name, (vv, ff, mm, tt) in KIT.items():
    me = bpy.data.meshes.new(name); me.from_pydata([B(p) for p in vv], [], ff)
    for n, d in (('mid', mm), ('tone', tt)): me.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', np.array(d, np.float32))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges); bmesh.ops.triangulate(bm, faces=bm.faces)
    ml = bm.verts.layers.float['mid']; bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len(e.link_faces) == 2 and (e.calc_face_angle(0) > .60 or (e.verts[0][ml] == GEM and e.calc_face_angle(0) > .05))]); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); [me.materials.append(m) for m in mats]
    mv = np.empty(len(me.vertices), np.float32); me.attributes['mid'].data.foreach_get('value', mv); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); me.polygons.foreach_set('material_index', mv[lv[::3]].round().astype(np.int32))
    ob = bpy.data.objects.new(name, me); ob.location = B((PLACE[name][0], 0, PLACE[name][1])); sc.collection.objects.link(ob); OB[name] = (ob, mv, lv); print('MESH', name, len(me.vertices), len(me.polygons))
for x in (0, 90, 180):
    for n in ('pier', 'floor'): o = bpy.data.objects.new('%s_%d' % (n, x), OB[n][0].data); o.location = B((x, 0, 0)); sc.collection.objects.link(o)
def plane(n, y, z0, z1, col):
    me = bpy.data.meshes.new(n); me.from_pydata([B(p) for p in ((-300, y, z0), (-300, y, z1), (500, y, z1), (500, y, z0))], [], [(0, 1, 2, 3)]); m = bpy.data.materials.new(n); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*col, 1); me.materials.append(m); sc.collection.objects.link(bpy.data.objects.new(n, me))
plane('sea', -10.9, -300, 0, (.35, .55, .62)); plane('quay', -.05, .25, 60, (.75, .70, .62))
sc.render.engine = 'CYCLES'; pf = bpy.context.preferences.addons['cycles'].preferences
try: pf.compute_device_type = 'METAL'; pf.get_devices(); [setattr(d, 'use', True) for d in pf.devices]; sc.cycles.device = 'GPU'
except Exception as e: print('CPU bake', e)
sc.cycles.samples = int(SAMPLES); sc.cycles.diffuse_bounces = 5; sc.cycles.sample_clamp_indirect = 6
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
sun = bpy.data.lights.new('sun', 'SUN'); sun.angle = .05; sun.color = (1, .86, .64); so = bpy.data.objects.new('sun', sun); so.rotation_euler = Vector(B((-.52, -.66, .62))).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so)
lamps = []
for ox in (0, 90, 180, 270):
    for p, e in [((ox + s * 7.35, 7.4, -1.35), 900) for s in (-1, 1)] + [((ox + s * 5, 3.2, -9), 600) for s in (-1, 1)] + [((ox + s * 14, -5, -4), 1100) for s in (-1, 1)] + [((ox + s * 5, -7, -12), 700) for s in (-1, 1)]:
        l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.shadow_soft_size = .8; o = bpy.data.objects.new('l', l); o.location = B(p); sc.collection.objects.link(o); lamps.append(o)
ENC = 8.0; enc = lambda x: np.sqrt(np.clip(x / ENC, 0, 1))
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
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if name == 'pier' and all(s[v.index] < .0008 for v in f.verts)], context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(bpy.data.materials.new('MAT_BridgeLanding_' + name)); me.polygons.foreach_set('material_index', np.zeros(len(me.polygons), np.int32)); print('EXPORT', name, len(me.polygons))
def export(path): bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=14, export_draco_normal_quantization=8, export_draco_texcoord_quantization=12, export_draco_color_quantization=10)
bpy.ops.object.select_all(action='DESELECT')
for ob, _, _ in OB.values(): ob.location = (0, 0, 0); ob.select_set(True)
export(OUT + '/bridge_landings.glb')
for n in ('pier_0', 'pier_90', 'pier_180', 'floor_0', 'floor_90', 'floor_180'): bpy.data.objects.remove(bpy.data.objects[n])
for ob, _, _ in OB.values():   # light copy for phones
    bpy.context.view_layer.objects.active = ob; m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = .22; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); print('LIGHT', ob.name, len(ob.data.polygons))
export(OUT + '/bridge_landings_light.glb'); print('DONE')
