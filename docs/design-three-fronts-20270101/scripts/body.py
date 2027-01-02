# the kept Arcade House without its temple porch: whole pieces are taken away, the long roof is cut level with the front wall, nothing else moves
import numpy as np, sys, os, collections
_HERE = os.path.dirname(os.path.abspath(__file__))
_ROOT = os.path.dirname(_HERE)
SRC = os.path.join(os.path.dirname(_ROOT), 'handoff-20270101', 'models', 'arcade') + os.sep
OUT_BODY = os.path.join(_ROOT, 'models', 'body') + os.sep
OUT_FRONT = os.path.join(_ROOT, 'models', 'front-only') + os.sep
OUT_HAF = os.path.join(_ROOT, 'models', 'house-and-front') + os.sep
CUT = 5.20

def load(p):
    d = np.load(p); f = d['F']; P = []; i = 0
    while i < len(f): k = int(f[i]); P.append([int(x) for x in f[i + 1:i + 1 + k]]); i += k + 1
    return d['V'].astype(float), P, d['M'], d['T']

def save(p, V, P, M, T):
    FF = [x for q in P for x in [len(q)] + [int(i) for i in q]]
    np.savez_compressed(p, V=np.asarray(V, np.float32), F=np.array(FF, np.int32), M=np.asarray(M, np.int16), T=np.asarray(T, np.float32))

