# © 2026 Isaac Flake. All Rights Reserved.
# second sketch of the new rock heroes: pixels as big as in the game, dark, broken stones. python3 rocks2.py out.png
import numpy as np, math, sys
from PIL import Image, ImageDraw, ImageFont
SC=.56; H,W=66,64; OX,OY=6,5; hx=lambda s:np.array([[int(h[i:i+2],16) for i in (1,3,5)] for h in s.split()],float)
K=dict(granite='#0c0b0e #1e1c21 #37343b #57525a #7e7779 #aaa29e', basalt='#050608 #0d0f14 #181b22 #272c35 #3c444f #64707c', sandstone='#160a06 #3a1c0e #663718 #935826 #bd8440 #e6ba70', marble='#17171f #3c3c4a #747482 #a8a8b4 #d6d6dc #ffffff', slate='#070b10 #111b25 #1f303e #324a5a #4e6c7c #86a4b0',
 obsidian='#020103 #07040c #0f0a18 #1d1230 #4a2f74 #d6c0ff', limestone='#19140c #40361f #6c5e3c #978660 #c0b088 #e8dcb8', gneiss='#0b0a0b #221e1e #453d3a #6e625a #a09082 #d8c8b4', tuff='#0f0806 #2a1810 #4a2c1e #6c4632 #92684c #bc947a', jasper='#110203 #320709 #5e1210 #8c2618 #bc4c22 #eca04a')
