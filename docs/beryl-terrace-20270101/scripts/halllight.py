# Light and cameras for the Hall of Waters
from look import *
VIEWS = dict(enter=((.12,2.05,3.35), (-.05,3.75,-4), 96), up=((.5,1.5,2.3), (-.1,9.4,-.9), 96), word=((.72,2.15,-.30), (-.10,2.35,-4.6), 70), verse=((.0,2.25,-1.05), (0,2.95,-4.6), 52), side=((-6.0,2.1,1.5), (3.2,3.2,-1.6), 80), phone=((.15,2.05,4.1), (0,4.9,-4), 50), pool=((-2.6,2.25,2.05), (1.4,2.3,-2.8), 84), ring=((.1,2.0,2.45), (0,5.7,-3.2), 78))
def light():
    R.sky([(0,(.30,.28,.26)),(.5,(.50,.46,.42)),(1,(.34,.38,.52))], .3)
    l = bpy.data.lights.new('eye', 'SPOT'); l.energy = 2600; l.color = (.80,1,.92); l.spot_size = math.radians(34); l.spot_blend = .7; l.shadow_soft_size = .4; o = bpy.data.objects.new('eye', l); o.location = R.T((0, 9.78, 0)); bpy.context.scene.collection.objects.link(o)
    for a in np.arange(12) * pi / 6: p = IN2.frame(a, np.float64(-.35))[0]; R.point((p[0], 8.9, p[1]), 17, (1,.80,.55), .15); p = Oval(CA, CB).frame(a + .26, np.float64(1.0))[0]; R.point((p[0], 4.15, p[1]), 15, (1,.76,.48), .15)
    for t, hw, a, b in WIN1: p = IN1.frame(t, np.float64(-.3))[0]; q = IN1.frame(t, np.float64(-3))[0]; R.area((p[0], 2.6, p[1]), (q[0], 1.0, q[1]), 30, (1.1, 1.9), (1,.86,.62))
    for t, hw, a, b in WIN2: p = IN2.frame(t, np.float64(-.25))[0]; R.area((p[0], 7.6, p[1]), (-p[0] * .3, 2.0, -p[1]), 32, (.9, 1.8), (1,.86,.64))
    R.area((0, 4.7, 3.6), (0, 2.2, -4), 60, (2.4, 1.0), (1,.88,.68)); R.area((0, 4.6, -2.9), (0, 2.6, -4.6), 42, (2.6, .5), (1,.90,.72)); R.point((0, 1.2, PZ_), 10, (.55,1,.85), .2)
PZ_ = .56
