"""Headless Blender build of the north (back entrance) main temple precinct.

Run:  Blender --background --factory-startup --python tools/blender/build-solomon-north.py -- <repo_root>

All coordinates below are authored in the city's three.js frame (x east, y up, z south).
They are converted to Blender's Z-up frame on the way in, so the exported glTF lands
back on the same numbers. Outputs: GLB, tiling stone textures, and a layout JSON that
the runtime module reads for ground heights and colliders.
"""
import bpy, math, json, os, sys, random
import numpy as np

ROOT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.getcwd()
OUT = os.path.join(ROOT, 'assets', 'models', 'solomon-north')
os.makedirs(OUT, exist_ok=True)
random.seed(1228)

# ---------------------------------------------------------------- layout
COURT = -11.0
SEAWALL = -26.5
PX = 210.0                      # precinct half width
Z_S, Z_N = -757.0, -1190.0      # precinct south (city side) and north edges
GATE_Y, NORTH_Y = 0.15, -9.3    # bridge deck height where it meets each end
POD = 7.0                       # podium top
STAIR_HW = 48.0
STAIR_FOOT, POD_FRONT, POD_REAR, POD_HW = -953.0, -1015.0, -1170.0, 120.0
PORCH_F, PORCH_B, PORCH_HW, PORCH_H = -1036.0, -1062.0, 50.0, 105.0
HALL_B, HALL_HW, HALL_H = -1125.0, 34.0, 72.0
DEBIR_B, DEBIR_H = -1160.0, 90.0
DOOR_HW, DOOR_H = 15.0, 56.0
COLN_X = 100.0

ASH, MARBLE, PAVE, FLAT = 0, 1, 2, 3
TILE = {ASH: 16.0, MARBLE: 14.0, PAVE: 18.0, FLAT: 10.0}
WHITE = (1.0, 1.0, 1.0)
PEARL = (1.0, 0.975, 0.92)
CREAM = (0.97, 0.91, 0.79)
GOLD = (0.80, 0.55, 0.17)
GOLD_HI = (0.93, 0.72, 0.30)
GOLD_DEEP = (0.62, 0.40, 0.10)
CEDAR = (0.20, 0.13, 0.055)
NAVY = (0.012, 0.022, 0.065)
BLUE = (0.035, 0.07, 0.22)
LAMP = (1.0, 0.78, 0.40)

groups = {g: {'v': [], 'f': [], 'surf': [], 'tint': [], 'smooth': [], 'weld': {}} for g in ('stone', 'gold', 'glow')}
colliders = []


def collider(kind, x0, z0, x1, z1, half, ymin, ymax):
    colliders.append([kind, round(x0, 2), round(z0, 2), round(x1, 2), round(z1, 2), half, round(ymin, 2), round(ymax, 2)])


def raw_face(grp, pts, surf, tint, smooth=False):
    """pts: list of (x,y,z) in three.js frame, counter-clockwise seen from outside."""
    G = groups[grp]
    face = []
    for p in pts:
        key = (round(p[0], 3), round(p[1], 3), round(p[2], 3), surf, tint)
        i = G['weld'].get(key)
        if i is None:
            i = G['weld'][key] = len(G['v'])
            G['v'].append((p[0], -p[2], p[1]))
            G['surf'].append(surf); G['tint'].append(tint)
        if i not in face:
            face.append(i)
    if len(face) >= 3:
        G['f'].append(face)
        G['smooth'].append(smooth)


def quad(grp, p0, p1, p2, p3, surf, tint, cell=7.0):
    """Quad split into a grid so vertex-baked occlusion has somewhere to live."""
    nu = max(1, int(math.ceil(math.dist(p0, p1) / cell)))
    nv = max(1, int(math.ceil(math.dist(p0, p3) / cell)))
    def at(i, j):
        s, t = i / nu, j / nv
        return tuple((p0[k] * (1 - s) + p1[k] * s) * (1 - t) + (p3[k] * (1 - s) + p2[k] * s) * t for k in range(3))
    for i in range(nu):
        for j in range(nv):
            raw_face(grp, [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], surf, tint)


def box(x0, x1, y0, y1, z0, z1, surf=ASH, tint=WHITE, grp='stone', bottom=False, cell=7.0):
    if x1 < x0: x0, x1 = x1, x0
    if z1 < z0: z0, z1 = z1, z0
    quad(grp, (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1), surf, tint, cell)   # +z
    quad(grp, (x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0), surf, tint, cell)   # -z
    quad(grp, (x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1), surf, tint, cell)   # +x
    quad(grp, (x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0), surf, tint, cell)   # -x
    quad(grp, (x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0), surf, tint, cell)   # +y
    if bottom:
        quad(grp, (x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), surf, tint, cell)


def gbox(x0, x1, y0, y1, z0, z1, tint=GOLD, bottom=True):
    box(x0, x1, y0, y1, z0, z1, FLAT, tint, 'gold', bottom, cell=12.0)


def lathe(cx, cz, profile, seg=24, surf=MARBLE, tint=WHITE, grp='stone', flutes=0, depth=0.06, frange=None):
    """profile: list of (radius, y) bottom to top."""
    def pt(i, k):
        r, y = profile[k]
        a = 2 * math.pi * i / seg
        if flutes and (frange is None or frange[0] <= k <= frange[1]):
            r *= 1.0 - depth * abs(math.sin(a * flutes / 2.0))
        return (cx + r * math.cos(a), y, cz - r * math.sin(a))
    for k in range(len(profile) - 1):
        for i in range(seg):
            raw_face(grp, [pt(i, k), pt(i + 1, k), pt(i + 1, k + 1), pt(i, k + 1)], surf, tint, True)


def ball(cx, cy, cz, r, grp='gold', tint=GOLD_HI, seg=8, surf=FLAT):
    lathe(cx, cz, [(0.02, cy - r), (r * 0.72, cy - r * 0.7), (r, cy), (r * 0.72, cy + r * 0.7), (0.02, cy + r)], seg, surf, tint, grp)


def rod(a, b, r, tint=GOLD, grp='gold', seg=5):
    """Straight round bar between two points."""
    d = [b[k] - a[k] for k in range(3)]
    L = math.sqrt(sum(v * v for v in d)) or 1.0
    d = [v / L for v in d]
    ref = (0, 1, 0) if abs(d[1]) < 0.9 else (1, 0, 0)
    u = (d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0])
    n = math.sqrt(sum(v * v for v in u)); u = [v / n for v in u]
    w = (d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0])
    ring = lambda p, i: tuple(p[k] + r * (u[k] * math.cos(2 * math.pi * i / seg) + w[k] * math.sin(2 * math.pi * i / seg)) for k in range(3))
    for i in range(seg):
        raw_face(grp, [ring(a, i), ring(a, i + 1), ring(b, i + 1), ring(b, i)], FLAT, tint, True)


def flame(x, y, z, r):
    lathe(x, z, [(0.02, y), (r, y + r * 0.9), (r * 0.6, y + r * 2.0), (0.02, y + r * 3.2)], 6, FLAT, LAMP, 'glow')


# ---------------------------------------------------------------- architectural parts
def column(x, z, y0, h, r, gold_cap=True, seg=24, tint=PEARL):
    """Plinth, torus base, fluted tapered shaft, lily capital and abacus."""
    box(x - r * 1.45, x + r * 1.45, y0, y0 + r * 0.55, z - r * 1.45, z + r * 1.45, MARBLE, tint, cell=20)
    lathe(x, z, [(r * 1.32, y0 + r * .55), (r * 1.42, y0 + r * .85), (r * 1.18, y0 + r * 1.1), (r * 1.26, y0 + r * 1.3), (r, y0 + r * 1.5)], seg, MARBLE, tint)
    top = y0 + h - r * 2.6
    lathe(x, z, [(r, y0 + r * 1.5), (r * .98, y0 + h * .34), (r * .93, y0 + h * .66), (r * .84, top)], seg, MARBLE, tint, flutes=16, depth=.07)
    g = 'gold' if gold_cap else 'stone'
    s, t = (FLAT, GOLD) if gold_cap else (MARBLE, tint)
    lathe(x, z, [(r * .92, top), (r * .96, top + r * .25), (r * .86, top + r * .4), (r * 1.02, top + r * 1.1), (r * 1.42, top + r * 2.0), (r * 1.5, top + r * 2.15)], seg, s, t, g)
    for i in range(12):                                         # lily petals
        a = 2 * math.pi * i / 12
        ca, sa = math.cos(a), math.sin(a)
        base = (x + ca * r * .9, top + r * .45, z - sa * r * .9)
        mid = (x + ca * r * 1.22, top + r * 1.45, z - sa * r * 1.22)
        tip = (x + ca * r * 1.68, top + r * 2.0, z - sa * r * 1.68)
        side = (-sa * r * .2, 0, -ca * r * .2)
        add = lambda p, m: (p[0] + side[0] * m, p[1], p[2] + side[2] * m)
        G = 'gold' if gold_cap else 'stone'
        raw_face(G, [add(base, 1), add(base, -1), add(mid, -1.1), add(mid, 1.1)], FLAT if gold_cap else MARBLE, GOLD_HI if gold_cap else tint)
        raw_face(G, [add(mid, 1.1), add(mid, -1.1), add(tip, -.1), add(tip, .1)], FLAT if gold_cap else MARBLE, GOLD_HI if gold_cap else tint)
    if gold_cap:
        gbox(x - r * 1.55, x + r * 1.55, top + r * 2.15, y0 + h, z - r * 1.55, z + r * 1.55)
    else:
        box(x - r * 1.55, x + r * 1.55, top + r * 2.15, y0 + h, z - r * 1.55, z + r * 1.55, MARBLE, tint, cell=20)


