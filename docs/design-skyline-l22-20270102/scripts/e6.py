from fx import ed
ed('ext.py',[("[lily(s*.74,1.85,2.3,.0825+.0093*s,PE,GO,GF,.9) for s in(-1,1)]","[at_(-.030*(s<0),lambda:lily(s*.74,1.85,2.3,.0825+.0093*s+.030*(s<0),PE,GO,GF,.9)) for s in(-1,1)]")])
ed('plan.py',[("q(0,0))","q(7,7))")])
