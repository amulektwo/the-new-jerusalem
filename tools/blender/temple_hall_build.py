# Temple hall interior: one marble-and-gold hall that stands inside each of the twelve temples. Headless:
#   Blender -b --python tools/blender/temple_hall_build.py -- <work_dir> [preview|final|geo|reuse]
# Room coordinates, Y up: x runs across, +z is the open portal, floor at y = 0, the Tree stands at the centre. The page turns the room to each temple.
import bpy, bmesh, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import interior_kit as K
from interior_kit import *
from interior_ornament import *
A_ = sys.argv[sys.argv.index('--') + 1:]; OUT = A_[0]; MODE = A_[1] if len(A_) > 1 else 'final'; os.makedirs(OUT, exist_ok=True)
ORIGIN = np.array([0.0, 0.0, 0.0]); ex, ez = np.array([1., 0, 0]), np.array([0, 0, 1.])
HX, HZ, CX, EN = 19.6, 38.2, 15.5, 14.6                   # half width, half length, column line, entablature foot
CZ = [-36.6, -28.5, -19, -9.5, 0, 9.5, 19, 28.5, 36.6]; WZ = [-32.9, -23.75, -14.25, -4.75, 4.75, 14.25, 23.75, 32.9]
SP, VA, VH, R, ZR = 17.0, 14.9, 5.2, 12.0, 14.25          # vault springing, half width, rise; dome radius, half length of the crossing
HW, SL, WS = 2.7, 1.1, 9.3                                # side windows: half width, sill, springing
vy = lambda x: SP + VH * sqrt(max(0, 1 - (x / VA) ** 2))

def segs(ops, lo, hi, pad=.42):
    o = []; u = lo
    for c, w in sorted(ops): o.append((u, c - w - pad)); u = c + w + pad
    return [q for q in o + [(u, hi)] if q[1] - q[0] > .3]
def plinth(a, b, N, y=.42):
    a, b = np.array(a, float), np.array(b, float); sweep(line(a + Y * y / 2, b + Y * y / 2, 1.2), N, BAND(.28, y), GREY, .5, rad=Y); sweep(line(a + Y * (y + .03) + N * .06, b + Y * (y + .03) + N * .06, 2.4), N, BAND(.12, .06), GOLD, rad=Y)
    sweep(line(a + Y * (y + .20) + N * .02, b + Y * (y + .20) + N * .02, 1.6), N, BAND(.10, .22), LAPIS, .5, rad=Y); sweep(line(a + Y * (y + .34) + N * .04, b + Y * (y + .34) + N * .04, 2.4), N, BAND(.12, .05), GOLD, rad=Y)
