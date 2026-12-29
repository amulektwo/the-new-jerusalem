# Tree of Life centerpiece builder (Blender 5.x, Cycles).
#   blender -b --python tools/blender/tree_of_life_build.py -- <workdir> geo
#   blender -b --python tools/blender/tree_of_life_build.py -- <workdir> preview
#   blender -b --python tools/blender/tree_of_life_build.py -- <workdir> bake [texsize] [samples]
# Units are metres in the city's own frame, relative to the Tree origin (0, 25.85, -441.5):
# x right, y up, z toward the forecourt. Blender receives (x, -z, y).
import bpy, sys, os, json, math
import numpy as np
from mathutils import Vector, noise
from mathutils.kdtree import KDTree

argv = sys.argv[sys.argv.index('--') + 1:]
WORK, STAGE = argv[0], argv[1]
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
os.makedirs(WORK, exist_ok=True)
RNG = np.random.default_rng(22)          # Rev 22
ORIGIN = np.array([0.0, 25.85, -441.5])
BASE_Y = 1.25                             # round plaza top: world 27.10, foot of the podium's rear descent
PLAZA_R = 20.4                            # the existing pool is 23.85 m inside, so a ring of water stays open
CENTER = np.array([0.0, 0.0, -1.5])       # concentric with the existing pool (z = -443)
N_STRANDS = 10
TWIST = 4.7

to_b = lambda p: np.column_stack([p[:, 0], -p[:, 2], p[:, 1]])


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def bezier(p0, p1, p2, p3, n):
    t = np.linspace(0, 1, n)[:, None]
    return (1-t)**3*p0 + 3*(1-t)**2*t*p1 + 3*(1-t)*t*t*p2 + t**3*p3


def wobble(path, amp, freq, seed):
    out = path.copy()
    for i, p in enumerate(path):
        v = noise.noise_vector(Vector((p[0]*freq + seed*7.1, p[1]*freq, p[2]*freq)))
        k = amp * min(1.0, i / max(1, len(path) * 0.2))
        out[i] += np.array([v.x, v.y, v.z]) * k
    return out


def tube(path, rad, sides=10, ridge=0.0, phase=0.0):
    """Swept tube with parallel-transport frame. Returns verts, faces."""
    path = np.asarray(path, float); n = len(path)
    T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    ref = np.array([0, 1, 0]) if abs(T[0][1]) < 0.9 else np.array([1, 0, 0])
    U = np.cross(T[0], ref); U /= np.linalg.norm(U)
    V = []; ang = np.linspace(0, 2*math.pi, sides, endpoint=False)
    for i in range(n):
        U = U - T[i]*np.dot(U, T[i]); U /= np.linalg.norm(U) + 1e-9
        W = np.cross(T[i], U)
        r = rad[i] * (1 + ridge*np.cos(3*ang + phase + i*0.12))
        V.append(path[i] + np.outer(np.cos(ang)*r, U) + np.outer(np.sin(ang)*r, W))
    V = np.concatenate(V); F = []
    for i in range(n-1):
        for j in range(sides):
            a, b = i*sides + j, i*sides + (j+1) % sides
            F.append((a, b, b+sides, a+sides))
    F.append(tuple(range(sides))[::-1]); F.append(tuple(range((n-1)*sides, n*sides)))
    return V, F


def trunk_R(h):
    return 7.2 + 5.2*np.exp(-h/5.6) + 2.4*smooth(26, 44, h)


def twist_at(h):
    return TWIST*np.power(np.clip(h, 0, 60)/42.0, 0.92)


def strand_radius(h):
    """Strand thickness that leaves a deep groove: measured across the lean, not along the floor."""
    rs = np.full_like(h, 2.0)
    for _ in range(6):
        c = trunk_R(h) - rs
        slope = c*(twist_at(h + .5) - twist_at(np.maximum(h - .5, 0)))/(np.minimum(h, .5) + .5)
        half = math.pi*c/N_STRANDS*np.cos(np.arctan(slope))
        rs = np.minimum(1.10*half, 3.1)
    return rs, c, half


def valley(h):
    rs, c, half = strand_radius(h)
    return c + np.sqrt(np.maximum(rs**2 - half**2, .02)) - .10


def strand_center(theta0, h, rs):
    th = theta0 + twist_at(h)
    R = trunk_R(h) - rs
    return np.column_stack([np.sin(th)*R, h + BASE_Y, np.cos(th)*R]) + CENTER


# ---------------------------------------------------------------- canopy form
def build_lobes():
    lobes = []
    ga = math.pi*(3 - math.sqrt(5)); n = 120
    for i in range(n):
        u = (i + 0.5)/n
        el = math.asin(1 - 1.30*u)                    # from the crown to a little under the rim
        az = i*ga + RNG.uniform(-.12, .12)
        up = max(0.0, math.sin(el))
        R = RNG.uniform(0.80, 0.93)
        hr = 66*math.cos(el)*R
        y = 60 + (56*up if el > 0 else 24*math.sin(el))*R
        if hr < 30 and y < 66: continue               # the open heart above the trunk
        lobes.append((math.sin(az)*hr, y, math.cos(az)*hr, RNG.uniform(11.5, 16.5)*(0.86 + 0.18*up)))
    return np.array(lobes)


