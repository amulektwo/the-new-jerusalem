import sys,os;import rlib as R
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'pav_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,3.4,7.2),45)
C={'front':((9,2.3,36),(0,10.6,0),46,1),'air':((-23,26,31),(0,9.2,.6),40,1),'porch':((-4.6,1.8,14.2),(.2,4.1,4),62,0),'rear':((22,11,-32),(0,10.4,0),42,1),'tent':((-12,9.5,18),(0,11,0),58,1),'wing':((12.5,1.8,12.5),(6.4,3.9,2.2),60,0)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2],((880,1100) if f else (512,640)) if C[3] else ((1120,700) if f else (640,400)),16 if f else 12,0,threads=2)
