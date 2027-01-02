# Pictures. python r.py <ext|room> <view> <model.npz> <dusk|day|night> <out.png> <w> <h> <samples>
import sys,os,json;from math import *;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,HERE)
import rlib as R,bpy
kind,view,src,sky,out,w,h,spp=sys.argv[1:9]
R.DEFS['shaft']=lambda:R.marble('shaft',(.66,.40,.19),(.36,.18,.08),(.88,.64,.30),.13,.7);R.DEFS['plaza']=lambda:R.marble('plaza',(.56,.51,.48),(.44,.40,.40),(.55,.42,.22),.09,.18);R.DEFS['amber']=lambda:R.glass('amber',(.80,.34,.04),(1.0,.66,.16),.60)
R.DEFS['rosestone']=lambda:R.marble('rosestone',(.76,.47,.38),(.52,.30,.24),(.80,.55,.22),.16,.5);R.DEFS['palegold']=lambda:R.plain('palegold',(.93,.78,.50),.42,.25);_S=[(.05,.36,.13),(.010,.05,.60),(.24,.50,.86),(.0,.36,.12),(.92,.60,.06),(.05,.34,.16),(.70,.62,.05),(.01,.42,.44),(.94,.40,.03),(.24,.56,.05),(.03,.07,.72),(.27,.04,.60)];R.DEFS['gem']=lambda:R.gems('gem',_S,.17);R.DEFS['panel']=lambda:R.plain('panel',(.085,.036,.014),.62,0,coat=.04)
R.EXT=list(R.EXT)+['shaft','rosestone','panel'];R.INT=list(R.INT)+['rosestone','goldleaf','pearl','palegold','lamp','panel']
def street():
    M={};X0,Z0,RY=261.2,-184.1,0.;O=os.environ.get('OTHER',HERE+'../b/other/');A=os.path.dirname(os.path.realpath(HERE+'rlib.py'))+'/../../models/arcade/arcade_house_near_lite.npz'
    for q in json.load(open(HERE+'houses.json')):
        dx,dz=q['x']-X0,q['z']-Z0
        if hypot(dx,dz)>115: continue
        c,s=cos(RY),sin(RY);u,v=dx*c-dz*s,dx*s+dz*c;f={1:'dome',2:'spire'}.get(q['arch'],'arcade');new=f not in M
        if new: M[f]=R.add(*R.load(A if f=='arcade' else O+f+'.npz'),f,mats=R.EXT)
        o=M[f] if new else bpy.data.objects.new(f,M[f].data);new or bpy.context.scene.collection.objects.link(o);o.location=R.T((u,0,v));o.rotation_euler=(0,0,q['ry']-RY);o.scale=(q['sx'],q['sz'],q['sy'])
EXT=dict(front=((-9.8,2.1,37),(0,10.5,0),55),street=((11.5,1.7,22.5),(-.6,8.8,2),80),air=((25,34,32),(0,8.5,0),46),rear=((22,12,-27),(0,9.2,0),54),door=((-3.4,1.9,14.5),(.5,4.6,4),70),crest=((9,14,19),(0,15.6,3),56),phone=((-6,1.9,39),(0,11.2,0),36),far=((-60,42,80),(0,9.5,0),24),side=((27,6,9),(0,8.2,-1),50))
ROOM={'in':((.5,2.15,3.25),(-.1,6.3,-5),92),'up':((.9,2.1,2.3),(-.2,14,-1.6),94),'side':((-4.9,2.1,2.6),(4.2,5.6,-3.6),90),'words':((0,3.4,.9),(0,6.4,-5.7),68),'back':((-.6,2.6,-4.3),(.1,7.0,4),92),'phone':((.4,2.1,3.2),(0,8.0,-5),58)}
R.reset()
if kind=='ext':
    R.add(*R.load(src),'t',mats=R.EXT);getattr(R,sky)();R.ground();street();k=2.2 if sky=='night' else 1
    for s in(-1,1): R.point((s*3.4,4.2,7.6),42*k,(1,.80,.52));R.point((s*3.0,9.6,7.4),46*k,(1,.82,.56));R.point((s*9.4,13.6,7.4),30*k,(1,.86,.64));R.point((s*7.6,4.5,-1.3),26*k,(1,.80,.52))
    R.point((0,5.5,-7.7),26*k,(1,.80,.52));R.point((0,19.6,7.6),40*k,(1,.86,.64));C=EXT[view];ex=.5 if sky=='night' else -.4 if sky=='day' else 0.
else:
    R.add(*R.load(src),'t',mats=R.INT);R.night();L=(1,.90,.74)
    for z in(2.2,-1.2,-4.0):
        for s in(-1,1): R.point((s*3.3,6.6,z),62,L,.5);R.point((s*3.6,3.1,z),26,L,.35)
        R.point((0,11.4,z),60,(1,.92,.80),.5)
    R.area((0,11.0,3.3),(0,5,-5),90,(5,3),(1,.88,.68));C=ROOM[view];ex=-.05
R.shoot(out,*C[:2],C[2],(int(w),int(h)),int(spp),ex,threads=1)
