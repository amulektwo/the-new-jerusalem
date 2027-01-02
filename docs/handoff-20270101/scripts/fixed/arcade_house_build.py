# The Arcade House: design model of the exterior. Building coordinates: x across the front, y up, z outward (the street).
# Footprint 16.0 x 10.5 m, the same as today's arcade hall plan, so every one of its 55 sites fits. Porch 2.9 m deep.
import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]
import exterior_kit as K
from exterior_parts import *
GOLDLEAF, TILE, WOOD, JADE = 12, 13, 14, 15
HX, HZ, FL = 8.0, 5.25, .42                       # half width, half depth, floor
PW, PZ, CR = 5.9, 7.75, .40                       # porch half width, column line, column radius
COLX = (-5.45, -3.35, -1.75, 1.75, 3.35, 5.45)
LVL = int(os.environ.get('LVL', '2'))             # 2=master, 1=near (desktop <=120k), 0=near_lite (tablet <=45k)
def _Q(hi, mid, lo): return hi if LVL >= 2 else (mid if LVL == 1 else lo)
def clear(): [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]
# --- Exported symbols kept unchanged for sapphire_ext_build.py ---
def lit(cx, y0, spring, hw, z, **k):              # the room's own windows seen from the street: warm glass with a violet border
    arch_window(cx, y0, spring, hw, z, **k); q = .80; P = [(-hw * q, y0 + hw * (1 - q)), (hw * q, y0 + hw * (1 - q))] + [(hw * q * cos(t), spring + hw * q * sin(t)) for t in np.linspace(0, pi, 25)]
    c = (cx, (y0 + spring) / 2, z + .048); part([c] + [(cx + a, b, z + .048) for a, b in P], [(0, i + 1, (i + 1) % len(P) + 1) for i in range(len(P))], 16, .5, away=(nan, nan, z - 5)); sweep([(cx + a, b, z + .06) for a, b in P], (0, 0, 1), BAND(.05, .05), GOLD, .5, closed=True)
def balus(a, b, y, n=None, h=.86):                # roof balustrade
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; S = np.array([-d[2], 0, d[0]])
    for yy, w, t in ((y + .07, .30, .14), (y + h - .05, .30, .14)): sweep(line(a + [0, yy, 0], b + [0, yy, 0], 1.5), S, BAND(w, t), MARBLE, .35, rad=(0, 1, 0))
    sweep(line(a + [0, y + h + .035, 0], b + [0, y + h + .035, 0], 2), S, BAND(.12, .03), GOLD, .5, rad=(0, 1, 0)); m = n or int(L / .36)
    for i in range(m): p = a + d * (i + .5) * L / m; lathe(p[0], y + .13, p[2], [(r * 1.15, q * .92) for r, q in BAL], 8, MARBLE, .3)
def urn(x, y, z, k=1.0):                          # pearl globe in gold leaves, for posts and corners
    lathe(x, y, z, [(a * k, b * k) for a, b in ((.20, 0), (.22, .05), (.10, .12), (.08, .20), (.20, .30), (.30, .42), (.31, .50))], 14, GOLD, .5); lathe(x, y + .48 * k, z, [(.27 * k * sin(t) + .002, .27 * k * (1 - cos(t))) for t in np.linspace(.3, pi, 9)], 16, PEARL, .4)
    for i in range(6): a = i * pi / 3; grid(lambda u, v: (x + cos(a) * k * (.30 + .05 * v) - sin(a) * (u - .5) * .22 * k * (1 - v), y + k * (.42 + .30 * v), z + sin(a) * k * (.30 + .05 * v) + cos(a) * (u - .5) * .22 * k * (1 - v)), 2, 4, GOLD, .5, away=(x, y + .5 * k, z))
def post(x, y, z, w=.46, h=1.02): bx(x - w / 2, x + w / 2, y, y + h, z - w / 2, z + w / 2, MARBLE, .4); bx(x - w / 2 - .05, x + w / 2 + .05, y + h, y + h + .09, z - w / 2 - .05, z + w / 2 + .05, GOLD, .5); urn(x, y + h + .09, z, .95)
def coffers(x0, x1, z0, z1, y, nx, nz):           # porch ceiling, seen from below
    grid(lambda u, v: (x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v), 2, 2, MARBLE, .3, toward=(nan, -99, nan)); dx, dz = (x1 - x0) / nx, (z1 - z0) / nz
    for i in range(nx + 1): bx(x0 + i * dx - .07, x0 + i * dx + .07, y - .16, y, z0, z1, MARBLE, .4)
    for j in range(nz + 1): bx(x0, x1, y - .13, y, z0 + j * dz - .07, z0 + j * dz + .07, MARBLE, .4)
    for i in range(nx):
        for j in range(nz): c = (x0 + (i + .5) * dx, y - .02, z0 + (j + .5) * dz); rosette(c, (0, -1, 0), min(dx, dz) * .30); [bx(c[0] + s * (dx / 2 - .12) - .02, c[0] + s * (dx / 2 - .12) + .02, y - .07, y, c[2] - dz / 2 + .1, c[2] + dz / 2 - .1, GOLD, .5) for s in (-1, 1)]
def door(w, h, spring, z):                        # open-work gold doors under a fanlight
    hw = w / 2; arch_window(0, FL, spring, hw, z, .2, depth=.55, sill=False, lattice=False, mid=GLASS); zz = z + .10
    for s in (-1, 1):
        x0, x1 = (0.03, hw - .03) if s > 0 else (-hw + .03, -.03); xm = (x0 + x1) / 2; lw = x1 - x0
        bx(x0, x1, FL, spring, zz - .05, zz + .02, GOLD, .5, seg=.5)
        for a, b in ((.25, 1.35), (1.55, spring - FL - .25)):
            frame(xm, FL + (a + b) / 2, zz + .03, lw - .26, b - a, .06, .05); frame(xm, FL + (a + b) / 2, zz + .03, lw - .50, b - a - .22, .03, .04)
            if b - a > 1.5:
                part([(xm + p * (lw / 2 - .30), FL + q, zz + .035) for p, q in ((-1, a + .2), (1, a + .2), (1, b - .2), (-1, b - .2))], [(0, 1, 2, 3)], GLASS, .3, away=(nan, nan, z - 9)); ym = FL + (a + b) / 2
                small(lambda: (vine(0, -(b - a) / .42 * .36, (b - a) / .42 * .36, 0, .55, waves=1.5), palm(0, -(b - a) / .42 * .40, .05, 1.2, n=7), palm(0, (b - a) / .42 * .40, .05, 1.2, n=7, up=-1), rosette((0, 0, .1), (0, 0, 1), .5)), xm, ym, zz + .06, .42)
            else: small(lambda: (rosette((0, 0, 0), (0, 0, 1), .62), palm(0, -.95, 0, .8, n=5), palm(0, .95, 0, .8, n=5, up=-1)), xm, FL + (a + b) / 2, zz + .05, .42)
        lathe(s * .16, FL + 1.38, zz + .10, [(0, -.07), (.055, -.05), (.06, 0), (.055, .05), (0, .07)], 10, GOLD, .5)
    bx(-hw, hw, spring - .06, spring + .10, z, z + .22, GOLD, .5)
    for t in np.linspace(0, pi, 9)[1:-1]: sweep(line((hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz), (hw * .97 * cos(t), spring + hw * .97 * sin(t), zz), .5), (0, 0, 1), BAND(.07, .05), GOLD, .5)
    sweep([(hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz) for t in np.linspace(0, pi, 13)], (0, 0, 1), BAND(.08, .06), GOLD, .5); small(lambda: palm(0, 0, 0, 1.2, n=9), 0, spring + .12, zz + .04, .42)

# --- Arcade-only watertight solid helpers (zero Sapphire impact, clean native LODs) ---
def _bx(x0, x1, y0, y1, z0, z1, m, tone=.4, seg=None, skip=''):
    s_ = seg if (seg is not None and LVL >= 2) else _Q(seg or .45, 4.0, 9.0)
    box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, m, tone, seg=s_, skip=skip)

def _box(cx, cy, cz, sx, sy, sz, mid, tone=None, seg=None, skip=''):
    s_ = seg if (seg is not None and LVL >= 2) else _Q(seg or .45, 4.0, 9.0)
    box(cx, cy, cz, sx, sy, sz, mid, tone, seg=s_, skip=skip)

