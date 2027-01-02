"""Exhaustive every-face wrong-way / back-face visibility checker (NOT sampling).

Checks EVERY non-degenerate triangle i in 0..N-1 of an .npz design model from its BACK side:
- Builds a flood-filled air grid (exterior open air above ground for outside models; walled interior air
  seeded from room eye positions for room models) and a BVHTree over all triangles.
- For EVERY triangle i, tests its centroid + 3 interior sub-points against a deterministic hemisphere of
  rays leaving triangle i's BACK side (straight back-normal + 17 Fibonacci hemisphere directions, z > 0.16).
- A ray from triangle i's back side proves triangle i is visible FROM BEHIND (see-through under FrontSide
  culling) if it reaches open air (exterior) or room air (interior) without first hitting a front-facing
  closing surface (d . n_hit > 0). Back-facing hits along the way are transparent under FrontSide culling
  and are traversed (up to 4 hops).
- Reports BOTH:
  - direct_wrongway_tris (hop == 0: back side reaches air directly with zero intervening faces — root cause)
  - wrongway_tris (hops 0..4: all triangles visible from behind under FrontSide culling — must be 0 to PASS)
- Faces lying on the ground (y <= 0.02) facing down into the earth are excluded (no underground viewer).
- Includes --selftest with synthetic positive (must FAIL) and negative (must PASS) controls.

Usage:
  python wrongway.py --selftest
  python wrongway.py [--out report.json] model.npz [model2.npz ...]
"""
import sys, os, json, math, time
from collections import defaultdict
sys.dont_write_bytecode = True
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [_HERE]
import numpy as np
from scipy import ndimage
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
import npzlib

SEEDS = {
    'arcade_room': [(0.30, 1.62, 3.0), (1.5, 1.3, 2.9), (-2.3, 1.66, 3.1), (1.9, 1.62, 2.6), (0.0, 1.6, 0.0)],
    'sapphire_room': [(0.9, 2.05, 24.6), (2.1, 1.75, -8.6), (-1.5, 2.3, -13.2), (8.2, 1.72, 21.5), (1.0, 1.7, 6.0)],
}

def _hemi_dirs(n_dirs=17):
    """Straight back-normal (0,0,1) first + 17 Fibonacci upper-hemisphere directions (z > 0.16)."""
    k = np.arange(n_dirs) + 0.5
    z = 0.16 + (0.97 - 0.16) * (k / n_dirs)
    r = np.sqrt(np.maximum(0.0, 1.0 - z * z))
    a = k * math.pi * (3.0 - math.sqrt(5.0))
    pts = np.stack([r * np.cos(a), r * np.sin(a), z], axis=1)
    # Slight 0.002 rad tilt on dir #0 avoids exact-diagonal seam coincidences on opposite parallel box faces
    d0 = np.array([[0.0017, 0.0011, math.sqrt(1.0 - 0.0017**2 - 0.0011**2)]])
    return np.vstack([d0, pts[::-1]])

HEMI = _hemi_dirs(17)  # 18 directions total: straight normal + 17 hemisphere

