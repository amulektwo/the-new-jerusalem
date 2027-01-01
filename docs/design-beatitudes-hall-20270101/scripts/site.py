from mosaic import *
import json
D,T=mosaic('desk'),mosaic('tab')
for n,m in(('desktop',D),('tablet',T)):
    for r in(7,8):
        i0,i1=int((-50-r-X0)*4),int((-50+r-X0)*4);j0,j1=int((-304-r-Z0)*4),int((-304+r-Z0)*4);g=m[j0:j1,i0:i1];print(n,2*r,'m square',np.round(np.nanpercentile(g,[0,2,50,98,100]),2),'>0.6:',f'{np.nanmean(g>.6):.1%}','empty',f'{np.mean(~np.isfinite(g)):.0%}')
    g=m[int((-334-Z0)*4):int((-274-Z0)*4):8,int((-80-X0)*4):int((-20-X0)*4):8];print(n,'60 m map, 2 m cells, top = -z');[print(''.join('~' if not np.isfinite(v) else '.' if v<.12 else '-' if v<.35 else '=' if v<.62 else '+' if v<3 else '#' for v in r)) for r in g]
print([(h['id'],round(h['x'],1),round(h['z'],1),round(h['ry'],2)) for h in H if abs(h['x']+50)<28 and abs(h['z']+304)<28])
