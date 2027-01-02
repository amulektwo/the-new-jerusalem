# if outside air reaches the hollow inside of the shell, print the way in
import sys, numpy as np, mine_b as C
from collections import deque
p = sys.argv[1]; V, T, *_ = C.load_many([p]); A = C.Air(V, T, False, None, h=float(sys.argv[2]) if len(sys.argv) > 2 else .09); h, lo, a = A.h, A.lo, A.air
ix = lambda q: tuple(((np.array(q) - lo) / h).astype(int)); t = [q for q in ((0, 5.9, -.7), (0, 3, -.7), (5, 4, -.7), (0, 12, -.7), (-5, 3, 1)) if a[ix(q)]]
print(p, 'cell', round(h, 3), 'inside points reached by outside air:', t)
if t:
    s = ix(t[0]); prev = {s: None}; dq = deque([s]); end = None
    while dq:
        c = dq.popleft(); x, y, z = lo + (np.array(c) + .5) * h
        if abs(x) > 10.3 or z > 5.1 or z < -5.25 or y > 16.2: end = c; break
        for d in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
            n = (c[0]+d[0], c[1]+d[1], c[2]+d[2])
            if n not in prev and all(0 <= n[i] < a.shape[i] for i in range(3)) and a[n]: prev[n] = c; dq.append(n)
    L = []
    while end: L.append((lo + (np.array(end) + .5) * h).round(2).tolist()); end = prev[end]
    print(L[:40:2])
