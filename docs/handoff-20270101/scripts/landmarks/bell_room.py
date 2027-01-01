# The Bell Tower, the ground-floor room: the ringers' room, with the foot of the stair. Design model only.  python bell_room.py  ->  bell_room.npz
# The same plan as the outside (bell_plan.py): wall 0.80 m thick, the same door, rose window and four lancets.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bell_plan import *
import bpy, json, re, random
import interior_kit as K
from interior_kit import *
from interior_ornament import *
import arcade_room_build as A
import rot2_room as M2                                       # brings the corrected frame, flower post and open book
from bell_plan import wall, glazing, surround, outline                 # the kit has its own wall(); ours is the shared one
from bell_plan import turret_faces, TURRET_OPS, TM
from rot2_plan import mitred, sweep_open
from math import pi, sin, cos, sqrt
nan = np.nan
WOOD, BOOKS, AMBER, FLOOR, CRYSTAL, LEAF, BLOOM, JADE, VIOLET, GEM, PAPER, SAPPH, CLOTH = range(8, 21)
OAK_ = 21; SPR, RISE = 6.65, 2.0                              # the vault springs at SPR and rises RISE
REF = (19, 89, 15)                                            # Psalm 89:15
PARTS = ['Blessed is the people', 'that know the joyful sound:', 'they shall walk, O LORD,', 'in the light of thy countenance.']
frame = M2.frame_m
def hv(u): q = min(1.0, abs(u) / HI); return RISE * (.8 * sqrt(max(0, 1 - q * q)) + .2 * (1 - q))
def kjv():
    b = json.load(open(paths.KJV_JSON, encoding='utf-8-sig'))[18]; v = b['chapters'][88][14]
    return re.sub(r'\s+([,;:.])', r'\1', v).strip()
def wallin(name, fn):                                          # flat frame on an inner wall: x along it, z into the room
    yaw = YAW[name]; A.at(fn, (HI * sin(yaw), 0, HI * cos(yaw)), 1, yaw + pi)
def fbox(x0, x1, y0, y1, z0, z1, m, tone=.4, seg=.5): box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, m, tone, seg=seg)
def fr(x0, x1, y0, y1, z, w=.045, h=.035, mid=GOLD): frame([np.array(q) for q in ((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))], (0, 0, 1), w, h, mid)
def floor():
    grid(lambda u, v: (-HI + 2 * HI * u, FL, -HI + 2 * HI * v), 10, 10, FLOOR, .5, toward=(nan, 99, nan))
    loop = lambda pts, w, y: mitred(K, [(x, y, z) for x, z in pts], (0, 1, 0), w, .006, GOLD, seg=.7)
    sq = lambda r: [(-r, -r), (r, -r), (r, r), (-r, r)]
    loop(sq(2.05), .05, FL + .004); loop(sq(1.92), .022, FL + .004)
    for r, w in ((1.55, .045), (1.44, .02), (.36, .025)): loop([(r * cos(t), r * sin(t)) for t in np.linspace(0, 2 * pi, 49)[:-1]], w, FL + .004)
    for cnt, r0, r1, off, ma, mb, y in ((8, .55, 1.06, pi / 8, GOLD, MARBLE, .005), (8, .40, 1.40, 0, JADE, LAPIS, .0085)):
        for i in range(cnt):
            a = off + i * 2 * pi / cnt; b = pi / cnt; p = lambda r, t: (r * sin(t), FL + y, r * cos(t))
            part([p(0, 0), p(r0, a - b), p(r1, a)], [(0, 1, 2)], ma, .3, toward=(nan, 99, nan)); part([p(0, 0), p(r1, a), p(r0, a + b)], [(0, 1, 2)], mb, .8, toward=(nan, 99, nan))
    rosette((0, FL + .010, 0), Y, .34, lobes=8)
    for sx in (-1, 1):
        for sz in (-1, 1): rosette((sx * 2.32, FL + .006, sz * 2.32), Y, .17)
