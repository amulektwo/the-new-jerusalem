# The Rotunda, the first room: a round house of prayer. Design model only.  python rot_room.py  ->  rot_room.npz
# Same plan as the outside (rot_plan.py): wall 0.70 m thick, the same door, seven low windows and sixteen high ones.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rot2_plan import *
import bpy, json
import interior_kit as K
from interior_kit import *
from interior_ornament import *
from math import pi, sin, cos, sqrt
import random
nan = np.nan
import arcade_room_build as A
WOOD, BOOKS, AMBER, FLOOR, CRYSTAL, LEAF, BLOOM, JADE, VIOLET, GEM, PAPER, SAPPH, CLOTH = range(8, 21)
WALL_TOP, DH = TOP, 4.60                                     # dome springs at TOP and rises DH
# Words: Revelation 22:1, King James Version, letter for letter as the city already carries it (neon-voyages source).
VERSE = 'AND HE SHEWED ME A PURE RIVER OF WATER OF LIFE, CLEAR AS CRYSTAL, PROCEEDING OUT OF THE THRONE OF GOD AND OF THE LAMB.'
VSRC = paths.SRC_DIR + os.sep
def frame_m(q, N, w=.09, h=.07, mid=GOLD): mitred(K, q, N, w, h, mid)
def post_m(x, y, z, w=.62, h=1.22, fin=.62):                # the flower post; its marble starts 3 cm above the grey foot
    box(x, y + h / 2 + .015, z, w, h - .03, w, MARBLE, .4, seg=1); box(x, y + h + .05, z, w * 1.22, .10, w * 1.22, MARBLE, .4, seg=1); box(x, y + h - .10, z, w * 1.08, .05, w * 1.08, GOLD, seg=1); box(x, y + .08, z, w * 1.14, .16, w * 1.14, GREY, .4, seg=1); fin and finial(x, y + h + .10, z, fin)
def book_m(x, y, z, s, yaw=0, tilt=0):                      # the open Bible, the two boards meeting in the middle without lying on each other
    def f():
        for e in (-1, 1): grid(lambda u, v: (e * s * u, .012 + s * .16 * sin(min(1, u * 1.35) * pi * .55) * (1 - .55 * u), (v - .5) * s * 1.35), 8, 2, PAPER, .5, toward=(nan, 9, nan)); box(e * s * .54, .006, 0, s * 1.08, .012, s * 1.45, WOOD, .5)
        box(.02, s * .165, s * .2, .012, .006, s * .9, VELVET, .5)
    A.at(f, (x, y, z), 1, yaw)
frame = frame_m; A.frame, A.post, A.book = frame_m, post_m, book_m      # the kit files themselves are not touched
def wallin(fn, a, R=RI): bend(K, fn, a, R, inward=True)      # flat (x along, y up, z into the room) wrapped on the inner face
def ring(prof, seg, mid, tone=.4): K.lathe(0, 0, ZC, list(prof) + [prof[0]], seg, mid, tone)
def gring(r, y, w=.03, h=.03, seg=96): ring([(r - w, y - h), (r + w, y - h), (r + w, y + h), (r - w, y + h)], seg, GOLD, .5)
def nin(p): return np.array([-p[0], 0, ZC - p[2]]) / max(1e-9, np.hypot(p[0], p[2] - ZC))   # toward the middle of the room
def fr(x0, x1, y0, y1, z, w=.045, h=.035, mid=GOLD):         # a raised frame on a flat wall
    frame([np.array(q) for q in ((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))], (0, 0, 1), w, h, mid)