def _line(a, b, seg=0.35):
    return line(a, b, seg if LVL >= 2 else max(seg, _Q(seg, 4.0, 9.0)))

def _hmold(x0, x1, y, z, k, mid=GOLD, s=1, h=1):
    pr = mold(k, h) if LVL >= 1 else [(-.10 * k, 0), (.04 * k, 0), (.17 * k, .24 * k * h), (-.10 * k, .24 * k * h)]
    sweep(_line((x0, y, z), (x1, y, z), 1.0), (0, 0, s), pr, mid, .4, rad=(0, 1, 0))

def _frame(cx, cy, z, w, h, t=.12, d=.12, s=1, mid=GOLD):
    q = [np.array([cx + a * w / 2, cy + b * h / 2, z]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for i in range(4):
        a, b = q[i], q[(i + 1) % 4]; m = (a + b) / 2; e = np.abs(b - a); sy = e[1] - t if i % 2 else e[1] + t
        if sy > .005: _box(m[0], m[1], z, e[0] + t, sy, d * 2, mid, .5, seg=9.0)

def _lathe(cx, y0, cz, prof, seg, mid, tone=None, sub=1, close_bot=True, close_top=True):
    pr = list(prof)
    if close_bot and pr[0][0] > 1e-4: pr = [(0.0, pr[0][1])] + pr
    if close_top and pr[-1][0] > 1e-4: pr = pr + [(0.0, pr[-1][1])]
    s_ = max(4, seg if LVL >= 2 else (round(seg * .48) if LVL == 1 else round(seg * .30)))
    lathe(cx, y0, cz, pr, s_, mid, tone, sub=sub if LVL >= 2 else 1)

def _grid_shell(fn, nu, nv, thick, mid, tone=None, toward=None, away=None):
    """Extrude an open parametric grid uniformly along mean front normal into a watertight 3D shell."""
    P = np.array([[fn(i / nu, j / nv) for j in range(nv + 1)] for i in range(nu + 1)], float)
    fs_f = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]
    Pf = P.reshape(-1, 3)
    mid_q = fs_f[len(fs_f) // 2]
    p0, p1, p2, p3 = Pf[mid_q[0]], Pf[mid_q[1]], Pf[mid_q[2]], Pf[mid_q[3]]
    n_mid = np.cross(p2 - p0, p3 - p1)
    flip = False
    if toward is not None or away is not None:
        t = np.asarray(toward if toward is not None else away, float); s = 1 if toward is not None else -1
        c_mid = (p0 + p1 + p2 + p3) * 0.25
        q = np.where(np.isnan(t), c_mid, t)
        if s * np.dot(n_mid, q - c_mid) < 0: flip = True
    if flip: fs_f = [f[::-1] for f in fs_f]
    VN = np.zeros_like(Pf)
    for a, b, c, d in fs_f:
        n = np.cross(Pf[c] - Pf[a], Pf[d] - Pf[b])
        for k in (a, b, c, d): VN[k] += n
    dm = VN.sum(axis=0); dln = float(np.linalg.norm(dm))
    D_ext = (dm / dln) if dln > 1e-12 else np.array([0.0, 0.0, 1.0])
    Qb = Pf - D_ext[None, :] * thick
    nv_tot = len(Pf)
    vs = np.vstack([Pf, Qb])
    fs = list(fs_f) + [tuple(k + nv_tot for k in f[::-1]) for f in fs_f]
    def stitch(edge_idx):
        for a, b in zip(edge_idx, edge_idx[1:]):
            fs.append((b, a, a + nv_tot, b + nv_tot) if not flip else (a, b, b + nv_tot, a + nv_tot))
    stitch([i * (nv + 1) + 0 for i in range(nu + 1)])
    stitch([nu * (nv + 1) + j for j in range(nv + 1)])
    stitch([i * (nv + 1) + nv for i in range(nu, -1, -1)])
    stitch([0 * (nv + 1) + j for j in range(nv, -1, -1)])
    part(vs, fs, mid, tone, keep=True)

def _rosette(c, N, r, tone=None):
    c = np.asarray(c, float); N = np.asarray(N, float); N = N / np.linalg.norm(N)
    A = np.cross(N, [0, 1, 0] if abs(N[1]) < .9 else [1, 0, 0]); A /= np.linalg.norm(A); B = np.cross(N, A)
    seg = _Q(16, 6, 4)
    rings = [(0.0, .34), (.28, .26), (.36, .10), (.75, .20), (1.0, 0.0), (0.0, -.04)] if LVL >= 2 else ([(0.0, .32), (.60, .18), (1.0, 0.0), (0.0, -.04)] if LVL == 1 else [(0.0, .30), (1.0, 0.0), (0.0, -.04)])
    def pt(a, k, hh):
        rr = r * k * (1 + (.18 * cos(8 * a) if (LVL >= 2 and k > .6) else 0))
        return c + (A * cos(a) + B * sin(a)) * rr + N * r * hh
    vs = [pt(i / seg * 2 * pi, k, hh) for i in range(seg) for k, hh in rings]
    m = len(rings)
    fs = [(i * m + j, ((i + 1) % seg) * m + j, ((i + 1) % seg) * m + j + 1, i * m + j + 1) for i in range(seg) for j in range(m - 1)]
    part(vs, fs, GOLD, tone)

def _palm(cx, y, z, h, s=1, up=1, n=9, mid=GOLD, tilt=0.0):
    th = max(0.018, min(0.032, h * 0.035))
    nn = n if LVL >= 2 else (min(n, 5) if LVL == 1 else min(n, 3))
    nu, nv = _Q((2, 4), (1, 1), (1, 1))
    for k in range(nn):
        a = (k / max(1, nn - 1) - .5) * 2.35 + tilt; L = h * (1 - .30 * abs(k / max(1, nn - 1) - .5) * 2); w = h * .085 * _Q(1.0, 1.25, 1.45)
        if LVL <= 1:
            # Closed 6-vertex diamond frond (8 tris, 0 open edges, immune to clip/recess inversion)
            sa, ca = sin(a), cos(a); p0 = np.array([cx + sa * L * .10, y + up * ca * L * .10, z + s * h * .02])
            p2 = np.array([cx + sa * L, y + up * ca * L, z + s * h * .03])
            pm = np.array([cx + sa * L * .55, y + up * ca * L * .55, z + s * h * .06])
            side = np.array([ca * w, -up * sa * w, 0.0]); n_ = np.array([0.0, 0.0, float(s)])
            part([p0, pm + side, p2, pm - side, pm + n_ * (h * .055), pm - n_ * (h * .035)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)], mid, .5)
            continue
        def fr(u, v, a=a, L=L, w=w):
            t = (u - .5) * 2; ww = w * sin(pi * min(1, .12 + .88 * v)) ** .7 + .004; aa = a * (1 + .22 * v); r = L * (.10 + .90 * v)
            return (cx + sin(aa) * r + cos(aa) * t * ww, y + up * (cos(aa) * r - sin(aa) * t * ww), z + s * h * (.02 + .10 * sin(pi * min(1, v * .9 + .1)) * (1 - .55 * t * t)))
        _grid_shell(fr, nu, nv, th, mid, .5, away=(nan, nan, z - s * 5))
    _rosette((cx, y + up * h * .06, z), (0, 0, s), h * .15)

def _leaf(c, ang, L, s=1, mid=GOLD):
    th = max(0.012, L * 0.035)
    nu, nv = _Q((2, 4), (1, 2), (1, 1))
    def f(u, v): t = (u - .5) * 2; w = L * .24 * sin(pi * (.06 + .94 * v)); return (c[0] + cos(ang) * v * L - sin(ang) * t * w, c[1] + sin(ang) * v * L + cos(ang) * t * w, c[2] + s * (.03 + .10 * L * sin(pi * v) * (1 - .6 * abs(t))))
    _grid_shell(f, nu, nv, th, mid, .5, away=(nan, nan, c[2] - s * 5))

def _scroll(cx, cy, z, r, side, turns=1.35, a0=-pi / 2, th=.10, dep=.16, mid=GOLD, s=1, n=26):
    nn = _Q(n, 10, 6)
    pts = [(cx + side * rr * cos(a), cy + rr * sin(a), z) for a, rr in ((a0 + 2 * pi * turns * t, r * (1 - .74 * t)) for t in np.linspace(0, 1, nn))]
    sweep(pts, (0, 0, 1), BAND(dep, th), mid, .5)
    if LVL >= 1: c = pts[-1]; lathe_z(c[0], c[1], z, r * .17, dep * .8, mid)

def _vine(cx, y0, y1, z, amp, s=1, waves=2.0, flip=1):
    ns = _Q(46, 18, 10)
    P = [(cx + flip * amp * sin((y - y0) / (y1 - y0) * waves * 2 * pi), y, z + s * .06) for y in np.linspace(y0, y1, ns)]
    sweep(P, (0, 0, 1), BAND(.10, .10), GOLD, .5)
    st = _Q(3, 3, 4)
    for i in range(2, ns - 1, st): d = np.array(P[i + 1]) - np.array(P[i - 1]); a = math.atan2(d[1], d[0]); _leaf(P[i], a + .85, .62, s); _leaf(P[i], a - .85, .62, s)

def _frieze(x0, x1, y, z, h, n, arcade=False, s=1):
    n = n if LVL >= 1 else max(2, round(n * .45))
    p = (x1 - x0) / n; _box((x0 + x1) / 2, y + h / 2, z, x1 - x0, h, .16, GOLD if arcade else MARBLE, .5, seg=.9)
    for e in (y, y + h): _box((x0 + x1) / 2, e, z + s * .06, x1 - x0, .16, .34, GOLD, .5, seg=1.3)
    na = _Q(11, 5, 4)
    for i in range(n):
        c = x0 + (i + .5) * p
        if arcade:
            R_ = p * .40; ys = y + h * .52; sweep([(c + R_ * cos(t), ys + R_ * sin(t), z + s * .12) for t in np.linspace(0, pi, na)], (0, 0, 1), BAND(.26, .10), GOLD, .5)
            _box(c + p / 2 if i < n - 1 else x1 - .07, y + h * .27, z + s * .14, .16, h * .54, .30, GOLD, .5, seg=1.2)
        if i % 2 == 0 or arcade: _palm(c, y + h * .16, z + s * .10, h * (.62 if arcade else .72), s, n=7)
        else: _rosette((c, y + h / 2, z + s * .08), (0, 0, s), h * .30)

def _frieze_s(x0, x1, y, z, h, n, arcade=False):
    q = h / (2.3 if arcade else 1.55); xm = (x0 + x1) / 2; place(lambda: _frieze((x0 - xm) / q, (x1 - xm) / q, 0, 0, h / q, n, arcade), (xm, y, z), 0, q)

def _jewel(cx, cy, z, w, h, d, tone, s=1):
    if LVL <= 1:
        a, b = w / 2, h / 2
        r0 = [(cx + x, cy + y, z) for x, y in ((-a, -b), (a, -b), (a, b), (-a, b))]
        r1 = [(cx + x * .70, cy + y * .70, z + s * d) for x, y in ((-a, -b), (a, -b), (a, b), (-a, b))]
        part(r0 + r1, [(4, 5, 6, 7), (3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], GEM, tone); return
    def ring(k, zz):
        a, b = w / 2 * k, h / 2 * (1 - (1 - k) * w / h * .8); c = min(a, b) * .34
        return [(cx + x, cy + y, z + s * zz) for x, y in ((-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c))]
    vs = ring(1, 0) + ring(1, d * .30) + ring(.86, d * .72) + ring(.62, d)
    fs = [tuple(range(24, 32)), tuple(range(7, -1, -1))]
    for k in range(3):
        for i in range(8): j = (i + 1) % 8; fs.append((k * 8 + i, k * 8 + j, k * 8 + 8 + j, k * 8 + 8 + i))
    part(vs, fs, GEM, tone)

def _jewels(x0, x1, z, n, y0, rows=4, pitch=.40, off=0):
    if LVL == 1:
        n = max(6, round(n * .82))
    elif LVL == 0:
        n = max(3, round(n * .48))
        rows = 2; pitch = (4 * pitch) / 2.0
    q = pitch / 1.72; _box((x0 + x1) / 2, y0 + rows * pitch / 2, z + .0, x1 - x0, rows * pitch, .06, GOLD, .5, seg=.5); p = (x1 - x0) / n
    for r in range(rows + 1): _box((x0 + x1) / 2, y0 + r * pitch, z + .32 * q, x1 - x0, .24 * q, .72 * q, GOLD, .5, seg=.6)
    for r in range(rows):
        sh = .5 * (r % 2); y = y0 + (r + .5) * pitch; m = n + (1 if sh else 0)
        for i in range(m):
            a, b = max(x0, x0 + (i - sh) * p), min(x1, x0 + (i + 1 - sh) * p); _jewel((a + b) / 2, y, z + .01, b - a - .24 * q, pitch - .36 * q, .62 * q, gem_tone(i + (r + 2) * 9 + off))
            _box(b if i < m - 1 else x1 - .015, y, z + .24 * q, .18 * q, pitch, .52 * q, GOLD, .5, seg=.8)

def _base(x0, x1, z, n, off=0, ends=0.0):
    _bx(x0 - ends, x1 + ends, 0, .10, z - .3, z + .30, GREY); _bx(x0 - ends, x1 + ends, .10, Y0, z - .3, z + .25, GOLD, .5)
    _jewels(x0, x1, z, n, Y0, 4, RISE, off); _bx(x0 - ends, x1 + ends, YS + .04, YS + .24, z - .3, z + .22, MARBLE, .4); _hmold(x0 - ends, x1 + ends, YS + .24, z, 1.25, GOLD, h=.6)

def _pilaster(x, z, y0=2.75, y1=8.62, w=.52):
    _bx(x - w / 2, x + w / 2, y0, y1, z, z + .13, MARBLE, .7); small(lambda: _frame(0, 0, 0, w / .42 * .62, (y1 - y0 - .4) / .42, .07, .05), x, (y0 + y1) / 2, z + .13, .42)
    for yy, up in ((y0 + .3, 1), (y1 - .3, -1)): small(lambda up=up: _palm(0, 0, 0, 1.5, n=7, up=up), x, yy, z + .14, .42)
    small(lambda: _rosette((0, 0, 0), (0, 0, 1), .42), x, (y0 + y1) / 2, z + .14, .42)

def _capital(cx, y, cz, r, h):
    big = r > .2
    if not big and LVL <= 1:
        # Crisp watertight flared bell + marble abacus for small high-roof pavilion & drum columns (saves ~25k tris, zero visible change)
        _lathe(cx, y, cz, [(r * .98, 0), (r * 1.12, .08 * h), (r * .96, .16 * h), (r * 1.15, .55 * h), (r * 1.48, .88 * h)], 12 if LVL == 1 else 8, GOLD)
        w = r * 1.50; _bx(cx - w, cx + w, y + .88 * h, y + h, cz - w, cz + w, MARBLE, .2, seg=9.0); return
    lu, lv, sp = _Q((6, 9, 24) if big else (4, 5, 12), (2, 2, 8), (1, 1, 6))
    _lathe(cx, y, cz, [(r * .98, 0), (r * 1.10, .03 * h), (r * 1.10, .07 * h), (r * .96, .10 * h), (r * .95, .45 * h), (r * 1.12, .75 * h), (r * 1.35, .88 * h)], 24 if big else 12, GOLD)
    l_th = max(0.012, r * 0.08)
    tiers = [(8, .46, .42, 0), (8, .72, .40, pi / 8)] if LVL >= 2 else ([(6, .46, .48, 0), (6, .72, .46, pi / 6)] if LVL == 1 else [(6, .58, .50, 0)])
    for tier, (n, hh, w, off) in enumerate(tiers):
        for k in range(n):
            a = off + k * 2 * pi / n
            def leaf(u, v, a=a, hh=hh, w=w, tier=tier):
                s = (u - .5) * 2; tip = 1.0 - 0.45 * max(0.0, (v - 0.85) / 0.15)
                ww = r * w * (1 - .55 * v ** 3) * (1 + .20 * sin(v * 22)) * tip
                rr = r * (1.0 + .10 * v + .06 * tier + (1.5 * max(0, v - .62) ** 1.6) * 1.1) - .06 * r * s * s + .04 * r * (1 - abs(s)) ** 4
                yy = .08 * h + hh * h * (v if v < .82 else .82 + (v - .82) * .12); t = s * ww
                return (cx + rr * cos(a) - t * sin(a), y + yy, cz + rr * sin(a) + t * cos(a))
            _grid_shell(leaf, lu, lv, l_th, GOLD, .5, away=(cx, nan, cz))
    if LVL >= 1:
        for k in range(4):
            a = pi / 4 + k * pi / 2; d = np.array([cos(a), 0, sin(a)]); S = np.array([-sin(a), 0, cos(a)]); c = np.array([cx, y + .80 * h, cz]) + d * r * 1.36
            pts = [c + (d * cos(t) + np.array([0, 1, 0]) * sin(t)) * r * (.29 - .16 * i / max(1, sp - 1)) for i, t in enumerate(np.linspace(pi * .9, -pi * 2.0, sp))]
            sweep(pts, S, BAND(r * .24, r * .06), GOLD, rad=lambda p, c=c: (p - c) / (np.linalg.norm(p - c) + 1e-9))
    ab_seg = _Q(48 if big else 24, 16, 8)
    def ab(u, v):
        a = u * 2 * pi; q = ((a + pi / 4) % (pi / 2)) - pi / 4; rr = r * (1.42 + .42 * abs(q / (pi / 4)) ** 2.4) * [0.0, .95, 1, .97, 1.05, 0][round(v * 5)]
        return (cx + rr * cos(a), y + h * [.88, .88, .92, .95, 1.0, 1.0][round(v * 5)], cz + rr * sin(a))
    grid(ab, ab_seg, 5 if LVL >= 1 else 3, MARBLE, .2, closeu=True)
    if LVL >= 2:
        for k in range(4):
            a = k * pi / 2; _lathe(cx + cos(a) * r * 1.42, y + .90 * h, cz + sin(a) * r * 1.42, [(0, 0), (r * .13, .02 * h), (r * .17, .06 * h), (r * .10, .11 * h), (0, .12 * h)], 8, GOLD)

def _col_shaft(cx, cz, y0, y1, r, caph=None, seg=32):
    caph = caph or r * 2.5; t = random.random(); big = r > .2
    _lathe(cx, y0, cz, [(r * 1.36, 0), (r * 1.36, .10 * r), (0.001 + r * 1.36, .22 * r)], seg, MARBLE, t)
    tor = [(r * 1.20, 0), (r * 1.34, .08 * r), (r * 1.36, .17 * r), (r * 1.28, .27 * r), (r * 1.10, .32 * r), (r * 1.08, .42 * r), (r * 1.18, .47 * r), (r * 1.20, .54 * r), (r * 1.12, .60 * r), (r * 1.02, .64 * r)] if (LVL >= 2 or (LVL == 1 and big)) else [(r * 1.20, 0), (r * 1.36, .20 * r), (r * 1.14, .45 * r), (r * 1.02, .64 * r)]
    _lathe(cx, y0 + .2 * r, cz, tor, seg, GOLD)
    H = y1 - caph - y0 - .8 * r
    sh = [(r * 1.04, 0), (r, .06), (r, H * .33), (r * .96, H * .66), (r * .87, H - .02), (r * .87, H)] if LVL >= 2 else [(r * 1.02, 0), (r * .96, H * .5), (r * .87, H)]
    _lathe(cx, y0 + .8 * r, cz, sh, seg, MARBLE, t, sub=5)
    if LVL >= 1 or big: _lathe(cx, y1 - caph - .05, cz, [(r * .87, 0), (r * .97, .015), (r * .97, .04), (r * .87, .055)], seg, GOLD)
    _capital(cx, y1 - caph, cz, r * .88, caph)

def _column(cx, cz, y0, y1, r, ped=0.0, caph=None, seg=32):
    if not ped: return _col_shaft(cx, cz, y0, y1, r, caph=caph, seg=seg)
    w = r * 2.9; t = .45
    _box(cx, y0 + .07, cz, w * 1.14, .14, w * 1.14, GREY, .4); _box(cx, y0 + .17, cz, w * 1.06, .06, w * 1.06, GOLD)
    _box(cx, y0 + ped / 2 + .06, cz, w * .94, ped - .24, w * .94, MARBLE, t); _box(cx, y0 + ped - .05, cz, w * 1.08, .10, w * 1.08, MARBLE, t)
    if LVL >= 1:
        for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
            H, W = ped - .42, w * .66; c = np.array([cx + (s * w * .47 if ax == 0 else 0), y0 + ped / 2 + .05, cz + (s * w * .47 if ax else 0)])
            U = np.array([0, 0, 1.]) if ax == 0 else np.array([1., 0, 0]); N = np.array([s, 0, 0.]) if ax == 0 else np.array([0, 0, 1. * s])
            q = [c + U * a * W / 2 + np.array([0, b * H / 2, 0]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            for i in range(4):
                a_, b_ = q[i], q[(i + 1) % 4]
                if i % 2: d_ = b_ - a_; d_ = d_ / np.linalg.norm(d_); a_, b_ = a_ + d_ * .016, b_ - d_ * .016
                sweep(_line(a_, b_, .3), N, BAND(.03, .03), GOLD)
    _col_shaft(cx, cz, y0 + ped, y1, r, caph=caph, seg=seg)

def _dome_on(x, y, z, r, h, ribs, w, seg):
    nr = _Q(14, 8, 4)
    pr = [(r * cos(t), h * sin(t)) for t in np.linspace(0, pi / 2 - .06, nr)] + [(0.0, h)]
    _lathe(x, y, z, pr, seg, PEARL, .4)
    rb = ribs if LVL >= 1 else max(4, ribs // 2)
    for k in range(rb): a = k * 2 * pi / rb; sweep([(x + q * 1.008 * cos(a), y + p * 1.008, z + q * 1.008 * sin(a)) for q, p in pr[:-1]], (-sin(a), 0, cos(a)), BAND(w * 1.7, w), GOLD, .5)

def _finial(x, y, z, k):
    pr = [(.62, -.15), (.70, .05), (.40, .30), (.26, .62), (.50, .95), (.50, 1.20), (.18, 1.5), (.11, 2.4), (.24, 2.6), (.09, 2.85), (0, 5.0)] if LVL >= 1 else [(.62, -.15), (.70, .15), (.30, .62), (.50, 1.10), (.14, 2.3), (0, 5.0)]
    _lathe(x, y, z, [(a * k, b * k) for a, b in pr], 14, GOLD, .5)

def _lantern(x, y, z, k=1.0):
    _lathe(x, y, z, [(a * k, b * k) for a, b in [(0, -.42), (.07, -.36), (.05, -.30), (.20, -.24), (.25, -.19)]], 16, GOLD, .5)
    _lathe(x, y, z, [(.17 * k, -.20 * k), (.22 * k, .22 * k)], 12, LAMP, .5)
    ns = _Q(8, 8, 4)
    for q in range(ns): a = q * 2 * pi / ns; sweep([(x + .18 * k * cos(a), y - .23 * k, z + .18 * k * sin(a)), (x + .21 * k * cos(a), y + .25 * k, z + .21 * k * sin(a))], (-sin(a), 0, cos(a)), BAND(.03 * k, .03 * k), GOLD, .5)
    _lathe(x, y, z, [(a * k, b * k) for a, b in [(.27, .19), (.29, .24), (.20, .34), (.10, .46), (.05, .50), (.07, .56), (0, .66)]], 16, GOLD, .5)

def _arch_window(cx, y0, spring, hw, z, tone=.5, depth=.34, sill=True, lattice=True, mid=GLASS):
    na = _Q(25, 13, 7)
    A = np.linspace(0, pi, na); P = [(-hw, y0), (hw, y0)] + [(hw * cos(t), spring + hw * sin(t)) for t in A]
    c = (cx, (y0 + spring) / 2 + hw * .3, z + .035); n = len(P)
    vf = [c] + [(cx + a, b, z + .035) for a, b in P]; vb = [(c[0], c[1], z + .010)] + [(cx + a, b, z + .010) for a, b in P]
    m = n + 1
    fs = [(0, i + 1, (i + 1) % n + 1) for i in range(n)] + [(m, m + (i + 1) % n + 1, m + i + 1) for i in range(n)] + [(i + 1, m + i + 1, m + (i + 1) % n + 1, (i + 1) % n + 1) for i in range(n)]
    part(vf + vb, fs, mid, tone)
    nj = _Q(8, 3, 2)
    jamb = [(cx - hw, y, z) for y in np.linspace(y0, spring, nj)[:-1]] + [(cx - hw * cos(t), spring + hw * sin(t), z) for t in A] + [(cx + hw, y, z) for y in np.linspace(spring, y0, nj)[1:]]
    rad = lambda p: (lambda d: d / (np.linalg.norm(d) + 1e-9))(np.array([p[0] - cx, max(0, p[1] - spring), 0]))
    jpr = [(-.02, 0), (depth * .82, 0), (depth, .05), (depth, .15), (depth * .78, .19), (depth * .70, .27), (depth * .45, .34), (-.02, .34)] if LVL >= 1 else [(-.02, 0), (depth, 0), (depth, .34), (-.02, .34)]
    sweep(jamb, (0, 0, 1), jpr, MARBLE, .3, rad=rad)
    sweep(jamb, (0, 0, 1), [(depth * .1, -.045), (depth * .45, -.045), (depth * .45, -.004), (depth * .1, -.004)], GOLD, .5, rad=rad)
    if LVL >= 1: sweep(jamb, (0, 0, 1), [(depth * .72, .20), (depth * .90, .20), (depth * .90, .25), (depth * .72, .25)], GOLD, .5, rad=rad)
    zz = z + .078; T = lambda a, b, dz=0.0: sweep(_line((cx + a[0], a[1], zz + dz), (cx + b[0], b[1], zz + dz), .5), (0, 0, 1), BAND(.048, .045), GOLD, .5)
    if lattice:
        for s in (-1, 1): T((s * hw * .36, y0), (s * hw * .36, spring), 0.0)
        n = max(2, round((spring - y0) / (hw * .95))); st = (spring - y0) / n
        for i in range(n + 1): T((-hw, y0 + i * st), (hw, y0 + i * st), .004)
        if LVL >= 1:
            for i in range(n):
                y = y0 + (i + .5) * st; q = [(0, y - st * .5), (hw * .36, y), (0, y + st * .5), (-hw * .36, y)]
                for j in range(4): T(q[j], q[(j + 1) % 4], .008 if j % 2 == 0 else .012)
                for s in (-1, 1): T((s * hw * .36, y - st * .5), (s * hw, y), .008 if s > 0 else .012); T((s * hw, y), (s * hw * .36, y + st * .5), .012 if s > 0 else .008)
        for r in ((.36, .68) if LVL >= 1 else (.60,)): sweep([(cx + hw * r * cos(t), spring + hw * r * sin(t), zz + .016) for t in np.linspace(0, pi, _Q(17, 9, 5))], (0, 0, 1), BAND(.048, .045), GOLD, .5)
        for t in np.linspace(0, pi, _Q(7, 7, 4))[1:-1]: T((hw * .36 * cos(t), spring + hw * .36 * sin(t)), (hw * cos(t), spring + hw * sin(t)), .020)
        _rosette((cx, spring, zz + .024), (0, 0, 1), hw * .16)
    ky = spring + hw + .17; part([(cx + a * w, ky + b, z + d) for b, w, d in ((-.24, .13, depth + .06), (.26, .21, depth + .10)) for a in (-1, 1)] + [(cx + a * w, ky + b, z) for b, w in ((-.24, .13), (.26, .21)) for a in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (2, 3, 7, 6), (0, 4, 5, 1)], GOLD, .5)
    if sill: _bx(cx - hw - .42, cx + hw + .42, y0 - .20, y0, z - .02, z + depth + .12, MARBLE, .5); _hmold(cx - hw - .40, cx + hw + .40, y0 - .28, z + .02, .55, GOLD, h=.8)

def _lit(cx, y0, spring, hw, z, **k):
    _arch_window(cx, y0, spring, hw, z, **k); q = .80; na = _Q(25, 13, 7)
    P = [(-hw * q, y0 + hw * (1 - q)), (hw * q, y0 + hw * (1 - q))] + [(hw * q * cos(t), spring + hw * q * sin(t)) for t in np.linspace(0, pi, na)]
    c = (cx, (y0 + spring) / 2, z + .046); n = len(P)
    vf = [c] + [(cx + a, b, z + .046) for a, b in P]; vb = [(c[0], c[1], z + .038)] + [(cx + a, b, z + .038) for a, b in P]
    m = n + 1
    fs = [(0, i + 1, (i + 1) % n + 1) for i in range(n)] + [(m, m + (i + 1) % n + 1, m + i + 1) for i in range(n)] + [(i + 1, m + i + 1, m + (i + 1) % n + 1, (i + 1) % n + 1) for i in range(n)]
    part(vf + vb, fs, 16, .5)
    sweep([(cx + a, b, z + .056) for a, b in P], (0, 0, 1), BAND(.024, .05), GOLD, .5, closed=True)

def _balus(a, b, y, n=None, h=.86):
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; S = np.array([-d[2], 0, d[0]])
    for yy, w, t in ((y + .07, .30, .14), (y + h - .05, .30, .14)): sweep(_line(a + [0, yy, 0], b + [0, yy, 0], 1.5), S, BAND(w, t), MARBLE, .35, rad=(0, 1, 0))
    sweep(_line(a + [0, y + h + .042, 0], b + [0, y + h + .042, 0], 2), S, BAND(.12, .032), GOLD, .5, rad=(0, 1, 0))
    m = n or int(L / .36)
    if LVL == 0: m = max(4, round(m * .48))
    qs = (h - .14) / .68
    bpr = BAL if LVL >= 2 else ([(.055, 0), (.035, .10), (.064, .24), (.028, .48), (.05, .68)] if LVL == 1 else [(.055, 0), (.064, .30), (.05, .68)])
    for i in range(m): p = a + d * (i + .5) * L / m; _lathe(p[0], y + .11, p[2], [(r * 1.15, q * qs) for r, q in bpr], 8, MARBLE, .3)

def _urn(x, y, z, k=1.0):
    _lathe(x, y, z, [(a * k, b * k) for a, b in ((.20, 0), (.22, .05), (.10, .12), (.08, .20), (.20, .30), (.30, .42), (.31, .50), (.27, .48), (.08, .44), (0, .44))], 14, GOLD, .5)
    _lathe(x, y + .42 * k, z, [(.27 * k * sin(t) + .002, .27 * k * (1 - cos(t))) for t in np.linspace(0.0, pi, _Q(10, 7, 5))], 16, PEARL, .4)
    nu, nv = _Q((2, 4), (1, 2), (1, 1))
    for i in range(6):
        a = i * pi / 3
        _grid_shell(lambda u, v, a=a: (x + cos(a) * k * (.24 + .04 * v) - sin(a) * (u - .5) * .22 * k * (1 - v), y + k * (.42 + .30 * v), z + sin(a) * k * (.24 + .04 * v) + cos(a) * (u - .5) * .22 * k * (1 - v)), nu, nv, .016 * k, GOLD, .5, away=(x, y + .5 * k, z))

def _post(x, y, z, w=.46, h=1.02): _bx(x - w / 2, x + w / 2, y, y + h, z - w / 2, z + w / 2, MARBLE, .4); _bx(x - w / 2 - .05, x + w / 2 + .05, y + h, y + h + .09, z - w / 2 - .05, z + w / 2 + .05, GOLD, .5); _urn(x, y + h + .08, z, .95)

def _coffers(x0, x1, z0, z1, y, nx, nz):
    _bx(x0, x1, y, y + .12, z0, z1, MARBLE, .3, seg=4.0); dx, dz = (x1 - x0) / nx, (z1 - z0) / nz
    for i in range(nx + 1): _bx(x0 + i * dx - .07, x0 + i * dx + .07, y - .16, y, z0, z1, MARBLE, .4)
    for j in range(nz + 1): _bx(x0, x1, y - .13, y, z0 + j * dz - .07, z0 + j * dz + .07, MARBLE, .4)
    for i in range(nx):
        for j in range(nz): c = (x0 + (i + .5) * dx, y - .02, z0 + (j + .5) * dz); _rosette(c, (0, -1, 0), min(dx, dz) * .30); [_bx(c[0] + s * (dx / 2 - .12) - .02, c[0] + s * (dx / 2 - .12) + .02, y - .07, y, c[2] - dz / 2 + .1, c[2] + dz / 2 - .1, GOLD, .5) for s in (-1, 1)]

def _diamond(cx, cy, z, r, s=1):
    rings_d = ((1, .13), (.72, .09), (.42, .09)) if LVL >= 1 else ((1, .13), (.52, .09))
    for k, w in rings_d:
        q = [np.array([cx + a * r * k, cy + b * r * k, z]) for a, b in ((0, -1), (1, 0), (0, 1), (-1, 0))]
        for i in range(4):
            dz = .012 if i % 2 else 0.0
            sweep(_line(q[i] + [0, 0, dz], q[(i + 1) % 4] + [0, 0, dz], 1.2), (0, 0, 1), BAND(.22, w), GOLD, .5)
    if LVL >= 1:
        for i in range(4): a = i * pi / 2; _rosette((cx + r * .72 * cos(a + pi / 4) * .74, cy + r * .72 * sin(a + pi / 4) * .74, z), (0, 0, s), r * .13)

def _panel(x, z, w, y0=2.95, y1=8.45, big=True):
    h = y1 - y0; q = .42; ym = (y0 + y1) / 2
    def f():
        W, H = w / q, h / q; _frame(0, 0, 0, W, H, .16, .14)
        if LVL >= 1: _frame(0, 0, 0, W - .7, H - .7, .07, .08)
        _diamond(0, 0, .03, min(2.3, W * .27))
        if LVL >= 1:
            for a in (-1, 1):
                for b in (-1, 1): _palm(a * (W / 2 - 1.15), b * (H / 2 - 1.3), .005 if a < 0 else .032, 1.7, up=-b, n=7, tilt=-a * .75)
        for b in (-1, 1): _rosette((0, b * (H / 2 - 1.55), .055), (0, 0, 1), .5)
    small(f, x, ym, z, q)

def _door(w, h, spring, z):
    hw = w / 2; _arch_window(0, FL, spring, hw, z, .2, depth=.55, sill=False, lattice=False, mid=GLASS); zz = z + .10
    for s in (-1, 1):
        x0, x1 = (0.03, hw - .03) if s > 0 else (-hw + .03, -.03); xm = (x0 + x1) / 2; lw = x1 - x0
        _bx(x0, x1, FL, spring, zz - .05, zz + .02, GOLD, .5, seg=.5)
        for a, b in ((.25, 1.35), (1.55, spring - FL - .25)):
            _frame(xm, FL + (a + b) / 2, zz + .03, lw - .26, b - a, .06, .05); _frame(xm, FL + (a + b) / 2, zz + .03, lw - .50, b - a - .22, .03, .04)
            if b - a > 1.5:
                _bx(xm - (lw / 2 - .30), xm + (lw / 2 - .30), FL + a + .2, FL + b - .2, zz + .022, zz + .036, GLASS, .3, seg=2.0); ym = FL + (a + b) / 2
                small(lambda: (_vine(0, -(b - a) / .42 * .36, (b - a) / .42 * .36, 0, .55, waves=1.5), _palm(0, -(b - a) / .42 * .40, .02, 1.2, n=7), _palm(0, (b - a) / .42 * .40, .02, 1.2, n=7, up=-1), _rosette((0, 0, .05), (0, 0, 1), .5)), xm, ym, zz + .036, .42)
            else: small(lambda: (_rosette((0, 0, 0), (0, 0, 1), .62), _palm(0, -.95, 0, .8, n=5), _palm(0, .95, 0, .8, n=5, up=-1)), xm, FL + (a + b) / 2, zz + .022, .42)
        _lathe(s * .16, FL + 1.38, zz + .10, [(0, -.07), (.055, -.05), (.06, 0), (.055, .05), (0, .07)], 10, GOLD, .5)
    _bx(-hw, hw, spring - .06, spring + .10, z, z + .22, GOLD, .5)
    for t in np.linspace(0, pi, 9)[1:-1]: sweep(_line((hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz), (hw * .97 * cos(t), spring + hw * .97 * sin(t), zz), .5), (0, 0, 1), BAND(.05, .05), GOLD, .5)
    sweep([(hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz + .008) for t in np.linspace(0, pi, _Q(13, 9, 7))], (0, 0, 1), BAND(.06, .06), GOLD, .5); small(lambda: _palm(0, 0, 0, 1.2, n=9), 0, spring + .12, zz + .035, .42)

def _crown(x0, x1, z, n, ends=0.0, merl=True):
    _frieze_s(x0, x1, 8.72, z + .03, .86, n, True); _bx(x0 - ends, x1 + ends, 9.66, 10.08, z - .3, z + .20, MARBLE); m = max(4, int((x1 - x0) / (.30 if LVL >= 1 else .78)))
    for i in range(m): c = x0 + (i + .5) * (x1 - x0) / m; _bx(c - .075, c + .075, 9.90, 10.08, z, z + .30, GOLD, .5, seg=1)
    _bx(x0 - ends, x1 + ends, 10.06, 10.20, z - .3, z + .38, GOLD, .5); _bx(x0 - ends, x1 + ends, 10.20, 10.52, z - .35, z + .30, MARBLE)
    if merl: merlon_row(x0, x1, 10.52, z + .02, max(3, round((x1 - x0) / 1.02)))

def _ped(HW=7.65, PB=0.0, PA=2.81):
    """Watertight pediment: closed tympanum slab + clean apex-mitered raking cornice bars (0 overlap, 0 gap)."""
    z = 0.0
    t_f = [(-HW + .3, PB, z), (HW - .3, PB, z), (0.0, PA - .15, z)]
    t_b = [(-HW + .3, PB, z - .35), (HW - .3, PB, z - .35), (0.0, PA - .15, z - .35)]
    part(t_f + t_b, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], MARBLE, .25)
    L = math.hypot(HW, PA - PB)
    for s in (-1, 1):
        A, B = (s * HW, PB), (0, PA); nrm = np.array([s * (PA - PB) / L, HW / L, 0])
        for idx_b, (d0, d1, z1, m, zb) in enumerate(((-.10, .10, z + .28, MARBLE, z - .45), (.08, .17, z + .36, GOLD, z - .12), (.15, .36, z + .46, MARBLE, z - .26), (.34, .44, z + .56, GOLD, z - .10), (-.18, -.08, z + .18, GOLD, z - .14))):
            pA = np.array([A[0] + s * idx_b * 0.002, A[1], 0.0])
            rA = [pA + nrm * d0 + [0, 0, zb], pA + nrm * d1 + [0, 0, zb], pA + nrm * d1 + [0, 0, z1], pA + nrm * d0 + [0, 0, z1]]
            # Exact vertical miter plane at x = 0 so left and right raking cornices meet flush with zero overlap
            y0_m, y1_m = PA + d0 * L / HW, PA + d1 * L / HW
            rB = [np.array([0.0, y0_m, zb]), np.array([0.0, y1_m, zb]), np.array([0.0, y1_m, z1]), np.array([0.0, y0_m, z1])]
            vs = rA + rB
            fs = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0), (4, 5, 6, 7)]
            part(vs, fs, m, .4)
        nd = _Q(24, 14, 8)
        for i in range(nd): t = (i + .5) / nd; c = np.array([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]) - nrm[:2] * .16; _bx(c[0] - .06, c[0] + .06, c[1] - .07, c[1] + .05, z, z + .24, GOLD, .5, seg=1)
        sc_list = ((2.05, .72, .62), (3.45, .58, .46), (4.60, .42, .32), (5.45, .30, .22)) if LVL >= 1 else ((2.30, .70, .66), (4.25, .45, .42))
        for i, (x, y, r) in enumerate(sc_list):
            small(lambda: (_scroll(0, 0, .02, 1, s, turns=1.45, a0=pi if s > 0 else 0, th=.14, dep=.22), _leaf((s * .7, .75, .02), pi / 2 - s * .7, 1.0), _leaf((s * .2, -.95, .02), 0 if s > 0 else pi, 1.1)), s * x, PB + y, z, r)
            small(lambda: _palm(0, 0, 0, 1.0, n=7), s * (x + r * 1.05), PB + .06, z + .01, r * 1.1)
    c = PB + 1.18; nr = _Q(32, 16, 8)
    for k in range(nr): a = k * 2 * pi / nr; r1 = .98 if k % 2 else .78; _leaf((.30 * cos(a), c + .30 * sin(a), z + .008), a, r1 - .30)
    sweep([(1.06 * cos(t), c + 1.06 * sin(t), z + .014) for t in np.linspace(0, 2 * pi, _Q(41, 21, 13))[:-1]], (0, 0, 1), BAND(.14, .07), GOLD, .5, closed=True); _rosette((0, c, z + .018), (0, 0, 1), .36)

def _foliage(x, y, z, rx, ry, n, white):
    _lathe(x, y - ry * .92, z, [(rx * .92 * sin(t), ry * .92 * (1 - cos(t))) for t in np.linspace(.02, pi - .02, _Q(10, 9, 8))], 24, LEAF, .1)
    g = random.Random(int(x * 91 + z * 37))
    n3 = max(14, int(n * _Q(0.72, 0.24, 0.08)))
    rk = _Q(1.0, 1.30, 1.75)
    for i in range(n3):
        u, a = 1 - 2 * (i + .5) / n3, i * 2.39996; q = sqrt(1 - u * u); d = np.array([q * cos(a), u, q * sin(a)]); c = np.array([x, y, z]) + d * np.array([rx, ry, rx]) * .86; w = g.random() < white and u > -.4
        t = np.cross(d, [g.uniform(-1, 1), g.uniform(-1, 1), .3]); t /= np.linalg.norm(t); b = np.cross(d, t); r = (.062 if w else g.uniform(.09, .14)) * rk
        # Strictly convex octahedron centered on shell surface (reaches 7.5 cm inside & 5.5 cm outside -> 0 inversion, 0 float)
        p0, p1, p2, p3 = c - t * r, c + b * r * .55, c + t * r, c - b * r * .55
        n_ = np.cross(p1 - p0, p2 - p0); n_ /= np.linalg.norm(n_) + 1e-12
        if np.dot(n_, d) < 0: n_ = -n_
        part([p0, p1, p2, p3, c + n_ * .055, c - n_ * .075], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)], BLOOM if w else LEAF, g.uniform(.2, .95))

