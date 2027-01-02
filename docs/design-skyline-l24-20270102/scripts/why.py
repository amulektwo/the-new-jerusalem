# same-plane overlaps traced to the lines of code that made them: why.py ext|room 2|1
import sys, importlib, collections, numpy as np, nk
nk.D = int(sys.argv[2]); kind = sys.argv[1]; org = []; real = nk.add
def add(vs, fs, mat, tone=.5):
    n0 = len(nk.F); real(vs, fs, mat, tone); f = sys._getframe(1); tr = []
    while f and len(tr) < 3:
        fn = f.f_code.co_filename.split('/')[-1]
        if fn.startswith('sun_'): tr.append(f'{fn[4:-3]}:{f.f_lineno}:{f.f_code.co_name}')
        f = f.f_back
    org.extend(['<'.join(tr[:2])] * (len(nk.F) - n0))
nk.add = add
import sun_parts, sun_ext, sun_room
for m in (sun_parts, sun_ext, sun_room): m.add = add
M = sun_ext if kind == 'ext' else sun_room; M.build(); L = nk.EXT if kind == 'ext' else nk.INT
V = np.array(nk.V); own = [i for i, f in enumerate(nk.F) for _ in range(len(f) - 2)]; T = np.array([(f[0], f[j], f[j + 1]) for f in nk.F for j in range(1, len(f) - 1)])
import mine_b as C
agg = collections.defaultdict(lambda: [0, 0., None])
for a, b, ar, W, n, vis, *_ in C.same_plane(V, T):
    if vis: k = tuple(sorted((org[own[a]], org[own[b]]))); q = agg[k]; q[0] += 1; q[1] += ar * 1e4; q[2] = (V[T[a]].mean(0).round(2).tolist(), np.round(n, 2).tolist(), nk.M[T[a][0]], nk.M[T[b][0]])
print(kind, nk.D, 'in view', sum(q[0] for q in agg.values()), 'pairs', round(sum(q[1] for q in agg.values())), 'cm2')
for k, q in sorted(agg.items(), key=lambda kv: -kv[1][1])[:45]: print(f'{q[0]:5d} {q[1]:8.1f}  {k[0]} | {k[1]}  {q[2]}')
