import sys,os;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'spire_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,5.2,8.4),60)
C={'slot':((-3.0,1.8,15.0),(-2.3,5.0,7),16),'front':((-19,2.4,51),(0,14.9,0),53),'air':((-34,40,42),(0,15.0,0),46),'porch':((-3.0,1.8,15.0),(.5,5.3,6),60),'rear':((27,12,-38),(0,15.8,0),52)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 14,0,threads=4)
