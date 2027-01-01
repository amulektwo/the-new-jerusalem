# Light and cameras for the inside pictures. python lookin.py <model.npz> <view> <out.png> <w> <h> <samples> [threads]
from look import *
ROOMV = dict(cap=((.4,6.2,1.2), (-.3,10.6,-9), 42), phone=((.35,2.35,4.5), (0,8.9,-7.5), 50), enter=((.55,2.45,3.9), (-.05,6.1,-9), 86), tall=((.35,2.3,4.3), (0,8.6,-7.5), 74), up=((.9,2.3,.2), (-.1,17,-3.2), 88), word=((1.55,2.55,-.35), (-.12,2.05,-3.1), 62), gallery=((5.3,6.9,1.35), (-3.4,6.9,-6.2), 88), wing=((9.5,2.75,-1.45), (15.8,4.1,-3.4), 84), back=((-1.0,2.5,-7.9), (.15,6.0,4), 86), cases=((-2.4,2.3,-.7), (-6.4,4.1,-7.6), 74))
def beam():                                                 # the shaft of light: a soft cone from the eye of the dome to the Word. Picture only.
    m, nt, b, N, L = nodes('beam'); out = N['Material Output']; N.remove(b); t = N.new('ShaderNodeBsdfTransparent'); e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (1,.84,.58,1); ad = N.new('ShaderNodeAddShader'); L.new(t.outputs[0], ad.inputs[0]); L.new(e.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], out.inputs['Surface'])
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5; p = N.new('ShaderNodeMath'); p.operation = 'SUBTRACT'; p.inputs[0].default_value = 1; L.new(lw.outputs['Facing'], p.inputs[1]); q = N.new('ShaderNodeMath'); q.operation = 'POWER'; q.inputs[1].default_value = 2.2; L.new(p.outputs[0], q.inputs[0]); k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .11; L.new(q.outputs[0], k.inputs[0]); tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0]); rr = N.new('ShaderNodeValToRGB'); el = rr.color_ramp.elements; el[0].position = .02; el[0].color = (0,0,0,1); el[1].position = .40; el[1].color = (.55,.55,.55,1); x = el.new(1.0); x.color = (1,1,1,1); L.new(sp.outputs['Z'], rr.inputs['Fac']); kk = N.new('ShaderNodeMath'); kk.operation = 'MULTIPLY'; L.new(k.outputs[0], kk.inputs[0]); L.new(rr.outputs['Color'], kk.inputs[1]); L.new(kk.outputs[0], e.inputs['Strength'])
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=1.45, radius2=.95, depth=21.9, end_fill_type='NOTHING', location=(0, -ZC, 2.2 + 10.95)); o = bpy.context.object; o.data.materials.append(m); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; [setattr(f, 'use_smooth', True) for f in o.data.polygons]
def light():
    R.sky([(0,(.25,.20,.18)),(.5,(.45,.38,.36)),(1,(.30,.32,.50))], .25); beam()
    l = bpy.data.lights.new('eye', 'SPOT'); l.energy = 15000; l.color = (1,.88,.66); l.spot_size = math.radians(13); l.spot_blend = .5; l.shadow_soft_size = .5; o = bpy.data.objects.new('eye', l); o.location = (0, -ZC, 23.9); bpy.context.scene.collection.objects.link(o)
    for k in range(12): R.point(tuple(polar(2.75, D(30 * k), 12.3)), 22, (1,.74,.46), .10)
    for k in range(16): a = D(22.5 * k); p = polar(6.55, a, 15.6); q = polar(0, a, 13.0); R.area(tuple(p), tuple(q), 17, (1.1, 2.0), (1,.80,.55))
    for k in range(8): R.point(tuple(polar(6.0, D(45 * k), 18.9)), 30, (1,.76,.50), .3)            # hidden glow along the foot of the dome
    for k in range(8): R.point(tuple(polar(7.05, D(45 * k), 4.35)), 7, (1,.72,.42), .15); R.point(tuple(polar(6.9, D(45 * k), 9.9)), 15, (1,.74,.45), .2)
    for k in range(4):
        for s in (-.55, .55): R.point(tuple(polar(3.75, D(45 + 90 * k) + s * D(21), FL + 1.02)), 5, (1,.80,.50), .06)
    R.area((0, 9.8, ZC), (0, 0, ZC), 120, (6, 6), (1,.82,.60)); R.area((0, 5.0, 5.0), (0, 3.0, -8), 70, (3, 2.4), (1,.80,.58)); R.point((0, 3.9, -10.6), 45, (1,.78,.50), .2)
    for s in (-1, 1):
        for x in (11.2, 14.2): R.point((s * x, 6.6, ZC), 75, (1,.77,.50), .3)
        for x in WINX:
            for z in (-1, 1): R.area((s * x, 5.0, ZC + z * 4.9), (s * x, 2.0, ZC), 15, (1.1, 2.6), (1,.82,.58))
        for e in (-1.35, -.45, .45, 1.35): R.point((s * 12.95 + e, FL + 1.02, ZC), 4, (1,.80,.50), .05)
        R.point((s * 15.2, 5.0, ZC), 26, (1,.80,.55), .5)
if __name__ == '__main__':
    a = sys.argv; model, view, out, w, h, spp = a[1], a[2], a[3], int(a[4]), int(a[5]), int(a[6]); th = int(a[7]) if len(a) > 7 else 0
    R.reset(); add(model, 'm'); light()
    for v in view.split(','): eye, tgt, fov = ROOMV[v]; b_ = bpy.data.objects.get('Cone'); b_.hide_render = v == 'word'; R.shoot(out.replace('@', v), eye, tgt, fov, (w, h), spp, .35, th)
