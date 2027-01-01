# The Dome House: one plan for outside, room and far model. x across, y up, z to the street. Outside heights from the ground; room floor is FL above it.
import sys,os; S='/tmp/claude-0/s/066766038085/scratchpad/'; sys.path[:0]=[S+'qa/fixed',S+'dome']; sys.dont_write_bytecode=True
from math import *
FL,HX,WT=.42,7.5,.9; IN=HX-WT                       # floor, half width and depth, wall thickness, half room
MAIN=(0,1.35,2.2,6.4); SIDE=[(s*3.0,.62,2.2,4.9) for s in(-1,1)]; ALC=[(s*5.42,.70,2.2,4.2) for s in(-1,1)]; DOOR=(0,1.35,0,3.15)   # centre, half width, sill, spring, room heights
A,YS=4.4,5.6; RING=YS+A                              # arch half span and springing; ring at 10.0
DR=[(k*pi/6,.50,11.45,12.80) for k in range(12)]     # drum windows
RI,DS,DH=4.35,14.0,4.9                               # inner drum radius, dome spring and rise
PC,PR=6.55,2.95                                      # round porch: centre z, column radius
VERSE='The heavens declare the glory of God; and the firmament sheweth his handywork.'   # Psalm 19:1
