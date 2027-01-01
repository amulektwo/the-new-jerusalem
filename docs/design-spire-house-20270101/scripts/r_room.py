import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'spire_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.93,.84)
R.point((0,6.2,0),190,L,.5);R.point((0,10.3,0),150,L,.5);R.point((0,15.5,0),110,L,.5);R.point((0,3.0,0),40,L,.4)
for i in(0,1,3): a=i*pi/2;R.area((-sin(a)*5.3,4.8,-cos(a)*5.3),(0,1.5,0),60,(2.2,3.6),(1,.90,.76))
for i in range(4): a=pi/4+i*pi/2;R.point((4.5*sin(a),5.4,4.5*cos(a)),22,L,.25);b=a+.36;R.point((2.6*sin(b),1.2,2.6*cos(b)),5,(1,.75,.5),.1)
C={'in':((.25,1.65,5.35),(-.02,4.7,-3.5),88),'up':((.7,1.3,1.9),(-.03,12,-.3),80),'side':((-4.55,1.65,.35),(3.6,3.7,-2.2),86),'close':((1.15,1.62,1.9),(-.35,1.25,-1.6),64),'verse':((-.6,1.7,.6),(-5.6,2.9,-.9),66)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 14,-.05,threads=4)
