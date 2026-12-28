# © 2026 Isaac Flake. All Rights Reserved.
# the first hunt, "Little Teeth" (Caleb 2026-12-28, boxes 68-73): a small moss and mushroom cave out of blocks, small stone rats, the bigger rat, and the memory in her heart stone. python3 hunt5.py <v4huntpics.js> [preview.png]
import os, sys
__file__=os.path.abspath(__file__); D_=os.path.dirname(__file__); exec(open(os.path.join(D_,'town5head.py')).read())
t5=open(os.path.join(D_,'town5.py')).read(); rng=np.random.default_rng
# ================================================================ the rats
RW_,RH_=48,48; MW,MH=152,104
def rat(g,X,Y,k,P):   # X,Y: middle of the feet. k: size. P: pose (spine, head, legs, tail, mouth)
    s=g['s']; big=k>.8; hip,mid,sh,hd=[(X+a*k,Y-b*k) for a,b in P['sp']]; m=P.get('mouth',0); lx=P.get('look',0)
    # tail: a string of stones, thinner to the end
    s.k+=1; T=P['tail']; n=len(T); 
    for i,(a,b) in enumerate(T): s.k+=1; s.ball(X+a*k,Y-b*k,14,max(1,(7.2-4.6*i/(n-1))*k),'rock',-.3+.3*(i%2),.92)
    # far legs, near legs
    def leg(x0,y0,x1,y1,z,r,far): s.tube([(x0,y0),((x0+x1)/2+(-2.5 if x0<X else 2)*k,(y0+y1)/2),(x1,y1-1.6*k)],[r*k,r*.72*k,r*.5*k],z,'rock',lambda u,L:-1.1 if far else -.2); s.k+=1; s.ball(x1+2*k,y1-1.8*k,z+2,max(1.2,3.1*k),'rock',-1.1 if far else 0,.62); [s.rect(x1+(3+q*2)*k,y1-2*k,x1+(4+q*2)*k,y1-1,z+9,'bone',lambda p,q_:-.6 if far else .4) for q in range(2 if big else 1)]
    L=P['legs']; leg(hip[0]+5*k,hip[1]+6*k,X+L[1][0]*k,Y-L[1][1]*k,6,9,True); leg(sh[0]+5*k,sh[1]+8*k,X+L[3][0]*k,Y-L[3][1]*k,6,7.5,True)
    # body: big stones, a hump, moss on the back
    s.tube([hip,mid,sh],[15*k,18.5*k,14.5*k],20,'rock',lambda u,L:-.25+(.45 if int(L/(9*k+.1))%2 else -.2)*(.8 if big else .3),step=max(.8,1.2*k)); s.tube([sh,((sh[0]+hd[0])/2,(sh[1]+hd[1])/2),hd],[14*k,11.5*k,9.5*k],24,'rock',lambda u,L:-.1,step=.9)
    r=rng(3)
    if big:
        for i in range(15):
            u=i/14; a=hip[0]+(sh[0]-hip[0])*u; b=(hip[1]*(1-u)+sh[1]*u)-math.sin(u*3.14)*4*k-15*k; s.k+=1; s.poly([(a-5*k,b+6*k),(a+4*k,b+5*k),(a+r.normal(-2,2)*k,b-r.uniform(3,9)*k)],44,'rock',lambda p,q:.3)
        for i in range(26): u=r.random(); a=hip[0]+(sh[0]-hip[0])*u+r.normal(0,4)*k; b=(hip[1]*(1-u)+sh[1]*u)-r.uniform(9,17)*k; s.k+=1; s.ball(a,b,40,r.uniform(1.8,3.4)*k,'kelp',r.uniform(-.2,.8),.7)
    else: s.k+=1; [s.ball(hip[0]+(sh[0]-hip[0])*u,(hip[1]*(1-u)+sh[1]*u)-14.5*k,30,2.8*k,'kelp',.3,.6) for u in (.1,.35,.62)]
    leg(hip[0]-2*k,hip[1]+6*k,X+L[0][0]*k,Y-L[0][1]*k,34,10,False); leg(sh[0]-1*k,sh[1]+8*k,X+L[2][0]*k,Y-L[2][1]*k,36,8,False)
    # head: a long snout, round ears, two long teeth
    a=P.get('ha',0.12); ca,sa=math.cos(a),math.sin(a); H=lambda u,v:(hd[0]+(u*ca-v*sa)*k,hd[1]+(u*sa+v*ca)*k)
    e2=H(-6,-10); s.k+=1; s.ball(e2[0]+3*k,e2[1],30,5.2*k,'rock',-.9); s.tube([H(-2,0),H(9,1),H(19,3)],[10*k,8*k,3.6*k],38,'rock',lambda u,L:.05,step=.8)
    if m>0: s.tube([H(2,6+m*5),H(10,8+m*7),H(16,7+m*8)],[4*k,3.4*k,2*k],36,'rock',lambda u,L:-.7); s.poly([H(4,5),H(18,5),H(15,7+m*7),H(6,7+m*5)],45,'cloth',lambda p,q:-1.6)
    [s.poly([H(13+q*3,5),H(16+q*3,5),H(14.6+q*3,13+(2 if q==0 else 0))],52+q,'bone',lambda p,q_:.7) for q in range(2)]
    e1=H(-8,-9); s.k+=1; s.ball(e1[0],e1[1],46,6*k,'rock',.2); s.k+=1; s.ball(e1[0]+.8*k,e1[1]+.8*k,49,3.5*k,'coral',-1.2)
    s.k+=1; n1=H(21,1); s.ball(n1[0],n1[1],50,max(1.,2.4*k),'coral',-.6); ey=H(5,-3.4)
    global EYE; EYE=[round(ey[0]),round(ey[1])] if P.get('eye',1) else None
    if P.get('eye',1): 
        w=max(1,round(1.7*k)); s.rect(round(ey[0])-w,round(ey[1])-w,round(ey[0])+w,round(ey[1])+(w if big else 0),60,'dwood',lambda p,q:-3); s.rect(round(ey[0]),round(ey[1])-(w>1),round(ey[0])+(1 if big else 0),round(ey[1]),61,'gold',lambda p,q:1.5)
    else: s.rect(round(ey[0]-2*k),round(ey[1]),round(ey[0]+2*k),round(ey[1]),60,'dwood',lambda p,q:-3)
    [s.tube([H(18,3+q),H(25,1+q*3.4),H(31,2+q*5)],[.45]*3,56,'bone',lambda u,L:-.6) for q in (0,1)] if big else None
