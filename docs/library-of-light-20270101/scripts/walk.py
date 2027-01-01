# Floor plan check: every standing thing in the round hall as a circle on the floor, tested against the others and against the ways people walk.
import inside as I; from plan import *
I.K.V.clear(); I.reset(11); I.CHAIRS.clear(); I.arctables(); T = []
for k in range(8):
    for s in (-1, 1): p = polar(I.RC, D(22.5 + 45 * k + s * 4.6), 0); T.append(('column', p[0], p[2], .50))
for a in I.STA: p = polar(I.SR, a, 0); T.append(('stair', p[0], p[2], I.SQ))
T += [('chair', x, z, .27) for x, z in I.CHAIRS]; bad = 0
for i, a in enumerate(T):
    for b in T[i + 1:]:
        g = math.hypot(a[1] - b[1], a[2] - b[2]) - a[3] - b[3]
        if g < 0 and not a[0] == b[0] == 'column': bad += 1; print('touch', a, b, round(g, 2))
tab = min(abs(polar(r, D(45) - D(21.2), 0)[0]) for r in (3.33, 4.17)); colm = min(abs(x) - r for n, x, z, r in T if n == 'column' and abs(x) < 4 and abs(x) > .1 and z > ZC); rs = min(abs(x) - r for n, x, z, r in T if n == 'stair')
print(f'things {len(T)} chairs {len(I.CHAIRS)} touching {bad} | straight ways: {2*tab:.2f} m between tables, {2*min(colm,1.55):.2f} m at the columns and door, {2*rs:.2f} m between the stairs | ring round the Word {3.33-1.85:.2f} m | stair to gallery edge {I.GE-.05-I.SR-I.SQ:.2f} m | porch columns {2*(1.95-.44*1.36):.2f} m apart at the door')
