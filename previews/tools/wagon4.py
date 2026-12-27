# © 2026 Isaac Flake. All Rights Reserved.
# sketch of the beast wagon, second version: round shapes as rows of balls, lit from the top left, then put into a few flat colours (pixels as fine as the hero's)
import numpy as np, math, sys
from PIL import Image
W,H=716,300; rng=np.random.default_rng(4)
hexs=lambda s:[tuple(int(h[i:i+2],16) for i in (1,3,5)) for h in s.split()]
RAMP=dict(

 hide=hexs('#0a1418 #12242a #1c363c #2a4c50 #3d6666 #5a8580 #86a99c'), belly=hexs('#1c2a2a #2e4442 #48625a #6a8574 #92a88e #b8c8a8 #dce4c4'),
 copper=hexs('#0c1f1c #173a34 #25584c #3a7a66 #5a9c80 #86bf9c #c0e4c0'), old=hexs('#07090a #101516 #1a2322 #273330 #394943 #52685c #78907a'), gold=hexs('#2c1a08 #5a3610 #8c5c1c #c08a30 #e6b850 #ffe08c #fff6c8'),
 fin=hexs('#0c1c26 #14323e #1f4c58 #2f6c74 #4a9090 #74b4a8 #a8d8c4'), wood=hexs('#140c08 #2a1a10 #442c1a #624226 #845c36 #a87c4c #cca06a'),
 iron=hexs('#0a0d10 #181e23 #2a333a #414d55 #5e6c74 #84939a #b4c2c6'), rust=hexs('#1c0c06 #3a1a0c #5c2c14 #82421e #a85e2c #c88044 #e6a868'),
 glass=hexs('#0c2a2c #164a4a #246e68 #3c968a #68beaa #a4e2cc #e8fff0'), rope=hexs('#1c1610 #3a2e20 #5c4a34 #80694a #a48a64 #c8ae84 #e8d4ac'),
 kelp=hexs('#0a1c10 #14341c #20502a #34703a #528f4c #7cb064 #b0d088'), rock=hexs('#15161a #26282d #3a3c42 #54565c #72747a #96989c #c0c2c4'), coral=hexs('#240c14 #4a1822 #7a2c34 #a84a48 #cc6e5c #e89c7c #f8ccac'), cloth=hexs('#16060a #300c12 #521820 #74282a #94403a #b46450 #d89878'), teal=hexs('#06141a #0c2630 #143c48 #205864 #347a80 #5aa09c #98ccbc'), dwood=hexs('#0c0807 #1a110d #2a1c14 #3c291c #523a28 #6e5038 #92704e'), bone=hexs('#2a261e #4c4636 #746c54 #9c9276 #c0b698 #dcd4b8 #f4f0dc'))
