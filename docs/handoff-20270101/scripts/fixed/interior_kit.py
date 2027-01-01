# Shared interior kit: geometry helpers for baked marble-and-gold rooms (headless Blender).
# Geometry helpers carried over from the Reuben Library build (commit 3866c54), with scalable trim for large courts.
# Coordinates are Y up; builders append to V / FC / MID / TONE.
import math, random
import numpy as np
import tags
from math import pi, sin, cos, sqrt
random.seed(12)
MARBLE, GOLD, SHAFT, VELVET, LAPIS, PLASTER, GREY, FLAME = range(8)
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

def grid(fn, nu, nv, mid, tone=None, toward=None, away=None, closeu=False, keep=False):
    vs = [fn(i / nu, j / nv) for i in range(nu + (0 if closeu else 1)) for j in range(nv + 1)]
    m = nu if closeu else nu + 1
    fs = [(i * (nv + 1) + j, ((i + 1) % m) * (nv + 1) + j, ((i + 1) % m) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]
    part(vs, fs, mid, tone, toward, away, keep)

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
    vol = sum((r0 * r0 + r0 * r1 + r1 * r1) * (b - a) for (r0, a), (r1, b) in zip(pr, pr[1:])); turn = 2 * pi * (-1 if vol >= 0 else 1)   # winding from the solid of revolution, so open profiles face outward too
    def fn(u, v):
        r, y = pr[round(v * n)]; a = u * turn; return (cx + r * cos(a), y0 + y, cz + r * sin(a))
    grid(fn, seg, n, mid, tone, closeu=True, keep=True)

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

def wall(mp, inward, u0, u1, top, ops, mid=MARBLE, base=0.0, du=0.22, dv=0.3, depth=0.32, trim=1.0, tone=.31):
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
            K = lambda pr: [(a * trim, b * trim) for a, b in pr]
            sweep(q, inn, K([(-.02, .0), (.07, .0), (.09, .04), (.05, .07), (.05, .15), (.10, .18), (.08, .22), (-.02, .22)]), MARBLE, .6, rad=rad)
            sweep(q, inn, K([(.05, .075), (.075, .085), (.075, .135), (.05, .145)]), GOLD, rad=rad)

# ---------------------------------------------------------------- classical kit
def capital(cx, y, cz, r, h):                          # two rows of lobed acanthus, corner volutes, paired inner scrolls, gilded abacus
    O = np.array([cx, y, cz], float); UP = np.array([0, 1., 0])
    lathe(cx, y, cz, [(r * .98, 0), (r * 1.09, .02 * h), (r * 1.13, .045 * h), (r * 1.09, .07 * h), (r * .97, .09 * h), (r * .95, .45 * h), (r * 1.06, .70 * h), (r * 1.34, .87 * h)], 24, GOLD, .5)
    def leaf(a, hh, w, r0, curl, lu=8, lv=17, y0=.085, lobes=4):
        d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)])
        def fn(u, v):
            q = (u - .5) * 2; k = max(0.0, (v - .62) / .38); body = min(v, .62) / .62; th = k * pi * 1.18
            f = (v * lobes) % 1.0; cut = 1 - .34 * max(0.0, 1 - f / .28) if v > .08 else 1.0          # sharp notch, then a rounded lobe
            wd = r * w * (.60 + .46 * sin(min(1, v / .62) * pi * .60)) * cut * (1 - .60 * k ** 1.5)
            rr = r * (r0 + .11 * body ** 1.5 + curl * (1 - cos(th))); yy = y0 * h + hh * h * body + r * curl * 1.05 * sin(th) - r * .10 * abs(q) ** 1.5 * (1 - k) * body
            ridge = r * (.105 * (1 - abs(q)) ** 2.2 + .036 * cos(q * pi * 3.0) - .135 * abs(q) ** 1.8) * (1 - .55 * k)
            n_ = min(th, pi * .95); return O + d * (rr + ridge * cos(n_)) + UP * (yy + ridge * sin(n_)) + t * q * wd
        grid(fn, lu, lv, GOLD, .5, away=(cx, np.nan, cz))
    for k in range(8): leaf(k * pi / 4, .32, .47, 1.00, .165)
    for k in range(8): leaf(k * pi / 4 + pi / 8, .57, .43, .99, .195)
    for k in range(8): leaf(k * pi / 4, .68, .20, 1.03, .10, 4, 9, .30, 2)             # slim stalk leaves between the scrolls
    def spiral(c, U, S, rad, turns, w, th, n, a0=pi * .95):
        P = [c + (U * cos(t) + UP * sin(t)) * rad * (1 - .84 * i / (n - 1)) for i, t in enumerate(np.linspace(a0, a0 - turns * 2 * pi, n))]
        sweep(P, S, [(-w / 2, -th / 2), (w / 2, -th / 2), (w / 2, th / 2), (w / 4, th * .1), (-w / 4, th * .1), (-w / 2, th / 2)], GOLD, .5, rad=lambda p: (p - c) / (np.linalg.norm(p - c) + 1e-9))
    for k in range(4):
        a = pi / 4 + k * pi / 2; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); c = O + d * r * 1.44 + UP * .755 * h
        spiral(c, d, t, r * .30, 1.75, r * .27, r * .085, 24); lathe(*(c - UP * r * .06), [(0, 0), (r * .075, r * .02), (r * .075, r * .10), (0, r * .12)], 8, GOLD, .5)
        P = [O + d * r * (1.02 + .20 * q + .06 * q * q) + UP * h * (.42 + .42 * q ** .8) for q in np.linspace(0, 1, 7)]; sweep(P, t, [(-r * .10, -r * .03), (r * .10, -r * .03), (r * .10, r * .03), (-r * .10, r * .03)], GOLD, .5, rad=d)
        b = k * pi / 2; e, f = np.array([cos(b), 0, sin(b)]), np.array([-sin(b), 0, cos(b)])
        for q in (-1, 1): spiral(O + e * r * 1.20 + f * q * r * .27 + UP * .765 * h, f * -q, e, r * .185, 1.5, r * .13, r * .05, 16)
        rosette(O + e * r * 1.50 + UP * .94 * h, e, r * .20, .5)
    RR = [0.0, .95, 1.0, 1.0, .955, .955, 1.05, 1.07, 1.07, 0]; YY = [.875, .875, .885, .905, .915, .93, .95, .965, 1.0, 1.0]; edge = lambda a: 1.40 + .46 * abs((((a + pi / 4) % (pi / 2)) - pi / 4) / (pi / 4)) ** 2.4
    grid(lambda u, v: (cx + r * edge(u * 2 * pi) * RR[round(v * 9)] * cos(u * 2 * pi), y + h * YY[round(v * 9)], cz + r * edge(u * 2 * pi) * RR[round(v * 9)] * sin(u * 2 * pi)), 48, 9, MARBLE, .2, closeu=True)
    for yy, q in ((.895, 1.004), (.972, 1.074)):
        P = [O + np.array([cos(a), 0, sin(a)]) * r * edge(a) * q + UP * yy * h for a in np.linspace(0, 2 * pi, 49)[:-1]]; sweep(P, UP, BAND(.022 * h, r * .035), GOLD, .5, rad=lambda p: np.array([p[0] - cx, 0, p[2] - cz]) / np.hypot(p[0] - cx, p[2] - cz), closed=True)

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

