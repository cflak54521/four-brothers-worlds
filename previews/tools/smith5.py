# © 2026 Isaac Flake. All Rights Reserved.
# weapons grown from the heart stone of Mother Tooth (Caleb 2026-12-28, box 79: big and heavy, out of bones and teeth). All point to the right; h = where the hand holds them. python3 smith5.py <v4smithpics.js> [preview.png]
import os, sys
__file__=os.path.abspath(__file__); D_=os.path.dirname(__file__); exec(open(os.path.join(D_,'town5head.py')).read())
LV[:]=[30,0.]
def tooth(s,x,y,l,w,z,up=1,a=.2): s.poly([(x-w,y),(x+w,y),(x+w*.25,y-l*up)],z,'bone',lambda X,Y:a+(.35 if X<x else -.35))
def wrap(s,x0,x1,y,r,z):   # a grip wound with hide
    s.tube([(x0,y),(x1,y)],[r,r],z,'dwood',lambda u,L:-.2); [s.tube([(x,y-r),(x+1.6,y+r)],[.8,.8],z+r+1,'rope',lambda u,L:-.3) for x in np.arange(x0+1,x1,3.2)]
def mossy(s,P,z,sd):
    r=np.random.default_rng(sd)
    for x,y in P: s.k+=1; [s.ball(x+r.normal(0,1.6),y+r.normal(0,.8),z,r.uniform(1.3,2.4),'kelp',r.uniform(-.3,.6),.75) for _ in range(3)]
def heart(s,x,y,z,r=3.): s.k+=1; s.ball(x,y,z,r,'coral',.5); s.k+=1; s.ball(x-r*.3,y-r*.35,z+2,r*.4,'gold',1.5); s.glow.append((x,y,16,(255,130,90),.5))
def great(g):   # half of her jaw, as long as you are
    s=g['s']; wrap(s,3,23,22,2.3,20); s.k+=1; s.ball(3,22,24,3.6,'rock',.1)
    s.tube([(20,22),(34,20),(56,19),(78,21),(92,16)],[4.6,7.4,8.2,6,1.6],14,'rock',lambda u,L:.15+(.2 if int(L/11)%2 else -.05)); s.tube([(24,26),(44,28),(66,27),(84,23)],[2.4,3,2.4,1],30,'bone',lambda u,L:-.5)
    for i in range(9): x=30+i*6.6; l=(10,14,9,16,11,15,10,12,8)[i]; s.poly([(x-3.2,26-(i>7)*1.5),(x+3.6,26-(i>7)*1.5),(x+1.4,27+l)],34,'bone',lambda X,Y,x=x:.25 if X<x else -.35)
    for i in range(5): x=34+i*10; y0=(15,14,13,14,16)[i]; s.poly([(x-4,y0+2),(x+4,y0+2),(x-3,y0-8-(i%2)*2)],12,'rock',lambda X,Y,x=x:.5 if X<x else -.2)
    s.poly([(20,14),(28,12),(31,30),(22,30)],33,'dwood',lambda X,Y:.2 if int(Y)%4 else -.9); heart(s,26,21,46,3.4); mossy(s,[(38,13),(44,12),(61,12)],40,1); s.tube([(21,29),(18,34),(19,38)],[1.5,1.4,1.3],36,'rope',lambda u,L:.7); tooth(s,19,37,-8,2.4,38,1,.4)