K={k:hx(v) for k,v in K.items()}; YY,XX=np.mgrid[0:H,0:W]
def noise(sd,s):
    r=np.random.default_rng(sd); g=r.random((H//s+3,W//s+3)); y,x=np.mgrid[0:H,0:W]/s; i=y.astype(int); j=x.astype(int); fy=y-i; fx=x-j; return (g[i,j]*(1-fx)+g[i,j+1]*fx)*(1-fy)+(g[i+1,j]*(1-fx)+g[i+1,j+1]*fx)*fy
N1=np.random.default_rng(5).random((H,W)); N3=noise(2,3); N7=noise(3,7); L=np.array([-.55,-.7,.46]); L/=np.linalg.norm(L)
def tex(k,f,sd):
    o=f*5+sd*3   # every broken piece has its own piece of the pattern
    if k=='granite': return np.where(N1>.94,1.6,np.where(N1<.07,-1.6,0))
    if k=='basalt': c=(XX+(sd%3))%4; return np.where(c==0,-1.3,np.where(c==1,.8,0))
    if k=='sandstone': b=(YY+f%2+(N7*3).astype(int)); return np.where(b%4==0,-1.1,np.where(b%4==1,.6,0))
    if k=='marble': v=np.abs(np.sin((XX*.55+YY*.8+o)*.33+N7*5)); return np.where(v<.16,-2.2,.3)
    if k=='slate': b=(YY*2-XX+o)//2%5; return np.where(b==0,-1.4,np.where(b==1,1.1,0))
    if k=='obsidian': return np.zeros((H,W))
    if k=='limestone': d=np.hypot((XX+sd*5)%11-5,(YY+sd*3)%10-5); return np.where((d>1.4)&(d<2.6),-1.2,np.where(d<1,.8,0))+np.where(N1<.05,-1.4,0)
    if k=='gneiss': b=np.sin((YY+(XX*.35)+o*1.7)*1.05+N7*3); return np.where(b>.55,1.3,np.where(b<-.5,-1.3,0))
    if k=='tuff': h=N1>.87; return np.where(h,-2.4,np.where(np.roll(h,1,0),1.1,0))
    if k=='jasper': b=np.sin(np.hypot(XX-30-o%9,YY-28)*.9+N7*6); return np.where(b>.72,1.9,np.where(b<-.6,-1.1,0))
    return (N1-.5)*.8
class C:
    def __init__(s,kind,fac=9): s.c=np.zeros((H,W,3)); s.z=np.full((H,W),-1e9); s.id=np.zeros((H,W),int); s.n=0; s.kind=kind; s.fac=fac; s.add=[]; s.gl=[]
    def poly(s,P):
        m=np.zeros((H,W),bool); n=len(P); X=XX+.5; Y=YY+.5
        for i in range(n):
            (ax,ay),(bx,by)=P[i],P[(i+1)%n]
            if ay!=by: m^=((ay>Y)!=(by>Y))&(X<(bx-ax)*(Y-ay)/(by-ay)+ax)
        return m
    def stone(s,P,z,sd=0,fac=None,tone=0.,dome=.9,kind=None,jag=2.2,cracks=1):
        r=np.random.default_rng(300+sd); k=kind or s.kind; fac=(fac or s.fac)*SC*1.15; s.n+=1; Q=[]; n=len(P); P=[((x)*SC+OX,(y)*SC+OY) for x,y in P]; jag*=SC
        for i in range(n):   # broken corners and notches: straight cuts, never round
            a,b=np.array(P[i],float),np.array(P[(i+1)%n],float); l=np.linalg.norm(b-a); Q.append(tuple(a+r.normal(0,jag*.3,2)))
            if l>4.2: t=r.uniform(.3,.7); nn=np.array([-(b-a)[1],(b-a)[0]])/l; q=a+(b-a)*t+nn*r.normal(0,jag*.75); Q.append(tuple(q)); 
            if l>7 and r.random()<.7: t2=min(.92,t+.16); Q.append(tuple(a+(b-a)*t2+nn*r.uniform(.5,1.5)*r.choice([-1,1])))
        m=s.poly(Q); xs=[p[0] for p in P]; ys=[p[1] for p in P]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; rx,ry=(max(xs)-min(xs))/2+.1,(max(ys)-min(ys))/2+.1
        G=[(gx+r.uniform(-.45,.45)*fac,gy+r.uniform(-.45,.45)*fac) for gx in np.arange(min(xs)-fac/2,max(xs)+fac,fac) for gy in np.arange(min(ys)-fac/2,max(ys)+fac,fac)]; an=r.uniform(-.5,.5,len(G)); D=np.array([np.hypot((XX-a)*(1+.35*q),(YY-b)*(1-.35*q)) for (a,b),q in zip(G,an)]); f=D.argmin(0); val=np.zeros((H,W))
        for i,(a,b) in enumerate(G):
            u,v=np.clip((a-cx)/rx,-1,1)*dome,np.clip((b-cy)/ry,-1,1)*dome; nn=np.array([u+r.normal(0,.3),v+r.normal(0,.3),math.sqrt(max(.1,1-min(.9,u*u+v*v)))]); nn/=np.linalg.norm(nn); val=np.where(f==i,(nn@L),val)
        up=(np.roll(f,1,0)!=f)|(np.roll(f,1,1)!=f); dn=(np.roll(f,-1,0)!=f)|(np.roll(f,-1,1)!=f)
        if k=='obsidian': v=np.where(val>.8,2.6,np.where(val>.45,1.7,.8)); v=np.where(up&(val>.55),4.9,np.where(up&(val>.2),3.8,v))
        else: v=.75+val*3.5+tone+tex(k,f,sd)*.8+np.where(up&(val>.35),.7,0)
        if cracks:   # deep cracks between the pieces
            q=np.zeros((H,W),bool)
            for _ in range(cracks+int(rx*ry/70)):
                x,y=r.choice(Q); d=math.atan2(cy-y,cx-x)+r.normal(0,.5)
                for _ in range(int(r.integers(4,5+int(max(rx,ry))))):
                    if 0<=int(y)<H and 0<=int(x)<W: q[int(y),int(x)]=True
                    x+=math.cos(d); y+=math.sin(d); d+=r.normal(0,.55)
            v=np.where(q,-.4,np.where(np.roll(np.roll(q,1,0),1,1)&~q,v+.8,v))
        q=m&(z>s.z); s.c=np.where(q[...,None],K[k][np.clip(np.round(v),0,5).astype(int)],s.c); s.z=np.where(q,z,s.z); s.id=np.where(q,s.n,s.id); return m
    def px(s,x,y,col,z=99,raw=False):
        if not raw: x,y=x*SC+OX,y*SC+OY
        x,y=int(round(x)),int(round(y))
        if 0<=x<W and 0<=y<H: s.c[y,x]=col; s.z[y,x]=max(z,s.z[y,x]); s.id[y,x]=-1
    def cloth(s,P,z,ramp,fn): m=s.poly([(x*SC+OX,y*SC+OY) for x,y in P])&(z>s.z); s.n+=1; C2=hx(ramp); s.c=np.where(m[...,None],C2[np.clip(np.round(fn()),0,len(C2)-1).astype(int)],s.c); s.z=np.where(m,z,s.z); s.id=np.where(m,s.n,s.id)
    def done(s,glow=(255,150,50)):
        a=s.z>-1e8; o=s.c.copy()
        for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)): i2=np.roll(s.id,(dy,dx),(0,1)); z2=np.roll(s.z,(dy,dx),(0,1)); a2=np.roll(a,(dy,dx),(0,1)); o[a&a2&(i2!=s.id)&(z2>s.z+.5)&(s.id>=0)&(i2>=0)]*=.3
        ot=np.zeros((H,W),bool)
        for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)): q=np.roll(a,(dy,dx),(0,1)); q[0 if dy>0 else -1 if dy<0 else slice(None),0 if dx>0 else -1 if dx<0 else slice(None)]=False; ot|=q&~a
        o[ot]=(4,4,6); al=a|ot
        for x,y,r in s.gl: d=np.hypot(XX-x,YY-y)/r; g=np.clip(1-d,0,1); g=np.ceil(g*3)/3; o=np.where((a&(s.id>=0))[...,None],np.minimum(255,o+np.array(glow)*(g*.3)[...,None]),o)
        for f in s.add: f(o,al,a)
        return Image.fromarray(np.dstack([np.clip(o,0,255),al*255]).astype(np.uint8),'RGBA')
