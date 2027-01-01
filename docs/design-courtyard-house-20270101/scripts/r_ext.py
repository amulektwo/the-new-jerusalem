import sys,os;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'court_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,5.0,8.7),60)
C={'front':((-13,2.2,31),(0,5.6,2),46),'air':((-19,24,27),(0,4.6,.3),42),'porch':((-3.4,1.8,16.0),(.4,4.3,7),56),'rear':((21,11,-24),(0,5.0,0),46)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 14,0,threads=4)