def hammer(g):   # her skull on her own backbone
    s=g['s']
    for i in range(9): x=4+i*6; s.k+=1; s.ball(x,25,16,3.9-(i%2)*.5,'rock',.25*(i%2),.95); s.poly([(x-1.6,22),(x+1.6,22),(x-1,17.5)],14,'rock',lambda X,Y:.3)
    wrap(s,4,22,25,3.,24); X=66
    s.tube([(X-6,6),(X-1,16),(X,26),(X-2,40)],[9,12.5,10.6,5],30,'rock',lambda u,L:.35); s.k+=1; s.ball(X-10,9,28,6.4,'rock',.2); s.k+=1; s.ball(X-9.4,9.4,33,3.4,'coral',-1.)
    s.k+=1; s.ball(X+4,17,52,3.9,'dwood',-3.); s.poly([(X-12,27),(X+9,29),(X+7,34),(X-9,33)],50,'dwood',lambda X_,Y:-3)
    for i in range(6): tooth(s,X-10+i*3.6,28,-5-(i==4)*3,1.6,56); tooth(s,X-9+i*3.4,35,4,1.4,57,1,-.1)
    tooth(s,X+4,37,-15,3.4,60,1,.4); tooth(s,X-2.5,38,-13,3,59,1,.2); s.tube([(X-14,30),(X-13,38),(X-6,43)],[3.4,3.2,2.6],27,'rock',lambda u,L:-.2); heart(s,50,25,46,3.2); mossy(s,[(X-6,-1+3),(X+1,5),(X-12,16)],60,2)
    s.tube([(X-3,0),(X-5,-5+4)],[1.2,1],62,'bone'); s.k+=1; s.ball(X-2,2.6,64,3.6,'teal',0,.55)
def sword(g):   # a row of fangs grown together
    s=g['s']; wrap(s,2,13,14,2.,20); s.k+=1; s.ball(2,14,22,3,'rock',.1); s.poly([(13,6),(18,5),(19,23),(14,23)],30,'rock',lambda X,Y:.2 if X<16 else -.3)
    s.poly([(17,9),(44,7),(60,13),(44,20),(17,19)],14,'bone',lambda X,Y:.35 if Y<13 else -.35); s.tube([(17,14),(56,13.4)],[1.,.6],24,'rock',lambda u,L:-.3)
    for i in range(6): x=22+i*5.4; s.poly([(x-2.6,18.6-i*.25),(x+2.6,18.4-i*.25),(x+3.4,23.6-i*.5)],16,'bone',lambda X,Y:-.1)
    heart(s,16,14,40,2.8); mossy(s,[(22,8),(27,7.6)],34,3)
