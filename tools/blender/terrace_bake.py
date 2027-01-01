# Shared bake and export for the building exteriors: vertex light (day in RGB, lamplight in A), hidden faces removed, full and light models.
import bpy, bmesh, time, os
import numpy as np
from math import pi, sin, cos
from mathutils import Vector, kdtree
from mathutils.bvhtree import BVHTree
from exterior_kit import *
T0 = time.time(); clock = lambda what: print('TIME %-14s %.0fs' % (what, time.time() - T0), flush=True)
B = lambda p: (p[0], -p[2], p[1])
ALB = {MARBLE: (.80, .77, .72), GOLD: (.80, .58, .25), GEM: (.30, .32, .36), PEARL: (.85, .82, .80), GLASS: (.16, .12, .34), LAMP: (.7, .55, .35), GREY: (.62, .60, .60), PLAZA: (.72, .70, .67), LEAF: (.10, .20, .06), BLOOM: (.85, .85, .82), 10: (.70, .78, .84), 11: (.62, .58, .53)}
DIRS = [Vector((cos(a) * r, sin(a) * r, h)) for h, r in ((1, 0), (.75, .66), (.35, .94)) for a in np.linspace(0, 2 * pi, 7 if r else 2)[:-1]]
def seen(tree, f, far):                         # any ray from any corner region escaping past `far` means the face can be seen
    n = f.normal; q = n.to_track_quat('Z', 'Y'); c = f.calc_center_median(); dirs = [q @ d for d in DIRS]
    return any(tree.ray_cast(p + n * .004, d, far)[0] is None for p in [c] + [c.lerp(v.co, .85) for v in f.verts] for d in dirs)