def cornice(x0, x1, z0, z1, y, scale=1.0, dentil=True):
    """Layered pearl cornice with gold fillet and dentils, wrapped around a block top."""
    s = scale
    box(x0 - .6 * s, x1 + .6 * s, y - 1.0 * s, y, z0 - .6 * s, z1 + .6 * s, MARBLE, PEARL, cell=12)
    gbox(x0 - 1.1 * s, x1 + 1.1 * s, y, y + .55 * s, z0 - 1.1 * s, z1 + 1.1 * s)
    box(x0 - 2.0 * s, x1 + 2.0 * s, y + .55 * s, y + 1.9 * s, z0 - 2.0 * s, z1 + 2.0 * s, MARBLE, WHITE, bottom=True, cell=12)
    gbox(x0 - 2.3 * s, x1 + 2.3 * s, y + 1.9 * s, y + 2.3 * s, z0 - 2.3 * s, z1 + 2.3 * s, GOLD_HI)
    if dentil:
        step = 2.4 * s
        nx = int((x1 - x0) / step)
        for i in range(nx + 1):
            x = x0 + i * (x1 - x0) / max(1, nx)
            box(x - .55 * s, x + .55 * s, y - 2.1 * s, y - 1.0 * s, z1, z1 + 1.3 * s, MARBLE, PEARL, cell=20, bottom=True)
        nz = int((z1 - z0) / step)
        for i in range(nz + 1):
            z = z0 + i * (z1 - z0) / max(1, nz)
            for xs, d in ((x0, -1), (x1, 1)):
                box(xs, xs + d * 1.3 * s, y - 2.1 * s, y - 1.0 * s, z - .55 * s, z + .55 * s, MARBLE, PEARL, cell=20, bottom=True)


def merlons(x0, x1, z0, z1, y, w=2.2, h=2.6, gap=2.2, gold_tip=True):
    def run(ax, a, b, fixed):
        n = max(1, int((b - a) / (w + gap)))
        for i in range(n + 1):
            c = a + i * (b - a) / n
            if ax == 'x':
                box(c - w / 2, c + w / 2, y, y + h, fixed - w * .4, fixed + w * .4, MARBLE, PEARL, cell=20)
                if gold_tip: gbox(c - w * .55, c + w * .55, y + h, y + h + .5, fixed - w * .45, fixed + w * .45)
            else:
                box(fixed - w * .4, fixed + w * .4, y, y + h, c - w / 2, c + w / 2, MARBLE, PEARL, cell=20)
                if gold_tip: gbox(fixed - w * .45, fixed + w * .45, y + h, y + h + .5, c - w * .55, c + w * .55)
    run('x', x0, x1, z0); run('x', x0, x1, z1)
    run('z', z0 + w + gap, z1 - w - gap, x0); run('z', z0 + w + gap, z1 - w - gap, x1)


def palm(x, y, z, h):
    """Relief palm on a +z wall face."""
    gbox(x - h * .035, x + h * .035, y, y + h * .66, z, z + .35, GOLD_DEEP)
    top = (x, y + h * .66, z + .5)
    for ang in (-80, -52, -24, 0, 24, 52, 80):
        a = math.radians(ang)
        mid = (x + math.sin(a) * h * .22, y + h * .66 + math.cos(a) * h * .26, z + .6)
        tip = (x + math.sin(a) * h * .40, y + h * .66 + math.cos(a) * h * .30 - h * .06 * abs(math.sin(a)), z + .35)
        w = h * .04
        nx, ny = math.cos(a) * w, -math.sin(a) * w
        raw_face('gold', [top, (mid[0] + nx, mid[1] + ny, mid[2]), tip, (mid[0] - nx, mid[1] - ny, mid[2])], FLAT, GOLD_HI)


def rosette(x, y, z, r):
    """Open flower relief on a +z wall face."""
    for i in range(10):
        a = 2 * math.pi * i / 10
        c, s = math.cos(a), math.sin(a)
        raw_face('gold', [(x + c * r * .2, y + s * r * .2, z + .3),
                          (x + math.cos(a - .26) * r * .75, y + math.sin(a - .26) * r * .75, z + .5),
                          (x + c * r, y + s * r, z + .15),
                          (x + math.cos(a + .26) * r * .75, y + math.sin(a + .26) * r * .75, z + .5)], FLAT, GOLD_HI)
    for i in range(8):
        a, b = 2 * math.pi * i / 8, 2 * math.pi * (i + 1) / 8
        raw_face('gold', [(x, y, z + .8), (x + math.cos(a) * r * .24, y + math.sin(a) * r * .24, z + .35),
                          (x + math.cos(b) * r * .24, y + math.sin(b) * r * .24, z + .35)], FLAT, GOLD)


def frieze(x0, x1, y, h, z):
    """Alternating palms and open flowers between gold rails, on a +z face."""
    box(x0, x1, y, y + h, z - .1, z + .12, FLAT, NAVY, cell=20)
    gbox(x0, x1, y - .5, y, z, z + .8)
    gbox(x0, x1, y + h, y + h + .5, z, z + .8)
    n = max(2, int((x1 - x0) / (h * .85)))
    for i in range(n):
        cx = x0 + (i + .5) * (x1 - x0) / n
        if i % 2 == 0: palm(cx, y + .1, z + .15, h * .92)
        else: rosette(cx, y + h * .5, z + .15, h * .34)


def window(x, y, z, w, h, lit=True):
    """Recessed window on a +z face: stepped frame, dark reveal, lit slot, cedar lintel."""
    box(x - w / 2 - .9, x - w / 2, y - .4, y + h + .4, z, z + .9, MARBLE, PEARL, cell=20)
    box(x + w / 2, x + w / 2 + .9, y - .4, y + h + .4, z, z + .9, MARBLE, PEARL, cell=20)
    box(x - w / 2 - 1.3, x + w / 2 + 1.3, y + h + .4, y + h + 1.3, z, z + 1.3, MARBLE, WHITE, cell=20, bottom=True)
    box(x - w / 2 - 1.3, x + w / 2 + 1.3, y - 1.1, y - .4, z, z + 1.3, MARBLE, WHITE, cell=20, bottom=True)
    box(x - w / 2, x + w / 2, y, y + h, z - .05, z + .12, FLAT, NAVY, cell=20)
    if lit:
        box(x - w * .28, x + w * .28, y + .4, y + h - .4, z + .12, z + .2, FLAT, LAMP, 'glow', cell=20)
        for k in (-1, 0, 1):
            gbox(x + k * w * .2 - .08, x + k * w * .2 + .08, y, y + h, z + .25, z + .4, GOLD_DEEP)
    gbox(x - w / 2, x + w / 2, y + h - .15, y + h + .4, z, z + .95, GOLD_DEEP)