def around(K_, o, sill=True):                                  # moulded surround on the inner face, and the glass behind it
    surround(K_, o, 0, MARBLE, GOLD, .8, sill=sill, out=1.0)
def walls():
    for name, ops in WALLS.items():
        def f():
            deep = HI and (HO - HI if name == 'back' else HM - HI)     # the stair arch is lined the whole way through
            wall(K, ops, -HI, HI, FL, lambda u: SPR + hv(u), 0, deep, MARBLE, .36, du=.2, dv=.6)
            for o in ops:
                if o is STAIR: around(K, o, False)
                elif o is DOOR: around(K, o, False)
                else:
                    around(K, o); glazing(K, o, -(HM - HI) - .02, 1, AMBER, VIOLET, GOLD)
        wallin(name, f)
def door_leaves(opened=False):
    o = DOOR; hw, sp = o['hw'], o['spring']; z = HM - .02
    if not opened:
        def half_(s):
            edge = [(s * (hw - .02), FL + .005), (s * (hw - .02), sp)] + [(s * max(.015, -hw + 2 * hw * cos(t) - .02), sp + 2 * hw * sin(t) - .02) for t in np.linspace(0, pi / 3, 9)[1:]]
            poly = [(s * .015, FL + .005)] + edge[:-1] + [(s * .015, apex(o) - .06)]; n = len(poly)
            vs = [(x, y, z - .03) for x, y in poly] + [(x, y, z + .03) for x, y in poly]
            part(vs, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], WOOD, .5)
            for y0, y1 in ((FL + .22, FL + 1.25), (FL + 1.45, sp - .10)):
                q = [np.array((s * hw / 2 + p * (hw / 2 - .17), y, z - .035)) for p, y in ((-1, y0), (1, y0), (1, y1), (-1, y1))]; frame(q, (0, 0, 1), .05, .016)
                rosette((s * hw / 2, (y0 + y1) / 2, z - .032), (0, 0, -1), .20)
                for u in (-1, 1): palmette((s * hw / 2, (y0 + y1) / 2 + u * .19, z - .034), (0, 0, -1), (1, 0, 0), u * .26, 7)
            palmette((s * .55, sp + .22, z - .034), (0, 0, -1), (1, 0, 0), .55, 9)
            lathe(s * .16, FL + 1.35, z - .08, [(0, -.06), (.05, -.045), (.055, 0), (.05, .045), (0, .06)], 10, GOLD, .5)
            box(s * hw / 2, sp + .01, z - .06, hw - .10, .10, .06, GOLD, .5)
        half_(-1); half_(1); box(0, (FL + apex(o)) / 2 - .06, z - .065, .07, apex(o) - FL - .13, .055, GOLD, .5, seg=.8)
    else:
        lw = hw - .035                                          # both leaves a quarter turn into the room
        for s in (-1, 1): box(s * (hw - .07), (FL + sp) / 2, z - lw / 2 - .02, .08, sp - FL - .02, lw, WOOD, .5, seg=.6)
