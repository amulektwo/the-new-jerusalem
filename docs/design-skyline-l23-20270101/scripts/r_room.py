import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'sky23_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.92,.80)
for z in(1.8,-5.6): R.point((0,7.6,z),330,L,.9);R.point((0,5.6,z),150,L,.8)
for z in(4.6,-8.5): R.point((0,16.6,z),150,L,.6)
R.point((0,18.0,-1.9),300,L,.9);R.point((0,24.5,-1.9),120,(1,.80,.55),.5);R.point((0,5.5,6.6),90,L,.5);R.point((0,6.0,-10.6),120,L,.5)
for s in(-1,1):
    for z in(-7.5,-4.55,-1.6,1.35,4.3): R.point((s*6.7,3.55,z),42,L,.25)
    R.point((s*5.5,8.9,-1.5),30,L,.3)
C={'in':((.9,1.75,7.9),(-.15,5.2,-4.0),92),'up':((1.9,1.6,1.6),(-.1,12,-2.1),88),'side':((-3.25,1.7,5.0),(3.4,3.5,-2.6),88),'close':((-1.75,1.5,1.9),(.55,.75,-.9),62),'verse':((3.5,8.9,-1.2),(-4.05,9.5,-2.1),94),'verse2':((-3.5,8.9,-1.2),(4.05,9.5,-2.1),94),'back':((-1.0,1.75,-9.6),(.3,5.6,4.0),90)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 12,-.16,threads=4)
