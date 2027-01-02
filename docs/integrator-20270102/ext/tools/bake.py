# bake.py [keys...]   (python with bpy)   -> ext/work/<key>_<level>.npz and .json, ext/work/<key>_colliders.json
# Colour x soft occlusion per corner, corner normals as rendered in the design pictures (35 deg sharp edges, jewel faces flat),
# and per vertex roughness, metalness, glow and a kind code. Materials are read from each building's own material functions.
import sys, os, json, math, numpy as np, bpy, mathutils
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import matspec

WORK = os.path.join(EXT, 'work'); os.makedirs(WORK, exist_ok=True)
# kind codes the city shader tells apart
PLAIN, MARBLE, STONE, GOLD, GEM, GLASS, LAMP, LEAF, FRUIT, SILK, WATER, PEARL, VGLASS, FOAM = range(14)
KIND = dict(marble=MARBLE, grey=MARBLE, plaza=MARBLE, shaft=MARBLE, rosestone=MARBLE, tile=MARBLE,
            jade=STONE, malachite=STONE, beryl=STONE, bluestone=STONE, gold=GOLD, goldleaf=GOLD,
            gem=GEM, deepgem=GEM, gemdark=GEM, gemlight=GEM, amber=GLASS, berylglass=GLASS, lightglass=GLASS, dawnblue=GLASS,
            glass=VGLASS, lamp=LAMP, leaf=LEAF, leafy=LEAF, lifeleaf=LEAF, fruit=FRUIT, silkivory=SILK, silkemerald=SILK,
            silkgold=SILK, silkpurple=SILK, bluesilk=SILK, water=WATER, livingwater=WATER, spray=FOAM, pearl=PEARL,
            wood=PLAIN, bark=PLAIN, bloom=PLAIN)
# water is opaque in the city, so the design's clear water becomes a deep clear blue-green (never pastel)
WATERC = dict(water=(.008, .120, .145), livingwater=(.012, .185, .200), spray=(.26, .62, .66))
# The twelve stones as the House of the Bow shows them in the city: same order and hue as the campaign's shared palette, deep cut.
DEEP = [(.010,.105,.040),(.006,.022,.26),(.030,.065,.16),(.0,.125,.032),(.145,.050,.010),(.105,.030,.008),(.135,.105,.004),(.0,.085,.095),(.28,.125,.004),(.025,.125,.010),(.23,.060,.004),(.070,.005,.17)]
# These buildings were designed with the old shared palette, which has light and pale stones (e.g. linear .34 .56 .86).
# Jason's rule is deep gleaming stones, no pastel, so their stones take DEEP, stone for stone. Empty this set to get the old colours back.
OLD_PALETTE = {'l23', 'l12', 'l13', 'l14', 'l17', 'l20', 'l25', 'l28'}
FOUNDATION_TOP = 1.05    # metres above ground: L24's jewelled base ends at 1.01, its next gems start at 2.0. Only its base is recoloured.

