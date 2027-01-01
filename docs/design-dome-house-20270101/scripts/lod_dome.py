import sys;sys.path[:0]=['/tmp/claude-0/s/066766038085/scratchpad/arcade'];import os
s=open('/tmp/claude-0/s/066766038085/scratchpad/arcade/lod2.py').read();i=s.index("import sys\ndec(");exec(s[:i].replace("('glass','amber','violet')","('glass','amber','violet','lapis','jade','paper')"))
k=sys.argv[1];{'x1':lambda:dec('dome_ext.npz',R.EXT,'dome_ext_desktop.npz',120000),'x2':lambda:dec('dome_ext.npz',R.EXT,'dome_ext_tablet.npz',45000),'r1':lambda:dec('dome_room.npz',R.INT,'dome_room_desktop.npz',240000),'r2':lambda:dec('dome_room.npz',R.INT,'dome_room_tablet.npz',95000)}[k]()
