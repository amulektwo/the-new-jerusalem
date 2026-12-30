# Reuben Library interior: geometry + baked light. Headless:
#   Blender -b --python tools/blender/reuben_interior_build.py -- <out_dir> [preview|final]
# Coordinates are library-local, Y up (x east, z south); converted to Blender Z-up on output.
import bpy, bmesh, sys, os, math, random
import numpy as np
from math import pi, sin, cos, sqrt
OUT = sys.argv[sys.argv.index('--') + 1]; MODE = (sys.argv + ['final'])[sys.argv.index('--') + 2]
os.makedirs(OUT, exist_ok=True); random.seed(12)
MARBLE, GOLD, WOOD, LEATHER, PAPER, AZURE, GREY = range(7)
F = 0.10; XW, ZW, ZC, ZA, GY, SP, R = 8.3, 9.3, 3.6, 4.7, 4.4, 8.3, 3.6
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

GLASS = []  # (verts, faces, uv)
def glass(mp, uc, hw, sill, spring, arch, wid):
    pts = [(-hw, sill), (hw, sill)] + ([(hw * cos(a), spring + hw * sin(a)) for a in np.linspace(0, pi, 21)] if arch else [(hw, spring), (-hw, spring)])
    GLASS.append(([mp(uc + a, b) for a, b in pts], [(a / hw, (b - sill) / hw) for a, b in pts], ((spring - sill) / hw, wid)))

def wall(mp, inward, u0, u1, top, ops, mid=MARBLE, base=0.0, du=0.22, dv=0.3, depth=0.32, trim=True, tone=.31):
    us = set(np.round(np.arange(u0, u1 + 1e-6, (u1 - u0) / math.ceil((u1 - u0) / du)), 4))
    for uc, hw, sl, sg, ar in ops:
        us = {u for u in us if not (uc - hw < u < uc + hw)}
        us |= set(np.round(uc + hw * np.sin(np.linspace(-pi / 2, pi / 2, 19 if ar else 3)), 5))
    us = sorted(us); vs, fs = [], []
    def iv(o, u):
        uc, hw, sl, sg, ar = o; d = min(1, abs(u - uc) / hw); return sl, sg + (hw * sqrt(max(0, 1 - d * d)) if ar else 0)
    for a, b in zip(us, us[1:]):
        if b - a < 1e-4: continue
        m = (a + b) / 2; act = sorted([o for o in ops if o[0] - o[1] < m < o[0] + o[1]], key=lambda o: o[2]); lo = (base, base)
        ivs = []
        for o in act: A, B = iv(o, a), iv(o, b); ivs.append((lo, (A[0], B[0]))); lo = (A[1], B[1])
        ivs.append((lo, (top(a), top(b))))
        for (la, lb), (ha, hb) in ivs:
            if max(ha - la, hb - lb) < 1e-3: continue
            n = max(1, math.ceil(max(ha - la, hb - lb) / dv)); o = len(vs)
            for j in range(n + 1): vs += [mp(a, la + (ha - la) * j / n), mp(b, lb + (hb - lb) * j / n)]
            fs += [(o + 2 * j, o + 2 * j + 1, o + 2 * j + 3, o + 2 * j + 2) for j in range(n)]
    inn = np.array(inward, float); p0 = np.array(mp(us[0], 0)); t = np.where(inn == 0, np.nan, p0 + inn * 50)
    part(vs, fs, mid, tone, toward=t)
    for uc, hw, sl, sg, ar in ops:
        c = [(uc - hw, sl)] + [(uc - hw, sl + (sg - sl) * k / 5) for k in range(1, 6)]
        c += [(uc - hw * cos(x), sg + hw * sin(x)) for x in np.linspace(0, pi, 25)[1:]] if ar else [(uc, sg), (uc + hw, sg)]
        c += [(uc + hw, sg - (sg - sl) * k / 5) for k in range(1, 6)]
        pts = [np.array(mp(*q)) for q in c]
        if sl > base + .01: pts.append(pts[0])
        ctr = np.array(mp(uc, (sl + sg) / 2))
        grid(lambda u, v: pts[round(u * (len(pts) - 1))] - inn * depth * v, len(pts) - 1, 2, mid, tone, toward=np.where(inn == 0, ctr, np.nan) if not ar else ctr)
        if trim:
            q = [p for p in pts[:len(c)]]; rad = lambda p, ctr=np.array(mp(uc, min(sg, 99))): (lambda d: d / (np.linalg.norm(d) + 1e-9))(np.array([p[i] - ctr[i] if (i == 1 and p[1] > sg) or (i != 1 and inn[i] == 0) else 0 for i in range(3)]))
            sweep(q, inn, [(-.02, .0), (.07, .0), (.09, .04), (.05, .07), (.05, .15), (.10, .18), (.08, .22), (-.02, .22)], GREY if hw > 1.4 else MARBLE, .6, rad=rad)
            sweep(q, inn, [(.05, .075), (.075, .085), (.075, .135), (.05, .145)], GOLD, rad=rad)

# ---------------------------------------------------------------- classical kit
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
def balustrade(path_a, path_b, y, posts):
    a, b = np.array(path_a, float), np.array(path_b, float); L = np.linalg.norm(b - a); d = (b - a) / L; S = np.array([-d[2], 0, d[0]])
    sweep(line(a + [0, y + .05, 0], b + [0, y + .05, 0]), S, BAND(.24, .10), MARBLE, .3, rad=(0, 1, 0)); sweep(line(a + [0, y + .85, 0], b + [0, y + .85, 0]), S, [(-.13, -.06), (.13, -.06), (.16, -.02), (.16, .03), (.12, .06), (-.12, .06), (-.16, .03), (-.16, -.02)], MARBLE, .3, rad=(0, 1, 0))
    sweep(line(a + [0, y + .92, 0], b + [0, y + .92, 0]), S, BAND(.10, .025), GOLD, rad=(0, 1, 0))
    n = int(L / .27)
    for i in range(n):
        p = a + d * (i + .5) * L / n
        if min(abs(np.linalg.norm(p - a) - q) for q in posts) < .22: continue
        lathe(p[0], y + .10, p[2], BAL, 10, MARBLE, .3)
    for q in posts: p = a + d * q; box(p[0], y + .47, p[2], .34, .94, .34, MARBLE); box(p[0], y + .98, p[2], .42, .08, .42, MARBLE); lathe(p[0], y + 1.02, p[2], [(.05, 0), (.10, .04), (.13, .12), (.10, .20), (.03, .24), (0, .26)], 12, GOLD)

