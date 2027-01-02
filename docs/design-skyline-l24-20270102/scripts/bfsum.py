import sys, mine_b as C, backface as B, collections, numpy as np
p = sys.argv[1]; V, T, mat, names, _ = C.load_many([p]); n, bad = B.scan(V, T, 'room' in p); c = collections.Counter(names[mat[k]] for k, _, _ in bad); leaf = sum(v for k, v in c.items() if k in ('leaf', 'goldleaf')); print(p, n, 'sight lines; backs of leaves and petals', leaf, '; anything else', len(bad) - leaf, dict(c))
