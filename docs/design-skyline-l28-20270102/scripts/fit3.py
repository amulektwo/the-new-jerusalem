src=open('fit_sites.py').read().split("for id in(")[0].replace("m>.6)","m>.33)");exec(src)
for W,Dp in((20,14),(18,14),(16,16),(16,14),(15,15),(14,14)):
    o=[]
    for ry in (2.88,2.88-math.pi/2,2.88+math.pi/2,2.88+math.pi,math.pi,0,math.pi/2,-math.pi/2):
        for dx in np.arange(-9,9.1,.5):
            for dz in np.arange(-9,9.1,.5):
                t=test(-140.2+dx,-57.2+dz,W,Dp,ry)
                if t and all(v[0]==0 for v in t.values()): o.append((min(v[1] for v in t.values()),round(-140.2+dx,1),round(-57.2+dz,1),round(ry,3)))
    o.sort(reverse=True);print(W,Dp,len(o),[tuple(float(v) for v in x) for x in o[:3]])
