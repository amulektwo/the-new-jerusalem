import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/qa/fixed'];import rlib as R
src,out,fz=sys.argv[1],sys.argv[2],float(sys.argv[3]);s=-1 if 0 else 1;R.reset();R.add(*R.load(src),'h');R.ground();R.dusk();R.point((0,4.5,fz+4),60)
R.shoot(out,(-2.2,3.0,fz+12.5),(0,2.9,fz-2),44,(1120,700),22,0,threads=2)
