# © 2026 Isaac Flake. All Rights Reserved.
from PIL import Image,ImageDraw,ImageFont
im=Image.open('/home/claude/work/gear/worn.png').convert('RGB').resize((1920,456),0); d=ImageDraw.Draw(im); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',40)
for i,t in enumerate(['now','1','2','3']): d.text((480*i+16,8),t,font=f,fill=(255,230,150))
im.save('/home/claude/work/out/helmet-worn.png')