def side_wall():
    w = HZ; _bx(-w + .03, w - .03, 0, 10.49, -.9, 0, MARBLE, .45); _base(-w, w, 0, 24, 3, ends=.05); _crown(-w + .02, w - .02, 0, 10, ends=.02, merl=False)
    _lit(0, 2.75, 6.0, 1.25, 0, tone=.3, depth=.34); small(lambda: (_palm(0, 0, 0, 1.9, n=9), _scroll(1.9, .25, 0, .6, 1, th=.10, dep=.12), _scroll(-1.9, .25, 0, .6, -1, th=.10, dep=.12)), 0, 7.72, .01, .42); [_panel(x, 0, 2.5) for x in (-3.3, 3.3)]
    for x in (-4.92, -1.65, 1.65, 4.92): _pilaster(x, 0)
def back_wall():
    w = HX; _bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .5); _base(-w, w, 0, 36, 7, ends=.05); _crown(-w, w, 0, 15, ends=.05, merl=False)
    for x, hw, sp in ((0, 1.30, 5.37), (-4.55, 1.0, 5.12), (4.55, 1.0, 5.12)): _lit(x, 2.75, sp, hw, 0, tone=.3 + .05 * x, depth=.30); small(lambda: (_palm(0, 0, 0, 1.7, n=9), _scroll(1.7, .25, 0, .55, 1, th=.10, dep=.12), _scroll(-1.7, .25, 0, .55, -1, th=.10, dep=.12)), x, sp + hw + .45, .01, .42)
    for x in (-2.35, 2.35, -6.55, 6.55): _panel(x, 0, 1.2)
    for x in (-7.62, -3.2, -1.6, 1.6, 3.2, 7.62): _pilaster(x, 0)