def knife(g):   # one of her two front teeth
    s=g['s']; wrap(s,2,11,11,1.8,20); s.k+=1; s.ball(2,11,22,2.4,'rock',.1); s.k+=1; s.ball(13,11,26,4.2,'rock',.2,1.1); s.poly([(14,5.5),(26,4),(38,9),(43,16),(34,14.6),(24,16.5),(14,16.5)],14,'bone',lambda X,Y:.4 if Y<9+(X-14)*.12 else -.3); [s.rect(x,7+(x-14)//7,x,14,24,'bone',lambda X,Y:-1.) for x in (20,27)]; heart(s,13,11,40,2.2)
def spear(g):   # her tail, with a tooth at the end
    s=g['s']
    for i in range(17): x=3+i*4.6; s.k+=1; s.ball(x,14+.7*math.sin(i*.8),14,3.4-(i%2)*.5-.4*(i<5),'rock',.2*(i%2)-.05,.96)
    wrap(s,26,46,14.4,2.8,24); s.k+=1; s.ball(82,14,24,6,'rock',.15); s.poly([(82,7),(96,8),(114,14),(96,18),(82,20)],20,'bone',lambda X,Y:.4 if Y<14 else -.35); tooth(s,86,8,6,2.4,18); s.poly([(84,20),(90,19.4),(82,27)],18,'bone',lambda X,Y:-.1); heart(s,82,14,44,2.8); mossy(s,[(74,10),(68,11)],36,4); s.tube([(77,17),(73,22),(74,26)],[1.4,1.4,1.3],30,'rope',lambda u,L:.7); tooth(s,74,25,-8,2.2,32,1,.4)
def shield(g):   # a plate from her skull, for the sword
    s=g['s']; s.k+=1; s.ball(15,15,4,13.6,'rock',.1); [s.tube([(15+4*math.cos(a),15+4*math.sin(a)),(15+12*math.cos(a+.2),15+12*math.sin(a+.2))],[.7,.6],30,'dwood',lambda u,L:-2.4) for a in (.3,1.7,2.9,4.4,5.4)]; [s.poly([(15+11.5*math.cos(a-.16),15+11.5*math.sin(a-.16)),(15+11.5*math.cos(a+.16),15+11.5*math.sin(a+.16)),(15+15*math.cos(a),15+15*math.sin(a))],28,'bone',lambda X,Y:.1) for a in np.linspace(0,6.283,13)[:-1]]; s.k+=1; s.ball(10,12,34,3,'dwood',-3.); s.k+=1; s.ball(20,12,34,3,'dwood',-3.); [tooth(s,10+i*3.4,20,-4,1.4,36) for i in range(4)]; mossy(s,[(9,4),(14,3)],32,5)
def hood(g):   # her skull, worn over the head: your face looks out of her mouth
    s=g['s']; s.tube([(9,17),(13,10),(22,9.4),(32,15)],[6.6,7.6,7,4],20,'rock',lambda u,L:.3); s.tube([(8,10),(3,7),(1,9)],[3,2.4,1.4],16,'rock',lambda u,L:.1); s.k+=1; s.ball(23,9.6,40,3.,'dwood',-3.); s.k+=1; s.ball(34,13.6,34,1.5,'dwood',-2.6); s.tube([(13,4),(16,8),(14,12)],[.6,.6,.5],40,'dwood',lambda u,L:-2.4); s.tube([(17,5),(25,5.4),(30,9)],[1.2,1.3,.8],36,'rock',lambda u,L:.6)
    for i in range(6): tooth(s,14+i*3.1,17.4,-(5+(i%2)*2),1.8,44,1,.1)
    tooth(s,32.4,17,-12,2.5,46,1,.3); tooth(s,28.8,17,-10,2.1,45,1,.1); mossy(s,[(10,4),(15,3),(4,13),(20,3.4)],42,6)
def jaw(g):
    s=g['s']; s.tube([(3,2),(6,9),(18,12),(28,9)],[3,3.4,3.2,2],20,'rock',lambda u,L:.05); [tooth(s,11+i*4,10,6+(i==3)*3,1.6,30,1,.1) for i in range(5)]
W_=dict(hood=(hood,39,31,19,17),jaw=(jaw,32,17,16,8),great=(great,98,46,13,22),hammer=(hammer,84,56,13,25),sword=(sword,64,30,8,14),knife=(knife,46,22,7,11),spear=(spear,118,34,36,14),shield=(shield,30,30,15,15))
NAME=dict(great='Jaw of the Mother',hammer='Lullaby',sword='Eight Little Teeth',knife='The Two Front Ones',spear='Long Tail')
PX={}
for n,(fn,w,h,hx,hy) in W_.items(): g=plain(w,h); fn(g); PX[n]=shade(g)[0]; save(n,PX[n],40); META[n]=[w,h,hx,hy]
# pictures for the bag: 48x48, turned so that they point up and right
for n in ('great','hammer','sword','knife','spear','shield'):
    im=PX[n]; k=im if n=='shield' else im.rotate(45,expand=True,resample=Image.NEAREST); bb=k.getbbox(); k=k.crop(bb); f=min(1,48/max(k.size)); k=k.resize((max(1,int(k.width*f)),max(1,int(k.height*f))),Image.NEAREST); o=Image.new('RGBA',(48,48)); o.paste(k,((48-k.width)//2,(48-k.height)//2)); save('b_'+n,o,40)
if __name__=='__main__' and len(sys.argv)>2:
    o=Image.new('RGB',(1500,900),(44,42,46)); y=20; x=20
    for n in ('great','hammer','spear','sword','knife','shield','hood','jaw'):
        im=PX[n]; k=im.resize((im.width*6,im.height*6),0)
        if x+k.width>1480: x=20; y+=290
        o.paste(k,(x,y),k); x+=k.width+30
    o.save(sys.argv[2])
import json
if len(sys.argv)>1: open(sys.argv[1],'w').write("// © 2026 Isaac Flake. All Rights Reserved.\n// v4smithpics (this site): what the smith makes from the heart stone of Mother Tooth, made by previews/tools/smith5.py. Do not change it here.\n(function (RW) { RW.v4smithPics = "+json.dumps({'img':OUT,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n")
