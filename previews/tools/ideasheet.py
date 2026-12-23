# © 2026 Isaac Flake. All Rights Reserved.
from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
def sheet(src,cols,out,z=2):
    im=Image.open(src).convert('RGB'); im=im.resize((im.width*z,im.height*z),0); d=ImageDraw.Draw(im); f=ImageFont.truetype(F,48); W,H=480*z,270*z
    for i in range(cols*2):
        x,y=(i%cols)*W+16,(i//cols)*H+8
        for a,b in((-3,0),(3,0),(0,-3),(0,3)): d.text((x+a,y+b),str(i+1),font=f,fill=(0,0,0))
        d.text((x,y),str(i+1),font=f,fill=(255,230,150))
    for c in range(1,cols): d.line((c*W,0,c*W,2*H),fill=(0,0,0),width=6)
    d.line((0,H,cols*W,H),fill=(0,0,0),width=6); im.save(out)
sheet('/tmp/ai0.png',2,'/home/claude/work/out/new-altars.png'); sheet('/tmp/ai1.png',3,'/home/claude/work/out/new-part-ideas.png')