def eye(s,x,y,w=4,h=3):   # a hole in the stone; the light in it, brightest at the front
    x,y=int(round(x*SC+OX)),int(round(y*SC+OY)); [s.px(i,j,(6,3,4),98,True) for j in range(y-1,y+h+1) for i in range(x-1,x+w+1) if not((i in(x-1,x+w)) and (j in (y-1,y+h)))]
    for j in range(h):
        for i in range(w): e=(w-1-i)+abs(j-(h-1)*.4); s.px(x+i,y+j,(255,244,196) if e<1.2 else (255,196,84) if e<2.4 else (232,128,34) if e<3.6 else (150,64,16),99,True)
    s.gl.append((x+w*.7,y+h*.5,6.5))
def limb(s,a,b,r0,r1,z,sd,tone=0.,fac=8):
    d=math.atan2(b[1]-a[1],b[0]-a[0]); n=(-math.sin(d),math.cos(d)); e=(math.cos(d),math.sin(d)); p=lambda o,k,t:(o[0]+n[0]*k+e[0]*t,o[1]+n[1]*k+e[1]*t); m=((a[0]+b[0])/2,(a[1]+b[1])/2); rm=max(r0,r1)*1.12
    s.stone([p(a,-r0*.7,-r0*.75),p(a,r0*.85,-r0*.4),p(m,rm,-1),p(b,r1*.95,r1*.5),p(b,-r1*.8,r1*.7),p(m,-rm,1)],z,sd,fac,tone,.95,None,1.4,1)
def fist(s,x,y,r,z,sd,tone=.4): s.stone([(x-r,y-r*.6),(x-r*.2,y-r*1.05),(x+r*.9,y-r*.8),(x+r*1.1,y+r*.3),(x+r*.5,y+r),(x-r*.7,y+r*.9),(x-r*1.1,y+r*.1)],z,sd,7,tone,.9,None,.8,0); [s.px(x+r*.35,y-r*.1+i*r*.55,(8,7,9),z+.1) for i in range(2)]; [s.px(x+r*.8,y-r*.1+i*r*.55,(8,7,9),z+.1) for i in range(2)]
def foot(s,x,y,w,z,sd,tone=0): s.stone([(x-w*.8,y-9),(x+w*.4,y-9),(x+w*1.3,y-4),(x+w*1.35,y+.8),(x-w*.95,y+.8)],z,sd,8,tone,.8,None,.8,0)
def sword(s,x,y,a=-.95,l=40):
    c,q=math.cos(a),math.sin(a)
    for t in np.arange(-6,l,.5):
        for w in np.arange(-4.6 if 3.4<t<6.4 else -1 if t<=4 else -2,(4.7 if 3.4<t<6.4 else 1.1 if t<=4 else 2.1),.5):
            if t>l-5 and abs(w)>(l-t)*.45: continue
            s.px(x+c*t-q*w,y+q*t+c*w,(206,150,56) if 3.4<t<6.4 else (84,50,28) if t<=4 else ((232,242,248) if w<-.4 else (150,168,184) if w<1 else (84,98,116)),40)
