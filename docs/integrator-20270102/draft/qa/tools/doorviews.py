# choose each door camera from the height survey: eye height, clear ground, and the front of the site in sight (25 to 35 m out where the city lets it)
import json, math, numpy as np, os, sys
Q = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.argv = [Q + '/tools/analyze.py']
src = open(Q + '/tools/analyze.py').read(); exec(src[:src.index("out = {'sites'")].replace('__file__', repr(Q + '/tools/analyze.py')))
places = json.load(open(Q + '/tools/places.json')); info = {}
for b in B:
    s = load(b['key'], 'desktop')
    if not s: continue
    h, j = s; X0, Z0, q, N = j['X0'], j['Z0'], j['q'], j['N']; hh = np.nan_to_num(h, nan=0.0)
    V = M[b['key']][0]; zf = front_edge(b); half = float(np.abs(V[V[:, 1] < 8][:, 0]).max()); H = float(V[:, 1].max())
    # the site itself is empty for the thirteen; House of the Bow stands on its own, so nothing inside its footprint counts
    own = nd.binary_dilation(footprint(b, X0, Z0, q, h.shape), iterations=8); hh = np.where(own, 0.0, hh)
    tg = [(x, y, w) for x, w in ((-0.65 * half, 1), (0.0, 2), (0.65 * half, 1)) for y in (1.5, 6.0, min(H * 0.6, 20))]
    def cell(X, Z):
        i, k = int((X - X0) * q), int((Z - Z0) * q); return hh[k, i] if 0 <= i < N and 0 <= k < N else None
    def seen(cx, cz, eye):
        got = tot = 0
        for x, y, w in tg:
            tx, tz = world(b, x, zf); L = math.hypot(tx - cx, tz - cz); tot += w; ok = True
            for t in np.arange(0.015, 1.0, 0.25 / L):
                v = cell(cx + (tx - cx) * t, cz + (tz - cz) * t)
                if v is not None and v > eye + (b['ground'] + y - eye) * t + 0.15: ok = False; break
            got += w * ok
        return got / tot
    best = None
    for ang in range(-70, 71, 5):
        for d in np.arange(9, 43, 1.0):
            lx, lz = d * math.sin(math.radians(ang)), d * math.cos(math.radians(ang))
            if lz < zf + 2.5: continue
            X, Z = world(b, lx, lz); i, k = int((X - X0) * q), int((Z - Z0) * q)
            if not (10 <= i < N - 10 and 10 <= k < N - 10) or hh[k - 9:k + 10, i - 9:i + 10].max() > 0.6: continue
            vis = seen(X, Z, b['ground'] + 1.75); score = vis - 0.0022 * abs(ang) - 0.008 * abs(d - 32)
            if best is None or score > best[0]: best = (score, vis, ang, float(d), X, Z)
    sc, vis, ang, d, X, Z = best
    for p in places:
        if p['name'] == b['key'] + '-door':
            p['pos'] = [round(float(X), 2), round(b['ground'] + 1.75, 2), round(float(Z), 2)]
            ax, az = world(b, 0, 0); p['at'] = [round(float(ax), 2), round(b['ground'] + min(11.0, H * 0.36), 2), round(float(az), 2)]
    info[b['key']] = dict(distance_from_centre_m=d, degrees_off_front=ang, front_in_sight=round(vis, 2))
    print(b['key'], info[b['key']])
json.dump(places, open(Q + '/tools/places.json', 'w'), indent=0); json.dump(info, open(Q + '/survey/door-views.json', 'w'), indent=1)
