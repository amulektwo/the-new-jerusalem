# Where every instance stands, and the numbers that keep it off houses, sites and standing structures.
import json, math, os, sys
import numpy as np
_RIVER = os.path.dirname(os.path.abspath(__file__)); _SCRIPTS = os.path.dirname(_RIVER)
sys.path[:0] = [_RIVER, _SCRIPTS]
import paths
S = paths.HANDOFF_DIR + os.sep
pi = math.pi
XING = (-231.1, -175.5, -52.5)
ZOFF, GX, GW, P, HALF = 8.8, 20.3, 2.9, 2.1, 2.75
# bays in the run for (crossing, side of the bridge: +1 = towards the entry). None = no wing there, 0 = short wing (gate alone)
BAYS = {(-231.1, 1): 10, (-231.1, -1): 6, (-175.5, 1): 10, (-175.5, -1): 0, (-52.5, 1): 4, (-52.5, -1): None}
SIDE_STEPS = {10: (2, 7), 6: (3,), 4: (2,), 0: ()}
NO_END_STEPS = {(-52.5, 1)}          # stonework stands at |x| 32.6 there: the run ends in a parapet instead of steps
def wing(sx, zc, sz, n):
    """list of (module, (x,y,z), yaw, (kx,ky,kz)) for one quarter"""
    z, yaw = zc + sz * ZOFF, 0 if sx > 0 else pi
    out = [('gate', (sx * GX, 0, z), yaw, (1, 1, 1))]
    for k in range(n): out.append(('bay', (sx * (GX + GW + P * k), 0, z), yaw, (1, 1, 1)))
    for j in SIDE_STEPS[n]: out.append(('steps', (sx * (GX + GW + P * j + .65), 0, z + sz * HALF), 0 if sz > 0 else pi, (.8, 1, 1)))
    if n and (zc, sz) not in NO_END_STEPS: out.append(('steps', (sx * (GX + GW + P * n), 0, z), sx * pi / 2, (1.7, 1, 1)))
    elif n: out.append(('rail', (sx * (GX + GW + P * n - .22), 0, z), yaw, (1, 1, 1)))
    else: out.append(('rail', (sx * (GX + GW - .22), 0, z), yaw, (1, 1, 1)))
    return out
def all_wings():
    out = []
    for (zc, sz), n in BAYS.items():
        if n is None: continue
        for sx in (-1, 1): out.append(((zc, sx, sz), wing(sx, zc, sz, n)))
    return out

# ---- what stands there
_HOUSES_PATH = os.environ.get('NJ_HOUSES_JSON', os.path.join(paths.HANDOFF_DIR, 'q', 'f_houses.json'))
H = json.load(open(_HOUSES_PATH)) if os.path.exists(_HOUSES_PATH) else []
SITES = json.load(open(os.path.join(paths.SHEETS_DIR, 'sites.json')))
DIM = [(16, 10.5), (15, 15), (13.5, 13.5), (18, 14)]
def house_box(h):
    W, D = DIM[h['arch']]; W *= h['sc'][0]; D *= h['sc'][2]
    if abs(math.cos(h['ry'])) < .5: W, D = D, W
    return [h['x'] - W / 2, h['x'] + W / 2, h['z'] - D / 2, h['z'] + D / 2]
def arcade_box(h):                                   # an arch-0 house if drawn as the Arcade House design: x +-8.35, front to +8.83
    sx, sz = h['sc'][0], h['sc'][2]; c, s = math.cos(h['ry']), math.sin(h['ry'])
    pts = [(h['x'] + u * sx * c + w * sz * s, h['z'] - u * sx * s + w * sz * c) for u in (-8.35, 8.35) for w in (-5.65, 8.83)]
    a = np.array(pts); return [a[:, 0].min(), a[:, 0].max(), a[:, 1].min(), a[:, 1].max()]
def site_box(s):
    W, D = s['W'], s['D']; c, sn = abs(math.cos(s['ry'])), abs(math.sin(s['ry'])); w, d = W * c + D * sn, W * sn + D * c
    return [s['x'] - w / 2, s['x'] + w / 2, s['z'] - d / 2, s['z'] + d / 2]
X0, Z0 = -300, -480
_MAPS_DIR = os.environ.get('NJ_MAPS_DIR', os.path.join(paths.HANDOFF_DIR, 'river2'))
if all(os.path.exists(os.path.join(_MAPS_DIR, 'M_%s.npy' % p)) for p in ('tab', 'desk')):
    MAPS = [np.load(os.path.join(_MAPS_DIR, 'M_%s.npy' % p)) for p in ('tab', 'desk')]
    # things higher than 30 m near the banks are flying things (cross shaped, and in different places in the two maps): not obstacles
    FIXED = np.where((MAPS[0] > 30) | (MAPS[1] > 30), np.minimum(np.nan_to_num(MAPS[0], nan=-9), np.nan_to_num(MAPS[1], nan=-9)), np.fmax(MAPS[0], MAPS[1]))
    FIXED = np.nan_to_num(FIXED, nan=-9)