rng = np.random.RandomState(1)
dirs = rng.normal(size=(20, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]

def h3(a, b, c): return ((int(a)*73856093) ^ (int(b)*19349663) ^ (int(c)*83492791)) % 997 / 997.0

def surface(R, key, name, tone, faceY_top, facet, level):
    """-> (linear colour, roughness, metalness, glow, ao floor, kind)"""
    kind = KIND[name]; S = matspec.spec(R, name, tone)
    rough, metal, glow, floor = S['rough'], S['metal'], 0.0, 0.38
    col = np.array(S['base'], float)
    if kind == MARBLE: col = col*(1.0 + (tone - 0.5)*0.08); rough = max(rough, 0.24)
    elif kind == STONE: col = col*(1.0 + (tone - 0.5)*0.12); rough = max(rough, 0.14)
    elif kind == GOLD: rough = max(rough, 0.26)
    elif kind == PEARL: rough, metal = 0.22, 0.05
    elif kind == GEM:
        deep = name == 'gem' and (key in OLD_PALETTE or (key == 'l24' and faceY_top <= FOUNDATION_TOP))
        if deep: col = np.array(DEEP[min(11, int(tone*16))])
        # cut stone: flat facets, each throwing back its own share of light (the House of the Bow's spread for deep stones)
        v = h3(facet[0]*31+facet[3], facet[1]*31+facet[4], facet[2]*31+facet[5])
        if level == 'far': col = col*(0.90 + 0.50*v)       # one flat face per stone from far away: keep each near its own colour
        else: col = col*(0.40 + 1.60*v if deep or (key not in OLD_PALETTE and key != 'l24') else 0.55 + 0.60*v)
        rough, metal, floor = 0.05, 0.35, 0.65
        glow = {'gemdark': 0.04, 'gemlight': 0.30}.get(name, 0.18)
    elif kind in (GLASS, VGLASS):
        centre_c = np.array(matspec._ev(R.M(name).node_tree.nodes['Principled BSDF'].inputs['Emission Color'], {'tone': tone, 'unknown_fac': 0.0}))
        col = centre_c*0.35 + col*0.65 if kind == GLASS else centre_c*0.70    # deep by day; the shader lights it at night
        rough, metal, floor = 0.08, 0.0, 0.85
        glow = 0.20 if kind == GLASS else 0.30
    elif kind == LAMP: col, rough, glow, floor = np.array(S['emis']), 0.4, 1.0, 0.9
    elif kind == LEAF:
        v = h3(facet[3], facet[4], facet[5])
        col = col*(0.70 + 0.75*v)*np.array((1.0 + 0.45*(v > 0.7), 1.0, 1.0))
        rough, glow, floor = max(rough, 0.45), 0.07, 0.5
    elif kind == FRUIT: rough, glow, floor = 0.18, 0.08, 0.6
    elif kind == SILK: rough, floor = 0.34, 0.45
    elif kind in (WATER, FOAM):
        col = np.array(WATERC[name]); rough, metal, floor = (0.06, 0.0, 0.7) if kind == WATER else (0.15, 0.0, 0.75)
        glow = 0.05 if kind == WATER else 0.12
    return col, rough, metal, glow, floor, kind

# Far models have panes and trims a few millimetres to centimetres in front of their walls, which would stipple at a few hundred
# metres. Each such face gets a layer number (1, 2) and the shader draws it that much nearer in DEPTH only; nothing moves.
# A face never gets a lower layer than one lying behind it within reach of that nudge, so the order of surfaces is kept.
def layers(V, FC, fn, names):
    bvh = BVHTree.FromPolygons(V.tolist(), FC, epsilon=0.0); behind = [{} for _ in FC]
    for i, f in enumerate(FC):
        p = V[f]; n = mathutils.Vector(fn[i])
        if n.length < 0.5: continue
        for w in ((1/3, 1/3, 1/3), (.8, .1, .1), (.1, .8, .1), (.1, .1, .8)):
            q = mathutils.Vector(p[0]*w[0] + p[1]*w[1] + p[2]*w[2]); start = q + n*0.0005
            for _ in range(8):
                h = bvh.ray_cast(start, -n, 0.18 - (q - start).dot(n))
                if h[0] is None: break
                gap = (q - h[0]).dot(n)
                if h[2] != i and h[1].dot(n) > 0.99 and gap > 0.0004: behind[i][h[2]] = min(gap, behind[i].get(h[2], 1.0))
                start = h[0] - n*0.0005
    L = [0]*len(FC)
    for _ in range(4):
        L = [min(2, max([L[j] + (1 if gap <= 0.031 and names[j] != names[i] else 0) for j, gap in behind[i].items()], default=0)) for i in range(len(FC))]
    return L

# Thin leaves and petals are shells: a front face and a back face a millimetre apart. The material draws both sides, so the two
# can trade places on screen. Give both the shading of the more open side, and the swap cannot be seen.
def twins(V, FC, fn):
    bvh = BVHTree.FromPolygons(V.tolist(), FC, epsilon=0.0); out = set()
    for i, f in enumerate(FC):
        n = mathutils.Vector(fn[i])
        if n.length < 0.5: continue
        q = mathutils.Vector(V[f].mean(0))
        for side in (n, -n):
            h = bvh.ray_cast(q - side*0.00001, -side, 0.004)
            for _ in range(2):
                if h[0] is None or h[2] != i: break
                h = bvh.ray_cast(h[0] - side*0.0001, -side, 0.004)
            if h[0] is not None and h[2] != i and h[1].dot(n) < -0.98: out.add(i); out.add(h[2]); break
    return out

def bake(key, level, R):
    path = source(key, level); V, FC, M, T = load(path); mats = B[key]['materials'][MODELKEY[level]]
    me = bpy.data.meshes.new(key + level); me.from_pydata(V.tolist(), [], FC); me.update()
    assert len(me.polygons) == len(FC), 'Blender dropped faces'
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(35))
    cn = np.array([c.vector[:] for c in me.corner_normals]); fn = np.array([p.normal[:] for p in me.polygons])
    me.calc_loop_triangles()
    tl = [tuple(t.loops) for t in me.loop_triangles]; tp = [t.polygon_index for t in me.loop_triangles]
    lv = [l.vertex_index for l in me.loops]
    assert len(tl) == tris(FC)
    lo = float(V[:, 1].min()); gy = min(-0.02, lo - 0.01); g = [(-80, gy, -80), (-80, gy, 80), (80, gy, 80), (80, gy, -80)]; n0 = len(V)
    occl = BVHTree.FromPolygons(V.tolist() + g, FC + [[n0, n0+1, n0+2, n0+3]], epsilon=0.0)
    cache = {}
    def occ(p, n):
        k = (round(p[0], 2), round(p[1], 2), round(p[2], 2), round(n[0], 1), round(n[1], 1), round(n[2], 1))
        v = cache.get(k)
        if v is None:
            o = mathutils.Vector(p + n*0.03); hit = 0.0
            for d in dirs:
                if d[0]*n[0] + d[1]*n[1] + d[2]*n[2] < 0: d = -d
                h = occl.ray_cast(o, mathutils.Vector(d), 3.5)
                if h[3] is not None: hit += 1.0 - 0.5*h[3]/3.5
            v = cache[k] = 1.0 - hit/len(dirs)
        return v
    twin = twins(V, FC, fn)
    P, N, C, A, I, D = [], [], [], [], [], {}
    layer = layers(V, FC, fn, [mats[str(int(M[f[0]]))] for f in FC]) if level == 'far' else [0]*len(FC)
    surf, memo, kinds = {}, {}, {}
    for t, f in zip(tl, tp):
        face = FC[f]; v0 = face[0]; name = mats[str(int(M[v0]))]; tone = float(T[v0])
        if f not in surf:
            s = np.round(fn[f]/0.07); c = V[face].mean(0); q = np.round(c/0.16)
            facet = (s[0], s[1], s[2], q[0], q[1], q[2]); top = float(V[face, 1].max())
            kind = KIND[name]
            mk = (name, round(tone, 3), top <= FOUNDATION_TOP, facet if kind == GEM else None, facet[3:] if kind == LEAF else None)
            got = memo.get(mk)
            if got is None: got = memo[mk] = surface(R, key, name, tone, top, facet, level)
            surf[f] = got
        col, rough, metal, glow, floor, kind = surf[f]
        kinds[name] = kinds.get(name, 0) + 1
        attr = (int(round(rough*255)), int(round(metal*255)), int(round(min(1, glow)*255)), kind*16 + layer[f])
        ab = bytes(attr)
        for l in t:
            v = lv[l]; n = fn[f] if kind == GEM else cn[l]
            ln = math.sqrt(n[0]*n[0] + n[1]*n[1] + n[2]*n[2]); n = n/ln if ln > 1e-9 else np.array((0.0, 1.0, 0.0))
            ao = floor + (1.0 - floor)*(max(occ(V[v], n), occ(V[v], -n)) if f in twin else occ(V[v], n))
            cq = np.round(np.clip(col*ao, 0, 1)*65535).astype(np.uint16)
            nq = np.round(n*127).astype(np.int8)
            k = (v, nq.tobytes(), cq.tobytes(), ab)
            j = D.get(k)
            if j is None: j = D[k] = len(P); P.append(V[v]); N.append(n); C.append(cq); A.append(attr)
            I.append(j)
    assert len(I) == 3*tris(FC)
    np.savez(os.path.join(WORK, f'{key}_{level}.npz'), p=np.asarray(P, np.float32), n=np.asarray(N, np.float32), c=np.asarray(C, np.uint16), a=np.asarray(A, np.uint8), i=np.asarray(I, np.uint32))
    used = np.unique(np.array([v for f in FC for v in f]))
    meta = dict(key=key, level=level, source=os.path.relpath(path, ROOT), source_sha256=sha(path), tris_in=tris(FC), min=V[used].min(0).tolist(), max=V[used].max(0).tolist(), verts=len(P), materials=kinds)
    json.dump(meta, open(os.path.join(WORK, f'{key}_{level}.json'), 'w'), indent=1)
    print(key, level, 'tris', meta['tris_in'], 'verts', len(P), 'rays cached', len(cache), 'shell faces', len(twin), flush=True)
    bpy.data.meshes.remove(me)
    if level == 'desktop': colliders(key, V, [[V[lv[l]] for l in t] for t in tl], occl)