def books(x0, y, z, w, hmax, face):   # row along x at the wall; face = +-1 toward the room
    x = x0 + .02
    while x < x0 + w - .05:
        t = random.uniform(.035, .085); h = hmax * random.uniform(.70, .97); d = random.uniform(.20, .27)
        if random.random() < .04: x += random.uniform(.05, .16); continue
        if x + t > x0 + w - .02: break
        yield x + t / 2, y + h / 2, t * .94, h, d; x += t

def bookcase(c, w, h, y0, ax, face, ped=True):  # ax 'x': runs along x, faces +-z
    D = .42; T = lambda a, y, d: (c[0] + a, y, c[1] + face * d) if ax == 'x' else (c[0] + face * d, y, c[1] + a)
    def bx(a, y, d, sa, sy, sd, m, tone=None, **k):
        p = T(a, y, d); box(*p, *((sa, sy, sd) if ax == 'x' else (sd, sy, sa)), m, tone, **k)
    bx(0, y0 + h / 2, .03, w, h, .05, WOOD, .3); bx(0, y0 + .16, D / 2 + .02, w + .06, .32, D + .06, WOOD, .5); bx(0, y0 + .335, D / 2 + .03, w + .08, .035, D + .08, GOLD)
    for s in (-1, 0, 1): bx(s * (w / 2 - .04), y0 + h / 2 + .1, D / 2, .08, h - .3, D, WOOD, .4); bx(s * (w / 2 - .04), y0 + h / 2 + .1, D + .008, .045, h - .42, .02, GOLD)
    bx(0, y0 + h + .05, D / 2 + .02, w + .10, .12, D + .10, WOOD, .5); bx(0, y0 + h + .135, D / 2 + .03, w + .16, .05, D + .14, GOLD); bx(0, y0 + h - .03, D + .02, w, .04, .03, GOLD)
    n = round((h - .4) / .42); st = (h - .4) / n
    for i in range(n):
        y = y0 + .36 + i * st; bx(0, y, D / 2, w - .1, .03, D - .03, WOOD, .6); bx(0, y, D - .006, w - .1, .022, .016, GOLD)
        for half in (-1, 0):
            a0 = half * (w / 2 - .06) + (.05 if half == 0 else 0); 
            for a, yy, t, hh, d in books(a0, y + .016, 0, w / 2 - .13, st - .06, face):
                bx(a, yy, .06 + d / 2, t, hh, d, LEATHER, seg=9, skip={('x', 1): 'y-z-', ('x', -1): 'y-z+', ('z', 1): 'y-x-', ('z', -1): 'y-x+'}[(ax, face)])
    if ped:  # scrolled crest with rosette
        S = np.array([0, 0, face]) if ax == 'x' else np.array([face, 0, 0])
        for s in (-1, 1):
            pts = [np.array(T(s * w * (.42 - .40 * k / 16), y0 + h + .17 + .24 * sin(k / 16 * pi / 2) ** 1.5, D * .8)) for k in range(17)]; sweep(pts, S, BAND(.06, .05), GOLD, rad=(0, 1, 0))
            cc = np.array(T(s * w * .40, y0 + h + .21, D * .8)); U = np.array([1., 0, 0]) if ax == 'x' else np.array([0, 0, 1.])
            sweep([cc + (U * cos(t) + np.array([0, 1, 0]) * sin(t)) * (.075 - .009 * i / 2) for i, t in enumerate(np.linspace(0, 3.6 * pi, 15))], S, BAND(.05, .022), GOLD)
        rosette(np.array(T(0, y0 + h + .38, D * .8)), S, .13)

def rosette(c, N, r, tone=None):
    c = np.asarray(c, float); N = np.asarray(N, float); N = N / np.linalg.norm(N); A = np.cross(N, [0, 1, 0] if abs(N[1]) < .9 else [1, 0, 0]); A /= np.linalg.norm(A); B = np.cross(N, A)
    def fn(u, v):
        a = u * 2 * pi; k = [0, .28, .36, .75, 1.0][round(v * 4)]; hh = [.34, .26, .10, .20, 0][round(v * 4)]; rr = r * k * (1 + (.18 * cos(8 * a) if v > .6 else 0)); return c + (A * cos(a) + B * sin(a)) * rr + N * r * hh
    grid(fn, 16, 4, GOLD, tone, away=c - N * r * 3, closeu=True)

