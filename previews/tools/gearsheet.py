# © 2026 Isaac Flake. All Rights Reserved.
# one picture with 4 looks side by side, numbered
import sys
from PIL import Image, ImageDraw, ImageFont
def load(n):
    w,h=map(int,open(f'/home/claude/work/gear/{n}.txt').read().split()); return Image.frombytes('RGBA',(w,h),open(f'/home/claude/work/gear/{n}.rgba','rb').read())
def sheet(names,z,out,H):
    W=1920; s=Image.new('RGBA',(W,H),(34,31,44,255)); d=ImageDraw.Draw(s); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',48)
    for i,n in enumerate(names):
        im=load(n); im=im.resize((im.width*z,im.height*z),0); cx=W//4*i+W//8; s.paste(im,(cx-im.width//2,(H-im.height)//2+20),im); d.text((W//4*i+16,10),str(i+1),font=f,fill=(255,230,150,255))
    s.convert('RGB').save(out)
sheet(['staff1','staff2','staff3','staff4'],6,'/home/claude/work/out/new-staffs.png',1010)
sheet(['crown1','crown2','crown3','crown4'],6,'/home/claude/work/out/new-crowns.png',460)
