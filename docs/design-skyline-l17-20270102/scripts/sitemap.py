# where it stands: the city's measured heights, the listed plot, and the built footprint (desktop and tablet)
import json,math,numpy as np;from PIL import Image,ImageDraw,ImageFont
V=np.load('lamp_ext_desktop.npz')['V'].astype(float);CX,CZ,Y=-152.8,-445.3,-1.509;F=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',19);O=[]
for k,nm in(('desk','Desktop'),('tab','Tablet')):
    R=json.load(open(f'../survey/{k}.json'));h=np.load(f'../survey/{k}.npy');N=R['N'];x0,z0,hf=R['cx']-R['half'],R['cz']-R['half'],R['half'];im=np.full((N,N,3),(246,240,228),np.uint8)
    for lo,hi,c in((.3,.6,(222,213,194)),(.6,15,(176,156,132)),(15,400,(112,98,86))): im[(h>=lo)&(h<hi)]=c
    S=1.0;P=Image.fromarray(im).resize((640,640),0);d=ImageDraw.Draw(P);q=640/(2*hf);t=lambda x,z:((x-x0)*q,(z-z0)*q);c,s=math.cos(-1.309),math.sin(-1.309);d.polygon([t(-152.8+a*9*c+b*10*s,-448.8-a*9*s+b*10*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],outline=(150,110,30),width=3)
    c,s=math.cos(Y),math.sin(Y);X=CX+V[:,0]*c+V[:,2]*s;Z=CZ-V[:,0]*s+V[:,2]*c
    for x,z in zip(X[::3],Z[::3]): a,b=t(x,z);d.rectangle([a-1,b-1,a+1,b+1],fill=(24,120,72))
    d.line([t(CX+s*11,CZ+c*11),t(CX+s*15,CZ+c*15)],fill=(24,120,72),width=5)
    L=lambda x,z,w:d.text(t(x,z),w,fill=(40,32,24),font=F,anchor='mm',stroke_width=3,stroke_fill=(255,252,246))
    L(-174,-433.5,'round plaza');L(-146,-426,'house');L(-122.5,-441,'house');k=='desk' and L(-140,-466,'old structure');L(CX,CZ-10.5,'L17');d.text((12,10),nm,fill=(40,32,24),font=F);O.append(P)
o=Image.new('RGB',(1296,640),(255,255,255));o.paste(O[0],(0,0));o.paste(O[1],(656,0));o.save('out/site_map.png')