def dado_band_text():
    words = ' '.join(PARTS); assert words == kjv(), 'verse differs from the King James file: %r / %r' % (words, kjv())
    FONT = bpy.data.fonts.load(paths.serif_bold_font()); meshes = []
    for t in PARTS:
        cu = bpy.data.curves.new('v', 'FONT'); cu.body = t.upper(); cu.font = FONT; cu.size = .40; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.resolution_u = 2
        o = bpy.data.objects.new('v', cu); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        xs = [v.co.x for v in me.vertices]; meshes.append((me, o, (max(xs) + min(xs)) / 2, max(xs) - min(xs)))
    k = min(1.25, 4.9 / max(m[3] for m in meshes))
    for name, (me, obj, mid, wide) in zip(('left', 'back', 'right', 'front'), meshes):
        span = 2.62 if name in ('front', 'back') else HI        # the side bands run into the corners, the other two stop against them
        cut = {'front': 1.66, 'back': 1.12}.get(name)
        def f():
            if name in ('front', 'back'):
                for a, b in ((-2.58, -cut), (cut, 2.58)):
                    fbox(a, b, FL, FL + .10, -.02, .14, GREY, .4); fbox(a, b, FL + .10, 1.82, -.02, .09, WOOD, .5); fbox(a, b, 1.82, 1.90, -.02, .12, OAK_, .5)
                    fr(a + .12, b - .12, FL + .28, 1.62, .095, .04, .03); rosette(((a + b) / 2, 1.14, .095), (0, 0, 1), .14)
                    sweep(line((a, 1.915, .11), (b, 1.915, .11), .5), (0, 0, 1), BAND(.035, .03), GOLD, .5, rad=(0, 1, 0))
            else:
                fbox(-HI, HI, FL, FL + .10, -.02, .14, GREY, .4); fbox(-HI, HI, FL + .10, 1.82, -.02, .09, WOOD, .5); fbox(-HI, HI, 1.82, 1.90, -.02, .12, OAK_, .5)
                for c in (-1.75, 0, 1.75): fr(c - .68, c + .68, FL + .28, 1.62, .095, .04, .03); rosette((c, 1.14, .095), (0, 0, 1), .14)
                sweep(line((-HI + .12, 1.915, .11), (HI - .12, 1.915, .11), .5), (0, 0, 1), BAND(.035, .03), GOLD, .5, rad=(0, 1, 0))
            fbox(-span, span, 6.10, 6.58, -.02, .08, WOOD, .507)
            for y in (6.125, 6.555): sweep(line((-span + .09, y, .092), (span - .09, y, .092), .6), (0, 0, 1), BAND(.03, .025), GOLD, .5, rad=(0, 1, 0))
            K.part([((v.co.x - mid) * k, 6.34 + v.co.y * k, v.co.z + .095) for v in me.vertices], [tuple(p.vertices) for p in me.polygons], GOLD, .503, keep=True)
        wallin(name, f); bpy.data.objects.remove(obj)
def jade_panel(x, y0, y1, w):
    fbox(x - w / 2, x + w / 2, y0, y1, -.02, .05, JADE, .5); fr(x - w / 2, x + w / 2, y0, y1, .055, .075, .05); fr(x - w / 2 + .13, x + w / 2 - .13, y0 + .13, y1 - .13, .058, .022, .02)
    rosette((x, (y0 + y1) / 2, .055), (0, 0, 1), min(.2, w * .25))
    for yy, u in ((y0 + .45, 1), (y1 - .45, -1)): palmette((x, yy, .06), (0, 0, 1), (1, 0, 0), u * .34, 7)
def ornament():
    def front():
        for s in (-1, 1): jade_panel(s * 2.17, 2.30, 5.65, .62)
        for s in (-1, 1): rosette((s * 1.45, 7.30, .02), (0, 0, 1), .24, lobes=8)
    wallin('front', front)
    def back():
        for s in (-1, 1): jade_panel(s * 1.86, 2.30, 5.65, .90)
        palmette((0, 4.95, .03), (0, 0, 1), (1, 0, 0), .62, 9); sunburst(0, 7.45, .52)
    wallin('back', back)
    for name in ('left', 'right'):
        def side_():
            sunburst(0, 7.45, .52)
            for x in (-2.25, 0, 2.25): jade_panel(x, 2.45, 5.55, .52)
            for o in LANCETS: palmette((o['c'], apex(o) + .16, .03), (0, 0, 1), (1, 0, 0), .16, 5)
        wallin(name, side_)
