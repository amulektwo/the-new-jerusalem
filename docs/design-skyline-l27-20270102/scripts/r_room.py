import sys;import rlib as R,bpy
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'pav_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.93,.83)
for x,y,z,w in((0,4.4,2.2,70),(0,4.4,-2.2,70),(2.6,4.2,0,50),(-2.6,4.2,0,50),(0,8.5,0,150),(0,13,0,110)): R.point((x,y,z),w,L,.5)
for s in(-1,1):
    for z in(-1.5,1.5): R.point((s*7.45,2.9,z),38,L,.4)
    R.point((s*7.45,5.6,0),45,L,.4)
for s in(-1,1): R.point((s*1.3,3.6,-1.3),34,L,.4)
for o in bpy.data.objects:
    if o.type=='LIGHT' and o.data.type=='POINT': o.visible_glossy=False
C={'in':((.55,1.65,3.95),(-.1,3.0,-3.2),88,0),'up':((1.9,1.35,2.3),(-.35,11,-.5),92,1),'wing':((3.2,1.65,1.1),(9.2,1.9,-.7),84,0),'rest':((9.3,1.45,-2.0),(-3,2.1,.6),84,0),'verse':((-2.3,1.7,2.0),(3.4,3.5,-2.3),88,0),'water':((-2.0,1.75,2.3),(.35,1.15,-3.2),66,0),'tree':((-.55,1.62,.35),(1.75,1.85,-3.0),58,0)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],((880,1100) if f else (480,600)) if C[3] else ((1120,700) if f else (640,400)),16 if f else 12,-.05,threads=2)
