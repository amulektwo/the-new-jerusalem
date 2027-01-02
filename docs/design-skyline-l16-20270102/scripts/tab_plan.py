"""The House of the Tabernacle (skyline landmark L16, working name): one plan for the outside, the room and the far model.
x across, z toward the street, y up. Outside heights from the paving; room heights from the finished floor, FL above it."""
from math import *
FL = .60                                     # floor: four steps of 15 cm
SHIFT = (-4.4, 0.)                           # middle of the tent, measured from the middle of the plot
SX = ZF = ZB = 6.90; IX = IF = IB = 6.40     # walls, outside and inside face
ED = 8.60                                    # reach of the great roof, middle of each side
WT = 8.95                                    # top of the walls
RT, YT = 4.90, 14.30                         # where the great roof meets the drum
def reach(a, k=0.): return (ED + k) / (abs(cos(a)) ** 5 + abs(sin(a)) ** 5) ** .2
def edge(a): return 8.35 + .95 * sin(2 * a) ** 2          # height of its edge: lifted at the corners, hanging between
def low(r, a, k=0.): u = max(0., (r - RT) / (reach(a) - RT)); return edge(a) + (YT - edge(a)) * max(0., 1 - u) ** 2.1 - k
R2, R3, Y2, Y3 = 6.05, .55, 16.75, 28.2      # the high roof: edge, neck, height of edge and neck
def high(r, k=0.): u = min(1., max(0., (r - R3) / (R2 - R3))); return Y2 + (Y3 - Y2) * (1 - u) ** 2.25 - k
DR, DI = 5.00, 4.60                          # twelve-sided drum, outside and inside
DW = (.52, 14.62, 15.62)                     # its windows: half width, sill, spring
NG = 24                                      # lengths of cloth in each roof
DOOR = (0., 1.10, 0., 2.85); FW = (.85, 1.30, 4.15); FX = (4.25,)
POLES = [(s * 3.05, 7.75) for s in (-1, 1)]  # two on every side, one at every corner: twelve
CORNER = 7.30
OPENINGS = [('door', 0., (ZF, IF), *DOOR)] + [('front window', 0., (ZF, IF), s * 4.25, *FW) for s in (-1, 1)] + [('side window', a, (SX, IX), x, *FW) for a in (pi / 2, pi, -pi / 2) for x in (-4.25, 0., 4.25)]
VERSE = 'Behold, the tabernacle of God is with men, and he will dwell with them, and they shall be his people, and God himself shall be with them, and be their God.'   # Revelation 21:3, from "Behold" to the end
HOOP = (4.62, 7.05, 1.05)                    # the ring of scripture: inside radius, underside, height
LET = .50                                    # size of its letters
ROUTES_OUT = {'street to the first step': [(0, .02, 10.9), (0, .02, 10.04)], 'up the steps': [(0, .17, 10.02), (0, .63, 9.17)], 'terrace to the front door': [(0, FL + .02, 9.1), (0, FL + .02, 7.4)], 'through the curtains, left side': [(-.62, FL + .02, 8.9), (-.62, FL + .02, 7.5)], 'through the curtains, right side': [(.62, FL + .02, 8.9), (.62, FL + .02, 7.5)]}
ROUTES_ROOM = {'door to the palm of lights': [(0, 0, 5.75), (0, 0, 2.9)], 'round the palm': [(2.9 * sin(a * pi / 8), 0, 2.9 * cos(a * pi / 8)) for a in range(17)], 'to the right wall': [(2.9, 0, 0), (4.9, 0, 0)], 'to the left wall': [(-2.9, 0, 0), (-4.9, 0, 0)]}
