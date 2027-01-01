# Does the Emerald Gardens footprint fit at its site on the height survey? Run with system python3 (needs nb/mosaic.py).
import sys,os,math
import numpy as np
NB='/tmp/claude-0/s/066766038085/scratchpad/nb';sys.path.insert(0,NB);os.chdir(NB);sys.dont_write_bytecode=True
from mosaic import *
CX,CZ,R,EW,EL,TALL=-142.,-235.,9.75,5.2,11.8,.6          # front toward -z
def fit(m,cx,cz):
    i0,i1=int((cx-40-X0)*4),int((cx+40-X0)*4);j0,j1=int((cz-50-Z0)*4),int((cz+30-Z0)*4);g=m[j0:j1,i0:i1]
    jj,ii=np.mgrid[j0:j1,i0:i1];dx=X0+(ii+.5)/4-cx;dz=Z0+(jj+.5)/4-cz
    dc=np.maximum(np.hypot(dx,dz)-R,0)
    de=np.hypot(np.maximum(abs(dx)-EW/2,0),np.maximum(np.maximum(-EL-dz,dz),0));d=np.minimum(dc,de)
    tall=np.nan_to_num(g,nan=-99)>TALL;inside=d==0
    return g,dx,dz,d,tall,inside
for k,name in(('tab','tablet'),('desk','desktop')):
    m=mosaic(k);g,dx,dz,d,tall,inside=fit(m,CX,CZ);hit=tall&inside
    print(f'{name}: footprint cells {inside.sum()} (0.25 m) | unknown {np.isnan(g[inside]).sum()} | ground 2/50/98 % {np.round(np.nanpercentile(g[inside],[2,50,98]),2)} max {np.nanmax(g[inside]):.2f} | taller than {TALL} m inside: {hit.sum()} cells'+(f', max {g[hit].max():.2f} at x {CX+dx[hit].mean():.1f} z {CZ+dz[hit].mean():.1f}' if hit.any() else ''))
    o=tall&~inside
    if o.any():
        i=np.where(o,d,1e9).argmin();i=np.unravel_index(i,d.shape);print(f'   smallest gap to anything taller than {TALL} m: {d[i]:.2f} m at x {CX+dx[i]:.1f} z {CZ+dz[i]:.1f} height {g[i]:.2f}')
    # open width in front of the entrance, row by row going away (-z)
    col=int(np.argmin(abs(dx[0])));W=[]
    for s in np.arange(EL,40.01,.25):
        j=int(np.argmin(abs(dz[:,0]+s)));row=tall[j]
        if row[col]: W.append((s,0.));continue
        a=col
        while a>0 and not row[a-1]: a-=1
        b=col
        while b<len(row)-1 and not row[b+1]: b+=1
        W.append((s,(b-a+1)/4))
    print('   open width on the centre line by distance from the centre (m):',', '.join(f'{s:.1f}:{w:.1f}' for s,w in W if abs((s-EL)%2)<.01))
    n=next((s for s,w in W if w==0),None);print(f'   centre line first blocked: {"not within 40 m" if n is None else f"{n:.1f} m from centre"} | narrowest open width up to there {min((w for s,w in W if n is None or s<n),default=0):.2f} m')
    for ddx,ddz in((12,0),(-12,0),(0,12),(0,-12)):
        *_,t,ins=fit(m,CX+ddx,CZ+ddz);print(f'   control, centre shifted ({ddx},{ddz}): {(t&ins).sum()} tall cells inside')
print('houses near (gap from centre to house rectangle, m):')
near=[]
for q in H:
    c,s=math.cos(q['ry']),math.sin(q['ry']);ex,ez=CX-q['x'],CZ-q['z'];w,p=DIM[q['arch']];lx=ex*c-ez*s;lz=ex*s+ez*c
    near.append((math.hypot(max(abs(lx)-w*q['sc'][0]/2,0),max(abs(lz)-p*q['sc'][2]/2,0)),q['id']))
print('  ',[(i,round(float(a),1)) for a,i in sorted(near)[:4]])
for k,name in(('tab','tablet'),('desk','desktop')):
    m=mosaic(k);j=int((CZ-23.8-Z0)*4);i=int((CX-X0)*4);print(name,'height at 23.8 m in front (centre line, x -8..8 step 4):',[round(float(m[j,i+a*4]),2) for a in(-8,-4,0,4,8)])
# the built outside mesh itself (turned so that its front faces -z), cell by cell on the same survey
HERE='/tmp/claude-0/s/066766038085/scratchpad/emerald/'
for k,name in(('tab','tablet'),('desk','desktop')):
    m=mosaic(k);v=np.load(HERE+f'emerald_ext_{name}.npz')['V'];r=np.hypot(v[:,0],v[:,2])
    porch=(abs(v[:,0])<=EW/2)&(v[:,2]>0)&(v[:,2]<=EL);out=v[(r>R)&~porch]
    c=np.unique(np.c_[((CX-v[:,0]-X0)*4).astype(int),((CZ-v[:,2]-Z0)*4).astype(int)],axis=0)
    tall=m[c[:,1],c[:,0]]>TALL
    jj,ii=np.nonzero(np.nan_to_num(m,nan=-99)>TALL);wx=X0+(ii+.5)/4;wz=Z0+(jj+.5)/4;s=(abs(wx-CX)<25)&(abs(wz-CZ)<25);T_=np.c_[wx[s],wz[s]]
    P_=np.c_[X0+(c[:,0]+.5)/4,Z0+(c[:,1]+.5)/4];gap=min(np.hypot(*(T_-p).T).min() for p in P_)
    print(f'built mesh {name}: max radius {r.max():.2f} m, reaches front {v[:,2].max():.2f} m; vertices outside stated footprint {len(out)} (to radius {np.hypot(out[:,0],out[:,2]).max():.2f}); mesh cells on tall things {tall.sum()} of {len(c)}; smallest gap mesh to tall thing {gap:.2f} m')
