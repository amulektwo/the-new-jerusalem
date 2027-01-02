import sys,os;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R;sys.path.insert(0,'.');import mats
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'l18_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();mats.use();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,4.8,9.6),70)
C={'front':((-15,2.0,38),(0,12.2,0),48),'air':((-27,33,36),(0,13.5,0),46),'porch':((-5.2,1.8,18.5),(.3,4.8,6),60),'rear':((29,18,-34),(0,13.5,0),48),'jewels':((-9.6,1.35,11.2),(-4.9,1.05,6.3),52),'distant':((-50,7,84),(0,13,0),32)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,1240) if f else (560,620),26 if f else 14,0,threads=4)