def build_sprigs(lobes, pearls, count):
    C, R = lobes[:, :3], lobes[:, 3]
    heart = np.array([0, 62, 0]); P = []; Nn = []
    w = R**2/np.sum(R**2)
    while sum(len(p) for p in P) < count:
        k = RNG.choice(len(R), 6000, p=w)
        d = RNG.normal(size=(6000, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
        depth = RNG.beta(1.1, 3.2, 6000)*6.5
        p = C[k] + d*(R[k] - depth)[:, None]*np.array([1, .86, 1])
        dist = np.linalg.norm((p[:, None] - C[None])/np.array([1, .86, 1]), axis=2) - R[None]
        inside = dist.min(axis=1)
        out = p - heart; out /= np.linalg.norm(out, axis=1)[:, None]
        ok = (inside > -6.8) & (np.einsum('ij,ij->i', d, out) > -0.55) & (p[:, 1] > 33)
        nrm = d*0.65 + out*0.5 + np.array([0, .25, 0]); nrm /= np.linalg.norm(nrm, axis=1)[:, None]
        # hollow underside: the great boughs stay in view, except for sprays that hold fruit
        rad = np.hypot(p[:, 0], p[:, 2]); under = 43 + 27*(1 - np.clip(rad/60, 0, 1)**1.7)
        near = np.array([np.min(np.linalg.norm(pearls[:, :3] - a, axis=1)) for a in p[ok]])
        keep = np.zeros(len(p), bool); keep[np.where(ok)[0][near < 4.6]] = True
        ok &= (p[:, 1] > under) | keep
        P.append(p[ok]); Nn.append(nrm[ok])
    P = np.concatenate(P)[:count]; Nn = np.concatenate(Nn)[:count]
    # open a small window in front of every pearl so the fruit shines through
    keep = np.ones(len(P), bool)
    for q in pearls:
        o = q[:3] - heart; o /= np.linalg.norm(o)
        v = P - q[:3]; along = v @ o; side = np.linalg.norm(v - np.outer(along, o), axis=1)
        keep &= ~((along > -.6*q[3]) & (side < q[3] + 0.35 + .12*np.clip(along, 0, 8)))
        for cam in ((0, 7, 150), (0, 4, 76), (-70, 14, -118), (150, 40, 20), (-150, 40, 20)):     # and toward the places people stand
            e = np.array(cam, float) - q[:3]; e /= np.linalg.norm(e); t = v @ e; sd = np.linalg.norm(v - np.outer(t, e), axis=1)
            if (sd[(t > 0)] < q[3]).any() and t[(sd < q[3]) & (t > 0)].max() < 11 and e @ o > .1: keep &= ~((t > .4*q[3]) & (sd < q[3] + .2))
    return P[keep], Nn[keep]


def quat_from_normal(n, spin):
    """Quaternion (x,y,z,w) taking +Y to n, then spinning about n."""
    y = np.array([0, 1, 0]); c = np.cross(np.tile(y, (len(n), 1)), n); w = 1 + n[:, 1]
    q = np.column_stack([c, w]); bad = w < 1e-4; q[bad] = [1, 0, 0, 0]
    q /= np.linalg.norm(q, axis=1)[:, None]
    s = np.column_stack([np.zeros(len(n)), np.sin(spin/2), np.zeros(len(n)), np.cos(spin/2)])
    ax, ay, az, aw = q.T; bx, by, bz, bw = s.T
    return np.column_stack([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx,
                            aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz])


def rotate(q, v):
    u = q[..., :3]; w = q[..., 3:4]
    return v + 2*np.cross(u, np.cross(u, v) + w*v)


def sprig_geometry(leaves=25, seed=5, full=False):
    """A spray of small oval leaves around a twig, +Y outward. Two triangles a leaf, folded on the midrib."""
    r = np.random.default_rng(seed); V = []; F = []; UV = []; NN = []; SD = []
    for i in range(leaves):
        az = i*2.399 + r.uniform(-.3, .3); el = r.uniform(-.35, 1.3)
        L = r.uniform(.86, 1.30); W = L*r.uniform(.50, .60)
        d = np.array([math.cos(az)*math.cos(el), math.sin(el), math.sin(az)*math.cos(el)])
        base = d*r.uniform(.3, 2.0) + r.normal(size=3)*.36
        d = d + r.normal(size=3)*.35; d /= np.linalg.norm(d)
        side = np.cross(d, [0, 1, 0]); side /= np.linalg.norm(side) + 1e-9
        nn = np.cross(side, d); roll = r.uniform(-.9, .9)
        side, nn = side*math.cos(roll) + nn*math.sin(roll), nn*math.cos(roll) - side*math.sin(roll)
        o = len(V)
        V += [base, base + d*L*.45 - side*W + nn*.16*L, base + d*L*.45 + side*W + nn*.16*L, base + d*L - nn*.10*L]
        F += [(o, o+3, o+1), (o, o+2, o+3)]
        UV += [(0, 0), (-1, .45), (1, .45), (0, 1)]; NN += [nn]*4; SD += [side]*4
    if full: return np.array(V), np.array(F), np.array(UV), np.array(NN), np.array(SD)
    return np.array(V), np.array(F), None


# ---------------------------------------------------------------- blender helpers
def mesh_obj(name, V, F, mat=None):
    me = bpy.data.meshes.new(name); me.from_pydata(to_b(np.asarray(V)).tolist(), [], [tuple(map(int, f)) for f in F])
    me.update(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    return ob


def join_tubes(name, tubes, mat=None):
    V = []; F = []; o = 0
    for v, f in tubes:
        V.append(v); F += [tuple(i + o for i in q) for q in f]; o += len(v)
    return mesh_obj(name, np.concatenate(V), F, mat)


def activate(ob):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob


def apply_mod(ob, kind, **kw):
    activate(ob); m = ob.modifiers.new('m', kind)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)


def load_pearls(lobes):
    d = json.load(open(os.path.join(REPO, 'assets/manifests/fruit-anchors.json')))['anchors']
    r = np.random.default_rng(12); out = []
    for a in d:
        p = np.array(a['position']) - ORIGIN
        out.append([*p, 2.7 if a['tier'] == 'primary' else float(r.choice([1.0, 1.25, 1.5, 1.9], p=[.3, .35, .25, .1]))])
    out = np.array(out); home = out[:, :3].copy(); heart = np.array([0, 62, 0])
    want = np.array([3.0 if a['tier'] == 'primary' else float(r.choice([1.45, 1.75, 2.1, 2.5], p=[.25, .35, .28, .12])) for a in d]); out[:, 3] = want
    o = home - heart; o /= np.linalg.norm(o, axis=1)[:, None]; C = lobes[:, :3]; R = lobes[:, 3]
    nn = np.linalg.norm(home[:, None] - home[None], axis=2) + np.eye(len(home))*99; reach = np.minimum(2.0, .24*nn.min(1))
    for i in range(len(out)):                          # out to the leaves' surface
        for t in np.arange(0, reach[i], .05):
            q = home[i] + o[i]*t; out[i, :3] = q
            if (np.linalg.norm((q - C)/np.array([1, .86, 1]), axis=1) - R).min() > .2: break
    for _ in range(60):                                # and gently apart, so they hang singly
        for i in range(len(out)):
            v = out[i, :3] - out[:, :3]; dd = np.linalg.norm(v, axis=1); dd[i] = 1e9; k = dd < (out[i, 3] + out[:, 3])*1.12
            if k.any(): out[i, :3] += ((v[k]/dd[k, None])*((out[i, 3] + out[k, 3])*1.12 - dd[k])[:, None]).sum(0)*.25
            m = out[i, :3] - home[i]; n = np.linalg.norm(m)
            if n > reach[i]: out[i, :3] = home[i] + m*reach[i]/n
    for _ in range(12):                                # neighbours touch at most, never merge
        for i in range(len(out)):
            dd = np.linalg.norm(out[:, :3] - out[i, :3], axis=1); dd[i] = 1e9; j = int(np.argmin(dd - out[:, 3]))
            ex = out[i, 3] + out[j, 3] - dd[j]*.86
            if ex > 0:
                k = i if out[i, 3] < out[j, 3] else j; out[k, 3] = max(.55, out[k, 3] - ex)
    return out


# ---------------------------------------------------------------- stage: geometry
def stage_geo():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    lobes = build_lobes(); pearls = load_pearls(lobes); extra = []
    for q in pearls:                                   # foliage always reaches out to hold its fruit
        dl = np.linalg.norm(lobes[:, :3] - q[:3], axis=1) - lobes[:, 3]
        if dl.min() > -1.5:
            o = q[:3] - np.array([0, 62, 0]); o /= np.linalg.norm(o); extra.append((*(q[:3] - o*7.5), 9.5))
    if extra: lobes = np.vstack([lobes, extra])
    print('lobes', len(lobes), 'fruit-holding', len(extra))
    thick, twigs, gold, fibre = [], [], [], []
    theta = np.arange(N_STRANDS)*2*math.pi/N_STRANDS + RNG.uniform(-.05, .05, N_STRANDS)
    core_h = np.linspace(-1.5, 44, 30)
    thick.append(tube(np.column_stack([0*core_h, core_h + BASE_Y, 0*core_h]) + CENTER,
                      np.maximum(2, valley(np.maximum(core_h, 0)) - .55 - 4*smooth(34, 44, core_h)), 28))

    order = RNG.permutation(N_STRANDS); tiers = [(56, 50), (74, 44), (92, 27)]
    for i, th0 in enumerate(theta):
        # root: creeps outward over the plaza, thinning, with a slow swirl
        r_tip = RNG.uniform(17.0, 19.6); swirl = RNG.uniform(.34, .52)
        s = np.linspace(1, 0, 34); rs0 = strand_radius(np.array([.9]))[0][0]; r0 = trunk_R(np.array([.9]))[0] - rs0
        root_r = (rs0 - .14)*(1 - s)**1.25 + .14              # long taper that sinks into the floor
        rr = r0 + (r_tip - r0)*s; ths = th0 + twist_at(np.array([.9]))[0] - swirl*s + .04*np.sin(s*6 + i*1.9)*s
        yy = BASE_Y + root_r*(.28 - .30*smooth(.35, .8, s)) - .16*smooth(.82, 1, s) + (.9 - rs0*.28)*(1 - s)**4
        root = np.column_stack([np.sin(ths)*rr, yy, np.cos(ths)*rr]) + CENTER
        # one slim root of its own rises between this strand and the next: single, unforked, always tapering
        t = np.linspace(1, 0, 40); hs = 4.6*(1 - smooth(0, .50, t)); r0s = 8.3; r1 = r0s + (RNG.uniform(16.2, 19.4) - r0s)*t**1.15
        a1 = th0 + math.pi/N_STRANDS + twist_at(.9 + hs) - RNG.uniform(.34, .56)*t + RNG.uniform(.02, .045)*np.sin(t*6 + i*2.1)*t; q1 = RNG.uniform(1.15, 1.45)*(1 - t)**.95 + .10
        slim = np.column_stack([np.sin(a1)*r1, BASE_Y + q1*(.28 - .30*smooth(.35, .8, t)) - .16*smooth(.82, 1, t) + hs, np.cos(a1)*r1]) + CENTER
        thick.append(tube(slim, q1, 10, .05, i*3)); fibre.append(np.column_stack([slim, q1]))
        h_top = RNG.uniform(37, 44); h = np.linspace(.9, h_top, 46)
        rs = strand_radius(h)[0]
        body = strand_center(th0, h, rs)
        # bough
        y_end, r_end = tiers[order[i] % 3]
        t0 = body[-1] - body[-3]; t0 /= np.linalg.norm(t0)
        az = math.atan2(body[-1][0], body[-1][2]) + RNG.uniform(.25, .6)
        r_end *= RNG.uniform(.88, 1.1); y_end += RNG.uniform(-4, 4)
        end = np.array([math.sin(az)*r_end, y_end, math.cos(az)*r_end])
        od = np.array([math.sin(az), 0, math.cos(az)])
        L = np.linalg.norm(end - body[-1])
        p1 = body[-1] + (t0*.65 + od*.45 + np.array([0, .25, 0]))*L*.38
        p2 = end - od*L*.30 - np.array([0, 1, 0])*L*(.05 if y_end < 65 else .22)
        bough = wobble(bezier(body[-1], p1, p2, end, 34), 1.5, .07, i)[1:]
        br = np.linspace(rs[-1]*1.02, .80, len(bough))
        path = np.concatenate([root[:-1], body, bough]); rad = np.concatenate([root_r[:-1], rs, br])
        thick.append(tube(path, rad, 14, .07, i)); fibre.append(np.column_stack([path, rad]))
        # secondary limbs and twigs
        for j, sj in enumerate([.34, .50, .64, .78, .90, .99]):
            k = int(sj*(len(bough)-1)); b0 = bough[k]
            tb = bough[min(k+1, len(bough)-1)] - bough[k-1]; tb /= np.linalg.norm(tb)
            q = RNG.normal(size=3) + np.array([0, .55, 0]); q -= tb*np.dot(q, tb)*.6; q /= np.linalg.norm(q)
            dirn = tb*.6 + q*.8; dirn /= np.linalg.norm(dirn); Ls = RNG.uniform(15, 25)
            e = b0 + dirn*Ls
            if e[1] < 50 or np.hypot(e[0], e[2]) > 66: continue
            lim = wobble(bezier(b0, b0 + tb*Ls*.3, e - q*Ls*.25, e, 14), 1.0, .11, i*9 + j)
            thick.append(tube(lim, np.linspace(br[k]*.62, .34, 14), 9)); fibre.append(np.column_stack([lim, np.linspace(br[k]*.62, .34, 14)]))
            for m in range(4):
                kk = RNG.integers(5, 14); a0 = lim[kk]
                dv = dirn + RNG.normal(size=3)*.75; dv /= np.linalg.norm(dv); Lt = RNG.uniform(6, 12)
                tw = wobble(bezier(a0, a0 + dirn*Lt*.3, a0 + dv*Lt*.7, a0 + dv*Lt, 7), .5, .2, i*50 + j*5 + m)
                twigs.append(tube(tw, np.linspace(.30, .09, 7), 5))
        # raised gold in the groove after this strand, root to first fork
        nxt = theta[(i+1) % N_STRANDS] + (2*math.pi if i == N_STRANDS-1 else 0)   # neighbour
        mid = (th0 + nxt)/2; hg = np.linspace(4.4, h_top + 1.5, 90)
        thg = mid + twist_at(hg) + .025*np.sin(hg*.8 + i*2)
        fat = i % 3 != 1; gr = (.31 if fat else .20)*(1 + .14*np.sin(hg*1.1 + i))*(.12 + .88*smooth(4.4, 9.5, hg)*(1 - smooth(h_top - 5, h_top + 1.5, hg)))
        Rg = valley(hg) + .23
        gold.append(tube(np.column_stack([np.sin(thg)*Rg, hg + BASE_Y, np.cos(thg)*Rg]) + CENTER, gr, 7))
        if i % 2 == 0:                                 # some gold keeps climbing its bough
            off = bough + np.array([0, .74, 0])*br[:, None]
            gold.append(tube(off[:24], np.linspace(.24, .07, 24), 6))

    body = join_tubes('body', thick)
    apply_mod(body, 'REMESH', mode='VOXEL', voxel_size=.24)
    apply_mod(body, 'SMOOTH', factor=.4, iterations=1)
    print('voxel verts', len(body.data.vertices))
    apply_mod(body, 'DECIMATE', ratio=min(1, 78000/ (len(body.data.polygons)*2)))
    # round plaza over the pool, with an open ring of the existing water around it
    prof = [(12, BASE_Y), (PLAZA_R - .35, BASE_Y), (PLAZA_R, BASE_Y - .10), (PLAZA_R, .1)]
    ns = 144; V = [np.array([0, BASE_Y, 0]) + CENTER]; F = []; a = np.linspace(0, 2*math.pi, ns, endpoint=False)
    for q, y in prof: V += list(np.column_stack([np.sin(a)*q, 0*a + y, np.cos(a)*q]) + CENTER)
    for j in range(ns): F.append((0, 1 + j, 1 + (j+1) % ns))
    for k in range(len(prof)-1):
        for j in range(ns): F.append((1 + k*ns + j, 1 + (k+1)*ns + j, 1 + (k+1)*ns + (j+1) % ns, 1 + k*ns + (j+1) % ns))
    # causeway: a landing off the plaza, then steps up to the podium's rear edge (z = 23.85, y = 5.35)
    def box(x0, x1, y0, y1, z0, z1):
        o = len(V); V.extend(np.array(q, float) for q in [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), (x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)])
        F.extend([(o+4, o+7, o+6, o+5), (o+3, o+2, o+6, o+7), (o+1, o, o+4, o+5), (o, o+3, o+7, o+4), (o+2, o+1, o+5, o+6)])
    w = 6.0; box(-w, w, .1, BASE_Y - .012, 18.0, 20.5); steps = 12
    for k in range(steps): box(-w, w, .1, BASE_Y + (k+1)*3.95/steps, 20.5 + k*3.35/steps, 23.86)
    for sx in (-1, 1):                                 # low marble cheeks with a gold cap
        o = len(V); x0, x1 = sorted((sx*w, sx*(w + .7)))
        V += [np.array(q, float) for q in [(x0, .1, 18.6), (x1, .1, 18.6), (x1, .1, 23.86), (x0, .1, 23.86), (x0, 1.75, 18.6), (x1, 1.75, 18.6),
              (x1, 1.75, 20.3), (x0, 1.75, 20.3), (x1, 5.75, 23.86), (x0, 5.75, 23.86)]]
        F += [(o+4, o+7, o+6, o+5), (o+7, o+9, o+8, o+6), (o, o+4, o+5, o+1), (o+1, o+5, o+6, o+8, o+2), (o, o+3, o+9, o+7, o+4)]
        x = sx*(w + .35); gold.append(tube(np.array([(x, 1.80, 18.5), (x, 1.80, 20.2), (x, 1.95, 20.45), (x, 5.80, 23.86)]), [.13]*4, 8))
    plaza = mesh_obj('plaza', V, F)
    twig = join_tubes('twigs', twigs); gold_o = join_tubes('gold', gold)
    parts = [(body, 0), (twig, 0), (gold_o, 1), (plaza, 2)]
    for ob, k in parts:
        at = ob.data.attributes.new('part', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.full(len(ob.data.vertices), k, 'f'))
        ob.data.shade_flat() if k == 2 else ob.data.shade_smooth()
    bpy.ops.object.select_all(action='DESELECT')
    for ob, _ in parts: ob.select_set(True)
    bpy.context.view_layer.objects.active = body; bpy.ops.object.join()
    tree = body; tree.name = 'TreeBody'; apply_mod(tree, 'TRIANGULATE')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0012, area_weight=.3)
    bpy.ops.object.mode_set(mode='OBJECT')
    print('tree tris', len(tree.data.polygons), 'verts', len(tree.data.vertices))
    P, Nn = build_sprigs(lobes, pearls, 20800)
    perm = RNG.permutation(len(P)); P, Nn = P[perm], Nn[perm]     # any prefix is an even thinning, for LOD
    Q = quat_from_normal(Nn, RNG.uniform(0, 2*math.pi, len(P))); S = RNG.uniform(.82, 1.28, len(P))
    np.savez(os.path.join(WORK, 'sprigs.npz'), P=P, N=Nn, Q=Q, S=S, pearls=pearls, fibre=np.concatenate(fibre), fibre_n=np.array([len(f) for f in fibre]))
    print('sprigs', len(P), 'bounds', P.min(0).round(1), P.max(0).round(1))
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(WORK, 'tree_geo.blend'))


