# bake_room.py <key> <desktop|tablet> [samples]   (python with bpy) -> rooms/work/<key>_<level>.npz and .json
# Light of a kept room, per corner, traced with the building's OWN design lamps and materials: its r_room.py is run as written,
# and only the last line (take the picture) is replaced. Big faces are cut smaller first (same surface, more corners).
# The method is the one of the House of the Bow's room (src/l15/stage-room/tools/bake_room.py), made general.
import sys, os, json, time, re, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(ROOT, 'ext', 'tools'))
key, level = sys.argv[1], sys.argv[2]; SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 32
WORK = os.path.join(ROOT, 'rooms', 'work'); os.makedirs(WORK, exist_ok=True)
from common import B, load, sha
import bpy, matspec
t0 = time.time(); b_ = B[key]; rel = b_['models']['room_' + level]; src = os.path.join(ROOT, rel); mats = b_['materials']['room_' + level]
V, FC, M, T = load(src)
# the twelve stones as the House of the Bow and the outsides show them in the city: deep, no pastel
DEEP = [(.010,.105,.040),(.006,.022,.26),(.030,.065,.16),(.0,.125,.032),(.145,.050,.010),(.105,.030,.008),(.135,.105,.004),(.0,.085,.095),(.28,.125,.004),(.025,.125,.010),(.23,.060,.004),(.070,.005,.17)]
OLD_PALETTE = {'l23', 'l12', 'l13', 'l14', 'l17', 'l20', 'l24'}
PLAIN, MARBLE, WATER, GEM, LEAF, SILK, PANE, LAMP, CRYSTAL, PEARL, GOLD, FOAM = range(12)
KIND = dict(marble=MARBLE, floor=MARBLE, grey=MARBLE, jade=MARBLE, lapis=MARBLE, shaft=MARBLE, rosestone=MARBLE, malachite=MARBLE, beryl=MARBLE, bluestone=MARBLE, tile=MARBLE, sapstone=MARBLE,
            gem=GEM, deepgem=GEM, gemdark=GEM, gemlight=GEM, leaf=LEAF, leafy=LEAF, lifeleaf=LEAF, bloom=LEAF, fruit=PLAIN, bark=PLAIN,
            silkivory=SILK, silkemerald=SILK, silkgold=SILK, silkpurple=SILK, bluesilk=SILK, velvet=SILK, cloth=SILK,
            amber=PANE, glass=PANE, sapphire=PANE, berylglass=PANE, lightglass=PANE, dawnblue=PANE, flame=LAMP, lamp=LAMP, lantern=PANE, crystal=CRYSTAL, pearl=PEARL,
            gold=GOLD, goldleaf=GOLD, palegold=GOLD, water=WATER, livingwater=WATER, spray=FOAM, plaster=PLAIN, wood=PLAIN, oak=PLAIN, paper=PLAIN, books=PLAIN, shade=PLAIN)
WATERC = dict(water=(.008,.120,.145), livingwater=(.012,.185,.200), spray=(.50,.80,.80))
used = sorted({int(M[f[0]]) for f in FC}); assert all(mats[str(k)] in KIND for k in used), [mats[str(k)] for k in used if mats[str(k)] not in KIND]

# ---- the design scene: materials and lamps of the building's own picture script
R = matspec.library(key); S = os.path.join(ROOT, 'src', key, 'scripts'); got = {}
def no_picture(path, eye, look, fov=50, res=(1, 1), spp=0, expo=0.0, threads=0, clip=0): got['expo'] = expo
R.shoot = no_picture
if key == 'l20': name, argv = 'r.py', ['room', 'in', src, 'night', 'x.png', '8', '8', '1']
else:
    name = 'r_room.py'; text = open(os.path.join(S, name)).read()
    argv = ['door', src, 'x.png', '1', '8'] if 'studio' in text.split('from math')[0] else ['in', src]
text = open(os.path.join(S, name)).read(); os.chdir(WORK); sys.path.insert(0, S); keep = sys.argv; sys.argv = [name] + argv
exec(compile(text, name, 'exec'), {'__name__': '__main__', '__file__': os.path.join(S, name)}); sys.argv = keep; assert 'expo' in got, 'the picture line was not reached'
lamps = sorted(([o.data.energy, [round(o.location.x, 3), round(o.location.z, 3), round(-o.location.y, 3)]] for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'POINT'), reverse=True)

