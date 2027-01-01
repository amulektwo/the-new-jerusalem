# The Bell Tower seen from across the city: same outline, built by hand, solid on every side.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bell_plan import *
import arcade_house_far_build as Q
import rlib as R
for l in (Q.V, Q.F, Q.M, Q.T): l.clear()
face, turn, box = Q.face, Q.turn, Q.box
def sq(half, y0, y1, m, t=.4):                                   # closed underneath too, so every course is one piece with what it sits on
    box(-half, half, y0, y1, -half, half, m, t); h = half; face([(-h, y0, -h), (h, y0, -h), (h, y0, h), (-h, y0, h)], m, t) if y0 > 1 else None
def arch_flat(yaw, dist, c, hw, sill, spring, m=16, rim=4):       # a pointed window laid 3 cm and 6 cm proud of a wall
    o = dict(kind='arch', c=c, hw=hw, sill=sill, spring=spring); s, co = sin(yaw), cos(yaw)
    for k, off, mm in ((1.0, .03, rim), (.72, .06, m)):
        P = [(c - hw * k, sill + hw * (1 - k)), (c + hw * k, sill + hw * (1 - k)), (c + hw * k, spring), (c + hw * k * .55, spring + hw * k * 1.25), (c, spring + hw * k * 1.70), (c - hw * k * .55, spring + hw * k * 1.25), (c - hw * k, spring)]
        face([(x * co + (dist + off) * s, y, -x * s + (dist + off) * co) for x, y in P], mm, .4)
