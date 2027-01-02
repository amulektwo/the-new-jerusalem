# bake_room.py <model.npz> <level> <work dir> <longest edge, m> <samples>   (Blender python)
# Light of the room, per corner, traced with the lamps of the design pictures. Big faces are cut smaller first (same surface, more corners) so the light is smooth.
import sys,os,json,numpy as np
src,level,work,LMAX,SPP=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),int(sys.argv[5]);ARG=src;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','..','scripts'));sys.path.insert(0,os.environ.get('RLIB','.'))
import rlib as R,bpy
sys.argv=['r.py','none','in','x','x','x','1','1','1'];code=open(os.path.join(HERE,'..','..','scripts','r.py')).read();exec(code[:code.index("def street():")].replace("HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,HERE)","HERE=''"))
src=ARG
os.makedirs(work,exist_ok=True);d=np.load(src);V=d['V'].astype(float);F_=d['F'];M=d['M'];T=d['T'];FC=[];i=0
while i<len(F_): n=F_[i];FC.append(F_[i+1:i+1+n].tolist());i+=1+n
NAMES=R.INT;G={'marble':('marble',(.86,.80,.72)),'floor':('marble',(.86,.81,.75)),'grey':('marble',(.52,.49,.50)),'jade':('marble',(.06,.28,.15)),'lapis':('plain',(.05,.10,.42)),'plaster':('plain',(.84,.78,.68)),'shaft':('plain',(.66,.40,.19)),
 'wood':('plain',(.17,.075,.030)),'panel':('plain',(.085,.036,.014)),'cloth':('plain',(.72,.58,.36)),'oak':('plain',(.27,.135,.055)),'paper':('plain',(.93,.89,.78)),'gem':('plain',(.01,.30,.10)),'gold':('gold',(.94,.58,.18)),'goldleaf':('gold',(.90,.50,.11)),'pearl':('pearl',(.90,.86,.82)),
 'jewel':('jewel',None),'leaf':('leaf',(.055,.13,.05)),'leafb':('leaf',(.10,.25,.045)),'bloom':('leaf',(.95,.93,.90)),'flame':('glow',(1.,.80,.50)),'lamp':('glow',(1.,.80,.50)),'amber':('glow',(.86,.37,.065)),'royal':('glow',(.075,.022,.30)),'crystal':('crystal',(1.,.95,.88))}
used=sorted({int(M[f[0]]) for f in FC});miss=[NAMES[k] for k in used if NAMES[k] not in G];assert not miss,miss
# ---- design scene, used only to throw the light
R.reset();occ=R.add(*R.load(src),'room',mats=R.INT);R.night();L=(1,.94,.84)
for z in(2.2,-1.2,-4.0):
    for s in(-1,1): R.point((s*3.3,6.6,z),62,L,.5);R.point((s*3.6,3.1,z),26,L,.35)
    R.point((0,11.4,z),60,(1,.95,.88),.5)