def side_window(x, d, y, z, w, h):
    """Window slot on a +/-x face; d is the outward direction."""
    box(x, x + d * .12, y, y + h, z - w / 2, z + w / 2, FLAT, NAVY, cell=20)
    box(x + d * .12, x + d * .2, y + .4, y + h - .4, z - w * .25, z + w * .25, FLAT, LAMP, 'glow', cell=20)
    for dz in (-w / 2 - .5, w / 2 + .5):
        box(x, x + d * .8, y - .3, y + h + .3, z + dz - .4, z + dz + .4, MARBLE, PEARL, cell=20)
    box(x, x + d * 1.2, y + h + .3, y + h + 1.1, z - w / 2 - 1.2, z + w / 2 + 1.2, MARBLE, WHITE, cell=20, bottom=True)


def lantern(x, y_top, z, drop):
    rod((x, y_top, z), (x, y_top - drop, z), .09)
    y = y_top - drop
    lathe(x, z, [(.1, y), (1.1, y - .5), (.95, y - .9)], 8, FLAT, GOLD, 'gold')
    lathe(x, z, [(.65, y - 2.3), (.8, y - 1.6), (.65, y - .9)], 8, FLAT, LAMP, 'glow')
    for i in range(6):
        a = math.pi * i / 3
        rod((x + .9 * math.cos(a), y - .9, z + .9 * math.sin(a)), (x + .7 * math.cos(a), y - 2.4, z + .7 * math.sin(a)), .08)
    lathe(x, z, [(.05, y - 3.1), (.75, y - 2.45), (.72, y - 2.3)], 8, FLAT, GOLD, 'gold')


