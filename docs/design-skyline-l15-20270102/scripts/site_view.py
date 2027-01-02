# The House of the Bow at its real place, with the old structures of the desktop city in plain grey, real size. python site_view.py <near.f32> <out.png>
import sys; a_=sys.argv[1:]; sys.argv=['r.py','none','front','x','dusk','x','1','1','1']
src=open('r.py').read(); exec(src[:src.index("R.reset()\nif kind")]); import numpy as np
a=np.fromfile(a_[0],np.float32).reshape(-1,3); R.reset(); R.add(*R.load('bow_ext_desktop.npz'),'t',mats=R.EXT); R.day(); R.ground(); street()
me=bpy.data.meshes.new('old'); me.from_pydata([R.T(tuple(map(float,p))) for p in a],[],[(3*i,3*i+1,3*i+2) for i in range(len(a)//3)]); o=bpy.data.objects.new('old',me); bpy.context.scene.collection.objects.link(o); m=bpy.data.materials.new('g'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.22,.25,.32,1); b.inputs['Roughness'].default_value=.9; me.materials.append(m)
R.shoot(a_[1],(20,9,62),(-1,20,-6),62,(1280,800),14,-.4,threads=1)
