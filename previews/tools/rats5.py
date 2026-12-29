# © 2026 Isaac Flake. All Rights Reserved.
# the stone rats and Mother Tooth, moving (Caleb 2026-12-28, box 75: "make animals have much much much more animations"; she is thin, bony, long-legged, with a broken face, moss and mushrooms on her back).
# Every movement is a list of poses; the pictures between them are worked out here. Used by hunt5.py. python3 rats5.py  -> /tmp/rats5.png
import math, numpy as np
rng=np.random.default_rng
# a pose: sp = hip, belly, shoulder (height above the floor), nk = head place, ha = head angle, m = mouth, legs = 4 feet [x, up] (back near, back far, front near, front far), tl = tail [start angle, bend, bend grows], sq = body fatter/thinner, roll = turned over (0..1), ear, eye
BASE=dict(hip=(-22,30),mid=(-2,34),sho=(20,31),hd=(40,33),ha=.12,m=0.,legs=((-27,0),(-17,0),(18,0),(27,0)),tl=(-.25,.13,0.),ear=0.,eye=1.,turn=0.,br=0.)
def P(b=None,**o): d=dict(b or BASE); d.update(o); return d
def mix(a,b,u):
    o={}
    for k in a:
        x,y=a[k],b[k]
        if k=='legs': o[k]=tuple(tuple(p+(q-p)*u for p,q in zip(i,j)) for i,j in zip(x,y))
        elif isinstance(x,tuple): o[k]=tuple(p+(q-p)*u for p,q in zip(x,y))
        else: o[k]=x+(y-x)*u
    return o
E_={'l':lambda u:u,'s':lambda u:u*u*(3-2*u),'i':lambda u:u*u,'o':lambda u:1-(1-u)**2,'b':lambda u:1-(1-u)**2+.12*math.sin(u*3.1416)}
def seq(keys,loop=False):   # [(pose, how many pictures to the next one, how), ...]
    F=[]; n=len(keys)
    for i,(p,c,h) in enumerate(keys):
        q=keys[(i+1)%n][0] if (loop or i<n-1) else p
        for j in range(c): F.append(mix(p,q,E_[h](j/c)))
    if not loop: F.append(keys[-1][0])
    return F
def shift(p,dx=0,dy=0,**o): d=dict(p); [d.__setitem__(k,(d[k][0]+dx,d[k][1]+dy)) for k in ('hip','mid','sho','hd')]; d.update(o); return d
def gait(b,n,A,up,bob,ph,stretch=0.,tilt=0.):
    F=[]
    for i in range(n):
        L=[]
        for j,(x,_) in enumerate(b['legs']):
            u=(i/n+ph[j])%1
            if u<.55: v=u/.55; L.append((x+A*(1-2*v),0.))
            else: v=(u-.55)/.45; L.append((x-A+2*A*(v*v*(3-2*v)),math.sin(v*3.1416)*up))
        a=i/n*6.2832; w=math.sin(a*(1 if stretch else 2)); s=stretch*math.sin(a)
        F.append(P(b,hip=(b['hip'][0]-s*3,b['hip'][1]+bob*w),mid=(b['mid'][0],b['mid'][1]+bob*.5*math.cos(a*(1 if stretch else 2))+abs(s)*1.5),sho=(b['sho'][0]+s*3,b['sho'][1]-bob*w*.9),hd=(b['hd'][0]+s*4,b['hd'][1]-bob*w*.5+tilt),legs=tuple(L),tl=(b['tl'][0]+.13*math.sin(a+1),b['tl'][1]+.03*math.sin(a),b['tl'][2])))
    return F
