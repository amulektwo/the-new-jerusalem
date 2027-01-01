import sys,numpy as np,collections,re
sys.path.insert(0,'./qa'); import npzlib
for n in sys.argv[1:]:
    V,faces,M=npzlib.load(n+'.npz'); g=np.load(n+'.tags.npz'); names=g['names']; lab=g['lab']
    cats={'window':r'(^|<)window:','harp':r'(^|<)harp:','chandelier':r'chandelier:','stand (great Bible furniture lines)':r'furniture:(13[0-9]|14[0-9])|oct_:|flat_leaf','arch_window':r'arch_window:|(^|<)lit:','bench':r'bench:','column/capital':r'capital:|column:','coffer':r'coffer:'}
    c=collections.Counter(); tot=0
    nm=[str(x) for x in names]
    for f in faces:
        t=len(f)-2; tot+=t; s=nm[lab[f[0]]]
        for k,p in cats.items():
            if re.search(p,s): c[k]+=t
    print(n,'total',tot,dict(c))
