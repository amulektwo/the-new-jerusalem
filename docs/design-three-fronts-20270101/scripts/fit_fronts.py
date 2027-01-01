# the 26 Arcade House sites with a peristyle, vault or pavilion front, each at its own scale
import sys;sys.path.insert(0,'.');from mosaic import *
W={'peristyle':7.7,'vault':4.1,'pavilion':3.8};R={'peristyle':8.47,'vault':8.80,'pavilion':8.80};M={'tablet':mosaic('tab'),'desktop':mosaic('desk')}
def at2(m,x,z): i=int((x-X0)*4);j=int((z-Z0)*4);return m[j,i] if 0<=j<H_ and 0<=i<W_ else np.nan
def other(x,z,me):
  for q in H:
    if q is me: continue
    c,s=math.cos(q['ry']),math.sin(q['ry']);ex,ez=x-q['x'],z-q['z'];w,p=DIM[q['arch']]
    if abs(ex*c-ez*s)<w*q['sc'][0]/2 and abs(ex*s+ez*c)<p*q['sc'][2]/2: return q['id']
for st in W:
  hs=[h for h in H if h['arch']==0 and h['style']==st]
  for k,m in M.items():
    clear=0;look=[]
    for h in hs:
      sx,sz=h['sc'][0],h['sc'][2];f=(math.sin(h['ry'])*sz,math.cos(h['ry'])*sz);r=(math.cos(h['ry'])*sx,-math.sin(h['ry'])*sx);DX=np.arange(-W[st],W[st]+.01,.55);DZ=np.arange(5.5,14,.25);g={(a,b):at2(m,h['x']+f[0]*b+r[0]*a,h['z']+f[1]*b+r[1]*a) for a in DX for b in DZ}
      own=next((b for b in DZ if np.nanmean([g[a,b]>2 for a in DX])<.10),99);it=[(round(float(a),1),round(float(b),1),round(float(g[a,b]),1)) for a in DX for b in DZ if own<=b<=R[st]+.25 and g[a,b]>.75];oh={other(h['x']+f[0]*b+r[0]*a,h['z']+f[1]*b+r[1]*a,h) for a in DX for b in DZ if b<=R[st]+.25}-{None}
      if it or oh or own==99: look.append((h['id'],'own front ends',float(own),'things',len(it),'tallest',max([q[2] for q in it],default=0),'houses',sorted(oh)))
      else: clear+=1
    print(st,k,'clear',clear,'of',len(hs));[print('   ',*l) for l in look]
