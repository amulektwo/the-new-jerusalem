import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'beatitudes_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.92,.80)
for i in range(4): a=i*pi/2+.4;R.point((2.6*sin(a),5.0,2.6*cos(a)),80,L,.5)
R.point((0,10.8,0),120,L,.6)
for i in range(8): a=i*pi/4;R.point((4.5*sin(a),3.6,4.5*cos(a)),16,L,.3)
C={'in':((.9,1.7,4.9),(-.1,4.0,-3.0),90),'up':((2.6,1.5,2.6),(-.5,8,-.8),88),'side':((-4.1,1.65,1.5),(3.6,3.4,-1.4),86),'close':((.75,1.68,-1.9),(-.15,1.35,-4.6),66),'phone':((.45,1.7,4.9),(0,4.7,-3.0),54),'verse':((2.2,1.7,2.5),(-1.2,4.4,-5.4),66)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],((780,1400) if k=='phone' else (1180,820) if 'tablet' in src else (1280,800)) if f else (640,400),26 if f else 12,-.05,threads=1)
