# the cameras of the design pictures, read from each building's own script with the drawing parts switched off -> rooms/test/views.json
import os,re,sys,json,types,math
ROOT='/tmp/claude-0/s/723917656569/scratchpad/int';out={}
class Any:
    def __getattr__(s,n): return Any()
    def __call__(s,*a,**k): return Any()
    def __iter__(s): return iter(())
    def __setattr__(s,n,v): pass
    def __setitem__(s,n,v): pass
    def __getitem__(s,n): return Any()
    def __add__(s,o): return Any()
    def __radd__(s,o): return []
for b in json.load(open(ROOT+'/registry.json'))['buildings']:
    k=b['key'];f=f"{ROOT}/src/{k}/scripts/{'r.py' if k=='l20' else 'r_room.py'}";t=open(f).read()
    if k=='l20': seg=t[t.index('ROOM='):].split('\n')[0]
    else: seg='\n'.join(l for l in t.split('\n') if re.match(r'^C ?= ?\{',l) or l.startswith('for n_,a in'))
    names=re.findall(r"'(\w+)': ?\(\(",seg)+(['v0','v1','v2','v3'] if k=='l18' else []);out[k]={}
    for v in names:
        cap={};R=Any();object.__setattr__(R,'shoot',lambda p,e,l,fov,*a,**q:cap.update(e=list(e),l=list(l),f=fov))
        M={'rlib':R,'mats':Any(),'bpy':Any(),'studio':types.SimpleNamespace(R=R,nk=Any())};old={m:sys.modules.get(m) for m in M};sys.modules.update(M);av=sys.argv
        sys.argv=['r','room',v,'m','night','o','9','9','9'] if k=='l20' else ['r',v,'m.npz','o.png','1','8'];
        try: exec(compile(t,f,'exec'),{'__file__':f,'__name__':'x'})
        except Exception as e: print(k,v,repr(e)[:90])
        sys.argv=av
        for m,o in old.items():
            if o is None: del sys.modules[m]
            else: sys.modules[m]=o
        if cap: out[k][v]=cap
    print(k,list(out[k]))
json.dump(out,open(ROOT+'/rooms/test/views.json','w'))