def sunburst(x, y, r):
    for i in range(16): a = i * pi / 8; leafp(np.array((x + .30 * r * sin(a), y + .30 * r * cos(a), .02)), np.array((cos(a), -sin(a), 0)), np.array((sin(a), cos(a), 0)), np.array((0, 0, 1.0)), 0, r * (1.0 if i % 2 == 0 else .68), r * .10)
    rosette((x, y, .045), (0, 0, 1), r * .36, lobes=8)
def sector(k, u, w, drop=0.0):                                 # a point of the cross vault: sector k faces wall k
    x, z = u * w, w; c, s = cos(k * pi / 2), sin(k * pi / 2); return np.array((x * c + z * s, SPR + hv(x) - drop, -x * s + z * c))
def vault():
    for k in range(4):
        grid(lambda u, v: sector(k, -1 + 2 * u, HI * v), 28, 14, PLASTER, .5, toward=(nan, FL, nan))
        S_ = np.array((cos(k * pi / 2), 0, -sin(k * pi / 2)))
        for u in (-.5, .5): sweep([sector(k, u, HI * v, .02) for v in np.linspace(.22, .985, 14)], S_, BAND(.07, .05), GOLD, .5)
        sweep([sector(k, 0, HI * v, .03) for v in np.linspace(.22, .985, 8)], S_, BAND(.16, .06), MARBLE, .3); sweep([sector(k, 0, HI * v, .068) for v in np.linspace(.22, .985, 8)], S_, BAND(.045, .03), GOLD, .5)
        sweep([sector(k, u, HI - .075, .01) for u in np.linspace(-.955, .955, 29)], np.array((sin(k * pi / 2), 0, cos(k * pi / 2))), BAND(.12, .09), MARBLE, .3)
        sweep([sector(k, u, HI - .075, .066) for u in np.linspace(-.955, .955, 29)], np.array((sin(k * pi / 2), 0, cos(k * pi / 2))), BAND(.04, .03), GOLD, .5)
        for v, u in ((.50, -.25), (.50, .25), (.74, -.72), (.74, -.25), (.74, .25), (.74, .72), (.93, -.25), (.93, .25)):
            p = sector(k, u, HI * v, .03); n = np.cross(sector(k, u + .02, HI * v) - sector(k, u - .02, HI * v), sector(k, u, HI * (v + .02)) - sector(k, u, HI * (v - .02))); n /= np.linalg.norm(n); M2.rosette_l(p, -n if n[1] > 0 else n, .14 if v > .6 else .10)
    for sx in (-1, 1):                                          # the four groins: a marble rib with a gold cord
        P_ = [np.array((sx * w, SPR + hv(w) - .035, sz * w)) for sz in (1,) for w in np.linspace(.40, 2.56, 22)]
        for sz in (-1, 1):
            Q = [p * np.array((1, 1, sz)) for p in P_]; S_ = np.array((sz, 0, -sx)) / sqrt(2)
            sweep(Q, S_, BAND(.17, .09), MARBLE, .3); sweep([q - Y * .058 for q in Q], S_, BAND(.05, .035), GOLD, .5)
    top = SPR + RISE
    lathe(0, top - .10, 0, [(0, 0), (.50, .0), (.50, .06), (0, .06)], 40, WOOD, .5)
    for r, h in ((.52, .14), (.62, .09)): lathe(0, top - h - .02, 0, [(r - .035, 0), (r + .035, .0), (r + .035, .05), (r - .035, .05), (r - .035, 0)], 48, GOLD, .5)
    for i in range(8): a = i * pi / 4 + pi / 8; M2.rosette_l((.44 * sin(a), top - .105, .44 * cos(a)), -Y, .09)
def corner_columns():
    for sx in (-1, 1):
        for sz in (-1, 1): column(sx * 2.43, sz * 2.43, FL - .03, 6.70, .12, caph=.36, seg=16)