def fbox(x0, x1, y0, y1, z0, z1, m, tone=.4, seg=.4): box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, m, tone, seg=seg)
def floor():
    n = 96
    grid(lambda u, v: (RI * v * sin(u * 2 * pi), FL, ZC + RI * v * cos(u * 2 * pi)), n, 5, FLOOR, .5, toward=(nan, 99, nan), closeu=True)
    at = lambda r, a, y: (r * sin(a), FL + y, ZC + r * cos(a))
    for r, w in ((2.62, .055), (2.44, .025), (.62, .03), (4.30, .03), (5.06, .06)): sweep([at(r, a, .004) for a in np.linspace(0, 2 * pi, 97)[:-1]], Y, [(-.003, -w / 2), (.003, -w / 2), (.003, w / 2), (-.003, w / 2)], GOLD, .5, closed=True)
    def star(r0, r1, cnt, ma, mb, off, y):                   # each point in two halves, light and deep, edged in gold
        for i in range(cnt):
            a = off + i * 2 * pi / cnt; b = pi / cnt
            part([at(0, 0, y), at(r0, a - b, y), at(r1, a, y)], [(0, 1, 2)], ma, .3, toward=(nan, 99, nan)); part([at(0, 0, y), at(r1, a, y), at(r0, a + b, y)], [(0, 1, 2)], mb, .8, toward=(nan, 99, nan))
            for l, (p, q) in enumerate((((r0, a - b), (r1, a)), ((r1, a), (r0, a + b)), ((0, a), (r1, a)))): h_ = y + .004 + .0025 * l; sweep(line(at(*p, h_), at(*q, h_), .6), Y, BAND(.004, .022), GOLD, .5, rad=nrm(np.cross(np.subtract(at(*q, 0), at(*p, 0)), Y)))
    star(1.05, 1.75, 12, GOLD, JADE, pi / 12, .004); star(.66, 2.38, 12, LAPIS, MARBLE, 0, .0115)
    rosette(at(0, 0, .004), Y, .50, lobes=12)
    for k in range(24): a = (k + .5) * pi / 12; rosette(at(4.68, a, .002), Y, .13)
def surround(a, o, low, door=False):
    ang, hw, sl, sp = o; hx = hang(o, RI) * RI
    def f():
        pts = outline(hx, hw, sl, sp, 0); rad = lambda p: (lambda d: d / (np.linalg.norm(d) + 1e-9))(np.array([p[0], max(0, p[1] - sp), 0])); k = 1.0 if low else .72
        sweep_open(K, pts, (0, 0, 1), [(-.03, -.015), (.10 * k, -.015), (.13 * k, .04), (.09 * k, .09), (.09 * k, .19 * k), (.15 * k, .23 * k), (.12 * k, .29 * k), (-.03, .29 * k)], MARBLE, .6, rad=rad)
        gpts = outline(hx, hw, sl - (0 if door else .03), sp, 0)     # gold ends run 3 cm down into the sill, past the marble ends
        sweep_open(K, gpts, (0, 0, 1), [(.08 * k, .10 * k), (.125 * k, .115 * k), (.125 * k, .175 * k), (.08 * k, .19 * k)], GOLD, .5, rad=rad)
        sweep_open(K, gpts, (0, 0, 1), [(.02, -.045), (.07, -.045), (.07, .008), (.02, .008)], GOLD, .5, rad=rad)
        ky = sp + hw + .10
        part([(x * w, ky + b, z) for b, w, z in ((-.18, .08, .20), (.20, .14, .23)) for x in (-1, 1)] + [(x * w, ky + b, 0) for b, w in ((-.18, .08), (.20, .14)) for x in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (2, 3, 7, 6), (0, 4, 5, 1)], GOLD, .5)
        if not door: fbox(-hx - .24, hx + .24, sl - .14, sl + .03, -.05, .22, MARBLE, .5); hmold(-hx - .22, hx + .22, sl - .22, .12)
    bend_door(K, f, RI, True) if door else wallin(f, a)
def hmold(x0, x1, y, z): sweep(line((x0, y, z), (x1, y, z), .4), (0, 0, 1), mold(.5, .8), GOLD, .4, rad=(0, 1, 0))
def windows():
    for i, o in enumerate(LOW + UPW):
        a, hw, sl, sp = o; low = i < len(LOW); d = pane(a, hw, False)
        surround(a, o, low, door=i == 0)
        if i: A.at(lambda: glazing(K, hw, sl, sp, 0, AMBER, VIOLET, GOLD, s=-1), (d * sin(a), 0, ZC + d * cos(a)), 1, a)
