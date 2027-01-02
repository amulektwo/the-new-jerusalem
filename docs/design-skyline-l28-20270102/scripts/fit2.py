src=open('fit_sites.py').read().split("for id in(")[0].replace("m>.6)","m>.33)");exec(src);TAKEN+=[(-245.8,-305.3,11)]
TAKEN+=[(L[k]['x'],L[k]['z'],max(L[k]['W'],L[k]['D'])*.62) for k in('L13','L17','L20')]
for id in('L15','L16','L18','L19','L21','L22','L26','L27','L28','L29','L30','L31','L32'):
    s=L[id];o=[]
    for k in(1,.9,.8):
        for dx in range(-7,8):
            for dz in range(-7,8):
                W=s['W']*k;Dp=s['D']*k;t=test(s['x']+dx,s['z']+dz,W,Dp,s['ry'])
                if t and all(v[0]==0 for v in t.values()) and all(math.hypot(s['x']+dx-p,s['z']+dz-q)>r+max(W,Dp)/2 for p,q,r in TAKEN): o.append((k,round(min(v[1] for v in t.values()),2),dx,dz))
        if o: break
    o.sort(key=lambda a:(-min(a[1],2),a[2]**2+a[3]**2));print(id,s['x'],s['z'],s['W'],'x',s['D'],'ry',s['ry'],'clear spots',len(o),o[:3])
