import sys,os,numpy as np,collections,re
_HERE = os.path.dirname(os.path.abspath(__file__)); _SCRIPTS = os.path.dirname(_HERE)
sys.path[:0] = [os.path.join(_SCRIPTS, 'check'), _SCRIPTS]
import npzlib, paths
for arg in sys.argv[1:]:
    n=arg[:-4] if arg.endswith('.npz') else arg
    sub='arcade' if 'arcade' in os.path.basename(n) else ('sapphire' if 'sapphire' in os.path.basename(n) else '')
    npz=n+'.npz' if os.path.exists(n+'.npz') else paths.find_input(os.path.basename(n)+'.npz', sub)
    V,faces,M=npzlib.load(npz); g=np.load(npz[:-4]+'.tags.npz'); names=g['names']; lab=g['lab']
    cats={'window':r'(^|<)window:','harp':r'(^|<)harp:','chandelier':r'chandelier:','stand (great Bible furniture lines)':r'furniture:(13[0-9]|14[0-9])|oct_:|flat_leaf','arch_window':r'arch_window:|(^|<)lit:','bench':r'bench:','column/capital':r'capital:|column:','coffer':r'coffer:'}
    c=collections.Counter(); tot=0
    nm=[str(x) for x in names]
    for f in faces:
        t=len(f)-2; tot+=t; s=nm[lab[f[0]]]
        for k,p in cats.items():
            if re.search(p,s): c[k]+=t
    print(n,'total',tot,dict(c))
