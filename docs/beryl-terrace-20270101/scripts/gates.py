# The gates for one model. python gates.py <model.npz>: triangles, footprint, faces lying on each other in view, floating pieces, bad faces
from plan import *
import npzlib, coplanar, floating, hashlib
p = sys.argv[1]; nm = os.path.basename(p)[:-4]; LIM = dict(terrace_ext_desktop=120000, terrace_ext_tablet=45000, terrace_room_desktop=300000, terrace_room_tablet=100000, terrace_room_phone=60000, terrace_far=2500)
V, F, M = npzlib.load(p); T, fm, fid = npzlib.triangles(V, F, M); P = V[T]; ar = .5 * np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1); lo, hi = V[np.unique(T)].min(0), V[np.unique(T)].max(0)
res = [r for r in coplanar.find(V, T) if r[4]]; vis = 0
if res: fr = coplanar.visibility(V, T, [(np.asarray(r[1]) if len(np.shape(r[1])) else None, r[5]) for r in res], ground=False) if False else None
tot = sum(r[0] for r in res) * 1e4
fl = [c for c in floating.find(V, T, ground=.12 + (FL if 'room' in nm else 0)) if (c[2] - c[1]).max() > .15 and c[4] > 0]
ok = len(T) <= LIM.get(nm, 9e9); foot = lo[0] >= -10.001 and hi[0] <= 10.001 and lo[2] >= -7.001 and hi[2] <= 7.001
print(f'{nm:22s} triangles {len(T):7d} of {LIM.get(nm,0):7d} {"PASS" if ok else "FAIL"} | size x {lo[0]:.2f}..{hi[0]:.2f} y {lo[1]:.2f}..{hi[1]:.2f} z {lo[2]:.2f}..{hi[2]:.2f} footprint {"PASS" if foot else "FAIL"} | same-plane faces {tot:.1f} cm2 ({len(res)}) {"PASS" if tot < .05 else "LOOK"} | floating {len(fl)} {"PASS" if not fl else "LOOK"} | materials {len(set(fm.tolist()))} | {os.path.getsize(p)/1e6:.2f} MB | bad numbers {int((~np.isfinite(V)).sum())} | sha256 {hashlib.sha256(open(p,"rb").read()).hexdigest()[:16]}')
for c in sorted(fl, key=lambda c: -(c[2] - c[1]).max())[:8]: print('    floating: size', np.round(c[2] - c[1], 2).tolist(), 'at', np.round((c[1] + c[2]) / 2, 2).tolist(), MATS[fm[c[3]]], f'gap {c[4]:.2f} m')
for r in sorted(res, key=lambda r: -r[0])[:5]: print('    same plane:', round(r[0] * 1e4, 1), 'cm2 at', np.round(P[r[2]].mean(0), 2).tolist(), MATS[fm[r[2]]], '/', MATS[fm[r[3]]])
