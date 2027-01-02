# site check: each building's outside desktop model, placed by the registry, laid on the height survey of the running city
import json, math, os, sys, numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw
Q = os.path.abspath(os.path.dirname(__file__) + '/..'); INT = os.path.dirname(Q)
R = json.load(open(INT + '/registry.json'))
B = [dict(b, npz=INT + '/' + b['models']['ext_desktop']) for b in R['buildings']]
B.append(dict(key='l15', name='House of the Bow (on staging)', x=261.2, z=-184.1, yaw=0.0, ground=0.25, npz=INT + '/src/l15/models/bow_ext_desktop.npz'))

def model(b):
    d = np.load(b['npz']); V = d['V'].astype(float); F = d['F']; faces = []; i = 0
    while i < len(F):
        n = int(F[i]); faces.append(F[i + 1:i + 1 + n]); i += n + 1
    return V, faces
M = {b['key']: model(b) for b in B}

def world(b, x, z, at=None):
    bx, bz = at or (b['x'], b['z']); c, s = math.cos(b['yaw']), math.sin(b['yaw'])
    return bx + c * x + s * z, bz - s * x + c * z
def local(b, X, Z):
    c, s = math.cos(b['yaw']), math.sin(b['yaw']); dx, dz = X - b['x'], Z - b['z']
    return c * dx - s * dz, s * dx + c * dz

def footprint(b, X0, Z0, q, shape, at=None):
    V, faces = M[b['key']]; X, Z = world(b, V[:, 0], V[:, 2], at); px = (X - X0) * q; pz = (Z - Z0) * q
    im = Image.new('1', (shape[1], shape[0]), 0); d = ImageDraw.Draw(im)
    for f in faces:
        pts = [(float(px[i]), float(pz[i])) for i in f]; d.polygon(pts, fill=1, outline=1)
    m = np.array(im, dtype=bool)
    return nd.binary_fill_holes(nd.binary_closing(m, iterations=3) | m)

def front_edge(b):
    V, _ = M[b['key']]; m = (np.abs(V[:, 0]) < 1.5) & (V[:, 1] < 1.5)
    return float(V[m, 2].max()) if m.any() else float(V[:, 2].max())

def load(key, dev):
    p = f'{Q}/survey/{key}-{dev}'
    if not os.path.exists(p + '.json'): return None
    j = json.load(open(p + '.json')); h = np.fromfile(p + '.f32', dtype=np.float32).reshape(j['N'], j['N']).astype(float)
    return h, j

def measure(b, h, j, at=None, LIM=0.6):
    X0, Z0, q = j['X0'], j['Z0'], j['q']; f = footprint(b, X0, Z0, q, h.shape, at); hh = np.nan_to_num(h, nan=0.0)
    tall = hh > LIM; hit = f & tall
    d = nd.distance_transform_edt(~f) / q; k = np.where(tall & ~f, d, 1e9); a = np.unravel_index(k.argmin(), k.shape)
    return f, dict(footprint_m2=round(f.sum() / q / q), over_cells=int(hit.sum()), over_m2=round(hit.sum() / q / q, 2), over_max_h=round(float(hh[hit].max()), 2) if hit.any() else None,
        gap_m=round(float(k[a]), 2), gap_at=[round(float(X0 + (a[1] + .5) / q), 1), round(float(Z0 + (a[0] + .5) / q), 1)], gap_h=round(float(hh[a]), 1),
        ground=[round(float(v), 2) for v in np.percentile(hh[f], [0, 50, 100])], no_ground_cells=int((f & np.isnan(h)).sum()))

def way_in(b, h, j, width=3.0, LIM=0.6):
    X0, Z0, q = j['X0'], j['Z0'], j['q']; zf = front_edge(b); xs = np.arange(-width / 2, width / 2 + 1e-9, .125); r = 0.0
    for t in np.arange(0.125, 45, .125):
        X, Z = world(b, xs, np.full(len(xs), zf + t)); i = ((X - X0) * q).astype(int); k = ((Z - Z0) * q).astype(int)
        if i.min() < 0 or k.min() < 0 or i.max() >= j['N'] or k.max() >= j['N']: return dict(front=round(zf, 2), open_m=round(r, 1), to_edge=True)
        v = h[k, i]
        if np.nanmax(np.nan_to_num(v, nan=0.0)) > LIM:
            n = int(np.nanargmax(v)); return dict(front=round(zf, 2), open_m=round(r, 1), blocked_by_h=round(float(v[n]), 2), blocked_at=[round(float(X[n]), 1), round(float(Z[n]), 1)])
        r = float(t)
    return dict(front=round(zf, 2), open_m=round(r, 1), to_edge=True)

def names_at(j, X, Z, h):
    c = [o for o in j['list'] if o[7] and o[1] - .3 <= X <= o[2] + .3 and o[5] - .3 <= Z <= o[6] + .3 and o[4] >= h - .3]
    c.sort(key=lambda o: ((o[2] - o[1]) * (o[6] - o[5]), abs(o[4] - h)))
    return [f'{o[0][:70]} (y {o[3]}..{o[4]}, {o[2]-o[1]:.0f}x{o[6]-o[5]:.0f} m)' for o in c[:2]]