def lace(M, hw, sp, y0, petals=8):                        # gilded tracery: slender mullions, crossing arcs and a wheel of petals
    N = nrm(np.array(M(0, 0, 1)) - np.array(M(0, 0, 0))); U = nrm(np.array(M(1, 0, 0)) - np.array(M(0, 0, 0))); m = hw * .37; g = hw / 2.0
    def cur(pts, w=.055, n=12): p = [np.array(M(*q, .02)) for q in pts]; sweep([(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t * t * p[2] for t in np.linspace(0, 1, n)], N, BAND(.06, w * g), GOLD)
    wy, wr = sp + hw * .30, hw * .42; c = np.array(M(0, wy, .02))
    for s in (-1, 1):
        sweep(line(M(s * m, y0, .02), M(s * m, sp - 2.0 * g, .02), 1.4), N, BAND(.08, .07 * g), GOLD); cur([(s * m, sp - 2.0 * g), (s * m, sp - .6 * g), (-s * hw * .10, wy - wr)]); cur([(s * m, sp - 2.0 * g), (s * m * 1.1, sp - .2), (s * hw * .97, sp + .1)]); cur([(s * hw, sp - 2.0 * g), (s * hw * .9, sp - .5 * g), (s * wr, wy)])
        for k in range(int((sp - 2.0 * g - y0) / (1.9 * g))): y = sp - (2.0 + 1.9 * k) * g; cur([(s * hw, y - 1.5 * g), (s * hw * .70, y - .7 * g), (s * m, y)]); cur([(s * m, y - 1.5 * g), (s * hw * .66, y - .7 * g), (s * hw, y)]); cur([(s * m, y - 1.5 * g), (0, y - .7 * g), (-s * m, y)]); rosette(M(s * m, y, .05), N, .11 * g)
    for r, w in ((wr, .07), (wr * .86, .03), (wr * .34, .04)): sweep(ringp(c, U, Y, r, 36), N, BAND(.06, w * g), GOLD, rad=lambda p: nrm(p - c), closed=True)
    for k in range(petals): a = k * 2 * pi / petals; d = U * cos(a) + Y * sin(a); t = -U * sin(a) + Y * cos(a); [sweep([c + d * wr * (.34 + .52 * q) + t * e * wr * (1.36 / petals) * sin(q * pi) for q in np.linspace(0, 1, 8)], N, BAND(.05, .028 * g), GOLD) for e in (-1, 1)]
    rosette(c + N * .03, N, wr * .28, lobes=8)
def urn(x, z, s=1.7, seed=1, y=0): post(x, y, z, .78, 1.0, 0); flowers(x, y + 1.10, z, s, 40, seed)
def niche(mp, u, z0, N, seed):                             # honey-marble niche with a vase, seen on the end walls
    w = 1.7; q = np.array(mp(u, 0), float); grid(lambda a, v: q + ex * w * sin((a - .5) * pi) + Y * (.02 + 8.7 * v) - N * (.14 + .60 * cos((a - .5) * pi)), 14, 20, SHAFT, .4, away=q - N * 9 + Y * 4); p = q - N * .02; urn(p[0], p[2] + N[2] * .1, 1.9, seed); palmette(q + Y * 6.9 - N * .62, N, ex, 1.35, 9, 1.45)

# ---------------------------------------------------------------- long walls: violet-blue windows between stone-inlaid piers
for s in (-1, 1):
    I = np.array([-s, 0, 0.]); mp = lambda u, y, s=s: (s * HX, y, u)
    wall(mp, I, -HZ, HZ, lambda u: EN + .3, [(z, HW, SL, WS, True) for z in WZ], base=0, du=.5, dv=.5, depth=.5, trim=2.2)
    for i, z in enumerate(WZ):
        K.glass(lambda u, y, s=s: (s * (HX + .42), y, u), z, HW, SL, WS, True, (.13 * i + (.5 if s > 0 else 0)) % 1); lace(lambda u, y, o, s=s, z=z: (s * (HX + .30 - o), y, z + u), HW, WS, SL)
        box(s * (HX + .12), SL - .06, z, .95, .14, 2 * HW + .7, MARBLE, .3, seg=.6); sweep(line((s * (HX - .37), SL - .04, z - HW - .35), (s * (HX - .37), SL - .04, z + HW + .35), 2), I, BAND(.05, .08), GOLD, rad=Y)
        rosette((s * (HX - .05), WS + HW + .72, z), I, .36, lobes=8); [scroll((s * (HX - .04), WS + HW + .70, z + q * .74), ez, Y, I, .30, 1.7, .10, .06, q) for q in (-1, 1)]
        urn(s * (HX - 1.05), z, 1.75, int(10 + i + 20 * (s > 0)))
    for z in CZ[1:-1]:                                     # tribe-stone panels behind the columns
        panel((s * (HX - .02), 6.4, z), ez, I, 1.7, 9.6, SHAFT); panel((s * (HX - .06), 6.4, z), ez, I, .95, 8.6, LAPIS); rosette((s * (HX - .10), 6.4, z), I, .30, lobes=8); [palmette((s * (HX - .10), 6.4 + q * 3.6, z), I, ez, -q * .9, 7) for q in (-1, 1)]; rosette((s * (HX - .05), 12.9, z), I, .42, lobes=8)
    plinth((s * (HX - .08), 0, -HZ), (s * (HX - .08), 0, HZ), I)
    entab((s * (HX - .10), EN, -HZ), (s * (HX - .10), EN, HZ), I, .35, plain=True)
    # colonnade, its entablature and the aisle ceiling
    entab((s * (CX - .90), EN, -HZ), (s * (CX - .90), EN, HZ), I, 1.8, plain=True); grid(lambda u, v, s=s: (s * (CX + .9 + (HX - CX - .9) * u), SP - .02, -HZ + 2 * HZ * v), 7, 120, PLASTER, .5, toward=(nan, 0, nan))
    for z in WZ:
        q = lambda k, y: [(s * (CX + 1.05 + k), y, z - 3.6 + k), (s * (HX - .95 - k), y, z - 3.6 + k), (s * (HX - .95 - k), y, z + 3.6 - k), (s * (CX + 1.05 + k), y, z + 3.6 - k)]; frame(q(0, SP - .06), -Y, .12, .08); frame(q(.22, SP - .05), -Y, .04, .05); rosette((s * (CX + HX) / 2, SP - .05, z), -Y, .55, lobes=8); [rosette((s * (CX + HX) / 2, SP - .05, z + e * 2.1), -Y, .30) for e in (-1, 1)]
    for z in CZ: COLS.append((s * CX, 0, z, .95, EN / CH, .95, 0)); sweep(line((s * (CX + .9), SP - .14, z), (s * HX, SP - .14, z), .9), ez, BAND(1.0, .30), MARBLE, .3, rad=Y)

# ---------------------------------------------------------------- end walls: the great window, and the open portal opposite
top = lambda u: vy(u) + .12 if abs(u) < VA else SP + .1
mpe = lambda u, y: (u, y, -HZ); GW, GS, GL = 5.0, 9.6, 1.6
wall(mpe, ez, -HX, HX, top, [(0, GW, GL, GS, True)] + [(q * 10.2, 1.7, .02, 6.8, True) for q in (-1, 1)], base=0, du=.45, dv=.45, depth=1.0, trim=2.6)
K.glass(lambda u, y: (u, y, -HZ - .72), 0, GW, GL, GS, True, .37); lace(lambda u, y, o: (u, y, -HZ - .58 + o), GW, GS, GL, 12); box(0, GL - .08, -HZ + .05, 2 * GW + 1.0, .2, 1.1, MARBLE, .3, seg=.6)
mpf = lambda u, y: (u, y, HZ); PW, PS = 5.5, 9.4
wall(mpf, -ez, -HX, HX, top, [(0, PW, 0, PS, True)] + [(q * 10.2, 1.7, .02, 6.8, True) for q in (-1, 1)], base=0, du=.45, dv=.45, depth=1.0, trim=2.6)
for z0, N, w0, sp0, m in ((-HZ, ez, GW, GS, mpe), (HZ, -ez, PW, PS, mpf)):
    for q in (-1, 1):
        niche(m, q * 10.2, z0, N, int(70 + q + z0)); panel((q * 7.25, 6.2, z0 + N[2] * .03), ex, N, .95, 8.0, LAPIS); panel((q * 12.9, 6.2, z0 + N[2] * .03), ex, N, .8, 8.0, LAPIS); panel((q * 10.2, 11.3, z0 + N[2] * .03), ex, N, 4.6, 2.2); rosette((q * 10.2, 11.3, z0 + N[2] * .08), N, .62, lobes=8); [scroll((q * 10.2 + e * 1.25, 11.3, z0 + N[2] * .08), ex, Y, N, .42, 1.8, .12, .07, e) for e in (-1, 1)]
        for u0, u1 in segs([(q * 10.2, 1.7)] + [(0, w0)], -HX, HX, .55):
            if q > 0: plinth((u0, 0, z0 + N[2] * .08), (u1, 0, z0 + N[2] * .08), N)
        entab((q * CX, EN, z0 + N[2] * .10), (q * HX, EN, z0 + N[2] * .10), N, .35, plain=True)
    P = [np.array([(VA - .5) * cos(t), SP + (VH - .5) * sin(t), z0 + N[2] * .06]) for t in np.linspace(.04, pi - .04, 50)]; c = np.array([0, SP - 3, z0]); sweep(P, N, BAND(.10, .16), GOLD, rad=lambda p: nrm((p - c) * [1, 1, 0]))
    cy = sp0 + w0 + .9; rosette((0, cy, z0 + N[2] * .08), N, .60, lobes=8); [leafp((0, cy, z0 + N[2] * .06), ex, Y, N, a, 2.6 - 1.0 * abs(abs(a) - .9), .24, nu=4, nv=9) for a in np.linspace(-1.7, 1.7, 11)]; [scroll((q * 3.6, cy + .5, z0 + N[2] * .06), ex, Y, N, .75, 2.0, .15, .09, q) for q in (-1, 1)]; [scroll((q * 5.6, cy + .1, z0 + N[2] * .06), ex, -Y, N, .5, 1.8, .12, .08, q) for q in (-1, 1)]

# ---------------------------------------------------------------- vault and crossing
VP = lambda t, z, o=0: np.array([(VA - o) * cos(t), SP + (VH - o) * sin(t), z]); VN = lambda t: -nrm([cos(t) / VA, sin(t) / VH, 0])
for s in (-1, 1): grid(lambda u, v: VP(pi * u, s * (ZR + (HZ - ZR) * v)), 48, 46, PLASTER, .5, toward=(0, SP + .4, nan))
rp_ = lambda a: R * cos(pi / 16) / cos(((a + pi / 16) % (pi / 8)) - pi / 16)      # sixteen-sided opening
AN = np.linspace(0, 2 * pi, 129)[:-1]
def cross(u, v):
    a = u * 2 * pi; c, s = cos(a), sin(a); r = rp_(a); k = min(1 / max(abs(c), 1e-6), 1 / max(abs(s), 1e-6)); t0, z0 = math.acos(np.clip(r * c / VA, -1, 1)), r * s; t1 = pi / 2 * (1 - np.clip(c * k, -1, 1)); z1 = ZR * np.clip(s * k, -1, 1); return VP(t0 + (t1 - t0) * v, z0 + (z1 - z0) * v)
grid(cross, 128, 12, PLASTER, .5, toward=(0, SP + .4, nan), closeu=True)
rim = [np.array([rp_(a) * cos(a), vy(rp_(a) * cos(a)), rp_(a) * sin(a)]) for a in AN]; out = lambda p: nrm(p * [1, 0, 1])
sweep([p - Y * .05 for p in rim], Y, [(-.30, -.10), (-.30, .42), (.05, .62), (.12, .62), (.12, -.10)], MARBLE, .3, rad=out, closed=True); sweep([p - Y * .34 + out(p) * .16 for p in rim], Y, BAND(.10, .16), GOLD, rad=out, closed=True); sweep([p - Y * .24 + out(p) * .52 for p in rim], Y, BAND(.08, .08), GOLD, rad=out, closed=True)
for z in (-28.5, -19, 19, 28.5): rib((0, SP, z), ex, VA, VH, .62, ez, True, 40)
for z in (-HZ + .4, HZ - .4, -ZR, ZR): rib((0, SP, z), ex, VA, VH, .40, ez, False, 40)
def vframe(z0, z1, t0, t1, off, w, h, mid=GOLD):
    q = [(z0, t0), (z1, t0), (z1, t1), (z0, t1)]; P = []
    for (a, b), (c, d) in zip(q, q[1:] + q[:1]): k = 4; P += [(a + (c - a) * i / k, b + (d - b) * i / k) for i in range(k)]
    pts = [VP(t, z) + VN(t) * off for z, t in P]; n = len(pts); S = np.array([np.cross(nrm(pts[(i + 1) % n] - pts[i - 1]), VN(P[i][1])) for i in range(n)]); look = {tuple(np.round(p, 5)): VN(t) for p, (z, t) in zip(pts, P)}; sweep(pts, S, BAND(w, h), mid, rad=lambda p: look[tuple(np.round(p, 5))], closed=True)
TB = np.linspace(.09, .91, 8) * pi
for s in (-1, 1):
    for a, b in ((19.75, 23.75), (23.75, 27.75), (29.25, 33.4), (33.4, 37.3), (14.8, 18.25)):
        for t0, t1 in zip(TB, TB[1:]):
            z0, z1 = s * (a + .14), s * (b - .14); tm = (t0 + t1) / 2; n = VN(tm); tg = np.cross(ez, n); c = VP(tm, (z0 + z1) / 2) + n * .02; g = .03
            vframe(z0, z1, t0 + g, t1 - g, .03, .20, .12, MARBLE); vframe(z0 + s * .05, z1 - s * .05, t0 + g + .006, t1 - g - .006, .08, .06, .06); vframe(z0 + s * .42, z1 - s * .42, t0 + g + .036, t1 - g - .036, .02, .05, .05); rosette(c, n, .52, lobes=8)
            for e in (-1, 1): leafp(c + ez * e * .50, tg, ez * e, n, 0, .75, .18); [scroll(c + ez * e * .62 + tg * q * .55, ez * e, tg * q, n, .26, 1.5, .07, .05) for q in (-1, 1)]
for sx in (-1, 1):                                        # the four corners beside the dome
    for sz in (-1, 1): x = sx * 11.2; t = math.acos(x / VA); c = VP(t, sz * 11.2) + VN(t) * .03; n = VN(t); rosette(c, n, .85, lobes=8); tg = nrm(np.cross(ez, n)); [leafp(c + (tg * cos(a) + ez * sin(a)) * .7, tg, ez, n, pi / 2 - a, 1.0, .22) for a in np.arange(8) * pi / 4]

# ---------------------------------------------------------------- drum with sixteen windows, dome and glowing crown
D0, D1, DH, OC = 23.2, 29.6, 9.4, 2.1; fw = R * math.tan(pi / 16)
for k in range(16):
    a = k * pi / 8; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); N = -d; A = R * cos(pi / 16) * d; Rf = R * cos(pi / 16); w_ = Rf * math.tan(pi / 16)
    m = lambda u, y, A=A, t=t: tuple(A + t * u + Y * y)
    grid(lambda u, v: (lambda p: p + Y * (lambda b: b + (D0 - b) * v)(vy(p[0])))(A + t * (u - .5) * 2 * w_), 8, 6, MARBLE, .3, away=A * 3 + Y * 22)
    hw = 1.25; vs = [];
    # facet wall with an arched opening
    us = np.concatenate([[-w_], hw * np.sin(np.linspace(-pi / 2, pi / 2, 13)), [w_]]); yb, ys = D0 + 1.0, D0 + 4.0
    for u0, u1 in zip(us, us[1:]):
        o_ = abs((u0 + u1) / 2) < hw; f = lambda u: ys + sqrt(max(0, hw * hw - u * u))
        for lo, hi in ([(lambda u: D0, lambda u: yb), (f, lambda u: D1)] if o_ else [(lambda u: D0, lambda u: D1)]):
            grid(lambda p, v: m(u0 + (u1 - u0) * p, lo(u0 + (u1 - u0) * p) + (hi(u0 + (u1 - u0) * p) - lo(u0 + (u1 - u0) * p)) * v), 1, 2 if o_ else 9, MARBLE, .31, away=A * 3 + Y * 26)
    arch = [(-hw, yb), (-hw, ys)] + [(-hw * cos(x), ys + hw * sin(x)) for x in np.linspace(0, pi, 17)[1:-1]] + [(hw, ys), (hw, yb)]; pts = [np.array(m(*q)) for q in arch] ; ctr = np.array(m(0, ys)); grid(lambda u, v: pts[round(u * (len(pts) - 1))] + d * .6 * v, len(pts) - 1, 1, MARBLE, .3, toward=ctr)
    dens = [pts[0]]; [dens.extend(line(p, q, .8)[1:]) for p, q in zip(pts, pts[1:])]; sweep(dens, N, BAND(.16, .26), MARBLE, .5, rad=lambda p: nrm(p - ctr - Y * min(0, p[1] - ctr[1]))); sweep([p + N * .08 for p in dens], N, BAND(.10, .08), GOLD, rad=lambda p: nrm(p - ctr - Y * min(0, p[1] - ctr[1])))
    K.glass(lambda u, y: tuple(np.array(m(u, y)) + d * .40), 0, hw, yb, ys, True, (k * .137) % 1)
    p = np.array([R * cos(a + pi / 16), 0, R * sin(a + pi / 16)]); e = nrm(p); lathe(p[0] * .985, D0 + .5, p[2] * .985, [(.34, 0), (.34, .3), (.24, .42), (.24, 4.7), (.32, 4.8), (.46, 5.3), (.46, 5.45)], 12, MARBLE, .4, sub=2); lathe(p[0] * .985, D0 + 5.0, p[2] * .985, [(.26, 0), (.32, .1), (.50, .5), (.50, .62)], 12, GOLD); lathe(p[0] * .985, D0 + .78, p[2] * .985, [(.36, 0), (.36, .12)], 12, GOLD)
    rosette(np.array(m(0, ys + hw + .52)) + N * .04, N, .27, lobes=8)