# half width of the way kept open to the front door, metres (walker radius in the city is 0.75)
WAY = 1.5
def colliders(key, V, tri, bvh):
    from scipy import ndimage
    tri = np.array(tri); S = 0.5
    x0 = math.floor(V[:, 0].min()/S)*S - S; z0 = math.floor(V[:, 2].min()/S)*S - S
    nx = int(math.ceil((V[:, 0].max() - x0)/S)) + 1; nz = int(math.ceil((V[:, 2].max() - z0)/S)) + 1
    grid = np.zeros((nx, nz), bool)
    m = 16
    for a in range(m+1):
        for b in range(m+1-a):
            p = tri[:, 0]*(a/m) + tri[:, 1]*(b/m) + tri[:, 2]*(1 - a/m - b/m); p = p[(p[:, 1] > 0.55) & (p[:, 1] < 2.0)]
            ix = ((p[:, 0]-x0)/S).astype(int); iz = ((p[:, 2]-z0)/S).astype(int); k = (ix >= 0) & (ix < nx) & (iz >= 0) & (iz < nz); grid[ix[k], iz[k]] = True
    solid = ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(grid, 8), iterations=5))[8:-8, 8:-8] | grid
    # the front door: the median first surface met walking in along the middle line, at chest height above the floor
    hits = []
    for x in np.linspace(-0.6, 0.6, 13):
        for y in (B[key]['floor'] + 1.2, B[key]['floor'] + 1.8):
            r = bvh.ray_cast(mathutils.Vector((x, y, 60.0)), mathutils.Vector((0, 0, -1)))
            if r[0] is not None: hits.append(r[0].z)
    door = float(np.median(hits))
    for i in range(nx):
        cx = x0 + (i+0.5)*S
        if abs(cx) < WAY:
            for k in range(nz):
                if z0 + k*S >= door - 0.3: solid[i, k] = False
    boxes, left = [], solid.copy()
    for i in range(nx):
        for k in range(nz):
            if not left[i, k]: continue
            k1 = k
            while k1 < nz and left[i, k1]: k1 += 1
            i1 = i+1
            while i1 < nx and left[i1, k:k1].all(): i1 += 1
            left[i:i1, k:k1] = False
            boxes.append([round(x0+(i+i1)*S/2, 3), round(z0+(k+k1)*S/2, 3), round((i1-i)*S/2, 3), round((k1-k)*S/2, 3)])
    json.dump(dict(door_z=round(door, 3), way_half=WAY, boxes=boxes), open(os.path.join(WORK, f'{key}_colliders.json'), 'w'))
    print(key, 'collider boxes', len(boxes), 'door z', round(door, 2), flush=True)

def colliders_only(key):
    V, FC, M, T = load(source(key, 'desktop'))
    me = bpy.data.meshes.new(key); me.from_pydata(V.tolist(), [], FC); me.update(); me.calc_loop_triangles()
    colliders(key, V, [[V[v] for v in t.vertices] for t in me.loop_triangles], BVHTree.FromPolygons(V.tolist(), FC)); bpy.data.meshes.remove(me)

if __name__ == '__main__':
    only = '--colliders' in sys.argv
    keys = [a for a in sys.argv[1:] if not a.startswith('-')] or [b['key'] for b in REG['buildings']]
    for key in keys:
        if only: colliders_only(key); continue
        R = matspec.library(key)
        for level in (['far'] if '--far' in sys.argv else LEVELS): bake(key, level, R)