def rat(g,X,Y,k,p,kind):   # kind: 0 small, 1 Mother Tooth
    s=g['s']; N3=g['N3']; mo=kind==1; S1=1. if not mo else 1.; f=lambda q:(X+q[0]*k,Y-q[1]*k); hip,mid,sho,hd=f(p['hip']),f(p['mid']),f(p['sho']),f(p['hd']); br=p['br']
    R=(12.5,14.5+br,12.) if not mo else (9.5,7.2+br*.8,10.4+br); eye=None
    # the tail
    T=[]; x,y=p['hip'][0]-(9 if not mo else 7),p['hip'][1]+(-3 if not mo else 1); a,da,dd=p['tl']; n=11 if not mo else 15; st=5.2 if not mo else 5.6
    for i in range(n): T.append((x,max(2.2,y))); x-=math.cos(a)*st; y+=math.sin(a)*st; a+=da+dd*i
    for i,q in enumerate(T): s.k+=1; c=f(q); r=(5.6-3.9*i/(n-1)) if not mo else (4.8-2.4*i/(n-1)+(1.9 if i>n-4 else 0)); s.ball(c[0],c[1],10,max(.9,r*k),'rock',-.35+.3*(i%2),.94)
    # legs with a real knee: from the hip/shoulder to the foot, always as long as they are
    def leg(ax,ay,foot,z,back,far):
        tx,ty=X+foot[0]*k,Y-foot[1]*k-1.5*k; l1,l2=((12.5,13.5) if not mo else (19,21)) if back else ((11.5,12.5) if not mo else (18,20)); l1*=k; l2*=k; dx,dy=tx-ax,ty-ay; d=min(math.hypot(dx,dy),(l1+l2)*.995); d=max(d,abs(l1-l2)+.5); a0=math.atan2(dy,dx); c=(l1*l1+d*d-l2*l2)/(2*l1*d); b=math.acos(max(-1,min(1,c))); a1=a0-b if back else a0+b; kx,ky=ax+math.cos(a1)*l1,ay+math.sin(a1)*l1; ex,ey=ax+math.cos(a0)*d,ay+math.sin(a0)*d; t=(-1.0 if far else -.12)+(0 if mo else .35); w=(6.8,4.2,2.6) if not mo else (5.6,2.6,1.9)
        s.tube([(ax,ay),(kx,ky)],[w[0]*k,w[1]*k],z,'rock',lambda u,L:t); s.tube([(kx,ky),(ex,ey)],[w[1]*k,w[2]*k],z+1,'rock',lambda u,L:t); 
        if mo: s.k+=1; s.ball(kx,ky,z+3,3.6*k,'rock',t+.25)
        s.k+=1; s.ball(ex+1.8*k,ey,z+4,max(1.1,2.6*k),'rock',t+.1,.6)
        for q in range(3 if mo else 1): s.tube([(ex+(2+q*2.2)*k,ey),(ex+(4.4+q*2.4)*k,ey+1.4*k)],[max(.6,.9*k),.6],z+8,'bone',lambda u,L:-.3 if not far else -1.4)
    L=p['legs']; leg(hip[0]+3*k,hip[1]+3*k,L[1],-14,True,True); leg(sho[0]+4*k,sho[1]+4*k,L[3],-12,False,True)
    # body
    if not mo:
        s.tube([hip,mid,sho],[q*k for q in R],20,'rock',lambda u,L:.3+.12*math.sin(u*9),step=.7); s.tube([sho,((sho[0]+hd[0])/2,(sho[1]+hd[1])/2+1*k),hd],[11.4*k,9.6*k,8.2*k],22,'rock',lambda u,L:.35,step=.7); s.k+=1; [s.ball(hip[0]+(sho[0]-hip[0])*u,(hip[1]*(1-u)+sho[1]*u)-13*k,30,2.8*k,'kelp',.2,.6) for u in (.15,.42,.7)]
    else:
        s.tube([hip,mid,sho],[q*k for q in R],20,'rock',lambda u,L:-.6,step=.8)
        # the spine stands out, the ribs show
        for i in range(12):
            u=i/11; a=(1-u)**2*hip[0]+2*u*(1-u)*mid[0]+u*u*sho[0]; b=(1-u)**2*hip[1]+2*u*(1-u)*mid[1]+u*u*sho[1]-(8.4+2*math.sin(u*3.14))*k; s.k+=1; s.poly([(a-3.4*k,b+4*k),(a+3*k,b+4*k),(a-1.6*k,b-(4+2.4*((i*5)%3))*k)],46,'rock',lambda q,w:.35)
        for i in range(5):
            u=.44+i*.115; a=(1-u)**2*hip[0]+2*u*(1-u)*mid[0]+u*u*sho[0]; b=(1-u)**2*hip[1]+2*u*(1-u)*mid[1]+u*u*sho[1]; h=(8+i*.9+br)*k; s.tube([(a+1*k,b-h*.75),(a-2.6*k,b+h*.1),(a-.6*k,b+h*.98)],[1.5*k,1.7*k,1.1*k],36,'rock',lambda q,w:.55)
        s.tube([sho,((sho[0]*.55+hd[0]*.45),(sho[1]*.55+hd[1]*.45)+2*k),(hd[0]-4*k,hd[1])],[8.6*k,5.4*k,5.8*k],24,'rock',lambda u,L:-.35+.3*(int(L/(4*k))%2),step=.8)
        r=rng(3)   # moss and mushrooms grow on her
        for i in range(34):
            u=r.random(); a=(1-u)**2*hip[0]+2*u*(1-u)*mid[0]+u*u*sho[0]+r.normal(0,2)*k; b=(1-u)**2*hip[1]+2*u*(1-u)*mid[1]+u*u*sho[1]-r.uniform(5,11)*k; s.k+=1; s.ball(a,b,48,r.uniform(1.8,3.2)*k,'kelp',r.uniform(-.4,.6),.7)
            if i%6==0: s.tube([(a,b),(a-1*k,b+r.uniform(5,11)*k)],[1.1*k,.5],50,'kelp',lambda u,L:-.4)
        for u,h,q,mt in ((.12,8,4.4,'coral'),(.3,11,5.6,'teal'),(.4,6,3.2,'teal'),(.62,9,4.6,'coral'),(.86,7,3.6,'coral')):
            a=(1-u)**2*hip[0]+2*u*(1-u)*mid[0]+u*u*sho[0]; b=(1-u)**2*hip[1]+2*u*(1-u)*mid[1]+u*u*sho[1]-8*k; s.tube([(a,b),(a-2*k,b-h*k)],[1.4*k,1.*k],52,'bone',lambda u,L:-.8); s.k+=1; s.ball(a-2*k,b-h*k,54,q*k,mt,-.1,.5)
    leg(hip[0]-2*k,hip[1]+3*k,L[0],30,True,False); leg(sho[0]-1*k,sho[1]+4*k,L[2],32,False,False)
    # the head
    a=p['ha']; ca,sa=math.cos(a),math.sin(a); tn=1-p['turn']; m=p['m']; H=lambda u,v:(hd[0]+(u*tn*ca-v*sa)*k,hd[1]+(u*tn*sa+v*ca)*k); ea=p['ear']
    if not mo:
        q=H(-5,-8+ea*2); s.k+=1; s.ball(q[0]+2*k,q[1],30,4.6*k,'rock',-.9); s.tube([H(-2,0),H(8,1),H(17,3)],[8.8*k,7*k,3.2*k],36,'rock',lambda u,L:.6,step=.6)
        if m>.05: s.tube([H(2,5+m*4),H(9,7+m*6),H(14,6+m*7)],[3.4*k,2.8*k,1.8*k],34,'rock',lambda u,L:-.7); s.poly([H(4,4),H(16,4),H(13,6+m*6),H(6,6+m*4)],43,'cloth',lambda q,w:-1.8)
        [s.poly([H(12+q*2.6,4),H(14.4+q*2.6,4),H(13+q*2.6,10.5+q*.8)],50+q,'bone',lambda q,w:.5) for q in range(2)]; q=H(-7,-7.6+ea*3); s.k+=1; s.ball(q[0],q[1],44,5.2*k*(1-.25*abs(ea)),'rock',.2); s.k+=1; s.ball(q[0]+.6*k,q[1]+.6*k,47,2.9*k,'coral',-1.3); q=H(18.6,1); s.k+=1; s.ball(q[0],q[1],48,max(1.,2.1*k),'coral',-.7)
    else:
        # a long skull of stone. The cheek is broken away: behind it the teeth go on
        q=H(-5,-9+ea*3); s.k+=1; s.ball(q[0]+3*k,q[1]-1*k,30,4.6*k,'rock',-1.); s.tube([H(-3,0),H(6,-1.4),H(17,1),H(28,3.4)],[8.4*k,7.6*k,5*k,2.6*k],38,'rock',lambda u,L:.4,step=.6)
        J=lambda u,v:H(u,v+m*(4+u*.36)); s.tube([J(-1,6),J(9,8.4),J(18,8),J(25,6.6)],[3.4*k,3*k,2.3*k,1.3*k],36,'rock',lambda u,L:-.45,step=.6)
        s.poly([H(1,3),H(24,4),J(23,6),J(12,7.4),J(2,6)],56,'dwood',lambda q,w:-3)   # the hole
        for i in range(8): u=3+i*2.6; l=3.1+1.5*((i*3)%4==1); s.poly([H(u-1.,2.6),H(u+1.1,2.6),H(u+.1,2.6+l)],58,'bone',lambda q,w:-.1); w=J(u+1.2,7.6); s.poly([(w[0]-1.*k,w[1]+.4*k),(w[0]+1.*k,w[1]+.4*k),(w[0]+.1*k,w[1]-(2.6+(i%3==0)*1.4)*k)],59,'bone',lambda q,w:-.45)
        for q in (0,1): s.poly([H(23+q*2.4,3.4),H(25.6+q*2.2,3.6),H(24.6+q*2.6,14.5-q*1.6)],60+q,'bone',lambda q,w:.35)
        [s.tube([H(*c0) for c0 in c],[.55]*3,62,'dwood',lambda u,L:-2.6) for c in (((-6,-5),(-1,-3),(2,3)),((8,-7),(7,-3),(10,1)),((15,-3),(16,0),(14,3)))]
        q=H(-8,-8+ea*4); s.k+=1; s.tube([H(-5,-4),(q[0],q[1])],[3.*k,4.6*k],44,'rock',lambda u,L:.1); s.k+=1; s.ball(q[0]+.6*k,q[1]+.4*k,47,2.6*k,'dwood',-1.8); w=H(-11,-10+ea*4); s.poly([(w[0]-2*k,w[1]-3*k),(w[0]+2*k,w[1]-2*k),(w[0],w[1]+2*k)],60,'dwood',lambda q,w:-3)
    ey=H(4.4,-3.) if not mo else H(6.4,-3.4)
    if p['eye']>.4:
        if mo: s.k+=1; s.ball(ey[0],ey[1],62,3.3*k,'dwood',-3.); eye=[round(ey[0]),round(ey[1])]
        else: s.rect(round(ey[0])-1,round(ey[1])-1,round(ey[0])+1,round(ey[1]),60,'dwood',lambda q,w:-3); eye=[round(ey[0]),round(ey[1])]
    else: s.rect(round(ey[0]-2*k),round(ey[1]),round(ey[0]+2*k),round(ey[1]),64,'dwood',lambda q,w:-3)
    if mo or True:
        for q in (0,1): s.tube([H(16 if not mo else 25,2.6+q),H(22 if not mo else 32,q*3.4),H(27 if not mo else 38,1.6+q*5)],[.4]*3,57,'bone',lambda u,L:-1.)
    return eye
