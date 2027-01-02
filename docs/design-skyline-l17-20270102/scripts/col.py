import sys,numpy as np
from PIL import Image
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('HSV'),float);h=a[...,0]*360/255;s=a[...,1]/255;v=a[...,2]/255;c=(s>.25)&(v>.12);m=lambda lo,hi:((h>=lo)&(h<hi)&c).mean();print(f,f'blue/violet 200-310: {m(200,310):.1%} warm 15-60: {m(15,60):.1%} green 60-170: {m(60,170):.1%} red (hue 345-10, strong): {(((h>=345)|(h<10))&(s>.45)&(v>.25)).mean():.2%}')
