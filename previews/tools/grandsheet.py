# © 2026 Isaac Flake. All Rights Reserved.
import sys,subprocess
from PIL import Image, ImageDraw, ImageFont
N=int(sys.argv[1]) if len(sys.argv)>1 else 1; D='/home/claude/work/'; W,H=120,232; Z=4; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',48)
raw=[open(f'{D}gear/grand{s}.rgba','rb').read() for s in range(3)]
def frame(i):
    im=Image.new('RGB',(1920,1010),(30,27,40)); d=ImageDraw.Draw(im)
    for s in range(3):
        q=Image.frombytes('RGBA',(W,H),raw[s][i*W*H*4:(i+1)*W*H*4]).resize((W*Z,H*Z),0); im.paste(q,(640*s+80,40),q); d.text((640*s+16,10),str(s+1),font=F,fill=(255,230,150))
    return im
frame(0).save(D+'out/grand-staffs.png')
b=Image.new('RGB',(1920,330),(30,27,40)); d=ImageDraw.Draw(b)
for s in range(3):
    q=Image.frombytes('RGBA',(34,15),open(f'{D}gear/blade{s}.rgba','rb').read()).resize((34*15,15*15),0); b.paste(q,(640*s+75,70),q); d.text((640*s+16,10),str(s+1),font=F,fill=(255,230,150))
b.save(D+'out/crown-blades.png')
if N>1:
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1010','-r','24','-i','-','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',D+'out/grand-staffs.mp4'],stdin=subprocess.PIPE)
    fr=[frame(i).tobytes() for i in range(N)]
    for _ in range(2):
        for f in fr: p.stdin.write(f)
    p.stdin.close(); print('film',p.wait())
