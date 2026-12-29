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
# ---- the first weapons (Caleb 2026-12-28, boxes 80-82: smaller, plain stone, half finished, tied together). u = 0: Ann's own old ones, u = 1: with the heart stone and teeth tied on
def ties(s,xs,y0,y1,z): [s.tube([(x,y0),(x+1.4,y1)],[.9,.9],z,'rope',lambda u,L:.25) for x in xs]
def slab(s,P,z,edge=None):   # a flat piece of chipped stone
    ys=[p[1] for p in P]; m=(min(ys)+max(ys))/2; s.poly(P,z,'rock',lambda X,Y:np.where(Y<m,.35,-.25))
def sword1(u):
    def f(g):
        s=g['s']; wrap(s,2,12,11,1.7,20); slab(s,[(11,6.5),(14.5,6),(15,16),(11.5,16)],24); slab(s,[(14,7),(20,6.4),(27,7.4),(36,7),(46,11),(38,14.4),(30,14),(24,15.2),(14,15)],14); s.tube([(16,14),(24,14.6),(31,13.6),(40,13)],[1,1,1,.7],20,'iron',lambda q,L:.1)
        if u: [tooth(s,x,13.4,-(5.4-i*.5),1.9,26,1,.2) for i,x in enumerate((22,27.5,33))]; ties(s,(19,24.6,30.2,35.6),6.5,15,30); heart(s,13,11,40,2.4)
    return f
def great1(u):
    def f(g):
        s=g['s']; wrap(s,2,17,16,2.1,20); s.k+=1; s.ball(2,16,22,3,'rock',.1); slab(s,[(16,8),(24,6),(36,7.4),(48,5.6),(62,7),(74,13),(70,19),(56,22),(44,21),(32,23),(20,22)],14); s.tube([(22,21.6),(34,22),(46,20.8),(58,21),(69,18)],[1.6,1.4,1.5,1.4,1],20,'iron',lambda q,L:.1); s.tube([(38,8),(41,13),(39,17)],[.6,.6,.4],22,'dwood',lambda q,L:-2)
        if u: [tooth(s,x,20.4,-(8-(i%2)*2),2.6,26,1,.2) for i,x in enumerate((30,37,44,51))]; ties(s,(26,33.6,40.6,47.6,55),6.5,21.6,30); heart(s,20,15,40,2.9); mossy(s,[(58,8)],32,8)
    return f
def hammer1(u):
    def f(g):
        s=g['s']; s.tube([(2,23),(48,22)],[2,2.2],10,'wood',lambda q,L:.1); wrap(s,3,18,23,2.6,20); slab(s,[(40,8),(52,6),(60,10),(61,30),(56,37),(43,36),(38,28)],16)
        if u:   # a small rat skull tied to the front of the stone
            s.tube([(50,9),(56,8),(64,14),(65,20)],[5,6,5.6,3.4],30,'rock',lambda q,L:.5); s.k+=1; s.ball(59,12.4,44,2.5,'dwood',-3); [tooth(s,57+i*2.8,20,-(5+(i==3)*3),1.5,46,1,.1) for i in range(4)]; heart(s,47,24,46,2.7)
        s.tube([(39,14),(61,16)],[1.1,1.1],40,'rope',lambda q,L:.2) if not u else None; s.tube([(39,29),(61,30)],[1.1,1.1],40,'rope',lambda q,L:.2); s.tube([(44,7),(46,36)],[1.1,1.1],41,'rope',lambda q,L:.2)
    return f
def spear1(u):
    def f(g):
        s=g['s']; s.tube([(2,11),(30,10.4),(60,11.4),(72,11)],[1.7,1.9,1.8,1.8],10,'wood',lambda q,L:.1); wrap(s,24,38,10.8,2.3,20)
        if u: s.poly([(70,6),(80,7),(92,11.4),(80,14.6),(70,16)],20,'bone',lambda X,Y:np.where(Y<11,.4,-.3)); [ (setattr(s,'k',s.k+1), s.ball(50+i*4.4,11,18,2.9-(i%2)*.4,'rock',.2,.96)) for i in range(4)]; ties(s,(68,71.4,74.6),6.4,15.6,30); heart(s,66,11,40,2.3)
        else: slab(s,[(70,6.4),(78,6),(90,11),(79,16),(70,15.4)],20); ties(s,(68,71.6),6.6,15.4,30)
    return f