# ---------------------------------------------------------------- materials, light, scene
def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')


def body_material():
    m, nt, out = node_mat('body'); N = nt.nodes.new; L = nt.links.new
    pos = N('ShaderNodeNewGeometry'); part = N('ShaderNodeAttribute'); part.attribute_name = 'part'
    # white marble: broad soft clouds plus thin grey-gold veins
    cloud = N('ShaderNodeTexNoise'); cloud.inputs['Scale'].default_value = .22; cloud.inputs['Detail'].default_value = 6
    vein = N('ShaderNodeTexNoise'); vein.inputs['Scale'].default_value = .11; vein.inputs['Detail'].default_value = 5
    vein.inputs['Distortion'].default_value = .7
    for n in (cloud, vein): L(pos.outputs['Position'], n.inputs['Vector'])
    ab = N('ShaderNodeMath'); ab.operation = 'SUBTRACT'; ab.inputs[1].default_value = .5; L(vein.outputs[0], ab.inputs[0])
    ab2 = N('ShaderNodeMath'); ab2.operation = 'ABSOLUTE'; L(ab.outputs[0], ab2.inputs[0])
    vr = N('ShaderNodeValToRGB'); vr.color_ramp.elements[0].color = (.52, .40, .22, 1); vr.color_ramp.elements[1].position = .022
    vr.color_ramp.elements[1].color = (1, 1, 1, 1); L(ab2.outputs[0], vr.inputs[0])
    cr = N('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (.74, .69, .62, 1); cr.color_ramp.elements[0].position = .3
    cr.color_ramp.elements[1].color = (.93, .90, .85, 1); cr.color_ramp.elements[1].position = .62; L(cloud.outputs[0], cr.inputs[0])
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = .38
    L(cr.outputs[0], mx.inputs['A']); L(vr.outputs[0], mx.inputs['B'])
    # gold: the raised filaments
    def math2(op, a, b, c=None):
        n = N('ShaderNodeMath'); n.operation = op
        for k, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[k].default_value = v
            else: L(v, n.inputs[k])
        return n.outputs[0]
    fil = math2('COMPARE', part.outputs['Fac'], 1.0, .3); floor = math2('COMPARE', part.outputs['Fac'], 2.0, .3)
    sep = N('ShaderNodeSeparateXYZ'); L(pos.outputs['Position'], sep.inputs[0])
    px, py = sep.outputs[0], math2('ADD', sep.outputs[1], float(CENTER[2]))
    rad = math2('SQRT', math2('ADD', math2('MULTIPLY', px, px), math2('MULTIPLY', py, py)), 0.0)
    rings = math2('MAXIMUM', math2('COMPARE', rad, 19.55, .20), math2('COMPARE', rad, 18.75, .07))
    rings = math2('MULTIPLY', rings, floor)
    gv = math2('MAXIMUM', fil, rings)
    g = N('ShaderNodeMath'); g.operation = 'MAXIMUM'; g.inputs[1].default_value = 0; L(gv, g.inputs[0])
    col = N('ShaderNodeMix'); col.data_type = 'RGBA'; L(g.outputs[0], col.inputs['Factor'])
    L(mx.outputs['Result'], col.inputs['A']); col.inputs['B'].default_value = (.86, .56, .16, 1)
    # long carved fibres running with the strands
    wv = N('ShaderNodeTexNoise'); wv.inputs['Scale'].default_value = 1.1; wv.inputs['Detail'].default_value = 5
    mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, .22); L(pos.outputs['Position'], mp.inputs[0]); L(mp.outputs[0], wv.inputs['Vector'])
    bst = N('ShaderNodeMath'); bst.operation = 'COMPARE'; bst.inputs[1].default_value = 0; bst.inputs[2].default_value = .3; L(part.outputs['Fac'], bst.inputs[0])
    bs = N('ShaderNodeMath'); bs.operation = 'MULTIPLY'; bs.inputs[1].default_value = .55; L(bst.outputs[0], bs.inputs[0])
    bp = N('ShaderNodeBump'); bp.inputs['Distance'].default_value = .5; L(bs.outputs[0], bp.inputs['Strength']); L(wv.outputs[0], bp.inputs['Height'])
    df = N('ShaderNodeBsdfDiffuse'); L(col.outputs['Result'], df.inputs[0]); L(bp.outputs[0], df.inputs['Normal'])
    em = N('ShaderNodeEmission'); L(g.outputs[0], em.inputs[0]); em.name = 'GOLDMASK'; df.name = 'LIT'; out.name = 'OUT'
    L(df.outputs[0], out.inputs[0]); return m


