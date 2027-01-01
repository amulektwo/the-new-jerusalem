"""Hidden walls.
cull model.npz ...        drop faces that are wholly buried inside other work (used by the build; keeps anything any sample can see)
test model.npz ...        the strict test: 1) no wall-sized patch (0.25 m2 or more) that nobody can ever see
                          2) every door and window of the shared plan is open to view, and the walking routes are clear
selftest                  planted faults must be caught, clean cases must pass"""
import sys, os, math, json, numpy as np
sys.dont_write_bytecode = True
import mine_b as C
from mine_b import BVHTree, Vector
import beryl_plan as P
DIRS = (lambda k: np.stack([np.sqrt(1 - (1 - 2 * k / 72) ** 2) * np.cos(k * 2.39996), 1 - 2 * k / 72, np.sqrt(1 - (1 - 2 * k / 72) ** 2) * np.sin(k * 2.39996)], 1))(np.arange(72) + .5)
def readraw(p):
    z = np.load(p); F = []; L = z['F'].tolist(); i = 0
    while i < len(L): F.append(L[i + 1:i + 1 + L[i]]); i += L[i] + 1
    return z['V'].astype(float), F, z['M'], z['T']
def spots(p, n=None):
    """sample points on a triangle: near the corners, the edges' middles, the centre, and a grid on big ones"""
    a, b, c = p; e = max(np.linalg.norm(b - a), np.linalg.norm(c - a), np.linalg.norm(c - b)); L = [(1/3, 1/3), (.9, .05), (.05, .9), (.05, .05)] + ([(.475, .475), (.05, .475), (.475, .05)] if e > .12 else []); k = min(14, int(e / .30))
    if k > 2: L += [((i + .33) / k, (j + .33) / k) for i in range(k) for j in range(k - i)]
    return [a + (b - a) * u + (c - a) * v for u, v in L if u + v < 1]
def seen_quick(bvh, o, n, room):
    o = o + n * .003; ov = Vector(o.tolist())
    for r in DIRS[DIRS @ n > .06]:
        h = bvh.ray_cast(ov, Vector(r.tolist()))
        if h[0] is None:
            if room: continue
            if r[1] >= 0: return True
            t = -o[1] / r[1]; q = o + r * t
            if abs(q[0]) > 7.02 or abs(q[2]) > 10.02: return True
        elif room and h[3] > .03 and h[1].dot(Vector(r.tolist())) < 0: return True
        elif not room and h[3] > .6 and h[1].dot(Vector(r.tolist())) < 0:   # lit by light coming off another front face in the open
            q = np.array(h[0]) + np.array(h[1]) * .004; m = np.array(h[1]); k = 0
            for s in DIRS[::5]:
                if s @ m > .1 and s[1] >= 0 and bvh.ray_cast(Vector(q.tolist()), Vector(s.tolist()))[0] is None: k += 1
            if k >= 2: return True
    return False
def edges(p):
    """points a few millimetres inside each edge: thin ledges show only there"""
    c = p.mean(0); o = []
    if max(np.linalg.norm(p[i] - p[i - 1]) for i in range(3)) < .25: return o
    for i in range(3):
        a, b = p[i], p[(i + 1) % 3]
        for t in (.03, .2, .5, .8, .97): q = a + (b - a) * t; g = c - q; l = np.linalg.norm(g); o.append(q + g * min(.4, .006 / max(l, 1e-9)))
    return o
_G = {}
def _keep(rng):
    V, F, room, bvh, air = (_G[k] for k in ('V', 'F', 'room', 'bvh', 'air')); out = []
    for k in range(*rng):
        f = F[k]; ok = _G['M'][f[0]] in _G['plants']
        if ok: out.append(True); continue
        for j in range(1, len(f) - 1):
            p = V[[f[0], f[j], f[j + 1]]]; n = np.cross(p[1] - p[0], p[2] - p[0]); l = np.linalg.norm(n)
            if l < 1e-10: continue
            n = n / l
            if any(seen_quick(bvh, s, n, room) and (air is None or air.seen(s, n)) for s in spots(p) + edges(p)): ok = True; break
        out.append(ok)
    return out