def ring(y, r, prof, mid, n=64): c = np.array([0, y, 0.]); sweep(ringp(c, ex, ez, r, n), Y, prof, mid, .3, rad=lambda p: nrm(p - c), closed=True)
RR = R * .985
for y, k in ((D0, 1.0), (D1 - .35, 1.25)):
    ring(y, RR, [(-.35 * k, .2), (-.35 * k, -.10 * k), (-.10 * k, -.22 * k), (.10 * k, -.50 * k), (.30 * k, -.62 * k), (.42 * k, -.62 * k), (.42 * k, .2)], MARBLE); ring(y + .36 * k, RR - .64 * k, BAND(.08, .08), GOLD); ring(y - .22 * k, RR - .20 * k, BAND(.10, .08), GOLD); ring(y - .62 * k, RR - .06, BAND(.26, .08), LAPIS); ring(y - .82 * k, RR - .08, BAND(.06, .10), GOLD)
def dp(a, q, o=0): r = OC + (R - .15 - OC) * cos(q * pi / 2) ** .92 if q < 1 else OC; return np.array([(r - o) * cos(a), D1 + DH * sin(q * pi / 2) - o * .6, (r - o) * sin(a)])
grid(lambda u, v: dp(u * 2 * pi, v), 96, 22, PLASTER, .5, toward=(0, D1, 0), closeu=True)
for k in range(16):
    a = (k + .5) * pi / 8; P = [dp(a, q, .06) for q in np.linspace(.0, .99, 20)]; t = np.array([-sin(a), 0, cos(a)]); sweep(P, t, [(-.24, .1), (-.24, -.12), (.24, -.12), (.24, .1)], MARBLE, .3, rad=lambda p: nrm(p - [0, D1 - 2, 0])); [sweep([p + t * e for p in P], t, BAND(.07, .34), GOLD, rad=lambda p: nrm(p - [0, D1 - 2, 0])) for e in (-.17, .17)]
    a = k * pi / 8; t = np.array([-sin(a), 0, cos(a)])
    for q, s_ in ((.13, .62), (.33, .52), (.52, .40), (.69, .28)): c = dp(a, q, .08); n = -nrm(c - [0, D1 - 2, 0]); up = nrm(np.cross(n, t)); up = up if up[1] > 0 else -up; rosette(c, n, s_, lobes=8); [leafp(c + up * e * s_ * .9, t, up * e, n, 0, s_ * 1.5, s_ * .30) for e in (-1, 1)]; [scroll(c + t * e * s_ * 1.5, t * e, up, n, s_ * .5, 1.5, .08, .05) for e in (-1, 1)]
