"""The finished outside model stood on the Option A spot in the running city. Frame: the old L13 plot, metres. Needs desktop_A.json and tablet_A.json from city.cjs."""
import sys,json,base64,os,numpy as np
from math import *
import mine_b as C
from mine_b import BVHTree, Vector
SD=os.environ.get('SITE','../site/'); OX,OZ,YAW,G=13.5,-7.8,radians(80),.252
def city(m):
    d=json.load(open(SD+m+'_A.json'));N=d['names'];nm=np.frombuffer(base64.b64decode(d['nm']),np.uint16);P=np.frombuffer(base64.b64decode(d['tri']),np.float32).reshape(-1,3,3).astype(float);h=np.array([n.endswith('HIDDEN') for n in N])[nm];return N,nm[~h],P[~h]
def put(V): c,s=cos(YAW),sin(YAW);return np.stack([OX+V[:,0]*c+V[:,2]*s,G+V[:,1],OZ-V[:,0]*s+V[:,2]*c],1)
if __name__=='__main__':
    wy=2.88+YAW;wx=-212.7+OX*cos(2.88)+OZ*sin(2.88);wz=-354.6-OX*sin(2.88)+OZ*cos(2.88);out=dict(world_center=[round(wx,1),round(wz,1)],turn=round(atan2(sin(wy),cos(wy)),3));print('world centre',out['world_center'],'turn',out['turn'])
    for m in('desktop','tablet'):
        V,T,mat,names,_=C.load_many([f'beryl_ext_{m}.npz']);W=put(V);lo,hi=V.min(0),V.max(0);N,nm,P=city(m);near=(P[:,:,0].max(1)>OX-22)&(P[:,:,0].min(1)<OX+34)&(P[:,:,2].max(1)>OZ-22)&(P[:,:,2].min(1)<OZ+22);P,nm=P[near],nm[near]
        flat=P[:,:,1].max(1)<G+.06; kerb=~flat&(P[:,:,1].max(1)<G+.40)&(P[:,:,1].min(1)>G-1.2); up=P[~flat&~kerb]; B=BVHTree.FromPolygons(W.tolist(),T.tolist(),all_triangles=True)
        def hits(Q): return [] if not len(Q) else BVHTree.FromPolygons(Q.reshape(-1,3).tolist(),[(3*i,3*i+1,3*i+2) for i in range(len(Q))],all_triangles=True).overlap(B)
        h=hits(up);hk=hits(P[kerb]);U=BVHTree.FromPolygons(up.reshape(-1,3).tolist(),[(3*i,3*i+1,3*i+2) for i in range(len(up))],all_triangles=True)
        w=W[W[:,1]>G+.05];rng=np.random.default_rng(1);w=w[rng.choice(len(w),min(len(w),60000),replace=False)];best=(9e9,)
        for p in w.tolist():
            q=U.find_nearest(Vector(p));
            if q[0] is not None and q[3]<best[0]: best=(q[3],[round(x,1) for x in p],[round(x,1) for x in q[0]])
        # ground under the building, and the way in: a 3 m wide, 2.2 m high lane from the steps out to the ring road
        down=BVHTree.FromPolygons(P.reshape(-1,3).tolist(),[(3*i,3*i+1,3*i+2) for i in range(len(P))],all_triangles=True);g=[]
        for x in np.linspace(-6.9,6.9,15):
            for z in np.linspace(-9.9,9.9,21): p=put(np.array([[x,0,z]]))[0];r=down.ray_cast(Vector((p[0],G+.9,p[2])),Vector((0,-1,0)));g.append(r[0][1] if r[0] else None)
        gg=[q for q in g if q is not None];lane=[]
        for z in np.arange(10.2,32,.25):
            for x in np.linspace(-1.5,1.5,7):
                p=put(np.array([[x,0,z]]))[0];r=down.ray_cast(Vector((p[0],G+2.2,p[2])),Vector((0,-1,0)));lane.append((round(float(z),2),r[0][1] if r[0] else None))
        tall=sorted({z for z,y in lane if y is not None and y>G+.40});rd=[z for z,y in lane if y is not None and y>G+.05 and y<=G+.25];road=min(rd) if rd else None
        r=dict(model_size=[[round(float(a),2) for a in lo],[round(float(a),2) for a in hi]],inside_14x20=bool(max(abs(lo[0]),hi[0])<=7 and max(abs(lo[2]),hi[2])<=10),touches_buildings=len(h),touches_raised_paving=len(hk),tightest_gap_m=round(best[0],2),gap_at=best[1:],ground_low=round(min(gg),3),ground_high=round(max(gg),3),ground_missing=g.count(None),lane_blocked_at=tall[:5],first_raised_kerb_m_from_centre=road);out[m]=r;print(m,json.dumps(r))
    json.dump(out,open('out/site_fit.json','w'),indent=1)
