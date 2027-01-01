"""Before (kept picture) and after (same camera), side by side, with a map of what changed."""
import cv2, numpy as np, os, sys
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(_HERE))
import paths
S = os.environ.get('NJ_PACKETS_DIR', paths.HANDOFF_DIR)
A = os.environ.get('NJ_AFTER_DIR', paths.out_dir('renders/after')) + os.sep
O = os.environ.get('NJ_COMPARE_OUT', paths.out_dir('pictures')) + os.sep
os.makedirs(O, exist_ok=True)
for n in ['ext_front','ext_air','ext_porch','room_in','room_up','sapx_front','sapx_porch','sapx_air','sap_word','sap_nave']:
    if not os.path.exists(A+n+'.png'): print(n,'NOT RENDERED'); continue
    p4 = os.environ.get('NJ_PACKET4_DIR', os.path.join(S, '04-ARCADE-HOUSE'))
    p5 = os.environ.get('NJ_PACKET5_DIR', os.path.join(S, '05-SAPPHIRE-HALL'))
    b=cv2.imread(os.path.join(p5 if n.startswith('sap') else p4, 'pictures', n+'.png')); a=cv2.imread(A+n+'.png')
    if b.shape!=a.shape: b=cv2.resize(b,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA)
    d=cv2.GaussianBlur(cv2.absdiff(a,b).max(2).astype(np.float32),(0,0),1.5)
    m=(d>28).astype(np.uint8); k,_,st,cen=cv2.connectedComponentsWithStats(m)
    spots=sorted([(int(st[i][4]),int(cen[i][0]),int(cen[i][1]),tuple(int(v) for v in st[i][:4])) for i in range(1,k) if st[i][4]>25],reverse=True)
    vis=(cv2.cvtColor(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR)*0.5).astype(np.uint8); vis[m>0]=(0,255,255)
    def lab(i,t): i=i.copy(); cv2.putText(i,t,(10,28),0,0.8,(0,0,0),4); cv2.putText(i,t,(10,28),0,0.8,(255,255,255),2); return i
    cv2.imwrite(O+n+'_compare.jpg',np.hstack([lab(b,'before (kept)'),lab(a,'after (fixed)'),lab(vis,'what changed')]),[cv2.IMWRITE_JPEG_QUALITY,90])
    cv2.imwrite(O+n+'_after.png',a)
    print(f'{n:11s} size {a.shape[1]}x{a.shape[0]}  mean difference {d.mean():.2f} of 255, pixels changed {100*m.mean():.2f}%  largest spots (area, x, y): {[s[:3] for s in spots[:6]]}')