def chandelier(x, y_top, z, R, chain):
    rod((x, y_top, z), (x, y_top - chain, z), .35)
    base = y_top - chain
    ball(x, base, z, 1.4)
    for tier, (rr, dy, n) in enumerate(((R * .45, 3.0, 12), (R * .74, 7.0, 20), (R, 11.5, 28))):
        y = base - dy
        for i in range(n):
            a, b = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
            p = (x + rr * math.cos(a), y, z + rr * math.sin(a))
            q = (x + rr * math.cos(b), y, z + rr * math.sin(b))
            rod(p, q, .28)
            lathe(p[0], p[2], [(.1, y + .1), (.55, y + .6), (.45, y + .7)], 6, FLAT, GOLD_HI, 'gold')
            flame(p[0], y + .7, p[2], .36)
            if i % 2 == 0:
                lathe(p[0], p[2], [(.02, y - 1.9), (.28, y - 1.1), (.02, y - .25)], 6, FLAT, LAMP, 'glow')   # crystal drop
            if i % max(1, n // 8) == 0:
                rod((x, base, z), p, .11)
    lathe(x, z, [(.05, base - 15.5), (1.2, base - 13.6), (.4, base - 12.4), (1.6, base - 11.0), (.25, base - 7.5), (.8, base - 3.5), (.2, base)], 12, FLAT, GOLD, 'gold')


def lampstand(x, y, z, s=1.0):
    """Seven-branched golden lampstand."""
    lathe(x, z, [(1.3 * s, y), (1.3 * s, y + .3 * s), (.45 * s, y + .9 * s), (.2 * s, y + 1.4 * s), (.2 * s, y + 5.2 * s)], 8, FLAT, GOLD, 'gold')
    flame(x, y + 5.2 * s, z, .26 * s)
    for k in (1, 2, 3):
        rad = k * .85 * s
        yj = y + (4.2 - k * .8) * s
        for d in (-1, 1):
            prev = (x, yj, z)
            for i in range(1, 7):
                a = (math.pi / 2) * i / 6
                p = (x + d * rad * math.sin(a), yj + (rad * (1 - math.cos(a))), z)
                rod(prev, p, .13 * s); prev = p
            rod(prev, (x + d * rad, y + 5.2 * s, z), .13 * s)
            flame(x + d * rad, y + 5.2 * s, z, .26 * s)


def laver(x, z):
    """Golden water basin on a marble stand."""
    box(x - 3.2, x + 3.2, COURT, COURT + .8, z - 3.2, z + 3.2, MARBLE, PEARL)
    lathe(x, z, [(1.9, COURT + .8), (1.1, COURT + 1.6), (.9, COURT + 3.0), (1.4, COURT + 3.8)], 14, MARBLE, WHITE)
    lathe(x, z, [(1.0, COURT + 3.8), (2.6, COURT + 4.5), (3.1, COURT + 5.6), (3.35, COURT + 5.8), (2.9, COURT + 5.8), (2.6, COURT + 5.2), (.1, COURT + 4.9)], 20, FLAT, GOLD, 'gold', flutes=20, depth=.05)
    collider('laver', x - 3.2, z, x + 3.2, z, 3.2, COURT, COURT + 6)


# ---------------------------------------------------------------- precinct: seawall, court, parapet
box(-PX, PX, COURT - 1.2, COURT, Z_N, Z_S, PAVE, WHITE, cell=9)
for inset, y0, y1 in ((0.0, COURT - 4.5, COURT - 1.2), (1.6, COURT - 9.5, COURT - 4.5), (3.2, SEAWALL, COURT - 9.5)):
    o = inset
    box(-PX - o, PX + o, y0, y1, Z_N - o, Z_N + 6, ASH, CREAM, cell=12)
    box(-PX - o, PX + o, y0, y1, Z_S - 6, Z_S + o, ASH, CREAM, cell=12)
    box(-PX - o, -PX + 6, y0, y1, Z_N, Z_S, ASH, CREAM, cell=12)
    box(PX - 6, PX + o, y0, y1, Z_N, Z_S, ASH, CREAM, cell=12)
    gbox(-PX - o - .3, PX + o + .3, y1 - .5, y1, Z_S + o - .2, Z_S + o + .3)
    gbox(-PX - o - .3, PX + o + .3, y1 - .5, y1, Z_N - o - .3, Z_N - o + .2)
    for xs in (-PX - o, PX + o):
        gbox(xs - .3, xs + .3, y1 - .5, y1, Z_N - o, Z_S + o)

def parapet(x0, z0, x1, z1):
    along_x = abs(x1 - x0) > abs(z1 - z0)
    if along_x:
        box(x0, x1, COURT, COURT + 1.25, z0 - .45, z0 + .45, MARBLE, PEARL, cell=10)
        gbox(x0, x1, COURT + 1.25, COURT + 1.5, z0 - .55, z0 + .55)
    else:
        box(x0 - .45, x0 + .45, COURT, COURT + 1.25, z0, z1, MARBLE, PEARL, cell=10)
        gbox(x0 - .55, x0 + .55, COURT + 1.25, COURT + 1.5, z0, z1)
    collider('parapet', x0, z0, x1, z1, .55, COURT - .5, COURT + 1.5)

for z in (Z_S - .6, Z_N + .6):
    parapet(-PX, z, -20.0, z); parapet(20.0, z, PX, z)
for x in (-PX + .6, PX - .6):
    parapet(x, Z_N, x, Z_S)
for i in range(29):                                              # parapet lamp posts
    z = Z_N + 8 + i * (Z_S - Z_N - 16) / 28
    for x in (-PX + .6, PX - .6):
        if i % 2 == 0:
            box(x - .9, x + .9, COURT, COURT + 3.2, z - .9, z + .9, MARBLE, PEARL)
            lathe(x, z, [(.3, COURT + 3.2), (1.0, COURT + 3.9), (.8, COURT + 4.0)], 8, FLAT, GOLD, 'gold')
            flame(x, COURT + 4.0, z, .7)

# processional way: raised pearl kerbs with gold inlay lines either side of the axis
for d in (-1, 1):
    gbox(d * 15.0 - .35, d * 15.0 + .35, COURT, COURT + .06, STAIR_FOOT, -797.0, GOLD_DEEP, bottom=False)
    gbox(d * 26.0 - .2, d * 26.0 + .2, COURT, COURT + .06, STAIR_FOOT, -797.0, GOLD_DEEP, bottom=False)

# ---------------------------------------------------------------- gate landing (south) and north landing
GATE_Z0, GATE_Z1, GATE_FOOT = -769.0, Z_S, -797.0
NS = 22
box(-20, 20, COURT, GATE_Y - .02, GATE_Z0, GATE_Z1, ASH, CREAM)
box(-20, 20, GATE_Y - .5, GATE_Y, GATE_Z0, GATE_Z1, PAVE, WHITE)
for i in range(NS):                                             # stair down into the court
    z_a = GATE_Z0 - (i + 1) * (GATE_Z0 - GATE_FOOT) / NS
    z_b = GATE_Z0 - i * (GATE_Z0 - GATE_FOOT) / NS
    top = GATE_Y - (i + 1) * (GATE_Y - COURT) / (NS + 1)
    box(-18, 18, COURT, top, z_a, z_b, MARBLE, PEARL, cell=9)
    gbox(-18, 18, top, top + .05, z_b - .22, z_b, GOLD_DEEP, bottom=False)
for d in (-1, 1):
    for i in range(7):
        z_a = GATE_FOOT + i * 4.0; y = COURT + (i + 1) * (GATE_Y - COURT) / 7
        box(d * 18, d * 21, COURT, y + 1.1, z_a, z_a + 4.0, ASH, CREAM)
        gbox(d * 17.8, d * 21.2, y + 1.1, y + 1.45, z_a, z_a + 4.0)
    collider('gate_cheek', d * 19.5, GATE_FOOT, d * 19.5, GATE_Z1, 1.5, COURT - 1, GATE_Y + 3)
    # gate pylons framing the temple from the bridge
    px = d * 27.0
    box(px - 8, px + 8, COURT, COURT + 3, -774, -758, MARBLE, PEARL)
    box(px - 6.5, px + 6.5, COURT + 3, 27.0, -772.5, -759.5, ASH, WHITE)
    cornice(px - 6.5, px + 6.5, -772.5, -759.5, 29.0, .8)
    box(px - 4.5, px + 4.5, 31.0, 36.0, -770, -762, ASH, CREAM)
    cornice(px - 4.5, px + 4.5, -770, -762, 37.0, .55, False)
    lathe(px, -766, [(3.4, 38.3), (3.8, 39.6), (1.2, 41.0), (.9, 43.0), (.15, 46.5)], 16, FLAT, GOLD, 'gold')
    for zf, s in ((-759.5, 1),):
        palm(px, 2.0, zf, 17.0); rosette(px, 23.0, zf, 3.0)
    column(d * 16.0, -758.6, GATE_Y, 22.0, 1.25)
    collider('pylon', px - 8, -766, px + 8, -766, 8.0, COURT, 40)
# gate lintel arch spanning the way
for i in range(24):
    a0, a1 = math.pi * i / 24, math.pi * (i + 1) / 24
    def P(a, r, z): return (-r * math.cos(a), 18.0 + r * .62 * math.sin(a), z)
    for z, flip in ((-762.5, False), (-769.5, True)):
        f = [P(a0, 20.5, z), P(a1, 20.5, z), P(a1, 17.0, z), P(a0, 17.0, z)]
        raw_face('stone', f[::-1] if flip is False else f, MARBLE, PEARL)
    raw_face('stone', [P(a0, 20.5, -762.5), P(a0, 20.5, -769.5), P(a1, 20.5, -769.5), P(a1, 20.5, -762.5)], MARBLE, WHITE)
    raw_face('gold', [P(a0, 17.0, -762.5), P(a1, 17.0, -762.5), P(a1, 17.0, -769.5), P(a0, 17.0, -769.5)], FLAT, GOLD)
    rod(P(a0, 20.9, -762.3), P(a1, 20.9, -762.3), .35)
for d in (-1, 1):                                               # lanterns to the sides keep the sight line open
    lantern(d * 10.0, 26.4, -766.0, 3.0)

for i in range(6):                                              # north landing stair back up to the bridge
    z_a = Z_N + i * 2.4
    top = NORTH_Y - i * (NORTH_Y - COURT) / 6
    box(-9, 9, COURT, top, z_a, z_a + 2.4, MARBLE, PEARL)
for d in (-1, 1):
    box(d * 9, d * 11, COURT, NORTH_Y + 1.1, Z_N, Z_N + 15, ASH, CREAM)
    collider('north_cheek', d * 10, Z_N, d * 10, Z_N + 15, 1.0, COURT - 1, NORTH_Y + 2)

# ---------------------------------------------------------------- unique fountain: the great bronze-gold sea on lily pillars
FZ = -853.0
lathe(0, FZ, [(24.0, COURT), (24.0, COURT + 1.5), (22.6, COURT + 1.9), (21.6, COURT + 1.9), (21.6, COURT + .4)], 64, MARBLE, PEARL)
lathe(0, FZ, [(24.2, COURT + 1.5), (24.5, COURT + 1.75), (22.6, COURT + 1.92)], 64, FLAT, GOLD, 'gold')
for i in range(12):
    a = 2 * math.pi * (i + .5) / 12
    column(10.5 * math.cos(a), FZ + 10.5 * math.sin(a), COURT + .4, 8.6, .85, True, 14)
lathe(0, FZ, [(3.6, COURT + .4), (2.4, COURT + 2.0), (2.0, COURT + 7.0), (4.2, COURT + 9.0)], 24, MARBLE, WHITE)
lathe(0, FZ, [(4.0, COURT + 9.0), (10.0, COURT + 9.6), (13.0, COURT + 11.2), (13.8, COURT + 13.4), (14.8, COURT + 14.4), (13.6, COURT + 14.5), (12.8, COURT + 13.6), (.2, COURT + 13.2)], 72, FLAT, GOLD, 'gold', flutes=36, depth=.035)
for i in range(36):                                             # lily-petal brim
    a = 2 * math.pi * i / 36
    def Q(r, y, da=0.0): return (r * math.cos(a + da), y, FZ + r * math.sin(a + da))
    raw_face('gold', [Q(14.2, COURT + 14.1, -.08), Q(15.9, COURT + 14.6, -.035), Q(16.8, COURT + 15.5), Q(15.9, COURT + 14.6, .035), Q(14.2, COURT + 14.1, .08)][::-1], FLAT, GOLD_HI)
for i in range(72):
    a = 2 * math.pi * i / 72
    ball(13.95 * math.cos(a), COURT + 12.9, FZ + 13.95 * math.sin(a), .42)
lathe(0, FZ, [(1.6, COURT + 13.2), (.9, COURT + 17.0), (3.4, COURT + 18.2), (3.7, COURT + 18.7), (.6, COURT + 18.5), (.45, COURT + 21.0), (.1, COURT + 22.5)], 20, FLAT, GOLD, 'gold')
collider('fountain', -17, FZ, 17, FZ, 17.0, COURT - 1, COURT + 16)
collider('fountain_x', 0, FZ - 23, 0, FZ + 23, 12.0, COURT - 1, COURT + 2)
collider('fountain_z', -23, FZ, 23, FZ, 12.0, COURT - 1, COURT + 2)

for z in (-884.0, -899.0, -914.0, -929.0, -944.0):
    laver(-36.0, z); laver(36.0, z)

# ---------------------------------------------------------------- colonnade arms with hanging lanterns
COL_Z = [-806.0 - i * 13.0 for i in range(15)]
for d in (-1, 1):
    x = d * COLN_X
    box(x - 7, x + 7, COURT, COURT + .7, COL_Z[-1] - 7, COL_Z[0] + 7, MARBLE, PEARL, cell=10)
    for z in COL_Z:
        column(x - 3.6, z, COURT + .7, 22.0, 1.35, True, 20)
        column(x + 3.6, z, COURT + .7, 22.0, 1.35, True, 20)
        collider('colonnade', x - 3.6 - 1.6, z, x - 3.6 + 1.6, z, 1.6, COURT, COURT + 22)
        collider('colonnade', x + 3.6 - 1.6, z, x + 3.6 + 1.6, z, 1.6, COURT, COURT + 22)
        box(x - 6, x + 6, COURT + 22.7, COURT + 23.5, z - .8, z + .8, FLAT, CEDAR)
    box(x - 6, x + 6, COURT + 23.5, COURT + 25.6, COL_Z[-1] - 4, COL_Z[0] + 4, MARBLE, PEARL, bottom=True, cell=9)
    cornice(x - 6, x + 6, COL_Z[-1] - 4, COL_Z[0] + 4, COURT + 26.6, .8, False)
    merlons(x - 7, x + 7, COL_Z[-1] - 5, COL_Z[0] + 5, COURT + 28.4, 1.8, 2.0, 2.4)
    for a, b in zip(COL_Z, COL_Z[1:]):
        lantern(x, COURT + 23.5, (a + b) / 2, 5.0)
    palm(x, COURT + 26.0, COL_Z[0] + 5.6, 8.0)

# ---------------------------------------------------------------- podium and grand stair
for inset, y0, y1 in ((-4.0, COURT, COURT + 3.0), (-2.0, COURT + 3.0, COURT + 6.0), (0.0, COURT + 6.0, POD)):
    o = -inset
    for d in (-1, 1):
        box(d * STAIR_HW, d * (POD_HW + o), y0, y1, POD_REAR - o, POD_FRONT + o, ASH, CREAM, cell=8)
        gbox(d * STAIR_HW, d * (POD_HW + o + .3), y1 - .35, y1, POD_FRONT + o - .2, POD_FRONT + o + .3)
    box(-STAIR_HW, STAIR_HW, y0, y1, POD_REAR - o, POD_FRONT - 1, ASH, CREAM, cell=12)
box(-POD_HW, POD_HW, POD, POD + .05, POD_REAR, POD_FRONT, PAVE, WHITE, cell=9)

steps, TREAD, LANDING = [], 1.40, 5.8
z, y = STAIR_FOOT, COURT
for flight in range(3):
    for i in range(12):
        y1 = y + .5
        box(-STAIR_HW, STAIR_HW, COURT, y1, z - TREAD, z, MARBLE, PEARL, cell=11)
        gbox(-STAIR_HW, STAIR_HW, y1, y1 + .04, z - .2, z, GOLD_DEEP, bottom=False)
        steps.append((z, z - TREAD, y, y1)); z -= TREAD; y = y1
    if flight < 2:
        box(-STAIR_HW, STAIR_HW, COURT, y, z - LANDING, z, PAVE, WHITE)
        steps.append((z, z - LANDING, y, y)); z -= LANDING
box(-STAIR_HW, STAIR_HW, COURT, POD, POD_FRONT - 1, z, MARBLE, PEARL)
assert abs(y - POD) < 1e-6 and z >= POD_FRONT - 1e-6, (y, z)

for d in (-1, 1):
    zz = STAIR_FOOT
    for k in range(6):                                          # stepped cheek walls with lamp standards
        za, zb = zz - (k + 1) * (STAIR_FOOT - POD_FRONT) / 6, zz - k * (STAIR_FOOT - POD_FRONT) / 6
        top = COURT + (k + 1) * (POD - COURT) / 6 + 1.6
        box(d * STAIR_HW, d * (STAIR_HW + 5), COURT, top, za, zb, ASH, CREAM, cell=8)
        box(d * (STAIR_HW - .5), d * (STAIR_HW + 5.5), top, top + .7, za, zb + .3, MARBLE, PEARL)
        gbox(d * (STAIR_HW - .6), d * (STAIR_HW + 5.6), top + .7, top + 1.0, za, zb + .3)
        lx, lz = d * (STAIR_HW + 2.5), (za + zb) / 2
        lathe(lx, lz, [(1.3, top + 1.0), (.4, top + 2.0), (.3, top + 6.0), (1.4, top + 7.0), (1.2, top + 7.2)], 10, FLAT, GOLD, 'gold')
        flame(lx, top + 7.2, lz, 1.0)
    collider('stair_cheek', d * (STAIR_HW + 2.5), STAIR_FOOT, d * (STAIR_HW + 2.5), POD_FRONT, 3.0, COURT - 1, POD + 4)
    collider('podium_front', d * (STAIR_HW + 5), POD_FRONT, d * (POD_HW + 2), POD_FRONT, 4.0, COURT - 1, POD - .05)
    collider('podium_side', d * (POD_HW + 2), POD_FRONT, d * (POD_HW + 2), POD_REAR, 2.0, COURT - 1, POD - .05)
    # podium balustrade
    for x in [d * (58 + 4.0 * i) for i in range(16)]:
        lathe(x, POD_FRONT - 1.0, [(.7, POD), (.35, POD + .6), (.7, POD + 1.6), (.4, POD + 2.3)], 8, MARBLE, WHITE)
    box(d * 56, d * POD_HW, POD + 2.3, POD + 2.9, POD_FRONT - 1.8, POD_FRONT - .2, MARBLE, PEARL)
collider('podium_rear', -POD_HW, POD_REAR, POD_HW, POD_REAR, 2.0, COURT - 1, POD - .05)

# ---------------------------------------------------------------- porch (towering front) with stepped portal
def wall_with_door(z_front, z_back, hw, height, door_hw, door_h, surf=ASH, tint=WHITE):
    for d in (-1, 1):
        box(d * door_hw, d * hw, POD, POD + height, z_back, z_front, surf, tint)
    box(-door_hw, door_hw, POD + door_h, POD + height, z_back, z_front, surf, tint, bottom=True)

# porch: two deep piers and a high lintel mass leaving an open passage through
wall_with_door(PORCH_F, PORCH_B, PORCH_HW, PORCH_H, DOOR_HW, DOOR_H)
top = POD + PORCH_H
for y in (POD + .0, POD + 2.2):
    for d in (-1, 1):
        box(d * (DOOR_HW + 4), d * (PORCH_HW + 1.6 - (y - POD) * .4), y, y + 2.2, PORCH_F, PORCH_F + 2.4 - (y - POD) * .5, MARBLE, PEARL)
cornice(-PORCH_HW, PORCH_HW, PORCH_B, PORCH_F, POD + 76.0, 1.35)
cornice(-PORCH_HW, PORCH_HW, PORCH_B, PORCH_F, top - 2.0, 1.8)
frieze(-PORCH_HW + 1, PORCH_HW - 1, POD + 82.0, 12.0, PORCH_F + .1)
merlons(-PORCH_HW - 2, PORCH_HW + 2, PORCH_B - 2, PORCH_F + 2, top + 2.1, 3.0, 4.0, 3.2)
# crowning attic with 12 golden finials
box(-36, 36, top + 2.1, top + 13.0, PORCH_B + 4, PORCH_F - 4, ASH, CREAM)
cornice(-36, 36, PORCH_B + 4, PORCH_F - 4, top + 14.0, 1.0)
frieze(-34, 34, top + 4.2, 6.6, PORCH_F - 3.9)
for i in range(12):
    x = -33 + i * 6.0
    lathe(x, PORCH_F - 5.5, [(1.5, top + 16.3), (.5, top + 17.4), (1.7, top + 19.4), (1.2, top + 20.6), (.25, top + 22.0), (.5, top + 22.8), (.05, top + 25.0)], 12, FLAT, GOLD, 'gold')

# nested portal orders: four gold-and-pearl frames stepping forward
for k in range(4):
    w = DOOR_HW + 1.0 + k * 1.9; h = DOOR_H + 1.0 + k * 2.3; zf = PORCH_F + .2 + (3 - k) * .0 + k * .75
    t = 1.5
    g = 'gold' if k % 2 else 'stone'
    s, c = (FLAT, GOLD) if k % 2 else (MARBLE, PEARL)
    for d in (-1, 1):
        box(d * (w - t / 2), d * (w + t / 2), POD, POD + h, PORCH_F, zf + 1.0, s, c, g, cell=10)
    box(-w - t / 2, w + t / 2, POD + h, POD + h + t, PORCH_F, zf + 1.0, s, c, g, bottom=True, cell=10)
# tympanum with rosette above the portal
rosette(0.0, POD + 70.0, PORCH_F + 1.0, 4.6)
for x in (-12.0, 12.0): rosette(x, POD + 70.0, PORCH_F + 1.0, 2.8)
# engaged giant columns and tall windows between them
for x in (-46.0, -32.0, 32.0, 46.0):
    column(x, PORCH_F + 4.6, POD, 74.0, 2.9, True, 28)
    collider('porch_column', x - 3.4, PORCH_F + 4.6, x + 3.4, PORCH_F + 4.6, 3.4, POD, POD + 74)
for x in (-39.0, 39.0):
    for y in (POD + 14, POD + 34, POD + 54):
        window(x, y, PORCH_F + .05, 4.6, 12.0)

# gold doors, opened inward at 70 degrees
for d in (-1, 1):
    hinge = (d * DOOR_HW, PORCH_F - 1.5)
    ang = math.radians(70)
    ux, uz = -d * math.cos(ang), -math.sin(ang)            # along the leaf
    nx, nz = -uz, ux
    L, T = DOOR_HW, .7
    def P(s, y, o): return (hinge[0] + ux * s + nx * o, y, hinge[1] + uz * s + nz * o)
    def slab(s0, s1, y0, y1, o0, o1, tint, grp='gold', surf=FLAT):
        v = [P(s0, y0, o0), P(s1, y0, o0), P(s1, y0, o1), P(s0, y0, o1), P(s0, y1, o0), P(s1, y1, o0), P(s1, y1, o1), P(s0, y1, o1)]
        for f in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)):
            raw_face(grp, [v[i] for i in f], surf, tint)
    slab(0, L, POD + .2, POD + DOOR_H - .6, -T / 2, T / 2, GOLD)
    for i in range(2):
        for j in range(6):
            s0 = 1.0 + i * (L - 1.0) / 2; y0 = POD + 2.0 + j * (DOOR_H - 4) / 6
            for o in (-T / 2 - .3, T / 2):
                slab(s0, s0 + (L - 3.0) / 2, y0, y0 + (DOOR_H - 4) / 6 - 1.3, o, o + .3, GOLD_DEEP)
                cx, cz = P(s0 + (L - 3.0) / 4, 0, o + .35 if o > 0 else o - .05)[0::2]
                ball(cx, y0 + ((DOOR_H - 4) / 6 - 1.3) / 2, cz, .75)
    collider('door_leaf', P(0, 0, 0)[0], P(0, 0, 0)[2], P(L, 0, 0)[0], P(L, 0, 0)[2], .6, POD, POD + DOOR_H)

