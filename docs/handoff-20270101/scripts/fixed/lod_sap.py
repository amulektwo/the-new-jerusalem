# lighter versions: glass and flat stones kept whole, the rest simplified
import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]
import paths
s=open(os.path.join(_HERE,'lod2.py')).read();i=s.index("def _sub(");exec(s[:i].replace("('glass','amber','violet')","('glass','amber','violet','sapphire','sapstone','roof')"))
{'r1':lambda:dec(paths.find_input('sapphire_room.npz','sapphire'),R.INT,paths.out_path('sapphire_room_desktop.npz','sapphire'),460000),
 'r2':lambda:dec(paths.find_input('sapphire_room.npz','sapphire'),R.INT,paths.out_path('sapphire_room_tablet.npz','sapphire'),155000),
 'x1':lambda:dec(paths.find_input('sapphire_ext.npz','sapphire'),R.EXT,paths.out_path('sapphire_ext_desktop.npz','sapphire'),350000),
 'x2':lambda:dec(paths.find_input('sapphire_ext.npz','sapphire'),R.EXT,paths.out_path('sapphire_ext_tablet.npz','sapphire'),120000)}[sys.argv[1]]()