ring(D1 + DH - .05, OC, [(-.2, .2), (-.2, -.2), (.25, -.35), (.25, .2)], GOLD, 48)
grid(lambda u, v: (OC * 1.05 * v * cos(u * 2 * pi), D1 + DH + .1 + .8 * (1 - v * v), OC * 1.05 * v * sin(u * 2 * pi)), 32, 4, FLAME, .95, toward=(0, 0, 0), closeu=True)

# ---------------------------------------------------------------- dais, garden ring round the Tree, floor lamps
def disc(r0, r1, y, mid, tone=.55, nr=6, n=96): grid(lambda u, v: ((r0 + (r1 - r0) * v) * cos(u * 2 * pi), y, (r0 + (r1 - r0) * v) * sin(u * 2 * pi)), n, nr, mid, tone, toward=(nan, y + 9, nan), closeu=True)
def riser(r, y0, y1): grid(lambda u, v: (r * cos(u * 2 * pi), y0 + (y1 - y0) * v, r * sin(u * 2 * pi)), 128, 1, MARBLE, .3, away=(0, nan, 0), closeu=True); ring(y1 - .03, r + .02, BAND(.05, .06), GOLD, 96)
riser(10.9, 0, .22); disc(10.2, 10.9, .22, MARBLE, .4, 2); riser(10.25, .22, .45); disc(4.4, 10.25, .45, MARBLE, .7, 14)
disc(8.35, 9.35, .462, LAPIS, .5, 2); [ring(.47, r, BAND(.02, w), GOLD, 96) for r, w in ((8.3, .10), (9.4, .10), (8.05, .04), (5.6, .08), (9.75, .04))]
for k in range(16):
    a = k * pi / 8; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); q = [d * 5.75 + Y * .466, d * 6.9 + t * .62 + Y * .466, d * 7.95 + Y * .466, d * 6.9 - t * .62 + Y * .466]; grid(lambda u, v: q[0] * (1 - u) * (1 - v) + q[1] * u * (1 - v) + q[2] * u * v + q[3] * (1 - u) * v, 3, 3, LAPIS if k % 2 else SHAFT, .4, toward=(nan, 9, nan)); frame([p + Y * .006 for p in q], Y, .06, .02)