else:
    MAPS, FIXED = None, None
def cells(box, thr):
    if FIXED is None: raise FileNotFoundError('M_tab.npy / M_desk.npy not present; set NJ_MAPS_DIR')
    x0, x1, z0, z1 = box
    c0, c1 = int(math.floor((x0 - X0) * 4)), int(math.ceil((x1 - X0) * 4)); r0, r1 = int(math.floor((z0 - Z0) * 4)), int(math.ceil((z1 - Z0) * 4))
    r, c = np.where(FIXED[r0:r1, c0:c1] > thr)
    return [(X0 + (c0 + j + .5) / 4, Z0 + (r0 + i + .5) / 4, float(FIXED[r0 + i, c0 + j])) for i, j in zip(r, c)]
def overlap(a, b):
    ox, oz = min(a[1], b[1]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[2], b[2])
    return (ox, oz) if ox > 0 and oz > 0 else None
def gap(a, b):
    ox, oz = max(a[0], b[0]) - min(a[1], b[1]), max(a[2], b[2]) - min(a[3], b[3])
    return max(ox, oz) if max(ox, oz) < 0 else math.hypot(max(ox, 0), max(oz, 0))

# ---- plan boxes of the built modules, taken from their real vertices
def load_boxes():
    B = {}
    for n in ('gate', 'bay', 'steps', 'rail', 'tree'):
        V = np.load(paths.find_input('r2_%s_full.npz' % n, 'river'))['V']; B[n] = V
    return B
MB = load_boxes()
def inst_box(m, at, yaw, k):
    V = MB[m]; c, s = math.cos(yaw), math.sin(yaw)
    x = V[:, 0] * k[0]; z = V[:, 2] * k[2]
    X = at[0] + x * c + z * s; Z = at[2] - x * s + z * c
    return [float(X.min()), float(X.max()), float(Z.min()), float(Z.max())]

# ---- large golden trees: wanted spots; each takes the largest size that clears everything, or is left out
TREE_SIZES = (1.5, 1.35, 1.2, 1.1, 1.0, .82, .66)
WANT = []
for sx in (-1, 1):
    for z, x in ((-22, 27.5), (-34, 31), (-27, 37.5), (-17, 34), (-38, 43)): WANT.append((sx * x, z, 1.1))
    WANT.append((sx * 29.0, -54.0, 1.5)); WANT.append((sx * 31.0, -176.0, 1.35))        # golden masses behind the first two colonnades
    for z, x, k in ((-121, 34.5, 1.35), (-145, 34.0, 1.5), (-152, 44.0, 1.5), (-121, 38.5, 1.5), (-137, 39.5, 1.35), (-113, 43, 1.2), (-166, 49, 1.2)): WANT.append((sx * x, z, k))
    for z, x in ((-188, 45), (-214, 45.5), (-247, 24), (-255, 22), (-292, 22), (-287, 28), (-270, 43), (-243, 33)): WANT.append((sx * x, z, 1.2))
    for z in (-82, -97): WANT.append((sx * 19.7, z, .82))
def tree_ok(x, z, k, wings):
    R = 3.55 * k; r = 1.34 * k                                   # crown radius, planter radius
    crown, foot = [x - R, x + R, z - R, z + R], [x - r, x + r, z - r, z + r]
    if abs(x) - r < 18.2: return False                           # the quay rail
    for zc in XING:
        if abs(z - zc) - r < 6.5 and abs(x) < 26: return False    # the walk that leaves the bridge
    for h in H:
        if overlap(crown, house_box(h)) or (h['arch'] == 0 and overlap(crown, arcade_box(h))): return False
    for s in SITES:
        if overlap(crown, site_box(s)): return False
    for b in wings:
        if overlap(crown, b): return False
    if any(h >= 2.6 for _, _, h in cells(crown, 2.6)): return False
    if cells(foot, 1.25): return False
    return True
def trees():
    wings = [inst_box(*i) for _, w in all_wings() for i in w]
    out, left = [], []
    for x, z, k0 in WANT:
        for k in [s for s in TREE_SIZES if s <= k0]:
            if tree_ok(x, z, k, wings) and all(math.hypot(x - a, z - b) > 2.6 * (k + c) * (.85 if abs(x) > 22 else .9) for a, b, c in out): out.append((x, z, k)); break
        else: left.append((x, z))
    return out, left
