# KJV fix for the six Pilgrimage captions. Usage: fix_kjv_tour.py <folder with index.html and src/> ; writes new hashed files, changes the entry line in index.html.
import hashlib,json,os,re,sys
D=sys.argv[1];S=os.path.join(D,'src');P=[
("Before the throne there was a sea of glass, like crystal. (Revelation 4:6)","And before the throne there was a sea of glass like unto crystal (Revelation 4:6)"),
("The twelve gates were twelve pearls; each gate was made of a single pearl. (Revelation 21:21)","And the twelve gates were twelve pearls; every several gate was of one pearl (Revelation 21:21)"),
("The street of the city was pure gold, like transparent glass. (Revelation 21:21)","and the street of the city was pure gold, as it were transparent glass. (Revelation 21:21)"),
("He showed me a pure river of water of life, clear as crystal. (Revelation 22:1)","And he shewed me a pure river of water of life, clear as crystal (Revelation 22:1)"),
("On either side of the river was the tree of life, bearing twelve manner of fruits. (Revelation 22:2)","on either side of the river, was there the tree of life, which bare twelve manner of fruits (Revelation 22:2)"),
("The glory of God illuminated it, and the Lamb is its light. (Revelation 21:23)","for the glory of God did lighten it, and the Lamb is the light thereof. (Revelation 21:23)")]
K=json.load(open(sys.argv[2]));rev=next(b for b in K if b['name']=='Revelation')['chapters']
for _,n in P:
    q,c,v=re.fullmatch(r'(.*) \(Revelation (\d+):(\d+)\)',n).groups();t=re.sub(r'[{}]','',rev[int(c)-1][int(v)-1]);assert q in t,('not KJV',q,t)
h=lambda s:hashlib.sha256(s.encode()).hexdigest()[:8];ix=open(os.path.join(D,'index.html')).read();m=re.search(r'src/main\.([0-9a-f]{8})\.js',ix);main=open(f'{S}/main.{m[1]}.js').read();T=re.search(r"from '\./(tours\.[0-9a-f]{8}\.js)'",main)[1];t=open(f'{S}/{T}').read()
for a,b in P: assert t.count(a)==1,(t.count(a),a);t=t.replace(a,b)
nt=f'tours.{h(t)}.js';open(f'{S}/{nt}','w').write(t);assert main.count(T)==1;main=main.replace(T,nt);nm=f'main.{h(main)}.js';open(f'{S}/{nm}','w').write(main);assert ix.count(f'main.{m[1]}.js')>=1;n=ix.count(f'main.{m[1]}.js');open(os.path.join(D,'index.html'),'w').write(ix.replace(f'main.{m[1]}.js',nm));print('tours',T,'->',nt,'| entry main.'+m[1]+'.js ->',nm,'| entry mentions in index.html',n)
