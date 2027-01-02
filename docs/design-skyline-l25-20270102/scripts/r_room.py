import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'l25_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.92,.80)
R.point((0,8.2,-.3),330,L,.9);R.point((0,6.3,-.3),130,L,.8);R.point((0,4.6,-2.6),90,L,.5)
for s in(-1,1): R.point((s*3.8,11.2,-.3),60,L,.6);R.point((s*5.6,4.2,2.2),55,L,.4);R.point((s*5.6,4.2,-2.6),45,L,.4);R.point((s*2.6,5.5,3.2),40,L,.4)
C={'in':((.55,1.72,4.1),(-.1,4.0,-3.2),92),'up':((1.7,1.6,2.0),(-.1,10.5,-.7),86),'side':((-6.4,1.7,2.3),(3.2,3.3,-2.2),86),'close':((-.75,1.75,-.5),(-2.75,1.45,-2.9),66),'verse':((2.4,2.4,3.2),(-.5,6.6,-5.0),78),'back':((-1.2,2.0,-2.3),(.5,4.5,4.4),92)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 12,-.16,threads=4)