def door_leaves(opened=False):
    a, hw, sl, sp = DOOR; z = ZC + pane(a, hw, False)
    P_ = [(hw * cos(t), sp + hw * sin(t)) for t in np.linspace(0, pi, 25)]; n = len(P_)
    part([(0, sp, z)] + [(x, y, z) for x, y in P_], [(0, i + 1, i + 2) for i in range(n - 1)], AMBER, .5, toward=(nan, nan, -99))
    sweep([(x * .84, sp + (y - sp) * .84, z - .03) for x, y in P_], (0, 0, 1), BAND(.07, .06), GOLD, .5)
    for t in np.linspace(0, pi, 9)[1:-1]: sweep(line((.3 * hw * cos(t), sp + .3 * hw * sin(t), z - .03), (.98 * hw * cos(t), sp + .98 * hw * sin(t), z - .03), .5), (0, 0, 1), BAND(.05, .045), GOLD, .5)
    palmette((0, sp + .1, z - .06), (0, 0, -1), (1, 0, 0), .55, 9); box(0, sp, z - .05, 2 * hw, .16, .20, GOLD, .5)
    if opened:                                               # the two leaves swung a full quarter turn into the room
        lw = hw - .035
        for s in (-1, 1):
            x = s * (hw - .07); box(x, (sl + sp - .07) / 2, z - lw / 2 - .02, .08, sp - sl - .09, lw, WOOD, .5, seg=.6)
            for y0, y1 in ((.18, 1.25), (1.45, sp - sl - .30)):
                q = [np.array((x - s * .045, sl + y, z - .02 - d)) for d, y in ((.14, y0), (lw - .14, y0), (lw - .14, y1), (.14, y1))]
                for i in range(4): sweep(line(q[i], q[(i + 1) % 4], 1.0), (1, 0, 0), BAND(.012, .05), GOLD, .5)
        return
    for s in (-1, 1):
        x0, x1 = (.015, hw - .02) if s > 0 else (-hw + .02, -.015); xm = (x0 + x1) / 2; lw = x1 - x0
        box(xm, (sl + sp - .07) / 2, z, lw, sp - sl - .09, .08, WOOD, .5, seg=.6)
        for y0, y1 in ((.18, 1.25), (1.45, sp - sl - .30)):
            for ins, w in ((.0, .05), (.12, .025)):
                frame([np.array((xm + p * (lw / 2 - .11 - ins), sl + (y0 + ins if q < 0 else y1 - ins), z - .05)) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))], (0, 0, 1), w, w * .8)
            rosette((xm, sl + (y0 + y1) / 2, z - .045), (0, 0, -1), .22)
            for q in (-1, 1): palmette((xm, sl + (y0 + y1) / 2 + q * .22, z - .05), (0, 0, -1), (1, 0, 0), q * .30, 7)
        box(0, (sl + sp) / 2, z - .055, .07, sp - sl - .02, .03, GOLD, .5, seg=.6) if s > 0 else None
        lathe(s * .13, sl + 1.33, z - .10, [(0, -.07), (.055, -.05), (.06, 0), (.055, .05), (0, .07)], 10, GOLD, .5)
