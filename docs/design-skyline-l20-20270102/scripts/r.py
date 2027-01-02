# Pictures. python r.py <ext|room> <view> <model.npz> <dusk|day|night> <out.png> <w> <h> <samples>
import sys,os,json;from math import *;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,HERE)
import rlib as R,bpy
kind,view,src,sky,out,w,h,spp=sys.argv[1:9]
R.DEFS['rosestone']=lambda:R.marble('rosestone',(.76,.47,.38),(.52,.30,.24),(.80,.55,.22),.16,.5);R.DEFS['palegold']=lambda:R.plain('palegold',(.93,.78,.50),.42,.25)
R.DEFS['shaft']=lambda:R.marble('shaft',(.66,.40,.19),(.36,.18,.08),(.88,.64,.30),.13,.7);R.DEFS['lapis']=lambda:R.marble('lapis',(.022,.045,.26),(.035,.07,.33),(.05,.09,.36),.14,.8);R.DEFS['amber']=lambda:R.glass('amber',(.80,.34,.04),(1.0,.66,.16),.60);R.DEFS['plaza']=lambda:R.marble('plaza',(.56,.51,.48),(.44,.40,.40),(.55,.42,.22),.09,.18)
R.EXT=list(R.EXT)+['shaft','rosestone'];R.INT=list(R.INT)+['rosestone','goldleaf','pearl','palegold','lamp']
def street():
    M={};X0,Z0,RY=-69.8,-23.8,2.88;O=os.environ.get('OTHER',HERE+'../b/other/');A=os.path.dirname(os.path.realpath(HERE+'rlib.py'))+'/../../models/arcade/arcade_house_near_lite.npz'
    for q in json.load(open(HERE+'houses.json')):
        dx,dz=q['x']-X0,q['z']-Z0
        if hypot(dx,dz)>115: continue
        c,s=cos(RY),sin(RY);u,v=dx*c-dz*s,dx*s+dz*c;f={1:'dome',2:'spire'}.get(q['arch'],'arcade');new=f not in M
        if new: M[f]=R.add(*R.load(A if f=='arcade' else O+f+'.npz'),f,mats=R.EXT)
        o=M[f] if new else bpy.data.objects.new(f,M[f].data);new or bpy.context.scene.collection.objects.link(o);o.location=R.T((u,0,v));o.rotation_euler=(0,0,q['ry']-RY);o.scale=(q['sx'],q['sz'],q['sy'])
EXT=dict(front=((-17.5,2.2,35),(0,11.2,0),55),street=((11.2,1.7,21.5),(-1.0,10.9,0),80),air=((-23,37,35),(0,11.0,0),46),rear=((22,9,-32),(0,12.6,0),58),walk=((4.9,9.35,6.0),(-3.2,9.3,4.6),84),porch=((-2.9,1.9,12.6),(.5,4.6,4.5),66),crown=((-9,23,13),(0,19.8,0),50),phone=((-9.5,1.9,37),(0,12.2,0),32),far=((-60,42,80),(0,11.6,0),23))
ROOM={'in':((.5,1.75,4.35),(-.1,4.6,-3.5),94),'up':((1.5,1.5,1.8),(-.3,13,-1.1),96),'side':((-3.9,1.7,1.2),(3.4,4.6,-1.3),92),'words':((.0,2.45,-.85),(0,2.72,-4.7),76),'stair':((-2.9,1.75,-.9),(3.9,3.9,.9),92),'phone':((.3,1.7,4.3),(0,6.2,-3.6),58),'high':((3.9,8.75,-2.6),(-2.2,10.2,2.6),92)}
R.reset()
if kind=='ext':
    R.add(*R.load(src),'t',mats=R.EXT);getattr(R,sky)();R.ground();street();k=2.2 if sky=='night' else 1
    for s in(-1,1): R.point((s*2.2,3.0,8.6),45*k,(1,.78,.48));R.point((s*6.2,6.2,1.5),26*k,(1,.80,.52))
    R.point((0,6.0,-6.3),26*k,(1,.80,.52));R.point((0,19.3,1.6),40*k,(1,.82,.52),.4);R.point((0,19.3,-1.6),40*k,(1,.82,.52),.4)
    for a in range(6): R.point((6.95*sin(a*pi/3+.5),8.5,6.95*cos(a*pi/3+.5)),9*k,(1,.80,.52))
    C=EXT[view];ex=.5 if sky=='night' else -.4 if sky=='day' else 0.
else:
    R.add(*R.load(src),'t',mats=R.INT);R.night();L=(1,.90,.74)
    for i in range(6): a=i*pi/3+.3;R.point((3.1*sin(a),9.9,3.1*cos(a)),62,L,.4);R.point((2.9*sin(a),3.3,2.9*cos(a)),30,L,.35)
    R.point((0,13.2,0),90,(1,.92,.80),.6);R.point((0,6.4,0),55,L,.6);C=ROOM[view];ex=-.05
R.shoot(out,*C[:2],C[2],(int(w),int(h)),int(spp),ex,threads=1)
