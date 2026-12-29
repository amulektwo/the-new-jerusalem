# Shared bake and export stage. Run by a room build script inside its own namespace (exec), after its geometry and light settings.
n_body = len(V); KC, KB = kit_column(), kit_baluster(); print('PARTS body', len(V), len(FC), 'columns', len(COLS), 'x', len(KC[0]), 'balusters', len(BALS), 'x', len(KB[0]))

# ================================================================ to Blender
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def B(p): return (p[0] - ORIGIN[0], -(p[2] - ORIGIN[2]), p[1] - ORIGIN[1])
def raw(p): return (p[0], -p[2], p[1])
def mesh_of(name, v, f, mid, tone, conv):
    me = bpy.data.meshes.new(name); me.from_pydata([conv(p) for p in v], [], f)
    for n, d in (('mid', mid), ('tone', tone)): me.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', np.array(d, np.float32))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges); bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .62]); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); return me
def arr(me, what, n, attr='co', dt=np.float32): a = np.empty(len(what) * n, dt); what.foreach_get(attr, a); return a.reshape(-1, n) if n > 1 else a
def at(me, n): return arr(me, me.attributes[n].data, 1, 'value')
ALB = [(.82, .79, .75), (.82, .60, .27), (.74, .58, .38), (.13, .10, .42), (.12, .15, .42), (.70, .68, .76), (.50, .48, .53), (.9, .8, .6)]
def mk(name, c): m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .8; return m
mats = [mk('m%d' % i, c) for i, c in enumerate(ALB)]
def addobj(me, mid=None):
    o = bpy.data.objects.new(me.name, me); sc.collection.objects.link(o)
    if mid is not None:
        [me.materials.append(m) for m in mats]; lv = arr(me, me.loops, 1, 'vertex_index', np.int32); me.polygons.foreach_set('material_index', mid[lv[::3]].round().astype(np.int32))
    return o
def replicate(name, me, inst):
    co, tri = arr(me, me.vertices, 3), arr(me, me.loops, 1, 'vertex_index', np.int32).reshape(-1, 3); mid, tone = at(me, 'mid'), at(me, 'tone'); n = len(co); I = np.array(inst, np.float32)
    v = np.concatenate([co * [i[3], i[5], i[4]] + B(i[:3]) for i in I]); f = np.concatenate([tri + k * n for k in range(len(I))]); md = np.concatenate([np.where((mid == SHAFT) & (i[6] < .5), MARBLE, mid) for i in I]); tn = np.tile(tone, len(I))
    m = bpy.data.meshes.new(name); m.vertices.add(len(v)); m.vertices.foreach_set('co', v.astype(np.float32).ravel()); m.loops.add(f.size); m.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32)); m.polygons.foreach_set('loop_total', np.full(len(f), 3, np.int32)); m.update()
    for nme, d in (('mid', md), ('tone', tn)): m.attributes.new(nme, 'FLOAT', 'POINT').data.foreach_set('value', d.astype(np.float32))
    m.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); m.validate(); return m, md
body = mesh_of('CourtBody', V, FC, MID, TONE, B); mb = at(body, 'mid'); ob = addobj(body, mb)
kc, kb = mesh_of('KitColumn', *KC, raw), mesh_of('KitBaluster', *KB, raw); mc, mdc = replicate('Columns', kc, COLS); oc = addobj(mc, mdc); mbal, mdb = replicate('Balusters', kb, BALS); obal = addobj(mbal, mdb)
print('MESH body', len(body.vertices), len(body.polygons), '| column', len(kc.vertices), len(kc.polygons), 'x', len(COLS), '| baluster', len(kb.vertices), len(kb.polygons), 'x', len(BALS), '| copies', len(mc.vertices), len(mbal.vertices))
assert len(mc.vertices) == len(COLS) * len(kc.vertices) and len(mbal.vertices) == len(BALS) * len(kb.vertices)
FX, FZ0, FZ1, FY, FW, FH = FLOOR_
def quad(name, c4, y, m): me = bpy.data.meshes.new(name); me.from_pydata([B((x, y, z)) for x, z in c4], [], [(0, 1, 2, 3)]); o = addobj(me); me.materials.append(m); (me.flip_normals() if me.polygons[0].normal.z < 0 else None); return o
fm = mk('floor', (.72, .70, .68)); fo = quad('CourtFloor', ((-FX, FZ0), (-FX, FZ1), (FX, FZ1), (FX, FZ0)), FY, fm); uv = fo.data.uv_layers.new(name='UVMap')
for l in fo.data.loops: p = fo.data.vertices[l.vertex_index].co; uv.data[l.index].uv = ((p.x + FX) / (2 * FX), 1 - ((-p.y + ORIGIN[2]) - FZ0) / (FZ1 - FZ0))
st = mk('stay', (.74, .70, .63))
def px(x0, x1, y0, y1, z0, z1, m=st): bpy.ops.mesh.primitive_cube_add(size=1, location=B(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))); o = bpy.context.object; o.scale = (x1 - x0, z1 - z0, y1 - y0); o.data.materials.append(m)
stay()
if MODE == 'geo': bpy.ops.wm.save_as_mainfile(filepath=OUT + '/geo.blend'); print('DONE geo'); sys.exit()

