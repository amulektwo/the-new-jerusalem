# Light copies of the wall kit for distance and phones. Headless:
#   Blender -b --python tools/blender/city_walls_far.py -- <kit.glb> <out.glb>
import bpy, sys
SRC, OUT = sys.argv[sys.argv.index('--') + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
R = {'gate': .16, 'bay': .16, 'tower': .22, 'plaza': .20, 'span': .16}; bpy.ops.object.select_all(action='DESELECT')
for o in [o for o in bpy.data.objects if o.type == 'MESH']:
    k = next(n for n in R if n in o.name); n0 = len(o.data.polygons); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = R[k]; m.use_collapse_triangulate = True
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='d'); o.name = 'far_' + k; o.select_set(True); a = o.data.color_attributes; a.active_color = a[0]; print('FAR', k, n0, '->', len(o.data.polygons), a[0].name, a[0].data_type, a[0].domain)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=13, export_draco_normal_quantization=8, export_draco_texcoord_quantization=12, export_draco_color_quantization=10)
