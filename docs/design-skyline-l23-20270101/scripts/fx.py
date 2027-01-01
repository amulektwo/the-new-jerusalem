def ed(f,L):
    s=open(f).read()
    for a,b,*n in L:
        assert s.count(a)==(n[0] if n else 1),(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(f,'w').write(s)
