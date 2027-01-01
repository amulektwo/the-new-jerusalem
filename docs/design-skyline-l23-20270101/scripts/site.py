import sys;sys.dont_write_bytecode=True;sys.path.insert(0,'.');from mosaic import *
cx,cz=139.8,-22.8
for k in('tab','desk'):
    m=mosaic(k);g=lambda x0,x1,z0,z1:m[int((z0-Z0)*4):int((z1-Z0)*4),int((x0-X0)*4):int((x1-X0)*4)]
    p=g(cx-14,cx+14,cz-11,cz+11);print(k,'plot heights 2/50/98/max',np.round(np.nanpercentile(p,[2,50,98,100]),2),'>0.62:',round(float(np.mean(p>.62)),3),'nan',round(float(np.mean(~np.isfinite(p))),3))
    q=g(cx-36,cx+36,cz-36,cz+36)[::12,::12];print('3m grid, rows z from',cz-36);[print(' '.join(f'{v:4.1f}' for v in r)) for r in q]
for h in H:
    if abs(h['x']-cx)<45 and abs(h['z']-cz)<45: print(h['id'],h['arch'],round(h['x'],1),round(h['z'],1),'ry',round(h['ry'],2),h['sc'])