def curve(x0,y0,a0,da,n,st):   # a tail
    P=[];x,y,a=x0,y0,a0
    for i in range(n): P.append((x,y)); x-=math.cos(a)*st; y+=math.sin(a)*st; a+=da
    return P
ST=((-26,30),(0,36),(22,32),(40,33)); LG=((-30,0),(-18,0),(18,0),(28,0)); TL=curve(-38,26,-.25,.13,11,5.4)
def P_(**o): d=dict(sp=ST,legs=LG,tail=TL,mouth=0,ha=.12); d.update(o); return d
def sh_(P,dx,dy): return tuple((a+dx,b+dy) for a,b in P)
def walk(i,n,A=11,up=6,bob=2.5):
    L=[]
    for bx,ph in ((-28,0),(-20,.5),(20,.55),(28,.05)): u=(i/n+ph)%1; L.append((bx+A*math.cos(u*6.283),max(0,math.sin(u*6.283))*up))
    b=bob*math.sin(i/n*12.566); return P_(sp=tuple((a,q+b*(1 if j<2 else -.6)) for j,(a,q) in enumerate(ST)),legs=tuple(L),tail=curve(-38,26+b,-.25+.12*math.sin(i/n*6.283),.13,11,5.4))
REAR=((-24,24),(-12,44),(-2,66),(12,82)); RL=((-30,0),(-14,0),(18,72),(24,64))
SM=dict(   # the small ones
 idle0=P_(),idle1=P_(sp=sh_(ST,0,1)[:3]+((41,30),),ha=.3), **{'run%d'%i:walk(i,4,15,9,3.5) for i in range(4)}, crouch=P_(sp=((-28,22),(-4,26),(16,20),(35,19)),tail=curve(-40,20,.5,.1,11,5.4),mouth=.5), leap=P_(sp=((-26,30),(0,38),(24,38),(43,42)),legs=((-46,6),(-40,2),(38,14),(44,18)),tail=curve(-38,28,.1,-.06,11,5.4),mouth=1.2,ha=-.1), skid=P_(sp=((-22,26),(2,28),(22,20),(40,18)),legs=((-24,0),(-12,0),(32,0),(40,0)),mouth=.3), hurt=P_(sp=((-28,28),(-4,38),(18,36),(32,44)),ha=-.7,mouth=1,tail=curve(-40,26,.7,.05,11,5)), squeak=P_(sp=REAR,legs=RL,mouth=1.3,ha=-.5,tail=curve(-34,16,-.1,.1,11,5.4)), sleep=P_(sp=((-18,17),(0,20),(16,15),(27,11)),legs=((-22,0),(-10,0),(12,0),(18,0)),tail=curve(-28,10,-.2,.02,11,5),eye=0,ha=.2))