def leaf_material():
    m, nt, out = node_mat('leaf'); N = nt.nodes.new; L = nt.links.new
    d = N('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.94, .77, .42, 1)
    t = N('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = (1.0, .81, .42, 1)
    mx = N('ShaderNodeMixShader'); mx.inputs[0].default_value = .5; L(d.outputs[0], mx.inputs[1]); L(t.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); return m


def emit_material(name, col, s):
    m, nt, out = node_mat(name); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = s
    nt.links.new(e.outputs[0], out.inputs[0]); return m


def add_sun(d, col, s, ang):
    li = bpy.data.lights.new('sun', 'SUN'); li.color = col; li.energy = s; li.angle = math.radians(ang)
    ob = bpy.data.objects.new('sun', li); bpy.context.scene.collection.objects.link(ob)
    v = Vector((d[0], -d[2], d[1])).normalized(); ob.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); return ob


def sky(top, hor, ground, s):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; N = nt.nodes.new; L = nt.links.new
    tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sp.inputs[0])
    mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; L(sp.outputs[2], mr.inputs[0])
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (*ground, 1); e[0].position = .44; e[1].color = (*top, 1); e[1].position = .95
    x = e.new(.52); x.color = (*hor, 1); L(mr.outputs[0], r.inputs[0])
    bg = nt.nodes['Background'] if 'Background' in nt.nodes else N('ShaderNodeBackground'); L(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = s


def setup_scene(mode):
    bpy.ops.wm.open_mainfile(filepath=os.path.join(WORK, 'tree_geo.blend'))
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; tree = bpy.data.objects['TreeBody']
    tree.data.materials.clear(); tree.data.materials.append(body_material())
    d = np.load(os.path.join(WORK, 'sprigs.npz')); V, F, _ = sprig_geometry()
    P, Q, S = d['P'], d['Q'], d['S']; n, k = len(P), len(V)
    W = rotate(Q[:, None], V[None]*S[:, None, None]) + P[:, None]
    fc = (F[None] + (np.arange(n)*k)[:, None, None]).reshape(-1, 3)
    leaves = mesh_obj('leaves', W.reshape(-1, 3), fc, leaf_material())
    ico = bpy.data.meshes.new('ico'); import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); bm.to_mesh(ico); bm.free()
    night = mode == 'night'
    ico.materials.append(emit_material('pearl', (1, .90, .68), 26 if night else 1.6))
    for q in d['pearls']:
        o = bpy.data.objects.new('p', ico); o.location = (q[0], -q[2], q[1]); o.scale = (q[3],)*3; sc.collection.objects.link(o)
    a = np.linspace(0, 2*math.pi, 48, endpoint=False); rr = 220
    fl = mesh_obj('court', np.column_stack([np.sin(a)*rr, 0*a + .05, np.cos(a)*rr]), [tuple(range(48))])
    m, nt, out = node_mat('court'); df = nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value = (.80, .76, .69, 1); nt.links.new(df.outputs[0], out.inputs[0]); fl.data.materials.append(m)
    if night:
        sky((.010, .014, .035), (.030, .032, .055), (.012, .012, .016), 1.0)
        add_sun((-.3, .8, .4), (.75, .84, 1), .10, 3)
        li = bpy.data.lights.new('heart', 'POINT'); li.energy = 60000; li.color = (1, .84, .52); li.shadow_soft_size = 9
        o = bpy.data.objects.new('heart', li); o.location = (0, 0, 66); sc.collection.objects.link(o)
        for i in range(5):
            li2 = bpy.data.lights.new('uplight', 'POINT'); li2.energy = 9000; li2.color = (1, .86, .58); li2.shadow_soft_size = 2
            o = bpy.data.objects.new('uplight', li2); t = i*2*math.pi/5 + .4; o.location = (math.sin(t)*24, -math.cos(t)*24, 4); sc.collection.objects.link(o)
    else:
        sky((.36, .55, .86), (1.0, .87, .70), (.80, .72, .60), 1.0)
        add_sun((220, 155, 115), (1, .90, .74), 3.0, 14)       # the city's own key light direction
        add_sun((120, 95, -190), (1, .80, .46), 3.4, 12)         # low golden light from behind, as in the target
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type = 'METAL'; prefs.get_devices()
        for dv in prefs.devices: dv.use = dv.type == 'METAL'
        sc.cycles.device = 'GPU'
    except Exception as e: print('CPU', e)
    sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 6; sc.cycles.transmission_bounces = 6
    sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'Standard'
    return sc, tree, leaves, d