X,G=44,104
# ---- parts: every one can go with every other. A build says where the hips, shoulders and head are
def legs(s,kind,x,g,b,w,wd=10,hy=26,big=1.):
    k=8*w
    for sg,z,sd,t in ((-1,2,3,-.9),(1,12,4,.1)):
        hp=x+sg*wd; f=(hp+sg*k,g-1-max(0,-sg*w)*5)
        if kind=='pebble': s.stone([(f[0]-7,f[1]-9),(f[0]+4,f[1]-11),(f[0]+12,f[1]-5),(f[0]+10,f[1]+1),(f[0]-8,f[1]+1)],z,sd,8,t,.9,None,1,0); continue
        r=dict(thick=(7.6,6.6),thin=(4.6,4.),jag=(7,5))[kind]; kn=((hp+f[0])/2+2.5,(g-hy+f[1])/2-1); limb(s,(hp,g-hy+b),kn,r[0],r[0]*.86,z,sd,t); limb(s,kn,(f[0],f[1]-5),r[1],r[1]*.9,z+1,sd+5,t+.1); foot(s,f[0],f[1],8.6 if kind!='thin' else 6.4,z+2,sd+9,t)
        if kind=='thin': s.stone([(kn[0]-4,kn[1]-5),(kn[0]+4,kn[1]-6),(kn[0]+7,kn[1]+1),(kn[0],kn[1]+5)],z+3,sd+7,6,t+.6,.8,None,.6,0)
def arms(s,kind,x,g,b,w,shx,shy,hold=False,l=1.,far=None):
    k=8*w; fx=x+(far or shx-1); r={'thick':(8.6,7.6,8.6),'thin':(5,4.4,5.4),'jag':(8,5.6,6.6),'pebble':(0,0,7.4)}[kind]
    if kind=='pebble': fist(s,x+shx+2-k*.4,shy+17,6.6,1,33,-.8); hd=(x-shx+k*.8,shy+20) if not hold else (x-shx+6,shy+14); (sword(s,hd[0]+1,hd[1],-.95,36) if hold else None); fist(s,hd[0],hd[1],7.8,52,53); return
    limb(s,(fx,shy),(fx+7,shy+15*l),r[0]*.9,r[0]*.8,1,31,-1.); limb(s,(fx+7,shy+15*l),(fx+6-k*.6,shy+29*l),r[1]*.9,r[1]*.85,2,32,-.9); fist(s,fx+6-k*.7,shy+33*l,r[2]*.85,3,33,-.8)
    hd=(x-shx-1+k*.9,shy+33*l) if not hold else (x-shx+13,shy+20*l); el=(x-shx-8+k*.2,shy+17*l) if not hold else (x-shx-6,shy+19*l)
    if hold: sword(s,hd[0]+1,hd[1],-.95,44)
    limb(s,(x-shx,shy),el,r[0],r[0]*.88,50,51,.1); limb(s,el,hd,r[1],r[1]*.92,51,52,.2); fist(s,hd[0],hd[1]+1,r[2],52,53)
def pads(s,kind,x,shx,shy):
    if kind=='slab': s.stone([(x-shx-12,shy+1),(x-shx-10,shy-12),(x-shx+1,shy-17),(x-shx+11,shy-9),(x-shx+10,shy),(x-shx,shy+5)],54,55,9,.6,.9,None,1.6); s.stone([(x+shx-8,shy-14),(x+shx+5,shy-12),(x+shx+10,shy-1),(x+shx-1,shy+4),(x+shx-8,shy-4)],9,34,8,-.4)
    if kind=='shard': s.stone([(x-shx-9,shy+2),(x-shx-15,shy-14),(x-shx-4,shy-10),(x-shx-2,shy-24),(x-shx+6,shy-10),(x-shx+10,shy)],54,55,8,.6,.9,None,.8); s.stone([(x+shx-7,shy-8),(x+shx+1,shy-20),(x+shx+5,shy-8),(x+shx+12,shy-9),(x+shx+7,shy+3)],9,34,8,-.4,.9,None,.8)
