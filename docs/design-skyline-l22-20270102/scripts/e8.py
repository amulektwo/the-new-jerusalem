# keep only full-size pictures on the page; say which were not made
import os,re
from PIL import Image
ok=set()
for f in os.listdir('out'):
    if f.endswith('.png') and f[:4] in('ext_','room'):
        try: a=Image.open('out/'+f);a.load()
        except Exception: continue
        if max(a.size)>=1100: ok.add(f[:-4])
s=open('make_page.py').read();all_=set(re.findall(r"\('((?:ext|room)_\w+)'",s));miss=sorted(all_-ok)
s=s.replace("duo=lambda *L:'<div class=duo>'+''.join(img(f,c,760) for f,c in L)+'</div>'","OKP="+repr(sorted(ok))+"\nimg_=img\nimg=lambda f,c,w=1120:img_(f,c,w) if f in OKP or '.' in f else ''\nduo=lambda *L:(lambda x:'<div class=duo>'+x+'</div>' if x else '')(''.join(img(f,c,760) for f,c in L))")
s=s.replace("PICS=[f for f in os.listdir(D) if f.endswith('.png') and f[:4] in('ext_','room')]","PICS=OKP_=[f+'.png' for f in "+repr(sorted(ok))+"]")
if miss: s=s.replace("## Limitations\n- The water is shaped","## Limitations\n- Not made, because Jason said to wrap up without the last pictures: "+', '.join(miss)+".\n- The water is shaped",1)
open('make_page.py','w').write(s);open('out/ok.txt','w').write('\n'.join(sorted(ok)));print('ready',sorted(ok));print('missing',miss)
