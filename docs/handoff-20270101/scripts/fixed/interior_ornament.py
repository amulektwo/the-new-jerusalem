# Shared ornament for marble-and-gold rooms, on top of interior_kit: entablature, panels, rails, ribs, doors, lamps.
import math, random
import numpy as np
import interior_kit as K
from interior_kit import *
nan = np.nan; Y = np.array([0, 1., 0])
COLS, BALS, CHAND, LAMPS = [], [], [], []           # instances: (x, y, z, sx, sy, sz, variant)
def nrm(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)
# ---------------------------------------------------------------- kit parts (unit pieces, instanced at run time)
CR, CH = .78, 14.25                                 # shaft radius and full height of the shared column
def kit_column():
    m = (len(V), len(FC)); column(0, 0, 0, CH, CR, ped=1.35, caph=1.85, seg=28)
    v, f, mid, tone = take(m); r = np.hypot(v[:, 0], v[:, 2]); sh = (mid == MARBLE) & (r < CR * 1.06) & (v[:, 1] > 1.35 + .75 * CR) & (v[:, 1] < CH - 1.80); mid[sh] = SHAFT; return v, f, mid, tone
def kit_baluster():
    m = (len(V), len(FC)); s = 1.3; lathe(0, 0, 0, [(r * s, y * s) for r, y in BAL], 10, MARBLE, .3); return take(m)

ENT = [(0, 0), (0, .30), (.07, .33), (.07, .66), (.16, .72), (.16, .82), (.04, .86), (.04, 1.62), (.14, 1.68), (.20, 1.78), (.55, 1.86), (.55, 2.06), (.66, 2.16), (.72, 2.34), (.72, 2.40)]
def entab(a, b, out, d, dent=True, plain=False):
    out = np.array(out, float); P = line(a, b, .9); sweep(P, out, ENT + [(-d, 2.40), (-d, 0)], MARBLE, .3, rad=Y); L = np.linalg.norm(np.subtract(b, a)); t = nrm(np.subtract(b, a)); a = np.array(a, float)
    for o, y, w, h in ((.17, .77, .05, .07), (.73, 2.36, .06, .07), (.06, .95, .04, .05), (.06, 1.54, .04, .05), (.56, 1.96, .03, .04)): sweep([p + out * o + Y * y for p in P], out, BAND(w, h), GOLD, rad=Y)
    n = int(L / .46)
    if dent:
        for i in range(n): p = a + t * (i + .5) * L / n + out * .30 + Y * 1.76; box(*p, *(np.abs(t) * .24 + np.abs(out) * .24 + Y * .17), GOLD if i % 2 else MARBLE, .5, seg=9)
    n = max(1, int(L / 1.25))
    for i in range(n):
        p = a + t * (i + .5) * L / n + out * .05 + Y * 1.245
        if plain: rosette(p, out, .33, lobes=8)
        elif i % 2: rosette(p, out, .26)
        else: palmette(p - Y * .26, out, t, .52, 5)
def leafp(c, U, W, N, ang, L, w, mid=GOLD, nu=2, nv=6, tone=.5):
    d = np.asarray(U) * sin(ang) + np.asarray(W) * cos(ang); s = np.asarray(U) * cos(ang) - np.asarray(W) * sin(ang); c = np.asarray(c, float); N = np.asarray(N, float)
    def fn(u, v): q = (u - .5) * 2; ww = w * sin(pi * min(1, .12 + .88 * v) ** .8) * (1 + .12 * sin(v * 20)); return c + d * L * v + s * q * ww + N * (L * .16 * sin(v * pi * .85) + .05 * L - .10 * w * q * q)
    grid(fn, nu, nv, mid, tone, away=c - N * L * 4)
def palmette(c, N, U, h, n=7, spread=1.25, mid=GOLD):
    for i in range(n): a = (i / (n - 1) - .5) * 2 * spread; leafp(c, U, Y, N, a, h * (1 - .28 * abs(a / spread)), h * .11, mid)
def scroll(c, U, W, N, r, turns, w, th, mir=1, mid=GOLD, n=26):
    U, W, N, c = [np.asarray(q, float) for q in (U, W, N, c)]; P = [c + (U * cos(t) * mir + W * sin(t)) * r * (1 - .86 * i / (n - 1)) for i, t in enumerate(np.linspace(0, turns * 2 * pi, n))]; sweep(P, N, BAND(w, th), mid, rad=lambda p: nrm(p - c))
