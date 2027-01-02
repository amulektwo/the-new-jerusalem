# plan_room.py [keys] (python with bpy) -> rooms/work/<key>_plan.json : where a person can walk in each room, where the doors are, the porch steps
# The city's walker is a disc of 0.75 m radius. People are kept 0.45 m from real surfaces, so walls are moved back by the difference.
import sys, os, json, math, re, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(ROOT, 'ext', 'tools'))
from common import B, REG, load, source
import bpy; from mathutils import Vector; from mathutils.bvhtree import BVHTree; from scipy import ndimage
S, WALK, R = .10, .45, .75; WORK = os.path.join(ROOT, 'rooms', 'work')
disc = lambda r: (lambda k: (lambda y, x: x*x+y*y <= (r/S)**2+.01)(*np.ogrid[-k:k+1, -k:k+1]))(int(math.ceil(r/S)))
def near(mask, r): return ndimage.distance_transform_edt(~mask)*S <= r+1e-6 if mask.any() else np.zeros_like(mask)
for key in sys.argv[1:] or [b['key'] for b in REG['buildings']]:
    b = B[key]; V, FC, M, T = load(os.path.join(ROOT, b['models']['room_desktop'])); mats = b['materials']['room_desktop']
    tri = []; 
    for f in FC:
        for j in range(1, len(f)-1): tri.append((f[0], f[j], f[j+1]))
    P = V[np.array(tri)]; bv = BVHTree.FromPolygons(V.tolist(), tri)
    x0, z0 = V[:, 0].min()-2.0, V[:, 2].min()-2.0; nx, nz = int((V[:, 0].max()+2.0-x0)/S)+1, int((V[:, 2].max()+2.0-z0)/S)+1
    O = np.zeros((nx, nz), bool)
    E = np.max([np.linalg.norm(P[:, (k+1) % 3]-P[:, k], axis=1) for k in range(3)], axis=0); band = (P[:, :, 1].max(1) > .34) & (P[:, :, 1].min(1) < 1.95)
    for lo, hi in ((0, .3), (.3, 1), (1, 3), (3, 99)):
        Q = P[band & (E >= lo) & (E < hi)]
        if not len(Q): continue
        m = max(2, int(math.ceil(min(hi, E[band].max())/(S*.8))))
        for a in range(m+1):
            for c in range(m+1-a):
                p = Q[:, 0]*(a/m)+Q[:, 1]*(c/m)+Q[:, 2]*(1-a/m-c/m); p = p[(p[:, 1] > .34) & (p[:, 1] < 1.95)]
                O[((p[:, 0]-x0)/S).astype(int), ((p[:, 2]-z0)/S).astype(int)] = True
    txt = open(os.path.join(ROOT, 'src', key, 'scripts', 'r.py' if key == 'l20' else 'r_room.py')).read()
    eye = eval(re.search(r"ROOM=\{'in':(\(\([^)]*\))" if key == 'l20' else r"'(?:in|door)': *(\(\([^)]*\))", txt).group(1)+',)')[0]
    hit = [h[0].z for x in np.linspace(-.5, .5, 11) for y in (.8, 1.2, 1.6) if (h := bv.ray_cast(Vector((x, y, min(eye[2], V[:, 2].max()-1.0))), Vector((0, 0, 1))))[0] is not None]; zi = float(np.median(hit))
    cell = lambda x, z: (int((x-x0)/S), int((z-z0)/S))
    free = ~near(O, WALK); lab, _ = ndimage.label(free)
    zin = None
    for d in np.arange(1.75, 3.4, .1):                      # the spot where you arrive inside: on the middle line, clear for the whole city walker
        i, k = cell(0, zi-d)
        if lab[i, k] and (ndimage.distance_transform_edt(~O)[i, k]*S > .55): zin = zi-d; break
    assert zin is not None, key+': no clear place to arrive'
    W = lab == lab[cell(0, zin)]; solid = ~W; near_ok = ndimage.distance_transform_edt(solid)*S
    K = ndimage.distance_transform_edt(solid)                # 0 on solid
    inner = ndimage.distance_transform_edt(solid)            # distance to walkable measured from inside the solid
    deep = ndimage.distance_transform_edt(solid) if False else ndimage.distance_transform_edt(solid)
    dist_to_walk = ndimage.distance_transform_edt(solid)*S   # for solid cells: metres to the nearest walkable cell
    Sd = solid & (dist_to_walk >= R-.02); left = solid & ~near(Sd, R) & (dist_to_walk > .12)
    thin = O & left; Sd |= thin; Wc = ~near(Sd, R); lab2, _ = ndimage.label(Wc & ~O); real = lab2 == lab2[cell(0, zin)] if lab2[cell(0, zin)] else np.zeros_like(W)
    # thin things (columns, lamp stands) block a wider ring than they need; if that shuts rooms off, shrink them to their middle line
    if real.sum() < .6*W.sum():
        Sd &= ~thin; t2 = thin & (ndimage.distance_transform_edt(thin) >= ndimage.maximum_filter(ndimage.distance_transform_edt(thin), 5)); Sd |= t2
        Wc = ~near(Sd, R); lab2, _ = ndimage.label(Wc); i = cell(0, zin); real = (lab2 == lab2[i]) if lab2[i] else np.zeros_like(W)
    rest, boxes = Sd.copy(), []                              # solid cells -> few big boxes; only cells within reach of a person matter
    rest &= near(W, R+.35)
    fill = Sd.copy()
    while rest.any():
        i, k = np.argwhere(rest)[0]; best = None
        for first in (0, 1):
            i1, k1, i00, k00 = i+1, k+1, i, k
            for turn in ((first, 1-first)):
                if turn == 0:
                    while i1 < nx and fill[i1, k00:k1].all(): i1 += 1
                    while i00 > 0 and fill[i00-1, k00:k1].all(): i00 -= 1
                else:
                    while k1 < nz and fill[i00:i1, k1].all(): k1 += 1
                    while k00 > 0 and fill[i00:i1, k00-1].all(): k00 -= 1
            g = rest[i00:i1, k00:k1].sum()
            if best is None or g > best[0]: best = (g, i00, i1, k00, k1)
        _, i00, i1, k00, k1 = best; rest[i00:i1, k00:k1] = False
        boxes.append([round(x0+(i00+i1)*S/2, 2), round(z0+(k00+k1)*S/2, 2), round((i1-i00)*S/2, 2), round((k1-k00)*S/2, 2)])
    # ---- outside: height of porch and steps on the way to the door
    Ve, Fe, _, _ = load(source(key, 'desktop')); be = BVHTree.FromPolygons(Ve.tolist(), Fe); door = json.load(open(os.path.join(ROOT, 'ext', 'work', key+'_colliders.json')))['door_z']; prof = []
    for z in np.arange(door-.4, door+12, .1):
        h = [r[0].y for x in (-1, -.5, 0, .5, 1) if (r := be.ray_cast(Vector((x, b['floor']+1.5, z)), Vector((0, 0, -1)).cross(Vector((1, 0, 0))) if False else Vector((0, -1, 0))))[0] is not None]
        prof.append(round(float(np.clip(np.median(h) if h else 0, 0, b['floor']+.2)), 2))
    while len(prof) > 1 and prof[-1] <= .03: prof.pop()
    fl = [r[0].y for x in np.linspace(-1, 1, 5) for z in np.linspace(zin-.5, zin+.5, 5) if (r := bv.ray_cast(Vector((x, 1.0, z)), Vector((0, -1, 0))))[0] is not None]
    out = dict(key=key, inner_door_z=round(zi, 2), arrive_z=round(zin, 2), outer_door_z=door, porch=[round(door-.4, 2), .1, prof], floor_at_arrival=round(float(np.median(fl)), 3), walk_m2=[round(float(W.sum()*S*S), 1), round(float(real.sum()*S*S), 1)], boxes=boxes,
               bounds=[round(float(V[:, 0].min()), 2), round(float(V[:, 0].max()), 2), round(float(V[:, 2].min()), 2), round(float(V[:, 2].max()), 2)], top=round(float(V[:, 1].max()), 2))
    json.dump(out, open(os.path.join(WORK, key+'_plan.json'), 'w')); np.save(os.path.join(WORK, key+'_plan.npy'), np.stack([O, W, real, Sd]))
    print(key, 'inner door', out['inner_door_z'], 'arrive', out['arrive_z'], 'floor there', out['floor_at_arrival'], 'walk m2 wanted/real', out['walk_m2'], 'boxes', len(boxes), 'porch top', max(prof), 'first step', prof[4:12], 'len', len(prof), flush=True)