collider('porch_pier', -PORCH_HW, (PORCH_F + PORCH_B) / 2, -DOOR_HW, (PORCH_F + PORCH_B) / 2, (PORCH_F - PORCH_B) / 2, POD, top)
collider('porch_pier', DOOR_HW, (PORCH_F + PORCH_B) / 2, PORCH_HW, (PORCH_F + PORCH_B) / 2, (PORCH_F - PORCH_B) / 2, POD, top)

# two free-standing bronze-gold pillars with lily work and rows of pomegranates
for d in (-1, 1):
    x, z = d * 31.0, -1024.0
    box(x - 5, x + 5, POD, POD + 2.0, z - 5, z + 5, MARBLE, PEARL)
    lathe(x, z, [(4.2, POD + 2), (4.6, POD + 3.2), (3.4, POD + 4.4), (3.1, POD + 5.0)], 40, FLAT, GOLD_DEEP, 'gold')
    lathe(x, z, [(3.0, POD + 5), (3.0, POD + 24), (2.9, POD + 44), (2.8, POD + 50)], 40, FLAT, GOLD, 'gold', flutes=20, depth=.09)
    for yb in (POD + 5.4, POD + 27, POD + 49.4):
        lathe(x, z, [(3.0, yb), (3.7, yb + .5), (3.0, yb + 1.0)], 40, FLAT, GOLD_HI, 'gold')
    lathe(x, z, [(2.9, POD + 50.4), (4.4, POD + 52.5), (4.6, POD + 54.5), (3.4, POD + 56.0), (3.6, POD + 57.5), (5.6, POD + 61.0), (6.2, POD + 62.0), (.2, POD + 62.0)], 40, FLAT, GOLD, 'gold')
    for row, (yy, rr) in enumerate(((POD + 52.6, 4.75), (POD + 55.0, 4.6))):
        for i in range(30):
            a = 2 * math.pi * (i + .5 * row) / 30
            ball(x + rr * math.cos(a), yy, z + rr * math.sin(a), .48, seg=6)
    for i in range(24):                                        # net work
        a, b = 2 * math.pi * i / 24, 2 * math.pi * (i + 3) / 24
        for p0, p1 in ((a, b), (b, a)):
            rod((x + 4.5 * math.cos(p0), POD + 51.6, z + 4.5 * math.sin(p0)), (x + 4.0 * math.cos(p1), POD + 56.4, z + 4.0 * math.sin(p1)), .09)
    lathe(x, z, [(2.0, POD + 62), (2.8, POD + 63.2), (1.0, POD + 64.0), (1.9, POD + 65.6), (.1, POD + 68.0)], 24, FLAT, GOLD_HI, 'gold')
    collider('great_pillar', x - 4.6, z, x + 4.6, z, 4.6, POD, POD + 62)

