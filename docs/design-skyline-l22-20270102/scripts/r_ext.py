import sys,os;import rlib as R
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'well_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,3.2,8.2),45)
C={'front':((8,2.3,33),(0,10.2,0),44,1),'air':((-20,25,27),(0,8.6,.3),40,1),'porch':((-4.2,1.75,14.0),(.1,4.0,4),60,0),'rear':((20,11,-29),(0,9.8,0),42,1),'dome':((-10,13,17),(0,13.4,0),56,1),'trees':((14.5,1.8,10.5),(6.2,3.5,.8),60,0),'fall':((5.6,1.7,11.2),(2.4,3.6,5.2),58,1)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],((880,1100) if f else (512,640)) if C[3] else ((1120,700) if f else (640,400)),16 if f else 12,0,threads=2)
