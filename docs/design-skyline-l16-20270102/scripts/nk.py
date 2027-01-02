"""Small exact modelling kit for the House of the Tabernacle. Coordinates: x across, y up, z toward the viewer.
Every ornament is set into what carries it, and layers sit at different depths, so nothing floats and no two faces share a plane.
D = 2 desktop, 1 tablet. Both are built straight from the same plan; nothing is simplified afterwards."""
import numpy as np, math, random
from math import pi, sin, cos, tan, sqrt, acos, atan2, hypot, ceil, radians
import bpy
from mathutils.geometry import tessellate_polygon
from mathutils import Vector
D = 2
V, F, M, T = [], [], [], []
TAU = 2 * pi
EXT = ['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber','sapphire','sapstone','roof','shade','shaft','beryl','berylglass','lightglass','dawnblue','bluestone','bluesilk','deepgem','gemdark','gemlight','lifeleaf','fruit']
INT = ['marble','gold','shaft','velvet','lapis','plaster','grey','flame','wood','books','amber','floor','crystal','leaf','bloom','jade','glass','gem','paper','sapphire','cloth','oak','sapstone','shade','beryl','berylglass','lightglass','dawnblue','bluestone','bluesilk','deepgem','gemdark','gemlight','lifeleaf','fruit','water','pearl','tile','goldleaf']
def d(hi, lo): return hi if D == 2 else lo
def clear(): [l.clear() for l in (V, F, M, T)]
def nrm(a): a = np.asarray(a, float); return a / (np.linalg.norm(a) + 1e-12)
def add(vs, fs, mat, tone=.5):
    b = len(V); V.extend(tuple(map(float, p)) for p in vs); F.extend(tuple(i + b for i in f) for f in fs); M.extend([mat] * len(vs)); T.extend([tone] * len(vs))
def clean(vs, fs):                                  # weld repeated corners, drop collapsed faces
    key, idx, nv = {}, [], []
    for p in vs:
        k = tuple(np.round(p, 5))
        if k not in key: key[k] = len(nv); nv.append(p)
        idx.append(key[k])
    o = []
    for f in fs:
        g = [idx[i] for i in f]; g = [x for i, x in enumerate(g) if x != g[i - 1]]
        if len(g) >= 3 and len(set(g)) == len(g): o.append(tuple(g))
    return nv, o
def solid(vs, fs, mat, tone=.5):                    # closed or nearly closed shape: turned outward by its volume
    vs = np.asarray(vs, float); c = vs.mean(0); vol = 0.
    for f in fs:
        a = vs[f[0]] - c
        for i in range(1, len(f) - 1): vol += a @ np.cross(vs[f[i]] - c, vs[f[i + 1]] - c)
    nv, nf = clean(vs, [f[::-1] for f in fs] if vol < 0 else fs); add(nv, nf, mat, tone)
def facing(vs, fs, mat, tone=.5, to=None, off=None):  # open shape: each face turned toward / away from a point (nan = ignore axis)
    vs = np.asarray(vs, float); t = np.asarray(to if to is not None else off, float); s = 1 if to is not None else -1; vs_, fs = clean(vs, fs); vs_ = np.asarray(vs_); o = []
    for f in fs:
        p = vs_[list(f)]; n = np.cross(p[1] - p[0], p[2] - p[0]) if len(f) == 3 else np.cross(p[2] - p[0], p[3] - p[1]); m = p.mean(0); q = np.where(np.isnan(t), m, t)
        o.append(f if s * (n @ (q - m)) >= 0 else f[::-1])
    add(vs_, o, mat, tone)
def place(fn, at=(0, 0, 0), yaw=0., k=1., flip=False):   # build in its own frame, then scale, mirror, turn, move
    b, f0 = len(V), len(F); fn(); a = np.array(V[b:], float).reshape(-1, 3) * k
    if flip: a[:, 0] *= -1; F[f0:] = [f[::-1] for f in F[f0:]]
    c, s = round(cos(yaw), 12), round(sin(yaw), 12); V[b:] = [(at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c) for x, y, z in a]
