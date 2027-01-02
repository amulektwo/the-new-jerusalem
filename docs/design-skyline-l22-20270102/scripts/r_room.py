import sys;import rlib as R,bpy
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'well_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.93,.83)
for i in range(8): a=i*pi/4+pi/8;R.point((2.7*sin(a),4.5,2.7*cos(a)),42,L,.4)
R.point((0,6.1,0),80,L,.5);R.point((0,9.6,0),170,L,.6);R.point((0,13.2,0),150,L,.5);R.point((0,1.25,0),9,(.85,1,1),.2)
for s in(-1,1): R.point((s*1.5,3.0,-1.9),34,L,.4)
for o in bpy.data.objects:
    if o.type=='LIGHT' and o.data.type=='POINT': o.visible_glossy=False
C={'in':((1.0,1.65,4.15),(-.35,2.9,-3.2),90,0),'up':((1.6,1.3,2.4),(-.25,11,-.4),92,1),'well':((-1.15,1.72,2.55),(.15,1.0,-.5),66,0),'verse':((-2.5,1.65,1.6),(2.7,3.7,-2.6),88,0),'water':((-1.9,1.7,-.3),(.35,1.25,-4.2),70,0),'tree':((-.9,1.62,-.9),(2.6,1.95,-3.1),64,0),'rest':((-3.0,1.6,-1.5),(4.0,1.9,1.2),84,0),'door':((-.9,1.65,-2.9),(.5,2.6,4.2),86,0)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],((880,1100) if f else (480,600)) if C[3] else ((1120,700) if f else (640,400)),16 if f else 12,-.05,threads=2)