R.area((0,11.0,3.3),(0,5,-5),80,(5,3),(1,.93,.82))
# ---- triangles with the same smooth normals as the pictures
me=bpy.data.meshes.new('n');me.from_pydata(V.tolist(),[],FC);me.update();assert len(me.polygons)==len(FC);me.polygons.foreach_set('use_smooth',[True]*len(FC));me.set_sharp_from_angle(angle=np.radians(35));cn=np.array([c.vector[:] for c in me.corner_normals]);fn=np.array([p.normal[:] for p in me.polygons]);me.calc_loop_triangles()
tl=np.array([t.loops[:] for t in me.loop_triangles]);tp=np.array([t.polygon_index for t in me.loop_triangles]);lv=np.array([l.vertex_index for l in me.loops]);NT=len(tl)
P=V[lv[tl]];N=cn[tl].copy();mid=np.array([int(M[FC[k][0]]) for k in tp]);ton=np.array([float(T[FC[k][0]]) for k in tp]);jw=np.array([NAMES[k]=='jewel' for k in range(len(NAMES))])[mid];N[jw]=fn[tp[jw]][:,None,:]
area0=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1).sum()/2
longer=np.array([5. if (NAMES[k] in G and G[NAMES[k]][0] in('gold','glow','leaf','crystal','jewel')) else 1. for k in range(len(NAMES))])      # gold and glass need fewer corners than walls
while True:                                              # split the longest edge until none is too long; neighbours split the same edge at the same middle
    E=np.stack([np.linalg.norm(P[:,(k+1)%3]-P[:,k],axis=1) for k in range(3)],1);k=E.argmax(1);b=E.max(1)>LMAX*longer[mid]
    if not b.any(): break
    idx=np.where(b)[0];kk=k[idx];a,c,o=P[idx,kk],P[idx,(kk+1)%3],P[idx,(kk+2)%3];na,nc,no=N[idx,kk],N[idx,(kk+1)%3],N[idx,(kk+2)%3];m=(a+c)/2;nm=na+nc;nm/=np.linalg.norm(nm,axis=1)[:,None]+1e-12
    P=np.vstack([P[~b],np.stack([a,m,o],1),np.stack([m,c,o],1)]);N=np.vstack([N[~b],np.stack([na,nm,no],1),np.stack([nm,nc,no],1)]);mid=np.r_[mid[~b],mid[idx],mid[idx]];ton=np.r_[ton[~b],ton[idx],ton[idx]]
area1=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1).sum()/2;assert abs(area1/area0-1)<1e-6
# ---- every triangle drawn a little small and a hair in front of itself: no corner is ever buried in the next piece
fnn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);fnn/=np.linalg.norm(fnn,axis=1)[:,None]+1e-12;q=P*.80+P.mean(1,keepdims=True)*.20+fnn[:,None,:]*.004;n=len(P)
cache=os.path.join(work,level+'-light.npy')
if os.path.exists(cache) and np.load(cache,mmap_mode='r').shape==(n*3,3): Lr=np.load(cache).astype(float)
else:
    b=bpy.data.meshes.new('bake');b.from_pydata([R.T(tuple(p)) for p in q.reshape(-1,3)],[],[(3*i,3*i+1,3*i+2) for i in range(n)]);b.update();ob=bpy.data.objects.new('bake',b);bpy.context.scene.collection.objects.link(ob);mt=bpy.data.materials.new('w');mt.use_nodes=True;bs=mt.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=(1,1,1,1);bs.inputs['Roughness'].default_value=1;bs.inputs['Specular IOR Level'].default_value=0;b.materials.append(mt)
    for k_ in('visible_diffuse','visible_glossy','visible_transmission','visible_shadow','visible_camera'): setattr(ob,k_,k_=='visible_camera')
    at=b.color_attributes.new('L','FLOAT_COLOR','CORNER');b.color_attributes.active_color=at;sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SPP;sc.cycles.diffuse_bounces=4;sc.cycles.max_bounces=6;sc.cycles.sample_clamp_indirect=6;sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('THREADS','4'))
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True);bpy.context.view_layer.objects.active=ob;sc.render.bake.use_pass_direct=sc.render.bake.use_pass_indirect=True;sc.render.bake.use_pass_color=False;sc.render.bake.target='VERTEX_COLORS';bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS')
    Lr=np.empty(n*3*4,np.float32);at.data.foreach_get('color',Lr);Lr=Lr.reshape(-1,4)[:,:3].astype(float)
    np.save(cache,Lr.astype(np.float32))
