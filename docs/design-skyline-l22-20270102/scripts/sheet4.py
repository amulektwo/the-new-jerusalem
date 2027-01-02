from PIL import Image
o=Image.new('RGB',(1290,1050))
for f,p in(('room_in',(0,0)),('room_well',(645,0)),('ext_front',(0,405)),('ext_dome',(520,405))): a=Image.open(f'out/{f}.png').convert('RGB');a.thumbnail((640,640));o.paste(a,p)
o.save('out/s.png')