def both(fn): fn(); place(fn, flip=True)
def four(fn, r, yaws=(0, pi/2, pi, -pi/2)): [place(fn, (r * sin(a), 0, r * cos(a)), a) for a in yaws]
# ------------------------------------------------------------ plain shapes
def box(x0, x1, y0, y1, z0, z1, mat, tone=.5, skip=''):
    vs = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    q = {'x-': (0, 1, 3, 2), 'x+': (4, 6, 7, 5), 'y-': (0, 4, 5, 1), 'y+': (2, 3, 7, 6), 'z-': (0, 2, 6, 4), 'z+': (1, 5, 7, 3)}
    add(vs, [f for n, f in q.items() if n not in skip.split()], mat, tone)
def frustum(x0, x1, y0, y1, z0, z1, inset, mat, tone=.5, back=False):   # raised panel with sloping edges
    a = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)]; b = [(x0 + inset, y0 + inset, z1), (x1 - inset, y0 + inset, z1), (x1 - inset, y1 - inset, z1), (x0 + inset, y1 - inset, z1)]
    add(a + b, [(4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], mat, tone)
def ngon_ring(pr, n, c=(0, 0), rot=0.):
    return [[(c[0] + r * sin(rot + TAU * i / n), y, c[1] + r * cos(rot + TAU * i / n)) for i in range(n)] for r, y in pr]
def lathe(x, y, z, pr, n, mat, tone=.5, rot=0., a0=None, a1=None):    # profile (radius, height) from bottom to top, outward
    full = a0 is None; m = n if full else n + 1; A = [rot + TAU * i / n for i in range(n)] if full else [a0 + (a1 - a0) * i / n for i in range(n + 1)]
    vs = [(x + r * sin(a), y + h, z + r * cos(a)) for r, h in pr for a in A]; k = len(pr)
    fs = [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for j in range(k - 1) for i in range(n)]
    nv, nf = clean(vs, fs); add(nv, nf, mat, tone)
def tube(path, prof, mat, tone=.5, side=None, up=None, closed=False, caps=True, base=True):
    """profile (a, b) carried along a path: a along side, b along up (each fixed or a function of the point)"""
    P = np.asarray(path, float); n = len(P); m = len(prof); vs = []
    for i in range(n):
        t = nrm(P[(i + 1) % n if closed else min(i + 1, n - 1)] - P[(i - 1) % n if closed else max(i - 1, 0)])
        u = up(P[i]) if callable(up) else up; s = side(P[i]) if callable(side) else side
        if s is None: s = nrm(np.cross(t, u))
        if u is None: u = nrm(np.cross(s, t))
        s = np.asarray(s, float); u = np.asarray(u, float); vs += [P[i] + a * s + b * u for a, b in prof]
    fs = [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n if closed else n - 1) for j in range(m if base else m - 1)]
    if not closed and caps: fs += [tuple(range(m)), tuple(range(n * m - 1, (n - 1) * m - 1, -1))]
    solid(vs, fs, mat, tone)
RIB = lambda w, h, sink=.02: [(-w / 2, -sink), (-w / 2, h * .55), (-w * .22, h), (w * .22, h), (w / 2, h * .55), (w / 2, -sink)]
BAR = lambda w, h, sink=.0: [(-w / 2, -sink), (-w / 2, h), (w / 2, h), (w / 2, -sink)]
def line(a, b, n=1): a, b = np.array(a, float), np.array(b, float); return [a + (b - a) * i / n for i in range(n + 1)]
# ------------------------------------------------------------ pointed arches
RK = 1.0                                            # arc radius over half width
def rise(w, e=0.): r = RK * w; return sqrt((r + e) ** 2 - (r - w) ** 2)
def arch(w, sp, n, e=0.):                           # left spring point, over the apex, to the right; e = distance outside the opening
    r = RK * w; c = r - w; t1 = acos(c / (r + e)); L = [(c - (r + e) * cos(t1 * i / n), sp + (r + e) * sin(t1 * i / n)) for i in range(n + 1)]; L[-1] = (0., L[-1][1]); return L + [(-x, y) for x, y in L[-2::-1]]
def outline(w, y0, sp, n, e=0., ends=True): A = arch(w, sp, n, e); return [(A[0][0], y0)] + A + [(A[-1][0], y0)] if ends else A
def loft(curves, mat, tone=.5, closed=False):       # curves run from the outer edge inward; each goes up the left, over, down the right
    m = len(curves[0]); vs = [p for c in curves for p in c]
    fs = [(j * m + i, (j + 1) * m + i, (j + 1) * m + (i + 1) % m, j * m + (i + 1) % m) for j in range(len(curves) - 1) for i in range(m if closed else m - 1)]
    nv, nf = clean(vs, fs); add(nv, nf, mat, tone)