# ---------------------------------------------------------------- front wings, side chambers, holy hall, inner sanctuary
for d in (-1, 1):
    # front wings widening the facade to 200 m
    box(d * PORCH_HW, d * 100, POD, POD + 40, PORCH_B, PORCH_F - 6, ASH, WHITE)
    x0, x1 = sorted((d * PORCH_HW, d * 100))
    cornice(x0, x1, PORCH_B, PORCH_F - 6, POD + 41, 1.0)
    merlons(x0 + 2, x1 - 2, PORCH_B, PORCH_F - 6, POD + 43.3, 2.4, 3.0, 2.6)
    for i in range(4):
        x = d * (57 + i * 11.6)
        window(x, POD + 7, PORCH_F - 5.95, 3.4, 9.0); window(x, POD + 23, PORCH_F - 5.95, 3.4, 9.0)
    for i in range(5):
        x = d * (51.2 + i * 11.6)
        column(x, PORCH_F - 4.0, POD, 38.0, 1.4, True, 18)
        collider('wing_column', x - 1.7, PORCH_F - 4, x + 1.7, PORCH_F - 4, 1.7, POD, POD + 38)
    collider('wing', d * PORCH_HW, (PORCH_B + PORCH_F - 6) / 2, d * 100, (PORCH_B + PORCH_F - 6) / 2, (PORCH_F - 6 - PORCH_B) / 2, POD, POD + 43)
    # three storeys of side chambers, each stepping in
    for story, (outer, ya, yb) in enumerate(((66, 0, 13), (60, 13, 26), (54, 26, 39))):
        x0, x1 = sorted((d * HALL_HW, d * outer))
        box(x0, x1, POD + ya, POD + yb, -1158.0, PORCH_B, ASH, CREAM if story % 2 else WHITE)
        cornice(x0, x1, -1158.0, PORCH_B, POD + yb + .2, .45, False)
        for i in range(9):
            side_window(d * outer, d, POD + ya + 3.5, -1070 - i * 10.2, 2.6, 6.0)
    merlons(*sorted((d * 36, d * 53)), -1157, -1064, POD + 40.3, 1.8, 2.0, 2.2)
    collider('chambers', d * (HALL_HW + 66) / 2, PORCH_B, d * (HALL_HW + 66) / 2, -1158.0, (66 - HALL_HW) / 2, POD, POD + 40)

# holy hall: open inside, walls, clerestory windows and cedar ceiling beams
for d in (-1, 1):
    box(d * 24, d * HALL_HW, POD, POD + HALL_H, HALL_B, PORCH_B, ASH, WHITE)
    for i in range(7):
        side_window(d * HALL_HW, d, POD + 47, -1068 - i * 8.6, 3.0, 13.0)
        zc = -1068 - i * 8.6
        column(d * 21.5, zc, POD, 46.0, 1.3, True, 16, CREAM)
        for ya, yb in ((4.0, 4.6), (17.0, 17.4), (29.4, 30.0)):     # gold-framed wall panels
            gbox(d * 23.5, d * 24, POD + ya, POD + yb, zc - 3.2, zc + 3.2)
        for dz in (-3.2, 2.7):
            gbox(d * 23.5, d * 24, POD + 4.0, POD + 30.0, zc + dz, zc + dz + .5)
        for yy in (10.8, 23.4):
            ball(d * 23.7, POD + yy, zc, 1.0, tint=GOLD)
    for i in range(5):
        lampstand(d * 15.0, POD, -1072 - i * 10.5, 1.15)
    collider('hall_wall', d * 29, PORCH_B, d * 29, HALL_B, 5.5, POD, POD + HALL_H)
box(-HALL_HW, HALL_HW, POD + HALL_H - 4, POD + HALL_H, HALL_B, PORCH_B, MARBLE, PEARL, bottom=True)
for i in range(8):
    z = -1066 - i * 8.2
    box(-24, 24, POD + 58, POD + 59.6, z - .7, z + .7, FLAT, CEDAR, bottom=True)
    gbox(-24, 24, POD + 57.6, POD + 58, z - .8, z + .8)
cornice(-HALL_HW, HALL_HW, HALL_B, PORCH_B - 2, POD + HALL_H + 1, 1.1)
merlons(-HALL_HW - 1, HALL_HW + 1, HALL_B + 1, PORCH_B - 3, POD + HALL_H + 3.5, 2.4, 3.0, 2.8)
gbox(-3, 3, POD + .05, POD + .09, HALL_B + 2, PORCH_F, GOLD_DEEP, bottom=False)
# golden table and incense altar, placed off the centre line so the way stays open
gbox(-12, -7, POD + 3.2, POD + 3.7, -1114, -1108)
for x in (-11.6, -7.4):
    for z in (-1113.6, -1108.4): gbox(x - .2, x + .2, POD, POD + 3.2, z - .2, z + .2)
