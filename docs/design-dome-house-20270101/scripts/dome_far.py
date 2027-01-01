# The Dome House from across the city: same outline and colors, by hand
import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/arcade'];import arcade_house_far_build as Q,rlib as R,numpy as np
from math import *
for l in(Q.V,Q.F,Q.M,Q.T):l.clear()
import inspect
_w=inspect.getsource(Q.win).replace('(1, .03, 4), (.78, .06, m)','(1, .008, 4), (.78, .026, m)');exec(_w,Q.__dict__)
box,face,turn,win=Q.box,Q.face,Q.turn,Q.win
box(-7.55,7.55,0,1.9,-7.55,7.55,15,.4,False);box(-7.6,7.6,1.9,2.1,-7.6,7.6,1,.5,False);box(-7.5,7.5,2.1,9.0,-7.5,7.5,0,.4,False);box(-7.65,7.65,9.0,9.75,-7.65,7.65,1,.5,False);box(-7.9,7.9,9.75,10.5,-7.9,7.9,0,.5)
for k in range(4):
    a=k*pi/2;d=(round(sin(a)),round(cos(a)))
    for x,w,y,h in((0,1.35,2.62,4.2),(-3,.62,2.62,2.7),(3,.62,2.62,2.7),(-5.42,.7,2.62,2.0),(5.42,.7,2.62,2.0)):
        if k==0 and abs(x)<5: continue
        win((d[0]*7.5+d[1]*x,d[1]*7.5-d[0]*x),d,w,h,y)
    face([(d[0]*z+d[1]*x,y,d[1]*z-d[0]*x) for x,y,z in((-6.6,10.55,6.6),(6.6,10.55,6.6),(5,11.5,5),(-5,11.5,5))],13,.4)
box(-5.03,5.03,11.2,11.46,-5.03,5.03,0,.5)
win((0,7.61),(0,1),1.35,3.1,.44,1)
H=pi/2
def arc(r0,y0,r1,y1,m,cz=6.55,n=8):
    for i in range(n): a,b=-H+2*H*i/n,-H+2*H*(i+1)/n;P=lambda r,y,t:(r*sin(t),y,cz+r*cos(t));face([P(r0,y0,a),P(r0,y0,b)]+([P(r1,y1,b),P(r1,y1,a)] if r1>.01 else [P(0,y1,0)]),m,.45)
arc(3.6,0,3.6,.42,0);arc(3.6,.42,0,.42,0)
for d in(-68,-34,34,68): a=radians(d);turn(2.95*sin(a),6.55+2.95*cos(a),[(.42,.42),(.3,1.1),(.28,7.7)],6,0);turn(2.95*sin(a),6.55+2.95*cos(a),[(.28,7.7),(.45,8.7)],6,1)
arc(3.1,8.7,3.15,9.75,1);arc(3.5,9.75,3.5,10.5,0);arc(0.02,8.68,3.1,8.7,0);arc(3.5,10.5,3.15,10.62,0);arc(3.15,10.62,2.6,12.2,1);arc(2.6,12.2,1.4,13.2,1);arc(1.4,13.2,0,13.4,1)
turn(0,0,[(5.1,11.4),(4.95,11.8),(4.95,14.4),(5.35,14.9),(5.3,15.1),(4.94,15.1)],24,0)
for k in range(12): a=k*pi/6;win((4.96*sin(a),4.96*cos(a)),(sin(a),cos(a)),.5,1.35,11.87)
T=np.linspace(0,pi/2-.12,6);n=12;r=4.95;Z=lambda a,t:(r*cos(t)*sin(a),15.06+5.35*sin(t),r*cos(t)*cos(a))
for i in range(n):
    a,b=2*pi*i/n,2*pi*(i+1)/n;c=a+(b-a)*.14;m=(c+b)/2
    for t0,t1 in zip(T,T[1:]):
        for p,q,mm in((a,c,3),(c,m,1),(m,b,1)): face([Z(p,t0),Z(q,t0),Z(q,t1),Z(p,t1)],mm,.45)
turn(0,0,[(.9,20.2),(.8,22.1),(.95,22.3),(.7,22.7),(.3,23.2),(.06,23.6),(0,26.1)],8,1)
for sx in(-1,1):
    for sz in(-1,1):
        x,z=sx*6.95,sz*6.95;box(x-.55,x+.55,10.5,12.1,z-.55,z+.55,0);box(x-.565,x+.565,12.09,12.3,z-.565,z+.565,1);turn(x,z,[(.25,12.29),(.5,13.4),(.54,13.9),(.3,14.4),(0,14.5)],8,3)
        b=.15;P=[(8.9,11.1),(7.2,12.35),(5.75,14.25),(5.2,14.6)];u=sx/sqrt(2),sz/sqrt(2);v=(-u[1]*.2,u[0]*.2)
        for (r0,y0),(r1,y1) in zip(P,P[1:]):
            face([(u[0]*r0-v[0],y0,u[1]*r0-v[1]),(u[0]*r0+v[0],y0,u[1]*r0+v[1]),(u[0]*r1+v[0],y1,u[1]*r1+v[1]),(u[0]*r1-v[0],y1,u[1]*r1-v[1])],0,.4)
            for s in(-1,1): face([(u[0]*r0+s*v[0],y0,u[1]*r0+s*v[1]),(u[0]*r1+s*v[0],y1,u[1]*r1+s*v[1]),(u[0]*r1+s*v[0],y1-.6,u[1]*r1+s*v[1]),(u[0]*r0+s*v[0],y0-.6,u[1]*r0+s*v[1])],0,.4)
print('FAR tris',R.tris(Q.F),'materials',len({Q.M[f[0]] for f in Q.F}));R.save('dome_far.npz',Q.V,Q.F,Q.M,Q.T)