# ---- corners at one place, facing one way, share one light
key=np.c_[np.round(P.reshape(-1,3)/.003),np.round(N.reshape(-1,3)*6),np.repeat(mid,3)].astype(int);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();w=np.bincount(inv);S=np.stack([np.bincount(inv,np.minimum(Lr[:,c],12.)) for c in range(3)],1)/w[:,None];Lr=S[inv].reshape(-1,3,3)
# ---- a corner of a wall that hides behind a column is black, and would smear into what can be seen: lift it toward the light of its own surface close by
from scipy.spatial import cKDTree
pu,first=np.unique(inv,return_index=True);pp=P.reshape(-1,3)[first];pn=N.reshape(-1,3)[first];pm=np.repeat(mid,3)[first];U_=S.copy();lum=S.mean(1)
for mm in np.unique(pm):
    q_=np.where(pm==mm)[0]
    if len(q_)<12: continue
    t=cKDTree(np.c_[pp[q_],pn[q_]*1.5]);vault=NAMES[mm]=='pearl';kk=min(90 if vault else 24,len(q_));ds,ne=t.query(np.c_[pp[q_],pn[q_]*1.5],k=kk,distance_upper_bound=2.6,workers=-1);ok=ne<len(q_);ne=np.where(ok,ne,0);ll=np.where(ok,lum[q_][ne],np.nan);hi_=np.nanpercentile(ll,90 if vault else 70,axis=1);low=(.85 if vault else .72)*hi_;b_=lum[q_]<low
    good=(ll>=.8*hi_[:,None])&ok;w_=good/(ds.clip(.05,9)**1);w_[~ok]=0;av=(S[q_][ne]*w_[:,:,None]).sum(1)/(w_.sum(1)[:,None]+1e-9);U_[q_[b_]]=av[b_]*(.92 if vault else .78)
S=U_;Lr=S[inv].reshape(-1,3,3)
DEEP12=DEEP+[DEEP[11]]*4;groups=['marble','plain','gold','pearl','jewel','leaf','glow','crystal'];out={g:[[],[],[]] for g in groups};gi=np.array([groups.index(G[NAMES[k]][0]) if NAMES[k] in G else -1 for k in range(len(NAMES))])[mid];save={};rep={}
SC=4.0                                                   # colours are stored divided by this
for g_,g in enumerate(groups):
    s=np.where(gi==g_)[0]
    if not len(s): continue
    col=np.array([DEEP12[min(15,max(0,int(ton[k]*16)))] if g=='jewel' else G[NAMES[mid[k]]][1] for k in s],float)
    if g=='jewel':
        h=np.round(fnn[s]/.07).astype(int);h=((h[:,0]*73856093)^(h[:,1]*19349663)^(h[:,2]*83492791))%997/997.;col=col*(.5+1.6*h)[:,None]
    c=np.repeat(col[:,None,:],3,1) if g=='glow' else col[:,None,:]*Lr[s]
    c16=np.round(np.clip(c/SC,0,1)*65535).astype(np.uint16).reshape(-1,3);p=P[s].reshape(-1,3).astype(np.float32);nn=N[s].reshape(-1,3);nn=nn/(np.linalg.norm(nn,axis=1)[:,None]+1e-12);ky=np.c_[np.round(p*4000).astype(np.int64),np.round(nn*127).astype(np.int64),c16//24];_,first,ix=np.unique(ky,axis=0,return_index=True,return_inverse=True)
    save[g+'_p']=p[first];save[g+'_n']=nn[first].astype(np.float32);save[g+'_c']=c16[first];save[g+'_i']=ix.ravel().astype(np.uint32);rep[g]=len(s)
np.savez(os.path.join(work,level+'.npz'),**save);json.dump({'source':os.path.basename(src),'tris_model':NT,'tris_in':int(n),'surface_m2':[round(area0,3),round(area1,3)],'parts':rep,'scale':SC,'min':P.reshape(-1,3).min(0).tolist(),'max':P.reshape(-1,3).max(0).tolist()},open(os.path.join(work,level+'.json'),'w'))
print(level,'model',NT,'baked',n,'light min/median/max',Lr.min().round(3),np.median(Lr).round(3),Lr.max().round(3),'parts',rep)