def dado_and_panels():
    # walnut all round below the sills, broken only by the door
    a0 = hang(DOOR, RI) + .31 / RI; a1 = 2 * pi - a0; am, w = (a0 + a1) / 2, (a1 - a0) * RI
    def dado():
        fbox(-w / 2, w / 2, FL, FL + .10, -.02, .12, GREY, .4, .35); fbox(-w / 2, w / 2, FL + .10, FL + 1.22, -.02, .06, WOOD, .5, .35); fbox(-w / 2, w / 2, FL + 1.22, FL + 1.29, -.02, .12, OAK_, .5, .35)
        sweep(line((-w / 2, FL + 1.30, .11), (w / 2, FL + 1.30, .11), .35), (0, 0, 1), BAND(.04, .035), GOLD, .5, rad=(0, 1, 0))
        n = int(w / 1.05); p = w / n
        for i in range(n):
            c = -w / 2 + (i + .5) * p; fr(c - p * .40, c + p * .40, FL + .24, FL + 1.08, .065, .04, .03); fr(c - p * .30, c + p * .30, FL + .34, FL + .98, .065, .018, .02); rosette((c, FL + .66, .065), (0, 0, 1), .15)
    wallin(dado, am)
    for k in range(8):
        o0, o1 = LOW[k], LOW[(k + 1) % 8]; b0 = D(45 * k) + hang(o0, RI) + .25 / RI; b1 = D(45 * (k + 1)) - hang(o1, RI) - .25 / RI; bm, w = (b0 + b1) / 2, (b1 - b0) * RI
        def panel_():                                        # tall walnut panel behind each column, gold framed
            fbox(-w / 2, w / 2, FL + 1.34, 6.55, -.02, .055, WOOD, .5, .4)
            fr(-w / 2 + .06, w / 2 - .06, FL + 1.46, 6.45, .07, .06, .045)
            for s in (-1, 1):
                if w < 1.2: continue
                xa, xb = sorted((s * .36, s * (w / 2 - .15)))
                fr(xa, xb, FL + 1.62, 3.55, .065, .025, .025); fr(xa, xb, 3.72, 6.30, .065, .025, .025)
                xm = (xa + xb) / 2
                for yy in (2.75, 5.0): rosette((xm, yy, .06), (0, 0, 1), min(.15, (xb - xa) * .35))
                for yy, q in ((2.95, 1), (2.55, -1), (5.22, 1), (4.78, -1)): palmette((xm, yy, .065), (0, 0, 1), (1, 0, 0), q * .42, 5, .9)
        wallin(panel_, bm)
        def over():                                          # gold fan above each low window and the door
            hw, sp = o0[1], o0[3]; y = sp + hw + .42
            if y < 6.5: palmette((0, y, .03), (0, 0, 1), (1, 0, 0), min(.55, 6.7 - y), 9); [scroll((s * .55, y + .06, .03), (1, 0, 0), Y, (0, 0, 1), .17, 1.4, .06, .04, s) for s in (-1, 1)]
        wallin(over, D(45 * k))
COLA = {0: 24.0, 7: -24.0}                                    # the two beside the door stand a little wider, clear of the swinging leaves
def columns_and_lamps():
    for k in range(8):
        a = D(COLA.get(k, 45 * k + 22.5)); p = P(RI - .40, a, 0); A.at(lambda: column(0, 0, FL - .03, 6.90, .215, ped=.95, caph=.62, seg=20), (p[0], 0, p[2]), 1, a)
        def sconce():
            sweep([(0, 3.25 - .10 * sin(t * pi), .21 + .22 * t) for t in np.linspace(0, 1, 8)], (1, 0, 0), BAND(.035, .035), GOLD, .5)
            lathe(0, 3.22, .45, [(.02, 0), (.09, .05), (.09, .08), (.04, .09)], 10, GOLD, .5); lathe(0, 3.30, .45, [(.028, 0), (.028, .22), (0, .23)], 8, PAPER, .5); lathe(0, 3.52, .45, [(.004, 0), (.035, .04), (.022, .09), (0, .15)], 8, FLAME, .9)
            palmette((0, 3.10, .22), (0, 0, 1), (1, 0, 0), -.30, 7); rosette((0, 3.26, .22), (0, 0, 1), .10)
        wallin(sconce, a, RI - .40)
