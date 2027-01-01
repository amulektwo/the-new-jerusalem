import sys,os;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'beatitudes_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,3.9,8.6),60)
C={'front':((-11,2.2,27),(0,8.6,1),50),'air':((-17,26,24),(0,8,.5),42),'porch':((-2.6,1.8,13.6),(.3,4,6),60),'rear':((23,12,-28),(0,8.6,0),46)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 14,0,threads=2)