def front_wall():
    w = HX; _bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .4); b0 = (len(K.V), len(K.FC)); _base(2.0, w, 0, 14, 5, ends=.05); _panel(6.72, 0, 1.45); _lit(4.40, 2.7, 5.9, 1.05, 0, tone=.35, depth=.30)
    small(lambda: (_palm(0, 0, 0, 1.7, n=9), _scroll(1.7, .25, 0, .55, 1, th=.10, dep=.12), _scroll(-1.7, .25, 0, .55, -1, th=.10, dep=.12)), 4.40, 7.3, .01, .42)
    for x in (7.70, 5.72, 2.75): _pilaster(x, 0, y0=2.3 if x < 3 else 2.75, w=.44)
    _crown(PW + .2, w, 0, 2, ends=.05, merl=False); mirror_x(*b0)
    _door(3.1, 0, 3.55, .02)
    _bx(-1.75, 1.75, 5.72, 5.94, 0, 1.05, MARBLE, .4); _hmold(-1.72, 1.72, 5.58, .85, .7); [small(lambda: _scroll(0, 0, 0, .8, 1, turns=1.5, th=.16, dep=.9), x, 5.52, .20, .42) for x in (-1.35, 1.35)]
    _balus((-1.7, 0, .95), (1.7, 0, .95), 5.93, 9, .80); [_bx(s * 1.68 - .11, s * 1.68 + .11, 5.93, 6.84, .84, 1.06, MARBLE, .4) for s in (-1, 1)]; _lit(0, 5.96, 7.35, .72, .01, tone=.1, depth=.26, sill=False)
