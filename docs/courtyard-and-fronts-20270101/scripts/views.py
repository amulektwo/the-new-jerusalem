# Light and cameras. python views.py <scene> <view,view> <out_@.png> <w> <h> <spp> [threads] [golden|day|night]
from look import *
import look as LK
import glob
mk('topaz', lambda: rooftile('topaz', (.36,.17,.035), (.66,.38,.09))); mk('amethyst', lambda: rooftile('amethyst', (.10,.045,.25), (.27,.15,.50))); mk('beryl', lambda: R.marble('beryl', (.035,.27,.27), (.10,.46,.44), (.80,.58,.24), .13, .9)); mk('rose', lambda: R.plain('rose', (.82,.55,.50), .5)); mk('leaf', lambda: R.plain('leaf', (.045,.15,.045), .55))
def rooftile(n, a, c):
    m, nt, b, N, L = nodes(n); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'tone'; tc = N.new('ShaderNodeTexCoord'); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.3; no.inputs['Detail'].default_value = 5; L.new(tc.outputs['Object'], no.inputs['Vector']); ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .45; L.new(at.outputs['Fac'], ad.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .6; L.new(no.outputs[0], mu.inputs[0]); L.new(mu.outputs[0], ad.inputs[2])
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .2; e[0].color = (*a, 1); e[1].position = .85; e[1].color = (*c, 1); L.new(ad.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .20; b.inputs['Coat Weight'].default_value = .5; return m
T_ = 'desktop'
def load(n):
    if n == 'arcade_temple': return add(NJ + ('arcade_house_near.npz' if T_ == 'desktop' else 'arcade_house_near_lite.npz'), n)
    f = HERE + n + '_' + T_ + '.npz'; return add(f if os.path.exists(f) else HERE + n + '_tablet.npz', n)
def put(o, x=0, z=0, yaw=0, first=[set()]):
    k = (o.name); 
    if k not in first[0]: first[0].add(k); o.location = R.T((x, 0, z)); o.rotation_euler = (0, 0, yaw); return o
    return R.copy(o, (x, 0, z), yaw)
def house(body, front, x=0, z=0, yaw=0, half=None):          # a body with a front on its door wall
    if body == 'arcade_body': body = 'arcade_' + front[6:]
    half = half or (5.25 if 'arcade' in body else 7.0); put(OB(body), x, z, yaw); front and body != 'arcade_temple' and put(OB(front), x + sin(yaw) * half, z + cos(yaw) * half, yaw)
    k = 1.0
    for s in (-1, 1): w = (s * 3.0, 2.0, half + 2.2); R.point((x + w[0] * cos(yaw) + w[2] * sin(yaw), 4.3, z - w[0] * sin(yaw) + w[2] * cos(yaw)), 60 * LK_K[0], (1,.72,.42), .2)
NJ = KIT + '/../models/arcade/'; LK_K = [1.0]; CACHE = {}
def OB(n):
    if n not in CACHE: CACHE[n] = load(n)
    return CACHE[n]
def ground(): R.ground(700, 0, 'plaza')
def trees(P):
    reset(3); import fronts as F; g = random.Random(2)
    for x, z in P: F.planter(x, z, 1.35, int(x * 3 + z), False); K.part([], [], 0) if False else None; import crowns as C_; C_.tree_(x, .6, z, g, 3.3)
    V, F_, M_, Tn = list(K.V), list(K.FC), list(K.MID), list(K.TONE); R.add(V, F_, M_, Tn, 'trees', mats=MATS)
OTHER = HERE + 'other/'
def other(n, x, z, yaw):                                    # the Dome and Spire houses from the other lane, for the street and the air pictures only
    if n not in CACHE: V, F_, M_, Tn = R.load(OTHER + n + '.npz'); CACHE[n] = R.add(V, F_, M_, Tn, n, mats=R.EXT + ['marble'] * 12)
    put(CACHE[n], x, z, yaw)
def courtlight(x=0, z=0, yaw=0, k=1.0):
    for s in (-1, 1):
        for q in (-5.3, -1.77, 1.77, 5.3): R.point((q, 3.9, s * 4.85), 26 * k, (1,.74,.45), .15); R.point((q, 8.6, s * 4.85), 22 * k, (1,.74,.45), .15)
        for q in (-2.2, 2.2): R.point((s * 6.8, 3.9, q), 26 * k, (1,.74,.45), .15); R.point((s * 6.8, 8.6, q), 20 * k, (1,.74,.45), .15)
    R.point((0, 2.6, -3.3), 22 * k, (1,.84,.60), .3)
def noon(): R.sky([(0,(.40,.38,.36)),(.20,(.95,.88,.78)),(.40,(.52,.66,.90)),(1,(.15,.32,.76))], .62); clouds((1,.97,.92), .8); R.sun((-.42,.86,.36), 2.5, (1,.90,.74), 1.2)
def scene(name):
    f = {'courtyard': 'front_peristyle', 'courtyardv': 'front_vault', 'courtyardp': 'front_pavilion', 'courtyardt': 'front_temple'}
    if name == 'room': load('courtyard_room'); load('courtyard_body'); load('front_peristyle').location = R.T((0, 0, 7)); ground(); courtlight(k=1.9)
    elif name in f:
        house('courtyard_body', f[name]); put(load('courtyard_room')); ground(); courtlight(k=1.6); R.area((0, 9.5, 0), (0, 0, 0), 700, (8, 5), (1,.90,.74)); i = 0
        for x, z, y, b, fr in ((-30, -4, .25, 'arcade_body', 'front_vault'), (29, -5, -.25, 'arcade_body', 'front_pavilion'), (-26, -34, 0, 'arcade_body', 'front_peristyle'), (2, -36, 0, 'arcade_body', 'front_pavilion'), (30, -36, 0, 'arcade_body', 'front_vault')): house(b, fr, x, z, y)
        trees([(-14, 13), (14, 13), (-14, 5), (14, 5), (-14, -4), (14, -4), (-20, 15), (20, 15)])
    elif name == 'row':                                     # the same Arcade House four times, one front each
        for i, fr in enumerate(('front_temple', 'front_vault', 'front_peristyle', 'front_pavilion')): house('arcade_body', fr, (i - 1.5) * 21, 0, 0)
        ground(); trees([((i - 2) * 21, 8.2) for i in range(5)] + [((i - 2) * 21, 2) for i in range(5)])
    elif name.startswith('solo_'): house('arcade_body', 'front_' + name[5:]); ground(); house('arcade_body', 'front_temple', -21, 0); house('arcade_body', 'front_peristyle' if 'peri' not in name else 'front_vault', 21, 0); trees([(-10.5, 8), (10.5, 8)])
    elif name == 'far':
        o = [add(HERE + f + '_far.npz', f) for f in ('courtyard', 'arcade_vault', 'arcade_peristyle', 'arcade_pavilion')]; [setattr(q, 'location', R.T(((i - 1.5) * 24, 0, 0))) for i, q in enumerate(o)]; ground()
    elif name == 'quarter':                                 # a mixed neighbourhood on a ring street
        F_ = ('front_vault', 'front_peristyle', 'front_pavilion', 'front_temple'); L = [('courtyard_body', 1), ('arcade_body', 2), ('dome', 0), ('arcade_body', 0), ('spire', 0), ('courtyard_body', 0), ('arcade_body', 1), ('dome', 0), ('arcade_body', 3)]; L2 = [('spire', 0), ('arcade_body', 2), ('courtyard_body', 2), ('dome', 0), ('arcade_body', 1), ('spire', 0), ('arcade_body', 0)]
        for LL, rad, off in ((L, 62, 0), (L2, 90, .0)):
            n = len(LL)
            for i, (b, f1) in enumerate(LL):
                a = (i - (n - 1) / 2) * (22.5 / rad) + pi; x, z, yaw = rad * sin(a), 50 + rad * cos(a), a + pi
                if b in ('dome', 'spire'): other(b + '_ext_desktop', x, z, yaw)
                else: house(b, F_[f1], x, z, yaw); b == 'courtyard_body' and put(OB('courtyard_room'), x, z, yaw)
        ground(); trees([(44 * sin(a), 50 + 44 * cos(a)) for a in np.linspace(pi - 1.3, pi + 1.3, 15)])
VIEWS = dict(far=((-60,46,92), (0,5,0), 42), front=((-12,1.9,33), (-.5,7.6,0), 52), air=((-5,46,15), (0,3.5,1.2), 36), side=((27,5,-21), (0,6.5,0), 50), close=((6.5,1.75,18.5), (-1.2,5.2,7), 66), phone=((-9,1.9,36), (0,8.6,0), 36),
    court=((.35,2.3,3.55), (-.2,5.0,-5), 100), up=((3.18,7.15,3.0), (-2.4,2.6,-3.4), 92), cloister=((-7.35,2.15,5.2), (-2.5,2.6,-7), 82), word=((.42,2.25,-2.35), (-.10,2.15,-6), 72), walk=((-5.2,2.1,-4.7), (7,3.0,-4.9), 78), pcourt=((.4,2.2,5.3), (-.05,4.9,-5), 50), top=((-.01,34,.5), (0,0,0), 42),
    row=((-4,3.2,66), (0,9.4,0), 66), rowair=((-30,42,58), (1,5,0), 58), solo=((-9.5,1.9,24), (-.2,7.4,3), 58), solor=((8.5,1.8,20), (-.6,6.6,4), 62), solop=((-6,1.9,27), (0,8.4,2), 36), quarter=((-26,58,104), (4,2,-6), 56), street=((-20,2.4,32), (16,8.5,-16), 74))
if __name__ == '__main__':
    a = sys.argv; T_ = os.environ.get('TIER', 'desktop'); mode = a[8] if len(a) > 8 else 'golden'; R.reset(); inroom = a[1] == 'room'; LK_K[0] = 2.2 if mode == 'night' else 1
    if inroom: R.sky([(0,(.40,.34,.32)),(.22,(1.0,.80,.58)),(.34,(.72,.76,.90)),(1,(.18,.34,.74))], .85); clouds((1,.93,.84), .7); R.sun((-.42,.80,.38), 3.3, (1,.86,.66), 1.5)
    else: dict(golden=golden, day=noon, night=R.night)[mode]()
    scene(a[1]); th = int(a[7]) if len(a) > 7 else 0
    for v in a[2].split(','): eye, tgt, fov = VIEWS[v]; R.shoot(a[3].replace('@', v), eye, tgt, fov, (int(a[4]), int(a[5])), int(a[6]), (.9 if mode == "night" else .85 if inroom else 0.), th)