for i in range(6):
    lathe(-11 + (i % 2) * 3, -1113 + (i // 2) * 2, [(1.0, POD + 3.7), (.9, POD + 4.3), (.1, POD + 4.5)], 8, FLAT, GOLD_HI, 'gold')
gbox(8, 11, POD, POD + 4.2, -1112.5, -1109.5)
for x in (8.3, 10.7):
    for z in (-1112.2, -1109.8): ball(x, POD + 4.7, z, .5)
flame(9.5, POD + 4.2, -1111, .8)
chandelier(0.0, POD + 56.0, -1092.0, 9.0, 16.0)
chandelier(0.0, POD + DOOR_H, (PORCH_F + PORCH_B) / 2, 10.5, 5.0)

# inner sanctuary: tall rear tower, veil of blue and gold, stepped golden crown
wall_with_door(HALL_B, HALL_B - 5, HALL_HW, DEBIR_H, 13.0, 40.0)
box(-HALL_HW, HALL_HW, POD, POD + DEBIR_H, DEBIR_B, HALL_B - 5, ASH, WHITE)
for i in range(16):                                            # pleated veil
    x0 = -13 + i * 26 / 16; x1 = x0 + 26 / 16
    za = HALL_B + (.3 if i % 2 else 1.1); zb = HALL_B + (1.1 if i % 2 else .3)
    quad('stone', (x0, POD, za), (x1, POD, zb), (x1, POD + 40, zb), (x0, POD + 40, za), FLAT, BLUE if i % 4 < 2 else NAVY)
    gbox(x0, x1, POD + 1.0, POD + 2.0, HALL_B + 1.0, HALL_B + 1.3)
    gbox(x0, x1, POD + 36.0, POD + 37.0, HALL_B + 1.0, HALL_B + 1.3)
for x in (-7.0, 0.0, 7.0): rosette(x, POD + 22.0, HALL_B + 1.2, 2.6)
for x in (-9.0, 9.0): palm(x, POD + 4.0, HALL_B + 1.2, 13.0)
for d in (-1, 1): column(d * 16.0, HALL_B + 2.5, POD, 44.0, 1.7, True, 20)
collider('veil', -HALL_HW, HALL_B - 1, HALL_HW, HALL_B - 1, 2.6, POD, POD + DEBIR_H)
collider('debir', -HALL_HW, (HALL_B - 5 + DEBIR_B) / 2, HALL_HW, (HALL_B - 5 + DEBIR_B) / 2, (HALL_B - 5 - DEBIR_B) / 2, POD, POD + DEBIR_H)
dt = POD + DEBIR_H
cornice(-HALL_HW, HALL_HW, DEBIR_B, HALL_B, dt + 1, 1.4)
frieze(-HALL_HW + 1, HALL_HW - 1, dt - 14, 9.0, HALL_B + .1)
for hw, za, zb, ya, yb in ((27, -1155, -1129, dt + 3.4, dt + 15), (19, -1151, -1133, dt + 17.5, dt + 27)):
    box(-hw, hw, ya, yb, za, zb, ASH, CREAM)
    cornice(-hw, hw, za, zb, yb + .4, .8, False)
    for i in range(int(hw / 4)):
        x = -hw + 5 + i * (2 * hw - 10) / max(1, int(hw / 4) - 1)
        window(x, ya + 2.5, zb + .05, 2.6, yb - ya - 5)
lathe(0, -1142, [(14, dt + 29.5), (14.5, dt + 31), (13, dt + 32), (12.4, dt + 37), (9.5, dt + 43), (5, dt + 46.5), (2.2, dt + 47.5), (2.6, dt + 50), (.8, dt + 51.5), (.15, dt + 57)], 40, FLAT, GOLD, 'gold', flutes=20, depth=.05, frange=(2, 6))
for d in (-1, 1):
    for z in (-1154.0, -1130.0):
        lathe(d * 29, z, [(3.0, dt + 3.4), (3.3, dt + 9), (2.2, dt + 12), (.3, dt + 17)], 16, FLAT, GOLD_HI, 'gold')

# rear facade pilasters so the back reads as finished
for i in range(7):
    x = -30 + i * 10.0
    box(x - 1.4, x + 1.4, POD, dt - 4, DEBIR_B - 1.0, DEBIR_B, MARBLE, PEARL)
    gbox(x - 1.8, x + 1.8, dt - 4, dt - 2, DEBIR_B - 1.4, DEBIR_B)


# ---------------------------------------------------------------- textures (tileable, numpy)
def vnoise(n, cells, seed):
    r = np.random.default_rng(seed).random((cells, cells)).astype(np.float32)
    t = np.arange(n) * cells / n
    i = t.astype(int); f = t - i; f = f * f * (3 - 2 * f)
    i1 = (i + 1) % cells
    a = r[np.ix_(i, i)]; b = r[np.ix_(i, i1)]; c = r[np.ix_(i1, i)]; d = r[np.ix_(i1, i1)]
    fx = f[None, :]; fy = f[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy

def fbm(n, cells, seed, octaves=5):
    out = 0; amp = 1; tot = 0
    for o in range(octaves):
        out = out + vnoise(n, cells * 2 ** o, seed + o) * amp; tot += amp; amp *= .5
    return out / tot

def save(name, rgb, quality=88):
    n = rgb.shape[0]
    img = bpy.data.images.new(name, n, n, alpha=False)
    rgba = np.ones((n, n, 4), np.float32); rgba[..., :3] = np.clip(rgb, 0, 1)
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = os.path.join(OUT, name + '.webp'); img.file_format = 'WEBP'
    img.save(quality=quality)

def normal_from(h, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    n = np.stack([-dx, -dy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return n * .5 + .5

def veins(n, seed, cells=4):
    X = np.linspace(0, 1, n, endpoint=False, dtype=np.float32)[None, :]
    Y = X.T
    warp = fbm(n, cells, seed)
    v = np.abs(np.sin(2 * np.pi * (X * 2 + Y * 1) + warp * 11.0))
    fine = np.abs(fbm(n, cells * 3, seed + 20) - .5) * 2
    return np.clip(1 - v / .16, 0, 1) ** 1.6, np.clip(1 - fine / .09, 0, 1)

N = 1024
# marble
v1, v2 = veins(N, 11)
cloud = fbm(N, 3, 31)
alb = np.array([.925, .900, .845], np.float32)[None, None, :] * (0.93 + .12 * cloud)[..., None]
alb = alb - v1[..., None] * np.array([.17, .175, .17], np.float32) * .85 - v2[..., None] * np.array([.05, .075, .13], np.float32) * .6
save('marble_albedo', alb)
save('marble_normal', normal_from(fbm(N, 16, 41) * .25 - v1 * .15, 2.0))

# ashlar: 8 courses per tile, random block lengths, drafted margins
rng = random.Random(77)
h = np.zeros((N, N), np.float32); col = np.zeros((N, N, 3), np.float32)
grain = fbm(N, 24, 51); mottle = fbm(N, 5, 61)
rows = 8; rh = N // rows
for r in range(rows):
    x = rng.randrange(0, N)
    covered = 0
    while covered < N:
        w = rng.randrange(150, 300)
        if N - covered - w < 110: w = N - covered
        xs = (x + covered + np.arange(w)) % N
        ys = np.arange(r * rh, (r + 1) * rh)
        dx = np.minimum(np.arange(w), w - 1 - np.arange(w))[None, :]
        dy = np.minimum(np.arange(rh), rh - 1 - np.arange(rh))[:, None]
        d = np.minimum(dx, dy).astype(np.float32)
        bevel = np.clip((d - 2) / 7.0, 0, 1)
        margin = ((d > 16) & (d < 19)).astype(np.float32)
        block = bevel * (1.0 - .16 * margin)
        h[np.ix_(ys, xs)] = block
        tone = rng.uniform(.88, 1.05); warm = rng.uniform(-.02, .03)
        col[np.ix_(ys, xs)] = np.array([.84 * tone + warm, .755 * tone, .60 * tone - warm], np.float32)
        col[np.ix_(ys, xs)] *= np.where(d < 2.5, .62, 1.0)[..., None]
        covered += w
alb = col * (0.86 + .22 * grain + .10 * (mottle - .5))[..., None]
save('ashlar_albedo', alb)
save('ashlar_normal', normal_from(h * 1.0 + grain * .22, 3.2))

# paving: 3 x 3 polished slabs with a fine gold joint
v1, v2 = veins(N, 91, 3)
tone = fbm(N, 3, 95)
alb = np.array([.80, .765, .69], np.float32)[None, None, :] * (0.9 + .18 * tone)[..., None]
alb = alb - v1[..., None] * .09 - v2[..., None] * .03
g = np.arange(N) % (N // 3)
joint = np.minimum(g, (N // 3) - g)
jm = (joint[None, :] < 3) | (joint[:, None] < 3)
alb[jm] = np.array([.66, .51, .22], np.float32)
save('paving_albedo', alb)
hh = np.where(jm, 0.0, 1.0).astype(np.float32)
save('paving_normal', normal_from(hh * .5, 1.5))

# ---------------------------------------------------------------- meshes, occlusion bake, export
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
scene = bpy.context.scene
objs = []
for name, G in groups.items():
    me = bpy.data.meshes.new('SolomonNorth_' + name)
    me.from_pydata(G['v'], [], G['f'])
    me.update()
    a = me.attributes.new('_SURF', 'FLOAT', 'POINT')
    a.data.foreach_set('value', np.array(G['surf'], np.float32))
    me.polygons.foreach_set('use_smooth', np.array(G['smooth'], bool))
    me.set_sharp_from_angle(angle=math.radians(38))
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    me.color_attributes.active_color = ca
    mat = bpy.data.materials.new('M_' + name); mat.use_nodes = True
    me.materials.append(mat)
    ob = bpy.data.objects.new('SolomonNorth_' + name, me)
    scene.collection.objects.link(ob)
    objs.append((name, ob, np.array(G['tint'], np.float32)))

scene.render.engine = 'CYCLES'
scene.cycles.samples = 20
scene.cycles.device = 'CPU'
if scene.world is None:
    scene.world = bpy.data.worlds.new('W')
scene.world.light_settings.distance = 9.0

for name, ob, tint in objs:
    n = len(ob.data.vertices)
    ao = np.ones(n * 4, np.float32)
    if name != 'glow':
        bpy.ops.object.select_all(action='DESELECT')
        ob.select_set(True); bpy.context.view_layer.objects.active = ob
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        ob.data.color_attributes['Col'].data.foreach_get('color', ao)
    occl = ao.reshape(n, 4)[:, 0]
    floor = .46 if name == 'stone' else .62
    rgba = np.ones((n, 4), np.float32)
    rgba[:, :3] = tint * (floor + (1 - floor) * np.clip(occl, 0, 1) ** .9)[:, None]
    ob.data.color_attributes['Col'].data.foreach_set('color', rgba.ravel())

tris = {name: int(sum(len(p.vertices) - 2 for p in ob.data.polygons)) for name, ob, _ in objs}
glb = os.path.join(OUT, 'solomon-north.glb')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_yup=True, export_apply=False,
                          export_materials='NONE', export_attributes=True, export_normals=True,
                          export_texcoords=False, export_vertex_color='ACTIVE',
                          export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True,
                          export_animations=False, export_skins=False, export_morph=False)


def quantize(path):
    """Rewrite the GLB with KHR_mesh_quantization-sized attributes (about a third of the bytes)."""
    import struct
    raw = open(path, 'rb').read()
    jlen = struct.unpack_from('<I', raw, 12)[0]
    g = json.loads(raw[20:20 + jlen]); blob = raw[20 + jlen + 8:]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
    nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def read(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]
        off = v.get('byteOffset', 0) + a.get('byteOffset', 0); k = nc[a['type']]
        assert v.get('byteStride') in (None, k * dt[a['componentType']]().itemsize)
        return np.frombuffer(blob, dt[a['componentType']], a['count'] * k, off).reshape(a['count'], k), a
    out = bytearray(); views = []; accs = []
    def write(arr, ctype, atype, count, target, stride=None, **extra):
        while len(out) % 4: out.append(0)
        data = arr.tobytes()
        views.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': len(data), 'target': target, **({'byteStride': stride} if stride else {})})
        out.extend(data)
        accs.append({'bufferView': len(views) - 1, 'componentType': ctype, 'count': count, 'type': atype, **extra})
        return len(accs) - 1
    for node in g['nodes']:
        if 'mesh' not in node: continue
        for prim in g['meshes'][node['mesh']]['primitives']:
            at = prim['attributes']
            pos, _ = read(at['POSITION']); nrm, _ = read(at['NORMAL']); col, ca = read(at['COLOR_0']); srf, _ = read(at['_SURF'])
            idx, _ = read(prim['indices'])
            n = len(pos)
            lo, hi = pos.min(0), pos.max(0); centre = (lo + hi) / 2; scale = float((hi - lo).max() / 2 / 32767)
            qp = np.zeros((n, 4), np.int16); qp[:, :3] = np.round((pos - centre) / scale)
            qn = np.zeros((n, 4), np.int8); qn[:, :3] = np.round(np.clip(nrm, -1, 1) * 127)
            cf = col.astype(np.float32) / (65535.0 if col.dtype == np.uint16 else 1.0)
            qc = np.round(np.clip(cf, 0, 1) * 255).astype(np.uint8)
            if qc.shape[1] == 3: qc = np.concatenate([qc, np.full((n, 1), 255, np.uint8)], 1)
            qs = np.zeros((n, 4), np.uint8); qs[:, 0] = np.round(srf[:, 0])
            ix = idx.astype(np.uint16 if n < 65535 else np.uint32)
            prim['attributes'] = {
                'POSITION': write(qp, 5122, 'VEC3', n, 34962, 8, min=qp[:, :3].min(0).tolist(), max=qp[:, :3].max(0).tolist()),
                'NORMAL': write(qn, 5120, 'VEC3', n, 34962, 4, normalized=True),
                'COLOR_0': write(qc, 5121, 'VEC4', n, 34962, 4, normalized=True),
                '_SURF': write(qs, 5121, 'SCALAR', n, 34962, 4),
            }
            prim['indices'] = write(ix, 5123 if ix.dtype == np.uint16 else 5125, 'SCALAR', len(ix), 34963)
        node['translation'] = [float(c) for c in centre]; node['scale'] = [scale] * 3
    g['accessors'] = accs; g['bufferViews'] = views
    while len(out) % 4: out.append(0)
    g['buffers'] = [{'byteLength': len(out)}]
    g['extensionsUsed'] = g['extensionsRequired'] = ['KHR_mesh_quantization']
    j = json.dumps(g, separators=(',', ':')).encode()
    j += b' ' * (-len(j) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(out)))
        f.write(struct.pack('<II', len(j), 0x4E4F534A) + j)
        f.write(struct.pack('<II', len(out), 0x004E4942) + out)

quantize(glb)
layout = {
    'tile': [TILE[k] for k in (ASH, MARBLE, PAVE, FLAT)],
    'courtY': COURT, 'precinct': {'halfWidth': PX, 'zSouth': Z_S, 'zNorth': Z_N},
    'gate': {'y': GATE_Y, 'halfWidth': 18, 'z0': GATE_Z0, 'z1': GATE_Z1, 'footZ': GATE_FOOT},
    'northLanding': {'y': NORTH_Y, 'halfWidth': 9, 'z0': Z_N, 'z1': Z_N + 14.4},
    'stair': {'halfWidth': STAIR_HW, 'footZ': STAIR_FOOT, 'runs': [list(map(float, s)) for s in steps]},
    'podium': {'y': POD, 'halfWidth': POD_HW, 'frontZ': POD_FRONT, 'rearZ': POD_REAR},
    'fountain': {'x': 0, 'z': FZ, 'poolR': 21.6, 'poolY': COURT + 1.35, 'bowlR': 13.6, 'bowlY': COURT + 14.0},
    'lights': [[-22, POD + 30, PORCH_F + 26], [22, POD + 30, PORCH_F + 26], [0, POD + 34, -1092], [0, COURT + 22, FZ + 26]],
    'facadeWidth': 200, 'heightAboveCourt': (dt + 57) - COURT, 'porchCorniceAboveCourt': PORCH_H + POD - COURT,
    'colliders': colliders, 'triangles': tris,
}
with open(os.path.join(OUT, 'layout.json'), 'w') as f:
    json.dump(layout, f, separators=(',', ':'))
print('BUILD_OK', json.dumps({'tris': tris, 'glbBytes': os.path.getsize(glb), 'colliders': len(colliders)}))