# ---- triangles with the same smooth normals as the pictures
me = bpy.data.meshes.new('n'); me.from_pydata(V.tolist(), [], FC); me.update(); assert len(me.polygons) == len(FC)
me.polygons.foreach_set('use_smooth', [True]*len(FC)); me.set_sharp_from_angle(angle=np.radians(35))
cn = np.array([c.vector[:] for c in me.corner_normals]); fn = np.array([p.normal[:] for p in me.polygons]); me.calc_loop_triangles()
tl = np.array([t.loops[:] for t in me.loop_triangles]); tp = np.array([t.polygon_index for t in me.loop_triangles]); lv = np.array([l.vertex_index for l in me.loops]); NT = len(tl)
P = V[lv[tl]]; N = cn[tl].copy(); mid = np.array([int(M[FC[k][0]]) for k in tp]); ton = np.array([float(T[FC[k][0]]) for k in tp])
kinds = np.array([KIND[mats[str(k)]] if str(k) in mats else -1 for k in range(max(used)+1)]); kd = kinds[mid]; flat = kd == GEM; N[flat] = fn[tp[flat]][:, None, :]
area = lambda P: np.linalg.norm(np.cross(P[:, 1]-P[:, 0], P[:, 2]-P[:, 0]), axis=1).sum()/2
area0 = area(P); P0, N0, mid0, ton0, pid0 = P, N, mid, ton, tp
parea = np.array([p.area for p in me.polygons])
rough_ok = np.array([k in (GOLD, GEM, LEAF, PANE, LAMP, CRYSTAL, FOAM) for k in range(12)])
def cut(LMAX):
    P, N, mid, ton, pid = P0, N0, mid0, ton0, pid0
    while True:                                  # split the longest edge until none is too long; neighbours split the same edge at the same middle
        E = np.stack([np.linalg.norm(P[:, (k+1) % 3]-P[:, k], axis=1) for k in range(3)], 1); k = E.argmax(1); b = E.max(1) > LMAX*np.where(rough_ok[kinds[mid]], 5., 1.)
        if not b.any(): return P, N, mid, ton, pid
        idx = np.where(b)[0]; kk = k[idx]; a, c, o = P[idx, kk], P[idx, (kk+1) % 3], P[idx, (kk+2) % 3]; na, nc, no = N[idx, kk], N[idx, (kk+1) % 3], N[idx, (kk+2) % 3]
        m = (a+c)/2; nm = na+nc; nm /= np.linalg.norm(nm, axis=1)[:, None]+1e-12
        P = np.vstack([P[~b], np.stack([a, m, o], 1), np.stack([m, c, o], 1)]); N = np.vstack([N[~b], np.stack([na, nm, no], 1), np.stack([nm, nc, no], 1)]); mid = np.r_[mid[~b], mid[idx], mid[idx]]; ton = np.r_[ton[~b], ton[idx], ton[idx]]; pid = np.r_[pid[~b], pid[idx], pid[idx]]
CAP = {'desktop': max(300000, NT*1.25), 'tablet': max(110000, NT*1.25)}[level]
for LMAX in ((.50, .58, .68, .80, .95, 1.15, 1.4, 1.8, 2.4) if level == 'desktop' else (.75, .85, 1.0, 1.2, 1.45, 1.8, 2.4)):
    P, N, mid, ton, pid = cut(LMAX)
    if len(P) <= CAP: break
area1 = area(P); assert abs(area1/area0-1) < 1e-5; n = len(P); kd = kinds[mid]
pool = (key == 'l18') & (kd == GEM) & (fn[pid][:, 1] > .9) & (parea[pid] > .25)      # L18 draws its water with the jewel material: in the city it is living water
print(key, level, 'model', NT, 'cut', n, 'edge', LMAX, 'lamps', len(lamps), 'set up', round(time.time()-t0), 's', flush=True)