def _build_air(V, T, room, seeds, h=0.10):
    lo = V.min(0) - 5 * h
    hi = V.max(0) + 5 * h
    while np.prod((hi - lo) / h) > 65e6:
        h *= 1.15
    dims = np.ceil((hi - lo) / h).astype(int) + 1
    solid = np.zeros(dims, bool)
    P = V[T]
    e = np.max([np.linalg.norm(P[:, a] - P[:, b], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], axis=0)
    n = np.maximum(1, np.ceil(e / (h / 2.4)).astype(int))
    for k in np.unique(n):
        ids = np.flatnonzero(n == k)
        kk = min(int(k), 2500)
        ii, jj = np.meshgrid(np.arange(kk + 1), np.arange(kk + 1), indexing='ij')
        m = ii + jj <= kk
        u = (ii[m] / kk).astype(np.float32)
        w = (jj[m] / kk).astype(np.float32)
        step = max(1, 1_500_000 // len(u))
        for s in range(0, len(ids), step):
            q = ids[s:s + step]
            X = P[q, 0][:, None, :] + u[None, :, None] * (P[q, 1] - P[q, 0])[:, None, :] + w[None, :, None] * (P[q, 2] - P[q, 0])[:, None, :]
            c = ((X.reshape(-1, 3) - lo) / h).astype(np.int64)
            solid[c[:, 0], c[:, 1], c[:, 2]] = True
    if not room:
        j0 = int(math.floor((0.02 - lo[1]) / h))
        if j0 > 0:
            solid[:, :j0, :] = True
    free = ~solid
    if room:
        score = np.zeros(dims, np.int8)
        for ax in range(3):
            score += np.maximum.accumulate(solid, axis=ax)
            score += np.flip(np.maximum.accumulate(np.flip(solid, ax), axis=ax), ax)
        free &= (score >= 5)
        del score
    lab, _ = ndimage.label(free)
    del solid, free
    if room:
        ids = set()
        for s in seeds:
            c = tuple(((np.array(s) - lo) / h).astype(int))
            if all(0 <= c[a] < dims[a] for a in range(3)) and lab[c]:
                ids.add(int(lab[c]))
        if not ids:
            raise RuntimeError(f'No valid room air seed inside {dims}')
    else:
        ids = {int(lab[dims[0] - 2, dims[1] - 2, dims[2] - 2]), int(lab[1, dims[1] - 2, 1])} - {0}
    air = np.isin(lab, list(ids))
    return air, lo, hi, float(h), tuple(int(x) for x in dims)

def check_mesh(V, T, fm=None, names=None, room=False, seeds=None, min_area=1e-6, eps_start=0.00025):
    """Exhaustively check EVERY triangle 0..len(T)-1 from its back side.
    Returns min_hop == 0 (direct root-cause wrong-way) and min_hop in 0..4 (total wrong-way)."""
    t0 = time.time()
    V = np.asarray(V, np.float64)
    T = np.asarray(T, np.int64)
    if fm is None:
        fm = np.zeros(len(T), np.int64)
    if names is None:
        names = ['x']
    P = V[T]
    cr = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
    ln = np.linalg.norm(cr, axis=1)
    areas = 0.5 * ln
    good = np.flatnonzero(areas >= min_area)
    N = np.zeros_like(cr)
    N[good] = cr[good] / ln[good, None]

    air, lo, hi, h, dims = _build_air(V, T, room, seeds)
    lo0, lo1, lo2 = float(lo[0]), float(lo[1]), float(lo[2])
    d0, d1, d2 = dims
    inv_h = 1.0 / h
    step_d = h * 0.5
    bvh = BVHTree.FromPolygons(V.tolist(), T.tolist(), all_triangles=True, epsilon=0.0)
    ray_cast = bvh.ray_cast
    nearest = bvh.find_nearest
    nearest_range = bvh.find_nearest_range
    y_ground = 0.02
    def _u(x, y, z):
        l = math.sqrt(x * x + y * y + z * z)
        return (x / l, y / l, z / l)
    CARD6 = (
        _u(1.0, 0.031, 0.023), _u(-1.0, 0.029, -0.019),
        _u(0.023, 1.0, 0.037), _u(-0.017, -1.0, 0.029),
        _u(0.031, -0.023, 1.0), _u(-0.029, 0.019, -1.0),
    )
    CARD6_V = [Vector(c) for c in CARD6]

    # Pre-unpack normal rows into plain Python tuples for fast dot products inside ray loop
    N_list = [tuple(row) for row in N.tolist()]
    H_list = [tuple(row) for row in HEMI.tolist()]
    P_list = P.tolist()
    A_list = areas.tolist()

    def point_is_true_air(px, py, pz):
        """Confirm a voxel-air point is genuinely in open viewer air (>= 4 cm clear of mesh, not inside a closed solid)."""
        qv = Vector((px, py, pz))
        _loc, _nrm, _ni, ndist = nearest(qv)
        if _ni is not None and ndist < 0.04:
            return False
        front = 0
        back = 0
        for (cx_, cy_, cz_), cv in zip(CARD6, CARD6_V):
            if not room and cy_ < -0.5:
                continue
            _hl, _hn, hi_, _hd = ray_cast(qv, cv)
            if hi_ is None:
                if not room:
                    return True
                continue
            hnx, hny, hnz = N_list[hi_]
            # Hitting a front-facing surface from q means q is on the OUTSIDE (viewer) side of that surface
            dp = cx_ * hnx + cy_ * hny + cz_ * hnz
            if dp < -1e-5:
                front += 1
            elif dp > 1e-5:
                back += 1
        return front >= 3 and front > back

    def has_colocated_twin(px, py, pz, nx, ny, nz, self_idx):
        """Return True if an opposite-facing closing triangle sits within 1.2 mm of pt (zero-thickness double-sided sheet)."""
        for _loc, _nrm, j, _dist in nearest_range(Vector((px, py, pz)), 0.0012):
            if j == self_idx:
                continue
            jnx, jny, jnz = N_list[j]
            if nx * jnx + ny * jny + nz * jnz < -0.92:
                return True
        return False

    def seg_hits_air(ox, oy, oz, dx, dy, dz, max_dist):
        if max_dist <= 0.01:
            return False
        n_st = int(max_dist / step_d)
        if n_st < 1:
            n_st = 1
        elif n_st > 80:
            n_st = 80
        dt = max_dist / (n_st + 1)
        for s_i in range(1, n_st + 1):
            t_val = s_i * dt
            px = ox + dx * t_val
            py = oy + dy * t_val
            pz = oz + dz * t_val
            if not room and py <= y_ground:
                return False
            ci = int((px - lo0) * inv_h)
            cj = int((py - lo1) * inv_h)
            ck = int((pz - lo2) * inv_h)
            if 0 <= ci < d0 and 0 <= cj < d1 and 0 <= ck < d2 and air[ci, cj, ck]:
                if point_is_true_air(px, py, pz):
                    return True
        return False

    def ray_min_hop(ox, oy, oz, dx, dy, dz, self_idx):
        """Return hop index (0..4) where ray reaches air, or -1 if closed by a front-facing surface."""
        d_vec = Vector((dx, dy, dz))
        for hop in range(5):
            hit_loc, _hn, hit_i, hit_d = ray_cast(Vector((ox, oy, oz)), d_vec)
            if hit_i is None:
                if room:
                    return -1
                if dy < -0.02:
                    t_g = (y_ground - oy) / dy
                    if t_g >= 0.0 and seg_hits_air(ox, oy, oz, dx, dy, dz, t_g):
                        return hop
                    return -1
                return hop
            if hit_i == self_idx:
                ox = hit_loc.x + dx * 1e-4
                oy = hit_loc.y + dy * 1e-4
                oz = hit_loc.z + dz * 1e-4
                continue
            if hit_d > 0.01 and seg_hits_air(ox, oy, oz, dx, dy, dz, hit_d):
                return hop
            nx, ny, nz = N_list[hit_i]
            if dx * nx + dy * ny + dz * nz > 1e-5:
                return -1
            ox = hit_loc.x + dx * 2e-4
            oy = hit_loc.y + dy * 2e-4
            oz = hit_loc.z + dz * 2e-4
        return -1

    bad_tris = []
    direct_count = 0
    direct_area = 0.0

    for idx_np in good:
        idx = int(idx_np)
        p0, p1, p2 = P_list[idx]
        nx, ny, nz = N_list[idx]
        cx = (p0[0] + p1[0] + p2[0]) / 3.0
        cy = (p0[1] + p1[1] + p2[1]) / 3.0
        cz = (p0[2] + p1[2] + p2[2]) / 3.0
        if not room and cy <= y_ground and ny > 0.85:
            continue
        bx, by, bz = -nx, -ny, -nz
        if abs(by) < 0.9:
            # cross((0,1,0), bn) = (bz, 0, -bx)
            ul = math.hypot(bz, bx)
            ux, uy, uz = bz / ul, 0.0, -bx / ul
        else:
            # cross((1,0,0), bn) = (0, -bz, by)
            ul = math.hypot(bz, by)
            ux, uy, uz = 0.0, -bz / ul, by / ul
        # v = cross(bn, u)
        vx = by * uz - bz * uy
        vy = bz * ux - bx * uz
        vz = bx * uy - by * ux

        dirs = [(hx * ux + hy * vx + hz * bx, hx * uy + hy * vy + hz * by, hx * uz + hy * vz + hz * bz) for hx, hy, hz in H_list]
        pts = (
            (cx, cy, cz),
            (0.70 * p0[0] + 0.15 * p1[0] + 0.15 * p2[0], 0.70 * p0[1] + 0.15 * p1[1] + 0.15 * p2[1], 0.70 * p0[2] + 0.15 * p1[2] + 0.15 * p2[2]),
            (0.15 * p0[0] + 0.70 * p1[0] + 0.15 * p2[0], 0.15 * p0[1] + 0.70 * p1[1] + 0.15 * p2[1], 0.15 * p0[2] + 0.70 * p1[2] + 0.15 * p2[2]),
            (0.15 * p0[0] + 0.15 * p1[0] + 0.70 * p2[0], 0.15 * p0[1] + 0.15 * p1[1] + 0.70 * p2[1], 0.15 * p0[2] + 0.15 * p1[2] + 0.70 * p2[2]),
        )
        best_hop = 99
        for px, py, pz in pts:
            if not room and py <= y_ground and ny > 0.85:
                continue
            if has_colocated_twin(px, py, pz, nx, ny, nz, idx):
                continue
            ox, oy, oz = px + bx * eps_start, py + by * eps_start, pz + bz * eps_start
            for dx, dy, dz in dirs:
                h_res = ray_min_hop(ox, oy, oz, dx, dy, dz, idx)
                if h_res >= 0:
                    if h_res < best_hop:
                        best_hop = h_res
                    if best_hop == 0:
                        break
            if best_hop == 0:
                break
        if best_hop < 99:
            ar_cm2 = round(A_list[idx] * 1e4, 2)
            if best_hop == 0:
                direct_count += 1
                direct_area += ar_cm2
            m_id = int(fm[idx])
            m_name = names[m_id] if m_id < len(names) else f'mat{m_id}'
            bad_tris.append(dict(
                tri=idx,
                hop=best_hop,
                area_cm2=ar_cm2,
                at=[round(cx, 3), round(cy, 3), round(cz, 3)],
                normal=[round(nx, 3), round(ny, 3), round(nz, 3)],
                material=m_name,
            ))

    total_area_cm2 = round(sum(b['area_cm2'] for b in bad_tris), 2)
    return dict(
        triangles_total=int(len(T)),
        triangles_checked=int(len(good)),
        direct_wrongway_tris=direct_count,
        direct_wrongway_area_cm2=round(direct_area, 2),
        wrongway_tris=len(bad_tris),
        wrongway_area_cm2=total_area_cm2,
        voxel_m=round(h, 3),
        seconds=round(time.time() - t0, 2),
        bad=bad_tris,
    )

def check_file(path):
    V, faces, M = npzlib.load(path)
    T, fm, _ = npzlib.triangles(V, faces, M)
    base = os.path.basename(path)
    room = 'room' in base
    names = npzlib.INT if room else npzlib.EXT
    seeds = None
    if room:
        for k, v in SEEDS.items():
            if k in base:
                seeds = v
                break
        if seeds is None:
            seeds = [(0.0, 1.6, 0.0)]
    res = check_mesh(V, T, fm, names, room=room, seeds=seeds)
    res['file'] = base
    res['path'] = path
    # Attach source build-function tag if .tags.npz exists
    tp = path[:-4] + '.tags.npz'
    if os.path.exists(tp):
        g = np.load(tp)
        if len(g['lab']) == len(V):
            tnames = [str(x) for x in g['names']]
            lab = g['lab']
            tag_direct = defaultdict(lambda: [0, 0.0])
            tag_total = defaultdict(lambda: [0, 0.0])
            for b in res['bad']:
                tg = tnames[int(lab[T[b['tri'], 0]])]
                b['tag'] = tg
                tag_total[tg][0] += 1; tag_total[tg][1] += b['area_cm2']
                if b['hop'] == 0:
                    tag_direct[tg][0] += 1; tag_direct[tg][1] += b['area_cm2']
            res['top_direct_tags'] = sorted([(k, v[0], round(v[1], 1)) for k, v in tag_direct.items()], key=lambda x: -x[2])[:30]
            res['top_total_tags'] = sorted([(k, v[0], round(v[1], 1)) for k, v in tag_total.items()], key=lambda x: -x[2])[:20]
    return res

def _make_box(x0, y0, z0, x1, y1, z1, inward=False):
    P = np.array([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], float)
    Q = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    T = np.array([t for q in Q for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3]))], np.int64)
    c = P.mean(0)
    for k in range(len(T)):
        a, b, d = P[T[k]]
        if np.dot(np.cross(b - a, d - a), (a + b + d) / 3.0 - c) < 0:
            T[k] = T[k][::-1]
    if inward:
        T = T[:, ::-1]
    return P, T