N={k:i for i,k in enumerate(RAMP)}; PAL=[RAMP[k] for k in RAMP]
def noise(sd,s):
    r=np.random.default_rng(sd); g=r.random((H//s+3,W//s+3)); y,x=np.mgrid[0:H,0:W]/s; i=y.astype(int); j=x.astype(int); fy=y-i; fx=x-j; fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx); return (g[i,j]*(1-fx)+g[i,j+1]*fx)*(1-fy)+(g[i+1,j]*(1-fx)+g[i+1,j+1]*fx)*fy
N3,N7,N20=noise(1,3),noise(2,7),noise(3,20); BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47; BY=np.tile(BAY,(H//4+1,W//4+1))[:H,:W]
class S:
    def __init__(s): s.z=np.full((H,W),-1e9); s.m=np.full((H,W),-1); s.n=np.zeros((H,W,3)); s.add=np.zeros((H,W)); s.o=np.zeros((H,W),int); s.k=0; s.glow=[]
    def ball(s,x,y,z,r,mat,a=0.,sq=1.):
        x0,x1,y0,y1=max(0,int(x-r-1)),min(W,int(x+r+2)),max(0,int(y-r*sq-1)),min(H,int(y+r*sq+2))
        if x0>=x1 or y0>=y1: return
        Y,X=np.mgrid[y0:y1,x0:x1]; dx=(X+.5-x)/r; dy=(Y+.5-y)/(r*sq); d=dx*dx+dy*dy; nz=np.sqrt(np.maximum(0,1-d)); zz=z+nz*r; q=(d<1)&(zz>s.z[y0:y1,x0:x1]); 
        for A,v in ((s.z,zz),(s.m,N[mat]),(s.add,a),(s.o,s.k)): A[y0:y1,x0:x1]=np.where(q,v,A[y0:y1,x0:x1])
        s.n[y0:y1,x0:x1]=np.where(q[...,None],np.dstack([dx,dy,nz]),s.n[y0:y1,x0:x1])
    def tube(s,P,R,z,mat,tex=None,step=.7,new=True):
        if new: s.k+=1
        P=[np.array(p,float) for p in P]; Q=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; n=len(P)-1; Rr=[R[0]]+list(R)+[R[-1]]; L=0
        for i in range(n):
            a,b,c,d=Q[i:i+4]; ln=np.linalg.norm(c-b); k=max(2,int(ln/step))
            for j in range(k):
                t=j/k; p=.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3); r=Rr[i+1]+(Rr[i+2]-Rr[i+1])*(t*t*(3-2*t)); u=(i+t)/n; zz=z if not isinstance(z,(tuple,list)) else z[0]+(z[1]-z[0])*u
                s.ball(p[0],p[1],zz,max(.6,r),mat,tex(u,L) if tex else 0.); L+=step
    def flat(s,f,box,z,mat,tilt=(0,-.25,1),new=True):   # a flat face: f(x,y) -> None or brightness
        if new: s.k+=1
        t=np.array(tilt)/np.linalg.norm(tilt)
        for y in range(max(0,int(box[1])),min(H,int(box[3])+1)):
            for x in range(max(0,int(box[0])),min(W,int(box[2])+1)):
                v=f(x,y)
                if v is None or z<=s.z[y,x]: continue
                mt=mat
                if isinstance(v,tuple): mt,v=v
                s.z[y,x]=z; s.m[y,x]=N[mt]; s.n[y,x]=t; s.add[y,x]=v; s.o[y,x]=s.k
    def rect(s,x0,y0,x1,y1,z,mat,f=None): s.flat(lambda x,y:(f(x,y) if f else 0.),(x0,y0,x1,y1),z,mat)
    def poly(s,P,z,mat,f=None):
        P=[tuple(p) for p in P]
        def ins(x,y):
            c=False; j=len(P)-1; X,Y=x+.5,y+.5
            for i in range(len(P)):
                (a,b),(e,g)=P[i],P[j]
                if (b>Y)!=(g>Y) and X<(e-a)*(Y-b)/(g-b)+a: c=not c
                j=i
            return (f(x,y) if f else 0.) if c else None
        xs=[p[0] for p in P]; ys=[p[1] for p in P]; s.flat(ins,(min(xs),min(ys),max(xs),max(ys)),z,mat)
    def paint(s,bg,sc=lambda n:None):
        Lg=np.array([-.45,-.72,.53]); Lg/=np.linalg.norm(Lg); l=(s.n*Lg).sum(2); rim=np.clip(s.n[...,1],0,1)*np.clip(1-s.n[...,2],0,1)
        v=1.7+l*2.95+rim*.9+s.add+(N3-.5)*1.3+(N7-.5)*.9+BY*.55; out=bg.copy(); m=s.m>=0; ed=np.zeros((H,W),bool); dk=np.zeros((H,W),bool)
        for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)):
            o=np.roll(s.o,(dy,dx),(0,1)); mm=np.roll(m,(dy,dx),(0,1)); zz=np.roll(s.z,(dy,dx),(0,1)); ed|=m&~mm; dk|=m&mm&(o!=s.o)&(zz>s.z+2.5)
        idx=np.clip(np.round(v),0,6).astype(int); 
        pat=(m&(s.m==N['old'])&((N7*.55+N20*.6+(N3-.5)*.25)>.72)); s.m[pat]=N['copper']; idx[pat]=np.clip(idx[pat]-1,0,4)
        for i,p in enumerate(PAL):
            q=m&(s.m==i); out[q]=np.array(p,float)[idx[q]]
        out[ed]*=.28; out[dk]*=.42; 
        y,x=np.mgrid[0:H,0:W]
        for (gx,gy,r,c,k) in s.glow: d=np.hypot(x-gx,y-gy)/r; a=np.clip(1-d,0,1)**2*k; a=np.round(a*9)/9; out+=np.array(c)[None,None]*a[...,None]*(.35+out/255*.9)
        return np.clip(out,0,255)
def sea():
    y,x=np.mgrid[0:H,0:W]; C=np.array(hexs('#02080c #040f15 #07181f #0b232c #10313b #17424c #21565e'),float); v=4.6-y/H*3.6+(N20-.5)*1.6+BY*.9
    for a,w,k in ((120,34,1.0),(290,22,.7),(470,44,1.1)): u=(x-a+y*.42)/w; v+=k*np.clip(1-abs(u),0,1)*np.clip(1-y/H*1.1,0,1)
    out=C[np.clip(np.round(v),0,6).astype(int)]; r=np.random.default_rng(9); top=np.full(W,H+0.)
    for i in range(26):   # the abandoned city far below
        a=int(r.integers(-10,W)); w=int(r.integers(14,46)); h=int(r.integers(16,84)*(.55+.45*math.sin(a/120)**2)); t=H-8-h
        for X in range(max(0,a),min(W,a+w)): top[X]=min(top[X],t+(abs(X-a-w/2)*.8 if i%3==0 else (3 if (X//5)%2 else 0)))
    q=y>top[None,:]; sh=np.array(hexs('#03090d #051017 #081820'),float)[np.clip(np.round(1+(N7-.5)*2+BY),0,2).astype(int)]; out[q]=sh[q]
    for i in range(46):
        X=int(r.integers(4,W-6)); Y=int(r.integers(int(min(top[X]+5,H-6)),H-3)); 
        if Y>top[X]+4 and r.random()<.45: out[Y:Y+3,X:X+2]=(150,108,48)
    for i in range(130): X,Y=int(r.integers(0,W)),int(r.integers(0,H)); out[Y,X]=np.minimum(255,out[Y,X]+r.integers(18,70))
    return out

GR=(70,255,205)
def rune(s,P,z,g=9,k=.55):   # a crack with light in it
    s.k+=1
    for a,b in zip(P,P[1:]):
        n=int(max(abs(b[0]-a[0]),abs(b[1]-a[1]))*1.6)+1
        for i in range(n+1): s.ball(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,z,.72,'glass',3.2)
    for p in P[::2]: s.glow.append((p[0],p[1],g,GR,k))
def coral(s,x,y,z,a,l,r,d,rg,mat='coral'):
    if d==0 or l<2: return
    x2,y2=x+math.cos(a)*l,y+math.sin(a)*l; s.tube([(x,y),((x+x2)/2+rg.normal(0,.8),(y+y2)/2),(x2,y2)],[r,r*.85,r*.75],z,mat,lambda u,L:.7*u)
    for k in ((-1,1) if d>1 else ()): coral(s,x2,y2,z+(k*.5),a+k*rg.uniform(.3,.75),l*rg.uniform(.6,.85),r*.72,d-1,rg,mat)
def anem(s,x,y,z,r):
    s.k+=1; s.ball(x,y,z,r*.6,'coral',-.3)
    for i in range(7): a=-math.pi*(.12+.76*i/6); s.tube([(x,y-1),(x+math.cos(a)*r*1.5,y+math.sin(a)*r*1.5)],[.9,.7],z+1,'glass',lambda u,L:1+u*2)
    s.glow.append((x,y-r,r*4.6,(90,255,225),.5))
def barn(s,pts,z,rg):
    for x,y in pts: s.k+=1; r=rg.uniform(1.2,2.1); s.ball(x,y,z,r,'bone',-1.1); s.ball(x+.2,y-.2,z+r,.6,'iron',-3)
def weed(s,x,y,l,z,rg,dx=-6):
    s.tube([(x,y),(x+dx*.4,y+l*.5),(x+dx,y+l)],[1.5,1.2,.6],z,'kelp',lambda u,L:-.5+(.9 if int(L)%5==0 else 0))
def lamp(s,x,y,z): s.rect(x-3,y-4,x+3,y+4,z,'iron',lambda X,Y:('gold',3.) if abs(X-x)<2.2 and abs(Y-y)<2.6 else .4); s.glow.append((x,y,38,(255,176,80),.5))

def seam(s,P,z,rg,riv=1.):   # where two plates meet: a dark line, a lit lip, rivets beside it
    s.k+=1; L=0; last=-9
    for a,b in zip(P,P[1:]):
        n=int(math.hypot(b[0]-a[0],b[1]-a[1])*1.7)+1
        for i in range(n):
            u=i/n; x,y=a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u; s.ball(x,y,z,.62,'old',-3); s.ball(x+1.1,y+.2,z-.4,.62,'old',1.1); L+=.6
            if riv and L-last>5.2: last=L; s.ball(x+3.2,y,z+.6,1.05,'old',1.7)
def arc(A,x,y,r,b,n=9,a0=-1.35,a1=1.35): return [A(x+b*math.cos(a0+(a1-a0)*i/(n-1)),y+r*math.sin(a0+(a1-a0)*i/(n-1))) for i in range(n)]
def horse4(s,ox,oy,z,ph):
    A=lambda x,y:(ox+x,oy+y); rg=np.random.default_rng(3); w=lambda a:math.sin(ph+a); T=lambda v:(lambda u,L:v)
    # tail end, body, muscles
    s.tube([A(140,0),A(104,3),A(64,6),A(24,10+w(1)),A(-18,14+3*w(.4)),A(-56,5+6*w(0)),A(-86,-9+8*w(-.6))],(29,31,27,21,13.5,8,4.6),z,'old',T(-.25))
    s.k-=0; [s.ball(*A(*p),z+d,r,'old',v) for *p,d,r,v in ((139,3,7,25,.05),(160,8,3,17,.0),(150,20,12,17,-.1),(66,-2,6,24,.05),(112,-6,3,27,.1),(92,14,5,22,-.2))]
    tx,ty=-86,-9+8*w(-.6); c=A(tx,ty)
    for up in (-1,1): s.poly([A(tx+5,ty),A(tx-10,ty+up*16),A(tx-52,ty+up*(44 if up<0 else 34)),A(tx-40,ty+up*24),A(tx-48,ty+up*15),A(tx-32,ty+up*9),A(tx-28,ty+up*2)],z-3,'old',lambda x,y:-.5+(-1.6 if int(math.degrees(math.atan2(y-c[1],x-c[0])))%11<3 else .5))
    # neck: thick and arched
    s.tube([A(140,-12),A(156,-38),A(167,-64),A(176,-84)],(28,21.5,16.5,13),z+3,'old',T(0.)); s.tube([A(120,-26),A(140,-52),A(156,-76),A(170,-94)],(9,8,7,5),z+2,'old',T(.2))
    # head: broad cheek, long straight nose, square muzzle, small gap between the lips
    s.tube([A(180,-91),A(191,-86),A(204,-71),A(216,-55),A(222,-46)],(10.5,11,8.8,8,8),z+9,'old',T(.1)); s.k+=1; s.ball(*A(188,-78),z+12,13.5,'old',.1)
    s.tube([A(190,-70),A(201,-57),A(211,-45),A(214,-40)],(9,6.4,5.6,5.2),z+7,'old',T(-.35)); 
    for i in range(5): x,y=218-3.2*i,-41.5-3.5*i; s.rect(*A(x-1,y-1.4),*A(x+1.2,y+1.6),z+18,'bone',lambda X,Y:-.4)
    s.tube([A(223,-40),A(214,-46),A(203,-60)],[.8]*3,z+19,'iron',T(-3)); s.k+=1; s.ball(*A(224,-50),z+16,2.3,'iron',-3); s.ball(*A(223,-52),z+15,3.4,'old',1.)
    s.k+=1; s.ball(*A(188,-76),z+20,8.4,'old',.5); s.ball(*A(188,-76),z+25.6,2.6,'iron',1.2)   # the hinge of its jaw
    for a in range(8): s.ball(*A(188+7*math.cos(a*.785),-76+7*math.sin(a*.785)),z+27,1.,'old',1.8)
    for (d,l,zz) in ((0,20,10),(-8,18,3)): s.k+=1; [s.ball(*A(177+d-1.5*math.sin(i/11*3)+i*.25,-99-l*i/11+4),z+zz,4.4*math.sin(math.pi*min(1,(i+3)/14.5))**.8+.4,'old',-.1) for i in range(12)]
    ex,ey=A(195,-90); s.k+=1; s.ball(ex,ey,z+22,4.2,'iron',-4); s.ball(ex+.6,ey+.2,z+27,2.2,'glass',3.4); s.tube([A(188,-95),A(195,-96),A(201,-89)],(2,2.6,1.6),z+24,'old',T(.9)); s.glow.append((ex,ey,24,GR,.85))
    s.poly([A(189,-96),A(196,-93),A(219,-61),A(222,-54),A(214,-60),A(198,-80)],z+21,'gold',lambda x,y:-2.0+(1.4 if N7[y,x]>.6 else 0))   # a worn nose plate
    # legs
    def leg(P,R,dz,hoof,t):
        s.tube([A(*p) for p in P[:3]],R[:3],z+dz,'old',T(t)); s.k+=1; s.ball(*A(*P[2]),z+dz+4,R[2]+.9,'old',t+.5); s.ball(*A(*P[2]),z+dz+11,2.2,'iron',1.2)
        s.tube([A(*p) for p in P[2:]],R[2:],z+dz+1,'old',T(t)); fx,fy=P[-1]; s.k+=1; s.ball(*A(fx,fy),z+dz+3,R[-1]+1.3,'old',t+.3); hx,hy=hoof; s.poly([A(fx-5,fy+2),A(fx+5,fy+2),A(hx+9,hy+7),A(hx-7,hy+7)],z+dz+6,'iron',lambda x,y:-.2 if y<oy+hy+4 else -1.4); seam(s,[A(P[1][0]-R[1]+1,P[1][1]-3),A(*P[1]),A(P[1][0]+R[1]-1,P[1][1]+2)],z+dz+R[1]+1,rg)
        s.poly([A(fx-2,fy-9),A(fx-17,fy-6),A(fx-11,fy),A(fx-18,fy+5),A(fx-3,fy+4)],z+dz-1,'copper',lambda x,y:-1.6 if (y+x//4)%3==0 else -.7)
    leg([(132,14),(134,38),(122,58),(106,68),(97,76)],(17,12.5,8.6,5.6,5.2),-14,(91,80),-.7); leg([(148,14),(156,38),(174,54),(172,74),(166,86)],(19,13.5,9.2,5.8,5.4),16,(164,90),0.)
    # plates and rivets
    for x,y,r,b in ((118,1,29,10),(88,4,28.5,10),(58,7,25,9),(28,10,20,8),(2,12.5,16,6),(-22,14+3*w(.4),12,5),(-42,9+4*w(.2),9,4)): seam(s,arc(A,x-6,y,r,b),z+40,rg,1 if x>-30 else 0)
    seam(s,[A(-30,12),A(4,9),A(36,3),A(70,-2),A(104,-5),A(118,-6)],z+42,rg); seam(s,[A(126,-19),A(141,-23),A(157,-15),A(164,0),A(158,17)],z+46,rg)
    for (a,b,c2,d) in ((133,-38,158,-20),(143,-60,172,-44),(156,-80,182,-68)): seam(s,[A(a,b),A((a+c2)/2+3,(b+d)/2-4),A(c2,d)],z+36,rg)
    # cracks with light in them
    rune(s,[A(200,-84),A(203,-77),A(209,-74),A(211,-66)],z+34,8,.45); rune(s,[A(170,-74),A(166,-66),A(170,-58),A(163,-50),A(166,-42)],z+42,8,.45); rune(s,[A(40,-6),A(34,2),A(38,10),A(28,16)],z+44,8,.45); rune(s,[A(166,22),A(158,30),A(163,38)],z+44,7,.4)
    # collar and torn cloth with the city's sign, a bell
    P=[(72,-27),(112,-33),(118,-20),(119,2),(113,14),(109,6),(103,22),(97,12),(91,26),(86,15),(80,20),(76,6),(71,10)]; bx,by=A(95,-7)
    def cl(x,y):
        X,Y=x-bx,y-by
        if (N3[y,x]>.93 and Y>2): return ('iron',-4)
        q=abs(X)<(2 if Y<-8 else 3+max(0,Y+8)*.42 if Y<4 else 9.4) and -11<Y<6.5 or math.hypot(X,Y-8.6)<2
        if q: return ('gold',-.1 if X<1 else -1.1)
        e=y-oy+33+ (x-ox-112)*-.15
        return ('gold',-.9) if e<3 else ('cloth',-.5+(-1.1 if (x-int(ox))%9<2 else 0)+(.5 if (x-int(ox))%9==4 else 0)-max(0,Y)*.03)
    s.poly([A(*p) for p in P],z+48,'cloth',cl)
    s.tube([A(118,-32),A(133,-12),A(142,10),A(138,26)],(4.2,5.4,5.6,4),z+38,'dwood',lambda u,L:.5+(1.3 if L%9<1.6 else 0)); s.tube([A(141,8),A(110,12),A(60,22),A(10,24),A(-30,24)],[1.3]*5,z+46,'iron',lambda u,L:1.4 if int(L/2)%2 else -.8)
    # what has grown on it: weed for a mane, small coral antlers, moss, barnacles
    for i in range(19):
        u=i/18; x,y=175-50*u,-97+66*u; l=22+10*math.sin(i*2.3); s.tube([A(x,y),A(x-l*.4,y-3+3*w(i*.5)),A(x-l*.85,y+8+4*w(i*.5+.8)),A(x-l,y+20+4*w(i*.4))],(2.6,2.2,1.6,.6),z+14-(i%3)*5,'kelp',lambda u2,L:-1.+(.7 if i%4==0 else 0))
    s.tube([A(181,-100),A(188,-94),A(190,-84)],(2.2,1.8,.6),z+26,'kelp',T(-.8)); coral(s,*A(171,-104),z+2,-2.05,9,1.9,4,rg); coral(s,*A(181,-103),z+8,-1.25,8,1.8,3,rg)
    for (x,y) in ((50,-19),(20,-10),(-14,1),(130,-34)): s.k+=1; [s.ball(*A(x+rg.normal(0,6),y+rg.normal(0,1.8)),z+30,rg.uniform(1.4,3),'kelp',-1.1) for _ in range(9)]
    coral(s,*A(34,-14),z+20,-1.7,7,1.7,3,rg); anem(s,*A(10,-7),z+30,2.6); barn(s,[A(x+rg.normal(0,4),y+rg.normal(0,3)) for (x,y) in ((60,24),(60,24),(20,24),(20,24),(150,26),(150,26),(-24,18),(160,-46),(140,-36))],z+44,rg)
    lx,ly=A(150,30); s.tube([(lx-3,ly-9),(lx,ly-3)],[.8,.8],z+50,'iron'); lamp(s,lx,ly+2,z+50)
def wagon4(s,ox,oy):
    A=lambda x,y:(ox+x,oy+y); L=300; zz=40; rg=np.random.default_rng(8); X0,Y0=int(ox),int(oy); T=lambda v:(lambda u,q:v)
    bend=lambda x:8*((x-L/2)/(L/2))**4+3*((x-L/2)/(L/2))**2
    brd=lambda x,y,h=5,ln=41:(-1.8 if (y-Y0)%h==0 else .5 if (y-Y0)%h==1 else 0)+(-1.6 if (x+((y-Y0)//h)*29)%ln==0 else 0)+(-.9 if N7[y,x]>.68 else 0)+((((y-Y0)//h)*37%7)-3)*.16
    upr=lambda x,y:(-1.8 if (x-X0)%5==0 else .3 if (x-X0)%5==1 else 0)+(((x-X0)//5*31%9)-4)*.2-.5+(-.7 if N7[y,x]>.66 else 0)
    holes=[(148,9,8,4.5),(44,13,6,4)]
    def hull(x,y):
        X,Y=x-ox,y-oy; b=bend(X); top=-b; bot=25-b*1.2-(3 if X<14 or X>L-14 else 0)
        if not(0<=X<=L and top<=Y<=bot): return None
        for (a,c,d,e) in holes:
            q=((X-a)/d)**2+((Y-c)/e)**2+(N3[y,x]-.5)*.9
            if q<1: return ('iron',-4)
            if q<1.6: return ('dwood',1.6)
        if (x-X0)%50<4: return ('iron',.0+(2. if (y-Y0)%6==3 and (x-X0)%50 in (1,2) else 0)+(-.8 if N7[y,x]>.6 else 0))
        if Y<top+2: return ('dwood',1.9)
        if 5<Y+b*.9<8: return ('rust',.2 if (x-X0)%12<6 else -.9)   # a carved band
        return ('dwood',.5+brd(x,y+int(b)))
    s.flat(hull,(ox,oy-14,ox+L,oy+28),zz,'dwood'); s.tube([A(8,25-bend(8)),A(60,28),A(150,29),A(240,28),A(292,24-bend(292))],[2.6,3,3,3,2.6],zz-1,'dwood',T(.2))
    def fin(P,c,z): s.poly([A(*p) for p in P],z,'fin',lambda x,y:(-1.8 if int(math.degrees(math.atan2(y-A(*c)[1],x-A(*c)[0])))%12<3 else -.5)+(-3 if N3[y,x]>.9 else 0))
    fin([(4,4),(-16,-20),(-36,-38),(-29,-18),(-41,-11),(-30,2),(-39,17),(-27,19),(-31,38),(-12,28),(4,18)],(8,10),zz-3); s.tube([A(6,9),A(-14,-10),A(-35,-36)],[2.4,1.8,1],zz+1,'dwood',T(.8)); s.tube([A(6,12),A(-14,18),A(-30,36)],[2.4,1.8,1],zz+1,'dwood',T(.8))
    fin([(196,18),(222,22),(206,44),(197,62),(188,55),(177,66),(175,51),(164,53),(176,34)],(206,14),zz+17); s.tube([A(208,18),A(196,38),A(179,62)],[2.8,2,1],zz+20,'dwood',T(.8)); s.tube([A(214,20),A(206,36),A(198,58)],[2.6,1.8,1],zz+20,'dwood',T(.8))
    # ---- the room
    rx0,rx1,ry=60,216,-56; ob=(134,-45,188,-7)
    def room(x,y):
        X,Y=x-ox,y-oy
        if not(rx0<=X<=rx1 and ry<=Y<=-1): return None
        e=min(X-ob[0],ob[2]-X,Y-ob[1],ob[3]+7-Y)+(N3[y,x]-.5)*7
        if e>0: return None
        if e>-1.6: return ('dwood',2.)
        if X-rx0<4 or rx1-X<4 or abs(X-129)<2.2: return ('dwood',1.5+(-1.2 if (y-Y0)%9==0 else 0))
        if -52<Y<-49 or -4<Y: return ('dwood',1.3+(-2 if (x-X0)%8==0 else 0))
        if 68<=X<=122 and -42<=Y<=-19:   # the shop window: shelves with goods, warm light
            if X<70 or X>120 or Y<-40 or abs(Y+30)<1.1 or Y>-21: return ('dwood',1.8)
            c=int(X-70)//5; h=5+(c*7%4); up=(-30-Y) if Y<-30 else (-21-Y); kk=('glass','rust','bone','copper','cloth','gold')[(c*5+(3 if Y<-30 else 0))%6]
            if up<h and (X-70)%5>.9 and not (up>h-2.4 and ((X-70)%5<2 or (X-70)%5>4)): return (kk,-.1+((X-70)%5<2.4)*1.)
            return ('gold',-1.5-(Y+30)*0+N7[y,x])
        if math.hypot(X-202,Y+38)<6.6: return ('copper',.5) if math.hypot(X-202,Y+38)>4.7 else (('iron',.4) if abs(X-202)<.8 or abs(Y+38)<.8 else ('gold',1.2))
        if abs(X-202)<7.6 and Y>-27: return ('iron',.3) if Y<-25.4 or abs(X-202)>6 else (('gold',1.) if math.hypot(X-206,Y+12)<1.3 else ('dwood',.6+(-1.6 if (x-X0)%4==0 else 0)))
        if N7[y,x]>.875: return ('iron',-4)
        return ('dwood',upr(x,y))
    s.flat(room,(ox+rx0,oy+ry,ox+rx1,oy),zz-1,'dwood'); s.rect(ox+129,oy-52,ox+192,oy-1,zz-30,'dwood',lambda x,y:-1.8+(-.6 if (x-X0)%5==0 else 0)); s.glow.append((*A(95,-30),44,(255,176,80),.42)); s.glow.append((*A(202,-38),16,(255,176,80),.4))
    # the counter, folded out, with things for sale; the striped awning over it
    s.poly([A(64,-18),A(126,-18),A(129,-13),A(61,-13)],zz+8,'dwood',lambda x,y:2.2 if y<oy-16.5 else .8); [s.tube([A(x,-13),A(x-3,-4)],[1,1],zz+6,'iron') for x in (68,122)]
    for (x,m,r) in ((72,'rust',3),(80,'glass',2.4),(87,'gold',2.2),(97,'copper',3.2),(106,'bone',2.6),(116,'cloth',3)): s.k+=1; s.ball(*A(x,-18-r*.8),zz+10,r,m,0); s.ball(*A(x,-19-r*1.9),zz+10,r*.45,m,.6)
    s.poly([A(62,-50),A(128,-50),A(136,-37),A(131,-34),A(126,-37),A(121,-33),A(115,-37),A(110,-34),A(104,-37),A(96,-34),A(90,-37),A(84,-32),A(78,-37),A(72,-34),A(66,-37),A(56,-35)],zz+12,'cloth',lambda x,y:(('teal',.4) if ((x-ox-95)*(1-(y-oy+50)*.012)+200)//9%2 else ('bone',-1.0)) if N3[y,x]<.93 else ('iron',-4),); [s.tube([A(a,-49),A(b,-36)],[.9,.9],zz+11,'dwood',T(1)) for a,b in ((63,57),(127,135))]
    # the secret box
    b=(138,-42,184,-4); cr=set(); r=np.random.default_rng(12)
    for (x,y,d) in ((146,-38,.5),(165,-33,-.6),(176,-23,.4),(152,-21,.8)):
        X,Y=float(x),float(y)
        for i in range(18): cr.add((int(X),int(Y))); X+=d+r.normal(0,.8); Y+=.9 if i%2 else r.normal(.3,.4)
    def box(x,y):
        X,Y=int(x-ox),int(y-oy); e=min(X-b[0],b[2]-X,Y-b[1],b[3]-Y)
        if (X,Y) in cr and e>3: return ('gold',4.)
        if any((X+i,Y+j) in cr for i,j in ((1,0),(-1,0),(0,1))) and e>3: return ('rust',1.8)
        if e<4: return ('iron',.8 if e in (0,3) else (1.8 if (X+Y)%8==0 else -.3))
        return ('rust' if N7[y,x]>.66 else 'iron',-1.4)
    s.rect(ox+b[0],oy+b[1],ox+b[2],oy+b[3],zz-12,'iron',box)
    for (x,y,R) in ((154,-27,54),(172,-21,38)): s.glow.append((*A(x,y),R,(255,140,50),.36))
    def chain(P,z,m='iron'):
        P=[np.array(A(*p),float) for p in P]
        for p,q in zip(P,P[1:]):
            n=int(np.linalg.norm(q-p)/2.8)
            for i in range(n+1): c=p+(q-p)*i/max(1,n); s.k+=1; s.ball(c[0],c[1],z,1.6 if i%2 else 1.05,m,1.1 if i%2 else -.2)
    chain([(132,-3),(148,-31),(161,-24),(174,-37),(190,-3)],zz-2); chain([(135,-41),(152,-17),(161,-24),(178,-13),(189,-41)],zz-2); s.rect(*A(157,-28),*A(165,-19),zz,'gold',lambda x,y:-5 if abs(x-ox-161)<1.2 and -25<y-oy<-21 else -.5)
    # ---- the open roof
    s.flat(lambda x,y:(None if not(52<=x-ox<=226 and -61<=y-oy<=-56) else (2.3 if y-oy<-59.5 else -1.4 if (x-X0)%6==0 else .5)),(ox+52,oy-61,ox+226,oy-56),zz+4,'dwood'); [s.k.__add__(0) or s.rect(*A(x,-56),*A(x+4,-52),zz+5,'dwood',lambda X,Y:1.2 if Y<oy-54 else -.4) for x in range(56,224,14)]
    for i,x in enumerate(range(56,224,14)):
        if i in (5,): continue
        t=rg.normal(0,1.4); s.tube([A(x,-61),A(x+t,-72)],[1.4,1.2],zz+3,'dwood',T(1.)); s.k+=1; s.ball(*A(x+t,-73),zz+3,1.8,'copper',0)
    s.tube([A(56,-71),A(88,-69),A(112,-71)],[.9]*3,zz+3,'rope'); s.tube([A(140,-71),A(180,-68),A(224,-72)],[.9]*3,zz+3,'rope')
    s.tube([A(104,-71),A(88,-74),A(66,-79)],[5.6,5,4.2],zz+7,'iron',lambda u,q:-.6+(1.5 if (q%12)<2 else 0)); s.tube([A(66,-79),A(63,-79.8)],[5.2,5.2],zz+8,'rust'); s.k+=1; s.ball(*A(93,-66),zz+10,5.4,'dwood',.8); s.ball(*A(93,-66),zz+15,2,'iron',1)
    s.tube([A(198,-61),A(198,-78)],[3.6,2.6],zz+7,'iron'); s.tube([A(186,-77),A(204,-82),A(218,-86)],[3.2,2.8,2],zz+9,'iron',lambda u,q:.8 if int(q/5)%2 else -.3); s.tube([A(218,-86),A(242,-93)],[1.1,1],zz+9,'dwood',T(2)); s.poly([A(240,-97),A(253,-97),A(243,-89),A(244,-93)],zz+10,'iron',lambda x,y:1.8); [s.tube([A(180+k*1.8,-75),A(180+k*1.8,-64)],[1.1,1.1],zz+10,'rope',lambda u,q:-.8 if int(q/1.5)%2 else .5) for k in range(5)]
    # rolled carpets, a chest, a chimney with bubbles, a fish for a weather vane
    for i,(m,x) in enumerate((('cloth',124),('teal',131),('rust',127))): s.tube([A(x-9,-64-(5 if i==2 else 0)),A(x+13,-64.5-(5 if i==2 else 0))],[3,3],zz+6,m,lambda u,q:-.1+(1.3 if q%6<1 else 0)); s.k+=1; s.ball(*A(x+14,-64.5-(5 if i==2 else 0)),zz+9,2.4,m,-1.4)
    s.rect(*A(154,-71),*A(172,-61),zz+6,'dwood',lambda x,y:('iron',.6) if (x-X0-154)%8<2 or y<oy-69.6 else (('gold',.8) if abs(x-ox-163)<1.6 and -67<y-oy<-64 else 1.)); s.tube([A(154,-71),A(163,-74),A(172,-71)],[2,2.6,2],zz+5,'dwood',T(1.3))
    s.tube([A(146,-60),A(146,-86)],[2.8,2.6],zz+1,'iron',lambda u,q:-.3+(1.3 if q%9<1.4 else 0)); s.poly([A(141,-87),A(151,-87),A(146,-93)],zz+2,'iron',lambda x,y:.6)
    for i in range(9): s.k+=1; s.ball(*A(146-i*2.2-(i*i)*.35,-96-i*5.2),zz,1.2+(i%3)*.7,'glass',-.4)
    s.tube([A(222,-61),A(222,-104)],[1.3,.8],zz+2,'iron'); s.poly([A(212,-103),A(218,-107),A(227,-107),A(233,-103),A(227,-99),A(218,-99),A(212,-95),A(214,-101)],zz+3,'gold',lambda x,y:-.8)
    # flags on a line and lanterns, from the vane to the stern post
    s.tube([A(12,-9),A(9,-60),A(12,-96)],[2.2,1.8,1.3],zz-5,'dwood',T(1.2)); 
    line=lambda u:(12+210*u,-94-7*u+34*u*(1-u)*1.25)
    s.tube([A(*line(i/10)) for i in range(11)],[.6]*11,zz-7,'rope')
    for i in range(1,16): u=i/16; x,y=line(u); m=('cloth','teal','bone','rust')[i%4]; (lamp(s,*A(x,y+6),zz-6) if i in (4,8,12) else s.poly([A(x-3.6,y),A(x+3.6,y),A(x+.6,y+8.5)],zz-8,m,lambda X,Y:-.8))
    # ---- stern: a small crane, crates under a net, sacks, a barrel, a cage
    s.tube([A(12,-88),A(-12,-78),A(-20,-74)],[1.8,1.6,1.4],zz-4,'dwood',T(1.2)); s.tube([A(10,-66),A(-8,-79)],[1.2,1.2],zz-5,'dwood',T(.8)); s.tube([A(-19,-73),A(-19,-52)],[.6,.6],zz-4,'rope'); s.tube([A(-19,-52),A(-17,-47),A(-20,-45),A(-22,-48)],[.9]*4,zz-3,'iron',T(1.))
    for (x,y,w2,h) in ((20,-20,17,15),(38,-18,16,14),(24,-34,15,14),(40,-30,12,12)):
        q=bend(x)*.5; s.rect(*A(x,y-q),*A(x+w2,y+h-q),zz-2,'dwood',lambda X,Y,x=x,y=y-q,w2=w2,h=h:(1.7 if min(X-ox-x,ox+x+w2-X,Y-oy-y,oy+y+h-Y)<2 else (.9 if abs((X-ox-x)/w2-(Y-oy-y)/h)<.1 else -.3+(-1 if int(Y-Y0)%4==0 else 0))))
    for i in range(6): s.tube([A(18+i*7,-3),A(25+i*4,-22),A(27+i*4.4,-37)],[.55]*3,zz+3,'rope',T(-.2))
    for i in range(4): s.tube([A(18+i,-8-i*8),A(38,-7-i*8.4),A(56-i,-8-i*8)],[.55]*3,zz+3,'rope',T(-.2))
    s.k+=1; s.ball(*A(8,-13),zz+2,6.4,'rope',-.6); s.ball(*A(8,-19),zz+2,2,'rope',.2); s.tube([A(228,-19),A(228,-4)],[6,6.4],zz-3,'dwood',lambda u,q:.5+(1.5 if q%5<1 else 0))
    # ---- driver's place under a little roof
    s.poly([A(254,-6),A(254,-19),A(272,-20),A(277,-10)],zz-2,'dwood',lambda x,y:-1. if (x-X0)%5==0 else .9); s.poly([A(249,-6),A(244,-37),A(249,-38),A(255,-19),A(257,-6)],zz-3,'dwood',lambda x,y:1.4 if (y//4)%2 else .3)
    for x in (243,285): s.tube([A(x,-8-bend(x)*.6),A(x+1,-62)],[1.5,1.3],zz-6,'dwood',T(1.2))
    s.poly([A(236,-58),A(243,-69),A(284,-70),A(293,-58),A(288,-54),A(281,-58),A(274,-54),A(267,-58),A(260,-54),A(253,-58),A(246,-54)],zz-4,'cloth',lambda x,y:('teal',.3) if int(x-ox)//7%2 else ('bone',-1.1)); lamp(s,*A(290,-46),zz+2); s.tube([A(290,-57),A(290,-50)],[.6,.6],zz+2,'iron')
    hx,hy=A(264,-28); s.k+=1; s.ball(hx,hy,zz+4,7.6,'rock',-.2); s.ball(hx-4,hy+5,zz+4,4.2,'rock',-.5); s.ball(hx+4,hy+5,zz+5,4.2,'rock',-.3); s.k+=1; s.ball(hx+1,hy-6,zz+8,6.2,'gold',-.6); s.k+=1; s.ball(hx+4,hy-6,zz+12,3.4,'glass',.5); s.tube([(hx+3,hy+1),(hx+10,hy)],[2.1,1.7],zz+12,'rock')
    # rope ladder; pots, pans, a cage and a net of fish hang along the side; the merchant's sign
    for d in (0,7): s.tube([A(219+d,-60),A(219+d,-30),A(219+d,-3)],[.9]*3,zz+6,'rope',T(.6))
    for i in range(9): s.tube([A(219,-55+i*6),A(226,-55+i*6)],[.8,.8],zz+6,'rope',T(.2))
    for (x,l,m,r) in ((66,7,'iron',3.4),(76,10,'rust',2.8),(88,7,'copper',3.2),(100,11,'iron',2.6),(112,8,'gold',2.4),(198,9,'copper',3),(236,8,'iron',3)):
        y=27-bend(x); s.tube([A(x,y-6),A(x,y+l-3)],[.6,.6],zz+8,'rope'); s.k+=1; s.ball(*A(x,y+l),zz+9,r,m,-.2); s.ball(*A(x-.6,y+l-.8),zz+11,r*.45,m,1)
    x,y=258,24-bend(258); s.tube([A(x,y),A(x,y+8)],[.7,.7],zz+8,'iron'); s.rect(*A(x-8,y+8),*A(x+8,y+24),zz+6,'iron',lambda X,Y:.8 if (X-int(ox+x-8))%4==0 or Y<oy+y+10 or Y>oy+y+22 else ('iron',-4)); s.k+=1; s.ball(*A(x,y+19),zz+4,3.4,'glass',0.); s.glow.append((*A(x,y+18),20,(90,255,225),.5))
    x,y=30,24-bend(30); s.tube([A(x,y),A(x,y+7)],[.7,.7],zz+8,'rope'); s.k+=1; [s.ball(*A(x+rg.normal(0,3),y+14+rg.normal(0,4)),zz+7,2.3,'glass' if i%2 else 'bone',-.8) for i in range(9)]; [s.tube([A(x+a,y+7),A(x+a*2.6,y+15),A(x+a*.6,y+23)],[.5]*3,zz+10,'rope') for a in (-3,0,3)]
    s.tube([A(194,-50),A(194,-46)],[.6]*2,zz+9,'iron'); s.tube([A(228,-52),A(243,-52)],[1.2,1],zz+1,'iron'); s.rect(*A(229,-49),*A(242,-37),zz+2,'dwood',lambda X,Y:('gold',.8) if math.hypot(X-ox-235.5,Y-oy+43)<4 else (2. if min(X-ox-229,ox+242-X,Y-oy+49,oy-37-Y)<1.5 else .4))
    s.tube([A(248,-90),A(248,-62)] if False else [A(2,-8),A(2,-20)],[1.2,1.],zz+2,'iron')
    # coral, weed, barnacles
    for (x,y,a,l,r2) in ((56,-61,-1.9,8,2),(224,-60,-1.2,7,1.8),(-1,-10,-2.2,8,2),(299,-12,-.9,9,2.1),(130,-3,-1.6,6,1.6),(246,-6,-1.5,6,1.6),(62,-3,-1.8,6,1.6)): coral(s,*A(x,y),zz+8,a,l,r2,4,rg,'coral' if rg.random()<.6 else 'bone')
    for i in range(30): x=rg.uniform(4,296); weed(s,*A(x,rg.uniform(16,25)-bend(x)),rg.uniform(8,24),zz+7,rg,-3-rg.uniform(0,6))
    for i in range(12): weed(s,*A(rg.uniform(132,216),-56),rg.uniform(6,15),zz+6,rg,-2)
    barn(s,[A(x,rg.uniform(10,22)-bend(x)) for x in rg.uniform(6,294,40)],zz+3,rg)
    for (x,y) in ((18,6),(118,13),(280,6)): anem(s,*A(x,y-bend(x)*.5),zz+14,2.8)
def scene4():
    s=S(); wagon4(s,56,178); horse4(s,468,150,60,0.)
    for (a,b,z) in (((354,178),(576,172),112),((354,172),(546,150),20)): s.tube([a,((a[0]+b[0])/2,(a[1]+b[1])/2+7),b],[2.6,2.4,2],z,'dwood',lambda u,L:1.4 if int(L/11)%3==0 else .6)
    for (b,z) in (((682,108),104),): s.tube([(330,150),(470,128),(620,112),b],[.8]*4,z,'rope',lambda u,L:.5)
    im=s.paint(sea()); r=np.random.default_rng(3)
    for i in range(60): x,y,q=int(r.integers(10,W-10)),int(r.integers(8,H-50)),int(r.integers(1,3)); im[y:y+q,x:x+q]=np.minimum(255,im[y:y+q,x:x+q]+55)
    return Image.fromarray(im.astype(np.uint8))
if __name__=='__main__': scene4().resize((W*3,H*3),0).save('/tmp/wagon4.png')