def cull(path):
    import multiprocessing as mp
    V, F, M, T = readraw(path); room = 'room' in os.path.basename(path); tri = np.array([(f[0], f[j], f[j + 1]) for f in F for j in range(1, len(f) - 1)])
    _G.update(M=M, plants=(13, 14) if room else (8, 9), V=V, F=F, room=room, bvh=BVHTree.FromPolygons(V.tolist(), tri.tolist(), all_triangles=True), air=C.Air(V, tri, True, C.SEEDS['beryl_room']) if room else None); n = len(F); st = 1500
    with mp.get_context('fork').Pool(int(os.environ.get('CORES', '2'))) as po: ok = [x for l in po.imap(_keep, [(i, min(n, i + st)) for i in range(0, n, st)]) for x in l]
    # small parts (a leaf, a bead) stay whole or go whole, so the clean-up never leaves crumbs behind
    fid = [i for i, f in enumerate(F) for _ in range(len(f) - 2)]; pt = C.parts_of(V, tri); part = {}; size = np.bincount(pt); ar = np.bincount(pt, .5 * np.linalg.norm(np.cross(V[tri[:, 1]] - V[tri[:, 0]], V[tri[:, 2]] - V[tri[:, 0]]), axis=1)); size = np.where(ar < .24, size, 9999)
    for t, i in enumerate(fid): part[i] = pt[t]
    alive = {part[i] for i, o in enumerate(ok) if o and i in part}; ok = [o or (i in part and size[part[i]] <= 40 and part[i] in alive) for i, o in enumerate(ok)]
    # then drop any wall-sized patch that the strict test itself says nobody can ever see
    F2 = [f for f, o in zip(F, ok) if o]; own = [i for i, f in enumerate(F2) for _ in range(len(f) - 2)]; T2 = np.array([(f[0], f[j], f[j + 1]) for f in F2 for j in range(1, len(f) - 1)]); air = C.Air(V, T2, room, C.SEEDS['beryl_room'] if room else None); gone = set()
    for ids, N, area in patches(V, T2):
        if not room and N[ids[0]][1] < -.9 and V[T2[ids]].reshape(-1, 3)[:, 1].max() < .03: continue
        if not any(air.seen(s, N[i]) for i in ids for s in spots(V[T2[i]]) + edges(V[T2[i]])): gone.update(own[i] for i in ids)
    F = F2; ok = [i not in gone for i in range(len(F2))]
    keep = [f for f, o in zip(F, ok) if o]; used = np.zeros(len(V), bool); used[[i for f in keep for i in f]] = True; new = np.cumsum(used) - 1
    np.savez_compressed(path, V=V[used].astype(np.float32), F=np.array([x for f in keep for x in (len(f), *[new[i] for i in f])], np.int32), M=M[used], T=T[used])
    a = len(tri); b = sum(len(f) - 2 for f in keep); print(f'{path}: {a} triangles, {a - b} buried ones dropped, {b} left', flush=True)
# ------------------------------------------------------------------ the strict test
def patches(V, T, least=.25):
    """flat connected patches: same mesh part, same plane"""
    Pn = V[T]; cr = np.cross(Pn[:, 1] - Pn[:, 0], Pn[:, 2] - Pn[:, 0]); ln = np.linalg.norm(cr, axis=1); ok = ln > 1e-9; N = cr / np.maximum(ln, 1e-12)[:, None]; part = C.parts_of(V, T); dd = np.einsum('ij,ij->i', N, Pn.mean(1))
    key = np.column_stack([part, np.round(N * 50), np.round(dd * 100)]).astype(np.int64); _, lab = np.unique(key, axis=0, return_inverse=True); lab = lab.ravel(); area = np.bincount(lab, ln / 2 * ok)
    for k in np.flatnonzero(area >= least): yield np.flatnonzero(lab == k), N, area[k]
def sealed(V, T, room, seeds, least=.25, mat=None, names=None):
    air = C.Air(V, T, room, seeds); bad = []; n = 0
    for ids, N, area in patches(V, T, least):
        n += 1; c = V[T[ids]].reshape(-1, 3)
        if not room and N[ids[0]][1] < -.9 and c[:, 1].max() < .03: continue                # underside resting on the ground
        pts = [(s, N[i]) for i in ids for s in spots(V[T[i]]) + edges(V[T[i]])]; rng = np.random.default_rng(2); rng.shuffle(pts) if len(pts) > 400 else None
        if not any(air.seen(s, m) for s, m in pts[:400]): bad.append((round(float(area), 2), c.mean(0).round(2).tolist(), N[ids[0]].round(2).tolist(), names[mat[ids[0]]] if mat is not None else ''))
    return n, bad, air.leak
def openings(room):
    up = 0 if room else P.FL; return [(k, a, pl[1] if room else pl[0], c, w, y + up, t + up) for k, a, pl, c, w, y, t in P.OPENINGS]
def blocked(V, T, room, glass):
    """straight sight lines to each opening; the share that reach its glass or door before anything else"""
    bvh = BVHTree.FromPolygons(V.tolist(), T.tolist(), all_triangles=True); out = []
    for kind, a, wall, c, w, y0, sp in openings(room):
        side = round(a, 2); hit = tot = 0; back = (.55 if kind == 'door' else .9) if room else (1.2 if kind != 'door' else 1.6)
        for u in np.linspace(-.72, .72, 9):
            for v in np.linspace(.06, .94, 12):
                x = c + u * w; y = y0 + (sp - y0) * v; f = lambda z: Vector((x * math.cos(a) + z * math.sin(a), y, -x * math.sin(a) + z * math.cos(a))); s = f(wall - back if room else wall + back); t = f(wall + .6 if room else wall - .6); d = (t - s).normalized(); h = bvh.ray_cast(s, d, (t - s).length + .6); tot += 1
                if h[0] is None: continue
                z = h[0].x * math.sin(a) + h[0].z * math.cos(a); dep = (z - wall) if room else (wall - z); hit += dep > .05
        out.append((kind, side, c, round(hit / tot, 2)))
    return out
