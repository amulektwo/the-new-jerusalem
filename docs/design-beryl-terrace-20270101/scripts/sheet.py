import sys
from PIL import Image, ImageOps
o,c,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);f=sys.argv[5:]
W=Image.new('RGB',(c*w,-(-len(f)//c)*h),'white')
for i,x in enumerate(f): W.paste(ImageOps.contain(Image.open(x).convert('RGB'),(w-4,h-4)),((i%c)*w,i//c*h))
W.save(o,quality=92)