def picture(b, h, j, f, path):
    hh = np.nan_to_num(h, nan=0.0); g = np.clip(hh / 20, 0, 1); rgb = np.stack([40 + 200 * g] * 3, 2).astype(np.uint8); rgb[np.isnan(h)] = (20, 30, 60)
    rgb[(hh > .6)] = (rgb[(hh > .6)] * .5 + np.array([200, 160, 60]) * .5).astype(np.uint8)
    edge = f & ~nd.binary_erosion(f, iterations=2); rgb[edge] = (0, 220, 255); rgb[f & (hh > .6)] = (255, 30, 30)
    im = Image.fromarray(rgb); d = ImageDraw.Draw(im); X0, Z0, q = j['X0'], j['Z0'], j['q']; zf = front_edge(b)
    for t0, t1 in ((zf, zf + 30),):
        a = world(b, 0, t0); c = world(b, 0, t1); d.line([((a[0] - X0) * q, (a[1] - Z0) * q), ((c[0] - X0) * q, (c[1] - Z0) * q)], fill=(0, 255, 90), width=3)
    d.text((8, 8), f"{b['key']} top view, north up. blue = footprint, green = way in, red = over 0.6 m inside", fill=(255, 255, 255)); im.save(path)

out = {'sites': {}, 'controls': {}, 'overlap': []}
os.makedirs(Q + '/survey/pictures', exist_ok=True)
for b in B[:]:
    for dev in ('desktop', 'tablet'):
        s = load(b['key'], dev)
        if not s: continue
        h, j = s; f, m = measure(b, h, j); m['way_in'] = way_in(b, h, j); m['way_in_1m'] = way_in(b, h, j, 1.0)
        m['curb_gap_m'] = measure(b, h, j, LIM=0.3)[1]['gap_m']
        m['gap_what'] = names_at(j, m['gap_at'][0], m['gap_at'][1], m['gap_h'])
        if 'blocked_at' in m['way_in']: m['way_in']['what'] = names_at(j, *m['way_in']['blocked_at'], m['way_in']['blocked_by_h'])
        if m['over_cells']:
            hit = f & (np.nan_to_num(h) > .6); lab, n = nd.label(hit); m['over_spots'] = []
            for k in sorted(range(1, n + 1), key=lambda k: -(lab == k).sum())[:4]:
                zz, xx = np.nonzero(lab == k); X = j['X0'] + (xx.mean() + .5) / j['q']; Z = j['Z0'] + (zz.mean() + .5) / j['q']; top = float(np.nanmax(h[lab == k])); lx, lz = local(b, X, Z)
                m['over_spots'].append(dict(cells=int((lab == k).sum()), world=[round(float(X), 1), round(float(Z), 1)], local=[round(float(lx), 1), round(float(lz), 1)], top=round(top, 2), what=names_at(j, X, Z, top)))
        out['sites'].setdefault(b['key'], {})[dev] = m
        if b['key'] != 'l15': picture(b, h, j, f, f"{Q}/survey/pictures/{b['key']}-{dev}.png")
        print(b['key'], dev, 'foot', m['footprint_m2'], '| over0.6', m['over_m2'], 'm2 max', m['over_max_h'], '| gap', m['gap_m'], 'h', m['gap_h'], '| way', m['way_in']['open_m'], m['way_in'].get('blocked_by_h', ''), '| 1m way', m['way_in_1m']['open_m'], '| ground', m['ground'])
# control: each building moved onto House of the Bow, which is on staging, must be caught
for dev in ('desktop', 'tablet'):
    s = load('l15', dev)
    if not s: continue
    for b in B[:-1]:
        n = measure(b, *s, at=(261.2, -184.1))[1]['over_cells']; out['controls'].setdefault(b['key'], {})[dev] = n
    print('control (moved onto L15)', dev, {k: v[dev] for k, v in out['controls'].items()})
# pairwise overlap of all 13 and L15
def cells(b, at=None, q=4):
    V, _ = M[b['key']]; X, Z = world(b, V[:, 0], V[:, 2], at); X0 = math.floor(X.min()) - 1; Z0 = math.floor(Z.min()) - 1
    shp = (int((Z.max() - Z0 + 2) * q), int((X.max() - X0 + 2) * q)); f = footprint(b, X0, Z0, q, shp, at); zz, xx = np.nonzero(f)
    return np.stack([X0 + (xx + .5) / q, Z0 + (zz + .5) / q], 1)
P = {b['key']: cells(b) for b in B}
def pair(a, c):
    t = cKDTree(a); d, _ = t.query(c); return float(d.min()), int((d < .17).sum())
ks = list(P); 
for i, a in enumerate(ks):
    for c in ks[i + 1:]:
        d, n = pair(P[a], P[c]); out['overlap'].append(dict(a=a, b=c, gap_m=round(d, 2), overlap_m2=round(n / 16, 2)))
out['overlap'].sort(key=lambda r: r['gap_m'])
l23 = [b for b in B if b['key'] == 'l23'][0]
d, n = pair(P['l22'], cells(l23, at=(288.0 + 6, -278.0))); out['overlap_control'] = dict(what='l23 moved to 6 m beside l22', gap_m=round(d, 2), overlap_m2=round(n / 16, 2))
print('closest pairs', out['overlap'][:4]); print('overlap control', out['overlap_control'])
json.dump(out, open(Q + '/survey/site-check.json', 'w'), indent=1)