def jagged(k,w=0,hold=False,x=X,g=G):
    s=C(k,11); b=abs(w)*1.5; legs(s,'jag',x-1,g,b,w,11,21); arms(s,'jag',x,g,b,w,23,g-54+b,hold,.98)
    s.stone([(x-26,g-28+b),(x-31,g-47+b),(x-22,g-58+b),(x-25,g-72+b),(x-10,g-76+b),(x-6,g-92+b),(x+5,g-79+b),(x+14,g-88+b),(x+22,g-70+b),(x+31,g-60+b),(x+25,g-44+b),(x+29,g-29+b),(x+14,g-17+b),(x-14,g-17+b)],8,1,12,0.,.9,None,2.6,3)
    s.stone([(x-22,g-73+b),(x-10,g-78+b),(x-6,g-64+b),(x-16,g-58+b)],9,41,8,.7); s.stone([(x+9,g-34+b),(x+25,g-41+b),(x+27,g-28+b),(x+14,g-18+b)],9,42,8,-.2); s.stone([(x-20,g-44+b),(x-8,g-48+b),(x-6,g-34+b),(x-18,g-28+b)],9,44,8,.2); s.stone([(x,g-67+b),(x+25,g-69+b),(x+29,g-62+b),(x+1,g-60+b)],10,43,8,1.1,.6,None,.8,0); eye(s,x+3,g-57+b); eye(s,x+17,g-57+b); return s.done()
def torso(s,x,g,b,sd=1): s.stone([(x-14,g-39+b),(x+14,g-39+b),(x+17,g-28+b),(x+7,g-19+b),(x-8,g-19+b),(x-16,g-28+b)],8,11,9,-.5); s.stone([(x-27,g-64+b),(x-19,g-75+b),(x-2,g-71+b),(x+20,g-75+b),(x+29,g-63+b),(x+24,g-47+b),(x+14,g-34+b),(x-14,g-34+b),(x-24,g-47+b)],10,sd,12,.0,.9,None,2.4,2); s.stone([(x+1,g-67+b),(x+24,g-66+b),(x+19,g-51+b),(x+5,g-47+b)],11,12,9,.6); s.stone([(x-18,g-64+b),(x-3,g-66+b),(x+1,g-49+b),(x-11,g-46+b)],11,13,9,.1)
def head(s,kind,x,g,b):   # x, g: where the neck is
    if kind=='block': s.stone([(x-11,g+b),(x-14,g-12+b),(x-6,g-23+b),(x+8,g-20+b),(x+14,g-25+b),(x+20,g-15+b),(x+19,g-3+b),(x+9,g+6+b),(x-3,g+5+b)],20,2,9,.2,.9,None,1.6,2); s.stone([(x-4,g-17+b),(x+22,g-17+b),(x+25,g-11+b),(x-2,g-10+b)],21,15,8,1.1,.6,None,.8,0); eye(s,x+1,g-8+b); eye(s,x+13,g-8+b)
    if kind=='helm': s.stone([(x-9,g+1+b),(x-12,g-13+b),(x-5,g-23+b),(x+6,g-25+b),(x+15,g-18+b),(x+17,g-6+b),(x+9,g+5+b),(x-2,g+4+b)],20,2,8,.3,.9,None,1.,1); s.stone([(x-6,g-20+b),(x-1,g-26+b),(x-3,g-36+b),(x-12,g-32+b),(x-17,g-22+b),(x-11,g-14+b)],19,15,7,.4,.9,None,1.4,0); [s.px(x+q,g-9+b+j,(5,3,4),30) for q in np.arange(0,16,1.) for j in (0,1.8)]; [s.px(x+9,g-6+j+b,(5,3,4),30) for j in np.arange(0,9,1.)]; eye(s,x+2,g-10+b,3,2); eye(s,x+11,g-10+b,3,2)
    if kind=='hat': s.stone([(x-6,g+b),(x-7,g-10+b),(x+2,g-15+b),(x+13,g-13+b),(x+15,g-3+b),(x+9,g+4+b)],20,2,8,.1,.9,None,1,0); s.stone([(x-19,g-10+b),(x+24,g-13+b),(x+22,g-18+b),(x+9,g-20+b),(x+4,g-34+b),(x-5,g-43+b),(x-15,g-41+b),(x-8,g-34+b),(x-9,g-19+b),(x-17,g-15+b)],22,16,8,.4,.9,None,1.6,2); eye(s,x+1,g-9+b,3,3); eye(s,x+11,g-9+b,3,3)