def knife1(u):
    def f(g):
        s=g['s']; wrap(s,2,10,8,1.6,20); s.k+=1; s.ball(2,8,22,2.1,'rock',.1)
        if u: s.poly([(10,3.6),(20,3),(29,6),(34,11),(26,11.4),(18,12.6),(10,12)],14,'bone',lambda X,Y:np.where(Y<7,.4,-.3)); ties(s,(11,14.4),3.4,12.4,30); heart(s,10,8,40,2)
        else: slab(s,[(10,4),(20,3.4),(33,8),(22,12.4),(10,12)],14); ties(s,(11,14),4,12,30)
    return f
def shield1(u):
    def f(g):
        s=g['s']; [s.rect(4+i*5,3+abs(i-1.5)*1.6,8+i*5,23-abs(i-1.5)*1.6,6+i,'wood',(lambda q:lambda X,Y:q)(.2-(i%2)*.35)) for i in range(4)]; s.tube([(4,8),(23,7)],[1.1,1.1],20,'rope',lambda q,L:.2); s.tube([(4,18),(23,19)],[1.1,1.1],20,'rope',lambda q,L:.2)
        if u: s.k+=1; s.ball(13.5,12,24,6,'rock',.3); s.k+=1; s.ball(11,11,34,1.7,'dwood',-3); s.k+=1; s.ball(16.4,11,34,1.7,'dwood',-3); [tooth(s,10.6+i*2.8,17,-(4+(i%2)*1.6),1.4,36,1,.2) for i in range(3)]
        else: slab(s,[(9,9),(17,8),(19,15),(13,18),(8,15)],24)
    return f
