from fx import ed
ed('ck.py',[("PN[0]=(PN[0]+1)%17;bz=.0004+.0016*PN[0]","PN[0]=(PN[0]+1)%23;bz=.0004+.0011*PN[0]")])
ed('far.py',[("block(-w,w,y0,y1,-.3,.13,ML,.5,'z-,y-')","block(-w,w,y0,y1,-.3,.13,ML,.5,'z-,y-' if r==RD else 'z-,y-,y+')"),("lathe([(.10,y+2.25),(.16,y+2.9),(0,y+4.05)],4,GO)","lathe([(.10,y+2.25),(.16,y+2.9),(0,y+4.05)],3,GO)")])
ed('ext.py',[("k=q(8,5) if h>2 else 3","k=q(7,5) if h>2 else 3"),("n=q(8,5);w=(2*h-.2)/n;[jewel(-h+.1","n=q(7,5);w=(2*h-.2)/n;[jewel(-h+.1"),("zb=2.62","zb=2.62")])