def lectern(cx, cz, yaw, s=1.0):   # yaw 0 -> reader stands on the -x side
    b = len(V)
    box(0, .06, 0, .98, .12, 1.18, GREY, .5); box(0, .145, 0, .90, .05, 1.10, GOLD); box(0, .55, 0, .70, .80, .90, MARBLE); box(0, .97, 0, .92, .06, 1.12, MARBLE); box(0, 1.015, 0, .86, .035, 1.06, GOLD)
    for x in (-1, 1):
        for z in (-1, 1):
            sweep([(x * (.40 + .07 * sin(t * 2 * pi) + .02), .17 + .76 * t, z * (.50 + .05 * sin(t * 2 * pi))) for t in np.linspace(0, 1, 17)], (0, 0, 1), BAND(.09, .07), GOLD, rad=(1, 0, 0))
            for yy, rr in ((.22, .07), (.88, .075)): lathe(x * .44, yy - rr / 2, z * .50, [(0, 0), (rr, .01), (rr * 1.1, rr / 2), (rr, rr - .01), (0, rr)], 12, GOLD)
    for s2 in (-1, 1):
        for q in (((-.36, .30, s2), (-.36, .82, s2)),): pass
        for pts, N in ((((-.22, .26), (.22, .26), (.22, .84), (-.22, .84)), 'z'), (((-.30, .26), (.30, .26), (.30, .84), (-.30, .84)), 'x')):
            q = [np.array((a, y, s2 * .452) if N == 'z' else (s2 * .352, y, a)) for a, y in pts]
            for i in range(4): sweep(line(q[i], q[(i + 1) % 4], .3), (0, 0, s2) if N == 'z' else (s2, 0, 0), BAND(.025, .025), GOLD)
        rosette((s2 * .352, .55, 0), (s2, 0, 0), .10)
    box(.02, 1.16, 0, .26, .26, .60, MARBLE)
    t = .42; T = lambda a, d, z: (a * cos(t) - d * sin(t), 1.30 + a * sin(t) + d * cos(t), z)
    def slab(a0, a1, d0, d1, z0, z1, m):
        vs = [T(a, d, z) for a in (a0, a1) for d in (d0, d1) for z in (z0, z1)]; part(vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    slab(-.42, .42, -.03, .02, -.60, .60, WOOD); slab(-.45, .45, -.05, -.03, -.63, .63, GOLD); slab(-.46, -.42, -.05, .09, -.63, .63, GOLD)
    for z in (-1, 1):
        lathe_pts = [T(a, .02, z * .62) for a in np.linspace(-.46, .46, 7)]; sweep(lathe_pts, (0, 0, 1), BAND(.05, .07), GOLD)
        for i in (0, -1): lathe(lathe_pts[i][0], lathe_pts[i][1] - .06, lathe_pts[i][2], [(0, 0), (.05, .02), (.065, .06), (.05, .10), (0, .12)], 10, GOLD)
        slab(-.35, .35, .02, .034, min(0, z * .55), max(0, z * .55), LEATHER)
        grid(lambda u, v, z=z: T(-.33 + .66 * u, .034 + .085 * sin(min(1, v * 1.35 + .02) * pi * .62) * (1 - .35 * v), z * .53 * v), 6, 12, PAPER, .1 + .1 * (z > 0), toward=(-3, 9, 0))
        grid(lambda u, v, z=z: T(-.33, .034 + v * .085 * sin(min(1, u * 1.35 + .02) * pi * .62) * (1 - .35 * u), z * .53 * u), 12, 1, PAPER, .8, toward=(-9, 1, 0))
    a = np.array(V[b:]) * s; c0, s0 = cos(yaw), sin(yaw)
    V[b:] = [(cx + x * c0 + z * s0, F + y, cz - x * s0 + z * c0) for x, y, z in a]

# ---------------------------------------------------------------- shell
nan = np.nan
def side_top(x):
    a = abs(x); return SP + (sqrt(max(0, R * R - x * x)) if a <= R else sqrt(max(0, 1.8 ** 2 - (a - 5.4) ** 2)) if a <= 7.2 else 0)
def end_top(z): return SP + sqrt(max(0, R * R - z * z)) if abs(z) < R else SP
WIN_SIDE = [(0, 1.45, 7.15, 9.0, True), (-2.42, .60, 7.15, 8.45, True), (2.42, .60, 7.15, 8.45, True), (-5.4, .95, 7.15, 8.45, True), (5.4, .95, 7.15, 8.45, True), (-5.4, .62, 1.15, 2.75, True), (5.4, .62, 1.15, 2.75, True)]
for s in (-1, 1):
    mp = lambda u, y, s=s: (u, y, s * ZW); wall(mp, (0, 0, -s), -XW, XW, side_top, WIN_SIDE)
    for i, o in enumerate(WIN_SIDE): glass(lambda u, y, s=s: (u, y, s * (ZW + .30)), *o, .1 * i + (.5 if s > 0 else 0))
E_OPS = [(0, 1.25, 2.3, 6.0, True), (0, 2.3, 8.45, 8.75, True)]
W_OPS = [(0, 2.68, 0, 5.92, False), (0, 2.3, 8.45, 8.75, True)]
wall(lambda u, y: (XW, y, u), (-1, 0, 0), -ZW, ZW, end_top, E_OPS); wall(lambda u, y: (-XW, y, u), (1, 0, 0), -ZW, ZW, end_top, W_OPS)
for o in E_OPS: glass(lambda u, y: (XW + .30, y, u), *o, .35)
glass(lambda u, y: (-XW - .30, y, u), *W_OPS[1], .65)
# ceilings: groined end bays as max(nave barrel, side barrel)
for sx in (-1, 1):
    xs = sorted(set([sx * R + 0.0] + [sx * (5.4 + 1.8 * sin(t)) for t in np.linspace(-pi / 2, pi / 2, 41)] + [sx * x for x in np.linspace(7.2, XW, 5)]))
    zs = sorted(set([R * sin(t) for t in np.linspace(-pi / 2, pi / 2, 73)] + [s * z for s in (-1, 1) for z in np.linspace(R, ZW, 22)]))
    def H(x, z):
        a = abs(x); ys = SP + sqrt(max(0, 1.8 ** 2 - (a - 5.4) ** 2)) if a <= 7.2 else SP
        yn = SP + sqrt(max(0, R * R - z * z)) if abs(z) < R else SP; return max(ys, yn)
    nx, nz = len(xs) - 1, len(zs) - 1
    grid(lambda u, v: (xs[round(u * nx)], H(xs[round(u * nx)], zs[round(v * nz)]), zs[round(v * nz)]), nx, nz, AZURE, .5, toward=(nan, 0, nan))
    for x in (sx * R, sx * 7.2):   # transverse ribs with coffer rosettes
        arc = [(x, SP + (R - .02) * sin(t), (R - .02) * cos(t)) for t in np.linspace(0, pi, 49)]; ctr = np.array([x, SP, 0.])
        sweep(arc, (1, 0, 0), [(-.34, .06), (-.34, -.16), (-.26, -.20), (.26, -.20), (.34, -.16), (.34, .06)], MARBLE, .3, rad=lambda p, c=ctr: (p - c) / np.linalg.norm(p - c))
        for e in (-.30, .30): sweep(arc, (1, 0, 0), [(e - .025, -.17), (e + .025, -.17), (e + .025, -.225), (e - .025, -.225)], GOLD, rad=lambda p, c=ctr: (p - c) / np.linalg.norm(p - c))
        for t in np.linspace(0, pi, 18)[1:-1]:
            n = np.array([0, sin(t), cos(t)]); rosette(ctr + n * (R - .225), -n, .12)
    for z0 in (-1, 1):  # groin ribs
        for q in (-1, 1):
            pts = []
            for t in np.linspace(0, 1, 25):
                h = 1.8 * sin(t * pi / 2); x = 5.4 + q * sqrt(max(0, 1.8 ** 2 - h * h)); z = sqrt(max(0, R * R - h * h)); pts.append((sx * x, SP + h - .03, z0 * z))
            sweep(pts, (0, 0, 1), BAND(.09, .07), GOLD, rad=(1, 0, 0))
        arc = [(sx * (5.4 + 1.78 * cos(t)), SP + 1.78 * sin(t), z0 * (R + .55)) for t in np.linspace(0, pi, 33)]; c = np.array([sx * 5.4, SP, z0 * (R + .55)])
        sweep(arc, (0, 0, 1), [(-.28, .05), (-.28, -.12), (.28, -.12), (.28, .05)], MARBLE, .3, rad=lambda p, c=c: (p - c) / np.linalg.norm(p - c))
        for e in (-.24, .24): sweep(arc, (0, 0, 1), [(e - .02, -.11), (e + .02, -.11), (e + .02, -.15), (e - .02, -.15)], GOLD, rad=lambda p, c=c: (p - c) / np.linalg.norm(p - c))
# crossing side barrels, coffered
for s in (-1, 1):
    n_a, n_z = 9, 6; z0, z1 = R, ZW
    grid(lambda u, v: (R * cos(u * pi), SP + R * sin(u * pi), s * (z0 + (z1 - z0) * v)), 54, 24, AZURE, .5, toward=(0, SP, nan))
    rd = lambda p: np.array([p[0], p[1] - SP, 0]) / np.linalg.norm([p[0], p[1] - SP])
    for k in range(n_z + 1):
        z = s * (z0 + (z1 - z0) * k / n_z); arc = [(R * cos(t), SP + R * sin(t), z) for t in np.linspace(0, pi, 49)]; w = .34 if k in (0,) else .09
        sweep(arc, (0, 0, 1), [(-w, .03), (-w, -.13), (w, -.13), (w, .03)], MARBLE, .3, rad=rd)
        for e in ((-w + .03), (w - .03)): sweep(arc, (0, 0, 1), [(e - .016, -.12), (e + .016, -.12), (e + .016, -.15), (e - .016, -.15)], GOLD, rad=rd)
    for i in range(1, n_a):
        t = pi * i / n_a; n = np.array([cos(t), sin(t), 0]); sweep(line((R * n[0], SP + R * n[1], s * z0), (R * n[0], SP + R * n[1], s * z1)), (-sin(t), cos(t), 0), [(-.09, .03), (-.09, -.12), (.09, -.12), (.09, .03)], MARBLE, .3, rad=n)
    for i in range(n_a):
        for k in range(n_z): t = pi * (i + .5) / n_a; n = np.array([cos(t), sin(t), 0]); rosette((R * n[0] * .995, SP + R * n[1] * .995, s * (z0 + (z1 - z0) * (k + .5) / n_z)), -n, .17)
# pendentives, drum, dome
RS = R * sqrt(2); DY = SP + R
def pend(u, v):
    a = u * 2 * pi; q = R / max(abs(cos(a)), abs(sin(a))); r = R + (q - R) * v; x, z = r * cos(a), r * sin(a); return (x, SP + sqrt(max(0, RS * RS - x * x - z * z)), z)
grid(pend, 128, 10, AZURE, .45, toward=(0, SP - 1, 0))
for k in range(4):
    a = pi / 4 + k * pi / 2; d = np.array([cos(a), 0, sin(a)]); r = 4.25; p = np.array([r * cos(a), SP + sqrt(RS ** 2 - r * r), r * sin(a)]); n = np.array([0, SP, 0]) - p; n /= np.linalg.norm(n); rosette(p + n * .03, n, .42)
    U = np.array([-sin(a), 0, cos(a)]); W = np.cross(n, U); c = p + n * .04; sweep([c + (U * cos(t) + W * sin(t)) * .56 for t in np.linspace(0, 2 * pi, 33)[:-1]], n, BAND(.05, .05), GOLD, rad=lambda q, c=c: (q - c) / np.linalg.norm(q - c), closed=True)
def ring(r, y, prof, mid, seg=72):
    P = [(r * cos(t), y, r * sin(t)) for t in np.linspace(0, 2 * pi, seg + 1)[:-1]]; S = np.array([[-cos(t), 0, -sin(t)] for t in np.linspace(0, 2 * pi, seg + 1)[:-1]]); sweep(P, S, prof, mid, .3, rad=(0, 1, 0), closed=True)
ring(R, DY - .02, mold(1.5), MARBLE); ring(R - .20, DY + .30, BAND(.05, .05), GOLD); ring(R - .02, DY + .04, BAND(.18, .05), GOLD)
for k in range(72): a = 2 * pi * k / 72; box((R - .16) * cos(a), DY + .13, (R - .16) * sin(a), .10, .09, .12, GOLD, rot=-a, skip='x+')
D0, D1 = DY + .34, DY + 2.45; ND = 12
def drum(u, y): a = u / R; return (R * cos(a), y, R * sin(a))
CI = 2 * pi * R; ops = [((k + .5) * CI / ND, .46, D0 + .45, D0 + 1.35, True) for k in range(ND)]
us = []
vs_before = len(V)
def drumwall():
    n = 240; vs, fs = [], []
    for a, b in zip(np.linspace(0, CI, n + 1), np.linspace(0, CI, n + 1)[1:]):
        m = (a + b) / 2; o = min(ops, key=lambda o: abs(o[0] - m)); f = lambda u: (o[2], o[3] + o[1] * sqrt(max(0, 1 - ((u - o[0]) / o[1]) ** 2)))
        ivs = [((D0, D0), (o[2], o[2])), ((f(a)[1], f(b)[1]), (D1, D1))] if abs(m - o[0]) < o[1] else [((D0, D0), (D1, D1))]
        for (la, lb), (ha, hb) in ivs:
            k = max(1, math.ceil((ha - la) / .3)); q = len(vs)
            for j in range(k + 1): vs += [drum(a, la + (ha - la) * j / k), drum(b, lb + (hb - lb) * j / k)]
            fs += [(q + 2 * j, q + 2 * j + 1, q + 2 * j + 3, q + 2 * j + 2) for j in range(k)]
    part(vs, fs, MARBLE, .3, toward=(0, nan, 0))
drumwall()
for uc, hw, sl, sg, ar in ops:
    a = uc / R; N = np.array([-cos(a), 0, -sin(a)]); U = np.array([-sin(a), 0, cos(a)]); C = lambda u, y, d=0: np.array([R * cos(a), y, R * sin(a)]) + U * u - N * d
    c = [(-hw, sl), (-hw, (sl + sg) / 2)] + [(-hw * cos(t), sg + hw * sin(t)) for t in np.linspace(0, pi, 17)] + [(hw, (sl + sg) / 2), (hw, sl), (-hw, sl)]
    grid(lambda u, v: C(*c[round(u * (len(c) - 1))], .28 * v - .02), len(c) - 1, 1, MARBLE, .3, toward=C(0, (sl + sg) / 2)); cc = C(0, sg)
    sweep([C(*q) for q in c[:-1]], N, [(-.03, 0), (.05, 0), (.07, .05), (.03, .10), (-.03, .10)], GOLD, rad=lambda p, U=U, cc=cc, sg=sg: (lambda d: d / np.linalg.norm(d))(U * np.dot(p - cc, U) + np.array([0, max(0, p[1] - sg), 0])))
    glass(lambda u, y: tuple(C(u, y, .24)), 0, hw, sl, sg, True, uc)
    b = a + pi / ND; column((R - .10) * cos(b), (R - .10) * sin(b), D0, D1, .085, 0, .22, 14)
ring(R, D1, mold(1.2), MARBLE); ring(R - .16, D1 + .27, BAND(.04, .05), GOLD)
DM = D1 + .25; DH = 2.75
dome = lambda a, t: np.array([R * cos(t) * cos(a), DM + DH * sin(t), R * cos(t) * sin(a)]); TM = 1.36
grid(lambda u, v: dome(u * 2 * pi, v * TM), 96, 24, AZURE, .9, toward=(0, DM, 0))
for k in range(12):
    a = k * pi / 6; S = np.array([-sin(a), 0, cos(a)]); rd = lambda p: (lambda d: d / np.linalg.norm(d))(p - np.array([0, DM - .3, 0])); P = [dome(a, t) for t in np.linspace(0, TM, 25)]
    sweep(P, S, [(-.09, .02), (-.09, -.07), (.09, -.07), (.09, .02)], MARBLE, .3, rad=rd); sweep(P, S, [(-.03, -.06), (-.03, -.10), (.03, -.10), (.03, -.06)], GOLD, rad=rd)
    for j, (t, r) in enumerate(((.20, .20), (.52, .17), (.80, .13), (1.03, .09))): p = dome(a + pi / 12, t); rosette(p * [.995, 1, .995], np.array([0, DM - .3, 0]) - p, r)
for t in (.36, .67, .92): ring(R * cos(t) - .03, DM + DH * sin(t), BAND(.06, .06), GOLD)
ring(R * cos(TM), DM + DH * sin(TM), [(-.1, -.10), (.12, -.10), (.14, .05), (-.1, .08)], GOLD, 36)
part([(0, DM + DH * sin(TM) + .02, 0)] + [(R * cos(TM) * cos(t), DM + DH * sin(TM), R * cos(TM) * sin(t)) for t in np.linspace(0, 2 * pi, 25)[:-1]], [(0, i + 1, (i + 1) % 24 + 1) for i in range(24)], GOLD, toward=(0, 0, 0)); rosette((0, DM + DH * sin(TM) - .02, 0), (0, -1, 0), .5)

# giant order + piers + entablature
for sz in (-1, 1):
    for x in (-7.2, -3.6, 3.6, 7.2):
        column(x, sz * ZC, F, SP - .72, .36, ped=.95)
        box(x, SP - .60, sz * (ZC + .25), .98, .24, 1.35, MARBLE, .3); box(x, SP - .40, sz * (ZC + .25), .90, .16, 1.27, GREY, .4)
        for i, (g, h, m) in enumerate(((1.02, .05, GOLD), (1.10, .10, MARBLE), (1.20, .08, MARBLE), (1.24, .03, GOLD))): box(x, SP - .30 + [0, .07, .16, .215][i] + h / 2, sz * (ZC + .25), g, h, 1.35 + g - .96, m, .3)
        for dx in (-.28, 0, .28): rosette((x + dx, SP - .40, sz * (ZC - .39)), (0, 0, -sz), .06)
        box(x, (F + SP - .7) / 2, sz * (ZC + .82), .66, SP - .7 - F, .72, MARBLE, .7)
        for e in (-.27, .27): box(x + e, (GY + SP) / 2 + .1, sz * (ZC + .45), .03, SP - GY - 1.4, .03, GOLD)
    for x in (-XW + .12, XW - .12): box(x, (F + SP) / 2, sz * (ZC + .1), .30, SP - F, .9, MARBLE, .7)
    for x in (-7.2, -3.6, 3.6, 7.2):
        L = ZW - ZC - .6; zc = sz * (ZC + .6 + L / 2)
        box(x, SP - .36, zc, .74, .60, L, MARBLE, .3); box(x, SP - .02, zc, .92, .09, L, MARBLE, .3); [box(x + e, SP - .085, zc, .05, .04, L, GOLD) for e in (-.40, .40)]; box(x, SP - .64, zc, .62, .05, L, MARBLE, .3); [box(x + e, SP - .64, zc, .05, .05, L, GOLD) for e in (-.36, .36)]
        for sd in (-1, 1):
            for z in np.linspace(ZC + 1.6, ZW - .7, 7): rosette((x + sd * .375, SP - .36, sz * z), (sd, 0, 0), .11)
        box(x, (GY + SP - .66) / 2 + 1.2, sz * (ZW - .09), .62, SP - .66 - GY - 2.4, .18, MARBLE, .7)
    # arcade under gallery
    A = [(-5.4, 1.42, 0, 2.42, True), (5.4, 1.42, 0, 2.42, True)] + [(k * 2.17, .98, 0, 2.72, True) for k in (-1, 0, 1)]
    for d, inw in ((0, -sz), (.20, sz)):
        wall(lambda u, y, d=d: (u, y, sz * (ZA - .1 + d)), (0, 0, inw), -XW, XW, lambda u: GY - .3, A, depth=.10, trim=(d == 0), tone=.3)
    for x in (-1.085, 1.085): column(x, sz * ZA, F, 2.74, .15, ped=.55, caph=.36, seg=20)
    for x in (-3.13, 3.13, -6.74, 6.74, -4.06, 4.06): column(x, sz * (ZA - .02), F, 2.44 if abs(x) > 3.6 else 2.74, .13, ped=.55, caph=.32, seg=18)
    # deck, cornice, frieze
    box(0, GY - .15, sz * (ZA + ZW) / 2 - sz * .15, 2 * XW, .30, ZW - ZA + .3, MARBLE, .5, seg=.3)
    P = line((-XW, GY - .30, sz * (ZA - .22)), (XW, GY - .30, sz * (ZA - .22))); sweep(P, (0, 0, -sz), mold(1.3), MARBLE, .3, rad=(0, 1, 0)); sweep(line((-XW, GY + .0, sz * (ZA - .40)), (XW, GY, sz * (ZA - .40))), (0, 0, -sz), BAND(.05, .05), GOLD, rad=(0, 1, 0))
    for k in range(int(2 * XW / .17)): box(-XW + .1 + k * .17, GY - .19, sz * (ZA - .345), .085, .085, .07, GOLD, .5)
    for k in range(int(2 * XW / .44)): rosette((-XW + .25 + k * .44, GY - .40, sz * (ZA - .115)), (0, 0, -sz), .085)
    for y in (GY - .50, GY - .31): sweep(line((-XW, y, sz * (ZA - .11)), (XW, y, sz * (ZA - .11))), (0, 0, -sz), BAND(.04, .025), GOLD, rad=(0, 1, 0))
    for x in np.linspace(-XW + .8, XW - .8, 10): box(x, GY - .37, sz * 7.0, .14, .14, 4.4, MARBLE, .3)
    balustrade((-XW, 0, sz * (ZA - .30)), (XW, 0, sz * (ZA - .30)), GY, [.2, 2.9, 6.5, 8.3, 10.1, 13.7, 16.4])
    # bookcases: ground level flanking the small windows, gallery level full run
    for x, w in ((-7.35, 1.55), (-3.55, 2.1), (-1.22, 2.1), (1.22, 2.1), (3.55, 2.1), (7.35, 1.55)): bookcase((x, sz * (ZW - .02)), w, 3.0, F, 'x', -sz)
    for x in np.linspace(-7.0, 7.0, 7): bookcase((x, sz * (ZW - .02)), 2.1, 2.1, GY, 'x', -sz, ped=False)
    sweep(line((-XW, 6.86, sz * (ZW - .02)), (XW, 6.86, sz * (ZW - .02))), (0, 0, -sz), mold(1.0), MARBLE, .3, rad=(0, 1, 0))
    # reading table, two benches, book stack
    for x in (-5.4, 5.4):
        for a, b, c, d, e, m in ((0, .78, 0, 1.9, .06, WOOD), (0, .735, 0, 1.8, .035, GOLD), (0, .10, 0, 1.5, .06, WOOD)): box(x + a, F + b, sz * 7.0, d, e, .85 if b > .5 else .25, m)
        for lx in (-.72, .72): lathe(x + lx, F + .05, sz * 7.0, [(.20, 0), (.22, .05), (.10, .12), (.07, .22), (.12, .36), (.07, .50), (.09, .60), (.18, .68)], 16, WOOD); lathe(x + lx, F + .38, sz * 7.0, [(.12, 0), (.14, .02), (.14, .05), (.12, .07)], 16, GOLD)
        for bz in (-.78, .78): box(x, F + .45, sz * 7.0 + bz, 1.5, .06, .34, WOOD, .5); [box(x + q, F + .21, sz * 7.0 + bz, .08, .42, .28, WOOD, .4) for q in (-.6, .6)]
        for i, (dx, r) in enumerate(((-.5, .2), (-.47, -.1), (-.52, .1))): box(x + dx, F + .835 + i * .055, sz * 7.0, .30, .05, .22, LEATHER, rot=r)
        for q in (-1, 1): grid(lambda u, v: (x + .25 + q * .24 * u, F + .815 + .04 * sin(min(1, u * 1.3 + .03) * pi * .6), sz * 7.0 + (v - .5) * .34), 8, 3, PAPER, .1, toward=(nan, 50, nan))
# end walls: flanking cases, string course
for sx in (-1, 1):
    for z in ((-6.9, 6.9) if sx < 0 else (-7.0, -2.45, 2.45, 7.0)): bookcase((sx * (XW - .02), z), 2.0 if abs(z) > 3 else 1.5, 3.0, F, 'z', -sx)
    for z in (-6.9, 6.9): bookcase((sx * (XW - .02), z), 2.6, 2.1, GY, 'z', -sx, ped=False)
    for a, b in ((-3.2, 3.2),): sweep(line((sx * (XW - .02), SP - .22, a), (sx * (XW - .02), SP - .22, b)), (-sx, 0, 0), mold(1.3), MARBLE, .3, rad=(0, 1, 0)); sweep(line((sx * (XW - .22), SP + .09, a), (sx * (XW - .22), SP + .09, b)), (-sx, 0, 0), BAND(.04, .04), GOLD, rad=(0, 1, 0))
    for z in np.linspace(-2.9, 2.9, 14): rosette((sx * (XW - .03), SP - .38, z), (-sx, 0, 0), .10)
# lecterns: principal one keeps the existing Genesis reading spot at x=1.6
lectern(1.6, 0, 0, 1.12)
for x in (-5.4, -1.9, 5.4):
    for z in (-2.45, 2.45): lectern(x, z, 0 if z < 0 else 0, .92)
# urn planters by the door replaced with gold standing candelabra, no figures
for z in (-3.0, 3.0):
    lathe(7.6, F, z, [(.24, 0), (.26, .05), (.12, .10), (.05, .18), (.04, .6), (.07, .66), (.04, .72), (.035, 1.4), (.08, 1.46), (.03, 1.52), (.12, 1.6), (0.0, 1.61)], 20, GOLD)
print('PARTS verts', len(V), 'faces', len(FC))

# ================================================================ to Blender
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def B(p): return (p[0], -p[2], p[1])
me = bpy.data.meshes.new('ReubenInterior'); me.from_pydata([B(p) for p in V], [], FC)
for n, d in (('mid', MID), ('tone', TONE)): a = me.attributes.new(n, 'FLOAT', 'POINT'); a.data.foreach_set('value', np.array(d, np.float32))
bm = bmesh.new(); bm.from_mesh(me)
bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges)
bmesh.ops.triangulate(bm, faces=bm.faces)
sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .62]; bmesh.ops.split_edges(bm, edges=sharp); bm.to_mesh(me); bm.free()
me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); ob = bpy.data.objects.new('ReubenInterior', me); sc.collection.objects.link(ob)
print('MESH verts', len(me.vertices), 'tris', len(me.polygons))
ALB = [(.80, .77, .72), (.80, .58, .25), (.30, .18, .08), (.34, .23, .12), (.82, .74, .58), (.62, .62, .74), (.48, .46, .50)]
def mk(name, col): m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .8; return m
mats = [mk('m%d' % i, c) for i, c in enumerate(ALB)]
for m in mats: me.materials.append(m)
mv = np.empty(len(me.vertices), np.float32); me.attributes['mid'].data.foreach_get('value', mv); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); me.polygons.foreach_set('material_index', mv[lv[::3]].round().astype(np.int32))
fl = bpy.data.meshes.new('ReubenFloor'); fl.from_pydata([B((x, F, z)) for x, z in ((-XW - .3, -ZW), (-XW - .3, ZW), (XW, ZW), (XW, -ZW))], [], [(0, 1, 2, 3)]); uv = fl.uv_layers.new(name='UVMap')
for i, q in enumerate(((0, 0), (0, 1), (1, 1), (1, 0))): uv.data[i].uv = q
fo = bpy.data.objects.new('ReubenFloor', fl); sc.collection.objects.link(fo); fm = mk('floor', (.70, .67, .63)); fl.materials.append(fm)
if fl.polygons[0].normal.z < 0: fl.flip_normals()

