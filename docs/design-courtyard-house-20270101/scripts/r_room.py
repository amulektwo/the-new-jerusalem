import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'court_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.94,.86)
R.point((0,8.2,0),260,L,.6);R.point((-2.3,6.4,0),60,L,.5);R.point((2.3,6.4,0),60,L,.5);R.point((0,3.2,0),60,L,.5)
for s in(-1,1):
    for z in(-4.33,0,4.33): R.point((s*6.05,3.7,z),34,L,.2)
    for z in(-4.33,4.33): R.point((s*2.52,3.7,z),34,L,.2)
C={'in':((.0,1.7,5.45),(0,3.55,-3.5),88),'up':((1.6,1.5,2.1),(-.2,9,-.35),84),'side':((-6.9,1.65,4.1),(3.5,2.9,-2.6),82),'close':((.95,1.66,-3.05),(-.25,1.45,-5.6),66),'verse':((.3,1.7,2.35),(-.1,5.6,-2.8),62),'reading':((-4.75,1.65,4.9),(-6.3,1.75,-1.5),72)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 14,-.05,threads=4)
