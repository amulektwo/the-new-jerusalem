# deep cut-jewel stone and living leaf, for the design pictures. The pale shared "gem" is not used here.
import rlib as R
DEEP=[(.012,.115,.045),(.004,.018,.30),(.055,.12,.24),(.0,.17,.055),(.20,.045,.012),(.27,.004,.010),(.24,.20,.006),(.0,.17,.19),(.52,.20,.006),(.06,.25,.016),(.42,.075,.004),(.10,.008,.24),(.0,.10,.04),(.004,.02,.26),(.45,.17,.01),(.09,.01,.2)]
def leafy():
    m,nt,b,N,L=R._mat('leaf');a=N.new('ShaderNodeAttribute');a.attribute_name='tone';r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=(.018,.085,.014,1);e[1].color=(.11,.30,.035,1);L.new(a.outputs['Fac'],r.inputs['Fac']);L.new(r.outputs['Color'],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.38;b.inputs['Coat Weight'].default_value=.25;L.new(r.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.10;return m
def use():
    R.DEFS['gem']=lambda:R.gems('gem',[tuple(v*.62 for v in c) for c in DEEP],.05,.02,1);R.DEFS['leaf']=leafy