lathe(0, .45, 0, [(4.62, 0), (4.62, .10), (4.50, .16), (4.34, .24), (4.30, .62), (4.40, .74), (4.58, .82), (4.62, .92), (4.56, 1.0), (4.02, 1.0), (4.02, .55)], 72, MARBLE, .4)
for y, r in ((.62, 4.52), (1.14, 4.36), (1.40, 4.63)): ring(y, r, BAND(.06, .06), GOLD, 72)
for k in range(12):
    a = k * pi / 6; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); c = d * 4.33 + Y * .88; grid(lambda u, v: c + (t * .60 * cos(u * 2 * pi) + Y * .17 * sin(u * 2 * pi)) * v + d * .06, 20, 2, LAPIS, .5, away=(0, nan, 0), closeu=True); sweep([c + d * .07 + t * .62 * cos(x) + Y * .19 * sin(x) for x in np.linspace(0, 2 * pi, 25)[:-1]], d, BAND(.05, .04), GOLD, rad=lambda p: nrm(p - c), closed=True); rosette(c + d * .07, d, .12, lobes=8)
rr = random.Random(5); disc(0, 4.05, .98, FLAME, .75, 5, 60)
for i in range(330):                                       # white blossoms with leaves
    a, r = rr.random() * 2 * pi, rr.uniform(3.0, 4.0); p = np.array([r * cos(a), 1.08 + .30 * rr.random(), r * sin(a)]); d = nrm(np.array([p[0] * .10 * rr.random(), 1, p[2] * .10]) + np.array([rr.uniform(-.5, .5), 0, rr.uniform(-.5, .5)])); A = nrm(np.cross(d, (.3, .1, 1))); B_ = np.cross(d, A); z_ = .11 + .07 * rr.random()
    grid(lambda u, v: p + (A * cos(u * 2 * pi) + B_ * sin(u * 2 * pi)) * z_ * v * (1 - .22 * abs(sin(2.5 * u * 2 * pi))) + d * z_ * .55 * v * v, 10, 2, FLAME, .60, away=p - d, closeu=True); f = nrm(d * .6 + A * rr.uniform(-1, 1) + B_ * rr.uniform(-1, 1)); leafp(p - d * .06, nrm(np.cross(f, d)), f, d, 0, .34, .07, FLAME, 2, 3, .75)
