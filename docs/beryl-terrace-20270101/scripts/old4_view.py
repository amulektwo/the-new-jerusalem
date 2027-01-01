# Picture for the yes-or-no card: old structure #4 in plain grey, at its real place and size, with the Beryl Terrace on its plot. python old4_view.py <triangles.f32> <out.png>
import sys; a_ = sys.argv[1:]; sys.argv = ['x']
from views import *
import bpy
a = np.fromfile(a_[0], np.float32).reshape(-1, 3); R.reset(); R.EXT, R.INT = list(R.EXT), list(R.INT); add(HERE + 'terrace_ext_desktop.npz', 't'); noon(); R.ground(700, 0, 'plaza'); street()
me = bpy.data.meshes.new('old4'); me.from_pydata([R.T(tuple(map(float, p))) for p in a], [], [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(a) // 3)]); o = bpy.data.objects.new('old4', me); bpy.context.scene.collection.objects.link(o); m = bpy.data.materials.new('grey'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.20, .23, .30, 1); b.inputs['Roughness'].default_value = .9; me.materials.append(m)
R.shoot(a_[1], (46, 20, -52), (-4, 21, 8), 62, (1100, 760), 10, 0., 1)