def golem(k,w=0,hold=False,x=X,g=G): s=C(k,10); b=abs(w)*1.5; legs(s,'thick',x,g,b,w,10,27); arms(s,'thick',x,g,b,w,26,g-60+b,hold); torso(s,x,g,b); head(s,'block',x+1,g-72,b); pads(s,'slab',x,25,g-61+b); return s.done()
def cute(k,w=0,hold=False,x=X,g=G):
    s=C(k,11); b=abs(w)*2; legs(s,'pebble',x,g,b,w,12); arms(s,'pebble',x,g,b,w,24,g-42+b,hold)
    s.stone([(x-27,g-30+b),(x-28,g-46+b),(x-20,g-61+b),(x-7,g-68+b),(x+10,g-66+b),(x+23,g-57+b),(x+28,g-42+b),(x+26,g-24+b),(x+15,g-11+b),(x-13,g-10+b)],8,1,12,.1,.95,None,2.,2); s.stone([(x-16,g-62+b),(x-6,g-75+b),(x+5,g-68+b),(x+3,g-59+b)],9,14,8,.7,.8,None,1.2,0); s.stone([(x-24,g-32+b),(x-12,g-36+b),(x-9,g-20+b),(x-18,g-15+b)],9,17,8,.0); eye(s,x,g-43+b,5,5); eye(s,x+15,g-43+b,5,5); return s.done()
def knight(k,w=0,hold=False,x=X,g=G):
    s=C(k,9); b=abs(w)*1.5; q=9*w; s.cloth([(x-15,g-68+b),(x+6,g-68+b),(x+2,g-40+b),(x-8-q*.5,g-9),(x-16-q,g-13),(x-20-q,g-3),(x-27-q,g-9),(x-33-q,g-5),(x-23-q*.4,g-40+b)],0,'#080204 #1c060c #380c16 #5c1620 #82262c',lambda:2+np.sin((XX+YY*.35)*1.1)*1.5-(YY-30)*.02); legs(s,'thin',x,g,b,w,6,34); arms(s,'thin',x,g,b,w,17,g-62+b,hold,.86)
    s.stone([(x-12,g-46+b),(x+12,g-46+b),(x+17,g-31+b),(x+8,g-25+b),(x+1,g-32+b),(x-8,g-24+b),(x-16,g-31+b)],9,11,8,-.2,.9,None,1.2); s.stone([(x-17,g-66+b),(x-6,g-72+b),(x+9,g-72+b),(x+19,g-65+b),(x+14,g-50+b),(x+9,g-42+b),(x-9,g-42+b),(x-15,g-51+b)],10,1,10,.0,.9,None,1.4,1); s.stone([(x+1,g-68+b),(x+16,g-66+b),(x+11,g-50+b),(x+3,g-45+b)],11,12,8,.7,.9,None,1.2); head(s,'helm',x,g-72,b); pads(s,'slab',x,17,g-61+b); return s.done()