def build():
    sq(4.70, 0, .24, 6); sq(4.20, .24, .48, 0)
    sq(3.50, .48, 9.6, 0, .45)
    for sx in (-1, 1):
        for sz in (-1, 1): x, z = sx * 3.5, sz * 3.5; box(x - .53, x + .53, .48, 5.1, z - .53, z + .53, 0, .5); box(x - .47, x + .47, 5.1, 9.57, z - .47, z + .47, 0, .45)
    sq(4.12, 8.87, 9.52, 1, .5); sq(4.12, 9.60, 10.0, 0, .45); sq(4.28, 10.0, 10.33, 1, .5)
    sq(3.20, 10.33, 18.9, 0, .45)
    for sx in (-1, 1):
        for sz in (-1, 1): turn(sx * 3.5, sz * 3.5, [(.26, 10.33), (.20, 17.8)], 5, 0); turn(sx * 3.5, sz * 3.5, [(.20, 17.8), (.34, 18.50)], 5, 1, .5)
    sq(3.64, 18.52, 19.55, 1, .45); sq(4.06, 19.57, 20.18, 1, .5)
    for q in range(4):
        a = q * pi / 2; s, co = sin(a), cos(a)
        for i in range(7): x = -3.3 + i * 1.1; face([(px * co + 3.96 * s, py, -px * s + 3.96 * co) for px, py in ((x - .24, 20.18), (x + .24, 20.18), (x, 21.0))], 1, .5)
        for c in (-1.22, 1.22): arch_flat(a, 3.20, c, .62, 10.95, 15.95)
        for c in (-2.25, 2.25): box_ = None
        box_ = (-2.05, 2.05) if q % 2 == 0 else None
        P_ = lambda x, y, d: (x * co + d * s, y, -x * s + d * co)
        face([P_(x, y, 2.98 + .004 * q) for x, y in ((-2.05, 25.9), (2.05, 25.9), (2.05, 26.95), (-2.05, 26.95))], 0, .45)          # the wall above the arch
        face([P_(x, y, 3.01 + .004 * q) for x, y in ((-2.05, 25.9), (0, 26.55), (2.05, 25.9), (2.05, 26.05), (0, 26.72), (-2.05, 26.05))], 1, .5)
    for sx in (-1, 1):
        for sz in (-1, 1): x, z = sx * 2.65, sz * 2.65; box(x - .65, x + .65, 20.18, 26.95, z - .65, z + .65, 0, .5)
    sq(3.75, 26.95, 27.80, 0, .35); sq(3.79, 27.80, 27.92, 1, .5)
    turn(0, 0, [(1.95, 27.92), (1.95, 30.25), (2.35, 30.5), (2.35, 30.95), (1.9, 30.97)], 8, 0)
    Rv = 2.16 / cos(pi / 8); prof = [(Rv, 30.97), (0.0, 38.15)]
    V8 = [(Rv * sin(k * pi / 4 + pi / 8), 30.97, Rv * cos(k * pi / 4 + pi / 8)) for k in range(8)]
    for k in range(8):
        a, b = V8[k - 1], V8[k]; face([a, b, (0, 38.15, 0)], 3, .4); d = np.array(b) * [1, 0, 1]; d = d / np.linalg.norm(d); t = np.array((d[2], 0, -d[0])) * .17
        face([tuple(np.array(b) + d * .07 - t), tuple(np.array(b) + d * .07 + t), tuple(np.array((0, 38.0, 0)) + d * .07)], 12, .5)
    turn(0, 0, [(.34, 37.6), (.2, 38.4), (.3, 38.75), (.05, 39.1), (0, 39.75)], 6, 1, .5)
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * 2.92, sz * 2.92; turn(x, z, [(.36, 27.9), (.34, 31.1)], 4, 0); turn(x, z, [(.45, 31.05), (.45, 31.4)], 4, 1, .5); turn(x, z, [(.05, 31.0), (.20, 31.4), (.42, 31.95), (.05, 32.5), (0, 33.0)], 5, 3)
    for c in (-1.30, 1.30): arch_flat(pi / 2, 3.5, c, .46, 2.30, 4.90); arch_flat(-pi / 2, 3.5, c, .46, 2.30, 4.90)
    arch_flat(0, 3.5, 0, 1.35, .48, 3.20, 14, 1)
    turn(0, 3.53, [(.66, 7.55), (.0, 7.55)], 3, 16) if False else face([(.65 * cos(t), 7.55 + .65 * sin(t), 3.53) for t in np.linspace(0, 2 * pi, 9)[:-1]], 16, .4)
    for x in (-2.32, 2.32): face([(x - .40, 1.3, 3.53), (x + .40, 1.3, 3.53), (x + .40, 5.55, 3.53), (x - .40, 5.55, 3.53)], 15, .5); face([(x - .45, 6.75, 3.53), (x + .45, 6.75, 3.53), (x + .45, 8.62, 3.53), (x - .45, 8.62, 3.53)], 15, .5)
    # porch: two columns, the gable, the raking roof
    for s in (-1, 1):
        turn(s * 1.95, 4.40, [(.24, .48), (.18, 3.7)], 5, 0); turn(s * 1.95, 4.40, [(.18, 3.7), (.30, 4.30)], 5, 1, .5)
        face([(s * 2.37, 4.34, 3.5), (s * 2.37, 4.34, 4.76), (0, 6.57, 4.76), (0, 6.57, 3.5)], 0, .4); face([(s * 2.37, 4.34, 4.79), (s * 2.05, 4.34, 4.79), (0, 6.23, 4.79), (0, 6.57, 4.79)], 1, .5)
    # the stair turret, its windows, cornice and low cap
    for mx, mz, yaw, L in turret_faces(TO):
        s, co = sin(yaw), cos(yaw); P_ = [(mx + x * co, y, mz - x * s) for x, y in ((-L / 2, 0), (L / 2, 0), (L / 2, 9.6), (-L / 2, 9.6))]; face(P_, 0, .42)
    for yaw_, (mx, mz, yaw, L) in enumerate(turret_faces(TO)):
        if yaw_ in (1, 2, 3):
            s, co = sin(yaw), cos(yaw)
            for k, off, mm in ((1.0, .03, 4), (.72, .06, 16)): face([(mx + x * k * co + off * s, y, mz - x * k * s + off * co) for x, y in ((-.30, 2.3), (.30, 2.3), (.30, 4.5), (0, 5.02), (-.30, 4.5))], mm, .4)
    def cap(a, y0, y1, m, tip=None):
        P_ = turret_plan(a); P_[0] = (P_[0][0], -3.45); P_[-1] = (P_[-1][0], -3.45)
        for (x0, z0), (x1, z1) in zip(P_, P_[1:]): face([(x0, y0, z0), (x1, y0, z1), (x1, y1, z1), (x0, y1, z0)] if tip is None else [(x0, y0, z0), (x1, y0, z1), tip], m, .5)
        if tip is None: face([(x, y1, z) for x, z in P_], m, .5)
    cap(TO + .12, 8.90, 9.50, 1); cap(TO + .16, 9.62, 10.30, 0); cap(TO + .04, 10.31, None, 3, (0, 10.98, NEWEL))
    turn(0, NEWEL, [(.07, 10.9), (0, 11.6)], 4, 1, .5)
    for x, z in turret_plan(TO + .10)[1:-1]: turn(x, z, [(.18, .0), (.14, 8.90)], 4, 0)
    bells_ = ((0, 21.55, 1.38), (-1.72, 23.9, .48), (1.72, 23.9, .48))
    for x, y, r in bells_: turn(x, 0, [(r, y), (.62 * r, y + .6 * r), (.5 * r, y + 1.28 * r), (0, y + 1.40 * r)], 8, 12, .5); box(x - .06, x + .06, y + 1.36 * r, 26.64, -.06, .06, 14, .5, False)
    box(-3.05, 3.05, 26.38, 26.60, -.14, .14, 14, .5)
    face([(x, 20.5, z) for x, z in ((-2.4, 2.4), (2.4, 2.4), (2.4, -2.4), (-2.4, -2.4))], 6, .4)
    for s in (-1, 1): turn(s * 3.55, 4.5, [(.30, .48), (.40, 1.1), (.0, 3.7)], 5, 8, .4)
if __name__ == '__main__':
    build(); F = [f for f in Q.F if len(f) > 2]; V_ = np.array(Q.V); print('tris', R.tris(F), 'box', V_.min(0).round(2), V_.max(0).round(2)); R.save(HERE + 'bell_far.npz', Q.V, F, Q.M, Q.T)