def porch():
    zc = PZ; y1 = 8.72
    for k in range(3): _bx(-PW - .55, PW + .55, k * .14, (k + 1) * .14, HZ, zc + .78 - k * .30 + .30, MARBLE if k else GREY, .3 + .1 * k, seg=.8)
    sweep(_line((-PW - .5, FL + .008, zc + .47), (PW + .5, FL + .008, zc + .47), 2), (0, 1, 0), BAND(.02, .05), GOLD, .5)
    for x in COLX: _column(x, zc, FL, y1, CR, ped=.62, caph=1.05, seg=28)
    for x in (-5.45, 5.45): _column(x, HZ + .42, FL, y1, CR * .9, ped=.62, caph=1.05, seg=20)
    for z0, yaw, x0, x1, n in ((zc + .48, 0, -PW - .05, PW + .05, 11),): place(lambda: _crown(x0, x1, 0, n, ends=.05, merl=False), (0, 0, z0), yaw)
    for s in (-1, 1): place(lambda: _crown(-1.46, 1.46, 0, 3, ends=.02, merl=False), (s * (PW + .05), 0, HZ + 1.49), s * pi / 2)
    _bx(-PW - .05, PW + .05, 8.60, 8.74, zc - .48, zc + .5, MARBLE, .4)
    _bx(-PW + .1, PW - .1, 10.38, 10.50, HZ + .05, zc + .30, MARBLE, .4, seg=4.0)
    _coffers(-PW + .1, PW - .1, HZ + .05, zc - .46, 8.70, 7, 2); [_lantern(x, 7.5, HZ + 1.45, 1.35) for x in (-4.3, 0, 4.3)]; [sweep([(x, 8.7, HZ + 1.45), (x, 8.30, HZ + 1.45)], (1, 0, 0), BAND(.03, .03), GOLD, .5) for x in (-4.3, 0, 4.3)]
    place(lambda: _ped(7.65, 0, 2.81), (0, 10.52, zc + .30), 0, (PW + .35) / 7.65)