sc.render.engine = 'CYCLES'; pf = bpy.context.preferences.addons['cycles'].preferences
try: pf.compute_device_type = 'METAL'; pf.get_devices(); [setattr(d, 'use', True) for d in pf.devices]; sc.cycles.device = 'GPU'
except Exception as e: print('CPU bake', e)
fast = MODE == 'preview'; sc.cycles.samples = 48 if fast else 160; sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 6; sc.cycles.sample_clamp_indirect = 6
sc.view_settings.view_transform = 'Raw' if 'Raw' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
from mathutils import Vector, kdtree
SUNS = []
for d, c, e in SUN_DEF:
    l = bpy.data.lights.new('sun', 'SUN'); l.angle = .06; l.color = c; o = bpy.data.objects.new('sun', l); sc.collection.objects.link(o); o.rotation_euler = Vector((d[0], -d[2], d[1])).to_track_quat('-Z', 'Y').to_euler(); SUNS.append((l, e))
WIN = []
for p, d, sx, sy, c, e in WIN_DEF: l = bpy.data.lights.new('win', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = sx, sy; l.color = c; o = bpy.data.objects.new('win', l); o.location = B(p); o.rotation_euler = Vector((d[0], -d[2], d[1])).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); WIN.append((l, e))
lamps = []
for p, e in LAMPS: l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.shadow_soft_size = .8 if e > 1000 else .25; o = bpy.data.objects.new('l', l); o.location = B(p); sc.collection.objects.link(o); lamps.append(o)
def setup(k):
    bg.inputs[0].default_value = (.70, .78, 1.0, 1); bg.inputs[1].default_value = SKY_E if k == 'day' else 0
    for l, e in SUNS + WIN: l.energy = e if k == 'day' else 0
    for o in lamps: o.hide_render = k == 'day'
fimg = {k: bpy.data.images.new('f' + k, FW, FH, float_buffer=True) for k in ('day', 'lamp')}; tn = fm.node_tree.nodes.new('ShaderNodeTexImage'); fm.node_tree.nodes.active = tn; res = {}
def sel(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
OBJ = {'body': ob, 'cols': oc, 'bals': obal}
for o in OBJ.values(): o.data.color_attributes.active_color = o.data.color_attributes.new('bake', 'FLOAT_COLOR', 'POINT')
REUSE = MODE == 'reuse'                                    # keep the saved light, rebuild only the exports
if REUSE: z_ = np.load(OUT + '/bake.npz'); res = {k: z_[k] for k in z_.files}; assert all(len(res[n + 'day']) == len(o.data.vertices) for n, o in OBJ.items()), 'geometry changed since the bake'
for k in () if REUSE else ('day', 'lamp'):
    setup(k)
    for n, o in OBJ.items():
        sel(o); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS'); res[n + k] = arr(o.data, o.data.color_attributes['bake'].data, 4, 'color')[:, :3].copy(); print('BAKE', k, n, res[n + k].mean(), np.percentile(res[n + k], (5, 50, 95, 99)))
    tn.image = fimg[k]; sel(fo); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='IMAGE_TEXTURES', margin=4); f = np.empty(FW * FH * 4, np.float32); fimg[k].pixels.foreach_get(f); res['f' + k] = f.reshape(FH, FW, 4)[:, :, :3].copy(); print('BAKE', k, 'floor', res['f' + k].mean(), np.percentile(res['f' + k], (5, 50, 95)))