def parts(V, P):
    K = np.round(V, 3); u, inv = np.unique(K, axis=0, return_inverse=True); inv = inv.ravel(); par = np.arange(len(u))
    def fd(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for p in P:
        a = fd(inv[p[0]])
        for q in p[1:]: b = fd(inv[q]); par[b] = a
    G = collections.defaultdict(list)
    for i, p in enumerate(P): G[fd(inv[p[0]])].append(i)
    return list(G.values())

def clip(V, M, T, p, z):                           # keep the part of a face behind the plane
    q = [V[i] for i in p]; o = []
    for i in range(len(q)):
        a, b = q[i - 1], q[i]; da, db = z - a[2], z - b[2]
        if da * db < 0: o.append(a + (b - a) * (da / (da - db)))
        if db >= 0: o.append(b)
    return o

def body(name, out, far=False):
    V, P, M, T = load(SRC + name); G = parts(V, P); keep = []; cut = 0; gone = 0; nv = list(V); nm = list(M); nt = list(T)
    for g in G:
        q = V[[i for f in g for i in P[f]]]; lo, hi = q.min(0), q.max(0); c = (lo + hi) / 2
        planter = abs(abs(c[0]) - 7.25) < 1.1 and lo[2] > 5.3 and hi[1] < 4.2 and hi[2] > 5.95
        balcony = abs(c[0]) < 1.95 and max(-lo[0], hi[0]) < 2.0 and lo[1] > 5.05 and hi[1] < 8.7 and hi[2] < 6.45
        corner = min(abs(lo[0]), abs(hi[0])) > 7.6 and hi[1] < 9.0 and hi[2] < 5.75
        if planter: gone += len(g); continue
        if lo[2] >= CUT + .02 and hi[1] > 10.3: gone += len(g); continue     # front gable, urns and crest
        if hi[2] > CUT and lo[1] > 10.40 and lo[2] < CUT - .3 and not (lo[0] > 6.15 or hi[0] < -6.15):  # long roof
            for f in g:
                z = [V[i][2] for i in P[f]]
                if max(z) <= CUT: keep.append(P[f])
                elif min(z) < CUT:
                    o = clip(V, M, T, P[f], CUT); b = len(nv)
                    if len(o) > 2: nv += o; nm += [M[P[f][0]]] * len(o); nt += [T[P[f][0]]] * len(o); keep.append(list(range(b, b + len(o)))); cut += 1
                else: gone += 1
            continue
        if hi[2] > 6.0 and not balcony and not corner and not (min(abs(lo[0]), abs(hi[0])) > 6.9 and hi[1] > 10.3): gone += len(g); continue
        keep += [P[f] for f in g]
    nv = np.array(nv); ok = []                     # last look, face by face: only the balcony may stand further out than the sills
    for p in keep:
        q = nv[p]; bal = abs(q[:, 0]).max() < 1.98 and q[:, 1].min() > 5.05 and q[:, 1].max() < 8.7 and q[:, 2].max() < 6.45
        dr = abs(q[:, 0]).max() < 2.15 and q[:, 1].max() < 5.95 and q[:, 2].max() < 6.02 and q[:, 1].max() > .40
        if abs(q[:, 0]).max() < 6.02 and q[:, 1].min() > 8.62 and q[:, 1].max() < 10.56 and q[:, 2].max() > 5.262: continue   # stub of the old porch crown
        if abs(q[:, 0]).max() < 6.3 and q[:, 1].min() > 8.40 and q[:, 1].max() < 8.75 and q[:, 2].max() > 5.30: continue        # crumbs of the old column heads
        if q[:, 2].max() > 5.5 and 7.88 < q[:, 1].min() and q[:, 1].max() < 8.06 and np.ptp(q, 0).max() < .12: continue       # loose chips of the old porch lights
        if nm[p[0]] in (8, 9): continue            # shrubs belong to the front
        if q[:, 2].max() <= 5.74 or bal or dr: ok.append(p)
    # Close the cut front end of the pitched roof at z = CUT so body and concave-gable fronts stay 100% watertight
    nv = list(nv); b = len(nv)
    gw, gy0, gy1 = (6.15, 10.50, 12.90) if far else (6.20, 10.48, 12.92)
    nv += [np.array([-gw, gy0, CUT]), np.array([gw, gy0, CUT]), np.array([0.0, gy1, CUT])]
    nm += [0, 0, 0]; nt += [0.4, 0.4, 0.4]
    ok.append([b, b + 1, b + 2])
    nv = np.array(nv)
    keep = ok; used = np.unique([i for p in keep for i in p]); mp = -np.ones(len(nv), int); mp[used] = np.arange(len(used))
    P_out = [[int(mp[i]) for i in p] for p in keep]
    save(out, nv[used], P_out, np.array(nm)[used], np.array(nt)[used])
    t = sum(len(p) - 2 for p in P_out); print(out, 'triangles', sum(len(p) - 2 for p in P), '->', t, 'cut faces', cut, 'front', nv[used][:, 2].max().round(2)); return t

def body_native(level, out):
    """Build kept Arcade House body natively without old temple porch/planters, roof closed at z=CUT (zero sliced open faces)."""
    fix = os.path.join(os.path.dirname(_ROOT), 'handoff-20270101', 'scripts', 'fixed')
    chk = os.path.join(os.path.dirname(_ROOT), 'handoff-20270101', 'scripts', 'check')
    for p in (fix, chk):
        if p not in sys.path: sys.path.insert(0, p)
    import arcade_house_build as ab, rlib as R, clip as clp, arcade_polish as ap
    V, FC, MID, TONE = ab.build(planted=False, level=level, with_porch=False, cut_z=CUT)
    R.save(out, V, FC, MID, TONE)
    clp.run(out, quiet=True, passes=2)
    t = ap.polish(out, prune_crumbs=False, quiet=True)
    V2, _, _, _ = load(out)
    print(out, 'native body LVL=', level, 'triangles', t, 'front', V2[:, 2].max().round(2)); return t

def seal_front_open_backs(path):
    """Close open-back boundary loops on Peristyle roof-vine bloom cones and Pavilion overhanging corner palms (idempotent)."""
    V, P, M, T = load(path)
    bn = os.path.basename(path)
    if 'peristyle' in bn:
        in_zone = lambda q, m: (m == 9 and 9.35 < q[:, 1].mean() < 9.75 and q[:, 2].mean() > 6.4) or (m == 14 and 4.2 < abs(q[:, 0].mean()) < 4.7 and 9.1 < q[:, 1].mean() < 10.3 and 6.0 < q[:, 2].mean() < 6.4)
    elif 'pavilion' in bn:
        in_zone = lambda q, m: (m == 1 and abs(q[:, 0].mean()) > 2.25 and 5.80 < q[:, 1].mean() < 6.65 and q[:, 2].mean() > 8.0) or (m == 14 and abs(q[:, 0].mean()) > 6.6 and q[:, 1].mean() < 2.2 and 6.1 < q[:, 2].mean() < 6.6)
    else:
        return 0
    # Weld vertices within 1e-4 m inside target zone so shared vertices match across faces
    sel_faces = [p for p in P if in_zone(V[p], int(M[p[0]]))]
    if not sel_faces: return 0
    key_of = {}
    rep_of = {}
    for p in sel_faces:
        for idx in p:
            k = tuple(np.round(V[idx], 4))
            if k not in key_of: key_of[k] = idx
            rep_of[idx] = key_of[k]
    dir_edges = collections.Counter()
    for p in sel_faces:
        k = len(p)
        for i in range(k):
            u, v = rep_of[p[i]], rep_of[p[(i + 1) % k]]
            if u != v: dir_edges[(u, v)] += 1
    nxt = {}
    for (u, v), cnt in dir_edges.items():
        if cnt == 1 and dir_edges[(v, u)] == 0:
            nxt.setdefault(u, []).append(v)
    if not nxt: return 0
    added = 0
    nv = list(V); nm = list(M); nt = list(T); np_ = list(P)
    used_edges = set()
    for u0 in list(nxt):
        for v0 in nxt[u0]:
            if (u0, v0) in used_edges: continue
            loop = [u0]; cur = v0; used_edges.add((u0, v0))
            while cur != u0 and len(loop) < 64:
                loop.append(cur)
                cand = [w for w in nxt.get(cur, []) if (cur, w) not in used_edges]
                if not cand: break
                used_edges.add((cur, cand[0])); cur = cand[0]
            if cur == u0 and len(loop) >= 3:
                cap = loop[::-1]
                if len(cap) == 3:
                    np_.append(cap); added += 1
                else:
                    pts = V[cap]; ctr = pts.mean(axis=0)
                    # Gentle 4 mm inward crown on flat palm back-caps prevents coplanar z=8.09 petal-to-petal overlap
                    if 'pavilion' in bn and int(M[cap[0]]) == 1:
                        ctr = ctr + np.array([0.0, 0.0, 0.004])
                    ci = len(nv)
                    nv.append(ctr); nm.append(M[cap[0]]); nt.append(T[cap[0]])
                    for i in range(len(cap)):
                        np_.append([ci, cap[i], cap[(i + 1) % len(cap)]]); added += 1
    if added:
        save(path, nv, np_, nm, nt)
        print(f'sealed {bn:32s} +{added} back-cap tris')
    return added

def rejoin(level):
    """Join rebuilt body_<level>.npz (first) with sealed front-only/front_<w>_<level>.npz (second)."""
    vb, pb, mb, tb = load(OUT_BODY + f'body_{level}.npz'); nb = len(vb)
    for w in ('peristyle', 'vault', 'pavilion'):
        fp = OUT_FRONT + f'front_{w}_{level}.npz'
        if level in ('desktop', 'tablet'): seal_front_open_backs(fp)
        vf, pf, mf, tf = load(fp)
        V = np.vstack([vb, vf]); P = pb + [[i + nb for i in q] for q in pf]
        M = np.concatenate([mb, mf]); T = np.concatenate([tb, tf])
        out = OUT_HAF + f'front_{w}_{level}.npz'
        save(out, V, P, M, T)
        print(f'rejoined {os.path.basename(out):32s} body={sum(len(q)-2 for q in pb)} + front={sum(len(q)-2 for q in pf)} = {sum(len(q)-2 for q in P)} tris')

if __name__ == '__main__':
    which = sys.argv[1:] or ['desktop', 'tablet', 'far']
    if 'desktop' in which: body_native(1, OUT_BODY + 'body_desktop.npz'); rejoin('desktop')
    if 'tablet' in which: body_native(0, OUT_BODY + 'body_tablet.npz'); rejoin('tablet')
    if 'far' in which: body('arcade_house_far.npz', OUT_BODY + 'body_far.npz', True); rejoin('far')