def wizard(k,w=0,hold=False,x=X,g=G):
    s=C(k,9); b=abs(w)*1.5; q=6*w; arms(s,'thin',x,g,b,w,14,g-58+b,False,.95); [s.stone([(x-13-i*2.2-q*.25*i,g-40+i*11+b*.5),(x+13+i*2.2-q*.2*i,g-41+i*11+b*.5),(x+17+i*2.4-q*.25*i,g-28+i*11),(x+4,g-25+i*11),(x-9-q*.3*i,g-28+i*11),(x-18-i*2.4-q*.3*i,g-26+i*11)],8-i,20+i,8,.25-(i%2)*.5,.9,None,1.6,1) for i in range(3)]; s.stone([(x-14,g-62+b),(x-5,g-67+b),(x+10,g-67+b),(x+16,g-60+b),(x+12,g-40+b),(x-11,g-38+b)],10,1,9,.1,.9,None,1.6,2); head(s,'hat',x-2,g-66,b)
    sx,y0=x-29,g-79; [s.px(sx+math.sin(j*.13)*1.5,j,(112,74,42) if (int(j)//5)%2 else (76,46,26),53) or s.px(sx+1.8+math.sin(j*.13)*1.5,j,(44,26,16),53) for j in np.arange(y0+6,g,1.2)]; s.stone([(sx-4,y0+4),(sx-5,y0-5),(sx+1,y0-13),(sx+6,y0-4),(sx+5,y0+4)],54,77,6,1.4,.5,'ice',.4,0); fist(s,x-28,g-36+b,5.4,55,53); s.add.append(lambda o,al,a:o.__setitem__(slice(None),np.where((a&(np.hypot(XX-(sx*SC+OX),YY-((y0-3)*SC+OY))<8))[...,None],np.minimum(255,o+np.array([10,44,56.])),o))); return s.done()
K['ice']=hx('#08203a #124a74 #2080b0 #48b8dc #98e8f8 #ffffff')
def beast(k,w=0,hold=False,x=X-2,g=G):
    s=C(k,11); b=abs(w)*1.5
    for i,(lx,z,ph,t) in enumerate(((-17,2,1,-.9),(17,2,-1,-.9),(-25,13,-1,.1),(9,13,1,.1))): f=(x+lx+w*ph*8,g-1-max(0,w*ph)*4); kn=((x+lx+f[0])/2+(-3 if lx<0 else 3),g-15+b); limb(s,(x+lx,g-28+b),kn,7.6,6,z,30+i,t); limb(s,kn,(f[0],f[1]-5),5.6,5,z+1,40+i,t); foot(s,f[0],f[1],7.6,z+2,50+i,t)
    s.stone([(x-37,g-26+b),(x-38,g-40+b),(x-27,g-51+b),(x-8,g-49+b),(x+9,g-55+b),(x+21,g-46+b),(x+21,g-28+b),(x+8,g-19+b),(x-26,g-19+b)],8,1,12,0.,.9,None,2.4,3)
    for i,(a,h) in enumerate(((-30,13),(-18,17),(-5,16),(7,14))): s.stone([(x+a-6,g-46+b),(x+a-3,g-50-h+b),(x+a+7,g-46+b)],7,60+i,7,.4,.9,None,.6,0)
    s.stone([(x-36,g-38+b),(x-46,g-46+b),(x-52,g-40+b),(x-44,g-33+b),(x-36,g-29+b)],7,66,8,-.3); s.stone([(x+11,g-58+b),(x+23,g-65+b),(x+37,g-60+b),(x+50,g-46+b),(x+49,g-37+b),(x+31,g-33+b),(x+15,g-37+b)],20,2,10,.2,.9,None,1.6,2); s.stone([(x+21,g-34+b),(x+45,g-37+b),(x+43,g-30+b),(x+24,g-27+b)],19,68,8,-.6); [s.px(x+q,g-36+b,(236,228,206),30) for q in (34,40,46)]; s.stone([(x+15,g-60+b),(x+7,g-74+b),(x+19,g-70+b),(x+24,g-62+b)],19,67,6,.4,.9,None,.6,0); s.stone([(x+25,g-61+b),(x+43,g-55+b),(x+42,g-50+b),(x+24,g-54+b)],21,69,8,1.,.6,None,.6,0); eye(s,x+28,g-51+b,4,3); return s.done()
def floating(k,w=0,hold=False,x=X,g=G):
    s=C(k,9); b=2*math.sin(w*3); col=(90,220,255); ln=[]
    s.stone([(x-20,g-62+b),(x-8,g-70+b),(x+12,g-69+b),(x+22,g-58+b),(x+15,g-42+b),(x-13,g-43+b)],10,1,11,.1,.9,None,2.2,2); s.stone([(x-11,g-34+b),(x+9,g-36+b),(x+13,g-25+b),(x-3,g-19+b)],9,11,9,-.2,.9,None,1.8); s.stone([(x-8,g-12-b),(x+5,g-14-b),(x+9,g-6-b),(x-2,g+0-b)],9,3,8,-.4,.9,None,1.2,0); s.stone([(x-23,g-14+b),(x-15,g-17+b),(x-13,g-8+b),(x-20,g-6+b)],8,4,8,-.4,.9,None,1.,0); s.stone([(x+17,g-19-b),(x+26,g-21-b),(x+27,g-12-b),(x+19,g-10-b)],8,5,8,-.7,.9,None,1.,0)
    s.stone([(x-39,g-60-b),(x-28,g-69-b),(x-23,g-56-b),(x-33,g-49-b)],12,55,8,.5,.9,None,1.4); hd=(x-32+w*6,g-34+b); s.stone([(x+27,g-66+b),(x+37,g-63+b),(x+38,g-51+b),(x+28,g-51+b)],5,34,8,-.5,.9,None,1.2); fist(s,x+34-w*6,g-35-b,7.4,5,33,-.5)
    if hold: sword(s,hd[0]+1,hd[1],-.95,42)
    fist(s,hd[0],hd[1],9,52,53); s2=g-79-b*.5; head(s,'block',x,s2+2,0)
    def f(o,al,a):
        for i,(p,q) in enumerate((((x,g-73),(x,g-66)),((x-26,g-58),(x-18,g-56)),((x-32,g-50),(x-32,g-40)),((x+20,g-58),(x+28,g-58)),((x+33,g-51),(x+34,g-42)),((x,g-43),(x,g-34)),((x-4,g-22),(x,g-12)),((x-11,g-28),(x-18,g-16)),((x+10,g-28),(x+21,g-19)))):
            n=10
            for j in range(n+1): u=j/n; X1=int(round((p[0]+(q[0]-p[0])*u)*SC+OX)); Y1=int(round((p[1]+(q[1]-p[1])*u)*SC+OY)); [(o.__setitem__((Y1+c,X1+d),(200,250,255) if c==d==0 else (40,130,190)),al.__setitem__((Y1+c,X1+d),True)) for c,d in ((0,0),(0,1),(0,-1)) if 0<=X1+d<W and not a[Y1+c,X1+d]]
    s.add.append(f); return s.done()
ALL=(('1  rough and jagged',jagged),('2  stone golem',golem),('3  small and cute',cute),('4  dark knight',knight),('5  wizard',wizard),('6  beast',beast),('7  floating stones',floating))
def mixed():   # golem arms on a cute body with a knight's helmet; thin legs under a golem with a wizard's hat; ...
    o=[]; x,g=X,G
    s=C('tuff',10); legs(s,'pebble',x,g,0,0,12); arms(s,'thick',x,g,0,0,25,g-46,False,.95); s.stone([(x-24,g-24),(x-26,g-42),(x-14,g-54),(x+14,g-54),(x+26,g-42),(x+24,g-22),(x+12,g-11),(x-12,g-11)],8,1,11,.1,.95,None,2,2); head(s,'helm',x,g-54,0); o.append(('cute body, golem arms, helmet',s.done()))
    s=C('slate',10); legs(s,'thin',x,g,0,.5,8,30); arms(s,'jag',x,g,0,.5,26,g-60,True); torso(s,x,g,0); head(s,'hat',x-2,g-72,0); pads(s,'shard',x,25,g-61); o.append(('golem body, thin legs, hat, shards',s.done()))
    s=C('sandstone',10); legs(s,'thick',x,g,0,0,10,27); arms(s,'thin',x,g,0,0,18,g-58,False,.9); s.stone([(x-14,g-62),(x-5,g-67),(x+10,g-67),(x+18,g-60),(x+14,g-38),(x+8,g-24),(x-9,g-24),(x-13,g-38)],10,1,9,.1,.9,None,1.6,2); head(s,'block',x,g-66,0); pads(s,'shard',x,16,g-59); o.append(('thin body, thick legs, shards',s.done())); return o
if __name__=='__main__':
    F=ImageFont.load_default(size=24); F2=ImageFont.load_default(size=18); sh=Image.new('RGB',(1750,1960),(17,32,39)); d=ImageDraw.Draw(sh)
    def put(im,x,y,z): im=im.resize((im.width*z,im.height*z),0); sh.paste(im,(int(x),int(y)),im)
    for i,(n,f) in enumerate(ALL): cx=(i%4)*435+20; cy=(i//4)*300; d.text((cx+14,cy+10),n,font=F,fill=(240,226,190)); put(f('granite'),cx-14,cy+30,4); put(f('granite',.9,True),cx+186,cy+30,4)
    d.text((34,622),'every kind of rock, darker and more broken',font=F,fill=(240,226,190))
    for i,k in enumerate(list(K)[:10]): f=(golem,jagged,golem,knight,jagged,knight,golem,golem,jagged,cute)[i]; put(f(k),30+(i%5)*340,640+(i//5)*345,5); d.text((150+(i%5)*340,968+(i//5)*345),k,font=F2,fill=(200,214,210))
    d.text((34,1350),'mix everything',font=F,fill=(240,226,190))
    for i,(n,im) in enumerate(mixed()): put(im,30+i*440,1370,6); d.text((60+i*440,1770),n,font=F2,fill=(200,214,210))
    im=golem('granite'); put(im,1370,1560,3); im=cute('jasper'); put(im,1540,1560,3)
    sh=sh.crop((0,0,1750,1810)); sh.save(sys.argv[1])
