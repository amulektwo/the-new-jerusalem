# Stone, light and cameras for the pictures. python look.py <model.npz> <view> <out.png> <w> <h> <samples> [threads]
from plan import *
import rlib as R, bpy, mathutils
def mk(n, f): R.DEFS[n] = f
mk('marble', lambda: R.marble('marble', (.84,.79,.72), (.36,.31,.31), (.66,.42,.14), .17, .50))
mk('ivory', lambda: R.marble('ivory', (.90,.85,.76), (.62,.55,.47), (.70,.48,.20), .20, .45))
mk('grey', lambda: R.marble('grey', (.50,.47,.48), (.28,.26,.29), (.45,.33,.18), .22))
mk('shaft', lambda: R.marble('shaft', (.60,.335,.155), (.30,.13,.06), (.86,.60,.30), .12, .8))
mk('jade', lambda: R.marble('jade', (.035,.20,.115), (.10,.40,.24), (.78,.55,.20), .12, .9))
mk('lapis', lambda: R.marble('lapis', (.014,.030,.20), (.035,.075,.34), (.10,.13,.36), .15, 1.0))
mk('gold', lambda: R.plain('gold', (.93,.62,.23), .24, 1))
mk('lamp', lambda: R.plain('lamp', (1,.72,.40), .4, 0, (1,.52,.20), 3.2)); mk('plaza', lambda: paving()); mk('amber', lambda: R.glass('amber', (.78,.27,.045), (1.0,.56,.17), 1.15)); mk('glass', lambda: R.glass('glass', (.09,.03,.42), (.34,.16,.95), .62)); mk('pearl', lambda: pearl()); mk('emerald', lambda: tiles()); mk('wood', lambda: wood('wood', (.16,.062,.022), (.30,.13,.05))); mk('oak', lambda: wood('oak', (.30,.15,.06), (.44,.24,.10)))
mk('greenlamp', lambda: R.plain('greenlamp', (.006,.16,.07), .12, 0, (.02,.50,.17), .42, 1)); mk('sky', lambda: R.plain('sky', (1,.95,.85), .5, 0, (1,.90,.72), 7)); mk('cloth', lambda: R.plain('cloth', (.05,.20,.13), .85))
mk('books', lambda: R.gems('books', [(.24,.12,.045),(.03,.10,.065),(.42,.27,.11),(.03,.05,.17),(.50,.40,.24),(.13,.065,.03),(.085,.035,.14),(.33,.19,.07),(.04,.15,.13),(.58,.48,.31),(.19,.10,.04),(.02,.075,.055)], 0, .45, .25))
mk('floor', lambda: R.marble('floor', (.80,.74,.66), (.42,.36,.35), (.66,.44,.18), .05, .30)); mk('water', lambda: R.plain('water', (.03,.12,.16), .03, 0, coat=1)); mk('goldleaf', lambda: R.plain('goldleaf', (.80,.44,.07), .5, .15))
def nodes(n): return R._mat(n)
def pearl():
    m, nt, b, N, L = nodes('pearl'); b.inputs['Base Color'].default_value = (.88,.83,.78,1); b.inputs['Roughness'].default_value = .20; b.inputs['Coat Weight'].default_value = .8
    f = N.new('ShaderNodeLayerWeight'); f.inputs['Blend'].default_value = .35; r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (.90,.85,.78,1); e[1].color = (.66,.62,.84,1); x = e.new(.5); x.color = (.92,.78,.72,1); L.new(f.outputs['Facing'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color']); return m
def paving():
    m = R.marble('plaza', (.52,.46,.41), (.36,.31,.31), (.50,.33,.14), .13, .16); nt = m.node_tree; N, L = nt.nodes, nt.links; b = N['Principled BSDF']; src = b.inputs['Base Color'].links[0].from_socket
    tc = N.new('ShaderNodeTexCoord'); br = N.new('ShaderNodeTexBrick'); br.offset = 0; br.inputs['Scale'].default_value = .42; br.inputs['Mortar Size'].default_value = .012; br.inputs['Brick Width'].default_value = 1; br.inputs['Row Height'].default_value = 1; br.inputs['Color1'].default_value = (1,.97,.93,1); br.inputs['Color2'].default_value = (.70,.66,.66,1); br.inputs['Mortar'].default_value = (.55,.36,.14,1); L.new(tc.outputs['Object'], br.inputs['Vector'])
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; L.new(src, x.inputs[6]); L.new(br.outputs['Color'], x.inputs[7]); L.new(x.outputs[2], b.inputs['Base Color']); return m
def tiles():
    m, nt, b, N, L = nodes('emerald'); tc = N.new('ShaderNodeTexCoord'); w = N.new('ShaderNodeTexWave'); w.bands_direction = 'Z'; w.inputs['Scale'].default_value = 1.6; w.inputs['Distortion'].default_value = .6; L.new(tc.outputs['Object'], w.inputs['Vector']); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.7; n.inputs['Detail'].default_value = 5; L.new(tc.outputs['Object'], n.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .3; e[0].color = (.008,.10,.062,1); e[1].position = .75; e[1].color = (.05,.30,.19,1); L.new(n.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .16; b.inputs['Coat Weight'].default_value = .7; bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; bu.inputs['Distance'].default_value = .05; L.new(w.outputs['Fac' if 'Fac' in w.outputs else 1], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal']); return m
def wood(name, a, c):
    m, nt, b, N, L = nodes(name); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (7,7,.55); L.new(tc.outputs['Object'], mp.inputs['Vector']); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 7; n.inputs['Distortion'].default_value = 1.3; L.new(mp.outputs[0], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .32; e[0].color = (*a,1); e[1].position = .72; e[1].color = (*c,1); L.new(n.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .27; b.inputs['Coat Weight'].default_value = .4; return m
def add(path, name): V, FC, MID, TONE = R.load(path); return R.add(V, FC, MID, TONE, name, mats=MATS)
def clouds(tint=(1.0,.74,.52), amount=.55):                # soft lit clouds over whatever sky is set
    w = bpy.context.scene.world; N, L = w.node_tree.nodes, w.node_tree.links; bg = N['Background']; src = bg.inputs['Color'].links[0].from_socket; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.5,1.5,5.2); L.new(tc.outputs['Generated'], mp.inputs['Vector']); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.9; n.inputs['Detail'].default_value = 9; n.inputs['Distortion'].default_value = .5; L.new(mp.outputs[0], n.inputs['Vector'])
    r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .50; r.inputs['From Max'].default_value = .74; r.inputs['To Max'].default_value = amount; L.new(n.outputs[0], r.inputs['Value']); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(r.outputs[0], x.inputs[0]); L.new(src, x.inputs[6]); x.inputs[7].default_value = (*tint, 1); L.new(x.outputs[2], bg.inputs['Color'])
def golden(): golden_(); clouds()
def golden_(): R.sky([(0,(.22,.17,.20)),(.20,(1.0,.66,.40)),(.27,(.90,.62,.56)),(.42,(.44,.40,.66)),(1,(.07,.11,.36))], .75); R.sun((-.62,.36,.60), 3.6, (1,.74,.46), 2)
EXTV = dict(cap=((9.5,5.5,17), (4.5,9.6,9.5), 42), front=((-5,1.9,46), (0,14.6,0), 54), hero=((-32,4.5,42), (-.5,14.2,0), 56), air=((-40,47,47), (0,12.5,-1), 50), street=((15.5,1.7,21), (-1.5,8.5,1), 74), door=((2.6,1.75,14.6), (-.6,5.2,5), 72), rear=((21,4,-33), (0,11,0), 58), side=((40,9,10), (0,11,-2), 52), tall=((-7,1.8,32), (0,14.2,0), 52), top=((-.01,90,1), (0,0,0), 34), court=((17.8,2.1,16.2), (10.6,3.9,2), 66), phone=((-10,1.8,47), (0,16.2,0), 42), far=((-95,62,120), (0,9,0), 24), skyline=((-120,24,150), (0,14,0), 22))
def city():                                                 # the approved Arcade House and the gold trees stand round it, so the building is judged in a street and not in a void
    P = KIT + '/../models/arcade/arcade_house_near_lite.npz'; h = add(P, 'house'); h.location = R.T((-52, 0, -40)); h.rotation_euler = (0, 0, .5); i = 0
    for ring_, n in ((74, 15), (108, 21), (150, 28)):
        for k in range(n):
            a = 2 * pi * (k + .5 * (ring_ == 108)) / n + .11
            if abs((a + pi) % (2 * pi) - pi) < (.62 if ring_ < 100 else .30): continue
            R.copy(h, (ring_ * sin(a), 0, ring_ * cos(a)), a + pi, 1.0 + .22 * ((k * 7 + n) % 5) / 4)
    reset(3)
    import outside as O
    for s in (-1, 1):
        for j in range(5): O.goldtree(s * 22.5, 24 - 11 * j, 300 + j * 9 + s, 5)
    V, F_, M_, T_ = K.V, K.FC, K.MID, K.TONE; R.add(list(V), list(F_), list(M_), list(T_), 'street', mats=MATS)
def outside(view, mode='golden'):
    city()
    dict(golden=golden, day=R.day, night=R.night)[mode]()
    R.ground(700, 0, 'plaza'); k = {'night': 2.2}.get(mode, 1)
    for x in (-7.2,-5.35,-3.15,0,3.15,5.35,7.2): R.point((x, 7.0, 7.9), 60 * k, (1,.72,.42), .2)
    for x in (-5.3,-2.9,2.9,5.3): R.point((x, 1.3, 7.6), 45 * k, (1,.74,.44), .15)
    for a in range(8): p = polar(8.9, D(45 * a + 22.5), 13.9); R.point(tuple(p), 55 * k, (1,.74,.46), .3)
    R.point((0, 28.9, ZC), 160 * k, (1,.86,.60), .5)
    for s in (-1, 1):
        for x in WINX: R.point((s * x, .9, 4.0), 30 * k, (1,.74,.46), .2)
if __name__ == '__main__':
    a = sys.argv; model, view, out, w, h, spp = a[1], a[2], a[3], int(a[4]), int(a[5]), int(a[6]); th = int(a[7]) if len(a) > 7 else 0; mode = a[8] if len(a) > 8 else 'golden'
    R.reset(); add(model, 'm'); outside(view, mode)
    for v in view.split(','): eye, tgt, fov = EXTV[v]; R.shoot(out.replace('@', v), eye, tgt, fov, (w, h), spp, .9 if mode == 'night' else 0.0, th)
