import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'emerald_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.94,.86)
for i in range(6): a=i*pi/3+.5;R.point((3.9*sin(a),8.6,3.9*cos(a)),95,L,.5)
R.point((0,13.5,0),170,L,.7);R.point((0,7.6,3.3),60,L,.5)
for i in range(4): a=i*pi/2;R.point((4.1*sin(a),3.0,4.1*cos(a)),26,L,.4)
for i in range(12): a=i*pi/6;R.point((7.35*sin(a),3.75,7.35*cos(a)),24,L,.2)
C={'in':((.0,1.7,8.0),(0,3.9,-3.0),88),'up':((3.9,1.5,2.9),(-.35,11,-.3),84),'side':((-7.2,1.65,2.6),(3.8,3.0,-2.0),84),'close':((1.05,1.70,-3.15),(-.25,1.50,-5.6),70),'verse':((4.3,1.7,3.6),(2.1,4.7,-5.0),70),'water':((3.9,1.75,2.2),(-.5,1.1,-.5),64)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 14,-.05,threads=4)
