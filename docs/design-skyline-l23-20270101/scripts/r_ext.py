import sys,os;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
k=sys.argv[1];src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'sky23_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,5.5,10.6),90);R.point((0,24.5,1.6),60)
C={'front':((-22,2.2,50),(0,15,0),46),'air':((-36,40,46),(0,12,-1),42),'porch':((-5,1.8,24),(.4,6.5,7),56),'distant':((-62,7,96),(0,15,0),36),'rear':((38,22,-44),(0,13,0),44)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,1240) if "final" in sys.argv else (560,620),26 if "final" in sys.argv else 14,0,threads=4)