def ropes():
    top = SPR + RISE - .12
    for i, (a, low) in enumerate(((0.5, 4.95), (2.6, 4.75), (4.7, 5.10))):                 # looped up out of the way when not ringing
        x, z = .27 * sin(a), .27 * cos(a)
        lathe(x, low, z, [(.022, 0), (.022, top - low)], 8, CLOTH, .5)
        lathe(x, low + .55, z, [(.022, 0), (.062, .10), (.066, .55), (.05, .66), (.022, .72)], 12, VELVET, .5)
        for yy in (low + .55, low + 1.27): lathe(x, yy, z, [(.03, -.02), (.052, 0), (.03, .02)], 12, GOLD, .5)
        lathe(x, low - .13, z, [(0, 0), (.04, .03), (.05, .10), (.022, .15)], 10, CLOTH, .5)
def crown_lamp():
    y, r = 5.35, .95
    for dr, h, w, t, m in ((0, 0, .09, .05, GOLD), (0, .17, .05, .03, GOLD)):
        sweep([((r + dr) * cos(a), y + h, (r + dr) * sin(a)) for a in np.linspace(0, 2 * pi, 49)[:-1]], Y, BAND(t, w), m, .5, rad=lambda p: np.array((p[0], 0, p[2])) / np.hypot(p[0], p[2]), closed=True)
    for i in range(12):
        a = i * pi / 6; p = np.array((r * cos(a), y, r * sin(a))); d = np.array((cos(a), 0, sin(a)))
        lathe(p[0], y + .02, p[2], [(.02, 0), (.07, .03), (.07, .06), (.025, .07), (.025, .30), (0, .31)], 8, GOLD, .5); lathe(p[0], y + .33, p[2], [(.004, 0), (.032, .04), (.02, .09), (0, .14)], 8, FLAME, .9)
        palmette((p + d * .03)[0:3] + np.array((0, .04, 0)), d, np.cross(Y, d), .20, 5)
        for j in range(4): lathe(p[0], y - .09 - .08 * j, p[2], [(0, -.03), (.026, 0), (0, .03)], 6, CRYSTAL, .5)
    for i in range(4):
        a = i * pi / 2 + pi / 4; x, z = r * cos(a), r * sin(a); yv = SPR + hv(min(abs(x), abs(z)) if False else max(abs(x), abs(z)) * 0 + abs(x))
        sweep([(x, y + .19, z), (x, yv - .06, z)], (1, 0, 0), BAND(.028, .028), GOLD, .5); rosette((x, yv - .075, z), -Y, .10)
    A.LAMPS.append(((0, y, 0), 300))
