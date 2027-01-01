"""Before (kept picture) and after (same camera), side by side, with a map of what changed."""
import cv2, numpy as np, os
S='.'; A=S+'/qa/renders/after/'; O=S+'/qa/fixed/pictures/'
for n in ['ext_front','ext_air','ext_porch','room_in','room_up','sapx_front','sapx_porch','sapx_air','sap_word','sap_nave']:
    if not os.path.exists(A+n+'.png'): print(n,'NOT RENDERED'); continue
    b=cv2.imread((S+('/packet5' if n.startswith('sap') else '/packet4'))+'/pictures/'+n+'.png'); a=cv2.imread(A+n+'.png')
    if b.shape!=a.shape: b=cv2.resize(b,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA)
    d=cv2.GaussianBlur(cv2.absdiff(a,b).max(2).astype(np.float32),(0,0),1.5)
    m=(d>28).astype(np.uint8); k,_,st,cen=cv2.connectedComponentsWithStats(m)
    spots=sorted([(int(st[i][4]),int(cen[i][0]),int(cen[i][1]),tuple(int(v) for v in st[i][:4])) for i in range(1,k) if st[i][4]>25],reverse=True)
    vis=(cv2.cvtColor(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR)*0.5).astype(np.uint8); vis[m>0]=(0,255,255)
    def lab(i,t): i=i.copy(); cv2.putText(i,t,(10,28),0,0.8,(0,0,0),4); cv2.putText(i,t,(10,28),0,0.8,(255,255,255),2); return i
    cv2.imwrite(O+n+'_compare.jpg',np.hstack([lab(b,'before (kept)'),lab(a,'after (fixed)'),lab(vis,'what changed')]),[cv2.IMWRITE_JPEG_QUALITY,90])
    cv2.imwrite(O+n+'_after.png',a)
    print(f'{n:11s} size {a.shape[1]}x{a.shape[0]}  mean difference {d.mean():.2f} of 255, pixels changed {100*m.mean():.2f}%  largest spots (area, x, y): {[s[:3] for s in spots[:6]]}')