sc.render.engine = 'CYCLES'; pf = bpy.context.preferences.addons['cycles'].preferences
try:
    pf.compute_device_type = 'METAL'; pf.get_devices(); [setattr(d, 'use', True) for d in pf.devices]; sc.cycles.device = 'GPU'
except Exception as e: print('CPU bake', e)
fast = MODE == 'preview'; sc.cycles.samples = 64 if fast else 500; sc.cycles.max_bounces = 10; sc.cycles.diffuse_bounces = 8; sc.cycles.sample_clamp_indirect = 6
sc.view_settings.view_transform = 'Raw' if 'Raw' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
from mathutils import Vector
SUNS = []
for d, c, e in (((.56, -.72, -.10), (1, .84, .58), 15), ((.22, -.62, -.78), (1, .80, .52), 15), ((-.50, -.80, .12), (.92, .84, 1.0), 11), ((.10, -.93, -.34), (1, .88, .66), 13)):
    l = bpy.data.lights.new('sun', 'SUN'); l.angle = .03; l.color = c; o = bpy.data.objects.new('sun', l); sc.collection.objects.link(o)
    o.rotation_euler = Vector(B(d)).to_track_quat('-Z', 'Y').to_euler(); SUNS.append((l, e))
LAMPS = [((0, 7.0, 0), 520), ((-5.4, 6.6, 0), 150), ((5.4, 6.6, 0), 150)] + [((x, 3.3, s * 7.0), 38) for x in (-5.4, 0, 5.4) for s in (-1, 1)] + [((7.6, 1.95, z), 14) for z in (-3, 3)]
lamps = []
for p, e in LAMPS: l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.shadow_soft_size = .45 if e > 100 else .15; o = bpy.data.objects.new('l', l); o.location = B(p); sc.collection.objects.link(o); lamps.append(o)
def setup(k):
    bg.inputs[0].default_value = (.60, .66, 1.0, 1); bg.inputs[1].default_value = 5.2 if k == 'day' else 0
    for l, e in SUNS: l.energy = e if k == 'day' else 0
    for o in lamps: o.hide_render = k == 'day'