def stair():
    P_ = turret_plan(TI); n = len(P_)
    for i, (mx, mz, yaw, L) in enumerate(turret_faces(TI, inward=True)):
        ops = TURRET_OPS[i]
        def f():
            wall(K, ops, -L / 2, L / 2, FL, 9.5, 0, TM - TI, MARBLE, .45)
            for o in ops:
                surround(K, o, 0, MARBLE, GOLD, .62, sill=False, out=.35); glazing(K, o, -(TM - TI) + .02, 1, AMBER, VIOLET, GOLD)
            sweep(line((-L / 2 + .02, 1.90, .02), (L / 2 - .02, 1.90, .02), .4), (0, 0, 1), BAND(.035, .05), GOLD, .5, rad=(0, 1, 0))
        A.at(f, (mx, 0, mz), 1, yaw)
    part([(x, FL, z) for x, z in P_], [tuple(range(n))], FLOOR, .6, toward=(nan, 99, nan)); part([(x, 9.5, z) for x, z in P_], [tuple(range(n))], PLASTER, .6, toward=(nan, -99, nan))
    lathe(0, FL, NEWEL, [(.24, 0), (.24, .12), (.15, .20), (.15, 9.0 - .2), (.20, 9.0)], 16, MARBLE, .3)
    for y in (FL + .21, 3.2, 6.0, 8.8): lathe(0, y, NEWEL, [(.155, 0), (.175, .03), (.155, .06)], 16, GOLD, .5)
    P = lambda r, t, y: (r * sin(t), y, NEWEL + r * cos(t)); N_, R0, R1, turn_ = 44, .14, 1.10, D(24)
    for i in range(N_):
        t0 = D(35) + i * turn_; t1 = t0 + turn_; y = FL + .19 * (i + 1); yb = max(FL, y - .23)
        ts = (t0, (t0 + t1) / 2, t1); ring_ = [(R0, t0)] + [(R1, t) for t in ts] + [(R0, t1)]; m = len(ring_)
        vs = [P(r, t, y) for r, t in ring_] + [P(r, t, yb) for r, t in ring_]
        part(vs, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(j, (j + 1) % m, (j + 1) % m + m, j + m) for j in range(m)], MARBLE, .2 + .6 * ((i * .37) % 1))
        sweep([P(R0 + .04, t0 + .012, y + .004), P(R1 - .02, t0 + .012, y + .004)], (0, 1, 0), BAND(.02, .05), GOLD, .5)
        tm = (t0 + t1) / 2; p = P(1.02, tm, y); lathe(p[0], y, p[2], [(.03, 0), (.018, .08), (.035, .30), (.015, .62), (.024, .90)], 7, MARBLE, .4)
    rail_ = [P(1.02, D(35) + i * turn_ / 3 + turn_ / 2, FL + .19 * (i / 3 + 1) + .93) for i in range(3 * (N_ - 1) + 1)]
    sweep(rail_, (0, 1, 0), BAND(.06, .07), WOOD, .5); sweep([(p[0], p[1] + .043, p[2]) for p in rail_], (0, 1, 0), BAND(.022, .03), GOLD, .5)
def D(a): return math.radians(a)
def benches():
    for name in ('left', 'right'):
        def f():                                              # a walnut bench against the dado, under the two windows
            L = 1.38
            fbox(-L, L, .93, 1.00, .17, .66, WOOD, .5); fbox(-L + .04, L - .04, 1.00, 1.055, .22, .60, CLOTH, .5)
            for x in (-L, 0, L): fbox(x - .055, x + .055, FL, .935, .19, .60, WOOD, .5); rosette((x, .72, .61), (0, 0, 1), .06)
            fbox(-L, L, 1.12, 1.60, .135, .20, OAK_, .5); sweep(line((-L, 1.615, .168), (L, 1.615, .168), .5), (0, 0, 1), BAND(.05, .025), GOLD, .5, rad=(0, 1, 0))
            for c in (-.69, .69): fr(c - .58, c + .58, 1.19, 1.53, .205, .03, .018); rosette((c, 1.36, .205), (0, 0, 1), .09)
            sweep(line((-L, .965, .665), (L, .965, .665), .5), (0, 0, 1), BAND(.015, .035), GOLD, .5, rad=(0, 1, 0))
        wallin(name, f)
def furnishing():
    benches()
    A.at(lambda: A.lectern(0, 0), (-1.72, FL - .02, -1.98), 1, D(35))
    A.at(lambda: A.bloomed(0, 0, 23), (1.86, FL - .02, -2.0), 1, 0)
def build(doors=True):
    [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]; A.LAMPS.clear(); random.seed(5)
    floor(); walls(); door_leaves(not doors); dado_band_text(); ornament(); vault(); corner_columns(); ropes(); crown_lamp(); stair(); furnishing()
    return list(K.V), list(K.FC), list(K.MID), list(K.TONE)
if __name__ == '__main__':
    import rlib as R_, time; t = time.time(); V, FC, MID, TONE = build(); a = np.array(V); print('TRIS', R_.tris(FC), 'lo', a.min(0).round(2), 'hi', a.max(0).round(2), 'verse matches kjv.json:', ' '.join(PARTS) == kjv(), 'T', round(time.time() - t, 1)); R_.save(HERE + 'bell_room.npz', V, FC, MID, TONE)
