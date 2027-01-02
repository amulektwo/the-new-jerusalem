import sys,os;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'emerald_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,3.9,10.3),60)
C={'front':((-13,2.2,35),(0,9.9,1),62),'air':((-21,31,31),(0,9.4,.5),60),'porch':((-3.6,1.8,18.0),(.3,4.2,9),56),'rear':((23,12,-28),(0,10.0,0),66)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 14,0,threads=4)