RW, RY, RH = PW + .30, 10.50, 2.36
def roof(cut_z=None, with_porch=True):
    _bx(-HX + .03, HX - .03, 10.44, 10.49, -HZ + .03, HZ - .03, GREY, .4, seg=1.0)
    z0, z1 = -HZ - .03, (cut_z if cut_z is not None else PZ + .26)
    g_f = [(-RW + .02, RY - .01, z1), (RW - .02, RY - .01, z1), (0.0, RY + RH + .02, z1)]
    g_b = [(-RW + .02, RY - .01, z0), (RW - .02, RY - .01, z0), (0.0, RY + RH + .02, z0)]
    part(g_f + g_b, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], MARBLE, .4)
    for s in (-1, 1):
        n = _Q(14, 10, 6)
        for i in range(n):
            a, b = i / n, (i + 1) / n; P = lambda t, lift: (s * RW * (1 - t), RY + RH * t + lift)
            (xa, ya), (xb, yb) = P(a, .10), P(b + .012, .05)
            q0 = [(xa, ya, z0), (xb, yb, z0), (xb, yb - .06, z0), (xa, ya - .06, z0)]
            q1 = [(xa, ya, z1), (xb, yb, z1), (xb, yb - .06, z1), (xa, ya - .06, z1)]
            part(q0 + q1, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0), (4, 5, 6, 7)], TILE, (i * .37) % 1)
        m = _Q(18, 12, 9); zr0, zr1 = z0 + .16, z1 - .14
        for j in range(m + 1): z = zr0 + (zr1 - zr0) * j / m; sweep(_line((s * RW, RY + .12, z), (s * .10, RY + RH + .10, z), 1.6), (0, 0, 1), BAND(.07, .07), GOLD if j % 3 == 0 else TILE, .5, rad=(s * RH / 6.6, RW / 6.6, 0))
        sweep(_line((s * (RW + .02), RY + .07, z0), (s * (RW + .02), RY + .07, z1), 1.5), (1, 0, 0), BAND(.16, .12), GOLD, .5, rad=(0, 1, 0))
    sweep(_line((0, RY + RH + .12, z0 - .05), (0, RY + RH + .12, z1), 1.0), (1, 0, 0), BAND(.26, .16), GOLD, .5, rad=(0, 1, 0))
    place(lambda: _ped(7.65, 0, 2.81), (0, RY, -HZ - .05), pi, (PW + .35) / 7.65)
    for s in (-1, 1):
        _balus((s * (HX - .15), 0, -HZ + 1.55), (s * (HX - .15), 0, HZ - 1.55), 10.48)
        for q in (-1, 1): place(lambda: pavilion(), (s * (HX - .80), 10.48, q * (HZ - .80)))
        _post(s * (HX - .15), 10.48, 0)
    lantern_tower()
    if with_porch:
        place(lambda: small(lambda: _palm(0, 0, 0, 2.0, n=9), 0, 0, 0, .6), (0, RY + RH + .30, PZ + .15)); [_urn(s * (PW + .1), 10.90, PZ + .25, 1.15) for s in (-1, 1)]