SK=['idle0','idle1','run0','run1','run2','run3','crouch','leap','skid','hurt','squeak','sleep','dead']
MO=dict(  # the bigger one
 idle0=P_(),idle1=P_(sp=((-26,29),(0,37.5),(22,33),(40,32)),ha=.18), **{'walk%d'%i:walk(i,6) for i in range(6)}, rear=P_(sp=REAR,legs=RL,ha=-.1,tail=curve(-34,16,-.1,.06,11,5.4)), slam=P_(sp=((-26,28),(-4,40),(18,44),(34,42)),legs=((-32,0),(-16,0),(38,34),(42,28)),ha=.3,mouth=.6), roar=P_(sp=((-28,28),(-4,38),(20,40),(38,48)),ha=-.45,mouth=1.6), low=P_(sp=((-28,26),(-4,30),(18,24),(38,20)),ha=.05,mouth=.4,tail=curve(-40,24,.9,-.05,11,5.6)),
 whip0=P_(sp=((-24,26),(-2,32),(18,28),(36,26)),ha=.1,mouth=.5,tail=curve(-36,26,1.2,.10,11,6)), whip1=P_(sp=((-24,28),(0,34),(20,30),(38,30)),mouth=1,tail=curve(-36,24,.0,.0,11,7)), whip2=P_(sp=((-24,28),(0,34),(20,30),(38,30)),mouth=1,tail=curve(-36,20,-.35,.05,11,6.6)),
 dig0=P_(sp=((-24,36),(0,32),(20,20),(34,10)),ha=.9,legs=((-30,0),(-18,0),(30,2),(38,8))), dig1=P_(sp=((-24,38),(0,32),(20,18),(34,8)),ha=.9,legs=((-30,0),(-18,0),(38,8),(30,2))), flinch=P_(sp=((-30,28),(-8,38),(12,36),(26,46)),ha=-.6,mouth=1.2,legs=((-34,0),(-22,0),(10,0),(22,4))), tired=P_(sp=((-26,26),(0,31),(20,24),(38,14)),ha=.35,mouth=.7), hug=P_(sp=((-20,17),(0,21),(18,15),(30,10)),legs=((-24,0),(-10,0),(14,0),(20,0)),tail=curve(-32,8,-.1,-.01,11,5.2),eye=0,ha=.25))
MK=['idle0','idle1']+['walk%d'%i for i in range(6)]+['rear','slam','roar','low','whip0','whip1','whip2','dig0','dig1','flinch','tired','hug','up']+['ball%d'%i for i in range(8)]
def small(n):
    g=plain(RW_,RH_)
    if n=='dead': rat(g,24,RH_-4,.4,SM['sleep']); return g
    rat(g,23,RH_-4,.4,SM[n]); return g
