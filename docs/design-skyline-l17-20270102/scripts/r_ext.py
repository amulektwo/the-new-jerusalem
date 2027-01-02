import sys,os;import rlib as R
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'lamp_ext_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,3.9,10.6),60)
C={'front':((14,2.2,42),(0,15.6,1),50),'air':((-31,37,43),(0,15.6,.5),40),'porch':((-3.4,1.8,17.4),(.3,4.6,6),60),'rear':((33,16,-40),(0,16,0),46),'lamp':((-10,23,19),(0,24.5,0),56),'path':((-9.5,9.6,10.5),(0,13.5,0),62)}[k]
p='portrait' if k in('front','rear','air') else '';res=((880,1100) if f else (512,640)) if p else ((1120,700) if f else (640,400))
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if 'desktop' in src else '_'+src[:-4]}.png",*C[:2],C[2] if not p else {'front':44,'rear':40,'air':38}[k],res,26 if f else 12,0,threads=2)
