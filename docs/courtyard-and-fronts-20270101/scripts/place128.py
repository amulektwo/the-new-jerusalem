# Where the four fronts go on the 128 houses: reach of every new front tested against all other houses, the 32 landmark places, the river walk and the avenues; and neighbours made different.
import json, math, collections, sys
H = json.load(open(sys.argv[1])); L = [s for s in json.load(open(sys.argv[2]))['sites']] if isinstance(json.load(open(sys.argv[2])), dict) else json.load(open(sys.argv[2]))
DIM = {0: (16.3, 10.5), 1: (15, 15), 2: (13.5, 13.5), 3: (18.3, 14)}; FAM = {0: 'Arcade', 1: 'Dome', 2: 'Spire', 3: 'Courtyard'}; REACH = {0: 3.58, 1: 2.73, 2: 1.74, 3: 3.58}        # how far the new front stands out from the door wall (Dome 10.23 and Spire 8.49 m from the centre, from their own sheets)
def box(x, z, ry, x0, x1, z0, z1): c, s = math.cos(ry), math.sin(ry); return [(x + u * c + v * s, z - u * s + v * c) for u, v in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]
def gap(a, b):                                              # negative = overlap depth, positive = distance along the best separating axis
    best = -1e9
    for P in (a, b):
        for i in range(4):
            ex, ez = P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]; n = math.hypot(ex, ez); nx, nz = ez / n, -ex / n; pa = [x * nx + z * nz for x, z in a]; pb = [x * nx + z * nz for x, z in b]; best = max(best, max(min(pb) - max(pa), min(pa) - max(pb)))
    return best
def body(h): W, D = DIM[h['arch']]; return box(h['x'], h['z'], h['ry'], -W / 2 * h['sx'], W / 2 * h['sx'], -D / 2 * h['sz'], D / 2 * h['sz'])
def front(h, r=None): W, D = DIM[h['arch']]; z0 = D / 2 * h['sz']; return box(h['x'], h['z'], h['ry'], -6.45 * h['sx'], 6.45 * h['sx'], z0, z0 + (REACH[h['arch']] if r is None else r) * h['sz'])
SB = [(s['id'], box(s['x'], s['z'], s['ry'], -s['W'] / 2, s['W'] / 2, -s['D'] / 2, s['D'] / 2)) for s in L]; B = [body(h) for h in H]; F = [front(h) for h in H]
def colon():                                                # the river entry: bridges, gates and colonnade runs, out to |x| 48 at the two long crossings (kept river design), water and walk |x| < 23.5
    out = [('river', [(-23.5, -345), (23.5, -345), (23.5, 10), (-23.5, 10)])]
    for zc, sg, n in ((-231.1, 1, 10), (-231.1, -1, 6), (-175.5, 1, 10), (-175.5, -1, 0), (-52.5, 1, 4)):
        for s in (-1, 1): a, b = sorted((s * 20.3, s * (23.2 + 2.1 * n + 1.7))); z = zc + sg * 8.8; out.append((f'colonnade {zc}', [(a, z - 2.75), (b, z - 2.75), (b, z + 2.75), (a, z + 2.75)]))
    return out
COL = colon(); rows = []
for i, h in enumerate(H):
    if h['arch'] not in (0, 3): continue
    hit = [(H[j]['id'], round(gap(F[i], B[j]), 2)) for j in range(len(H)) if j != i and gap(F[i], B[j]) < 0] + [(H[j]['id'] + ' front', round(gap(F[i], F[j]), 2)) for j in range(len(H)) if j != i and gap(F[i], F[j]) < 0]
    site = [(n, round(gap(F[i], b), 2)) for n, b in SB if gap(F[i], b) < 0]; riv = [(n, round(gap(F[i], b), 2)) for n, b in COL if gap(F[i], b) < 0]; own = [n for n, b in SB if gap(B[i], b) < 0]; near = min([gap(F[i], B[j]) for j in range(len(H)) if j != i] + [gap(F[i], b) for _, b in SB]); rows.append((h, hit, site, riv, own, near))
ok = [r for r in rows if not (r[1] or r[2] or r[3])]; print('houses tested for a new front:', len(rows), '| clear of every house, front, landmark place, river and colonnade:', len(ok), '| closest gap %.2f m' % min(r[5] for r in ok))
for h, hit, site, riv, own, near in rows:
    if hit or site or riv: print('  LOOK', FAM[h['arch']], h['id'], 'houses', hit, 'landmarks', site, 'river', riv)
print('bodies already standing in a landmark place today:', [(r[0]['id'], r[4]) for r in rows if r[4]])
# control: a wall put across one front must be seen
t = rows[0][0]; w = front(t, 2.0); print('control, a block on a front is seen:', gap(F[H.index(t)], w) < 0, '| control, a block 30 m away is not:', gap(F[H.index(t)], [(x + 300, z) for x, z in w]) > 0)
# the deal: today's style stays wherever it can; a house changes only if a neighbour within 30 m on the street is the same family with the same front
S_ = ['temple', 'vault', 'peristyle', 'pavilion']; style = {h['id']: h['style'] for h in H}; N = {h['id']: [q['id'] for q in H if q is not h and q['arch'] == h['arch'] and math.hypot(h['x'] - q['x'], h['z'] - q['z']) < 30] for h in H if h['arch'] in (0, 3)}
same = lambda st: sum(st[a] == st[b] for a in N for b in N[a]) // 2; before = same(style); new = dict(style)
for _ in range(20):
    for a in sorted(N, key=lambda a: -len(N[a])):
        if any(new[a] == new[b] for b in N[a]): cnt = collections.Counter(new[k] for k in N); new[a] = min(S_, key=lambda s: (sum(new[b] == s for b in N[a]), cnt[s]))
print('neighbours with the same plan and the same front, within 30 m: today', before, 'after', same(new)); print('fronts today', dict(collections.Counter(style[k] for k in N)), 'after', dict(collections.Counter(new[k] for k in N)), 'houses changed', sum(new[k] != style[k] for k in N))
LOOK = collections.Counter((FAM[h['arch']], new[h['id']] if h['arch'] in (0, 3) else 'own') for h in H); print('different houses in the city:', len(LOOK)); [print('   ', *k, v) for k, v in sorted(LOOK.items())]
json.dump([dict(id=h['id'], family=FAM[h['arch']], front=new[h['id']] if h['arch'] in (0, 3) else 'own', today=h['style'], x=h['x'], z=h['z'], ry=h['ry'], scale=[h['sx'], h['sy'], h['sz']], clear=not any(r[0] is h and (r[1] or r[2] or r[3]) for r in rows)) for h in H], open('fronts128.json', 'w'), indent=0)
# walking room: nothing should stand within 2 m in front of the steps
tight = []
for i, h in enumerate(H):
    if h['arch'] not in (0, 3): continue
    D_ = DIM[h['arch']][1] / 2 * h['sz'] + REACH[h['arch']] * h['sz']; w = box(h['x'], h['z'], h['ry'], -2.0, 2.0, D_, D_ + 2.0); t = [H[j]['id'] for j in range(len(H)) if j != i and gap(w, B[j]) < 0] + [n for n, b in SB if gap(w, b) < 0]; t and tight.append((h['id'], FAM[h['arch']], t))
print('fronts with less than 2 m of walking room before the steps:', len(tight), tight)