def stage_preview():
    sc, tree, leaves, d = setup_scene('night' if 'night' in argv else 'day')
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = 1280, 720; sc.cycles.samples = 32
    views = {'front': ((0, 9, 185), (0, 60, 0), 74), 'roots': ((22, 14, 38), (0, 9, 0), 62), 'bare': ((0, 14, 95), (0, 36, 0), 60)}
    for n, (p, t, fov) in views.items():
        if len(argv) > 2 and argv[2] != 'night' and n not in argv[2].split(','): continue
        leaves.hide_render = n == 'bare'
        cam.location = (p[0], -p[2], p[1]); cam.data.lens_unit = 'FOV'; cam.data.angle = math.radians(fov)
        v = Vector((t[0]-p[0], -(t[2]-p[2]), t[1]-p[1])); cam.rotation_euler = v.to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(WORK, f'preview_{n}{"_night" if "night" in argv else ""}.png'); bpy.ops.render.render(write_still=True)


def bake_image(tree, name, size, kind, samples):
    sc = bpy.context.scene; img = bpy.data.images.new(name, size, size, alpha=False, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
    nt = tree.data.materials[0].node_tree; tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = img
    for n in nt.nodes: n.select = False
    tn.select = True; nt.nodes.active = tn
    nt.links.new(nt.nodes['GOLDMASK' if kind == 'EMIT' else 'LIT'].outputs[0], nt.nodes['OUT'].inputs[0])
    tree.shadow_terminator_shading_offset = .35; tree.shadow_terminator_geometry_offset = .3
    sc.cycles.samples = samples; activate(tree); b = sc.render.bake; b.margin = 6; b.use_selected_to_active = False
    b.use_pass_direct = b.use_pass_indirect = b.use_pass_color = True
    bpy.ops.object.bake(type=kind); a = np.empty(size*size*4, 'f'); img.pixels.foreach_get(a); nt.nodes.remove(tn)
    return a.reshape(size, size, 4)[..., :3]


def bake_sprigs(d, samples):
    """Irradiance at every leaf spray, read on a small hidden probe."""
    P = d['P']; oct_v = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float)*.5
    oct_f = np.array([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]])
    n = len(P); V = (P[:, None] + d['N'][:, None]*1.5 + oct_v[None]).reshape(-1, 3); F = (oct_f[None] + (np.arange(n)*6)[:, None, None]).reshape(-1, 3)
    m, nt, out = node_mat('probe'); df = nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value = (1, 1, 1, 1); nt.links.new(df.outputs[0], out.inputs[0])
    ob = mesh_obj('probes', V, F, m)
    for a in ('visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_shadow'): setattr(ob, a, False)
    ca = ob.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ob.data.color_attributes.active_color = ca
    sc = bpy.context.scene; sc.cycles.samples = samples; activate(ob); b = sc.render.bake
    b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.target = 'VERTEX_COLORS'
    bpy.ops.object.bake(type='DIFFUSE', target='VERTEX_COLORS'); c = np.empty(n*6*4, 'f'); ca.data.foreach_get('color', c); b.target = 'IMAGE_TEXTURES'
    bpy.data.objects.remove(ob); return c.reshape(n, 6, 4)[..., :3].mean(1)