def unit(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)
def rosette(c, N, r, tone=None, lobes=6):          # rounded petals over a beaded heart
    c, N = np.asarray(c, float), unit(N); A = unit(np.cross(N, [0, 1, 0] if abs(N[1]) < .9 else [1, 0, 0])); B_ = np.cross(N, A); n = lobes * 4 if r > .2 else lobes * 2
    def fn(u, v): a = u * 2 * pi; i = round(v * 5); k = [0, .20, .30, .55, .86, 1.0][i]; hh = [.36, .30, .12, .24, .20, 0][i]; rr = r * k * (1 - (.15 * (1 - abs(cos(lobes / 2 * a))) if i > 2 else 0)); return c + (A * cos(a) + B_ * sin(a)) * rr + N * r * hh
    grid(fn, n, 5, GOLD, tone, away=c - N * r * 3, closeu=True)

def take(mark):
    """cut everything built since mark = (len(V), len(FC)) out as a stand-alone part"""
    v, f = mark; o = (np.array(V[v:], float), [tuple(i - v for i in q) for q in FC[f:]], np.array(MID[v:], np.float32), np.array(TONE[v:], np.float32))
    del V[v:], FC[f:], MID[v:], TONE[v:]; return o
def ringp(c, A, B, r, n): return [np.asarray(c, float) + (np.asarray(A) * cos(t) + np.asarray(B) * sin(t)) * r for t in np.linspace(0, 2 * pi, n + 1)[:-1]]