def ballrat(i):
    g=plain(MW,MH); s=g['s']; cx,cy,R=76,MH-6-27,27; r=rng(8); a0=i/8*1.5708*4/4; s.k+=1; s.ball(cx,cy,0,R-1,'rock',-.5)
    a0=i/8*6.2832
    for ring,(n,q,rr) in enumerate(((9,.8,8.2),(6,.45,9),(1,0,9))):
        for j in range(n): a=a0+j/n*6.283+ring; s.k+=1; s.ball(cx+math.cos(a)*R*q,cy+math.sin(a)*R*q,16+ring*4,rr,'rock',((j*7+ring*3)%5-2)*.18,.95)
    for j in range(7): a=a0+.5+j*.21; s.k+=1; s.ball(cx+math.cos(a)*R*.93,cy+math.sin(a)*R*.93,34,3,'kelp',.2)
    for j in range(8): a=a0+2.4+j*.24; s.k+=1; s.ball(cx+math.cos(a)*R*(.98-.03*j),cy+math.sin(a)*R*(.98-.03*j),36,4-.3*j,'rock',.4)
    return g
def mother(n):
    if n.startswith('ball'): return ballrat(int(n[4:]))
    g=plain(MW,MH)
    if n=='up': rat(g,70,MH-6,1.,P_(sp=((-6,10),(-6,38),(0,64),(14,78)),legs=((-20,0),(8,0),(-20,58),(24,52)),ha=-.9,mouth=1.6,tail=[(-6,6)]*2)); return g
    rat(g,72,MH-6,1.,MO[n]); return g
EYE=None; EYES={}
def sheet(fn,keys,w,h):
    global EYE
    im=Image.new('RGBA',(w*len(keys),h)); E_=[]
    for i,k in enumerate(keys): EYE=None; im.paste(shade(fn(k))[0],(i*w,0)); E_.append(EYE)
    EYES[fn.__name__]=E_; return im