def text_ring():
    FONT = bpy.data.fonts.load(paths.serif_bold_font())
    cu = bpy.data.curves.new('v', 'FONT'); cu.body = VERSE; cu.font = FONT; cu.size = .46; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.resolution_u = 2
    o = bpy.data.objects.new('v', cu); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    R = RI - .415; xs = [v.co.x for v in me.vertices]; wide = max(xs) - min(xs); s = min(1.25, (2 * pi * R - 1.1) / wide); mid = (max(xs) + min(xs)) / 2
    def f(): K.part([((v.co.x - mid) * s, 7.42 + v.co.y * min(s, 1.0), v.co.z + .012) for v in me.vertices], [tuple(p.vertices) for p in me.polygons], GOLD, .503, keep=True)
    wallin(f, pi, R); bpy.data.objects.remove(o)
    def join(): rosette((0, 7.42, .01), (0, 0, 1), .23, lobes=8)
    wallin(join, 0.0, R)
    return wide * s, 2 * pi * R
def entablature():
    ring([(RI - .44, 6.90), (RI + .02, 6.90), (RI + .02, 7.12), (RI - .44, 7.12)], 128, MARBLE, .45); gring(RI - .445, 7.02, .012, .03, 128)
    ring([(RI - .40, 7.12), (RI + .02, 7.12), (RI + .02, 7.72), (RI - .40, 7.72)], 128, WOOD, .507); gring(RI - .41, 7.145, .022, .022, 128); gring(RI - .41, 7.695, .022, .022, 128)
    ring([(RI - .46, 7.72), (RI + .02, 7.72), (RI + .02, 8.04), (RI - .64, 8.04), (RI - .66, 7.96), (RI - .56, 7.90), (RI - .54, 7.80), (RI - .46, 7.80)], 128, MARBLE, .35); gring(RI - .655, 7.98, .012, .03, 128)
    for i in range(112): a = i * 2 * pi / 112; p = P(RI - .52, a, 0); A.at(lambda: box(0, 7.88, 0, .10, .10, .09, GOLD if i % 2 else MARBLE, .5, seg=9), (p[0], 0, p[2]), 1, a)
    for k in range(32): a = D(11.25 * k + 5.625); c = P(RI - .22, a, 6.895); rosette(c, (0, -1, 0), .15)
    text = text_ring(); return text
def upper():
    for k in range(16):
        a = D(22.5 * k + 11.25)
        def pil():
            fbox(-.23, .23, 8.04, 8.34, -.02, .14, MARBLE, .5); fbox(-.17, .17, 8.34, 11.95, -.02, .09, SHAFT, .4, .5); fr(-.12, .12, 8.55, 11.75, .10, .03, .025)
            fbox(-.21, .21, 11.95, 12.03, -.02, .14, GOLD, .5); palmette((0, 12.05, .09), (0, 0, 1), (1, 0, 0), .38, 7); fbox(-.25, .25, 12.40, 12.52, -.02, .18, MARBLE, .4)
            rosette((0, 10.15, .105), (0, 0, 1), .10)
        wallin(pil, a)
        def above(): rosette((0, 12.28, .03), (0, 0, 1), .17); [palmette((s * .2, 12.28, .03), (0, 0, 1), Y, -s * .34, 5) for s in (-1, 1)] if False else None
        wallin(above, D(22.5 * k))
        def below(): fr(-.55, .55, 8.40, 9.80, .02, .04, .03); diamond_(0, 9.10, .02, .34)
        wallin(below, D(22.5 * k))
    gring(RI - .04, 8.16, .04, .05, 128); gring(RI - .03, 9.98, .03, .025, 128)
    ring([(RI - .16, 12.52), (RI + .02, 12.52), (RI + .02, 13.02), (RI - .36, 13.02), (RI - .36, 12.88), (RI - .24, 12.80), (RI - .22, 12.64), (RI - .16, 12.62)], 128, MARBLE, .45); gring(RI - .365, 12.95, .014, .04, 128); gring(RI - .17, 12.57, .015, .03, 128)
    for i in range(96): a = i * 2 * pi / 96; p = P(RI - .25, a, 0); A.at(lambda: box(0, 12.73, 0, .08, .09, .09, GOLD, .5, seg=9), (p[0], 0, p[2]), 1, a)
def diamond_(x, y, z, r):
    for k, w in ((1, .05), (.62, .03)):
        q = [np.array([x + a * r * k, y + b * r * k, z]) for a, b in ((0, -1), (1, 0), (0, 1), (-1, 0))]
        frame(q, (0, 0, 1), w, w * .7)
    rosette((x, y, z), (0, 0, 1), r * .34)