def run(name, out, mode, sun_dir, fills, lamps, slabs, views, lite=150000, far=1.6, full=750000):
    """sun_dir: the way the light travels; lamps: (point, watts); slabs: ground quads that only catch and bounce light"""
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; os.makedirs(out, exist_ok=True); mats = []
    for i in range(12): m = bpy.data.materials.new('m%d' % i); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*ALB[i], 1); b.inputs['Roughness'].default_value = .8; mats.append(m)
    me = bpy.data.meshes.new(name); me.from_pydata([B(p) for p in V], [], FC)
    for n, d in (('mid', MID), ('tone', TONE)): me.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', np.array(d, np.float32))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges); bmesh.ops.triangulate(bm, faces=bm.faces); ml = bm.verts.layers.float['mid']
    bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len(e.link_faces) == 2 and (e.calc_face_angle(0) > (.60 if e.verts[0][ml] != 11 else 1.1) or (e.verts[0][ml] == GEM and e.calc_face_angle(0) > .05))]); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); [me.materials.append(m) for m in mats]; nv = len(me.vertices)
    mv = np.empty(nv, np.float32); me.attributes['mid'].data.foreach_get('value', mv); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); me.polygons.foreach_set('material_index', mv[lv[::3]].round().astype(np.int32))
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); print('MESH', name, nv, len(me.polygons), flush=True); clock('modelled')
    co = np.empty(nv * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.empty(nv * 3, np.float32); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3); att = me.color_attributes.new('bake', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = att; res = {}
    SUN = Vector(B(sun_dir)).normalized()
    if mode == 'geo':                            # shape check only: plain sky and sun by direction, no ray tracing
        s = np.clip(-(no @ np.array(SUN)), 0, 1)[:, None]; res['day'] = s * np.array([2.6, 2.2, 1.6]) + (.75 + .45 * no[:, 2:3]) * np.array([.75, .82, 1.0]); res['lamp'] = np.full((nv, 3), .10) + .10 * np.clip(-no[:, 2:3], 0, 1)
    else:
        for i, (x0, x1, y, z0, z1, col) in enumerate(slabs): sm = bpy.data.meshes.new('slab'); sm.from_pydata([B(p) for p in ((x0, y, z0), (x0, y, z1), (x1, y, z1), (x1, y, z0))], [], [(0, 1, 2, 3)]); m = bpy.data.materials.new('slab'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*col, 1); sm.materials.append(m); sc.collection.objects.link(bpy.data.objects.new('slab', sm))
        sc.render.engine = 'CYCLES'; pf = bpy.context.preferences.addons['cycles'].preferences; used = None
        for kind in ('OPTIX', 'CUDA', 'METAL'):
            try: pf.compute_device_type = kind; pf.get_devices()
            except Exception: continue
            if [d for d in pf.devices if d.type == kind]: [setattr(d, 'use', d.type == kind) for d in pf.devices]; sc.cycles.device = 'GPU'; used = kind; break
        print('DEVICE', used, [d.name for d in pf.devices if d.use], flush=True); assert used, 'no GPU: stopping instead of burning time on the CPU'
        spp = {'test': 16}.get(mode, 200); sc.cycles.diffuse_bounces = 5; sc.cycles.sample_clamp_indirect = 6; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.62, .70, 1, 1)
        sun = bpy.data.lights.new('sun', 'SUN'); sun.angle = .05; sun.color = (1, .86, .64); so = bpy.data.objects.new('sun', sun); so.rotation_euler = SUN.to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so); fill = bpy.data.lights.new('fill', 'SUN'); fill.angle = 1.4; fill.color = (1, .92, .84)
        for d in fills: fo = bpy.data.objects.new('fill', fill); fo.rotation_euler = Vector(B(d)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(fo)
        LO = []
        for p, e in lamps: l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.shadow_soft_size = .3; o = bpy.data.objects.new('l', l); o.location = B(p); sc.collection.objects.link(o); LO.append(o)
        def light(day): bg.inputs[1].default_value = 1.35 if day else 0; sun.energy = 5.2 * day; fill.energy = 1.5 * day; [setattr(o, 'hide_render', bool(day)) for o in LO]
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.clip_end = 3000; sc.collection.objects.link(cam); sc.camera = cam; sc.render.resolution_x, sc.render.resolution_y = 1280, 720; sc.cycles.samples = 64
        for nm, at, to, ang, day in views if mode != 'test' else views[:1]:
            cam.data.angle = ang; cam.location = B(at); cam.rotation_euler = (Vector(B(to)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); light(day); bg.inputs[1].default_value = 1.35 if day else .03
            sc.render.filepath = f'{out}/{name}_{nm}.png'; bpy.ops.render.render(write_still=True); clock('still ' + nm)
        sc.cycles.samples = spp; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        for k in ('day', 'lamp'): light(int(k == 'day')); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS'); clock('bake ' + k); a = np.empty(nv * 4, np.float32); att.data.foreach_get('color', a); res[k] = a.reshape(-1, 4)[:, :3].copy()
        s = res['day'].sum(1) + res['lamp'].sum(1); dark = s < .03; good = np.flatnonzero(~dark); kd = kdtree.KDTree(len(good)); [kd.insert(co[i], int(i)) for i in good]; kd.balance()
        for i in np.flatnonzero(dark):           # corners buried inside a neighbor borrow the light around them
            near = kd.find_n(co[i], 6); ww = [1 / (d + .02) for _, _, d in near]
            for k in res: res[k][i] = sum(res[k][j] * q for (_, j, _), q in zip(near, ww)) / sum(ww) * .55
        key = np.round(no).astype(int); fixed = 0; stone = np.isin(mv.round().astype(int), (MARBLE, GREY, PLAZA))
        for ax in {tuple(k) for k in key[stone]}:   # flat stone whose sample sits under an ornament takes its open neighbors' light
            ids = np.flatnonzero(stone & (key == ax).all(1))
            if len(ids) < 14: continue
            kt = kdtree.KDTree(len(ids)); [kt.insert(co[i], n) for n, i in enumerate(ids)]; kt.balance(); nb = np.zeros((len(ids), 14), np.int32); ds = np.zeros((len(ids), 14), np.float32)
            for n, i in enumerate(ids): q = kt.find_n(co[i], 14); nb[n] = [x[1] for x in q]; ds[n] = [x[2] for x in q]
            near = ds < 1.9; pick = np.floor(.6 * (near.sum(1) - 1) + .5).astype(int); row = np.arange(len(ids))
            for k in res:                        # the 60th percentile neighbor by brightness
                src = res[k][ids]; b = src.sum(1); order = np.argsort(np.where(near, b[nb], np.inf), 1); m = src[nb[row, order[row, pick]]]; bad = b < .55 * m.sum(1); res[k][ids[bad]] = m[bad] * .74; fixed += int(bad.sum())
        print('BURIED', dark.sum(), 'SMUDGES', fixed)
    enc = lambda x: np.sqrt(np.clip(x / 8.0, 0, 1)); lum = res['lamp'] @ np.array([.30, .55, .15]); att.data.foreach_set('color', np.concatenate([enc(res['day']), enc(lum * 2)[:, None]], 1).astype(np.float32).ravel()); print('LIGHT', name, 'day p50/p90', np.percentile(res['day'], (50, 90)).round(2), 'lamp', np.percentile(lum, (50, 90)).round(3))
    tv = np.empty(nv, np.float32); me.attributes['tone'].data.foreach_get('value', tv); me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.stack([(mv[lv] + .5) / 16, tv[lv]], 1).astype(np.float32).ravel())
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); tree = BVHTree.FromBMesh(bm)
    hid = [f for f in bm.faces if not seen(tree, f, far)]
    print('HIDDEN', len(hid)); bmesh.ops.delete(bm, geom=hid, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(me); bm.free(); clock('cleaned')
    me.materials.clear(); me.materials.append(bpy.data.materials.new('MAT_Exterior_' + name)); me.polygons.foreach_set('material_index', np.zeros(len(me.polygons), np.int32)); print('EXPORT', name, len(me.polygons)); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    def export(path, q): bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=q, export_draco_normal_quantization=8, export_draco_texcoord_quantization=12, export_draco_color_quantization=10)
    # Simplify ornament and planting only. Flat stone and jewel bands keep their corners, so the baked light on them survives in both copies.
    def light_by_side(o):                        # mean lamp light on flat stone, by facing and height: the same numbers must come out of both copies
        m = o.data; n_ = len(m.loops); c = m.color_attributes.active_color; C = np.empty(len(c.data) * 4, np.float32); c.data.foreach_get('color', C); C = C.reshape(-1, 4); P = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', P); P = P.reshape(-1, 3)
        U = np.empty(n_ * 2, np.float32); m.uv_layers.active.data.foreach_get('uv', U); mid = np.floor(U[::2] * 16); L = np.empty(n_, np.int32); m.loops.foreach_get('vertex_index', L); F = L.reshape(-1, 3); K = mid.reshape(-1, 3)[:, 0]; a, b, d = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; N = np.cross(b - a, d - a); A = np.linalg.norm(N, axis=1) + 1e-9; N /= A[:, None]
        out_ = {}; lamp = C[F, 3].mean(1); q = (K == 0) & (np.abs(N[:, 2]) < .3); zone = np.floor(((a + b + d)[:, 2] / 3 + 90) / 13).astype(int); side = np.round(np.arctan2(N[:, 1], N[:, 0]) / (pi / 2)).astype(int) % 4
        for z in np.unique(zone[q]):
            for k in range(4): w = q & (zone == z) & (side == k); out_[(int(z), k)] = (float((lamp[w] * A[w]).sum() / max(A[w].sum(), 1e-9)), float(A[w].sum()))
        return out_
    group = ob.vertex_groups.new(name='ornament'); uv = np.empty(len(ob.data.loops) * 2, np.float32); ob.data.uv_layers.active.data.foreach_get('uv', uv); li = np.empty(len(ob.data.loops), np.int32); ob.data.loops.foreach_get('vertex_index', li); mid = np.zeros(len(ob.data.vertices)); mid[li] = np.floor(uv[::2] * 16)
    group.add([int(i) for i in np.flatnonzero(~np.isin(mid, (MARBLE, GREY, GEM, PLAZA)))], 1.0, 'REPLACE'); stone = [int(i) for i in np.flatnonzero(np.isin(mid, (MARBLE, GREY, GEM, PLAZA)))]; group.add(stone, .12, 'REPLACE')
    def slim(target, name_): n = len(ob.data.polygons); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, target / n); m.vertex_group = 'ornament'; m.vertex_group_factor = 1.0; bpy.ops.object.modifier_apply(modifier='d'); print(name_, n, '->', len(ob.data.polygons), flush=True)
    before = light_by_side(ob); slim(full, 'FULL'); export(f'{out}/{name}.glb', 16); slim(lite, 'LITE'); export(f'{out}/{name}_lite.glb', 14); after = light_by_side(ob)
    worst = min(((after[k][0] / v[0], k) for k, v in before.items() if v[1] > 40 and v[0] > .04 and k in after), default=(1, None)); print('LIGHT KEPT, worst side: %.2f %s' % worst, flush=True); clock('done ' + name)
