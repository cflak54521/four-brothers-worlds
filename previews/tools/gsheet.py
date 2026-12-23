from PIL import Image
m=Image.open('/tmp/gmap.png'); m.resize((m.width*4,m.height*4),0).save('/tmp/gmap6.png')
o=Image.new('RGB',(1920,1620))
for i in range(6):
    im=Image.open(f'/tmp/g{i}.png').convert('RGB'); o.paste(im.resize((960,540),0),((i%2)*960,(i//2)*540))
o.save('/tmp/gs.png')