for sx in (-1, 1):
    for sz in (-1, 1): post(sx * 8.9, 0, sz * 12.6, .95, .55, 0); candelabrum(sx * 8.9, .65, sz * 12.6, 1.35)
for z, y, s in ((0, 18.9, 4.1), (19, 12.2, 2.9), (-19, 12.2, 2.9), (31.2, 12.2, 2.9), (-31.2, 12.2, 2.9)): CHAND.append((0, y, z, s)); LAMPS.append(((0, y - .3, z), 9000 if z == 0 else 4600))
if not BALS: rail((-4.4, GL, -HZ + .15), (4.4, GL, -HZ + .15), sc=.9)

# ---------------------------------------------------------------- light: warm sun through the west windows, blue sky through the rest
NAME, FLOOR_, PROBE_AT, SKY_E = 'temple', (19.7, -38.3, 39.2, .012, 1024, 2048), (0, 4.6, 17), 1.5
SUN_DEF = (((.66, -.52, -.26), (1, .80, .52), 7.5),)
WIN_DEF = [((s * (HX + .3), 6.2, z), (-s, -.12, 0), 4.6, 9.0, (.84, .84, 1.0), 420) for s in (-1, 1) for z in WZ] + [((0, 7.5, -HZ - .3), (0, -.05, 1), 8.5, 12, (.82, .82, 1.0), 900), ((0, 7, HZ + .8), (0, -.05, -1), 10, 13, (1, .95, .90), 1000), ((0, D1 + DH - .6, 0), (0, -1, 0), 3.6, 3.6, (1, .92, .80), 1600)]
def stay(): quad('g', ((-300, -300), (-300, 300), (300, 300), (300, -300)), -.25, st)
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'interior_bake.py')).read(), 'interior_bake.py', 'exec'))