# reflection panoramas: court centre and one gallery bay
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.type = 'PANO'; cam.clip_start = .5; cam.clip_end = 900
for t in (cam, getattr(cam, 'cycles', None)):
    try: t.panorama_type = 'EQUIRECTANGULAR'
    except Exception: pass
sc.render.resolution_x, sc.render.resolution_y = 1024, 512; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.cycles.use_denoising = True; sc.cycles.samples = 64 if fast else 256; fl = bpy.data.materials['floor'].node_tree.nodes['Principled BSDF']; tn.image = None
co.location = B(PROBE_AT); co.rotation_euler = (pi / 2, 0, -pi / 2)
for k in () if REUSE else ('day', 'lamp'): setup(k); sc.render.filepath = OUT + '/probe_%s.exr' % k; bpy.ops.render.render(write_still=True)
REUSE or np.savez_compressed(OUT + '/bake.npz', **res); print('BAKED')

# ---- repair buried vertices from their neighbours, then encode
ENC = 8.0; enc = lambda x: np.sqrt(np.clip(x / ENC, 0, 1)); LW = np.array([.30, .55, .15])
def heal(o, n):
    me = o.data; d, l = res[n + 'day'], res[n + 'lamp']; co, no = arr(me, me.vertices, 3), arr(me, me.vertices, 3, 'normal'); t = d.sum(1) + l.sum(1); dark = t < .05; good = np.flatnonzero(~dark); kd = kdtree.KDTree(len(good)); [kd.insert(co[i], int(i)) for i in good]; kd.balance()
    for i in np.flatnonzero(dark):
        near = kd.find_n(co[i], 10); w = [(max(0, float(no[i] @ no[j])) + .02) / (q + .05) for _, j, q in near]; f = .94 if near[0][2] < .9 else .6
        for a in (d, l): a[i] = np.minimum(sum(a[j] * b for (_, j, _), b in zip(near, w)) / sum(w), 1.4) * f
    # thin inlays and trim leave isolated black dips on the slab below them: lift a vertex that is far darker than its own surface around it
    lum = d @ LW + l @ LW; d0, l0, lifted = d.copy(), l.copy(), 0
    if n == 'body':
        md, tn = mb.round().astype(int), at(me, 'tone').round(4); key = md * 100000 + (tn * 10000).astype(int); order = np.argsort(key, kind='stable'); cuts = np.flatnonzero(np.diff(key[order])) + 1
        for g in np.split(order, cuts):                    # one surface at a time, so ornaments on it never count as neighbours
            if len(g) < 8 or md[g[0]] in (GOLD, FLAME): continue
            m_ = md[g[0]]; R = 1.3 if m_ == MARBLE else 2.6; bend = .35 if m_ == PLASTER else .03; kd = kdtree.KDTree(len(g)); [kd.insert(co[i], int(i)) for i in g]; kd.balance()
            for i in g[lum[g] < .75]:
                near = [j for _, j, q in kd.find_n(co[i], 26) if q < R and no[i] @ no[j] > .72 and abs((co[j] - co[i]) @ no[i]) < bend]
                if len(near) < 5: continue
                near = np.array(near); hi = np.percentile(lum[near], 70)
                if lum[i] < (.62 if m_ == MARBLE else .80) * hi: b = near[lum[near] >= .8 * hi]; d[i] = d0[b].mean(0) * .88; l[i] = l0[b].mean(0) * .88; lifted += 1
    print('LIFTED', n, lifted); print('HEALED', n, int(dark.sum()), 'of', len(co)); return np.concatenate([enc(d), enc(l @ LW * 2)[:, None]], 1).astype(np.float32)