def mould(cx, w, y0, sp, prof, mat, n, tone=.5, ends=True):   # prof: (e, z) from the outside in
    loft([[(cx + x, y, z) for x, y in outline(w, y0, sp, n, e, ends)] for e, z in prof], mat, tone)
def fill(loops, z, mat, tone=.5, back=False):       # flat shape with holes, facing the viewer
    P = [[Vector((x, y, 0)) for x, y in l] for l in loops]; tri = tessellate_polygon(P); pts = [p for l in loops for p in l]; fs = []
    for a, b, c in tri:
        (x0, y0), (x1, y1), (x2, y2) = pts[a], pts[b], pts[c]; s = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0)
        if abs(s) < 1e-9: continue
        fs.append((a, b, c) if (s > 0) != back else (a, c, b))
    zf = z if callable(z) else (lambda x, y: z); add([(x, y, zf(x, y)) for x, y in pts], fs, mat, tone)
def pane(cx, w, y0, sp, z, n, mat, tone=.5, e=0.): fill([[(cx + x, y) for x, y in outline(w, y0, sp, n, e)]], z, mat, tone)
# ------------------------------------------------------------ ornament, each with its root below the surface z = 0
def rosette(x, y, z, r, petals=8, mat="gold", tone=.5, h=1.):
    petals = max(8, petals)
    big = D == 2 and r > .26; n = petals * 2 if D == 2 and r > .12 else 8; K = [(1., -.10), (.92, .16), (.50, .10), (.34, .26), (0., .36)] if big else [(1., -.10), (.66, .20), (0., .30)]; vs = []
    for k, zz in K:
        for i in range(n): a = TAU * i / n; q = (1 - .24 * (i % 2)) if k > .45 and n > petals else 1; vs.append((x + r * k * q * cos(a), y + r * k * q * sin(a), z + r * zz * h))
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(K) - 1) for i in range(n)]; nv, nf = clean(vs, fs); add(nv, nf, mat, tone)
def leafblade(p, dirn, side, up, L, w, mat='gold', tone=.5, curl=.25, n=None):   # a pointed leaf with a ridge, rooted at p
    p, dirn, side, up = map(lambda q: np.asarray(q, float), (p, dirn, side, up)); n = n or d(4, 2); vs = []
    for i in range(n + 1):
        v = i / n; ww = w * sin(pi * (.14 + .86 * v)) ** .8 if i < n else 0; c = p + dirn * L * v + up * (L * curl * v * v)
        vs += [c - side * ww, c + up * (w * .55 * (1 - v) + .004), c + side * ww]
    fs = [q for i in range(n) for q in ((i * 3, i * 3 + 1, i * 3 + 4, i * 3 + 3), (i * 3 + 1, i * 3 + 2, i * 3 + 5, i * 3 + 4))]; c = vs[0]; nn = np.cross(dirn, side)
    if nn @ up > 0: fs = [f[::-1] for f in fs]
    nv, nf = clean(vs, fs); add(nv, nf, mat, tone)
def palm(x, y, z, h, n=7, up=1, mat='gold', spread=1.12):         # classical palmette: rounded lobes side by side, curled feet
    n = d(n, 5 if n > 5 else 3); g = 2 * spread / (n - 1); W = [(.10, .30), (.55, .78), (.86, 1.), (1., .42)] if D == 2 and h > .58 else [(.10, .32), (.72, 1.), (.97, .55)]
    for k in range(n):
        q = k / (n - 1) * 2 - 1; L = h * (1 - .36 * q * q); zz = z - .012 + .0021 * (k % 2); vs = []
        for v, w in W:
            a = q * spread * (.80 + .20 * v); r = L * v; ww = min(w * L * .80 * tan(g / 2) * 1.0, w * L * .26) + .002; c = (x + sin(a) * r, y + up * cos(a) * r); t = (cos(a), -up * sin(a))
            vs += [(c[0] - t[0] * ww, c[1] - t[1] * ww, zz), (c[0], c[1], zz + .012 + h * .085 * sin(pi * min(1, v * .86 + .08)) ** .7), (c[0] + t[0] * ww, c[1] + t[1] * ww, zz)]
        m = len(W); fs = [f for i in range(m - 1) for f in ((i * 3, i * 3 + 1, i * 3 + 4, i * 3 + 3), (i * 3 + 1, i * 3 + 2, i * 3 + 5, i * 3 + 4))] + [(m * 3 - 3, m * 3 - 2, m * 3 - 1)]; add(vs, fs if up > 0 else [f[::-1] for f in fs], mat)
    if D == 2 and h > .4:
        rosette(x, y + up * h * .03, z, h * .12, 6)
        if h > .6: [scroll(x + s * h * .27, y + up * h * .10, z, h * .13, s, 1.1, -up * pi / 2, .26, .22) for s in (-1, 1)]
