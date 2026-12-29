# © 2026 Isaac Flake. All Rights Reserved.
# the first hunt, "Little Teeth" (Caleb 2026-12-28, boxes 68-73): a small moss and mushroom cave out of blocks, small stone rats, the bigger rat, and the memory in her heart stone. python3 hunt5.py <v4huntpics.js> [preview.png]
import os, sys
__file__=os.path.abspath(__file__); D_=os.path.dirname(__file__); exec(open(os.path.join(D_,'town5head.py')).read())
t5=open(os.path.join(D_,'town5.py')).read(); rng=np.random.default_rng
# ================================================================ the rats: poses and movements are in rats5.py
import rats5
def ballrat(i,n=16):
    g=plain(120,100); s=g['s']; cx,cy,R=60,100-4-26,25; a0=i/n*6.2832; s.k+=1; s.ball(cx,cy,0,R-2,'rock',-1.1); H=lambda a,q:(cx+math.cos(a0+a)*R*q,cy+math.sin(a0+a)*R*q)
    for j in range(17): a=j*.27; p,q,w=H(a-.13,.9),H(a+.13,.9),H(a-.05,1.2 if j%3 else 1.32); s.k+=1; c=H(a,.84); s.ball(c[0],c[1],18,4.2,'rock',.1+.2*(j%2)); s.poly([p,q,w],26,'rock',lambda x,y:.4)
    for j in range(6): a=.5+j*.42; s.tube([H(a,.78),H(a+.12,.45),H(a+.4,.16)],[1.6,1.6,1.],22,'rock',lambda u,L:.45)
    s.tube([H(4.7+.17*q,.93-.02*q) for q in range(9)],[4.2-.28*q for q in range(9)],24,'rock',lambda u,L:.3*(int(L/4)%2)-.1)
    h=H(5.7,.42); s.k+=1; s.ball(h[0],h[1],26,7.4,'rock',.1); e=H(5.5,.5); s.k+=1; s.ball(e[0],e[1],40,2.6,'dwood',-3.); m=H(5.95,.72); s.k+=1; s.ball(m[0],m[1],28,4.4,'rock',0); [s.poly([H(5.7+q*.11,.8),H(5.77+q*.11,.8),H(5.74+q*.11,.98)],44,'bone',lambda x,y:.1) for q in range(5)]
    for j in range(14): c=H(.2+j*.28,.97); s.k+=1; s.ball(c[0],c[1],36,2.6,'kelp',-.2+.3*(j%2),.8)
    for a,mt in ((.9,'coral'),(1.9,'teal'),(3.1,'coral')): c,d=H(a,1.),H(a,1.24); s.tube([c,d],[1.2,1.],38,'bone',lambda u,L:-.8); s.k+=1; s.ball(d[0],d[1],42,3.6,mt,0,.7)
    return g,[round(e[0]),round(e[1])]
def atlas(name,D,kind,w,h,k,ox,extra=None,cols=64,WID=1600):   # every picture cut out as small as it is, equal ones only once
    fr=[]; seen={}; AN={}; R=[]
    def add(im,eye,oxx,base):
        a=np.array(im); q=a.tobytes(); 
        if q in seen: return seen[q]
        ys,xs=np.where(a[...,3]>0); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; fr.append((im.crop((x0,y0,x1,y1)),[int(x0-oxx),int(y0-base),(eye[0]-oxx) if eye else 0,(eye[1]-base) if eye else 0,1 if eye else 0])); seen[q]=len(fr)-1; return seen[q]
    for n,(F,fps,lp) in D.items():
        L=[]
        for p in F: g=plain(w,h); e=rats5.rat(g,ox,h-4,k,p,kind); L.append(add(shade(g)[0],e,ox,h-4))
        AN[n]=[L,fps,lp]
    if extra: AN['ball']=[[add(shade(g)[0],e,60,96) for g,e in (ballrat(i) for i in range(16))],16,1]
    o=sorted(range(len(fr)),key=lambda i:-fr[i][0].height); x=y=rowh=0; pos={}
    for i in o:
        im=fr[i][0]
        if x+im.width>WID: x=0; y+=rowh; rowh=0
        pos[i]=(x,y); x+=im.width; rowh=max(rowh,im.height)
    S_=Image.new('RGBA',(WID,y+rowh)); [S_.paste(fr[i][0],pos[i]) for i in o]; save(name,S_,cols); META[name]=dict(f=[[*pos[i],fr[i][0].width,fr[i][0].height,*fr[i][1]] for i in range(len(fr))],a=AN)
