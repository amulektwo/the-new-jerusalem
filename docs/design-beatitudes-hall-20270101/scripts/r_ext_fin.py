import sys,os;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'beatitudes_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,3.9,8.6),60)
C={'front':((-12,2.2,29.5),(0,8.3,1),55),'air':((-20,30,28),(0,8.6,.5),45),'porch':((-2.6,1.8,13.6),(.3,4,6),60),'rear':((24.5,11.5,-30),(0,8.6,0),50),'phone':((-8.5,1.9,30),(0,9.0,0),34)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],((780,1400) if k=='phone' else (1180,820) if 'tablet' in src else (1280,800)) if f else (640,400),26 if f else 14,0,threads=1)