def scroll(x, y, z, r, s=1, turns=1.4, a0=-pi/2, w=.16, h=.16):
    n = d(7, 5); P = [(x + s * r * (1 - .82 * i / n) * cos(a0 + TAU * turns * i / n), y + r * (1 - .82 * i / n) * sin(a0 + TAU * turns * i / n), z) for i in range(n + 1)]; tube(P, BAR(r * w, r * h, .02), 'gold', up=(0, 0, 1))
def diamond(x, y, z, w, h, t, mat='gem', tone=.5):   # a lozenge gem in a gold setting
    a = [(x + p * w, y + q * h, z - .01) for p, q in ((0, -1), (1, 0), (0, 1), (-1, 0))]; add(a + [(x, y, z + t)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], mat, tone)
def capital(x, y, z, r, h, mat='gold'):             # y = underside; bell, two rows of leaves, corner scrolls, pearl slab
    if r < .13 or (D == 1 and r < .2):              # slender shafts: a flared gold bell with a beaded lip
        lathe(x, y, z, [(r * .98, -.01), (r * 1.02, .30 * h), (r * 1.55, .80 * h)] + ([(r * 1.35, .88 * h)] if D == 2 else []), d(8, 6), mat); slab(x, z, r * 1.45, r * 1.70, y + .79 * h, y + h, 'marble'); return
    n = d(12, 8); lathe(x, y, z, [(r * .98, -.01), (r * 1.14, .05 * h), (r * .98, .11 * h), (r * 1.0, .5 * h), (r * 1.32, .86 * h)], n, mat, .5)
    for row, (hh, off, m) in enumerate(((.42, 0, 8), (.70, pi / 8, 8)) if D == 2 else ((.60, 0, 6),)):
        for k in range(m): a = off + TAU * k / m; o = np.array([sin(a), 0, cos(a)]); leafblade(np.array([x, y + .10 * h, z]) + o * r * (.97 + .03 * row), (0, 1, 0), (cos(a), 0, -sin(a)), o, hh * h, r * .36, mat, .5, .42 * r / (hh * h) * 1.5, d(4, 3))
    for k in range(4):
        a = pi / 4 + k * pi / 2; o = np.array([sin(a), 0, cos(a)]); c = np.array([x, y + .76 * h, z]) + o * r * 1.28
        if D == 2: m = 9; P = [c + (o * cos(t) + np.array([0, 1, 0]) * sin(t)) * r * .30 * (1 - .70 * i / m) for i, t in enumerate(np.linspace(pi * .95, -pi * 1.7, m + 1))]; tube(P, [(-r*.11, -r*.03), (r*.11, -r*.03), (r*.11, r*.04), (-r*.11, r*.04)], mat, side=(cos(a), 0, -sin(a)))
        else: leafblade(np.array([x, y + .40 * h, z]) + o * r, nrm(o * .5 + np.array([0, 1, 0])), (cos(a), 0, -sin(a)), nrm(o - np.array([0, .3, 0])), .50 * h, r * .20, mat, .5, .25, 2)
    s = r * 1.30; slab(x, z, s * .92, s * 1.06, y + .84 * h, y + .905 * h, mat); slab(x, z, s * 1.10, s * 1.14, y + .90 * h, y + h, 'marble')