# ================================================================ the small ones
B=BASE; LOW=P(B,hip=(-24,22),mid=(-2,25),sho=(18,20),hd=(36,19),legs=((-26,0),(-16,0),(22,0),(30,0)),tl=(.35,.1,0),ear=.8)
LAY=P(B,hip=(-16,14),mid=(0,15.5),sho=(15,12),hd=(27,9.5),ha=.22,legs=((-14,0),(-8,0),(20,0),(25,0)),tl=(-.1,.02,.012),eye=0.)
UPR=P(B,hip=(-16,20),mid=(-9,36),sho=(-1,50),hd=(9,63),ha=-.05,legs=((-20,0),(-10,0),(13,40),(17,36)),tl=(-.1,.05,0))
def jig(b,n,**k): return [P(b,br=.9*math.sin(i/n*6.283),sho=(b['sho'][0],b['sho'][1]+.6*math.sin(i/n*6.283)),hd=(b['hd'][0],b['hd'][1]+1.1*math.sin(i/n*6.283-.7)),tl=(b['tl'][0]+.06*math.sin(i/n*6.283),b['tl'][1],b['tl'][2]),**k) for i in range(n)]
SMALL=dict(
 stand=(jig(B,10),9,1),
 sniff=(seq([(B,3,'s'),(P(B,hd=(43,30),ha=.25),2,'s'),(P(B,hd=(44,27),ha=.1,ear=.4),2,'l'),(P(B,hd=(44,30),ha=.28),2,'l'),(P(B,hd=(44,26),ha=.05,ear=.4),2,'l'),(P(B,hd=(43,41),ha=-.35),4,'s'),(P(B,hd=(43,43),ha=-.45,ear=-.3),3,'s'),(B,1,'l')]),11,0),
 look=(seq([(B,2,'s'),(P(B,hd=(36,40),ha=-.1,turn=.55,ear=-.5),6,'l'),(P(B,hd=(36,40),ha=-.1,turn=.6,ear=.3),5,'s'),(P(B,hd=(43,36),ha=0.,turn=0.),4,'s'),(B,1,'l')]),11,0),
 scratch=(seq([(B,3,'s')]+[(P(B,hip=(-20,21),mid=(-2,29),sho=(18,31),hd=(33,36),ha=.55,ear=.6,legs=((20+q*3,30+q*4),(-17,0),(18,0),(27,0)),tl=(-.1,.06,0)),1,'l') for q in (0,1)]*6+[(P(B,hip=(-21,25)),3,'s'),(B,1,'l')]),16,0),
 clean=(seq([(B,4,'s'),(P(UPR,hd=(8,58),ha=.6,legs=((-20,0),(-10,0),(17,56),(20,54))),2,'s')]+[(P(UPR,hd=(8,57+q*2),ha=.5+q*.35,ear=.5*q,legs=((-20,0),(-10,0),(18-q*7,54+q*13),(21-q*7,52+q*13))),2,'s') for q in (0,1)]*4+[(P(UPR,ha=.2),3,'s'),(B,1,'l')]),12,0),
 eat=(seq([(P(B,sho=(20,24),hd=(38,14),ha=.75,m=.1),1,'s'),(P(B,sho=(20,24),hd=(39,12),ha=.85,m=.8),2,'s'),(P(B,sho=(20,25),hd=(38,15),ha=.6,m=.1),2,'l'),(P(B,sho=(20,25),hd=(38,16),ha=.55,m=.45),2,'l'),(P(B,sho=(20,25),hd=(38,15),ha=.6,m=.1),2,'l'),(P(B,sho=(20,25),hd=(38,16),ha=.55,m=.4),2,'l')],True),11,1),
 walk=(gait(B,12,8,6,1.2,(0,.5,.75,.25)),16,1), run=(gait(P(B,hip=(-24,27),sho=(22,28),hd=(43,30),tl=(.1,.05,0)),10,17,10,3.4,(0,.12,.52,.62),stretch=1.2),24,1),
 turn=(seq([(B,2,'s'),(P(B,hip=(-14,30),sho=(10,32),hd=(17,34),turn=.6,legs=((-16,0),(-10,3),(8,3),(12,0)),tl=(-.1,.2,0)),2,'s'),(P(B,hip=(-18,30),sho=(16,31),hd=(32,34),turn=.25,legs=((-22,0),(-12,0),(14,0),(20,2))),1,'s'),(B,1,'l')]),16,0),
 stop=(seq([(P(B,hip=(-18,24),sho=(16,24),hd=(33,31),ha=-.2,legs=((-8,0),(-2,0),(33,0),(38,0)),tl=(.6,-.05,0)),3,'o'),(P(B,hip=(-18,31),sho=(18,26),hd=(37,25),legs=((-16,0),(-8,0),(26,0),(32,0)),tl=(.9,-.1,0)),3,'s'),(B,1,'l')]),16,0),
 squeak=(seq([(B,3,'o'),(P(UPR,m=.2),1,'o')]+[(P(UPR,hd=(8+q,64+q*2),ha=-.45,m=.4+q,ear=-.4),1,'l') for q in (0,1)]*4+[(P(UPR,m=.2),3,'s'),(B,1,'l')]),16,0),
 crouch=(seq([(B,2,'o'),(P(LOW,hip=(-26,20),m=.3),2,'s'),(P(LOW,hip=(-27,24),mid=(-5,24),sho=(14,17),hd=(31,17),m=.7,tl=(.7,.05,0)),1,'l')]),20,0),
 leap=(seq([(P(B,hip=(-20,34),mid=(2,40),sho=(24,42),hd=(44,45),ha=-.15,m=.5,legs=((-38,2),(-32,0),(34,26),(40,28)),tl=(-.4,.06,0)),3,'l'),(P(B,hip=(-24,30),mid=(0,36),sho=(24,36),hd=(45,38),ha=-.05,m=1.3,legs=((-44,14),(-38,10),(42,20),(48,24)),tl=(-.1,-.03,0),ear=.8),4,'l'),(P(B,hip=(-22,38),mid=(0,38),sho=(22,30),hd=(42,28),ha=.2,m=1.1,legs=((-34,20),(-28,16),(38,4),(43,6)),tl=(.5,-.06,0),ear=.8),1,'l')]),16,0),
 land=(seq([(P(B,hip=(-18,34),mid=(2,27),sho=(20,17),hd=(38,15),ha=.2,legs=((-22,12),(-14,10),(30,0),(37,0)),tl=(.9,-.06,0)),2,'o'),(P(B,hip=(-20,21),mid=(0,22),sho=(19,18),hd=(37,20),ha=.05,legs=((-12,0),(-4,0),(32,0),(38,0)),tl=(.2,.05,0)),4,'s'),(P(B,hip=(-22,27),sho=(20,26),hd=(38,26),legs=((-24,0),(-14,0),(22,0),(30,0))),3,'s'),(B,1,'l')]),13,0),
 hurt=(seq([(P(B,hip=(-22,24),mid=(-6,34),sho=(12,33),hd=(24,43),ha=-.8,m=1.1,ear=1,legs=((-32,0),(-24,0),(10,6),(18,8)),tl=(.8,.02,0)),3,'o'),(P(B,hip=(-22,26),mid=(-4,30),sho=(16,27),hd=(33,28),ha=.1,m=.5,ear=.8),3,'s'),(B,1,'l')]),18,0),
 # low over the ground with the mouth open, the bite, hanging on to a leg, a bluff
 dash=(gait(P(B,hip=(-26,21),mid=(-3,23),sho=(20,19),hd=(41,17),ha=.0,m=1.,ear=.9,tl=(-.05,.0,0)),8,20,7,2.4,(0,.1,.5,.6),stretch=1.),26,1),
 snap=(seq([(P(B,hip=(-22,23),sho=(24,20),hd=(47,20),m=1.5,ear=.9,legs=((-34,0),(-26,0),(30,0),(38,0))),2,'o'),(P(B,hip=(-20,24),sho=(25,19),hd=(48,17),ha=.2,m=0.,ear=.9,legs=((-32,0),(-24,0),(30,0),(38,0))),3,'l'),(P(B,hip=(-22,27),sho=(20,25),hd=(38,26),legs=((-28,0),(-18,0),(22,0),(30,0))),4,'s'),(B,1,'l')]),15,0),
 hang=(seq([(P(B,hip=(-26,24+q),sho=(17,18),hd=(36+q*3,16+q*5),ha=-.1+q*.35,m=.25,ear=.9,legs=((-34,0),(-24,0),(24,0),(32,0)),tl=(.5-q*.5,.03,0)),2,'l') for q in (0,1)],True),14,1),
 bluff=(seq([(LOW,2,'s'),(P(LOW,hip=(-20,24),sho=(26,21),hd=(45,22),m=1.3,legs=((-30,0),(-20,0),(32,0),(40,0))),3,'o'),(P(LOW,hip=(-30,25),sho=(10,26),hd=(26,32),ha=-.1,m=.4,legs=((-34,0),(-26,0),(10,0),(18,0)),tl=(.6,0,0)),4,'s'),(B,1,'l')]),16,0),
 sleep=(jig(LAY,14),7,1), wakeup=(seq([(LAY,2,'s'),(P(LAY,hd=(29,17),ha=-.2,eye=1.,ear=-.5),4,'s'),(P(B,hip=(-20,20),sho=(17,20),hd=(35,26)),3,'s'),(B,1,'l')]),12,0),
 die=(seq([(P(B,hip=(-22,24),mid=(-6,34),sho=(12,33),hd=(22,44),ha=-.9,m=1.2,legs=((-32,0),(-24,0),(10,8),(18,10)),tl=(.8,.02,0)),4,'i'),(P(B,hip=(-20,20),mid=(-2,24),sho=(15,18),hd=(29,22),ha=-.2,m=.8,legs=((-30,0),(-22,0),(26,2),(32,3)),eye=1.),3,'i'),(P(LAY,hip=(-17,11),mid=(0,13),sho=(15,9),hd=(29,6),ha=.12,m=.35,legs=((-28,0),(-22,0),(27,0),(33,0))),2,'b'),(P(LAY,hip=(-17,12),mid=(0,14),sho=(15,10),hd=(29,7),ha=.15,m=.2,legs=((-28,0),(-22,0),(27,0),(33,0))),1,'l')]),14,0))