# ================================================================ the cave: three rooms, the last one is hers
import folk5
CW,CH=106,36; TWD,THT=CW*16,CH*16; T=16; hr=rng(91); hsh=hr.random((60,130)); h2=hr.random((60,130)); h3=hr.random((60,130))
def step_(L): return lambda x:[v for a,v in L if x>=a][-1]
GR=step_([(0,0),(3,23),(14,24),(20,25),(24,26),(34,25),(41,24),(47,25),(54,26),(58,27),(70,26),(74,27),(76,28),(103,0)]); C0=step_([(0,99),(3,11),(9,14),(17,13),(23,9),(30,7),(38,10),(44,15),(50,16),(54,13),(58,10),(66,11),(71,17),(75,15),(78,9),(84,6),(95,8),(100,12),(103,99)])
def CE(x):
    n=C0(x)
    if n==99: return n
    n+=int(2.2*hsh[2,x]-.6)
    for c,l in ((27,4),(35,5),(41,3),(61,5),(68,3),(82,5),(90,7),(98,4),(47,2)):
        d=abs(x-c); n=max(n,C0(c)+l-d*2) if d<3 else n
    return max(1,n)
CELL=np.zeros((CH,CW),int); OPEN=np.zeros((CH,CW),bool)
for x in range(CW):
    if GR(x)>0: OPEN[CE(x):GR(x),x]=True