att = me.color_attributes.new('bake', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = att
fimg = {k: bpy.data.images.new('f' + k, 1024, 1024, float_buffer=True) for k in ('day', 'lamp')}; tn = fm.node_tree.nodes.new('ShaderNodeTexImage'); fm.node_tree.nodes.active = tn
res = {}
def sel(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
REUSE = MODE == 'reuse'
if REUSE: res = dict(np.load(OUT + '/bake.npz')); assert len(res['day']) == len(me.vertices)   # same geometry, keep the finished bake
for k in () if REUSE else ('day', 'lamp'):
    setup(k); sel(ob); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
    a = np.empty(len(me.vertices) * 4, np.float32); att.data.foreach_get('color', a); res[k] = a.reshape(-1, 4)[:, :3].copy()
    tn.image = fimg[k]; sel(fo); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='IMAGE_TEXTURES', margin=4)
    f = np.empty(1024 * 1024 * 4, np.float32); fimg[k].pixels.foreach_get(f); res['f' + k] = f.reshape(1024, 1024, 4)[:, :, :3].copy()
    print('BAKE', k, 'vert mean/p50/p99', res[k].mean(), np.percentile(res[k], (50, 99)), 'floor', res['f' + k].mean(), np.percentile(res['f' + k], (50, 99.5)))
if not REUSE: np.savez_compressed(OUT + '/bake.npz', **res)
# probe panoramas from the room centre
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.type = 'PANO'
for t in (cam, getattr(cam, 'cycles', None)):
    try: t.panorama_type = 'EQUIRECTANGULAR'
    except Exception: pass
co.location = B((-.2, 3.6, 0)); co.rotation_euler = (pi / 2, 0, -pi / 2)   # looks to +x
sc.render.resolution_x, sc.render.resolution_y = 1024, 512; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.cycles.use_denoising = True
for k in () if REUSE else ('day', 'lamp'): setup(k); sc.render.filepath = OUT + '/probe_%s.exr' % k; bpy.ops.render.render(write_still=True)
from mathutils import kdtree
co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.empty_like(co).ravel(); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
dark = (res['day'].sum(1) + res['lamp'].sum(1)) < .035; good = np.flatnonzero(~dark); kd = kdtree.KDTree(len(good)); [kd.insert(co[i], int(i)) for i in good]; kd.balance(); print('BURIED', dark.sum())
void = (res['day'].sum(1) + res['lamp'].sum(1)) < .0012
for i in np.flatnonzero(dark):
    near = kd.find_n(co[i], 14); w = [(max(0, float(no[i] @ no[j])) + .02) / (d + .03) for _, j, d in near]; t = sum(w); f = .62 if near[0][2] < .5 else .35
    for k in ('day', 'lamp'): res[k][i] = np.minimum(sum(res[k][j] * a for (_, j, _), a in zip(near, w)) / t, 1.2) * f
# ---- export: one interior mesh (uv0 = material id, tone; colour = baked light) + one glass mesh
ENC = 8.0; enc = lambda x: np.sqrt(np.clip(x / ENC, 0, 1))
lum = res['lamp'] @ np.array([.30, .55, .15]); rgba = np.concatenate([enc(res['day']), enc(lum * 2)[:, None]], 1).astype(np.float32); att.data.foreach_set('color', rgba.ravel())
tv = np.empty(len(me.vertices), np.float32); me.attributes['tone'].data.foreach_get('value', tv); u0 = me.uv_layers.new(name='UVMap'); u0.data.foreach_set('uv', np.stack([(mv[lv] + .5) / 8, tv[lv]], 1).astype(np.float32).ravel())
single = bpy.data.materials.new('MAT_InteriorRealism'); me.materials.clear(); me.materials.append(single); me.polygons.foreach_set('material_index', np.zeros(len(me.polygons), np.int32))
def backing(bm):
    """inward-facing marble shell just outside the room, so hairline gaps show stone and never the void"""
    x, z, y0, y1, yw = XW + .36, ZW + .36, F, max(v[1] for v in V) + .1, SP + .02
    quads = [[(x, y0, -z), (x, y0, z), (x, y1, z), (x, y1, -z)], [(-x, yw, -z), (-x, yw, z), (-x, y1, z), (-x, y1, -z)], [(-x, y0, z), (x, y0, z), (x, y1, z), (-x, y1, z)], [(-x, y0, -z), (x, y0, -z), (x, y1, -z), (-x, y1, -z)], [(-x, y1, -z), (x, y1, -z), (x, y1, z), (-x, y1, z)]]
    col = bm.verts.layers.float_color['bake']; uvl = bm.loops.layers.uv['UVMap']; day = np.percentile(res['day'], 45, axis=0); lp = float(np.percentile(lum, 45)); c = (*enc(day), float(enc(np.array(lp * 2))))
    for q in quads:
        vs = [bm.verts.new(B(p)) for p in q]; f = bm.faces.new(vs); f.normal_update(); mid = f.calc_center_median(); inward = Vector(B((0, 5, 0))) - mid
        if f.normal.dot(inward) < 0: f.normal_flip()
        f.smooth = False
        for v in vs: v[col] = c
        for l in f.loops: l[uvl].uv = ((MARBLE + .5) / 8, .3)
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); dead = [f for f in bm.faces if all(void[v.index] and mv[v.index] not in (WOOD, LEATHER) for v in f.verts)]; bmesh.ops.delete(bm, geom=dead, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); backing(bm); bm.to_mesh(me); bm.free(); print('BURIED faces removed', len(dead), 'MESH left', len(me.vertices), len(me.polygons))
gv, gf, g0, g1 = [], [], [], []
for vs, uvs, meta in GLASS:
    o = len(gv); gv += [B(p) for p in vs]; g0 += uvs; g1 += [meta] * len(vs); gf.append(tuple(range(o, o + len(vs))))
gm = bpy.data.meshes.new('ReubenGlass'); gm.from_pydata(gv, [], gf); go = bpy.data.objects.new('ReubenGlass', gm); sc.collection.objects.link(go); gm.materials.append(bpy.data.materials.new('MAT_InteriorGlass'))
gl = np.empty(len(gm.loops), np.int32); gm.loops.foreach_get('vertex_index', gl)
for n, d in (('UVMap', g0), ('UV2', g1)): gm.uv_layers.new(name=n).data.foreach_set('uv', np.array(d, np.float32)[gl].ravel())
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); go.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.export_scene.gltf(filepath=OUT + '/reuben_interior.glb', export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=13, export_draco_normal_quantization=8, export_draco_texcoord_quantization=10, export_draco_color_quantization=8)
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/reuben.blend')
print('DONE')
