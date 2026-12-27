# © 2026 Isaac Flake. All Rights Reserved.
# the small things of the cargo quest (makes four-brothers-world-v4/v4questpics.js): the box, the crane, what you breathe with, what you build onto the wagon
import sys; from wagon5 import *; import wagon5 as w5
def cr(im,x0,y0,x1,y1): return im.crop((x0,y0,x1,y1))
D={}
cs=cargo(); c=rgba(cs); D['box']=cr(c,226,236,296,284); m=Image.new('RGBA',(70,48)); [m.putpixel((x-226,y-236),(255,255,255,255)) for x,y in set(w5.CR) if 0<=x-226<70 and 0<=y-236<48 and cs.m[y,x]==N['rust'] and cs.z[y,x]<30]
# only the cracks that are not under a chain: those whose colour is still that of the crack
D['cracks']=m
# ---- the crane: a piece of its beam, the trolley, the hook, the winch you stand at
def beam(s): s.rect(0,2,63,14,5,'rust',lambda x,y:(1.6 if y<4 else -1.8 if 5<y<11 and (x-y)%16<11 else .2)+(-.9 if nz(N7,x,y+40)>.6 else 0)); s.rect(0,1,63,3,7,'iron',lambda x,y:1. if x%8 else 2.4); s.rect(0,12,63,14,7,'iron',lambda x,y:.2 if x%8 else 1.8); weed(s,20,13,9,8,np.random.default_rng(3),-2); weed(s,49,13,6,8,np.random.default_rng(5),2)
D['beam']=small(64,24,beam)
def trolley(s): s.rect(4,6,33,18,8,'iron',lambda x,y:.6+(-1 if nz(N7,x,y)>.62 else 0)); disc(s,10,5,4.6,10,'copper',.3); disc(s,27,5,4.6,10,'copper',.3); s.rect(4,17,33,19,9,'gold',lambda x,y:-.6); disc(s,18.5,17,6,12,'iron',.6)
D['trolley']=small(38,25,trolley)
def hook(s): s.rect(5,0,14,7,9,'iron',lambda x,y:.9); s.tube([(9.5,6),(10,12),(15,16),(13,22),(7,22),(4,17)],[2.2,2.2,2.4,2.4,2.,1.],10,'iron',lambda u,L:.8)
D['hook']=small(20,26,hook)
def winch(s): s.poly([(6,38),(12,8),(28,8),(34,38)],5,'dwood',lambda x,y:.5+(-1.4 if (x+y)%9==0 else 0)); s.tube([(9,16),(31,16)],[6,6],9,'rope',lambda u,L:(-1.2 if L%3<1 else .4)); disc(s,20,16,9,16,'iron',.4,True,6); s.tube([(20,16),(26,4)],[1.4,1.4],20,'iron'); s.tube([(24,3),(30,5)],[1.8,1.8],21,'wood',lambda u,L:1.); s.rect(4,36,36,39,12,'iron',lambda x,y:.5)
D['winch']=small(40,40,winch)
# ---- what you breathe with (as fine as the hero): a copper helmet, a mask of fish skin with gills, a shell with a tube
def helmet(s): s.k+=1; s.ball(12,11,2,9.4,'copper',.2); s.k+=1; s.rect(3,18,21,21,8,'gold',lambda x,y:.2 if x%4 else 1.6); disc(s,15,11,5,13,'gold',.4,False); disc(s,15,11,3.4,15,'glass',.6,False); s.k+=1; s.ball(6,12,8,2.2,'gold',.2); s.tube([(9,2),(15,2)],[1.2,1.2],9,'gold'); s.k+=1; s.ball(14,9.6,17,.9,'bone',4)
D['helmet']=small(24,23,helmet)
def mask(s):
    s.poly([(2,6),(12,3),(21,6),(23,11),(19,16),(10,17),(4,13)],8,'teal',lambda x,y:.8+(-1.4 if (x+(y//2)%2*2)%4==0 else 0)); [s.tube([(6+i*3,8),(5+i*3,14)],[.7,.5],10,'coral',lambda u,L:.8) for i in range(3)]; s.poly([(2,8),(-1,3),(0,11),(-1,17),(4,12)],7,'fin',lambda x,y:-.2); disc(s,19,12,3,12,'gold',.4,False)
D['mask']=small(24,20,mask)
def shell(s):
    for i in range(30): a=i/30*math.tau*1.6; r=1.2+i*.27; s.k+=i%3==0; s.ball(11+math.cos(a)*r*.62,11+math.sin(a)*r*.62,3+i*.3,1.4+i*.14,'bone',(-1.2 if i%3==0 else .2))
    s.tube([(17,14),(21,16),(22,10)],[1.6,1.4,1.2],22,'copper',lambda u,L:.4)
D['shell']=small(24,22,shell)
# ---- things you find for the wagon
def marmor(s): plate(s,[(3,6),(15,3),(27,6),(25,20),(15,28),(5,20)],8,'iron',.4,2.4,5,2.6); s.poly([(14,8),(16,8),(18,12),(20,19),(10,19),(12,12)],11,'gold',lambda x,y:.2 if x<15 else -.6); s.k+=1; s.ball(15,20.6,11,1.6,'gold')
D['m_armor']=small(30,31,marmor)
def mhorse(s): plate(s,[(3,9),(12,3),(24,8),(30,17),(27,22),(14,17),(5,17)],8,'iron',.4,2.2,5,2.6); plate(s,[(12,4),(17,5),(24,-1)],7,'bone',-.2,1.2,0); plate(s,[(12,3),(24,8),(30,17),(28,17.5),(23,10),(12,6)],10,'gold',-.1,1,0); disc(s,11,11,2.6,12,'glass',1.6,False)
D['m_horse']=small(32,24,mhorse)
def bolter(s,x=0,y=0):
    s.poly([(x+15,y+19),(x+23,y+19),(x+28,y+33),(x+10,y+33)],8,'dwood',lambda a,b:.6 if (a+b)%7 else -1); s.tube([(x+19,y+12),(x+19,y+22)],[3,3.4],12,'iron'); s.rect(x+4,y+9,x+36,y+15,14,'dwood',lambda a,b:1.2 if b<y+11 else (.0 if (a-x)%8 else -1.4))
    for i in range(3): s.tube([(x+20,y+7+i*3.4),(x+47,y+6+i*3.4)],[1.5,1.3],18+i,'iron',lambda u,L:.5+(1.5 if L>25 else 0))
    s.tube([(x+30,y-2),(x+35,y+4),(x+35,y+16),(x+30,y+22)],[1.2,1.8,1.8,1.2],24,'copper',lambda u,L:.3); disc(s,x+12,y+9,6,22,'gold',.2,True,6); s.tube([(x+4,y+13),(x-1,y+18)],[1.4,1.4],22,'wood',lambda u,L:.8)
D['m_gun']=small(52,36,lambda s:bolter(s,2,2))
def mlamp(s): s.tube([(12,0),(12,5)],[1,1],5,'iron'); s.rect(4,5,20,24,8,'iron',lambda x,y:('gold',2.6) if 6<x<18 and 8<y<21 and x%6!=0 else .8); s.poly([(2,5),(22,5),(16,0),(8,0)],10,'copper',lambda x,y:.4); s.rect(3,23,21,26,10,'copper',lambda x,y:.4)
D['m_lamp']=small(24,28,mlamp)
# ---- the same things on the wagon
def oarmor(s):
    for i in range(7): x=66+i*47; plate(s,[(x,284),(x+40,284),(x+42,300),(x+34,306),(x+6,306),(x-2,300)],70,'iron',.2-(i%2)*.3,2.6,7,3.2); (disc(s,x+20,294,6,73,'gold',-.2,True) if i%2==0 else [plate(s,[(x+18+k*9-9,290),(x+22+k*9-9,290),(x+20+k*9-9,301)],73,'bone',-.8,1.2,0) for k in range(3)])
    for x0,x1 in ((124,140),(288,304)): plate(s,[(x0,232),(x1,232),(x1,279),(x0,279)],70,'iron',.1,2.4,7,3.)
D['o_armor']=cr(rgba((lambda s:(oarmor(s),s)[1])(S())),58,226,394,312)
o=Image.new('RGBA',(HWH[0]*4,HWH[1]*2))
for k in range(HF): s=S(); horse5(s,HO[0],HO[1],k/HF,1.,True); o.paste(rgba(s).crop((0,0)+HWH),((k%4)*HWH[0],(k//4)*HWH[1]))
D['horse2']=o
if __name__=='__main__':
    p=sys.argv[1]; open(p,'w').write('// © 2026 Isaac Flake. All Rights Reserved.\n// The pictures of the cargo quest (made by previews/tools/quest5.py; used by v4quest.js).\n(window.RW = window.RW || {}).v4questpics = {\n'+',\n'.join("  %s: '%s'"%(k,data(v,160 if k=='horse2' else 0)) for k,v in D.items())+'\n};\n')
    sh=Image.new('RGB',(1500,900),(14,34,42)); x=y=10; hh=0
    for k,v in D.items():
        z=4 if v.width<100 else 1
        if k=='o_armor': z=2
        v2=(v if k!='horse2' else v.crop((0,0,330,236))).resize(((v.width if k!='horse2' else 330)*z,(v.height if k!='horse2' else 236)*z),0)
        if x+v2.width>1490: x=10; y+=hh+10; hh=0
        sh.paste(v2,(x,y),v2); x+=v2.width+14; hh=max(hh,v2.height)
    sh.save('/tmp/quest.png')
