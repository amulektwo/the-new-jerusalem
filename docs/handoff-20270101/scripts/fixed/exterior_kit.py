# Exterior kit: the city wall's ornament vocabulary for buildings. Imported by the building scripts.
# Local axes: x across a facade, y up, z outward. Palm, rosette and geometric ornament only.
import math, random
import numpy as np
import tags
from math import pi, sin, cos, sqrt
MARBLE, GOLD, GEM, PEARL, GLASS, LAMP, GREY, PLAZA, LEAF, BLOOM = range(10)
V, FC, MID, TONE = [], [], [], []
def part(vs, fs, mid, tone=None, toward=None, away=None, keep=False):
    vs = np.asarray(vs, float); tone = random.random() if tone is None else tone
    fs = [tuple(f) for f in fs]
    if keep: pass
    elif toward is None and away is None:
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
    b = len(V); V.extend(nv); tags.add(b, len(V))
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
    b0 = len(V); V.extend(map(tuple, vs + [cx, cy, cz])); tags.add(b0, len(V)); FC.extend(tuple(i + b0 for i in f) for f in fs)
    MID.extend([mid] * len(vs)); TONE.extend([tone] * len(vs))

def lathe(cx, y0, cz, prof, seg, mid, tone=None, sub=1):
    pr = []
    for (r0, a), (r1, b) in zip(prof, prof[1:]):
        for k in range(sub): pr.append((r0 + (r1 - r0) * k / sub, a + (b - a) * k / sub))
    pr.append(prof[-1]); n = len(pr) - 1
    def fn(u, v):
        r, y = pr[round(v * n)]; a = u * 2 * pi; return (cx + r * cos(a), y0 + y, cz + r * sin(a))
    vs = [fn(i / seg, j / n) for i in range(seg) for j in range(n + 1)]; m = n + 1
    fs = [(i * m + j, ((i + 1) % seg) * m + j, ((i + 1) % seg) * m + j + 1, i * m + j + 1) for i in range(seg) for j in range(n)]
    if sum((a * a + a * b + b * b) * (q - p) for (a, p), (b, q) in zip(pr, pr[1:])) > 0: fs = [f[::-1] for f in fs]   # outward, judged from the profile so thin open tubes never turn inside out
    part(vs, fs, mid, tone, keep=True)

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
        a, b = q[i], q[(i + 1) % 4]; m = (a + b) / 2; e = np.abs(b - a); sy = e[1] - t if i % 2 else e[1] + t
        if sy > .005: box(m[0], m[1], z, e[0] + t, sy, d * 2, mid, .5, seg=1.6)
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
def place(fn, at=(0, 0, 0), yaw=0.0, k=1.0):
    """run a builder in its own frame, then scale, turn and move what it made (z outward -> yaw)"""
    b = len(V); fn(); a = np.array(V[b:], float) * k; c, s = cos(yaw), sin(yaw)
    V[b:] = [(at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c) for x, y, z in a]
def jewels(x0, x1, z, n, y0, rows=4, pitch=.40, off=0):
    """four low rungs of small jewels, each in its own gold setting"""
    q = pitch / 1.72; box((x0 + x1) / 2, y0 + rows * pitch / 2, z + .0, x1 - x0, rows * pitch, .06, GOLD, .5, seg=.5, skip='z-'); p = (x1 - x0) / n
    for r in range(rows + 1): box((x0 + x1) / 2, y0 + r * pitch, z + .32 * q, x1 - x0, .24 * q, .72 * q, GOLD, .5, seg=.6)
    for r in range(rows):
        sh = .5 * (r % 2); y = y0 + (r + .5) * pitch; m = n + (1 if sh else 0)
        for i in range(m):
            a, b = max(x0, x0 + (i - sh) * p), min(x1, x0 + (i + 1 - sh) * p); jewel((a + b) / 2, y, z + .01, b - a - .24 * q, pitch - .36 * q, .62 * q, gem_tone(i + (r + 2) * 9 + off))
            box(b if i < m - 1 else x1 - .015, y, z + .24 * q, .18 * q, pitch, .52 * q, GOLD, .5, seg=.8)
