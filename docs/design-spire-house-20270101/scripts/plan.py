# The Spire House: one plan for outside, room and far. Outside heights from the ground; room floor is FL above it.
import sys;S='/tmp/claude-0/s/066766038085/scratchpad/';sys.path[:0]=[S+'spire',S+'qa/fixed'];sys.dont_write_bytecode=True
from ck import *
FL,HW,IN=.42,6.35,5.60                             # floor, outside wall face, inside wall face
MAIN=(0,.95,3.0,5.9); SIDE=[(s*2.9,.62,3.0,5.3) for s in(-1,1)]; FRONT=[(s*3.35,.52,3.0,5.1) for s in(-1,1)]; DOOR=(0,1.35,0,2.9)   # centre, half width, sill, spring (room heights)
T22=tan(pi/8); OA,YS=4.16,5.0; RA,RY=2.40,12.0; TO=3.05; LAN=(0,.50,13.0,15.5); TTOP=17.6     # octagon inside, arch springing, tower inside apothem and foot, tower outside, tower lights
VERSE=('The name of the LORD is a strong tower:','the righteous runneth into it,','and is safe.')    # Proverbs 18:10, one line to a wall
def hole(o,up=0.,off=0.): return shp(arch(o[1],o[2]+up-off,o[3]+up,off=off),o[0])
def window(o,up,amber,border,gold,marble,z=-.28,w=.045,trim=True):      # glass, tracery and moulded surround in an opening of the plane z=0
    c,hw,s,sp=o;s+=up;sp+=up;g=hole(o,up);b=g.buffer(-hw*.20,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,border,.45);flat(b,z,amber,.5);L=[]
    top=sp+rise(hw);n=max(2,round((sp-s)/(hw*1.25)));st=(sp-s)/n
    L+=[[(c+x,s-.05),(c+x,sp+.05)] for x in((-hw*.34,hw*.34) if hw>.6 else (0,))]+[[(c-hw,s+i*st),(c+hw,s+i*st)] for i in range(1,n+1)]
    if hi(): L+=[[(c-hw,s+(i+.5)*st),(c,s+(i+1)*st),(c+hw,s+(i+.5)*st),(c,s+i*st),(c-hw,s+(i+.5)*st)] for i in range(n)]
    L+=[[(c+e*hw,sp),(c,top)] for e in(-1,1)]+[[(c,sp),(c,top)]];C=LineString([(c+hw*.42*cos(a),sp+hw*.62+hw*.42*sin(a)) for a in np.linspace(0,TAU,q(17,9))])
    G=unary_union([LineString(p).buffer(w/2,cap_style=2,join_style=2) for p in L]+([C.buffer(w/2,join_style=2)] if hi() else [])+[b.exterior.buffer(w/2,join_style=2)])&g.buffer(.02,join_style=2);prism(G.simplify(.004),z-.02,z+.065,gold,.5)
    if trim:
        r=lambda o0,o1:hole(o,up,o1)-hole(o,up,o0 or -.02)
        prism(r(0,.05),-.06,.10,gold,.5);prism(r(.05,.22),-.06,.16,marble,.45);hi() and prism(r(.22,.27),-.06,.11,gold,.5)
