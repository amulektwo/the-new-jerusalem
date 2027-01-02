# pair.py key device views.. : approved design picture (left) beside the city version (right)
import sys,os
from PIL import Image,ImageDraw
T='/tmp/claude-0/s/723917656569/scratchpad/int/rooms/test/';k,dev,*vs=sys.argv[1:];rows=[]
for v in vs:
    a=[Image.open(f).convert('RGB') for f in (T+f'ref/{k}-{v}.jpg',T+f'shots/{k}-{dev}-{v}.jpg') if os.path.exists(f)]
    for i,im in enumerate(a): im=im.resize((int(im.width*500/im.height),500));ImageDraw.Draw(im).text((8,8),f'{k} {v} '+('approved' if i==0 and len(a)==2 else 'city'),fill=(255,0,255));a[i]=im
    r=Image.new('RGB',(sum(i.width for i in a),500));x=0
    for im in a: r.paste(im,(x,0));x+=im.width
    rows.append(r)
o=Image.new('RGB',(max(r.width for r in rows),500*len(rows)));[o.paste(r,(0,500*i)) for i,r in enumerate(rows)];o.save(T+f'pair-{k}-{dev}.jpg',quality=88);print(o.size)