if __name__=='__main__' and len(sys.argv)>1 and sys.argv[1]=='rats':
    a=sheet(small,SK,RW_,RH_); b=sheet(mother,MK,MW,MH); o=Image.new('RGB',(MW*8,RH_*2*2+MH*4),(58,54,58)); q=a.resize((a.width*1,a.height*1),0); q2=a.resize((a.width*2,a.height*2),0); o.paste(q2,(0,0),q2); o.paste(b.crop((0,0,MW*8,MH)),(0,136),b.crop((0,0,MW*8,MH)))
    for r in range(1,4):
        c=b.crop((MW*8*r,0,MW*8*(r+1),MH)); o.paste(c,(0,136+MH*r),c) if 136+MH*r<o.height else None
    o=o.crop((0,0,MW*8,136+MH*4)); o.save('/tmp/rats.png'); sys.exit()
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
src=t5[t5.index("def blocks(g):"):t5.index("g=world(TWD,THT)")]; exec(src.replace("N7[Y,X]>.8 and not up and b<7","(N7[Y,X]>.62 and not up and b<9 or N7[Y,X]>.8 and k==2)").replace("if q2>.13 or k==1 else 'dwood'","")); 
g=world(TWD,THT); s=g['s']; exec(WIN,g)
def wall(g):   # the wall far behind, darker, in bigger soft stones
    F=g['S'].flat; N3,N7,N20=g['N3'],g['N7'],g['N20']
    for y in range(CH):
        for x in range(CW):
            if not W0[y,x]: continue
            q=hsh[y//2,x//2]; e=[W0[y,x-1] or not OPEN[y,x-1],W0[y,min(CW-1,x+1)] or not OPEN[y,min(CW-1,x+1)],W0[y-1,x] or not OPEN[y-1,x],W0[min(CH-1,y+1),x] or not OPEN[min(CH-1,y+1),x]]
            def f(X,Y,x0=x*16,y0=y*16):
                a,b=X-x0,Y-y0
                if (not e[0] and a<3*N3[Y,X]) or (not e[1] and a>15-3*N3[Y,X]) or (not e[2] and b<3*N3[Y,X]) or (not e[3] and b>15-3*N3[Y,X]): return None
                v=-1.75+(q-.5)*.7+(N7[Y,X]-.5)*1.5+(N3[Y,X]-.5)*.8
                if ((x%2==0 and a==0) or (y%2==0 and b==0)) and N7[Y,X]>.3: v-=.8
                return ('kelp',v-.2) if N20[Y,X]*.7+N7[Y,X]*.4>.74 else v
            F(s,f,(x*16,y*16,x*16+15,y*16+15),-60,'rock',((q-.5)*.5,-.3,1),False)
s.k+=1; wall(g); s.k+=1; blocks(g)
FY=lambda x:GR(int(x)//16)*16
g['FY']=FY
exec("""
def bigmush(x,h,r,z,mat,c,lean=0,sd=1):
    y=FY(x); q=np.random.default_rng(sd); s.tube([(x,y+3),(x+lean*.4,y-h*.5),(x+lean,y-h)],[r*.24+2,r*.17+1.4,r*.2+1],z,'bone',lambda u,L:-1.2+.5*math.sin(L*.9)); s.k+=1; s.ball(x+lean,y-h,z+4,r,mat,-.5,.52); s.k+=1; s.rect(x+lean-r*.86,y-h+r*.1,x+lean+r*.86,y-h+r*.2,z+r+6,'bone',lambda X,Y:-.6 if (X%3) else -1.8)
    [s.ball(x+lean+a*r,y-h-r*.52*math.sqrt(max(0,1-a*a))*b,z+r+5,q.uniform(1.4,2.8),'bone',-.2,.7) for a,b in ((-.55,.6),(-.2,.85),(.18,.5),(.5,.75),(.72,.3))]; glow(x+lean,y-h+r*.3,r*1.7,.5,c)
""",g)
TE,CO=(90,255,220),(255,140,100)
at(g,"""
for x,h,r,z,m,c,l,sd in ((398,96,34,-20,'teal',(90,255,220),8,1),(470,58,22,-16,'coral',(255,140,100),-6,2),(560,120,40,-24,'teal',(90,255,220),-10,3),(620,50,18,-12,'coral',(255,140,100),4,4),(940,88,32,-20,'coral',(255,140,100),6,5),(1090,112,38,-24,'teal',(90,255,220),-8,6),(1262,60,24,-18,'teal',(90,255,220),6,7),(1330,150,46,-28,'coral',(255,140,100),10,8),(1510,104,36,-24,'teal',(90,255,220),-12,9),(1600,170,50,-30,'teal',(90,255,220),-8,10),(1630,56,20,-14,'coral',(255,140,100),2,11)): bigmush(x,h,r,z,m,c,l,sd)
for i,(x,m) in enumerate(((60,0),(180,1),(262,0),(330,0),(440,1),(520,0),(672,0),(770,1),(850,0),(1010,0),(1050,1),(1150,0),(1222,1),(1300,0),(1420,1),(1560,0),(1640,0))): cluster(x,FY(x),99,i+3,'coral' if m else 'teal',(255,140,100) if m else (90,255,220))
r=np.random.default_rng(4)
for i in range(60): x=float(r.uniform(56,1640)); fern(x,FY(x),99+i*.01,.6+.5*float(r.random()))
x=50
while x<1646: moss(x,min(x+30,1646),FY(x+8)+3,100,int(x),7,.6); x+=30
for i in range(34): x=int(r.uniform(4,101)); y=CEY(x); vine(x*16+8+r.uniform(-5,5),y-2,y+r.uniform(20,90),72,2)
for i in range(30): x=int(r.uniform(3,102)); moss(x*16,x*16+15,CEY(x)+1,96,i+200,13,.8)
# what hunters left behind: a lamp at the lift, a broken cart, claw marks
lantern(150,344,110,40,.9); s.rect(150,350,151,367,105,'wood'); lantern(1190,396,110,32,.6); s.rect(1190,402,1191,FY(1190)-1,105,'wood'); s.rect(196,376,228,380,104,'dwood',lambda X,Y:-1 if X%7==0 else .2); s.k+=1; s.ball(200,381,106,5,'wood',-.4); beam(222,378,240,366,1.2,105,'wood')
for x in (900,908,916,1238,1246,1254): beam(x,300 if x<1000 else 330,x+9,340 if x<1000 else 372,1.1,-20,'dwood')
# the nest: moss, rags, and in the middle a little wooden boat
Y=FY(1030); [s.ball(1030+a,Y-1-abs(a)*-.06,102+abs(a)*.1,3.6,'kelp',-.4+.3*(int(a)%2),.7) for a in range(-34,35,4)]; s.k+=1; s.rect(1006,Y-6,1024,Y-3,108,'cloth',lambda X,Y:-.4 if X%4 else -1.2); s.poly([(1030,Y-7),(1050,Y-7),(1046,Y-2),(1034,Y-2)],112,'wood',lambda X,Y:.4); beam(1040,Y-7,1040,Y-20,.6,113,'wood'); s.poly([(1041,Y-19),(1048,Y-10),(1041,Y-9)],113,'bone',lambda X,Y:.4); glow(1040,Y-12,26,.4)
""".replace("CEY(x)","(CEF(x))*16"),0,0) if g.__setitem__('CEF',CE) is None else None
sh=shade(g,amb=np.array((.20,.235,.215))); DD=np.zeros((CH,CW))   # deep in the rock it gets dark
for y in range(CH):
    for x in range(CW):
        if not OPEN[y,x]: DD[y,x]=min([math.hypot(a-x,b-y) for a in range(max(0,x-6),min(CW,x+7)) for b in range(max(0,y-6),min(CH,y+7)) if OPEN[b,a]] or [9])
fa=np.array(Image.fromarray((np.clip(1.25-DD*.24,.06,1)*255).astype('uint8')).resize((TWD//2,THT//2),Image.BILINEAR)).astype(float)/255; fa=np.floor(fa*12+np.tile(BA,(THT//8+1,TWD//8+1))[:THT//2,:TWD//2])/12; cave=store('cave',(sh[0],Image.fromarray((np.array(sh[1])*np.clip(fa,.04,1)[...,None]).astype('uint8'),'RGB'),sh[2])); META.update(lamps=g['LAMPS'],GR=[GR(x) for x in range(CW)],CE=[CE(x) if C0(x)<99 else 99 for x in range(CW)],W=CW,H=CH)
# far behind: mushrooms and pillars in green mist
b=world(560,340); y,x=np.mgrid[0:340,0:560].astype(float); C=np.array(b['hexs']('#060a0a #0a1110 #0e1816 #14211e #1c2c27 #263a33 #33493f'),float); v=1+3.2*np.exp(-((y-210)/90)**2)+BA[y.astype(int)%4,x.astype(int)%4]-.5; bk=C[np.clip(np.round(v),0,6).astype(int)]; r=rng(5); X=np.arange(560)
for lay,(col,n) in enumerate((('#121d1a',12),('#0b1312',10))):
    q=np.zeros((340,560),bool)
    for i in range(n):
        c=r.integers(0,560); hh=r.integers(70,190); w=r.integers(18,52); st=max(3,w//7); top=340-hh-20*(1-lay); q|=(abs(x-c)<st)&(y>top); q|=(((x-c)/w)**2+((y-top)/(w*.5))**2<1)&(y<top+3)
        c=r.integers(0,560); w=r.integers(8,26); hh=r.integers(40,150); q|=(abs(x-c)<w*np.clip(1-y/hh,0,1)**.8)
    bk[q]=np.array(b['hexs'](col)[0],float)
    for i in range(16): c=int(r.integers(0,560)); d=int(r.integers(150,320)); q2=q[d,c]; bk[d:d+1,c:c+2]=(70,130,112) if q2 else bk[d:d+1,c:c+2]
save('back',Image.fromarray(np.dstack([np.clip(bk,0,255),np.full(bk.shape[:2],255)]).astype('uint8'),'RGBA'),32)
save('rat',sheet(small,SK,RW_,RH_),48); META['rat']=dict(keys=SK,w=RW_,h=RH_,eyes=EYES['small']); mk_=[MK[:12],MK[12:]]
im=Image.new('RGBA',(MW*12,MH*3)); [im.paste(q_.crop((i*MW,0,i*MW+MW,MH)),((i%12)*MW,(i//12)*MH)) for q_ in [sheet(mother,MK,MW,MH)] for i in range(len(MK))]; save('mother',im,64); META['mother']=dict(keys=MK,w=MW,h=MH,cols=12,eyes=EYES['mother'])
# ================================================================ the memory: a cabin in a ship, eight small beds, somebody sings
g=world(480,270); s=g['s']; exec(WIN,g)
def boards(q,w,h,fl,ro=14):
    y,x=np.mgrid[0:h,0:w]; C=np.array(q['hexs']('#15100d #211914 #2f241c #3f3126 #524133 #685443 #806a55'),float); v=3.+np.where(y%ro==0,-2.2,np.where(y%ro==1,.8,0))+np.where((x+(y//ro)*57)%118==0,-1.8,0)+((((x+(y//ro)*57)//118)*7+(y//ro)*3)%5-2)*.3; bg=C[np.clip(np.round(v),0,6).astype(int)]; v2=np.where(y<fl+3,5.2,3.6-(y-fl-3)/9)+np.where((x)%38==0,-2.2,0); return np.where((y>=fl)[...,None],C[np.clip(np.round(v2),0,6).astype(int)],bg)
at(g,"""
s.rect(0,18,479,28,20,'wood',lambda X,Y:.8 if Y<20 else -.4); [s.rect(x,28,x+9,215,20,'wood',lambda X,Y:-.3) for x in (4,236,466)]
for j in range(8):
    x=(150 if j<4 else 178)+ (j%4)*70+(0); y=206 if j<4 else 122
    s.rect(x-30,y-6,x+30,y+(9 if j<4 else 4),60,'dwood',lambda X,Y:.4 if Y<y-3 else -.4); s.rect(x-32,y-26,x-29,y+(9 if j<4 else 6),64,'wood'); s.rect(x+29,y-20,x+32,y+(9 if j<4 else 6),64,'wood'); j>3 and [s.tube([(x+a,28),(x+a,y-20)],[.8,.8],58,'rope') for a in (-30,30)]
    s.k+=1; s.ball(x-20,y-8,70,8,'bone',-.6,.5); s.k+=1; s.ball(x-17,y-11,76,6.4,('rock','rope','iron','bone')[j%4],.1); [s.rect(x-19+e,y-11,x-17+e,y-11,90,'dwood',lambda X,Y:-3) for e in (0,5)]
    s.tube([(x-9,y-8),(x+6,y-11),(x+25,y-6)],[6,8,5],72,('cloth','kelp','iron','teal','rust','cloth','teal','kelp')[j],lambda u,L:-.3 if int(L/4)%2 else .1)
s.k+=1; port(300,66,40,11); s.rect(60,196,78,199,60,'wood'); [s.rect(x,200,x+1,215,60,'wood') for x in (62,75)]; lantern(96,150,90,120,1.5); s.tube([(96,28),(96,146)],[.7,.7],80,'iron'); s.rect(380,212,408,215,60,'cloth',lambda X,Y:-.6); moss(0,1,0,0)
""",0,0); mem=store('mem',shade(g,np.array((.07,.075,.11)),boards(g,480,270,215),reach=2.2),128); META['memlamp']=[96,152]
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