def DP(a, t, off=0.0): return np.array([(RI - off) * cos(t) * sin(a), TOP + (DH - off) * sin(t), ZC + (RI - off) * cos(t) * cos(a)])
LIGHT = False                                                # True = the source for the lighter versions
def rosette_l(c, N, r):                                      # a clean eight-petal flower in 32 triangles, never simplified
    c = np.asarray(c, float); N = nrm(N); A_ = nrm(np.cross(N, [0, 1, 0] if abs(N[1]) < .9 else [1, 0, 0])); B_ = np.cross(N, A_)
    q = lambda rad, ang, h: c + (A_ * cos(ang) + B_ * sin(ang)) * rad + N * h
    vs = [c + N * r * .34] + [q(r * .36, (k + .5) * pi / 4, r * .17) for k in range(8)] + [q(r * .62, (k + .5) * pi / 4, r * .10) for k in range(8)] + [q(r, k * pi / 4, r * .04) for k in range(8)]
    fs = [(0, 1 + k, 1 + (k + 1) % 8) for k in range(8)] + [(1 + (k - 1) % 8, 9 + (k - 1) % 8, 17 + k, 9 + k, 1 + k) for k in range(8)]
    K.part(vs, fs, GOLD, .511, toward=c + N * 20)
def leaf_l(c, U, W, N, ang, L, w):                           # a folded leaf in 4 triangles
    d = np.asarray(U) * sin(ang) + np.asarray(W) * cos(ang); s = np.asarray(U) * cos(ang) - np.asarray(W) * sin(ang); c = np.asarray(c, float); N = np.asarray(N, float)
    K.part([c, c + d * L * .55 - s * w + N * .02, c + d * L + N * .035, c + d * L * .55 + s * w + N * .02, c + d * L * .5 + N * .06], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], GOLD, .511, toward=c + N * 20)
def dome():
    c0 = np.array([0, TOP, ZC])
    grid(lambda u, v: DP(u * 2 * pi, v * (pi / 2 - .015)), 128, 22, PLASTER, .5, toward=(0, TOP - 1, ZC), closeu=True)
    rd = lambda p: -nrm(p - c0)                              # into the room
    for k in range(16):
        a = D(22.5 * k + 11.25); T = np.linspace(0, 1.40, 20); S_ = np.array([cos(a), 0, -sin(a)])
        sweep([DP(a, t) for t in T], S_, [(-.14, -.03), (.14, -.03), (.14, .07), (.09, .12), (-.09, .12), (-.14, .07)], MARBLE, .3, rad=rd)
        for e in (-.105, .105): sweep([DP(a, t, .005) for t in T], S_, [(e - .018, .11), (e + .018, .11), (e + .018, .15), (e - .018, .15)], GOLD, .5, rad=rd)
        for t in (.12, .44, .76, 1.06): p = DP(a, t, .13); (rosette_l if LIGHT else rosette)(p, -nrm(p - c0), .075)
    for k in range(16):                                      # coffers between the ribs
        a = D(22.5 * k)
        for j, (t0, t1) in enumerate(((.07, .38), (.45, .72), (.79, 1.02), (1.09, 1.26))):
            for ins, off, w, h, mid in ((0, .03, .10, .07, MARBLE), (.085, .07, .032, .035, GOLD)):
                half_ = lambda t: D(11.25) - (.22 + ins * 1.4) / max(.35, RI * cos(t)) - ins * .02
                u0, u1 = t0 + ins * .42, t1 - ins * .42
                for t in (u0, u1): P_ = [DP(a + h_, t, off) for h_ in np.linspace(-half_(t), half_(t), 5)]; sweep(P_, np.array([0, cos(t), 0]) - np.array([sin(a), 0, cos(a)]) * sin(t) * -1 if False else nrm([-sin(t) * sin(a), cos(t), -sin(t) * cos(a)]), BAND(w, h), mid, .5, rad=rd(P_[2]))
                for s in (-1, 1): P_ = [DP(a + s * half_(t), t, off) for t in np.linspace(u0, u1, 6)]; sweep(P_, np.array([cos(a), 0, -sin(a)]), BAND(w, h), mid, .5, rad=rd)
            tm = (t0 + t1) / 2; c = DP(a, tm, .045); n = -nrm(c - c0); rr = min(.27, .45 * cos(tm) + .04); rosette_l(c, n, rr) if LIGHT else rosette(c, n, rr, lobes=8)
            up = nrm(Y - n * n[1]); U = np.cross(up, n)
            if j < 3:
                for q in (-1, 1): [(leaf_l if LIGHT else leafp)(c + up * q * rr * .8, U, up * q, n, d, rr * 1.25, rr * .22) for d in (-.6, 0, .6)]
    gring(RI - .03, TOP + .05, .03, .04, 128)
    for t in (1.30,): r = RI * cos(t); y = TOP + DH * sin(t); ring([(r - .12, y - .10), (r + .10, y - .05), (r + .05, y + .04), (r - .14, y - .03)], 64, GOLD, .5)
    apex = np.array([0, TOP + DH - .06, ZC])
    for i in range(32): a = i * pi / 16; d = np.array([sin(a), 0, cos(a)]); leafp(apex + d * .30 - Y * .02, np.cross(Y, d), d, -Y, 0, .98 if i % 2 else .68, .085)
    rosette_l(apex - Y * .05, -Y, .42) if LIGHT else rosette(apex - Y * .05, -Y, .42, lobes=12)