RG = {n: heal(o, n) for n, o in OBJ.items()}
single = bpy.data.materials.new('MAT_InteriorCourt')
def finish(o, rgba, mid, tone):
    me = o.data; me.color_attributes['bake'].data.foreach_set('color', rgba.ravel()); lv = arr(me, me.loops, 1, 'vertex_index', np.int32); u = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', np.stack([(np.clip(mid, 0, 7).round()[lv] + .5) / 8, tone[lv]], 1).astype(np.float32).ravel()); me.materials.clear(); me.materials.append(single); me.polygons.foreach_set('material_index', np.zeros(len(me.polygons), np.int32))
finish(ob, RG['body'], mb, at(body, 'tone'))
gv, gf, g0, g1 = [], [], [], []
for vs, uvs, meta in K.GLASS: o = len(gv); gv += [B(p) for p in vs]; g0 += uvs; g1 += [meta] * len(vs); gf.append(tuple(range(o, o + len(vs))))
gm = bpy.data.meshes.new('CourtGlass'); gm.from_pydata(gv, [], gf); go = bpy.data.objects.new('CourtGlass', gm); sc.collection.objects.link(go); gm.materials.append(bpy.data.materials.new('MAT_InteriorGlass')); gl = arr(gm, gm.loops, 1, 'vertex_index', np.int32)
for n, d in (('UVMap', g0), ('UV2', g1)): gm.uv_layers.new(name=n).data.foreach_set('uv', np.array(d, np.float32)[gl].ravel())
def export(objs, path):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=14, export_draco_normal_quantization=8, export_draco_texcoord_quantization=10, export_draco_color_quantization=8)
finish(obal, RG['bals'], mdb, at(mbal, 'tone')); dup = []    # balusters travel with the body: one draw instead of two
for o in (ob, obal): q = o.copy(); q.data = o.data.copy(); sc.collection.objects.link(q); dup.append(q)
bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in dup]; bpy.context.view_layer.objects.active = dup[0]; bpy.ops.object.join(); full = bpy.context.object; full.name = full.data.name = 'CourtBody'; print('FULL', len(full.data.vertices), len(full.data.polygons)); export([full], OUT + '/' + NAME + '.glb'); bpy.data.objects.remove(full)
# ---- kit: unit geometry plus one light texel per instance vertex
blob, head = b'', {'origin': ORIGIN.tolist(), 'width': 2048, 'parts': []}; rows = []; base = 0
def push(a):
    global blob; o = len(blob); blob += a.tobytes(); blob += b'\0' * (-len(blob) % 4); return o
for name, me, inst, key in (('column', kc, COLS, 'cols'),):
    co, no = arr(me, me.vertices, 3), arr(me, me.vertices, 3, 'normal'); sw = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); tri = arr(me, me.loops, 1, 'vertex_index', np.int32).astype(np.uint32); I = np.array(inst, np.float32); I[:, :3] -= ORIGIN
    head['parts'].append({'name': name, 'verts': len(co), 'index': len(tri), 'count': len(I), 'base': base, 'pos': push(sw(co).astype(np.float32)), 'nrm': push(np.pad((sw(no) * 127).round().astype(np.int8), ((0, 0), (0, 1)))), 'uv': push(np.stack([(at(me, 'mid').round() + .5) / 8, at(me, 'tone')], 1).astype(np.float32)), 'idx': push(tri), 'inst': push(I)}); rows.append(RG[key]); base += len(RG[key])
