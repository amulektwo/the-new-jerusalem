import sys;import rlib as R
from math import *
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'lamp_room_desktop.npz');R.reset();R.add(*R.load(src),'r',mats=R.INT);R.night();L=(1,.93,.83)
for i in range(6): a=i*pi/3+.3;R.point((5.8*sin(a),4.0,5.8*cos(a)),34,L,.35)
for y,w in((5.2,60),(10.5,110),(15.5,110),(20.8,150)): R.point((.5,y,.3),w,L,.5)
for i in range(4): a=i*pi/2+.5;R.point((2.2*sin(a),3.0,2.2*cos(a)),22,L,.4)
import bpy
for o in bpy.data.objects:
    if o.type=='LIGHT' and o.data.type=='POINT': o.visible_glossy=False
C={'in':((.55,1.65,6.5),(-.1,4.1,-2.0),88),'up':((1.5,1.5,1.7),(-.35,14,-.5),92),'stair':((-1.9,1.7,-1.6),(2.1,4.6,1.9),86),'down':((1.9,21.0,1.2),(-.5,6,-.6),84),'walk':((-5.9,1.65,1.6),(-3.6,2.6,-5.2),80),'verse':((.35,2.35,2.45),(.1,2.75,-2.9),84)}[k]
R.shoot(f"out/room_{k}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],((880,1100) if k in('up','down') else (1120,700)) if f else ((480,600) if k in('up','down') else (640,400)),26 if f else 12,-.05,threads=2)