OPEN[0:14,7]=True; OPEN[0:14,6]=True   # the shaft of the lift
CELL[~OPEN]=2
W0=np.zeros((CH,CW),bool)   # the back wall: near the edges, with holes that look into the dark
for y in range(CH):
    for x in range(CW):
        if OPEN[y,x]:
            d=min([math.hypot(a-x,b-y) for a in range(max(0,x-5),min(CW,x+6)) for b in range(max(0,y-5),min(CH,y+6)) if not OPEN[b,a]] or [9]); W0[y,x]=d<2.1+2.2*hsh[y//2,x//2] or x<12
src=t5[t5.index("def blocks(g):"):t5.index("g=world(TWD,THT)")]; MOSSY=4; src=src.replace("mat='rock' if k!=3 and (q2>.13 or k==1) else 'dwood'","mat='rock'"); assert "mat='rock'\n" in src; exec(src)
g=world(TWD,THT); ground(g,lambda x:(GR(x//16) or 23)*16); s=g['s']; exec(WIN,g)
def wall(g):   # the wall far behind, darker, in bigger soft stones
    F=g['S'].flat; N3,N7,N20=g['N3'],g['N7'],g['N20']
    for y in range(CH):
        for x in range(CW):
            if not W0[y,x]: continue
            q=hsh[y//2,x//2]; e=[W0[y,x-1] or not OPEN[y,x-1],W0[y,min(CW-1,x+1)] or not OPEN[y,min(CW-1,x+1)],W0[y-1,x] or not OPEN[y-1,x],W0[min(CH-1,y+1),x] or not OPEN[min(CH-1,y+1),x]]
            def f(X,Y,x0=x*16,y0=y*16):
                a,b=X-x0,Y-y0
                if (not e[0] and a<3*N3[Y,X]) or (not e[1] and a>15-3*N3[Y,X]) or (not e[2] and b<3*N3[Y,X]) or (not e[3] and b>15-3*N3[Y,X]): return None
                v=-1.85+(q-.5)*.5
                if ((x%2==0 and a==0) or (y%2==0 and b==0)) : v-=.45
                return v
            F(s,f,(x*16,y*16,x*16+15,y*16+15),-60,'rock',((q-.5)*.5,-.3,1),False)
s.k+=1; wall(g); s.k+=1; blocks(g)
FY=lambda x:GR(int(x)//16)*16
g['FY']=FY
exec("""
def bigmush(x,h,r,z,mat,c,lean=0,sd=1):
    y=FY(x); q=np.random.default_rng(sd); s.tube([(x,y+3),(x+lean*.4,y-h*.5),(x+lean,y-h)],[r*.24+2,r*.17+1.4,r*.2+1],z,'bone',lambda u,L:-1.1); s.k+=1; s.ball(x+lean,y-h,z+4,r,mat,-.5,.52); s.k+=1; s.rect(x+lean-r*.86,y-h+r*.1,x+lean+r*.86,y-h+r*.2,z+r+6,'bone',lambda X,Y:-.9)
    [s.ball(x+lean+a*r,y-h-r*.52*math.sqrt(max(0,1-a*a))*b,z+r+5,q.uniform(1.4,2.8),'bone',-.2,.7) for a,b in ((-.5,.6),(.22,.7))]
""",g)
TE,CO=(90,255,220),(255,140,100)
at(g,"""
for x,h,r,z,m,c,l,sd in ((398,96,34,-20,'teal',(90,255,220),8,1),(470,58,22,-16,'coral',(255,140,100),-6,2),(560,120,40,-24,'teal',(90,255,220),-10,3),(620,50,18,-12,'coral',(255,140,100),4,4),(940,88,32,-20,'coral',(255,140,100),6,5),(1090,112,38,-24,'teal',(90,255,220),-8,6),(1262,60,24,-18,'teal',(90,255,220),6,7),(1330,150,46,-28,'coral',(255,140,100),10,8),(1510,104,36,-24,'teal',(90,255,220),-12,9),(1600,170,50,-30,'teal',(90,255,220),-8,10),(1630,56,20,-14,'coral',(255,140,100),2,11)): bigmush(x,h,r,z,m,c,l,sd)
for i,(x,m) in enumerate(((60,0),(180,1),(262,0),(330,0),(440,1),(520,0),(672,0),(770,1),(850,0),(1010,0),(1050,1),(1150,0),(1222,1),(1300,0),(1420,1),(1560,0),(1640,0))): cluster(x,FY(x),99,i+3,'coral' if m else 'teal',(255,140,100) if m else (90,255,220))
r=np.random.default_rng(4)
for i in range(24): x=float(r.uniform(56,1640)); fern(x,FY(x),99+i*.01,.6+.5*float(r.random()))
x=50
while x<1646: moss(x,min(x+30,1646),FY(x+8)+3,100,int(x),5,.38); x+=30
for i in range(16): x=int(r.uniform(4,101)); y=CEY(x); vine(x*16+8+r.uniform(-5,5),y-2,y+r.uniform(20,90),72,2)
for i in range(14): x=int(r.uniform(3,102)); moss(x*16,x*16+15,CEY(x)+1,96,i+200,13,.8)
# what hunters left behind: a lamp at the lift, a broken cart, claw marks
lantern(150,344,110,40,.9); s.rect(150,350,151,367,105,'wood'); lantern(1190,396,110,32,.6); s.rect(1190,402,1191,FY(1190)-1,105,'wood'); s.rect(196,376,228,380,104,'dwood',lambda X,Y:-1 if X%7==0 else .2); s.k+=1; s.ball(200,381,106,5,'wood',-.4); beam(222,378,240,366,1.2,105,'wood')
for x in (900,908,916,1238,1246,1254): beam(x,300 if x<1000 else 330,x+9,340 if x<1000 else 372,1.1,-20,'dwood')
# things that lie about: roots, a fallen mushroom, ribs of a ship, broken pillars, old bones (Caleb 2026-12-28, box 78: "too empty now")
for x,l,sd in ((306,70,1),(330,46,2),(498,60,3),(705,52,4),(836,74,5),(860,40,6),(1176,58,7),(1290,66,8),(1470,84,9),(1500,50,10),(1618,60,11)):
    q=np.random.default_rng(sd); y=CEF(x//16)*16; s.tube([(x,y-8),(x+q.uniform(-8,8),y+l*.4),(x+q.uniform(-14,14),y+l*.75),(x+q.uniform(-18,18),y+l)],[4.4,3.2,2,.8],66,'dwood',lambda u,L:-.1); s.tube([(x,y+l*.35),(x+q.uniform(8,16),y+l*.6),(x+q.uniform(10,22),y+l*.85)],[1.8,1.2,.6],65,'dwood',lambda u,L:-.3)
Y=FY(700); s.tube([(676,Y-7),(716,Y-9),(762,Y-7)],[8,7.4,6],60,'bone',lambda u,L:-1.1); s.k+=1; s.ball(772,Y-10,64,17,'teal',-.6,.62); moss(684,752,Y-15,80,5,6,.6)
for i in range(6):   # the ribs of a ship, black with age, stick out of the wall
    x=812+i*17; Y=FY(x); s.tube([(x,Y+2),(x-9+i*1.2,Y-34),(x+2+i*2,Y-66-6*(i%2))],[3.4,2.8,1.4],-34,'dwood',lambda u,L:.1)
s.tube([(806,FY(860)-24),(860,FY(860)-27),(912,FY(860)-22)],[2.2,2.2,2],-30,'dwood',lambda u,L:-.2)
for x,hh,w in ((1130,54,11),(1168,26,11),(1556,92,13),(1586,34,13)):   # pillars somebody carved a long time ago
    Y=FY(x); s.rect(x-w,Y-hh,x+w,Y+1,-10,'rock',lambda X,Yy,x=x,w=w:(-1.2 if (X-x+w)%6==0 else .2)+(.3 if X<x else -.4)); s.rect(x-w-3,Y-6,x+w+3,Y+1,-6,'rock',lambda X,Yy,Y=Y:.5 if Yy==Y-6 else -.1); hh in (54,92) and s.rect(x-w-3,Y-hh-6,x+w+3,Y-hh,-6,'rock',lambda X,Yy:.4)
s.rect(1186,FY(1190)-12,1212,FY(1200)-1,96,'rock',lambda X,Yy:(-1.2 if X%6==0 else .1)+(.4 if Yy<FY(1190)-9 else 0))
X0=1432; Y=FY(X0)   # the back and ribs of something that was much bigger than Mother Tooth
s.tube([(X0-46,Y-40),(X0,Y-58),(X0+52,Y-44),(X0+84,Y-10)],[3.6,4.6,4,2],-26,'bone',lambda u,L:-.7+(.4 if int(L/6)%2 else 0))
for i in range(7): x=X0-40+i*17; y=Y-44-11*math.sin(i/6*3.14); s.tube([(x,y),(x-10,y+22),(x-3,Y+2)],[2.4,2.2,1.2],-24,'bone',lambda u,L:-.9)
s.k+=1; s.ball(X0-66,Y-11,58,13,'bone',-.8,.8); s.k+=1; s.ball(X0-70,Y-13,72,3.8,'dwood',-3); [s.rect(X0-78+i*4,Y-3,X0-76+i*4,Y,74,'bone',lambda X,Yy:-.4) for i in range(5)]
for x in (264,590,934,1246,1350,1532): Y=FY(x); [(setattr(s,'k',s.k+1),s.ball(x+a,Y-r*.6,58+a*.1,r,'rock',.15*(i%2),.85)) for i,(a,r) in enumerate(((0,6),(9,4.4),(-8,3.6),(4,3)))]
# the nest: moss, rags, and in the middle a little wooden boat
Y=FY(1030); [s.ball(1030+a,Y-1-abs(a)*-.06,102+abs(a)*.1,3.6,'kelp',-.4+.3*(int(a)%2),.7) for a in range(-34,35,4)]; s.k+=1; s.rect(1006,Y-6,1024,Y-3,108,'cloth',lambda X,Y:-.4 if X%4 else -1.2); s.poly([(1030,Y-7),(1050,Y-7),(1046,Y-2),(1034,Y-2)],112,'wood',lambda X,Y:.4); beam(1040,Y-7,1040,Y-20,.6,113,'wood'); s.poly([(1041,Y-19),(1048,Y-10),(1041,Y-9)],113,'bone',lambda X,Y:.4); glow(1040,Y-12,26,.4)
""".replace("CEY(x)","(CEF(x))*16"),0,0) if g.__setitem__('CEF',CE) is None else None
s.glow[:]=[q_ for q_ in s.glow if tuple(q_[3])==(255,170,80)]; g['LAMPS'][:]=[q_ for q_ in g['LAMPS'] if q_[3]==0]   # mushrooms do not shine any more
def day(x,y):   # a little grey light comes down through cracks in the roof
    o=np.zeros_like(x)
    for cx,w,k in ((230,60,.5),(520,80,.8),(1030,86,.75),(1400,120,.85),(1590,60,.45)): c=cx+(y-300)*.12; o+=k*np.clip(1.2-np.abs(x-c)/(w+(y-120)*.12),0,1)**1.3*np.clip((y-60)/160,0,1)
    return o*.5
DUSK=np.array((.62,.72,.74)); plainly(g); NN=g['e']['N']; mq=(s.m==NN['teal'])|(s.m==NN['coral']); s.add[mq]=np.minimum(s.add[mq],.55); sh=shade(g,amb=np.array((.21,.24,.235)),sun=day); DD=np.zeros((CH,CW))   # deep in the rock it gets dark
for y in range(CH):
    for x in range(CW):
        if not OPEN[y,x]: DD[y,x]=min([math.hypot(a-x,b-y) for a in range(max(0,x-6),min(CW,x+7)) for b in range(max(0,y-6),min(CH,y+7)) if OPEN[b,a]] or [9])
fa=np.array(Image.fromarray((np.clip(1.25-DD*.24,.06,1)*255).astype('uint8')).resize((TWD//2,THT//2),Image.BILINEAR)).astype(float)/255;  cave=store('cave',(sh[0],Image.fromarray((np.array(sh[1])*np.clip(fa,.04,1)[...,None]).astype('uint8'),'RGB'),sh[2])); META.update(lamps=g['LAMPS'],GR=[GR(x) for x in range(CW)],CE=[CE(x) if C0(x)<99 else 99 for x in range(CW)],W=CW,H=CH)
# far behind: mushrooms and pillars in green mist
b=world(560,340); y,x=np.mgrid[0:340,0:560].astype(float); C=np.array(b['hexs']('#060a0a #0a1110 #0e1816 #14211e #1c2c27 #263a33 #33493f'),float); v=1+3.2*np.exp(-((y-210)/90)**2); bk=C[np.clip(np.round(v),0,6).astype(int)]; r=rng(5); X=np.arange(560)
for lay,(col,n) in enumerate((('#121d1a',12),('#0b1312',10))):
    q=np.zeros((340,560),bool)
    for i in range(n):
        c=r.integers(0,560); hh=r.integers(70,190); w=r.integers(18,52); st=max(3,w//7); top=340-hh-20*(1-lay); q|=(abs(x-c)<st)&(y>top); q|=(((x-c)/w)**2+((y-top)/(w*.5))**2<1)&(y<top+3)
        c=r.integers(0,560); w=r.integers(8,26); hh=r.integers(40,150); q|=(abs(x-c)<w*np.clip(1-y/hh,0,1)**.8)
    bk[q]=np.array(b['hexs'](col)[0],float)
save('back',Image.fromarray(np.dstack([np.clip(bk,0,255),np.full(bk.shape[:2],255)]).astype('uint8'),'RGBA'),32)
atlas('rat',rats5.SMALL,0,72,50,.42,38,None,40,640); atlas('mother',rats5.MOTHER,1,216,140,1.,110,True,64,1600)
# ================================================================ the memory: a cabin in a ship, eight small beds, somebody sings
g=world(480,270); s=g['s']; exec(WIN,g)
def boards(q,w,h,fl,ro=14):
    y,x=np.mgrid[0:h,0:w]; C=np.array(q['hexs']('#15100d #211914 #2f241c #3f3126 #524133 #685443 #806a55'),float); v=3.+np.where(y%ro==0,-2.2,np.where(y%ro==1,.8,0))+np.where((x+(y//ro)*57)%118==0,-1.8,0)+((((x+(y//ro)*57)//118)*7+(y//ro)*3)%5-2)*.3; bg=C[np.clip(np.round(v),0,6).astype(int)]; v2=np.where(y<fl+3,5.2,3.6-(y-fl-3)/9)+np.where((x)%38==0,-2.2,0); return np.where((y>=fl)[...,None],C[np.clip(np.round(v2),0,6).astype(int)],bg)
CAB="""
s.rect(0,18,479,28,20,'wood',lambda X,Y:.8 if Y<20 else -.4); [s.rect(x,28,x+9,215,20,'wood',lambda X,Y:-.3) for x in (4,236,466)]
for j in range(8):
    x=(150 if j<4 else 178)+ (j%4)*70+(0); y=206 if j<4 else 122
    s.rect(x-30,y-6,x+30,y+(9 if j<4 else 4),60,'dwood',lambda X,Y:.4 if Y<y-3 else -.4); s.rect(x-32,y-26,x-29,y+(9 if j<4 else 6),64,'wood'); s.rect(x+29,y-20,x+32,y+(9 if j<4 else 6),64,'wood'); j>3 and [s.tube([(x+a,28),(x+a,y-20)],[.8,.8],58,'rope') for a in (-30,30)]
    s.k+=1; s.ball(x-20,y-8,70,8,'bone',-.6,.5); s.k+=1; s.ball(x-17,y-11,76,6.4,('rock','rope','iron','bone')[j%4],.1); [s.rect(x-19+e,y-11,x-17+e,y-11,90,'dwood',lambda X,Y:-3) for e in (0,5)]
    s.tube([(x-9,y-8),(x+6,y-11),(x+25,y-6)],[6,8,5],72,('cloth','kelp','iron','teal','rust','cloth','teal','kelp')[j],lambda u,L:-.3 if int(L/4)%2 else .1)
s.k+=1; port(300,66,40,11); s.rect(60,196,78,199,60,'wood'); [s.rect(x,200,x+1,215,60,'wood') for x in (62,75)]; lantern(96,150,90,120,1.5); s.tube([(96,28),(96,146)],[.7,.7],80,'iron'); s.rect(380,212,408,215,60,'cloth',lambda X,Y:-.6); moss(0,1,0,0)
"""
ground(g,lambda x:215,20); BGC=boards(g,480,270,215); at(g,CAB,0,0); mem=store("mem",shade(g,np.array((.07,.075,.11)),BGC,reach=2.2),128); META["memlamp"]=[96,152]
g=world(480,270); s=g['s']; exec(WIN,g); ground(g,lambda x:215,20)
CB2=CAB.replace("s.k+=1; s.ball(x-17,y-11,76,6.4,('rock','rope','iron','bone')[j%4],.1); [s.rect(x-19+e,y-11,x-17+e,y-11,90,'dwood',lambda X,Y:-3) for e in (0,5)]","pass").replace("s.tube([(x-9,y-8),(x+6,y-11),(x+25,y-6)],[6,8,5],72,","s.tube([(x+4,y-6),(x+14,y-5),(x+27,y+4)],[3,4,3],72,"); assert CB2.count('pass')==1
at(g,CB2,0,0); A2=shade(g,np.array((.07,.075,.11)),BGC,reach=2.2)[0]
for j in range(8):
    x=(150 if j<4 else 178)+(j%4)*70; y=206 if j<4 else 122; q=plain(92,60); rats5.rat(q,44,56,.62,(rats5.LAY if j%3 else rats5.SMALL['eat'][0][4]),0); im=shade(q)[0].transpose(Image.FLIP_LEFT_RIGHT); A2.alpha_composite(im,(x-46,y-6-56))
save('mem2',A2,128)
fr=[folk5.frame(plain,'sweep',f) for f in (0,10,12)]; im=Image.new('RGBA',(64*3,60)); [im.paste(shade(q)[0],(i*64,0)) for i,q in enumerate(fr)]; save('mum',im,40)
g=plain(30,26); s=g['s']; s.poly([(3,15),(27,15),(23,22),(7,22)],10,'wood',lambda X,Y:.3 if Y<17 else -.5); g['beam'](15,15,15,2,.7,9,'wood'); s.poly([(16,3),(25,13),(16,14)],9,'bone',lambda X,Y:.3); save('boat',shade(g)[0],24)
# what you get: 24x24 pictures
def icon(n,code):
    g=plain(24,24); exec(code,g); save(n,shade(g)[0],24)
icon('i_tooth',"s.tube([(7,5),(9,12),(15,19)],[4.2,3.4,.8],10,'bone',lambda u,L:.2); s.k+=1; s.ball(7,5,16,3.6,'rock',-.6)")
icon('i_tail',"[(s.k.__add__(0),setattr(s,'k',s.k+1),s.ball(5+i*4.4,16-i*2.4+i*i*.25,10-i,5-i*.8,'rock',.2*(i%2))) for i in range(4)]; s.ball(6,10,18,2,'kelp',.4)")
icon('i_heart',"s.k+=1; [s.ball(12+a,11+b,8,r,'coral',.1) for a,b,r in ((-3.4,-2,5.6),(3.4,-2,5.6),(0,3,6),(0,6,3.6))]; s.k+=1; s.tube([(11,3),(13,8),(10,12),(13,17)],[.9]*4,20,'gold',lambda u,L:1.3)")
js="// © 2026 Isaac Flake. All Rights Reserved.\n// v4huntpics (this site): the pictures of the first hunt, made by previews/tools/hunt5.py. Do not change them here.\n(function (RW) { RW.v4huntPics = "+json.dumps({'img':OUT,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n"
open(sys.argv[1],'w').write(js); print(len(js)//1024,'KB in all')
if len(sys.argv)>2:
    o=Image.new('RGBA',(TWD,THT+280),(8,12,11,255)); o.paste(Image.fromarray(np.clip(bk,0,255).astype('uint8')).resize((TWD,THT)).convert('RGBA'),(0,0)); o.alpha_composite(cave); o.paste(mem,(0,THT+6)); o.convert('RGB').save(sys.argv[2])
