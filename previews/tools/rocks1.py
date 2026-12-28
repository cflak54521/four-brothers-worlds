# © 2026 Isaac Flake. All Rights Reserved.
# sketch: the new rock heroes. Every part is a stone with flat sides, lit from the top left. python3 rocks1.py out.png
import numpy as np, math, sys
from PIL import Image, ImageDraw, ImageFont
H,W=114,92; hx=lambda s:np.array([[int(h[i:i+2],16) for i in (1,3,5)] for h in s.split()],float)
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47; BY=np.tile(BAY,(H//4+1,W//4+1))[:H,:W]
K=dict(granite='#17151a #38343a #565157 #7a7478 #a09a9a #c6c0bc #ebe6de', basalt='#0b0c10 #1a1c22 #2a2e36 #3e444e #565e6a #76808c #a4aeb8', sandstone='#24120a #54301a #865430 #b07c46 #d0a262 #e8c88a #fbe8bc', marble='#2c2c38 #6a6a78 #9a9aa6 #c0c0c8 #dcdce0 #f0f0f0 #ffffff', slate='#0c1218 #1e2c38 #324656 #4a6274 #688294 #90a8b6 #c2d4dc',
 obsidian='#050308 #100a18 #1e1430 #34224e #5c4080 #a684d0 #f4e8ff', limestone='#2a2418 #5e543e #8c8062 #b0a484 #ccc2a2 #e2dabe #f8f4e2', gneiss='#101010 #2c2a2c #4c484a #7c7674 #aaa29c #d2cac0 #f2ece0', tuff='#1e1210 #42302a #664c40 #8a6c5a #aa8c76 #c8ae98 #e6d6c4', jasper='#1c0608 #4a1014 #7a1e1e #a63628 #c65a38 #de8a5a #f4c49a')
K={k:hx(v) for k,v in K.items()}
def noise(sd,s):
    r=np.random.default_rng(sd); g=r.random((H//s+3,W//s+3)); y,x=np.mgrid[0:H,0:W]/s; i=y.astype(int); j=x.astype(int); fy=y-i; fx=x-j; fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx); return (g[i,j]*(1-fx)+g[i,j+1]*fx)*(1-fy)+(g[i+1,j]*(1-fx)+g[i+1,j+1]*fx)*fy
N2,N4,N9,N1=noise(1,2),noise(2,4),noise(3,9),np.random.default_rng(5).random((H,W)); YY,XX=np.mgrid[0:H,0:W]
L=np.array([-.5,-.68,.54]); L/=np.linalg.norm(L)
def tex(k,x,y,kid):   # what each kind of rock looks like: lighter / darker, and which other colour
    if k=='granite': return np.where(N1>.955,1.9,np.where(N1<.05,-2.3,(N4-.5)*.9))
    if k=='basalt': c=(x+kid*3)%7; return np.where(c==0,-1.8,np.where(c==1,.9,0))+np.where((y+((x+kid*3)//7)*5)%13==0,-1.2,0)
    if k=='sandstone': b=y+N9*5+x*.12; return np.where((b.astype(int))%5==0,-1.3,np.where((b.astype(int)//5)%2==0,.5,-.2))+(N1-.5)*.7
    if k=='marble': v=np.abs(np.sin((x*.5+y*.9)*.16+N9*6)); return np.where(v<.1,-2.4,np.where(v<.2,-1,.2))
    if k=='slate': b=(y*1.0-x*.45+N4*2).astype(int); return np.where(b%4==0,-1.7,np.where(b%4==1,1.0,0))
    if k=='obsidian': return (N9-.5)*1.6
    if k=='limestone': d=np.hypot((x+kid*7)%19-9,(y+kid*5)%17-8); return np.where((d<5)&(np.sin(d*2.6+np.arctan2((y+kid*5)%17-8,(x+kid*7)%19-9))>.35),-1.3,(N2-.5)*.8)
    if k=='gneiss': b=np.sin(y*.75+np.sin(x*.22+kid)*2.4+N9*3); return np.where(b>.45,1.8,np.where(b<-.35,-2.2,0))
    if k=='tuff': return np.where(N2>.74,-2.6,np.where((np.roll(N2,1,0)>.74),1.2,(N4-.5)*1.2))
    if k in ('cry','mos'): return (N1-.5)*.6
    if k=='jasper': b=np.sin(np.hypot(x-46-kid*4,y-50)*.55+N9*7); return np.where(b>.7,2.2,np.where(b<-.7,-1.6,0))
class C:
    def __init__(s,kind,fac=8): s.c=np.zeros((H,W,3)); s.z=np.full((H,W),-1e9); s.id=np.zeros((H,W),int); s.n=0; s.kind=kind; s.fac=fac; s.add=[]
    def poly(s,P):
        m=np.zeros((H,W),bool); n=len(P); X=XX+.5; Y=YY+.5
        for i in range(n):
            (ax,ay),(bx,by)=P[i],P[(i+1)%n]
            if ay==by: continue
            m^=((ay>Y)!=(by>Y))&(X<(bx-ax)*(Y-ay)/(by-ay)+ax)
        return m
    def stone(s,P,z,sd=0,fac=None,tone=0.,dome=.95,kind=None,jag=1.3):
        r=np.random.default_rng(100+sd); k=kind or s.kind; fac=fac or s.fac; s.n+=1; Q=[]; n=len(P)
        for i in range(n):   # broken edges
            a,b=np.array(P[i],float),np.array(P[(i+1)%n],float); m=max(1,int(np.linalg.norm(b-a)/6)); Q+= [tuple(a+(b-a)*j/m+(r.normal(0,jag*.5,2) if j else r.normal(0,jag*.25,2))) for j in range(m)]
        m=s.poly(Q); xs=[p[0] for p in P]; ys=[p[1] for p in P]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; rx,ry=(max(xs)-min(xs))/2+.1,(max(ys)-min(ys))/2+.1
        G=[(gx+r.uniform(-.38,.38)*fac,gy+r.uniform(-.38,.38)*fac) for gx in np.arange(min(xs)-fac/2,max(xs)+fac,fac) for gy in np.arange(min(ys)-fac/2,max(ys)+fac,fac)]; D=np.array([np.hypot(XX-a,YY-b) for a,b in G]); f=D.argmin(0); D.sort(0); edge=D[1]-D[0]
        val=np.zeros((H,W))
        for i,(a,b) in enumerate(G):
            u,v=np.clip((a-cx)/rx,-1,1)*dome,np.clip((b-cy)/ry,-1,1)*dome; nz=math.sqrt(max(.08,1-min(.92,u*u+v*v))); nn=np.array([u+r.normal(0,.2),v+r.normal(0,.2),nz]); nn/=np.linalg.norm(nn); val=np.where(f==i,(nn@L),val)
        lipd=np.roll(np.roll(f,1,0),1,1)!=f; ld=np.roll(np.roll(f,-1,0),-1,1)!=f
        v=1.9+val*3.6+tone+tex(k,XX,YY,s.n)*.72+np.where(lipd,.75,0)-np.where(ld,.8,0)+BY*.7
        if k=='obsidian': v=np.where((val>.8)&((XX+YY)%9<4),5.6,np.where(val>.72,3.5,np.where(val>.45,2.2,1.)))+np.where(lipd,1.4,0)+BY*.5
        q=m&(z>s.z); s.c=np.where(q[...,None],K[k][np.clip(np.round(v),0,6).astype(int)],s.c); s.z=np.where(q,z,s.z); s.id=np.where(q,s.n,s.id); return m
    def flat(s,m,z,col): q=m&(z>=s.z); s.n+=1; s.c=np.where(q[...,None],np.array(col,float),s.c); s.z=np.where(q,z,s.z); s.id=np.where(q,s.n,s.id)
    def px(s,x,y,col,z=99):
        x,y=int(round(x)),int(round(y))
        if 0<=x<W and 0<=y<H: s.c[y,x]=col; s.z[y,x]=max(z,s.z[y,x])
    def done(s,eyes=None,glow=(255,176,72)):
        a=s.z>-1e8; o=s.c.copy()
        for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)):
            i2=np.roll(s.id,(dy,dx),(0,1)); z2=np.roll(s.z,(dy,dx),(0,1)); a2=np.roll(a,(dy,dx),(0,1)); o[a&a2&(i2!=s.id)&(z2>s.z+1)]*=.5; 
        ot=np.zeros((H,W),bool)
        for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)): ot|=np.roll(a,(dy,dx),(0,1))&~a
        o[ot]=(9,8,12); al=a|ot
        if eyes:
            for (x,y,r) in eyes: d=np.hypot(XX-x,(YY-y)*1.1)/r; g=np.clip(1-d,0,1)**2; o=np.where(a[...,None],np.minimum(255,o+np.array(glow)*np.round(g*5)[...,None]/5*.5),o)
        for f in s.add: f(o,al)
        return Image.fromarray(np.dstack([np.clip(o,0,255),al*255]).astype(np.uint8),'RGBA')
def eye(s,x,y,w=6,h=6,look=1):   # a socket cut into the stone, a glowing eye with a bright middle
    s.flat((XX>=x-1)&(XX<=x+w)&(YY>=y-1)&(YY<=y+h)&~(((XX==x-1)|(XX==x+w))&((YY==y-1)|(YY==y+h))),90,(16,11,14)); r=[(120,52,16),(224,120,28),(255,176,60),(255,222,130),(255,250,226)]
    for j in range(h):
        for i in range(w):
            if (i in (0,w-1)) and (j in (0,h-1)) and w>4: s.px(x+i,y+j,r[0]); continue
            d=math.hypot((i-w*.6)/(w*.62),(j-h*.45)/(h*.62)); s.px(x+i,y+j,r[4] if d<.32 else r[3] if d<.62 else r[2] if d<.92 else r[1])
    s.px(x+1,y+1,(255,255,255)); s.px(x+2,y+1,(255,255,255))
# ---- the four builds. w: how far it is in its step (-1..1); hold: a sword in its hand
def limb(s,a,b,r0,r1,z,sd,tone=0.,fac=6,kind=None):
    d=math.atan2(b[1]-a[1],b[0]-a[0]); n=(-math.sin(d),math.cos(d)); e=(math.cos(d),math.sin(d)); p=lambda o,k,t:(o[0]+n[0]*k+e[0]*t,o[1]+n[1]*k+e[1]*t); m=((a[0]+b[0])/2,(a[1]+b[1])/2); rm=max(r0,r1)*1.06
    s.stone([p(a,-r0*.8,-r0*.6),p(a,r0*.8,-r0*.6),p(m,rm,0),p(b,r1*.9,r1*.5),p(b,-r1*.9,r1*.5),p(m,-rm,0)],z,sd,fac,tone,.95,kind,.9)
def fist(s,x,y,r,z,sd,tone=.2):
    s.stone([(x-r,y-r*.5),(x-r*.4,y-r),(x+r*.6,y-r),(x+r*1.05,y-r*.2),(x+r*.9,y+r*.7),(x,y+r),(x-r*.9,y+r*.6)],z,sd,5,tone,.9,None,.6)
    for i in range(3): s.px(x+r*.75,y-r*.45+i*r*.5,(30,24,26)); s.px(x+r*.4,y-r*.45+i*r*.5,(50,42,44))
def sword(s,x,y,a=-.95,l=40):
    c,q=math.cos(a),math.sin(a)
    for t in np.arange(-6,l,.4):
        for w in np.arange(-4 if 4<t<7 else -1.2 if t<=4 else -2.4,(4 if 4<t<7 else 1.2 if t<=4 else 2.4)+.1,.5):
            if t>l-5 and abs(w)>(l-t)*.5: continue
            X,Y=x+c*t-q*w,y+q*t+c*w; s.px(X,Y,(214,168,72) if 4<t<7 else (96,62,36) if t<=4 else ((236,244,248) if w<-1 else (178,192,204) if w<1 else (110,124,140)),40)
def foot(s,x,y,w,z,sd,tone=0): s.stone([(x-w*.75,y-7),(x+w*.5,y-7),(x+w*1.15,y-3),(x+w*1.2,y),(x-w*.85,y)],z,sd,6,tone,.8,None,.6)
def jagged(kind,w=0,hold=False,x=44,g=108):
    s=C(kind,10); b=abs(w)*1.5; k=7*w
    for sg,z,sd,t in ((-1,2,3,-.8),(1,12,4,-.1)): hxp=x-2+sg*11; f=(hxp+sg*k,g-1-max(0,-sg*w)*5); limb(s,(hxp,g-21+b),((hxp+f[0])/2+1,(g-21+f[1])/2),7.5,6.4,z,sd,t); limb(s,((hxp+f[0])/2+1,(g-21+f[1])/2),(f[0],f[1]-5),6.2,5.4,z-1,sd+5,t); foot(s,f[0],f[1],8.5,z+1,sd+9,t)
    limb(s,(x+22,g-46+b),(x+30,g-34+b),7,6,1,31,-.9); limb(s,(x+30,g-34+b),(x+30-3*k*.3,g-22+b),6,5,2,32,-.8); fist(s,x+30-k*.6,g-20+b,6,3,33,-.7)
    s.stone([(x-25,g-30+b),(x-29,g-48+b),(x-21,g-60+b),(x-23,g-72+b),(x-9,g-80+b),(x-4,g-91+b),(x+7,g-82+b),(x+15,g-85+b),(x+23,g-70+b),(x+29,g-58+b),(x+25,g-44+b),(x+28,g-30+b),(x+16,g-19+b),(x+1,g-14+b),(x-16,g-19+b)],8,1,10,0.)
    s.stone([(x-19,g-73+b),(x-9,g-79+b),(x-6,g-66+b),(x-14,g-60+b)],9,41,6,.5); s.stone([(x+10,g-33+b),(x+23,g-39+b),(x+25,g-28+b),(x+14,g-20+b)],9,42,6,-.3); s.stone([(x+2,g-68+b),(x+22,g-69+b),(x+26,g-62+b),(x+3,g-60+b)],10,43,6,.6)
    hd=(x-20+k*.8,g-24+b) if not hold else (x-14,g-32+b); el=(x-31+k*.2,g-37+b) if not hold else (x-29,g-34+b)
    if hold: sword(s,hd[0]+1,hd[1])
    limb(s,(x-23,g-54+b),el,8.4,7,50,51,.2); limb(s,el,hd,6.8,5.8,51,52,.1); fist(s,hd[0],hd[1]+1,7,52,53)
    eye(s,x+3,g-58+b); eye(s,x+16,g-58+b); return s.done([(x+6,g-55+b,14),(x+19,g-55+b,14)])
def golem(kind,w=0,hold=False,x=44,g=108,extra=None):
    s=C(kind,9); b=abs(w)*1.5; k=8*w
    for sg,z,sd,t in ((-1,2,3,-.8),(1,12,4,0)): hxp=x+sg*9; f=(hxp+sg*k,g-1-max(0,-sg*w)*5); kn=((hxp+f[0])/2+2,(g-28+f[1])/2-1); limb(s,(hxp,g-27+b),kn,7.4,6.4,z,sd,t); limb(s,kn,(f[0],f[1]-5),6.2,5.8,z+1,sd+5,t+.1); foot(s,f[0],f[1],8.5,z+2,sd+9,t)
    limb(s,(x+25,g-61+b),(x+32,g-45+b),8,7,1,31,-.9); limb(s,(x+32,g-45+b),(x+31-k*.6,g-30+b),7,6.6,2,32,-.8); fist(s,x+31-k*.7,g-26+b,7.4,3,33,-.7)
    s.stone([(x-13,g-38+b),(x+14,g-38+b),(x+15,g-26+b),(x+6,g-20+b),(x-7,g-20+b),(x-14,g-27+b)],8,11,8,-.4)
    s.stone([(x-25,g-66+b),(x-15,g-74+b),(x+4,g-72+b),(x+22,g-74+b),(x+28,g-64+b),(x+24,g-48+b),(x+15,g-35+b),(x-14,g-35+b),(x-23,g-48+b)],10,1,10,.05); s.stone([(x-1,g-66+b),(x+21,g-66+b),(x+18,g-50+b),(x+3,g-47+b)],11,12,8,.5)
    s.stone([(x-9,g-72+b),(x-11,g-84+b),(x-4,g-93+b),(x+12,g-94+b),(x+21,g-86+b),(x+21,g-73+b),(x+12,g-66+b),(x-2,g-66+b)],20,2,8,.2); s.stone([(x-2,g-87+b),(x+22,g-87+b),(x+24,g-82+b),(x-2,g-81.5+b)],21,13,6,.8)
    s.stone([(x+18,g-76+b),(x+31,g-73+b),(x+35,g-62+b),(x+24,g-58+b),(x+17,g-66+b)],9,34,7,-.3)
    hd=(x-26+k*.9,g-27+b) if not hold else (x-14,g-40+b); el=(x-33+k*.2,g-44+b) if not hold else (x-32,g-42+b)
    if hold: sword(s,hd[0]+1,hd[1],-.95,44)
    limb(s,(x-26,g-61+b),el,8.6,7.6,50,51,.1); limb(s,el,hd,7.8,7.2,51,52,.2); fist(s,hd[0],hd[1]+2,8.4,52,53); s.stone([(x-37,g-61+b),(x-34,g-73+b),(x-23,g-78+b),(x-14,g-71+b),(x-15,g-61+b),(x-25,g-55+b)],54,55,8,.5)
    eye(s,x+2,g-80+b,6,5); eye(s,x+13,g-80+b,6,5)
    if extra: extra(s,x,g,b)
    return s.done([(x+5,g-78+b,12),(x+16,g-78+b,12)])
def rgl(P,col,w=1.,glow=9,k=.6):   # a glowing line on the stone
    def f(o,al):
        d=np.full((H,W),99.)
        for (ax,ay),(bx,by) in zip(P,P[1:]): l=max(.01,(bx-ax)**2+(by-ay)**2); t=np.clip(((XX-ax)*(bx-ax)+(YY-ay)*(by-ay))/l,0,1); d=np.minimum(d,np.hypot(XX-ax-t*(bx-ax),YY-ay-t*(by-ay)))
        c=np.array(col,float); a=al>0; g=np.clip(1-d/glow,0,1)**2; g=np.round(g*6)/6*k; o[a]=np.minimum(255,o[a]+(c*g[...,None])[a]); o[a&(d<w)]=c; o[a&(d<w*.55)]=np.minimum(255,c*np.array([.6,.6,.6])+np.array([95,90,40]))
    return f
def x_runes(s,x,g,b):
    c=(60,255,205); ox,oy=x+10,g-57+b
    for P in ([(ox,oy-8),(ox,oy+9)],[(ox-6,oy-4),(ox,oy-8),(ox+6,oy-4)],[(ox-5,oy+3),(ox+5,oy+3)],[(x-28,g-68+b),(x-25,g-64+b),(x-28,g-60+b)],[(x-23,g-69+b),(x-20,g-62+b)],[(x-34,g-38+b),(x-28,g-36+b)],[(x-33,g-33+b),(x-27,g-31+b)],[(x+6,g-17),(x+11,g-15)],[(x+7,g-13),(x+12,g-11)],[(x+5,g-90+b),(x+9,g-86+b),(x+13,g-90+b)]): s.add.append(rgl(P,c,.95,4,.22))
def x_lava(s,x,g,b):
    c=(255,96,20); r=np.random.default_rng(3)
    for (a,q,d,n) in ((x+4,g-68+b,1.3,13),(x+12,g-58+b,2.0,9),(x-6,g-60+b,1.8,10),(x-28,g-70+b,1.4,9),(x-33,g-46+b,1.2,10),(x+8,g-30+b,1.5,12),(x-8,g-30+b,1.7,9),(x+2,g-92+b,1.0,5),(x+30,g-56+b,1.6,10)):
        P=[(a,q)]
        for i in range(n): d+=r.normal(0,.5); d=min(2.6,max(.5,d)); P.append((P[-1][0]+math.cos(d)*2.4,P[-1][1]+math.sin(d)*2.4))
        s.add.append(rgl(P,c,1.1,6,.4))
def x_crystal(s,x,g,b):
    K['cry']=hx('#0c2440 #1c4c78 #2c80b0 #4cb4dc #88dcf4 #c8f6ff #ffffff')
    for (a,q,l,d,w) in ((x-27,g-70+b,20,-2.0,3.6),(x-21,g-74+b,25,-1.6,4),(x-33,g-66+b,14,-2.5,3),(x+24,g-72+b,14,-1.1,3),(x+30,g-68+b,10,-.7,2.6),(x-2,g-94+b,9,-1.9,2.6),(x+10,g-30+b,8,.5,2.4),(x-36,g-42+b,9,2.8,2.6)):
        c,e=math.cos(d),math.sin(d); n=(-e,c); s.stone([(a+n[0]*w,q+n[1]*w),(a+c*l*.72+n[0]*w*.9,q+e*l*.72+n[1]*w*.9),(a+c*l,q+e*l),(a+c*l*.72-n[0]*w*.9,q+e*l*.72-n[1]*w*.9),(a-n[0]*w,q-n[1]*w)],60+w,abs(int(a)),20,1.2,.4,'cry',.0); s.add.append(rgl([(a+c*l*.3,q+e*l*.3),(a+c*l*.32,q+e*l*.32)],(40,150,220),0,12,.45))
def x_moss(s,x,g,b):
    K['mos']=hx('#0a1a0c #143218 #225026 #3a7034 #5c9444 #8cb85c #c4dc84'); r=np.random.default_rng(6)
    for (a,q,rx,ry) in ((x-25,g-75+b,11,5),(x+5,g-93+b,14,4.5),(x+25,g-73+b,8,4),(x-35,g-40+b,5,4),(x+8,g-30+b,7,4)):
        d=np.hypot((XX-a)/rx,(YY-q)/ry)+(N2-.5)*.9; m=(d<1)&(s.z>-1e8); s.n+=1; v=3.4-(YY-q)/ry*1.4+(N1-.5)*2.2; s.c=np.where(m[...,None],K['mos'][np.clip(np.round(v),0,6).astype(int)],s.c); s.z=np.where(m,70,s.z)
        for i in range(int(rx*.9)): u=a+r.uniform(-rx,rx)*.85; l=int(r.integers(3,10)); [s.px(u+math.sin(j*.8+i)*.8,q+ry*.4+j,K['mos'][3 if j%3 else 5],71) for j in range(l)]
    for (a,q,c) in ((x-30,g-80+b,(240,120,160)),(x-20,g-81+b,(250,220,120)),(x+1,g-99+b,(240,120,160)),(x+12,g-98+b,(180,150,250))):
        [s.px(a,q+j,K['mos'][3],72) for j in range(5)]; [s.px(a+i,q+j,c,73) for i,j in ((0,-1),(1,0),(-1,0),(0,1))]; s.px(a,q,(255,250,220),74)
def cute(kind,w=0,hold=False,x=44,g=108):
    s=C(kind,9); b=abs(w)*2; k=7*w; n=16; el2=lambda cx,cy,rx,ry:[(cx+rx*math.cos(i/n*math.tau),cy+ry*math.sin(i/n*math.tau)) for i in range(n)]
    for sg,z,sd,t in ((-1,2,3,-.7),(1,12,4,0)): f=(x+sg*11+sg*k,g-max(0,-sg*w)*5); s.stone(el2(f[0]+2,f[1]-5.5,9,6),z,sd,6,t,.9,None,.5)
    s.stone(el2(x+26-k*.4,g-24+b,6.5,7),1,31,5,-.8,.9,None,.5)
    s.stone(el2(x,g-37+b,27,29),8,1,11,.1,.98,None,.8); s.stone([(x-14,g-63+b),(x-3,g-70+b),(x+9,g-67+b),(x+6,g-60+b),(x-8,g-58+b)],9,14,6,.7,.8)
    hd=(x-22+k*.8,g-21+b) if not hold else (x-20,g-27+b)
    if hold: sword(s,hd[0]+1,hd[1],-.95,34)
    s.stone(el2(hd[0],hd[1],7.5,7.5),52,53,5,.4,.9,None,.5); eye(s,x,g-44+b,8,9); eye(s,x+15,g-44+b,8,9)
    for i,(a,c) in enumerate(((10,-31),(11,-30),(12,-30),(13,-31))): s.px(x+a,g+c+b,(24,18,22))
    return s.done([(x+4,g-40+b,16),(x+19,g-40+b,16)])
def knight(kind,w=0,hold=False,x=44,g=108):
    s=C(kind,8); b=abs(w)*1.5; k=9*w; cp=hx('#14060c #2c0c18 #4c1424 #741e30 #9c3440 #c45c5a')
    P=[(x-14,g-68+b),(x+6,g-68+b),(x+2,g-40+b),(x-8-k*.5,g-10),(x-20-k,g-4),(x-31-k,g-7),(x-22-k*.4,g-40+b)]; m=s.poly(P); v=2.6+np.sin((XX+YY*.35)*.62)*1.5-(YY-g+68)*.012+BY; q=m; s.n+=1; s.c=np.where(q[...,None],cp[np.clip(np.round(v),0,5).astype(int)],s.c); s.z=np.where(q,0,s.z); s.id=np.where(q,s.n,s.id)
    for sg,z,sd,t in ((-1,2,3,-.8),(1,12,4,0)): hxp=x+sg*6; f=(hxp+sg*k,g-1-max(0,-sg*w)*5); kn=((hxp+f[0])/2+2.4,(g-34+f[1])/2-1); limb(s,(hxp,g-34+b),kn,5.8,4.8,z,sd,t); limb(s,kn,(f[0],f[1]-5),5,4.2,z+1,sd+5,t); s.stone([(kn[0]-4.5,kn[1]-4),(kn[0]+3,kn[1]-6),(kn[0]+7,kn[1]),(kn[0]+2,kn[1]+5),(kn[0]-4,kn[1]+4)],z+3,sd+7,4,t+.7,.8,None,.4); foot(s,f[0],f[1],7,z+2,sd+9,t+.1)
    limb(s,(x+17,g-62+b),(x+23,g-49+b),5.4,4.8,1,31,-.9); limb(s,(x+23,g-49+b),(x+24-k*.6,g-37+b),5,4.6,2,32,-.8); fist(s,x+24-k*.7,g-34+b,5.4,3,33,-.7)
    s.stone([(x-11,g-46+b),(x+11,g-46+b),(x+15,g-32+b),(x+9,g-27+b),(x+1,g-31+b),(x-8,g-26+b),(x-14,g-32+b)],9,11,6,-.2,.9,None,.7)
    s.stone([(x-16,g-66+b),(x-6,g-71+b),(x+9,g-71+b),(x+18,g-65+b),(x+14,g-50+b),(x+9,g-43+b),(x-9,g-43+b),(x-14,g-51+b)],10,1,8,.1); s.stone([(x+1,g-67+b),(x+14,g-65+b),(x+10,g-50+b),(x+3,g-46+b)],11,12,6,.6)
    s.stone([(x-8,g-70+b),(x-10,g-84+b),(x-4,g-92+b),(x+6,g-94+b),(x+14,g-89+b),(x+17,g-80+b),(x+15,g-71+b),(x+6,g-67+b)],20,2,7,.3); s.stone([(x-5,g-90+b),(x+4,g-94+b),(x-2,g-101+b),(x-12,g-103+b),(x-16,g-95+b)],19,15,5,.3); s.flat((XX>=x+1)&(XX<=x+16)&(YY>=g-83+b)&(YY<=g-78+b),30,(12,9,12)); s.flat((XX>=x+7)&(XX<=x+9)&(YY>=g-78+b)&(YY<=g-71+b),30,(20,16,20))
    s.stone([(x+12,g-69+b),(x+22,g-67+b),(x+25,g-59+b),(x+16,g-57+b)],9,34,5,-.3)
    hd=(x-20+k*.9,g-36+b) if not hold else (x-10,g-44+b); el=(x-23+k*.2,g-49+b) if not hold else (x-23,g-46+b)
    if hold: sword(s,hd[0]+1,hd[1],-.95,46)
    limb(s,(x-17,g-62+b),el,5.8,5,50,51,.1); limb(s,el,hd,5.4,5,51,52,.3); fist(s,hd[0],hd[1]+1,6,52,53); s.stone([(x-27,g-60+b),(x-25,g-69+b),(x-16,g-74+b),(x-8,g-68+b),(x-9,g-60+b),(x-18,g-56+b)],54,55,6,.7)
    eye(s,x+3,g-82+b,4,4); eye(s,x+11,g-82+b,4,4); return s.done([(x+5,g-80+b,11),(x+13,g-80+b,11)])
if __name__=='__main__':
    Z=4; F=ImageFont.load_default(size=26); F2=ImageFont.load_default(size=18); sh=Image.new('RGB',(1560,2230),(20,38,46)); d=ImageDraw.Draw(sh)
    def put(im,x,y,z): im=im.resize((im.width*z,im.height*z),0); sh.paste(im,(int(x),int(y)),im)
    ST=(('1  rough and jagged',jagged),('2  stone golem',golem),('3  small and cute',cute),('4  dark knight of stone',knight))
    for i,(n,f) in enumerate(ST): d.text((30+i*385,14),n,font=F,fill=(240,226,190)); put(f('granite'),6+i*385,20,4); put(f('granite',.9,True),6+i*385,455,4)
    d.text((30,918),'every kind of rock looks different',font=F,fill=(240,226,190))
    for i,k in enumerate(list(K)): f=(golem,jagged,golem,knight,jagged,knight,golem,golem,jagged,cute)[i]; put(f(k),20+(i%5)*306,950+(i//5)*370,3); d.text((120+(i%5)*306,1296+(i//5)*370),k,font=F2,fill=(200,214,210))
    d.text((30,1700),'things that grow or glow on it',font=F,fill=(240,226,190))
    for i,(k,n,e) in enumerate((('basalt','runes',x_runes),('basalt','lava',x_lava),('slate','crystals',x_crystal),('granite','moss and flowers',x_moss))): put(golem(k,0,False,44,108,e),20+i*385,1735,4); d.text((110+i*385,2196),n,font=F2,fill=(200,214,210))
    sh=sh.crop((0,0,1560,2230)); sh.save(sys.argv[1])