def slab(x, z, a0, a1, y0, y1, mat, tone=.3):       # square slab flaring from half width a0 to a1, closed
    vs = [(x + p * a, yy, z + q * a) for a, yy in ((a0, y0), (a1, y1)) for p, q in ((-1, -1), (-1, 1), (1, 1), (1, -1))]; solid(vs, [(3, 2, 1, 0), (4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], mat, tone)
def column(x, z, y0, y1, r, caph=None, seg=None, shaft='marble', tone=.5, rings=()):
    seg = (seg or 16) if D == 2 else min(seg or 8, 6); rings = rings if D == 2 else (); caph = caph or r * 2.6; slab(x, z, r * 1.5, r * 1.5, y0 - .01, y0 + r * .5, 'marble')
    lathe(x, y0 + r * .48, z, [(r * 1.42, 0), (r * 1.46, r * .16), (r * 1.20, r * .34), (r * 1.18, r * .48), (r * 1.30, r * .62), (r * 1.0, r * .80)] if r >= .13 and D == 2 else [(r * 1.40, 0), (r * 1.40, r * .3), (r * .98, r * .80)], seg, 'gold')
    lathe(x, y0, z, [(r, r * 1.25), (r, (y1 - y0) * .35), (r * .88, y1 - y0 - caph + .01)], seg, shaft, tone)
    for q in rings: lathe(x, q, z, [(r * .86, -r * .32), (r * 1.26, 0), (r * .86, r * .32)], seg, 'gold')
    capital(x, y1 - caph, z, r * .90, caph)
def finial(x, y, z, k, seg=None): lathe(x, y, z, [(a * k, b * k) for a, b in ((.02, -.16), (.34, -.12), (.46, .06), (.22, .26), (.16, .52), (.36, .80), (.36, .98), (.14, 1.22), (.07, 1.8), (.17, 1.98), (.06, 2.18), (.0, 3.9))] if D == 2 else [(a * k, b * k) for a, b in ((.02, -.16), (.44, .04), (.16, .48), (.37, .88), (.09, 1.3), (.0, 3.9))], seg or d(8, 6), 'gold')
def frieze(x0, x1, y, h, z, pitch, ground='gold', palms=True):   # a band of palmettes under little arches, standing on z
    n = max(1, round((x1 - x0) / (pitch * d(1, 1.35)))); p = (x1 - x0) / n
    for i in range(n):
        c = x0 + (i + .5) * p
        if palms and (D == 2 or i % 2 == 0): palm(c, y + h * .13, z, h * .70, 7 if i % 2 == 0 else 5, spread=1.15)
        elif palms: rosette(c, y + h * .46, z, h * .24, 6)
        if D == 2 and palms: tube([(c - p * .44 * cos(t), y + h * .44 + h * .44 * sin(t), z) for t in np.linspace(0, pi, 6)], BAR(.035, .030, .012), 'gold', up=(0, 0, 1))
def cornice(x0, x1, y, prof, mat, tone=.5, zb=0., mitre=0):    # prof: (height, out) from bottom to top, run along x; mitre 1 = meets its neighbours in inner corners
    m = len(prof); vs = [(x - s * mitre * o, y + h, zb + o) for x, s in ((x0, -1), (x1, 1)) for h, o in prof]; fs = [(j, m + j, m + j + 1, j + 1) for j in range(m - 1)]
    add(vs, fs, mat, tone)
def sqcornice(a, y, prof, mat, tone=.5):            # the same, run round a square of half width a, mitred
    vs = [(sx * (a + o), y + h, sz * (a + o)) for h, o in prof for sx, sz in ((-1, 1), (1, 1), (1, -1), (-1, -1))]; fs = [(j * 4 + i, j * 4 + (i + 1) % 4, j * 4 + 4 + (i + 1) % 4, j * 4 + 4 + i) for j in range(len(prof) - 1) for i in range(4)]; add(vs, fs, mat, tone)
def text(s, size, z0, thick, res):                  # real letter shapes from the font, lying on z = 0, centred; returns vertices, faces, width
    c = bpy.data.curves.new('t', 'FONT'); c.font = font(); c.body = s; c.size = size; c.resolution_u = res; c.align_x = 'CENTER'; c.extrude = thick / 2; c.fill_mode = 'FRONT'; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update(); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); vs = [(v.co.x, v.co.y, v.co.z + thick / 2 + z0) for v in me.vertices]; fs = [tuple(p.vertices) for p in me.polygons]; w = o.dimensions.x; bpy.data.objects.remove(o); return vs, fs, w
_f = []
def font():
    if not _f: _f.append(bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'))
    return _f[0]
def tris(): return sum(len(f) - 2 for f in F)
def save(path, names):
    for f in F: assert len({M[i] for i in f}) == 1
    np.savez_compressed(path, V=np.asarray(V, np.float32), F=np.array([i for f in F for i in (len(f), *f)], np.int32), M=np.array([names.index(m) for m in M], np.int16), T=np.asarray(T, np.float32))
    a = np.array(V); print(path, 'tris', tris(), 'box', a.min(0).round(2), a.max(0).round(2))
