import re,sys,collections
for m in sys.argv[1:]:
    G=collections.defaultdict(lambda:[0,0.,''])
    for l in open(f'out/pl_{m}.txt'):
        r=re.search(r'([\d.]+) cm2 at \[(.*?)\] facing \[(.*?)\] (\S+) pairs',l)
        if r: p=[float(v) for v in r[2].split(',')];n=[abs(float(v)) for v in r[3].split(',')];k=(round(p[1],1),round(n[1],1),','.join(sorted(set(r[4].split(',')))));g=G[k];g[0]+=1;g[1]+=float(r[1]);g[2]=r[2]+' n '+r[3]
    print('--',m);[print('  ',f'{v[1]:8.1f} cm2 x{v[0]} y={k[0]} ny={k[1]} {k[2]} e.g. {v[2]}') for k,v in sorted(G.items(),key=lambda x:-x[1][1])[:16]]
