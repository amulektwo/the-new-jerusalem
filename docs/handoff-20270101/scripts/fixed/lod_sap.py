# lighter versions: glass and flat stones kept whole, the rest simplified
import sys;sys.path.insert(0,'.')
s=open('lod2.py').read();i=s.index("import sys\ndec(");exec(s[:i].replace("('glass','amber','violet')","('glass','amber','violet','sapphire','sapstone','roof')"))
{'r1':lambda:dec('sapphire_room.npz',R.INT,'sapphire_room_desktop.npz',460000),'r2':lambda:dec('sapphire_room.npz',R.INT,'sapphire_room_tablet.npz',155000),'x1':lambda:dec('sapphire_ext.npz',R.EXT,'sapphire_ext_desktop.npz',350000),'x2':lambda:dec('sapphire_ext.npz',R.EXT,'sapphire_ext_tablet.npz',120000)}[sys.argv[1]]()