# ---- one light per place and facing: corners that share both are traced once
fnn = np.cross(P[:, 1]-P[:, 0], P[:, 2]-P[:, 0]); fnn /= np.linalg.norm(fnn, axis=1)[:, None]+1e-12
q = P*.80+P.mean(1, keepdims=True)*.20+fnn[:, None, :]*.004     # every triangle a little small and a hair in front of itself: no corner is buried in the next piece
kq = np.c_[np.round(P.reshape(-1, 3)/.003), np.round(N.reshape(-1, 3)*6), np.repeat(mid, 3)].astype(int); _, inv = np.unique(kq, axis=0, return_inverse=True); inv = inv.ravel()
cache = os.path.join(WORK, f'{key}_{level}-light.npy')
if os.path.exists(cache) and np.load(cache, mmap_mode='r').shape == (n*3, 3): Lr = np.load(cache).astype(float)
else:
    b = bpy.data.meshes.new('bake'); b.from_pydata([R.T(tuple(p)) for p in q.reshape(-1, 3)], [], [(3*i, 3*i+1, 3*i+2) for i in range(n)]); b.update(); ob = bpy.data.objects.new('bake', b); bpy.context.scene.collection.objects.link(ob)
    mt = bpy.data.materials.new('w'); mt.use_nodes = True; bs = mt.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (1, 1, 1, 1); bs.inputs['Roughness'].default_value = 1; bs.inputs['Specular IOR Level'].default_value = 0; b.materials.append(mt)
    for k_ in ('visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_shadow', 'visible_camera'): setattr(ob, k_, k_ == 'visible_camera')
    at = b.color_attributes.new('L', 'FLOAT_COLOR', 'CORNER'); b.color_attributes.active_color = at; sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.diffuse_bounces = 4; cy.max_bounces = 6; cy.sample_clamp_indirect = 6
    sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', '2'))
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob; bk = sc.render.bake; bk.use_pass_direct = bk.use_pass_indirect = True; bk.use_pass_color = False; bk.target = 'VERTEX_COLORS'
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
    Lr = np.empty(n*3*4, np.float32); at.data.foreach_get('color', Lr); Lr = Lr.reshape(-1, 4)[:, :3].astype(float); np.save(cache, Lr.astype(np.float32))
t1 = time.time()
w = np.bincount(inv); A = np.stack([np.bincount(inv, np.minimum(Lr[:, c], 12.)) for c in range(3)], 1)/w[:, None]
# ---- a corner of a wall that hides behind a column is black and would smear into what can be seen: lift it toward the light of its own surface close by
from scipy.spatial import cKDTree
_, first = np.unique(inv, return_index=True); pp = P.reshape(-1, 3)[first]; pn = N.reshape(-1, 3)[first]; pm = np.repeat(mid, 3)[first]; U = A.copy(); lum = A.mean(1)
for mm in np.unique(pm):
    k_ = np.where(pm == mm)[0]
    if len(k_) < 12: continue
    # corners that no light reaches at all are buried in another piece: they neither judge nor feed their neighbours
    seen = lum[k_] > .04*np.median(lum); src_ = k_[seen]
    if len(src_) < 12: continue
    big = KIND[mats[str(mm)]] in (MARBLE, PLAIN, PEARL); X = np.c_[pp[k_], pn[k_]*1.5]; kk = min(64 if big else 24, len(src_)); ds, ne = cKDTree(np.c_[pp[src_], pn[src_]*1.5]).query(X, k=kk, distance_upper_bound=3.2, workers=2); ok = ne < len(src_); ne = np.where(ok, ne, 0)
    ll = np.where(ok, lum[src_][ne], np.nan); ll[~ok.any(1), 0] = lum[k_][~ok.any(1)]; hi = np.nanpercentile(ll, 70, axis=1); low = (lum[k_] < .72*hi) & ok.any(1); good = (ll >= .8*hi[:, None]) & ok; w_ = good/ds.clip(.05, 9); w_[~ok] = 0
    av = (A[src_][ne]*w_[:, :, None]).sum(1)/(w_.sum(1)[:, None]+1e-9); U[k_[low]] = av[low]*np.where(seen[low], .80, .88)[:, None]
    if big:                                                # grain of the tracing: even it out along the same flat or round surface
        ds, ne = cKDTree(X).query(X, k=min(10, len(k_)), distance_upper_bound=.6, workers=2); ok = ne < len(k_); ne = np.where(ok, ne, 0); w_ = ok/(.15+np.where(ok, ds, 0)); G_ = U[k_]; U[k_] = .35*G_+.65*(G_[ne]*w_[:, :, None]).sum(1)/w_.sum(1)[:, None]