j = json.dumps(head).encode(); j += b' ' * (-len(j) % 4); open(OUT + '/' + NAME + '_kit.bin', 'wb').write(np.array([len(j)], np.uint32).tobytes() + j + blob); np.save(OUT + '/kit_light.npy', np.concatenate(rows)); json.dump({'chandeliers': CHAND, 'floor': [FX, FZ0, FZ1]}, open(OUT + '/' + NAME + '.json', 'w'))
# ---- light version: phones, distance, and the floor reflection
lite = []
for n, o, mid, ratio in (('body', ob, mb, .24), ('cols', oc, mdc, .075), ('bals', obal, mdb, .12)):
    src = o.data; tone = at(src, 'tone'); lay = None; parts_ = []
    for m in np.unique(mid.round()):
        bm = bmesh.new(); bm.from_mesh(src); bm.verts.ensure_lookup_table(); keep = mid.round() == m; bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep[v.index]], context='VERTS'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-3); me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free()
        if not len(me.polygons): continue
        if n != 'body': pass
        ox = bpy.data.objects.new('l', me); sc.collection.objects.link(ox); sel(ox)
        if n != 'body':
            a = np.empty(len(me.vertices) * 4, np.float32)
            kd = kdtree.KDTree(len(src.vertices)) if False else None
        md = ox.modifiers.new('d', 'DECIMATE'); md.ratio = ratio if m != GOLD else ratio * .8; bpy.ops.object.modifier_apply(modifier='d'); me = ox.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .70]); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); parts_.append((ox, m))
    # carry the baked light over to the simplified surface
    co, no = arr(src, src.vertices, 3), arr(src, src.vertices, 3, 'normal')
    for ox, m in parts_:
        ids = np.flatnonzero(mid.round() == m); kd = kdtree.KDTree(len(ids)); [kd.insert(co[i], int(i)) for i in ids]; kd.balance(); me = ox.data; c2, n2 = arr(me, me.vertices, 3), arr(me, me.vertices, 3, 'normal'); pick = np.empty(len(c2), np.int64); soft = np.empty((len(c2), 4), np.float32); G = RG[n]; lu = G[:, :3].mean(1) + G[:, 3]
        for i in range(len(c2)):                           # light is averaged over the surface nearby, leaning away from vertices buried inside other pieces
            near = kd.find_n(c2[i], 14); pick[i] = max(near, key=lambda q: float(no[q[1]] @ n2[i]) - q[2] * 1.5)[1]; j = np.array([q[1] for q in near]); w = (np.maximum(0, no[j] @ n2[i]) + .02) ** 2 / (np.array([q[2] for q in near]) + .06) * (.03 + lu[j]) ** 1.5; soft[i] = (G[j] * w[:, None]).sum(0) / w.sum()
        dull = np.flatnonzero(soft[:, :3].mean(1) + soft[:, 3] < .24)      # long mouldings simplify to their ends, which sit inside the walls: take the light of the lit run beside them
        for i in dull:
            q = kd.find_n(c2[i], 600); j = np.array([a[1] for a in q]); w = np.array([a[2] for a in q]); ok = (lu[j] > .30) & (no[j] @ n2[i] > .6)
            if ok.sum() > 3: soft[i] = np.average(G[j[ok]], axis=0, weights=1 / (w[ok] + .3))
        if globals().get('LITE_LIT') and n == 'body' and m in (MARBLE, GOLD, LAPIS):      # broad plain walls and long lintels: search lit surfaces only, so a corner buried in a wall never darkens the whole run
            lit = ids[lu[ids] > (.62 if m == MARBLE else .40)]; kl = kdtree.KDTree(len(lit)); [kl.insert(co[i], int(i)) for i in lit]; kl.balance(); fixed = 0
            for i in np.flatnonzero(soft[:, :3].mean(1) + soft[:, 3] < (.62 if m == MARBLE else .36)):
                q = kl.find_n(c2[i], 160); j = np.array([a[1] for a in q]); w = np.array([a[2] for a in q]); ok = no[j] @ n2[i] > .5
                if not ok.any(): ok[:] = True
                soft[i] = np.average(G[j[ok]], axis=0, weights=1 / (w[ok] + .3)); fixed += 1
            print('LITE LIT', m, fixed, 'of', len(c2))
        if 'bake' not in me.color_attributes: me.color_attributes.new('bake', 'FLOAT_COLOR', 'POINT')
        me.color_attributes.active_color = me.color_attributes['bake']; finish(ox, soft, np.full(len(c2), m), tone[pick]); lite.append(ox)
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in lite]; bpy.context.view_layer.objects.active = lite[0]; bpy.ops.object.join(); lt = bpy.context.object; lt.name = lt.data.name = 'CourtLite'; ca = lt.data.color_attributes; print('LAYERS', [(a.name, a.domain, a.data_type) for a in ca]); ca.active_color = ca['bake']; ca.render_color_index = ca.active_color_index; print('LITE', len(lt.data.vertices), len(lt.data.polygons)); export([lt, go], OUT + '/' + NAME + '_lite.glb')
print('SIZES', {f: os.path.getsize(OUT + '/' + f) for f in (NAME + '.glb', NAME + '_lite.glb', NAME + '_kit.bin')}); print('DONE')