def walk(V, T, route, r=.28, y=(.32, .6, 1.0, 1.4, 1.75), floor=lambda p: 0.):
    """a person 56 cm wide and 1.75 m tall is moved along the route; returns where something touches them"""
    bvh = BVHTree.FromPolygons(V.tolist(), T.tolist(), all_triangles=True); bad = []
    for a, b in zip(route, route[1:]):
        a, b = np.array(a, float), np.array(b, float); n = max(1, int(np.linalg.norm(b - a) / .08))
        for i in range(n + 1):
            p = a + (b - a) * i / n
            for h in y:
                q = bvh.find_nearest(Vector((p[0], p[1] + h, p[2])), r)
                if q[0] is not None: bad.append(((p[0].round(2), p[1].round(2), p[2].round(2)), round(h, 2), tuple(round(x, 2) for x in q[0]))); break
    return bad
def test(path):
    V, T, mat, names, _ = C.load_many([path]); room = 'room' in os.path.basename(path); seeds = C.SEEDS['beryl_room'] if room else None; n, bad, leak = sealed(V, T, room, seeds, mat=mat, names=names); print(f'{os.path.basename(path)}: wall-sized patches {n}, sealed away {len(bad)}', *bad[:12], sep='\n      '); res = dict(file=os.path.basename(path), patches=n, sealed=bad, room_air_leaks=leak)
    if 'far' not in path:
        o = blocked(V, T, room, None); poor = [q for q in o if q[3] < .60]; print(f'      openings {len(o)}, blocked {len(poor)}; clearest {max(q[3] for q in o)}, least clear {min(q[3] for q in o)}', *poor[:8]); res.update(openings=len(o), blocked=poor)
        for name, r in (P.ROUTES_ROOM if room else P.ROUTES_OUT).items(): w = walk(V, T, r); print(f'      route {name}: {"clear" if not w else "TOUCHES " + str(w[:3])}'); res.setdefault('routes', {})[name] = len(w)
    json.dump(res, open(f'out/hid_{os.path.basename(path)[:-4]}.json', 'w'), default=float); return res
def selftest():
    B, J, S = C.box, C.join, C.sheet; ok = True
    def say(name, got, want): nonlocal ok; g = got == want; ok &= g; print(f'  {name:74s} got {got} want {want} {"PASS" if g else "FAIL"}')
    block = B(-2, 0, -2, 2, 3, 2)
    say('clean: one solid block', len(sealed(*block, False, None)[1]), 0)
    say('planted: a 1 m wall sealed inside the block', len(sealed(*J(block, S(-.5, 1, 0)), False, None)[1]), 1)
    say('planted: a second wall 10 cm behind the first, closed at the edges', len(sealed(*J(block, B(-1.8, .2, -1.8, 1.8, 2.8, 1.9)), False, None)[1]), 6)
    say('clean: a wall standing in the open', len(sealed(*J(block, B(3, 0, -1, 3.2, 2, 1)), False, None)[1]), 0)
    room = B(-4, 0, -4, 4, 4, 4, inward=True); sd = [(0, 1.6, 0)]
    say('clean: an empty room', len(sealed(*room, True, sd)[1]), 0)
    say('planted: a wall hidden behind the room wall', len(sealed(*J(room, S(-1, 1, -4.3)), True, sd)[1]), 1)
    V, T = J(room, B(-.5, 0, -.5, .5, 1, .5)); say('planted: a table across the walking route', len(walk(V, T, [(-3, 0, 0), (3, 0, 0)])) > 0, True); say('clean: route beside the table', len(walk(V, T, [(-3, 0, 2), (3, 0, 2)])), 0)
    w = B(-P.SX + .24, 0, -P.ZB + .24, P.SX - .24, 45, P.ZF - .24); print('  sight lines:'); g = blocked(*J(w), False, None); say('clean: openings with nothing before them', sum(q[3] < .6 for q in g), 0)
    g = blocked(*J(w, S(P.FW[0] - 1.0, .8, P.ZF + .4, 2.0, 5)), False, None); say('planted: a wall standing before one tall window', sum(q[3] < .6 for q in g), 1); print('HIDDEN SELFTEST', 'PASS' if ok else 'FAIL')
if __name__ == '__main__':
    if sys.argv[1] == 'selftest': selftest()
    else: [dict(cull=cull, test=test)[sys.argv[1]](p) for p in sys.argv[2:]]
