# The Rotunda seen from across the city or from high in the air: same outline, built by hand, solid on every side.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rot2_plan import *
import arcade_house_far_build as Q
import rlib as R
for l in (Q.V, Q.F, Q.M, Q.T): l.clear()
face, turn, box, win = Q.face, Q.turn, Q.box, Q.win
def ring(prof, n, m, t=.4): turn(0, ZC, prof, n, m, t)
def on(R_, a, y): return tuple(P(R_, a, y))
def build():
    ring([(8.96, 0), (8.96, .24)], 20, 6); ring([(8.96, .24), (8.36, .48), (RO, .48)], 20, 0, .35)
    box(-3.3, 3.3, 0, .21, 6.9, 9.7, 0, .35); box(-2.7, 2.7, .21, .45, 6.9, 9.1, 0, .4)
    ring([(RO, .48), (RO, 13.4)], 24, 0, .45)
    for k in range(16): a0, a1 = D(22.5 * k + 2), D(22.5 * k + 20.5); face([on(RO + .04, a0, .6), on(RO + .04, a1, .6), on(RO + .04, a1, 1.7), on(RO + .04, a0, 1.7)], 15 if k % 2 else 17, .4)
    ra = [D(s * (15 if k == 0 else 22.5 * k + 11.25)) for k in range(8) for s in (1, -1)]
    for x, z in [(P(7.65, a, 0)[0], P(7.65, a, 0)[2]) for a in ra] + [(-2.1, 8.55), (2.1, 8.55)]:
        turn(x, z, [(.47, .42 if z > 8 else .48), (.33, 6.6)], 5, 0); turn(x, z, [(.33, 6.6), (.58, 7.6)], 5, 1, .5)
    ring([(7.15, 7.6), (8.1, 7.6), (8.1, 8.05), (8.04, 8.55), (8.46, 8.86), (8.36, 9.0), (RO, 9.0)], 24, 0, .5)
    ring([(8.13, 8.0), (8.13, 8.12)], 24, 1); ring([(8.47, 8.80), (8.47, 8.90)], 24, 1)
    ring([(8.0, 9.0), (8.0, 9.9)], 24, 0, .35); ring([(8.04, 9.82), (8.04, 9.98)], 24, 1)
    for a in ra:
        if abs((a + pi) % (2 * pi) - pi) > D(19): p = on(8.0, a, 0); turn(p[0], p[2], [(.2, 9.9), (.3, 10.5), (0, 10.9)], 3, 3)
    for a, hw, sl, sp in LOW[1:]: d = on(RO + .02, a, 0); win((d[0], d[2]), (sin(a), cos(a)), hw, sp - sl, sl)
    a, hw, sl, sp = DOOR; z = ZC + RO + .03                            # the door: gold surround, walnut leaves
    for k, m, o in ((1.16, 1, 0), (1.0, 14, .03)): face([(-hw * k, sl, z + o), (hw * k, sl, z + o)] + [(hw * k * cos(t), sp + hw * k * sin(t), z + o) for t in np.linspace(0, pi, 7)], m, .5)
    for a, hw, sl, sp in UPW: d = on(RO + .02, a, 0); win((d[0], d[2]), (sin(a), cos(a)), hw + .05, sp - sl, sl)
    for k in range(16):
        a = D(22.5 * k + 11.25); w = D(1.4); face([on(RO + .18, a - w, 9.2), on(RO + .18, a + w, 9.2), on(RO + .18, a + w, 12.4), on(RO + .18, a - w, 12.4)], 1 if k % 2 else 0, .5)
    ring([(RO, 12.4), (6.3, 12.45), (6.3, 12.95), (6.56, 13.14), (6.56, 13.3), (5.9, 13.82)], 24, 0, .45); ring([(6.58, 13.16), (6.58, 13.28)], 24, 1); ring([(6.33, 12.46), (6.33, 12.58)], 24, 1)
    prof = [(5.88 * cos(t), 13.82 + 5.50 * sin(t)) for t in np.linspace(0, pi / 2 - .16, 5)]
    for k in range(16):
        a, b = D(22.5 * k + 11.25), D(22.5 * (k + 1) + 11.25); g = D(2.6)
        for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
            face([on(r0, a - g, y0), on(r0, a + g, y0), on(r1, a + g, y1), on(r1, a - g, y1)], 1, .5); face([on(r0, a + g, y0), on(r0, b - g, y0), on(r1, b - g, y1), on(r1, a + g, y1)], 3, .4)
    ring([(1.3, 19.1), (1.25, 19.65), (.5, 19.75)], 10, 0); ring([(.55, 19.75), (.35, 21.2)], 5, 1); 
    for k in range(6): a = D(60 * k + 30); turn(.92 * sin(a), ZC + .92 * cos(a), [(.1, 19.7), (.1, 21.2)], 3, 0)
    ring([(.30, 21.19), (1.2, 21.2), (1.22, 21.5), (1.06, 21.55)], 10, 0); ring([(1.06, 21.55), (.72, 22.25), (0, 22.5)], 10, 1, .5); ring([(.14, 22.4), (.16, 22.85), (0, 24.1)], 4, 1, .5)
    # porch: beam, gable and roof
    box(-2.75, 2.75, 7.62, 8.65, 6.9, 9.05, 0, .45); box(-2.96, 2.96, 8.65, 9.04, 6.9, 9.28, 1, .5)
    X, zf = 2.88, 9.08
    face([(-X, 9.04, zf), (X, 9.04, zf), (0, 10.4, zf)], 0, .4); face([(-X, 9.04, 6.3), (X, 9.04, 6.3), (0, 10.4, 6.3)], 0, .4)
    for s in (-1, 1): face([(s * X, 9.04, 6.3), (s * X, 9.04, zf), (0, 10.45, zf), (0, 10.45, 6.3)], 13, .5); face([(s * X, 9.08, zf + .03), (s * (X - .35), 9.08, zf + .03), (0, 10.3, zf + .03), (0, 10.45, zf + .03)], 1, .5)
    for x, z in ((-8.08, 9.08), (8.08, 9.08), (-8.08, -9.08), (8.08, -9.08)):
        turn(x, z, [(.6, 0), (.68, .75)], 5, 0); turn(x, z, [(0, 1.9), (.8, 2.75), (0, 3.6)], 5, 8, .4); turn(x, z, [(.08, 0), (.06, 2.2)], 3, 14)
if __name__ == '__main__':
    build(); F = [f for f in Q.F if len(f) > 2]; V_ = np.array(Q.V); print('tris', R.tris(F), 'box', V_.min(0).round(2), V_.max(0).round(2)); R.save(HERE + 'rot2_far.npz', Q.V, F, Q.M, Q.T)
