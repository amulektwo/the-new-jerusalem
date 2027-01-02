# Shared render studio for the building campaign pictures. Design pictures only, not city code.
# usage: import rlib as R; R.reset(); R.add(V,FC,MID,TONE,'name',mats=R.EXT); R.dusk(); R.ground(); R.shoot('out.png',(x,y,z),(x,y,z),fov=50,res=(1280,720),spp=64)
# Model coordinates are Y up (x across, y up, z outward), as in the building kits. Everything is turned to Blender's Z up here.
import bpy, math, numpy as np, os
T = lambda p: (p[0], -p[2], p[1])
STONES = [(.10,.42,.20),(.015,.075,.62),(.34,.56,.86),(.0,.36,.12),(.86,.56,.16),(.05,.34,.16),(.62,.60,.07),(.06,.50,.52),(.92,.52,.04),(.26,.60,.14),(.10,.10,.70),(.32,.06,.62)]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _M.clear()
_M = {}
def _mat(n):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF'], nt.nodes, nt.links
def marble(name, base=(.86,.80,.72), vein=(.42,.37,.36), gold=(.62,.40,.14), rough=.16, scale=.55, coat=.25):
    m, nt, b, N, L = _mat(name); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,)*3; L.new(tc.outputs['Object'], mp.inputs['Vector'])
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'tone'; ad = N.new('ShaderNodeVectorMath'); ad.operation = 'ADD'; sc = N.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = 37.0
    L.new(at.outputs['Color'], sc.inputs[0]); L.new(mp.outputs['Vector'], ad.inputs[0]); L.new(sc.outputs[0], ad.inputs[1])
    def veins(s, dist, lo, hi):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = 8; n.inputs['Distortion'].default_value = dist; L.new(ad.outputs[0], n.inputs['Vector'])
        a = N.new('ShaderNodeMath'); a.operation = 'SUBTRACT'; a.inputs[1].default_value = .5; L.new(n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0], a.inputs[0]); c = N.new('ShaderNodeMath'); c.operation = 'ABSOLUTE'; L.new(a.outputs[0], c.inputs[0])
        r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = lo; r.inputs['From Max'].default_value = hi; r.inputs['To Min'].default_value = 1; r.inputs['To Max'].default_value = 0; L.new(c.outputs[0], r.inputs['Value']); return r.outputs[0]
    v1, v2 = veins(1.1, 1.6, 0, .035), veins(1.9, 2.4, 0, .018)
    def mix(c0, c1, f, k):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = k; L.new(f, q.inputs[0]); L.new(q.outputs[0], x.inputs[0])
        if isinstance(c0, tuple): x.inputs[6].default_value = (*c0, 1)
        else: L.new(c0, x.inputs[6])
        x.inputs[7].default_value = (*c1, 1); return x.outputs[2]
    L.new(mix(mix(base, vein, v1, .55), gold, v2, .60), b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .05; return m
def plain(name, c, rough=.5, metal=0, emit=None, es=0, coat=0):
    m, nt, b, N, L = _mat(name); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    return m
def glass(name, c, glow, es):                       # lit stained glass: lighter in the middle of each pane
    m, nt, b, N, L = _mat(name); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .08; tc = N.new('ShaderNodeTexCoord'); v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 2.6; L.new(tc.outputs['Object'], v.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*glow, 1); r.color_ramp.elements[0].position = .10; r.color_ramp.elements[1].color = (*c, 1); r.color_ramp.elements[1].position = .55; L.new(v.outputs['Distance'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = es; return m
BOOKC = [(.20,.11,.05),(.10,.055,.03),(.32,.20,.09),(.045,.09,.06),(.03,.045,.12),(.42,.33,.20),(.13,.07,.035),(.06,.035,.075),(.26,.15,.06),(.05,.11,.085),(.36,.26,.13),(.16,.09,.045)]
def gems(name, STONES=STONES, es=.25, ro=.05, co=1):
    m, nt, b, N, L = _mat(name); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'tone'; r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
    for i, c in enumerate(STONES):
        q = e[i] if i < 2 else e.new(i/16); q.position = i/16; q.color = (*c, 1)
    L.new(a.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color']); L.new(r.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = es; b.inputs['Roughness'].default_value = ro; b.inputs['Coat Weight'].default_value = co; return m
GOLDC = (.94,.66,.27)
def silk(n,c):                                      # woven silk: soft sheen, light passing through a little
    m=plain(n,c,.42,0,c,.10); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Sheen Weight'].default_value=.6; b.inputs['Sheen Roughness'].default_value=.35; return m
def sapstone():                                     # paved work of sapphire: clear deep blue stone with a light of its own
    m = marble('sapstone', (.010, .055, .50), (.06, .22, .85), (.80, .56, .20), .30, .9, .08); b = m.node_tree.nodes['Principled BSDF']; m.node_tree.links.new(b.inputs['Base Color'].links[0].from_socket, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .42; b.inputs['Specular IOR Level'].default_value = .25; return m
def roofglass(): return plain('roof', (.012, .05, .42), .10, 0, (.03, .12, .62), .22, coat=1)
DEFS = dict(sapstone=sapstone, roof=roofglass, sapphire=lambda: glass('sapphire', (.012,.05,.50), (.14,.34,1.0), .55), cloth=lambda: plain('cloth', (.72,.58,.36), .85), oak=lambda: plain('oak', (.27,.135,.055), .28, 0, coat=.5), marble=lambda: marble('marble'), gold=lambda: plain('gold', GOLDC, .22, 1), gem=lambda: gems('gem'), pearl=lambda: plain('pearl', (.90,.86,.82), .22, 0, coat=.6), glass=lambda: glass('glass', (.16,.045,.62), (1.0,.48,.16), 1.1), lamp=lambda: plain('lamp', (1,.85,.6), .4, 0, (1,.66,.30), 9),
    grey=lambda: marble('grey', (.52,.49,.50), (.30,.28,.30), (.45,.33,.18), .25), plaza=lambda: marble('plaza', (.74,.70,.67), (.45,.42,.44), (.62,.42,.18), .07, .22), leaf=lambda: plain('leaf', (.055,.13,.05), .6), bloom=lambda: plain('bloom', (.95,.93,.90), .5), water=lambda: plain('water', (.05,.16,.22), .04, 0, coat=1), rock=lambda: plain('rock', (.45,.42,.38), .9),
    goldleaf=lambda: plain('goldleaf', (.86,.52,.10), .45, .35), shaft=lambda: marble('shaft', (.80,.62,.42), (.45,.28,.16), (.75,.48,.16), .14), velvet=lambda: plain('velvet', (.10,.03,.26), .9), lapis=lambda: marble('lapis', (.05,.10,.42), (.10,.18,.60), (.80,.55,.20), .12), plaster=lambda: plain('plaster', (.80,.72,.60), .6), flame=lambda: plain('flame', (1,.9,.7), .4, 0, (1,.70,.36), 14),
    wood=lambda: plain('wood', (.17,.075,.030), .30, 0, coat=.5), books=lambda: gems('books', BOOKC, 0, .55, .1), amber=lambda: glass('amber', (.80,.36,.10), (1.0,.70,.38), .62), floor=lambda: marble('floor', (.86,.81,.75), (.50,.46,.46), (.66,.44,.18), .045, .30), crystal=lambda: plain('crystal', (1,.95,.88), .03, 0, (1,.78,.50), .75, coat=1), jade=lambda: marble('jade', (.06,.28,.15), (.10,.42,.24), (.75,.52,.20), .12), tile=lambda: marble('tile', (.84,.80,.77), (.60,.56,.56), (.66,.46,.22), .30, .9), silkivory=lambda: silk('silkivory',(.90,.84,.72)), silkhoney=lambda: silk('silkhoney',(.80,.47,.13)), silkaqua=lambda: silk('silkaqua',(.025,.36,.34)), lantern=lambda: gems('lantern', es=1.5), turq=lambda: marble('turq',(.045,.30,.28),(.10,.46,.42),(.80,.56,.22),.14), clearwater=lambda: plain('clearwater',(.035,.19,.20),.02,0,(.12,.40,.40),.13,coat=1), paper=lambda: plain('paper', (.93,.89,.78), .7))
EXT = ['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber','sapphire','sapstone','roof','silkivory','silkhoney','silkaqua','lantern','turq']      # ids 0..11 match exterior_kit + exterior_parts; 12 goldleaf, 13 roof tile, 14 wood, 15 jade
INT = ['marble','gold','shaft','velvet','lapis','plaster','grey','flame','wood','books','amber','floor','crystal','leaf','bloom','jade','glass','gem','paper','sapphire','cloth','oak','sapstone','silkivory','silkhoney','silkaqua','lantern','turq','clearwater']   # ids 0..7 match interior_kit; then 8 wood, 9 books, 10 amber glass, 11 floor, 12 crystal, 13 leaf, 14 bloom, 15 jade, 16 violet glass, 17 gem, 18 paper
def M(n):
    if n not in _M: _M[n] = DEFS[n]()
    return _M[n]
def add(V, FC, MID, TONE, name, mats=EXT, smooth=35):
    me = bpy.data.meshes.new(name); me.from_pydata([T(p) for p in V], [], [tuple(f) for f in FC]); mid = np.asarray(MID, int); used = sorted(set(mid.tolist())); slot = {k: i for i, k in enumerate(used)}
    for k in used: me.materials.append(M(mats[k]))
    me.polygons.foreach_set('material_index', [slot[int(mid[p.vertices[0]])] for p in me.polygons]); a = me.attributes.new('tone', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.asarray(TONE, np.float32)); me.update()
    try: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(smooth))
    except Exception: pass
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def save(path, V, FC, MID, TONE): np.savez_compressed(path, V=np.asarray(V, np.float32), F=np.array([i for f in FC for i in (len(f), *f)], np.int32), M=np.asarray(MID, np.int16), T=np.asarray(TONE, np.float32))
def load(path):
    d = np.load(path); F = d['F']; fc = []; i = 0
    while i < len(F): n = F[i]; fc.append(tuple(int(q) for q in F[i+1:i+1+n])); i += n + 1
    return d['V'].tolist(), fc, d['M'].tolist(), d['T'].tolist()
def copy(o, at, yaw=0, k=1.0):                      # linked copy, placed in model coordinates; yaw turns z outward -> (sin yaw, cos yaw)
    c = bpy.data.objects.new(o.name + '_i', o.data); c.location = T(at); c.rotation_euler = (0, 0, yaw); c.scale = (k,)*3 if not hasattr(k, '__len__') else (k[0], k[2], k[1]); bpy.context.scene.collection.objects.link(c); return c
def tris(FC): return sum(len(f) - 2 for f in FC)
def ground(size=400, y=0, mat='plaza', hole=None):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, y)); o = bpy.context.object; o.data.materials.append(M(mat)); return o
def sun(dirn=(-.5,.45,.55), strength=3.0, color=(1,.80,.56), angle=3):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = strength; l.color = color; l.angle = math.radians(angle); o = bpy.data.objects.new('sun', l); import mathutils; o.rotation_euler = mathutils.Vector(T(dirn)).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def sky(stops, strength=1.0):                       # stops: (height 0..1, colour) from below the horizon to overhead
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = -.25; r.inputs['From Max'].default_value = 1; L.new(sp.outputs['Z'], r.inputs['Value']); c = N.new('ShaderNodeValToRGB'); e = c.color_ramp.elements
    for i, (h, q) in enumerate(stops): x = e[i] if i < 2 else e.new(h); x.position = h; x.color = (*q, 1)
    L.new(r.outputs[0], c.inputs['Fac']); L.new(c.outputs['Color'], N['Background'].inputs['Color']); N['Background'].inputs['Strength'].default_value = strength
def dusk(): sky([(0,(.20,.15,.20)),(.20,(.95,.58,.36)),(.30,(.72,.46,.52)),(.50,(.26,.20,.52)),(1,(.05,.06,.26))], .8); sun((-.55,.30,.62), 2.6, (1,.70,.42))
def day(): sky([(0,(.45,.42,.40)),(.20,(.95,.90,.82)),(.40,(.55,.70,.92)),(1,(.16,.34,.78))], 1.0); sun((-.5,.75,.55), 4.0, (1,.93,.80), 1)
def night(): sky([(0,(.03,.03,.06)),(.20,(.16,.12,.26)),(.45,(.06,.05,.20)),(1,(.01,.012,.06))], .9); sun((.4,.6,.5), .5, (.62,.70,1.0))
def point(p, watts, color=(1,.72,.42), r=.25): l = bpy.data.lights.new('p', 'POINT'); l.energy = watts; l.color = color; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = T(p); bpy.context.scene.collection.objects.link(o); return o
def area(p, look, watts, size=(2,2), color=(1,.85,.65)):
    import mathutils; l = bpy.data.lights.new('a', 'AREA'); l.energy = watts; l.color = color; l.shape = 'RECTANGLE'; l.size, l.size_y = size; o = bpy.data.objects.new('a', l); o.visible_camera = False; o.visible_glossy = False; o.location = T(p); o.rotation_euler = (mathutils.Vector(T(look)) - mathutils.Vector(T(p))).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def shoot(path, eye, look, fov=50, res=(1280,720), spp=64, expo=0.0, threads=0, clip=3000):
    import mathutils; sc = bpy.context.scene; c = bpy.data.cameras.new('c'); c.sensor_fit = 'HORIZONTAL'; c.angle = math.radians(fov); c.clip_end = clip; c.clip_start = .05; o = bpy.data.objects.new('c', c); o.location = T(eye); o.rotation_euler = (mathutils.Vector(T(look)) - mathutils.Vector(T(eye))).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); sc.camera = o
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = spp; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.max_bounces = 7; cy.diffuse_bounces = 4; cy.glossy_bounces = 4; cy.sample_clamp_indirect = 6; cy.use_denoising = True
    if threads: sc.render.threads_mode = 'FIXED'; sc.render.threads = threads
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.filepath = os.path.abspath(path); sc.render.image_settings.file_format = 'PNG'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = expo; bpy.ops.render.render(write_still=True)