def crystal_chandelier():
    hook = 14.2
    lathe(0, hook, ZC, [(.035, 0), (.035, TOP + DH - .1 - hook)], 8, GOLD, .5)
    for y in np.linspace(hook + .5, TOP + DH - .5, 5): lathe(0, y, ZC, [(0, -.09), (.08, 0), (0, .09)], 10, GOLD, .5)
    A.chandelier(0, hook, ZC, 1.18)
    strings(0, hook, ZC, 1.18)
def strings(x, y, z, k):                                      # the fine gold threads the crystals hang on, so nothing floats
    y0 = y - 3.0 * k; thread = lambda pts: sweep(pts, (0, 0, 1), BAND(.009, .009), GOLD, .511, rad=(1, 0, 0))
    for rr, yy, n in ((1.25, -1.35, 20), (.90, -.72, 14), (.52, -.18, 10)):
        rr *= k; c = np.array([x, y0 + yy * k, z])
        for i in range(n): a = i * 2 * pi / n; p = c + np.array([cos(a), 0, sin(a)]) * rr; thread([p + Y * .04, p - Y * .62 * k])
        for i in range(2 * n):
            a = i * pi / n; d = np.array([cos(a), 0, sin(a)])
            sweep([c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 + .62 * t - .24 * sin(t * pi)) for t in np.linspace(0, 1, 11)], np.cross(d, Y), BAND(.009, .009), GOLD, .511, rad=(0, 1, 0))
    thread([np.array([x, y0 - 2.0 * k, z]), np.array([x, y0 - 2.36 * k, z])])
