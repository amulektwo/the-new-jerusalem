import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed','.'];import rlib as R,bpy,mathutils
from math import *
from dome_plan import VERSE,RI,RING
k=sys.argv[1];q='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'dome_room.npz')
R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();F=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf')
s=VERSE.upper();cu=bpy.data.curves.new('m','FONT');cu.font=F;cu.size=.56;W=[]
def width(c): cu.body='H'+c+'H';o=bpy.data.objects.new('m',cu);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.update();w=o.dimensions.x;bpy.data.objects.remove(o);return w
h2=width('');W=[width(c)-h2 for c in s];tot=sum(W);rr=RI-.145;gap=(2*pi*rr*.93-tot)/len(s);a=-(tot+gap*len(s))/2/rr+pi
for c,w in zip(s,W):
    m=a+(w+gap)/2/rr
    if c!=' ':
        t=bpy.data.curves.new('t','FONT');t.body=c;t.font=F;t.size=.56;t.align_x='CENTER';t.align_y='CENTER';t.extrude=.010;o=bpy.data.objects.new('t',t);bpy.context.scene.collection.objects.link(o);t.materials.append(R.M('gold'))
        n=(sin(-m),0,cos(-m));X=mathutils.Vector(R.T((-n[2],0,n[0])));Yv=mathutils.Vector((0,0,1));Z=X.cross(Yv);M=mathutils.Matrix((X,Yv,Z)).transposed().to_4x4();M.translation=mathutils.Vector(R.T((n[0]*rr,RING+.41,n[2]*rr)));o.matrix_world=M
    a+=(w+gap)/rr
L=(1,.93,.84);R.point((0,8.3,0),210,L,.5);R.point((0,14.2,0),170,L,.6);R.point((0,3.6,0),40,L,.4)
for i in(1,2,3):
    a=i*pi/2;R.area((sin(a)*6.4,4.6,cos(a)*6.4),(0,1.5,0),70,(2.6,4),(1,.90,.76))
for x in(-1,1):
    for z in(-1,1): R.point((x*5.5,4.6,z*5.5),16,L,.2);R.point((x*.88,1.3,-.25),5,(1,.7,.4),.1)
C={'in':((.25,1.65,6.5),(-.03,4.6,-3.5),90),'up':((.9,1.2,2.6),(-.05,12,-.5),88),'side':((-4.0,1.65,4.3),(4.6,3.9,-2.6),84),'table':((1.7,1.75,3.6),(-.2,1.3,-1.2),62)}[k]
R.shoot(f"out/room_{k}{'' if src=='dome_room.npz' else '_'+src[:-4]}.png",*C[:2],C[2],(1120,630) if q else (640,360),26 if q else 14,-.05,threads=4)
