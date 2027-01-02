exec(open('sitefit.py').read().split("for nm in('tab','desk'):")[0])
M={k:mosaic(k) for k in('tab','desk')};D={k:(nd.distance_transform_edt(~(np.isfinite(m)&(m>.6)))/4) for k,m in M.items()};f0=foot(CX,CZ);J=np.argwhere(f0);o=[]
for dx in np.arange(-6,6.1,.5):
    for dz in np.arange(-6,6.1,.5):
        a=J+[int(dz*4),int(dx*4)];o.append((min(float(D[k][a[:,0],a[:,1]].min()) for k in D),-abs(dx)-abs(dz),dx,dz))
o.sort(reverse=True);print(o[:5],[x for x in o if x[2]==0==x[3]])