def pavilion():
    r = .80; _lathe(0, 0, 0, [(r * 1.18, 0), (r * 1.18, .22), (r * 1.05, .28)], 8, MARBLE, .4)
    for k in range(8): a = (k + .5) * pi / 4; _column(r * .88 * cos(a), r * .88 * sin(a), .26, 2.25, .085, caph=.24, seg=10)
    _lathe(0, 2.22, 0, [(0, 0), (r * 1.06, 0), (r * 1.06, .16), (r * 1.20, .22), (r * 1.20, .32), (r * 1.02, .38), (0, .38)], 24, MARBLE, .4)
    _lathe(0, 2.44, 0, [(r * 1.10, 0), (r * 1.19, 0), (r * 1.24, .04), (r * 1.19, .09), (r * 1.10, .09)], 24, GOLD, .5)
    _dome_on(0, 2.58, 0, r * 1.02, r * 1.10, 8, .045, 24); _finial(0, 2.58 + r * 1.04, 0, .42)
def lantern_tower():
    y = RY + 1.05; R_ = 2.30; _bx(-R_ - .25, R_ + .25, RY, y + .95, -R_ - .25, R_ + .25, MARBLE, .5)
    for q in range(4): place(lambda: (_hmold(-R_ - .25, R_ + .25, y + .80, 0, .8), [small(lambda: _rosette((0, 0, 0), (0, 0, 1), .6), x, y + .42, .01, .42) for x in (-1.5, -.5, .5, 1.5)]), (sin(q * pi / 2) * (R_ + .25), 0, cos(q * pi / 2) * (R_ + .25)), q * pi / 2)
    b = y + .95; _lathe(0, b, 0, [(R_ * 1.06, 0), (R_ * 1.06, .25), (R_, .32), (R_, 2.55), (R_ * 1.06, 2.62), (R_ * 1.06, 2.86), (R_ * 1.18, 2.96), (R_ * 1.18, 3.14), (R_ * 1.0, 3.22)], 48, MARBLE, .45)
    for k in range(8):
        a = k * pi / 4; place(lambda: _lit(0, .57, 1.64, .46, 0, tone=.1 * k, depth=.16, sill=False), (R_ * .995 * sin(a), b, R_ * .995 * cos(a)), a); c = a + pi / 8; _column((R_ + .12) * sin(c), (R_ + .12) * cos(c), b + .30, b + 2.66, .115, caph=.32, seg=12)
    _lathe(0, b + 2.98, 0, [(R_ * 1.05, 0), (R_ * 1.175, 0), (R_ * 1.215, .07), (R_ * 1.175, .15), (R_ * 1.05, .15)], 48, GOLD, .5)
    D = b + 3.20; _dome_on(0, D, 0, R_ * 1.0, R_ * 1.12, 16, .075, 64)
    _lathe(0, D + .02, 0, [(R_ * .92, 0), (R_ * 1.01, 0), (R_ * 1.04, .10), (R_ * 1.00, .22), (R_ * .92, .22)], 48, GOLD, .5)
    np_dm = 16 if LVL >= 1 else 8
    for k in range(np_dm): a = (k + .5) * 2 * pi / np_dm; t = .22; place(lambda: small(lambda: _palm(0, 0, 0, 1.5, n=7), 0, 0, 0, .42), (R_ * cos(t) * 1.005 * sin(a), D + .28, R_ * cos(t) * 1.005 * cos(a)), a)
    yt = D + R_ * 1.11; _lathe(0, yt - .10, 0, [(.50, 0), (.52, .10), (.40, .16), (.38, .80), (.46, .86), (.46, .96), (.30, 1.02)], 16, MARBLE, .4)
    [place(lambda: _bx(-.05, .05, .14, .88, -.03, .05, GOLD, .5), (.34 * sin(k * pi / 4), yt - .1, .34 * cos(k * pi / 4)), k * pi / 4) for k in range(8)]
    _lathe(0, yt + .85, 0, [(.46, 0), (.47, .05)] + [(.47 * cos(t), .05 + .42 * sin(t)) for t in np.linspace(0, pi / 2 - .05, _Q(7, 5, 4))] + [(0.0, .47)], 16, GOLD, .5)
    _lathe(0, yt + 1.14, 0, [(.38, 0), (.31, .12)], 14, GOLD, .5); _finial(0, yt + 1.24, 0, .50)