W_=dict(hood=(hood,39,31,19,17),jaw=(jaw,32,17,16,8),great=(great,98,46,13,22),hammer=(hammer,84,56,13,25),sword=(sword,64,30,8,14),knife=(knife,46,22,7,11),spear=(spear,118,34,36,14),shield=(shield,30,30,15,15))
# ---- the anvil from close by, for hammering it yourself (300 x 190), and two arms with hammers
def bench(g):
    s=g['s']
    for r in range(10): s.rect(0,r*20,300,r*20+18,-8,'dwood',(lambda q:lambda X,Y:q)(-.25+.2*((r*7)%3-1)*.6)); s.rect(0,r*20+18,300,r*20+20,-7,'dwood',lambda X,Y:-1.4)
    s.tube([(-4,16),(80,20),(170,14),(304,19)],[6,7,6,7],0,'wood',lambda u,L:0.)
    for i,(x,l) in enumerate(((30,40),(48,52),(66,36))): s.tube([(x,20),(x+1,20+l)],[1.2,1.2],6,'iron',lambda u,L:-.4); s.rect(x-5,20+l,x+7,30+l,8,'iron',lambda X,Y:-.2)
    for r in range(10):
        for c in range(5): x=236+c*22-(r%2)*11; s.k+=1; s.poly([(x,24+r*17),(x+21,24+r*17),(x+21,40+r*17),(x,40+r*17)],2,'rock',(lambda q:lambda X,Y:q)(-.2+.25*(((r*5+c*3)%4)/3-.5)))
    s.poly([(246,82),(258,70),(300,68),(300,140),(246,140)],14,'dwood',lambda X,Y:-2.6); s.poly([(248,128),(300,120),(300,141),(248,141)],16,'gold',lambda X,Y:1.2)
    s.poly([(88,134),(212,134),(204,190),(96,190)],30,'dwood',lambda X,Y:.1-.5*((X.astype(int)//15)%2) if hasattr(X,'astype') else .1); s.tube([(90,150),(210,150)],[3,3],36,'iron',lambda u,L:0.)
    s.poly([(104,112),(196,112),(206,136),(94,136)],40,'iron',lambda X,Y:-.35); s.poly([(120,100),(180,100),(188,116),(112,116)],40,'iron',lambda X,Y:-.5)
    s.poly([(62,86),(232,86),(228,102),(196,106),(96,106),(74,97),(40,92),(42,88)],46,'iron',lambda X,Y:np.where(Y<91,.75,-.1)); s.rect(40,86,232,88,50,'iron',lambda X,Y:1.1)
    mossy(s,[(100,176),(110,184)],44,9)
def arm(k):
    def f(g):
        s=g['s']; m='rock' if not k else 'dwood'; s.tube([(0,20),(24,19),(44,20)],[9,8,6.5],10,m,lambda u,L:.1)
        if k: s.tube([(28,11),(29,28)],[2.6,2.6],24,'cloth',lambda u,L:0)
        s.tube([(36,20),(104,20)],[2.6,2.8],22,'wood',lambda u,L:.1); [ (setattr(s,'k',s.k+1), s.ball(49+i*4.6,20+(i%2),30-i*.2,4.6,'rock',.15 if not k else -.25)) for i in range(3)]
        s.poly([(92,8),(112,8),(114,12),(114,32),(110,36),(94,36),(90,30),(90,12)],30,'iron',lambda X,Y:np.where(X<100,.3,-.15)); s.rect(92,33,112,37,34,'iron',lambda X,Y:.8)
    return f
for u in (0,1): W_.update({'sword%d'%u:(sword1(u),49,23,7,11),'great%d'%u:(great1(u),77,33,10,16),'hammer%d'%u:(hammer1(u),70,41,10,23),'spear%d'%u:(spear1(u),95,22,31,11),'knife%d'%u:(knife1(u),37,17,6,8),'shield%d'%u:(shield1(u),28,27,13,13)})
W_.update(bench=(bench,300,190,0,0),arm0=(arm(0),118,42,0,20),arm1=(arm(1),118,42,0,20))
NAME=dict(great='Jaw of the Mother',hammer='Lullaby',sword='Eight Little Teeth',knife='The Two Front Ones',spear='Long Tail')
PX={}
for n,(fn,w,h,hx,hy) in W_.items(): g=plain(w,h); fn(g); n in ('bench','arm0','arm1') and plainly(g); PX[n]=shade(g)[0]; save(n,PX[n],90 if n=='bench' else 40); META[n]=[w,h,hx,hy]
# pictures for the bag: 48x48, turned so that they point up and right
for n in [k+u for k in ('great','hammer','sword','knife','spear') for u in '01']:
    im=PX[n]; k=im if n=='shield' else im.rotate(45,expand=True,resample=Image.NEAREST); bb=k.getbbox(); k=k.crop(bb); f=min(1,48/max(k.size)); k=k.resize((max(1,int(k.width*f)),max(1,int(k.height*f))),Image.NEAREST); o=Image.new('RGBA',(48,48)); o.paste(k,((48-k.width)//2,(48-k.height)//2)); save('b_'+n,o,40)
if __name__=='__main__' and len(sys.argv)>2:
    o=Image.new('RGB',(1500,900),(44,42,46)); y=20; x=20
    for n in [k+u for k in ('great','hammer','spear','sword','knife','shield') for u in '01']:
        im=PX[n]; k=im.resize((im.width*5,im.height*5),0)
        if x+k.width>1480: x=20; y+=215
        o.paste(k,(x,y),k); x+=k.width+30
    o.save(sys.argv[2])
import json
if len(sys.argv)>1: open(sys.argv[1],'w').write("// © 2026 Isaac Flake. All Rights Reserved.\n// v4smithpics (this site): what the smith makes from the heart stone of Mother Tooth, made by previews/tools/smith5.py. Do not change it here.\n(function (RW) { RW.v4smithPics = "+json.dumps({'img':OUT,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n")