Lr = U[inv].reshape(-1, 3, 3)
# ---- colour: the building's own material colour times the light. Stones deep. Panes and lamps give their own light.
h = np.round(fnn/.07).astype(int); pc = np.array([p.center[:] for p in me.polygons])[pid]; cen = np.round(pc/.16).astype(int); hv = ((h[:, 0]*73856093) ^ (h[:, 1]*19349663) ^ (h[:, 2]*83492791) ^ (cen[:, 0]*31+cen[:, 1]*17+cen[:, 2]*7)) % 997/997.; hv[(kd == GEM) & (parea[pid] > .12)] = .3      # a big sheet of stone is one colour, not a patchwork
memo = {}; C = np.empty((n, 3, 3))
def base(m, t):
    nm = mats[str(m)]; k = (nm, round(t, 3))
    if k not in memo:
        s = matspec.spec(R, nm, t); c = np.array(s['base'], float); kd_ = KIND[nm]
        if kd_ == PANE: e_ = np.clip(np.array(s['emis']), 0, 1); c = e_**1.9*max(.85, min(1.2, s['es'])); c = c*((1., .86, 1.) if c[0] > c[1] > c[2] else (1., 1., 1.))
        elif kd_ == LAMP: c = np.array((2.6, 2.1, 1.35))
        elif kd_ in (WATER, FOAM): c = np.array(WATERC[nm])
        elif kd_ == GEM and nm == 'gem' and key in OLD_PALETTE: c = np.array(s['base'])**1.7*.62            # the approved stone, same hue, cut deep: no pastel
        elif nm in ('gold', 'goldleaf'): c = np.array((.90, .52, .15))
        elif nm in ('wood', 'oak', 'bark'): c = c*np.array((.92, 1.20, 1.10))      # the city's picture turns brown toward red: lean it back
        if nm == 'lantern': c = np.array((1.25, .72, .24))
        memo[k] = c
    return memo[k]
own = np.array([base(m, t) for m, t in zip(mid.tolist(), ton.tolist())]); own[kd == GEM] *= (.5+1.6*hv[kd == GEM])[:, None]; own[kd == LEAF] *= (.75+.6*hv[kd == LEAF])[:, None]
own[pool] = (.006, .105, .115); kd = np.where(pool, WATER, kd); lit = np.isin(kd, (PANE, LAMP)); C = own[:, None, :]*np.where(lit[:, None, None], 1., Lr+np.where(kd == GEM, .45, 0.)[:, None, None])
SC = 4.0; c16 = np.round(np.clip(C/SC, 0, 1)*65535).astype(np.uint16).reshape(-1, 3); p = P.reshape(-1, 3).astype(np.float32); nn = N.reshape(-1, 3); nn = nn/(np.linalg.norm(nn, axis=1)[:, None]+1e-12); k3 = np.repeat(kd, 3)
ky = np.c_[np.round(p*4000).astype(np.int64), np.round(nn*127).astype(np.int64), c16//24, k3]; _, first, ix = np.unique(ky, axis=0, return_index=True, return_inverse=True)
np.savez(os.path.join(WORK, f'{key}_{level}.npz'), p=p[first], n=nn[first].astype(np.float32), c=c16[first], k=k3[first].astype(np.uint8), i=ix.ravel().astype(np.uint32))
json.dump(dict(key=key, level=level, source=rel, source_sha256=sha(src), samples=SPP, tris_model=NT, tris_in=n, edge=LMAX, surface_m2=[round(area0, 3), round(area1, 3)], scale=SC, min=P.reshape(-1, 3).min(0).tolist(), max=P.reshape(-1, 3).max(0).tolist(), lamps=lamps, expo=got['expo'], light_median=float(np.median(Lr)), corners=len(first)), open(os.path.join(WORK, f'{key}_{level}.json'), 'w'), indent=1)
print(key, level, 'DONE corners', len(first), 'light', np.percentile(Lr, [1, 50, 99]).round(3).tolist(), 'total', round(time.time()-t0), 's', flush=True)