def bench(a0, a1, R=3.35):
    am, w = (a0 + a1) / 2, (a1 - a0) * R
    def f():                                                 # flat: z toward the middle; the back stands on the outer side
        fbox(-w / 2, w / 2, FL + .40, FL + .47, -.24, .24, WOOD, .5, .35); fbox(-w / 2 + .03, w / 2 - .03, FL + .47, FL + .52, -.17, .21, CLOTH, .5, .35)
        fbox(-w / 2, w / 2, FL + .47, FL + 1.02, -.29, -.20, WOOD, .5, .35); fbox(-w / 2, w / 2, FL + 1.02, FL + 1.08, -.31, -.17, OAK_, .5, .35)
        sweep(line((-w / 2, FL + 1.09, -.24), (w / 2, FL + 1.09, -.24), .3), (0, 0, 1), BAND(.05, .025), GOLD, .5, rad=(0, 1, 0))
        sweep(line((-w / 2, FL + .435, .245), (w / 2, FL + .435, .245), .3), (0, 0, 1), BAND(.015, .035), GOLD, .5, rad=(0, 1, 0))
        n = max(2, round(w / .62)); p = w / n
        for i in range(n):
            c = -w / 2 + (i + .5) * p
            for z, s in ((-.295, -1), (-.197, 1)): fr(c - p * .38, c + p * .38, FL + .58, FL + .94, z, .03, .02)
            rosette((c, FL + .76, -.30), (0, 0, -1), .09)
        for s in (-1, 1):
            x = s * w / 2; fbox(x - .055, x + .055, FL, FL + .66, -.30, .27, WOOD, .5); fbox(x - .055, x + .055, FL + .66, FL + 1.14, -.31, -.18, WOOD, .5)
            rosette((x + s * .058, FL + .42, 0), (s, 0, 0), .11); lathe(x, FL + 1.14, -.245, [(.03, 0), (.06, .04), (.065, .08), (.03, .13), (0, .15)], 10, GOLD, .5); lathe(x, FL + .66, .21, [(.03, 0), (.055, .035), (.05, .07), (0, .10)], 10, GOLD, .5)
        fbox(-w / 2, w / 2, FL + .06, FL + .12, -.06, .06, WOOD, .5, .35)
    wallin(f, am, R)
def furnishing():
    for s in (-1, 1):
        for a0, a1 in ((38, 78), (102, 142)): bench(*sorted((D(s * a0), D(s * a1))))
    z = ZC - 3.35
    lathe(0, FL, z, [(1.12, 0), (1.12, .09), (1.02, .11), (1.02, .17), (.02, .175)], 48, MARBLE, .4); sweep(ringp((0, FL + .10, z), (1, 0, 0), (0, 0, 1), 1.13, 48), Y, BAND(.03, .03), GOLD, .5, rad=lambda p: nrm([p[0], 0, p[2] - z]), closed=True)
    A.at(lambda: A.lectern(0, 0), (0, FL + .17, z), 1, 0)
    for s in (-1, 1):
        A.at(lambda: A.bloomed(0, 0, 11 + s), (s * 1.62, FL, ZC - 3.55), 1, 0)
        p = P(4.30, D(s * 135), 0); A.at(lambda: A.olive(0, 0, 5 + s), (p[0], FL, p[2]), 1, 0)
OAK_ = 21
def build(doors=True, light=False):
    global LIGHT; LIGHT = light
    [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]; A.LAMPS.clear(); random.seed(12)
    floor(); shell(K, RI, FL, TOP + .05, OPEN, MARBLE, False, tone=.36, dv=.6); windows(); door_leaves(not doors); dado_and_panels(); columns_and_lamps(); text = entablature(); upper(); dome(); crystal_chandelier(); furnishing()
    return list(K.V), list(K.FC), list(K.MID), list(K.TONE), text
if __name__ == '__main__':
    import rlib as R_, time; t = time.time(); found = [f for f in __import__('glob').glob(VSRC + 'neon-voyages.*.js') if 'And he shewed me a pure river of water of life, clear as crystal, proceeding out of the throne of God and of the Lamb.' in open(f, encoding='utf-8').read()]
    assert found and VERSE == 'And he shewed me a pure river of water of life, clear as crystal, proceeding out of the throne of God and of the Lamb.'.upper(), 'verse not matched'
    V, FC, MID, TONE, _ = build(light=True); R_.save(HERE + 'rot2_room_lightsrc.npz', V, FC, MID, TONE); V, FC, MID, TONE, text = build(); a = np.array(V); print('TRIS', R_.tris(FC), 'lo', a.min(0).round(2), 'hi', a.max(0).round(2), 'verse found in', len(found), 'city files; text arc %.1f of %.1f m' % text, 'T', round(time.time() - t, 1)); R_.save(HERE + 'rot2_room.npz', V, FC, MID, TONE)
