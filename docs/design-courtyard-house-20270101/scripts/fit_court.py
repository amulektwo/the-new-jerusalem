# the 28 Spire sites on the height survey: does anything stand where the new front (8.49 m from the centre) or its round-about would be?
import sys,collections;sys.path.insert(0,'.');from mosaic import *
hs=[h for h in H if h['arch']==3];REACH=9.0;M={'tablet':mosaic('tab'),'desktop':mosaic('desk')}
def at2(m,x,z):
  i=int((x-X0)*4);j=int((z-Z0)*4);return m[j,i] if 0<=j<H_ and 0<=i<W_ else np.nan
def other(x,z,me):
  for q in H:
    if q is me: continue
    c,s=math.cos(q['ry']),math.sin(q['ry']);ex,ez=x-q['x'],z-q['z'];w,p=DIM[q['arch']]
    if abs(ex*c-ez*s)<w*q['sc'][0]/2 and abs(ex*s+ez*c)<p*q['sc'][2]/2: return q['id']
for k,m in M.items():
  clear=[];look=[];blank=0
  for h in hs:
    sx,sz=h['sc'][0],h['sc'][2];f=(math.sin(h['ry'])*sz,math.cos(h['ry'])*sz);r=(math.cos(h['ry'])*sx,-math.sin(h['ry'])*sx);P=[(dx,dz) for dz in np.arange(7.1,15,.25) for dx in np.arange(-3.3,3.31,.6)];g={(dx,dz):at2(m,h['x']+f[0]*dz+r[0]*dx,h['z']+f[1]*dz+r[1]*dx) for dx,dz in P};rows=sorted({p[1] for p in P})
    own=next((z for z in rows if np.nanmean([g[p]>2 for p in P if p[1]==z])<.10),99)
    it=[(round(float(p[1]),2),round(float(g[p]),1)) for p in P if own<=p[1]<=REACH and g[p]>.75];blank+=sum(np.isnan(g[p]) for p in P if p[1]<=REACH)
    oh={other(h['x']+f[0]*dz+r[0]*dx,h['z']+f[1]*dz+r[1]*dx,h) for dx,dz in P if dz<=REACH}-{None};sd={other(h['x']+a*r[0]+b*f[0],h['z']+a*r[1]+b*f[1],h) for a in(-9.1,9.1) for b in np.arange(-7,7.1,1)}-{None}
    (look if it or oh or sd or own==99 else clear).append((h['id'],'own front ends',float(own),'things',len(it),'tallest',max([q[1] for q in it],default=0),'houses in front',sorted(oh),'houses touching the sides',sorted(sd)))
  print(k,'clear',len(clear),'of',len(hs),'| unknown samples',blank,'| own fronts end',sorted(collections.Counter(c[2] for c in clear+look).items()));[print('  ',*l) for l in look]
  # control: a made-up wall across every front must be seen
  c=0
  for h in hs:
    f=(math.sin(h['ry']),math.cos(h['ry']));m2=at2(m,h['x']+f[0]*8.5,h['z']+f[1]*8.5);c+=1 if not np.isnan(m2) else 0
  print('   survey covers the front of',c,'of 20')
