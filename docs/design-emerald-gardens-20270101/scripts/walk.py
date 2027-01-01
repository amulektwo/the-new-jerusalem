# Clear walking widths (m): plan numbers from plan.py/room.py/ext.py as footprints in plan view, then a head-height check on the built room mesh.
from plan import *
import numpy as np
from shapely.geometry import Polygon,Point,box
from shapely.ops import unary_union
D=.15;Rp=(UI+D)/C15
P=lambda a,r:(r*sin(a),r*cos(a))
disk=lambda a,r,rad:Point(P(a,r)).buffer(rad,64)
base=[disk((k+.5)*pi/6,Rp,.355) for k in range(12)]          # gold base ring .355, the widest part low down
urns=[disk((k+.5)*pi/6,RI/C15-.62,.40) for k in range(12)]
def onwall(k,hw,d0,d1):
    a=k*pi/6;n=np.array([sin(a),cos(a)]);t=np.array([cos(a),-sin(a)]);return Polygon([tuple(n*(RI-d)+t*x) for x,d in((-hw,d0),(hw,d0),(hw,d1),(-hw,d1))])
seats=[onwall(k,1.40,0,.675) for k in range(12) if k not in(0,6)];casc=onwall(6,1.15,0,1.05)
def arc(a,r,L,w):
    H=L/2/r+.004;A=np.linspace(a-H,a+H,40);return Polygon([P(t,r-w) for t in A]+[P(t,r+w) for t in A[::-1]])
benches=[arc(a,4.55,1.5,.262) for a in(pi/3,-pi/3,2*pi/3,-2*pi/3)]
pool=Point(0,0).buffer(1.72+1.14+.24+.05,256)                # rim C1+.05 = 3.15
lect=Point(0,-4.35).buffer(.42,64)
U=unary_union
def gap(name,A,B): print(f'{name:52s}{min(a.distance(b) for a in A for b in B):5.2f} m')
print('door: clear opening between surrounds                  %.2f m (arch opening %.2f; leaves modelled shut)'%(2*(DOOR[1]-.02),2*DOOR[1]))
gap('between neighbouring ring pillars (base to base)',base[:1],base[1:2])
gap('pool rim to benches',[pool],benches)
gap('benches to pillar bases',benches,base)
gap('pool rim to pillar bases',[pool],base)
gap('pool rim to lectern',[pool],[lect])
gap('lectern to pillar bases',[lect],base)
gap('lectern to benches',[lect],benches)
gap('cloister: pillar base to wall seats',base,seats)
gap('cloister: pillar base to wall cascade',base,[casc])
gap('cloister: pillar base to fruit-tree urn (narrowest)',base,urns)
gap('fruit-tree urn to wall seat',urns,seats)
gap('fruit-tree urn to pier corner of wall',urns,[Point(0,0).buffer(20).difference(Polygon([P((k+.5)*pi/6,RI/C15) for k in range(12)]))])
print('entrance arbor, between column pedestals across        %.2f m'%(2*(1.86-1.1*1.5*.17)))
print('entrance arbor, between front and back column pedestals %.2f m'%((2.02-.62)-2*1.1*1.5*.17))
# built mesh: anything between 0.10 and 2.00 m high (leaves too) that narrows the way past a pillar on its outer side
d=np.load('emerald_room_desktop.npz');v=np.asarray(d['V'],float)
v=v[(v[:,1]>.10)&(v[:,1]<2.0)];r=np.hypot(v[:,0],v[:,2]);out=[]
for k in range(12):
    p=np.array(P((k+.5)*pi/6,Rp));m=v[(r>Rp+.40)];out.append(np.hypot(m[:,0]-p[0],m[:,2]-p[1]).min()-.355)
print('built mesh, pillar base to nearest thing on the wall side, 0.1-2.0 m high: min %.2f m, max %.2f m'%(min(out),max(out)))
for k in range(12):
    p=np.array(P((k+.5)*pi/6,Rp));m=v[(r>Rp+.40)];dd=np.hypot(m[:,0]-p[0],m[:,2]-p[1]);i=dd.argmin();q=m[i]
    for h0,h1 in((.10,1.40),(1.40,2.0)):
        s=(m[:,1]>=h0)&(m[:,1]<h1);print(f'  pillar {k}: {h0}-{h1} m gap {dd[s].min()-.355:.2f}',end='')
    print('  nearest at radius %.2f height %.2f'%(np.hypot(q[0],q[2]),q[1]))
