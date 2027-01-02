import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'l28_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.92,.80)
R.point((0,7.9,0),230,L,.8);R.point((0,5.4,0),110,L,.7);R.point((0,14.5,0),150,L,.8);R.point((0,18.5,0),60,L,.4)
for i in range(7): a=(i+.5)*2*pi/7;R.point((3.4*sin(a),3.3,3.4*cos(a)),24,L,.35)
C={'in':((.55,1.72,4.55),(-.1,4.3,-3.6),96),'up':((1.9,1.6,2.0),(-.15,12,-.35),88),'side':((-4.1,1.7,1.5),(3.4,3.5,-1.4),92),'close':((.95,1.62,1.85),(-.35,.80,.1),68),'verse':((-3.5*sin(8*pi/7),8.7,-3.5*cos(8*pi/7)),(4.4*sin(8*pi/7),8.7,4.4*cos(8*pi/7)),104),'verse2':((-3.5*sin(pi/7),8.7,-3.5*cos(pi/7)),(4.4*sin(pi/7),8.7,4.4*cos(pi/7)),112),'back':((-.9,1.9,-3.6),(.35,4.6,4.6),94)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 12,-.16,threads=4)
