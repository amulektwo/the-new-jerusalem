import sys,os;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
k=sys.argv[1];q='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'dome_ext.npz');sky=os.environ.get('SKY','dusk')
R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,6.6,7.6),120)
C={'front':((-18,2.2,43),(0,11.3,2),47),'air':((-30,36,38),(0,9.5,0),40),'porch':((-3.4,1.8,15.2),(.7,5.4,7),62),'rear':((25,14,-27),(0,9,0),44)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}{'' if src=='dome_ext.npz' else '_'+src[:-4]}.png",*C[:2],C[2],(1120,630) if q else (640,360),26 if q else 14,0,threads=4)