def planting():
    for s in (-1, 1):
        x, z = s * 7.25, HZ + 1.05; _lathe(x, 0, z, [(.62, 0), (.64, .08), (.56, .14), (.60, .62), (.68, .68), (.68, .78), (.58, .78), (.56, .66)], 20, MARBLE, .4)
        _lathe(x, .66, z, [(.58, 0), (.67, 0), (.71, .04), (.67, .08), (.58, .08)], 20, GOLD, .5)
        _lathe(x, .65, z, [(.57, 0), (.45, .08), (0, .10)], 16, WOOD, .2)
        _foliage(x, 1.05, z, .62, .42, 170, .55); _lathe(x, .66, z, [(.085, 0), (.07, 1.0), (.06, 2.0)], 8, WOOD, .5); _foliage(x, 2.75, z, .78, .80, 420, .12)
def build(planted=True, level=None, with_porch=True, cut_z=None):
    global LVL
    if level is not None: LVL = int(level)
    clear(); place(front_wall, (0, 0, HZ), 0); [place(side_wall, (s * HX, 0, 0), s * pi / 2) for s in (-1, 1)]; place(back_wall, (0, 0, -HZ), pi)
    if with_porch: porch()
    roof(cut_z=cut_z, with_porch=with_porch)
    if planted: planting()
    for sx in (-1, 1):
        for sz in (-1, 1): x, z = sx * (HX + .065), sz * (HZ + .065); _bx(x - .22, x + .22, 0, 2.0, z - .22, z + .22, MARBLE, .5); [_bx(x - .25, x + .25, y, y + .09, z - .25, z + .25, GOLD, .5) for y in (.10, 1.93)]; _bx(x - .14, x + .14, 2.01, 8.7, z - .14, z + .14, MARBLE, .6)
    return list(K.V), list(K.FC), list(K.MID), list(K.TONE)
if __name__ == '__main__':
    import rlib as R, time, paths; t = time.time(); V, FC, MID, TONE = build()
    stem = 'arcade_house_ext' if LVL >= 2 else ('arcade_house_near' if LVL == 1 else 'arcade_house_near_lite')
    print(f'{stem} LVL={LVL} TRIS', R.tris(FC), 'top', round(max(v[1] for v in V), 3), 'box', [round(min(v[i] for v in V), 2) for i in (0, 2)], [round(max(v[i] for v in V), 2) for i in (0, 2)], 'T', round(time.time() - t, 1))
    R.save(paths.out_path(stem + '.npz', 'arcade'), V, FC, MID, TONE)
    import tags; np.savez_compressed(paths.out_path(stem + '.tags.npz', 'arcade'), pid=np.array(tags.PID[:len(V)]), lab=np.array(tags.LAB[:len(V)]), names=np.array(tags.NAMES))