def frame(q, N, w=.09, h=.07, mid=GOLD):
    for i in range(4):
        a, b = np.asarray(q[i], float), np.asarray(q[(i + 1) % 4], float)
        if i % 2 and np.linalg.norm(b - a) > 2 * w: u = (b - a) / np.linalg.norm(b - a); a, b = a + u * w / 2, b - u * w / 2
        sweep(line(a, b, 1.2), N, BAND(h, w), mid)
def panel(c, U, N, W, H, fill=SHAFT):
    c, U, N = [np.asarray(a, float) for a in (c, U, N)]; Q = lambda k, o: [c + U * a * (W / 2 - k) + Y * b * (H / 2 - k) + N * o for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    q = Q(.16, .025); nu, nv = max(1, round(W / .8)), max(1, round(H / .8)); grid(lambda u, v: c + U * (u - .5) * (W - .3) + Y * (v - .5) * (H - .3) + N * .025, nu, nv, fill, .5 + .3 * random.random(), away=c - N * 9)
    frame(Q(0, .02), N, .10, .09); frame(Q(.24, .035), N, .035, .05)
def rail(a, b, y=0, skip=(), posts=(), sc=1.3):
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; S = nrm(np.cross(d, Y)); H = .12 + .68 * sc
    sweep(line(a + Y * .06, b + Y * .06, 1.2), S, BAND(.36, .13), MARBLE, .3, rad=Y); sweep(line(a + Y * (H + .08), b + Y * (H + .08), 1.2), S, [(-.17, -.08), (.17, -.08), (.22, -.02), (.22, .05), (.15, .09), (-.15, .09), (-.22, .05), (-.22, -.02)], MARBLE, .3, rad=Y)
    for e in (-.225, .225): sweep(line(a + Y * (H + .095) + S * e, b + Y * (H + .095) + S * e, 2.4), S, BAND(.03, .06), GOLD, rad=Y)
    n = max(1, int(L / .37)); ph = np.linalg.norm(d[[0, 2]])
    for i in range(n):
        p = a + d * (i + .5) * L / n; BALS.append((p[0], p[1] + .12, p[2], 1, 1, 1, 0))
def finial(x, y, z, s=1.0, marble=False):
    lathe(x, y, z, [(.26 * s, 0), (.28 * s, .06 * s), (.12 * s, .14 * s), (.10 * s, .22 * s), (.26 * s, .34 * s), (.36 * s, .52 * s), (.34 * s, .70 * s), (.20 * s, .86 * s), (.08 * s, .94 * s), (.10 * s, 1.0 * s), (.05 * s, 1.12 * s), (0, 1.24 * s)], 16, GOLD)
def post(x, y, z, w=.62, h=1.22, fin=.62): box(x, y + h / 2, z, w, h, w, MARBLE, .4, seg=1); box(x, y + h + .05, z, w * 1.22, .10, w * 1.22, MARBLE, .4, seg=1); box(x, y + h - .10, z, w * 1.08, .05, w * 1.08, GOLD, seg=1); box(x, y + .08, z, w * 1.14, .16, w * 1.14, GREY, .4, seg=1); fin and finial(x, y + h + .10, z, fin)

def rib(c, U, a, h, w, S, ros=True, seg=26):
    c, U, S = [np.asarray(q, float) for q in (c, U, S)]; P = [c + U * a * cos(t) + Y * h * sin(t) for t in np.linspace(0, pi, seg)]; rd = lambda p: nrm(U * np.dot(p - c, U) / a ** 2 + Y * (p - c)[1] / h ** 2)
    sweep(P, S, [(-w, .10), (-w, -.20), (-w + .10, -.27), (w - .10, -.27), (w, -.20), (w, .10)], MARBLE, .3, rad=rd)
    for e in (-w + .12, w - .12): sweep(P, S, [(e - .04, -.24), (e + .04, -.24), (e + .04, -.31), (e - .04, -.31)], GOLD, rad=rd)
    if ros:
        for t in np.linspace(0, pi, 10)[1:-1]: p = c + U * a * cos(t) + Y * h * sin(t); rosette(p - rd(p) * .27, -rd(p), min(.34, w * .5))
def mould(a, b, out, k=2.0, gold=True):
    sweep(line(a, b, 1.2), out, mold(k), MARBLE, .3, rad=Y)
    if gold: sweep(line(np.add(a, np.array(out) * .175 * k + Y * .21 * k), np.add(b, np.array(out) * .175 * k + Y * .21 * k), 2.4), out, BAND(.04, .06), GOLD, rad=Y)
def deck(x0, x1, z0, z1, y, seg=.42, mid=MARBLE, tone=.62):
    nx, nz = math.ceil(abs(x1 - x0) / seg), math.ceil(abs(z1 - z0) / seg); grid(lambda u, v: (x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v), nx, nz, mid, tone, toward=(nan, y + 50, nan))
def inlay(x0, x1, z0, z1, y, mid, seg=1.0): deck(x0, x1, z0, z1, y + .012, seg, mid, .5)
def candelabrum(x, y, z, s=1.0):
    lathe(x, y, z, [(.42 * s, 0), (.44 * s, .07 * s), (.24 * s, .16 * s), (.10 * s, .30 * s), (.07 * s, .7 * s), (.14 * s, .85 * s), (.07 * s, 1.0 * s), (.055 * s, 2.1 * s), (.13 * s, 2.25 * s), (.05 * s, 2.4 * s), (.045 * s, 3.1 * s), (.13 * s, 3.2 * s), (.05 * s, 3.3 * s)], 16, GOLD); n = 8
    for k in range(n + 1):
        a = k * 2 * pi / n; r = .62 * s if k < n else 0; yy = 2.75 * s if k < n else 3.3 * s; px, pz = x + r * cos(a), z + r * sin(a); d = np.array([cos(a), 0, sin(a)])
        if k < n: sweep([np.array([x, y + 2.3 * s, z]) + d * r * t + Y * s * (.45 * t * t - .22 * sin(t * pi)) for t in np.linspace(0, 1, 9)], np.cross(d, Y), BAND(.05 * s, .05 * s), GOLD, rad=Y)
        lathe(px, y + yy, pz, [(.03 * s, 0), (.10 * s, .05 * s), (.10 * s, .08 * s), (.045 * s, .09 * s)], 10, GOLD); lathe(px, y + yy + .08 * s, pz, [(.04 * s, 0), (.04 * s, .30 * s), (0, .31 * s)], 8, FLAME, .1); lathe(px, y + yy + .39 * s, pz, [(.004, 0), (.045 * s, .06 * s), (.03 * s, .13 * s), (0, .20 * s)], 8, FLAME, .95)
    LAMPS.append(((x, y + 3.3 * s, z), 160 * s))

def bx(c, U, N, w, h, d, mid, tone=None, seg=.4): s = np.abs(U) * w + np.abs(N) * d + Y * h; box(*c, *s, mid, tone, seg=seg)
def door(c, U, N, w, h, d=.10):
    """closed pair of honey-marble doors with gilded panels in a white marble surround; c is the foot of the door on the wall plane"""
    c, U, N = [np.asarray(q, float) for q in (c, U, N)]
    for s in (-1, 1):
        m = c + U * s * w / 4; lw = w / 2 - .03; P = lambda a, y, k=0: m + U * a + Y * y + N * (d + k)
        grid(lambda u, v: P((u - .5) * lw, h * v), 5, max(4, round(h / .35)), SHAFT, .35, away=c - N * 9)
        R = lambda x, y0, y1, k: [P(-x, y0, k), P(x, y0, k), P(x, y1, k), P(-x, y1, k)]; x = lw / 2 - .16
        frame(R(lw / 2 - .05, .06, h - .06, .02), N, .06, .06)
        for q0, q1, kind in ((.06, .27, 0), (.31, .43, 1), (.47, .95, 2)):
            y0, y1 = h * q0, h * q1; frame(R(x, y0, y1, .03), N, .055, .07); frame(R(x - .10, y0 + .10, y1 - .10, .02), N, .022, .04); my = (y0 + y1) / 2
            if kind == 1: grid(lambda u, v: P((u - .5) * 2 * (x - .02), y0 + (y1 - y0) * v, .02), 3, 2, LAPIS, .5, away=c - N * 9); rosette(P(0, my, .03), N, min(.19, (y1 - y0) * .42))
            else:
                rosette(P(0, my, .02), N, .17); [palmette(P(0, my + q * ((y1 - y0) / 2 - .16), .02), N, U, -q * min(.42, (y1 - y0) * .24), 5) for q in (-1, 1)]
                if kind == 2: [scroll(P(e * x * .42, my + q * (y1 - y0) * .20, .02), U, Y * q, N, .15, 1.4, .05, .03, e) for q in (-1, 1) for e in (-1, 1)]
        g = P(-s * (lw / 2 - .13), h * .37, .10); sweep(ringp(g - Y * .09, U, Y, .10, 18), N, BAND(.025, .025), GOLD, rad=lambda p: nrm(p - g + Y * .09), closed=True); rosette(g - N * .03, N, .06)
        bx(c + U * s * (w / 2 + .20) + Y * h / 2 + N * .16, U, N, .40, h, .32, MARBLE, .4); frame([c + U * (s * (w / 2 + .20) + a) + Y * y + N * .33 for a, y in ((-.11, .5), (.11, .5), (.11, h - .25), (-.11, h - .25))], N, .03, .035)
        bx(c + U * s * (w / 2 + .20) + Y * .16 + N * .19, U, N, .48, .32, .38, GREY, .4); bx(c + U * s * (w / 2 + .20) + Y * (h - .08) + N * .19, U, N, .48, .10, .38, GOLD, .5)
    sweep([c + Y * y + N * (d + .03) for y in np.linspace(.04, h, 12)], U, BAND(.07, .07), GOLD, rad=N)
    bx(c + Y * (h + .26) + N * .17, U, N, w + .84, .52, .36, MARBLE, .4); mould(c - U * (w / 2 + .5) + Y * (h + .48) + N * .30, c + U * (w / 2 + .5) + Y * (h + .48) + N * .30, N, 1.4); n = 7
    for i in range(n): rosette(c + U * (i - (n - 1) / 2) * (w + .5) / n + Y * (h + .25) + N * .35, N, .13)
def flowers(x, y, z, s=1.0, n=26, seed=1):                   # white blossoms and leaves in a marble urn
    r = random.Random(seed); lathe(x, y, z, [(.17 * s, 0), (.17 * s, .05 * s), (.07 * s, .11 * s), (.06 * s, .17 * s), (.20 * s, .27 * s), (.29 * s, .40 * s), (.31 * s, .50 * s), (.35 * s, .54 * s), (.33 * s, .57 * s), (.24 * s, .52 * s)], 20, MARBLE, .3); c = np.array([x, y + .56 * s, z])
    for yy, q in ((.10, .085), (.525, .335)): sweep(ringp((x, y + yy * s, z), (1, 0, 0), (0, 0, 1), q * s, 20), Y, BAND(.025 * s, .025 * s), GOLD, rad=lambda p: nrm(p - np.array([x, p[1], z])), closed=True)
    for i in range(n):
        a = i * 2.39996; e = .12 + 1.25 * ((i + .5) / n) ** .8; d = np.array([sin(e) * cos(a), cos(e), sin(e) * sin(a)]); p = c + d * s * (.30 + .12 * r.random()) * np.array([1.25, 1.1, 1.25]); A = nrm(np.cross(d, (0.3, 1, .2))); B_ = np.cross(d, A); R = s * (.055 + .035 * r.random())
        grid(lambda u, v: p + (A * cos(u * 2 * pi) + B_ * sin(u * 2 * pi)) * R * v * (1 - .22 * abs(sin(2.5 * u * 2 * pi))) + d * R * .55 * v * v, 15, 2, FLAME, .60, away=p - d * s, closeu=True)
        for k in (0, 1): f = nrm(d + A * (.9 - 1.8 * k) + B_ * r.uniform(-.8, .8) - Y * .25); leafp(c + d * s * .20, nrm(np.cross(f, d)), f, d, 0, s * (.30 + .14 * r.random()), s * .045, FLAME, 2, 3, .75)
    return c
