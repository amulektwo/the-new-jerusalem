# do the room's pieces leave clear walking; do windows line up; does the house fit the 25 sites beside other houses
from math import *
import sys;sys.path.insert(0,'dome');from dome_plan import *
print('outside and inside share one plan file: windows',[(o[0],o[1],round(o[2]+FL,2),round(o[3]+FL,2)) for o in [MAIN]+SIDE+ALC],'door',DOOR[1],round(DOOR[3]+FL,2))
pier=A+.47-.53;print('clear between piers',round(2*(A-.42-.20*2.9*1.14/2),2),'m; bench outer 2.99 to pier inner corner',round(hypot(A-.42,A-.42)-.35-2.99,2),'m; bench to bookcase',round(IN-.42-2.99,2),'m; table to bench',round(2.42-1.425,2),'m')
g=(pi/2-2*.52)*2.70;print('gap between benches',round(g,2),'m; front entry gap',round((2*pi-3*1.04-2*(pi/2-1.04))*2.7/1,2),'m arc');a=radians(34);print('porch clear way to door',round(2*(2.95*sin(a)-.30*2.9*1.14/2),2),'m')