# ================================================================ Mother Tooth
M0=P(B,hip=(-24,40),mid=(-4,41),sho=(20,43),hd=(38,52),ha=.25,legs=((-30,0),(-18,0),(20,0),(32,0)),tl=(-.35,.11,0)); ML=P(M0,hip=(-26,31),mid=(-5,32),sho=(18,27),hd=(38,25),ha=.1,legs=((-32,0),(-18,0),(24,0),(36,0)),tl=(.2,.05,0),ear=.6)
MU=P(M0,hip=(-18,34),mid=(-12,50),sho=(-2,66),hd=(12,80),ha=.1,legs=((-26,0),(-10,0),(22,62),(28,54)),tl=(-.2,.05,0))
def ball_(n): return n
MOTHER=dict(
 still=([M0],1,1), breathe=(jig(M0,12),7,1), snap=(seq([(M0,1,'l'),(P(M0,hd=(34,57),ha=-.15,turn=.5,ear=-.8),1,'l'),(P(M0,hd=(40,50),ha=.1,ear=-.6),1,'l'),(P(M0,hd=(40,50),ha=.35),1,'l')]),14,0),
 walk=(gait(M0,16,13,11,1.8,(0,.5,.75,.25)),17,1), run=(gait(P(M0,hip=(-26,35),sho=(22,37),hd=(43,42),ha=.12,m=.4,tl=(.05,.03,0)),12,26,17,4.4,(0,.1,.5,.6),stretch=1.6),24,1),
 turn=(seq([(M0,2,'s'),(P(M0,hip=(-14,40),sho=(8,45),hd=(12,58),turn=.65,legs=((-18,0),(-8,6),(8,8),(16,0)),tl=(-.1,.2,0)),3,'s'),(P(M0,hip=(-20,40),sho=(15,44),hd=(30,55),turn=.3,legs=((-26,0),(-14,0),(14,4),(24,0))),2,'s'),(M0,1,'l')]),18,0),
 stop=(seq([(P(M0,hip=(-18,32),sho=(16,36),hd=(30,50),ha=-.1,legs=((-6,0),(2,0),(40,0),(48,0)),tl=(.5,-.04,0)),4,'o'),(P(M0,hip=(-20,42),sho=(18,36),hd=(37,38),legs=((-18,0),(-8,0),(28,0),(38,0)),tl=(.7,-.06,0)),4,'s'),(M0,1,'l')]),18,0),
 sniff=(seq([(M0,4,'s'),(P(M0,sho=(20,36),hd=(42,24),ha=.7),2,'s'),(P(M0,sho=(20,35),hd=(46,20),ha=.55,ear=.5),2,'l'),(P(M0,sho=(20,36),hd=(48,24),ha=.7),2,'l'),(P(M0,sho=(20,35),hd=(46,20),ha=.55,ear=.5),2,'l'),(P(M0,hd=(40,64),ha=-.4,ear=-.6),5,'l'),(M0,1,'l')]),12,0),
 roar=(seq([(M0,3,'o'),(P(M0,hip=(-26,34),sho=(18,38),hd=(30,40),ha=.6,m=.1),3,'i'),(P(M0,hip=(-28,36),mid=(-4,44),sho=(20,52),hd=(38,68),ha=-.5,m=1.7,ear=.9,legs=((-34,0),(-22,0),(22,0),(34,0)),tl=(.5,.06,0)),1,'l')]+[(P(M0,hip=(-28,36),mid=(-4,44),sho=(20,52+q),hd=(39-q,69+q*1.5),ha=-.55+q*.12,m=1.8,ear=.9,tl=(.5+q*.1,.06,0)),1,'l') for q in (0,1)]*5+[(P(M0,hd=(38,56),ha=0.,m=.7),4,'s'),(M0,1,'l')]),16,0),
 whip0=(seq([(M0,2,'o'),(P(ML,tl=(1.2,.06,0),m=.4),2,'s'),(P(ML,hip=(-22,28),tl=(1.7,.08,0),m=.7),1,'l')]),16,0), whip1=(seq([(P(ML,hip=(-20,32),tl=(1.1,-.05,0),m=.8),1,'l'),(P(ML,hip=(-16,34),sho=(10,34),hd=(20,36),turn=.5,tl=(.2,.02,0),m=1.),2,'l'),(P(ML,hip=(-22,34),sho=(16,32),hd=(34,32),turn=.1,tl=(-.1,.0,0),m=1.2),3,'l'),(P(ML,hip=(-26,32),tl=(-.2,.03,0),m=1.),1,'l')]),24,0), whip2=(seq([(P(ML,tl=(-.2,.03,0),m=.9),4,'s'),(P(ML,hip=(-25,36),sho=(19,36),hd=(38,40),tl=(-.3,.12,0)),3,'s'),(M0,1,'l')]),14,0),
 lame=(gait(P(M0,sho=(20,37),hd=(39,40),ha=.4,m=.5),16,10,7,3.4,(0,.5,.75,.25)),12,1),
 bite0=(seq([(M0,2,'o'),(P(M0,hip=(-30,30),mid=(-10,36),sho=(10,36),hd=(20,46),ha=.1,m=.9,ear=.9,legs=((-30,0),(-18,0),(16,0),(26,0)),tl=(.6,.04,0)),1,'l')]),14,0), bite1=(seq([(P(M0,hip=(-18,38),mid=(6,40),sho=(32,38),hd=(56,36),ha=.05,m=1.8,ear=.9,legs=((-34,0),(-26,2),(40,8),(50,6)),tl=(.1,0,0)),2,'o'),(P(M0,hip=(-16,38),mid=(8,38),sho=(34,34),hd=(58,30),ha=.15,m=0.,ear=.9,legs=((-30,0),(-20,0),(42,0),(52,0)),tl=(-.1,.05,0)),4,'s'),(P(M0,hip=(-22,38),sho=(24,36),hd=(44,38),legs=((-28,0),(-16,0),(28,0),(40,0))),3,'s'),(M0,1,'l')]),18,0),
 dig=(seq([(M0,3,'s')]+[(P(M0,hip=(-22,44),mid=(-2,38),sho=(18,24),hd=(31,12),ha=1.,m=.2,legs=((-30,0),(-18,0),(30+q*9,-1+7*(1-q)),(39-q*9,-1+7*q)),tl=(.7,.02,0)),2,'l') for q in (0,1)]*4),20,0),
 rise=(seq([(P(M0,hip=(-8,8),mid=(-8,34),sho=(-3,62),hd=(8,82),ha=-.9,m=1.8,ear=.9,legs=((-18,0),(8,0),(-22,56),(26,60)),tl=(-1.2,-.1,0)),3,'o'),(P(M0,hip=(-8,16),mid=(-10,42),sho=(-3,68),hd=(12,84),ha=-.5,m=1.4,legs=((-20,0),(8,0),(-14,78),(30,74)),tl=(-1.,-.05,0)),5,'s'),(P(MU,hip=(-12,28),mid=(-8,46),sho=(4,62),hd=(20,72),m=.8,legs=((-22,0),(-4,0),(24,46),(32,40))),4,'i'),(P(M0,hip=(-22,36),sho=(20,34),hd=(40,34),m=.4,legs=((-28,0),(-16,0),(24,0),(36,0)),tl=(.6,-.05,0)),4,'s'),(M0,1,'l')]),16,0),
 rear=(seq([(M0,2,'o'),(P(MU,m=.4),3,'s'),(P(MU,hip=(-20,33),hd=(6,82),ha=-.3,m=.9,legs=((-26,0),(-10,0),(16,86),(22,82))),1,'l')]),16,0), slam=(seq([(P(MU,hip=(-14,36),mid=(-4,50),sho=(12,60),hd=(27,68),ha=.2,m=1.3,legs=((-26,0),(-10,0),(34,52),(40,44)),tl=(.3,0,0)),2,'o'),(P(M0,hip=(-20,38),mid=(-2,44),sho=(18,42),hd=(35,40),ha=.35,m=.8,legs=((-28,0),(-14,0),(36,22),(41,14)),tl=(.6,-.04,0)),4,'s'),(P(MU,hip=(-18,35)),1,'l')]),16,0),
 curl=(seq([(M0,2,'o'),(P(ML,hip=(-18,26),mid=(-2,36),sho=(12,26),hd=(18,14),ha=1.2,legs=((-8,0),(-2,0),(8,0),(14,0)),tl=(-1.,-.2,0)),3,'s'),(P(ML,hip=(-12,22),mid=(0,36),sho=(10,22),hd=(8,10),ha=2.1,legs=((-2,2),(2,2),(2,2),(5,2)),tl=(-1.6,-.35,0),eye=0.),1,'l')]),16,0), uncurl=(seq([(P(ML,hip=(-12,22),mid=(0,36),sho=(10,22),hd=(8,10),ha=2.1,legs=((-2,2),(2,2),(2,2),(5,2)),tl=(-1.6,-.35,0),eye=0.),3,'s'),(P(ML,hip=(-22,24),mid=(-2,26),sho=(16,17),hd=(34,12),ha=.3,m=.6,legs=((-34,0),(-26,0),(28,0),(36,0)),tl=(.2,.02,0)),1,'l')]),12,0),
 fall=(seq([(P(M0,hip=(-20,34),mid=(-4,40),sho=(14,36),hd=(26,52),ha=-.7,m=1.2,legs=((-34,0),(-26,4),(18,8),(30,10)),tl=(.8,0,0)),4,'i'),(P(ML,hip=(-22,16),mid=(-2,20),sho=(17,14),hd=(35,14),ha=.05,m=.8,legs=((-36,0),(-30,2),(32,0),(40,2)),tl=(.3,.0,0)),3,'b'),(P(ML,hip=(-22,14),mid=(-2,18),sho=(17,12),hd=(36,9),ha=.15,m=.4,legs=((-36,0),(-30,0),(32,0),(40,0)),tl=(-.05,.01,0)),1,'l')]),15,0), lie=([P(ML,hip=(-22,14),mid=(-2,18),sho=(17,12+.8*math.sin(i/12*6.283)),hd=(36,9),ha=.15,m=.4+.2*math.sin(i/12*6.283),br=1.4*math.sin(i/12*6.283),legs=((-36,0),(-30,0),(32,0),(40,0)),tl=(-.05,.01,0)) for i in range(12)],11,1), getup=(seq([(P(ML,hip=(-22,14),mid=(-2,18),sho=(17,12),hd=(36,9),ha=.15,m=.4,legs=((-36,0),(-30,0),(32,0),(40,0)),tl=(-.05,.01,0)),4,'s'),(P(ML,hip=(-26,18),mid=(-4,30),sho=(16,32),hd=(32,42),legs=((-34,0),(-24,0),(24,0),(34,0))),4,'s'),(M0,1,'l')]),13,0),
 flinchF=(seq([(P(M0,hip=(-30,38),mid=(-12,46),sho=(8,50),hd=(12,64),ha=-.9,m=1.2,ear=1,legs=((-38,0),(-26,0),(8,6),(20,10)),tl=(.7,.02,0)),4,'o'),(P(M0,hip=(-27,36),mid=(-8,40),sho=(15,38),hd=(31,38),ha=.4,m=.4,ear=.8),4,'s'),(M0,1,'l')]),17,0), flinchB=(seq([(P(M0,hip=(-12,28),mid=(4,42),sho=(24,42),hd=(38,58),ha=-.4,m=1.,ear=1,legs=((-16,0),(-4,4),(26,0),(38,0)),tl=(1.2,-.1,0)),4,'o'),(P(M0,hip=(-20,36),hd=(37,48),turn=.4),4,'s'),(M0,1,'l')]),17,0), dizzy=([P(ML,hip=(-25+2*math.sin(i/12*6.283),30),mid=(-4+2*math.sin(i/12*6.283),32),sho=(18+3*math.sin(i/12*6.283-.5),27),hd=(36+5*math.sin(i/12*6.283-1),22+3*math.cos(i/12*6.283)),ha=.3+.2*math.sin(i/12*6.283),m=.6) for i in range(12)],10,1),
 tired=([P(ML,sho=(18,28+1.6*math.sin(i/10*6.283)),hd=(38,23+2.6*math.sin(i/10*6.283)),ha=.3,m=.8+.4*math.sin(i/10*6.283),br=1.6*math.sin(i/10*6.283)) for i in range(10)],12,1),
 die=(seq([(P(M0,hip=(-26,38),mid=(-6,46),sho=(16,52),hd=(26,70),ha=-1.,m=1.8,ear=1,legs=((-34,0),(-22,0),(18,4),(30,8)),tl=(.8,.03,0)),6,'s'),(P(M0,hip=(-24,30),mid=(-4,34),sho=(18,34),hd=(37,44),ha=-.1,m=1.),4,'i'),(P(ML,hip=(-22,14),mid=(-2,18),sho=(17,14),hd=(35,20),ha=-.2,m=.8,legs=((-36,0),(-30,0),(30,0),(38,0)),tl=(.2,.0,0)),5,'s'),(P(ML,hip=(-22,14),mid=(-2,17),sho=(17,11),hd=(35,8),ha=.15,m=.2,legs=((-36,0),(-30,0),(30,0),(38,0)),tl=(-.05,.01,0)),6,'s'),(P(ML,hip=(-20,13),mid=(-1,17),sho=(16,11),hd=(30,8),ha=.35,m=0.,eye=0.,legs=((-26,0),(-20,0),(22,0),(28,0)),tl=(-.1,-.012,0)),1,'l')]),13,0))
if __name__=='__main__':
    import os,sys
    __file__=os.path.abspath(__file__); exec(open(os.path.join(os.path.dirname(__file__),'town5head.py')).read())
    def draw(D,kind,w,h,k,ox,z):
        row=[]; 
        for n,(F,fps,lp) in D.items(): row.append((n,F))
        W=max(min(14,len(F)) for _,F in row)*w; im=Image.new('RGB',(W,h*len(row)),(46,50,50))
        for j,(n,F) in enumerate(row):
            for i in range(min(14,len(F))): g=plain(w,h); rat(g,ox,h-4,k,F[int(i*len(F)/min(14,len(F)))],kind); q=shade(g)[0]; im.paste(q,(i*w,j*h),q)
        return im.resize((im.width*z,im.height*z),0)
    draw(SMALL,0,54,44,.42,27,2).save('/tmp/rats5s.png'); draw(MOTHER,1,176,124,1.,84,1).save('/tmp/rats5m.png'); print(sum(len(v[0]) for v in SMALL.values()),sum(len(v[0]) for v in MOTHER.values()))
