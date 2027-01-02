# where it stands: the city's measured heights, the listed plot, and the built footprint (desktop and tablet)
import numpy as np;from PIL import Image,ImageDraw,ImageFont
V=np.load('well_ext_desktop.npz')['V'].astype(float)*[-1,1,-1];CX,CZ=288.,-278.;F=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',19);O=[];S='../survey/l22/'
for k,nm in(('desk','Desktop'),('tab','Tablet')):
    h=np.load(S+'e_'+k+'.npy');x0,z0,s=np.load(S+'e_grid.npy');N=h.shape[0];im=np.full((N,N,3),(246,240,228),np.uint8)
    for lo,hi,c in((.3,.6,(222,213,194)),(.6,15,(176,156,132)),(15,400,(112,98,86))): im[(h>=lo)&(h<hi)]=c
    P=Image.fromarray(im).resize((640,640),0);d=ImageDraw.Draw(P);q=640/(N/s);t=lambda x,z:((x-x0)*q,(z-z0)*q);d.rectangle([*t(264.2,-277.8),*t(284.2,-263.8)],outline=(150,110,30),width=3)
    for x,z in zip(V[::3,0]+CX,V[::3,2]+CZ): a,b=t(x,z);d.rectangle([a-1,b-1,a+1,b+1],fill=(24,120,110))
    d.line([t(CX,CZ-6.9),t(CX,CZ-11)],fill=(24,120,110),width=5);L=lambda x,z,w:d.text(t(x,z),w,fill=(40,32,24),font=F,anchor='mm',stroke_width=3,stroke_fill=(255,252,246))
    L(288,-292,'open street');L(CX,CZ,'L22');k=='desk' and L(275.5,-259,'old structure, 46 m');L(265,-288,'plaza');d.text((12,10),nm,fill=(40,32,24),font=F);O.append(P)
o=Image.new('RGB',(1296,640),(255,255,255));o.paste(O[0],(0,0));o.paste(O[1],(656,0));o.save('out/site_map.jpg',quality=92)
