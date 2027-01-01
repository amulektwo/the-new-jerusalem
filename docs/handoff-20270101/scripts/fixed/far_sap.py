# the hall from across the city: same outline and colors, built light by hand
import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]; import numpy as np, rlib as R, paths
from math import *
import arcade_house_far_build as Q
for l in(Q.V,Q.F,Q.M,Q.T):l.clear()
box,face,turn,win=Q.box,Q.face,Q.turn,Q.win;W,H,RI,ZF,ZB,FL,B=13.,11.,11.5,27.,-19.,1.5,5.75;SP=13.5
P=lambda r,f,y:[(r,y,f)]+[(r*cos(t),y,ZB-r*sin(t)) for t in np.linspace(0,pi,13)]+[(-r,y,f)]
for i in range(2):
    a=P(20.7-i*1.2,33.2-i*1.2,i*.75);b=P(20.7-i*1.2,33.2-i*1.2,(i+1)*.75);[face([a[j],a[(j+1)%len(a)],b[(j+1)%len(a)],b[j]],0,.4) for j in range(len(a))];face(b,0,.4)
def strip(p,q,y0,y1,m):face([(p[0],y0,p[1]),(q[0],y0,q[1]),(q[0],y1,q[1]),(p[0],y1,p[1])],m,.45)
ring=[(W,ZF),(W,ZB)]+[(W/cos(pi/14)*sin(pi/2+pi/7*i),ZB+W/cos(pi/14)*cos(pi/2+pi/7*i)) for i in range(0,8)]+[(-W,ZB),(-W,ZF)]
for p,q in zip(ring,ring[1:]):
    if p!=q:[strip(p,q,y0,y1,m) for y0,y1,m in((1.5,3.2,18),(3.2,11,0),(11,11.9,1),(11.9,13.6,0))]
for s in(-1,1):
    for i in range(8):
        if i!=3:win((s*W,ZB+B*(i+.5)),(s,0),1.65,5.2,3.2)
        if i:z=ZB+B*i;x=sorted((s*13.1,s*17.3));box(s*16.3-1,s*16.3+1,0,12.5,z-.5,z+.5,0);box(s*16.3-.55,s*16.3+.55,12.5,14.5,z-.42,z+.42,1);face([(s*15.8,14.6,z),(s*12.6,18.6,z),(s*12.2,17.6,z),(s*15.8,12.5,z)],0,.4)
for i in range(7):a=pi/2+pi/7*(i+.5);win((W*sin(a),ZB+W*cos(a)),(sin(a),cos(a)),1.3,5.5,3.2)
E=lambda t,z,k=1.:(W*k*cos(t),SP+RI*k*sin(t),z);n=14
for i in range(n):
    a,b=pi*i/n,pi*(i+1)/n
    for j in range(8):face([E(a,ZB+B*j),E(b,ZB+B*j),E(b,ZB+B*(j+1)),E(a,ZB+B*(j+1))],19,.5);
    for j in range(9):z=ZB+B*j;face([E(a,z-.3,1.02),E(b,z-.3,1.02),E(b,z+.3,1.02),E(a,z+.3,1.02)],1,.5)
D=lambda a,t,k=1.:(W*k*cos(t)*sin(a),SP+RI*k*sin(t),ZB+W*k*cos(t)*cos(a))
for i in range(14):
    a,b=pi/2+pi*i/14,pi/2+pi*(i+1)/14;T=np.linspace(0,pi/2-.02,6)
    for t0,t1 in zip(T,T[1:]):face([D(a,t0),D(b,t0),D(b,t1),D(a,t1)],19,.5);g=.018/max(.15,cos(t0));face([D(a-g,t0,1.02),D(a+g,t0,1.02),D(a+g,t1,1.02),D(a-g,t1,1.02)],1,.5)
for k0,k1,m,z in((0,.9,16,.3),(.9,1,17,.3),(1,1.12,0,.6)):
    for i in range(18):a,b=pi*i/18,pi*(i+1)/18;f=lambda k,t:(W*k*cos(t),SP+RI*k*sin(t),ZF+z);face([f(k0,a),f(k1,a),f(k1,b)]+([f(k0,b)] if k0 else []),m,.4)
for i in range(1,18):t=pi*i/18;c,s=cos(t),sin(t);face([(W*.15*c-.1*s,SP+RI*.15*s+.1*c,ZF+.4),(W*.15*c+.1*s,SP+RI*.15*s-.1*c,ZF+.4),(W*.99*c+.1*s,SP+RI*.99*s-.1*c,ZF+.4),(W*.99*c-.1*s,SP+RI*.99*s+.1*c,ZF+.4)],1,.5)
strip((-W,ZF),(W,ZF),1.5,13.6,0);[win((x,ZF),(0,1),w,h,1.5,14) for x,w,h in((0,2.4,6.6),(-7.7,1.5,5),(7.7,1.5,5))]
for x in(-12,-10.45,-5.05,-3.5,3.5,5.05,10.45,12):turn(x,29.9,[(.6,1.5),(.5,10.6)],6,0);turn(x,29.9,[(.5,10.6),(.85,11.9)],6,1)
box(-13.2,13.2,11.9,14.1,27,30.6,0);box(-13.5,13.5,14.1,14.9,27,31,0);face([(-10.3,12.5,30.7),(10.3,12.5,30.7),(10.3,13.95,30.7),(-10.3,13.95,30.7)],19,.5)
for s in(-1,1):
    x,z=s*15.7,24.6;box(x-3,x+3,1.5,3.2,z-3,z+3,18,.4,False);box(x-3,x+3,3.2,23.5,z-3,z+3,0);[box(x-3.15,x+3.15,y,y+.9,z-3.15,z+3.15,m) for y,m in((9.25,0),(16.1,0),(22.5,1),(23.4,0))]
    for k in range(4):a=k*pi/2;[win((x+3*sin(a),z+3*cos(a)),(sin(a),cos(a)),.95,2.7,y) for y in(3.9,11,17.8)]
    turn(x,z,[(2.7,24.3),(2.7,25.6),(1.6,25.7)],8,0);turn(x,z,[(1.35,25.7),(1.95,29.1),(1.55,30.9),(.72,34.3),(0,36.7)],8,17)
    for k in range(8):
        a=k*pi/4;c=[(2.4,25.6),(2.3,28.3),(1.7,30.8),(.8,34.4),(.1,37)]
        for(r0,y0),(r1,y1) in zip(c,c[1:]):face([(x+r0*sin(a-.06),y0,z+r0*cos(a-.06)),(x+r0*sin(a+.06),y0,z+r0*cos(a+.06)),(x+r1*sin(a+.08),y1,z+r1*cos(a+.08)),(x+r1*sin(a-.08),y1,z+r1*cos(a-.08))],1,.5)
    turn(x,z,[(.06,36.6),(.35,37.4),(0,39.6)],6,1)
print('tris',R.tris(Q.F),'materials',len({Q.M[f[0]] for f in Q.F}));R.save(paths.out_path('sapphire_far.npz', 'sapphire'),Q.V,Q.F,Q.M,Q.T)