def _join(*ms):
    Vs, Ts, off = [], [], 0
    for v, t in ms:
        Vs.append(v); Ts.append(t + off); off += len(v)
    return np.vstack(Vs), np.vstack(Ts)

def selftest():
    ok = True
    def verify(label, res, expect_zero):
        nonlocal ok
        got = res['wrongway_tris']
        dgot = res['direct_wrongway_tris']
        passed = (got == 0 and dgot == 0) if expect_zero else (got > 0 and dgot > 0)
        ok &= passed
        want = '0 (PASS)' if expect_zero else '>0 (FAIL caught)'
        print(f"  {label:64s} direct={dgot:3d} total={got:4d} ({res['wrongway_area_cm2']:8.1f} cm2)  expect {want:18s} -> {'PASS' if passed else 'FAIL'}")

    print('=== WRONGWAY EXHAUSTIVE CHECKER SELFTEST (SYNTHETIC CONTROLS) ===')
    V, T = _make_box(-2, 0, -2, 2, 4, 2, inward=False)
    verify('control 1: clean watertight exterior box', check_mesh(V, T, room=False), True)

    T_bad = T.copy()
    P = V[T_bad]
    N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
    zmin_tris = np.flatnonzero(N[:, 2] < -0.5)
    T_bad[zmin_tris] = T_bad[zmin_tris][:, ::-1]
    verify('control 2: exterior box with back wall inverted (2 tris)', check_mesh(V, T_bad, room=False), False)

    V_fin = np.array([[2.5, 1.0, 0.0], [3.5, 1.0, 0.0], [3.5, 2.0, 0.0], [2.5, 2.0, 0.0]], float)
    T_fin = np.array([[0, 1, 2], [0, 2, 3]], np.int64)
    verify('control 3: exterior single-sided wall fin (see-through behind)', check_mesh(*_join((V, T), (V_fin, T_fin)), room=False), False)

    V_fin2 = V_fin.copy(); V_fin2[:, 2] -= 0.001
    T_fin2 = T_fin[:, ::-1]
    verify('control 4: exterior closed double-sided leaf (1 mm twin)', check_mesh(*_join((V, T), (V_fin, T_fin), (V_fin2, T_fin2)), room=False), True)

    Vr, Tr = _make_box(-4, 0, -4, 4, 4, 4, inward=True)
    verify('control 5: clean watertight room box (inward normals)', check_mesh(Vr, Tr, room=True, seeds=[(0, 1.6, 0)]), True)

    Tr_bad = Tr.copy()
    Pr = Vr[Tr_bad]; Nr = np.cross(Pr[:, 1] - Pr[:, 0], Pr[:, 2] - Pr[:, 0])
    bad_w = np.flatnonzero(Nr[:, 2] > 0.5)
    Tr_bad[bad_w] = Tr_bad[bad_w][:, ::-1]
    verify('control 6: room box with 1 wall inverted outward (2 tris)', check_mesh(Vr, Tr_bad, room=True, seeds=[(0, 1.6, 0)]), False)

    Vp = np.array([[-1.0, 0.5, 0.0], [1.0, 0.5, 0.0], [1.0, 2.5, 0.0], [-1.0, 2.5, 0.0]], float)
    Tp = np.array([[0, 1, 2], [0, 2, 3]], np.int64)
    verify('control 7: room with single-sided interior sheet', check_mesh(*_join((Vr, Tr), (Vp, Tp)), room=True, seeds=[(0, 1.6, 2.0)]), False)

    # Control 8: small watertight 5-sided ball (r=0.28 m) resting in open exterior air
    ang = np.linspace(0, 2 * math.pi, 6)[:-1]; th = np.linspace(0, math.pi, 4)
    Vb = []; Tb = []
    for i in range(5):
        for k in range(4):
            r = 0.28 * math.sin(th[k]); y = 2.0 - 0.28 * math.cos(th[k])
            Vb.append([3.0 + r * math.sin(ang[i]), y, 0.0 + r * math.cos(ang[i])])
    for i in range(5):
        j = (i + 1) % 5
        for k in range(3):
            a, b_, c_, d_ = i * 4 + k, j * 4 + k, j * 4 + k + 1, i * 4 + k + 1
            if k == 0: Tb.append([a, c_, d_])
            elif k == 2: Tb.append([a, b_, d_])
            else: Tb.extend([[a, b_, c_], [a, c_, d_]])
    verify('control 8: small closed 5-sided exterior sphere (r=0.28m)', check_mesh(*_join((V, T), (np.array(Vb), np.array(Tb, np.int64))), room=False), True)

    # Control 9: zero-distance back-to-back twin sheet in exterior air
    V_twin = np.vstack([V_fin, V_fin]); T_twin = np.vstack([T_fin, T_fin[:, ::-1] + 4])
    verify('control 9: zero-thickness back-to-back twin sheet', check_mesh(*_join((V, T), (V_twin, T_twin)), room=False), True)

    # Control 10: two overlapping watertight exterior boxes (overlapping solid interior must not false-positive)
    V_ov, T_ov = _make_box(-1.5, 0.2, -1.5, 1.5, 2.5, 1.5, inward=False)
    V_ov2, T_ov2 = _make_box(-1.5, 2.2, -1.2, 1.5, 3.0, 1.2, inward=False)
    verify('control 10: two overlapping watertight exterior boxes', check_mesh(*_join((V_ov, T_ov), (V_ov2, T_ov2)), room=False), True)

    print('SELFTEST:', 'PASS' if ok else 'FAIL')
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    args = sys.argv[1:]
    if '--selftest' in args:
        selftest()
    out_path = None
    if '--out' in args:
        i = args.index('--out')
        out_path = args[i + 1]
        args = args[:i] + args[i + 2:]
    results = []
    for p in args:
        r = check_file(p)
        results.append(r)
        print(f"{r['file']:32s} checked={r['triangles_checked']:7d}  DIRECT={r['direct_wrongway_tris']:6d} ({r['direct_wrongway_area_cm2']:10.1f} cm2)  TOTAL={r['wrongway_tris']:6d} ({r['wrongway_area_cm2']:10.1f} cm2)  [{r['seconds']:.1f}s]", flush=True)
        direct_bad = [b for b in r['bad'] if b['hop'] == 0]
        if 'top_direct_tags' in r and r['top_direct_tags']:
            print('  Top DIRECT root-cause tags:', flush=True)
            for tg, cnt, ar in r['top_direct_tags'][:15]:
                print(f"    {ar:9.1f} cm2  ({cnt:5d} tris)  {tg}", flush=True)
        elif direct_bad:
            buckets = defaultdict(lambda: [0, 0.0, None, None])
            for b in direct_bad:
                k = (round(b['at'][0], 0), round(b['at'][1], 0), round(b['at'][2], 0), b['material'])
                buckets[k][0] += 1; buckets[k][1] += b['area_cm2']; buckets[k][2] = b['at']; buckets[k][3] = b['normal']
            for k, (cnt, ar, at, nrm) in sorted(buckets.items(), key=lambda kv: -kv[1][1])[:10]:
                print(f"    DIRECT {ar:8.1f} cm2  ({cnt:4d} tris)  mat={k[3]:8s}  sample_at={at}  n={nrm}", flush=True)
    if out_path:
        compact = []
        for r in results:
            c = dict(r)
            c['bad_sample'] = c.pop('bad')[:500]
            compact.append(c)
        json.dump(compact, open(out_path, 'w'), indent=2)
