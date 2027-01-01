# Light and cameras. TIER=desktop|tablet|phone|far python views.py <out|hall> <view,view> <out_@.png> <w> <h> <spp> [threads] [golden|day|night]
from look import *
import json
mk('beryl', lambda: R.marble('beryl', (.045,.30,.24), (.13,.52,.42), (.80,.60,.26), .12, .9)); mk('seaglass', lambda: R.glass('seaglass', (.03,.34,.27), (.16,.85,.62), .62)); mk('rose', lambda: R.plain('rose', (.82,.55,.50), .5)); mk('leaf', lambda: R.plain('leaf', (.045,.16,.045), .55)); mk('amethyst', lambda: R.marble('amethyst', (.12,.05,.28), (.28,.16,.50), (.80,.60,.26), .14, .9)); mk('fall', lambda: water_()); mk('amber', lambda: R.glass('amber', (.80,.34,.03), (1.0,.66,.12), .60))
def water_():
    m, nt, b, N, L = nodes('fall'); out = N['Material Output']; b.inputs['Base Color'].default_value = (.82,.95,.95,1); b.inputs['Roughness'].default_value = .12; b.inputs['Emission Color'].default_value = (.70,.95,.95,1); b.inputs['Emission Strength'].default_value = .16; t = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (13,13,.8); L.new(tc.outputs['Object'], mp.inputs['Vector']); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.4; n.inputs['Detail'].default_value = 4; L.new(mp.outputs[0], n.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .36; r.inputs['From Max'].default_value = .62; r.inputs['To Min'].default_value = .18; r.inputs['To Max'].default_value = .88; L.new(n.outputs[0], r.inputs['Value']); L.new(r.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(b.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs['Surface']); return m
T_ = os.environ.get('TIER', 'desktop'); X0, Z0, RY = -212.7, -354.6, 2.88
def street():                                               # the real houses within 130 m, at their real places, turns and sizes, seen from this plot
    M_ = {}; DIR = KIT + '/../models/arcade/arcade_house_near_lite.npz'
    for h in json.load(open(HERE + 'houses.json')):
        dx, dz = h['x'] - X0, h['z'] - Z0
        if math.hypot(dx, dz) > 130: continue
        c, s = cos(RY), sin(RY); u, w = dx * c - dz * s, dx * s + dz * c; f = {1: 'dome', 2: 'spire'}.get(h['arch'], 'arcade'); new = f not in M_
        if new: V, F_, M, Tn = R.load(DIR if f == 'arcade' else HERE + 'other/' + f + '.npz'); M_[f] = R.add(V, F_, M, Tn, f, mats=R.EXT + ['marble'] * 12)
        o = M_[f] if new else bpy.data.objects.new(f, M_[f].data); new or bpy.context.scene.collection.objects.link(o); o.location = R.T((u, 0, w)); o.rotation_euler = (0, 0, h['ry'] - RY); o.scale = (h['sx'], h['sz'], h['sy'])
OUTV = dict(front=((-10.8,2.1,32), (0,10.7,0), 57), street=((8.0,1.7,16.8), (-1.2,8.6,0), 80), air=((-15,37,31), (-.5,9.8,0), 52), rear=((13.5,7.5,-17.5), (.4,11.2,0), 84), water=((3.9,2.2,12.8), (-.4,2.75,4), 64), night=((-10.5,1.9,30), (0,11.0,0), 64), deck=((4.6,6.9,3.55), (-2.6,7.1,4.6), 88), spring=((3.9,11.9,.15), (-2.5,12.2,-.3), 84), stairs=((12.5,3.2,7.5), (5.0,5.6,0), 62), phone=((-7.5,2.0,34), (0,11.6,0), 30), far=((-60,42,80), (0,8,0), 24), top=((-.01,60,2), (0,0,0), 24), crown=((-9,20,15), (0,15.5,0), 46))
def lights_out(k):
    for s in (-1, 1): R.point((s * 1.2, 2.6, 6.3), 34 * k, (1,.76,.46), .15); R.point((s * 2.8, .9, 6.0), 26 * k, (.60,1,.88), .2); R.point((s * 3.2, 7.2, 4.3), 30 * k, (1,.76,.46), .2); R.point((s * 7.0, 6.8, 0), 34 * k, (1,.76,.46), .2)
    R.point((0, 12.4, 0), 110 * k, (1,.84,.60), .3); R.point((0, 20.8, 0), 120 * k, (1,.84,.58), .3); R.point((0, 17.6, 2.9), 30 * k, (1,.82,.58), .3); R.point((0, 7, -4.6), 30 * k, (1,.76,.46), .2)
def noon(): R.sky([(0,(.40,.38,.36)),(.20,(.95,.88,.78)),(.40,(.52,.66,.90)),(1,(.15,.32,.76))], .62); clouds((1,.97,.92), .8); R.sun((-.42,.86,.36), 1.9, (1,.90,.74), 1.2)
if __name__ == '__main__':
    a = sys.argv; mode = a[8] if len(a) > 8 else 'golden'; R.reset(); R.EXT, R.INT = list(R.EXT), list(R.INT)
    if a[1] == 'out': add(HERE + 'terrace_' + ('far' if T_ == 'far' else 'ext_' + ('tablet' if T_ == 'phone' else T_)) + '.npz', 't'); dict(golden=golden, day=noon, night=R.night)[mode](); R.ground(700, 0, 'plaza'); street(); lights_out(2.3 if mode == 'night' else 1); VW, ex = OUTV, .9 if mode == 'night' else 0.
    else: import halllight as HL; add(HERE + 'terrace_room_' + T_ + '.npz', 'h'); HL.light(); VW, ex = HL.VIEWS, .0
    for v in a[2].split(','): eye, tgt, fov = VW[v]; R.shoot(a[3].replace('@', v), eye, tgt, fov, (int(a[4]), int(a[5])), int(a[6]), ex, int(a[7]) if len(a) > 7 else 0)