def stage_bake():
    size = int(argv[2]) if len(argv) > 2 else 1024; spp = int(argv[3]) if len(argv) > 3 else 64
    res = {}
    for mode in ('day', 'night'):
        sc, tree, leaves, d = setup_scene(mode)
        res['tex_' + mode] = bake_image(tree, mode, size, 'DIFFUSE', spp); print('baked', mode, flush=True)
        res['leaf_' + mode] = bake_sprigs(d, max(32, spp//2)); print('probes', mode, res['leaf_' + mode].mean(0), flush=True)
        if mode == 'day': res['gold'] = bake_image(tree, 'gold', size, 'EMIT', 4)[..., 0]
    me = tree.data; me.calc_loop_triangles(); nl = len(me.loops)
    co = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    nv = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('normal', nv); nv = nv.reshape(-1, 3)
    li = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', li); uv = np.empty(nl*2, 'f'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    part = np.empty(len(me.vertices), 'f'); me.attributes['part'].data.foreach_get('value', part)
    tri = np.empty(len(me.loop_triangles)*3, 'i'); me.loop_triangles.foreach_get('loops', tri)
    sv, sf, suv, snn, ssd = sprig_geometry(full=True); res.update(sv=sv, sf=sf, suv=suv, snn=snn, ssd=ssd)
    res.update(co=co, nv=nv, li=li, uv=uv, part=part, tri=tri.reshape(-1, 3))
    np.savez(os.path.join(WORK, 'bake.npz'), **res); print('BAKE DONE')


{'geo': stage_geo, 'preview': stage_preview, 'bake': stage_bake}[STAGE]()
