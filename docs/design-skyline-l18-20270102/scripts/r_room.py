import sys;sys.path[:0]=['.','/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R,mats
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'l18_room_desktop.npz');R.reset();mats.use();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.93,.82)
[R.point((a_*2.3,11.7,b_*2.3),98,L,.8) for a_ in(-1,1) for b_ in(-1,1)];[R.point((s_*3.0,6.2,z_),75,L,.7) for s_ in(-1,1) for z_ in(-4.9,4.4)];R.point((0,16.2,0),170,L,.8);R.point((0,3.1,4.4),60,L,.5);R.point((0,3.4,-4.0),60,L,.4)
for s in(-1,1):
    for z in(-4.2,-2.2,.5,3.4): R.point((s*4.6,3.3,z),34,L,.35)
    R.point((0,2.6,s*1.2),30,L,.3)
C={'in':((.35,1.72,5.15),(-.05,3.9,-3.4),94),'up':((1.15,1.6,4.3),(-.1,10.5,-1.0),84),'side':((-5.0,1.7,4.6),(2.2,2.9,-2.6),90),'close':((.1,2.1,1.1),(2.5,3.5,-.95),64),'verse':((.3,2.3,5.0),(0,6.9,-5.6),86),'water':((1.15,1.75,1.5),(-.35,1.3,-5.2),62)}
for n_,a in(('v0',pi),('v1',pi/2),('v2',0),('v3',-pi/2)): C[n_]=((-3.9*sin(a),8.0,-3.9*cos(a)),(5.6*sin(a),8.1,5.6*cos(a)),84)
C=C[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 12,-.16,threads=4)
