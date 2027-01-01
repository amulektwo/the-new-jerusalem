import sys,os;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
k=sys.argv[1];f='final' in sys.argv;src=next((a for a in sys.argv[2:] if a.endswith('.npz')),'front_desktop.npz');sky=os.environ.get('SKY','dusk');R.reset();R.add(*R.load(src),'h');R.ground();getattr(R,sky)();R.point((0,5.0,8.7),60)
C={'front':((-13,2.2,33),(0,8.6,2),50),'air':((-20,29,31),(0,8.4,1.5),42),'porch':((-4.2,1.8,17.0),(.5,5.6,7),60),'side':((15,3.0,23),(0,7.5,3.5),54)}[k]
R.shoot(f"out/ext_{k}{'' if sky=='dusk' else sky}_{src[:-4]}.png",*C[:2],C[2],(1120,700) if f else (640,400),26 if f else 14,0,threads=4)
