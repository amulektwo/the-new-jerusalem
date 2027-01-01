from math import *
import sys;sys.argv=['x'];exec(open('plan.py').read().split('from ck import')[0]);from plan import *
b=OA/cos(pi/8);px,pz=b*sin(pi/8),b*cos(pi/8);pr=.305
print('door opening',2*1.35,'| portal between inner columns',round(2*(1.35+.145-.13),2),'| between pillars facing the door',round(2*px-2*pr,2))
print('aisle: pillar base to bookcase',round(IN-.425-pz-pr,2),'| dais edge to chair front',round(2.55-.33-1.36/cos(pi/8),2),'| chair back to pillar base',round(b-pr-(2.55+.34),2))
t=2.60*.36;print('table to next chair (between the pairs)',round(2*2.55*sin(pi/4)-.37-.33-t,2),'| door to dais, clear',round(IN-1.36,2))
