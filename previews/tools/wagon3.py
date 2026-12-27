# © 2026 Isaac Flake. All Rights Reserved.
# sketch of the beast wagon, second version: round shapes as rows of balls, lit from the top left, then put into a few flat colours (pixels as fine as the hero's)
import numpy as np, math, sys
from PIL import Image
W,H=620,286; rng=np.random.default_rng(4)
hexs=lambda s:[tuple(int(h[i:i+2],16) for i in (1,3,5)) for h in s.split()]
RAMP=dict(

 hide=hexs('#0a1418 #12242a #1c363c #2a4c50 #3d6666 #5a8580 #86a99c'), belly=hexs('#1c2a2a #2e4442 #48625a #6a8574 #92a88e #b8c8a8 #dce4c4'),
 copper=hexs('#0c1f1c #173a34 #25584c #3a7a66 #5a9c80 #86bf9c #c0e4c0'), old=hexs('#07090a #101516 #1a2322 #273330 #394943 #52685c #78907a'), gold=hexs('#2c1a08 #5a3610 #8c5c1c #c08a30 #e6b850 #ffe08c #fff6c8'),
 fin=hexs('#0c1c26 #14323e #1f4c58 #2f6c74 #4a9090 #74b4a8 #a8d8c4'), wood=hexs('#140c08 #2a1a10 #442c1a #624226 #845c36 #a87c4c #cca06a'),
 iron=hexs('#0a0d10 #181e23 #2a333a #414d55 #5e6c74 #84939a #b4c2c6'), rust=hexs('#1c0c06 #3a1a0c #5c2c14 #82421e #a85e2c #c88044 #e6a868'),
 glass=hexs('#0c2a2c #164a4a #246e68 #3c968a #68beaa #a4e2cc #e8fff0'), rope=hexs('#1c1610 #3a2e20 #5c4a34 #80694a #a48a64 #c8ae84 #e8d4ac'),
 kelp=hexs('#0a1c10 #14341c #20502a #34703a #528f4c #7cb064 #b0d088'), rock=hexs('#15161a #26282d #3a3c42 #54565c #72747a #96989c #c0c2c4'), coral=hexs('#240c14 #4a1822 #7a2c34 #a84a48 #cc6e5c #e89c7c #f8ccac'), cloth=hexs('#1c0608 #3c0e12 #621a1c #8a2a28 #b04438 #d06a50 #eca080'), bone=hexs('#2a261e #4c4636 #746c54 #9c9276 #c0b698 #dcd4b8 #f4f0dc'))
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
def horse2(s,ox,oy,z,ph,sc,sd,wide=1.):
    A=lambda x,y:(ox+x*sc,oy+y*sc); w=lambda a:math.sin(ph+a); rg=np.random.default_rng(sd)
    plate=lambda u,L:-.55+(1.5 if (L%15)>13.6 and rg.random()<.5 else 0)+(-.7 if rg.random()<.03 else 0)+(-1.7 if (L%15)<1 else 0)+(.5 if (L%15)<2 and (L%15)>=1 else 0)
    R=lambda *q:[r*sc for r in q]
    s.tube([A(112,4),A(84,-2),A(48,0),A(14,6+2*w(1)),A(-24,12+5*w(.4)),A(-62,6+8*w(0)),A(-98,-6+10*w(-.6))],R(18,25,23,20,14,8.5,4.4),z,'old',plate)
    tx,ty=-98,-6+10*w(-.6)
    for up in (-1,1):
        P=[A(tx+4,ty),A(tx-14,ty+up*17),A(tx-60,ty+up*(44 if up<0 else 32)),A(tx-46,ty+up*22),A(tx-52,ty+up*15),A(tx-36,ty+up*9),A(tx-32,ty+up*2)]; c=A(tx,ty); s.poly(P,z-3,'old',lambda x,y,c=c:(-.8+(-1.4 if int(math.degrees(math.atan2(y-c[1],x-c[0])))%11<4 else .5)))
    P=[A(70,-20),A(54,-48),A(42,-34),A(31,-50),A(17,-30),A(4,-36),A(-10,-8)]; s.poly(P,z-2,'old',lambda x,y:-1.5 if (x+y//3)%5<2 else -.3)
    for (hx,hy,kx,ky,fx,fy,dz) in ((102,14,130,30+3*w(2),124,58+4*w(2),14),(92,14,98,42+3*w(3.4),74,60+5*w(3.4),-12)):
        s.tube([A(hx,hy),A((hx+kx)/2+3,(hy+ky)/2),A(kx,ky)],R(12,9,6.4),z+dz,'old',lambda u,L:-1.1); s.k+=1; s.ball(*A(kx,ky),z+dz+5,5.4*sc,'iron',.2); s.tube([A(kx,ky),A((kx+fx)/2+1,(ky+fy)/2),A(fx,fy)],R(5,3.6,4),z+dz,'old',lambda u,L:-1.1); s.tube([A(fx,fy),A(fx-3,fy+6)],R(5,7),z+dz+1,'iron')
        s.poly([A(fx+1,fy-10),A(fx-24,fy-5),A(fx-15,fy+2),A(fx-26,fy+9),A(fx-3,fy+5)],z+dz-1,'old',lambda x,y:-1.6 if (y+x//4)%3==0 else -.4)
    s.tube([A(104,-4),A(124,-26),A(136,-48),A(142,-64)],R(23,18,14,11.5),z+2,'old',plate)
    # the head: jaws far too wide
    j=wide; s.tube([A(139,-68),A(150,-68),A(164,-64-2*j),A(177,-57-5*j),A(184,-52-6*j)],R(12.4,12.4,9.6,8.8,8.2),z+4,'old',lambda u,L:-.8)
    s.poly([A(144,-62),A(182,-50-5*j),A(171,-36+8*j),A(150,-46)],z+2,'iron',lambda x,y:-4); s.glow.append((*A(158,-50),17*sc,GR,.55))
    s.k+=1; s.ball(*A(145,-58),z+7,11*sc,'old',-.9); s.tube([A(145,-54),A(151,-43),A(160,-34+4*j),A(169,-30+7*j)],R(9.4,7.4,6.2,5.8),z+5,'old',lambda u,L:-1.)
    for i in range(6): u=i/5; a=A(154+27*u,-59-3*u-3*j*u); s.tube([a,(a[0]-.6,a[1]+(6.4-2*u+(2.5 if i==5 else 0))*sc)],R(2.0,.6),z+9,'bone',lambda u2,L:.2); b=A(151+18*u,-45+11*u+5*j*u); s.tube([b,(b[0]+1,b[1]-(5.6-u)*sc)],R(1.9,.6),z+9,'bone',lambda u2,L:0.)
    s.k+=1; s.ball(*A(183,-56-6*j),z+13,1.6*sc,'iron',-3); s.tube([A(137,-77),A(133,-88),A(138,-99)],R(4.6,3.8,.8),z+6,'old',lambda u,L:-.8); s.tube([A(144,-78),A(142,-88),A(147,-97)],R(3.8,3,.8),z+2,'old',lambda u,L:-1.4)
    ex,ey=A(154,-70); s.k+=1; s.ball(ex,ey,z+16,4.4*sc,'iron',-4); s.ball(ex+.4,ey,z+20,2.5*sc,'glass',4); s.glow+= [(ex,ey,20*sc+6,GR,.95)]
    # light in the cracks of its face, neck and body
    rune(s,[A(160,-73),A(164,-67),A(170,-66),A(174,-60)],z+18); rune(s,[A(148,-80),A(150,-75),A(146,-70),A(149,-63),A(145,-57)],z+18); rune(s,[A(133,-60),A(137,-52),A(130,-44),A(135,-35),A(127,-27),A(130,-18)],z+20); rune(s,[A(118,-14),A(109,-5),A(113,4),A(104,12)],z+27)
    rune(s,[A(26,-6),A(18,0),A(21,8),A(10,12),A(2,8)],z+25); rune(s,[A(-16,6+4*w(.5)),A(-26,12+5*w(.4)),A(-38,8+6*w(.3)),A(-48,10+7*w(.1))],z+20)
    # a piece of its side is gone: ribs and a chain inside
    hole=[A(84,-16),A(70,-19),A(58,-13),A(50,-15),A(44,-3),A(48,8),A(60,12),A(72,8),A(82,11),A(90,0)]; s.poly(hole,z+25.5*sc,'iron',lambda x,y:-4)
    for i in range(4): x=53+i*9.5; s.tube([A(x,-15),A(x-3.4,-3),A(x-1,9)],R(2.0,2.2,1.6),z+27*sc,'bone' if i%2 else 'rust',lambda u,L:-.7)
    for i in range(9): u=i/8; s.k+=1; s.ball(*A(50+34*u,-6+9*math.sin(u*3.1)-1),z+31*sc,1.9*sc,'iron',.9 if i%2 else -.3)
    s.glow.append((*A(66,-2),20*sc,GR,.4))
    # what has grown on it
    for (x,y,a,l) in ((143,-78,-1.95,15),(149,-77,-1.35,13)): coral(s,*A(x,y),z+3,a,l*sc,2.5*sc,4,rg)
    for i in range(17):
        u=i/16; bx,by=134-36*u,-76+64*u; l=30+13*math.sin(i*2.1+sd); s.tube([A(bx,by),A(bx-l*.4,by-5+4*w(i*.5)),A(bx-l*.9,by+8+6*w(i*.5+.8)),A(bx-l*1.1,by+20+5*w(i*.4))],R(3.2,2.6,1.8,.7),z+5-(i%3)*3,'kelp',lambda u2,L:-.6+(.8 if i%4==0 else 0))
    for (x,y) in ((62,-24),(36,-20),(2,-10),(-30,2+5*w(.4)),(98,-24)): s.k+=1; [s.ball(*A(x+rg.normal(0,7),y+rg.normal(0,2.4)),z+18*sc,rg.uniform(2,4.4)*sc,'kelp',-.9) for _ in range(9)]
    for (x,y) in ((22,-19),(90,-24)): coral(s,*A(x,y),z+6,-1.6,9*sc,2.2*sc,3,rg)
    anem(s,*A(48,-22),z+22,3.0*sc+.6); anem(s,*A(106,-22),z+24,3.4*sc+.6); anem(s,*A(-8,-6),z+18,3*sc+.6)
    barn(s,[A(x+rg.normal(0,5),y+rg.normal(0,4)) for (x,y) in ((34,10),(34,10),(-4,16),(-4,16),(98,8),(98,8),(98,8),(150,-60),(118,-30),(118,-30),(14,18),(-40,14))],z+27*sc,rg)
    # harness of chain
    for P in ([(116,-12),(96,8),(60,20),(20,16),(-14,8)],):
        for a,b in zip(P,P[1:]):
            n=int(math.hypot(b[0]-a[0],b[1]-a[1])*sc/2.7)
            for i in range(n): u=i/n; s.k+=1; s.ball(*A(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u),z+29*sc,1.5 if i%2 else 1.0,'iron',1. if i%2 else -.4)
    lx,ly=A(134,12); s.tube([(lx-2,ly-8),(lx,ly-3)],[.8,.8],z+30,'iron'); s.rect(lx-3,ly-3,lx+3,ly+5,z+30,'iron',lambda x,y:('gold',3.) if abs(x-lx)<2.2 and ly-1<y<ly+3.5 else .3); s.glow.append((lx,ly+1,44*sc,(255,176,80),.5))
def lamp(s,x,y,z): s.rect(x-3,y-4,x+3,y+4,z,'iron',lambda X,Y:('gold',3.) if abs(X-x)<2.2 and abs(Y-y)<2.6 else .4); s.glow.append((x,y,38,(255,176,80),.5))
def wagon2(s,ox,oy):
    A=lambda x,y:(ox+x,oy+y); L=300; zz=40; rg=np.random.default_rng(8); X0,Y0=int(ox),int(oy)
    def brd(x,y,h=6,ln=43): r=(y-Y0)//h; a=(-1.7 if (y-Y0)%h==0 else .5 if (y-Y0)%h==1 else 0); return a+(-1.6 if (x+r*29)%ln==0 else 0)+(-1.0 if N7[y,x]>.68 else 0)+((r*37%7)-3)*.13-.35
    upr=lambda x,y:(-1.7 if (x-X0)%5==0 else 0)+(((x-X0)//5*31%9)-4)*.17-1.15+(-.7 if N7[y,x]>.66 else 0)
    bend=lambda x:7*((x-L/2)/(L/2))**4+3*((x-L/2)/(L/2))**2
    # underneath: three old air tanks of the city, tied on with chain, and glass floats in nets
    for (x,w) in ():
        s.tube([A(x-w*.02,31),A(x+w*.5,32.5),A(x+w,31)],[10.5,11.5,10.5],zz-4,'copper',lambda u,L2:-.7+(-1.7 if L2%17<1 else .8 if L2%17<2 else 0)+(1.3 if int(L2)%4==0 and L2%17>14 else 0)); s.k+=1; s.ball(*A(x-1,31),zz-3,10.3,'copper',-.9); s.ball(*A(x+w+1,31),zz-3,10.3,'copper',-.5)
        for q in (.24,.76): s.tube([A(x+w*q,19),A(x+w*q+1.2,31),A(x+w*q,43)],[1.3,1.3,1.3],zz+9,'iron',lambda u,L2:.8 if int(L2/1.6)%2 else -.8)
        s.k+=1; [s.ball(*A(x+rg.uniform(0,w),40+rg.normal(0,1.5)),zz+7,rg.uniform(1.4,3),'kelp',-.9) for _ in range(14)]
    for i,x in enumerate((16,50,86,122,160,226,262,290)):
        r=8+(i*5%3)*1.4; c=A(x,33+(i*7%3)*2.5); s.tube([A(x-3,16),(c[0]-1,c[1]-r)],[.7,.7],zz+3,'rope'); s.tube([A(x+4,16),(c[0]+1,c[1]-r)],[.7,.7],zz+3,'rope'); s.k+=1; s.ball(*c,zz+2,r,'glass',.2); s.glow.append((*c,20,(60,190,170),.35))
        for a in (-1,0,1): s.tube([(c[0]-r*.7+a*4,c[1]-r*.8),(c[0]+a*3,c[1]),(c[0]+r*.7+a*4,c[1]+r*.8)],[.5]*3,zz+r+1,'rope'); s.tube([(c[0]+r*.7+a*4,c[1]-r*.8),(c[0]+a*3,c[1]),(c[0]-r*.7+a*4,c[1]+r*.8)],[.5]*3,zz+r+1,'rope')
    # hull: old boards, iron bands, holes
    holes=[(150,8,8,5),(52,12,6,4),(250,6,5,3)]
    def hull(x,y):
        X,Y=x-ox,y-oy; top=-bend(X); bot=22-bend(X)*1.1
        if not(0<=X<=L and top<=Y<=bot): return None
        for (a,b,c,d) in holes:
            q=((X-a)/c)**2+((Y-b)/d)**2+(N3[y,x]-.5)*.9
            if q<1: return ('iron',-4)
            if q<1.5: return ('wood',1.2)
        if (x-X0)%50<4: return ('iron',.1+(1.8 if (y-Y0)%6==3 and (x-X0)%50 in (1,2) else 0)+(-.8 if N7[y,x]>.6 else 0))
        return ('wood',brd(x,y+int(bend(X)))+(1.7 if Y<top+1.6 else 0))
    s.flat(hull,(ox,oy-14,ox+L,oy+24),zz,'wood')
    # fins that steer it: a great one at the stern, one at the side
    def fin(P,c,z,mat='fin'): s.poly([A(*p) for p in P],z,mat,lambda x,y:(-1.7 if int(math.degrees(math.atan2(y-A(*c)[1],x-A(*c)[0])))%12<3 else -.1)+(-3 if N3[y,x]>.9 else 0))
    fin([(4,2),(-16,-20),(-34,-34),(-28,-16),(-38,-10),(-28,2),(-36,16),(-26,18),(-30,34),(-12,26),(4,16)],(8,8),zz-3); s.tube([A(6,8),A(-14,-10),A(-33,-32)],[2.2,1.7,1],zz+1,'wood'); s.tube([A(6,10),A(-14,16),A(-29,32)],[2.2,1.7,1],zz+1,'wood')
    fin([(196,14),(222,18),(204,40),(196,58),(188,52),(178,62),(176,48),(166,50),(176,30)],(206,12),zz+17); s.tube([A(208,14),A(196,34),A(180,58)],[2.6,2,1],zz+20,'wood'); s.tube([A(214,16),A(206,32),A(197,54)],[2.4,1.8,1],zz+20,'wood')
    # the closed room: supplies and mods on the left, the box behind a broken wall on the right
    rx0,rx1,ry=62,214,-54
    ob=(132,-44,186,-7)
    def room(x,y):
        X,Y=x-ox,y-oy; 
        if not(rx0<=X<=rx1 and ry<=Y<=-1): return None
        e=min(X-ob[0],ob[2]-X,Y-ob[1],ob[3]+7-Y)+(N3[y,x]-.5)*7
        if e>0: return None
        if e>-1.6: return ('wood',.9)
        if X-rx0<4 or rx1-X<4 or abs(X-126)<2: return ('wood',.5+(-1 if (y-Y0)%9==0 else 0))
        for wx in (76,102):
            if abs(X-wx)<8 and -38<Y<-20: return ('wood',.6) if abs(X-wx)>6.6 or Y<-36.6 or Y>-21.4 else (('iron',.6) if (x-X0)%4==0 else ('gold',1.0-abs(X-wx)*.12-(Y+36)*.05))
        if abs(X-201)<7 and Y>-34: return ('iron',0.) if (Y+34)<1.5 or abs(X-201)>5.6 else ('wood',-1.6 if (x-X0)%4==0 else .1)
        if N7[y,x]>.86: return ('iron',-4)
        return ('wood',upr(x,y))
    s.flat(room,(ox+rx0,oy+ry,ox+rx1,oy),zz-1,'wood'); s.rect(ox+127,oy-50,ox+190,oy-1,zz-30,'wood',lambda x,y:-2.6+(-.6 if (x-X0)%5==0 else 0)); s.glow.append((*A(88,-28),34,(255,176,80),.32))
    # the box
    b=(136,-41,182,-4); cr=set(); r=np.random.default_rng(12)
    for (x,y,d) in ((144,-37,.5),(163,-32,-.6),(174,-22,.4),(150,-20,.8)):
        X,Y=float(x),float(y)
        for i in range(18): cr.add((int(X),int(Y))); X+=d+r.normal(0,.8); Y+=.9 if i%2 else r.normal(.3,.4)
    def box(x,y):
        X,Y=int(x-ox),int(y-oy); e=min(X-b[0],b[2]-X,Y-b[1],b[3]-Y)
        if (X,Y) in cr and e>3: return ('gold',4.)
        if any((X+i,Y+j) in cr for i,j in ((1,0),(-1,0),(0,1))) and e>3: return ('rust',2.)
        if e<4: return ('iron',1.1 if e in (0,3) else (2. if (X+Y)%8==0 else -.1))
        return ('rust' if N7[y,x]>.62 else 'iron',-1.2)
    s.rect(ox+b[0],oy+b[1],ox+b[2],oy+b[3],zz-12,'iron',box)
    for (x,y,R) in ((152,-26,58),(170,-20,40)): s.glow.append((*A(x,y),R,(255,140,50),.42))
    def chain(P,z):
        P=[np.array(A(*p),float) for p in P]
        for p,q in zip(P,P[1:]):
            n=int(np.linalg.norm(q-p)/2.8)
            for i in range(n+1): c=p+(q-p)*i/max(1,n); s.k+=1; s.ball(c[0],c[1],z,1.6 if i%2 else 1.05,'iron',1.3 if i%2 else 0)
    chain([(130,-3),(146,-30),(159,-23),(172,-36),(188,-3)],zz-2); chain([(133,-40),(150,-16),(159,-23),(176,-12),(187,-40)],zz-2); s.rect(*A(155,-27),*A(163,-18),zz,'gold',lambda x,y:-5 if abs(x-ox-159)<1.2 and -24<y-oy<-20 else -.3)
    # the open roof: boards, a broken rail, rope ladder
    s.flat(lambda x,y:(None if not(54<=x-ox<=224 and -59<=y-oy<=-54) or (112<x-ox<121 and N3[y,x]>.42) else (1.6 if y-oy<-57.5 else -1.6 if (x-X0)%6==0 else -.2)),(ox+54,oy-59,ox+224,oy-54),zz+4,'wood')
    for i,x in enumerate(range(58,222,16)):
        if i in (4,): continue
        t=(rg.normal(0,1.6),-66-(i%3)); s.tube([A(x,-58),A(x+t[0],t[1]-2)],[1.3,1.1],zz+3,'wood',lambda u,L2:-.3)
    s.tube([A(58,-66),A(90,-65),A(108,-61)],[1.1]*3,zz+3,'rope'); s.tube([A(138,-68),A(180,-65),A(220,-69)],[1.1]*3,zz+3,'rope')
    for d in (0,7): s.tube([A(226+d*.2,-58),A(227+d,-30),A(226+d*1.1,-3)],[.9]*3,zz+6,'rope',lambda u,L2:.6)
    for i in range(9): s.tube([A(226,-53+i*6),A(233,-53+i*6)],[.8,.8],zz+6,'rope',lambda u,L2:.2)
    # on the roof: a cannon, the harpoon and its rope; behind: barrels, balls, a crate
    s.tube([A(100,-68),A(84,-71),A(64,-76)],[5.6,5,4.2],zz+7,'iron',lambda u,L2:-.4+(1.5 if (L2%12)<2 else 0)); s.tube([A(64,-76),A(61,-76.8)],[5.2,5.2],zz+8,'rust'); s.k+=1; s.ball(*A(90,-63),zz+10,5.4,'wood',-.3); s.ball(*A(90,-63),zz+15,2,'iron',1)
    s.tube([A(194,-59),A(194,-75)],[3.6,2.6],zz+7,'iron'); s.tube([A(182,-74),A(200,-79),A(214,-83)],[3.2,2.8,2],zz+9,'iron',lambda u,L2:.8 if int(L2/5)%2 else -.3); s.tube([A(214,-83),A(238,-90)],[1.1,1],zz+9,'wood',lambda u,L2:1); s.poly([A(236,-94),A(249,-94),A(239,-86),A(240,-90)],zz+10,'iron',lambda x,y:1.8)
    for k in range(5): s.tube([A(176+k*1.8,-72),A(176+k*1.8,-61)],[1.1,1.1],zz+10,'rope',lambda u,L2:-.8 if int(L2/1.5)%2 else .5)
    for (x,y,q) in ((20,-10,'wood'),(38,-11,'rust')): s.tube([A(x,y-6-bend(x)*.6),A(x,y+4-bend(x)*.6)],[6,6.4],zz-3,q,lambda u,L2:-.4+(1.2 if L2%5<1 else 0))
    for (x,y) in ((52,-5),(59,-5),(55.5,-10.5)): s.k+=1; s.ball(*A(x,y),zz+5,3.6,'iron',0)
    # driver's place at the front, the hero in a helmet from the city
    s.poly([A(250,-5),A(250,-17),A(268,-18),A(272,-8)],zz-2,'wood',lambda x,y:-1.6 if (x-X0)%5==0 else -.2); s.poly([A(245,-5),A(240,-34),A(245,-35),A(251,-17),A(253,-5)],zz-3,'wood',lambda x,y:.2 if (y//4)%2 else -.7)
    hx,hy=A(260,-25); s.k+=1; s.ball(hx,hy,zz+4,7.6,'rock',-.2); s.ball(hx-4,hy+5,zz+4,4.2,'rock',-.5); s.ball(hx+4,hy+5,zz+5,4.2,'rock',-.3); s.k+=1; s.ball(hx+1,hy-6,zz+8,6.2,'gold',-.6); s.k+=1; s.ball(hx+4,hy-6,zz+12,3.4,'glass',.5); s.tube([(hx+3,hy+1),(hx+10,hy)],[2.1,1.7],zz+12,'rock')
    # lamps, one post leans
    s.tube([A(6,-9),A(4,-34),A(10,-48)],[1.5,1.3,1],zz-6,'iron'); lamp(s,*A(11,-41),zz-4); s.tube([A(236,-3),A(240,-40),A(246,-58)],[1.5,1.3,1],zz-6,'iron'); lamp(s,*A(248,-51),zz-4)
    # coral, weed, barnacles, anemones
    for (x,y,a,l,r) in ((60,-58,-1.9,9,2.2),(222,-56,-1.3,8,2),(128,-57,-1.5,6,1.7),(2,-6,-2.1,9,2.2),(296,-8,-1.0,9,2.2),(236,-2,-1.4,6,1.6),(120,-2,-1.7,7,1.8),(66,-2,-1.4,6,1.6)): coral(s,*A(x,y),zz+8,a,l,r,4,rg,'coral' if rg.random()<.7 else 'bone')
    for i in range(22): x=rg.uniform(4,296); weed(s,*A(x,rg.uniform(10,20)),rg.uniform(10,24),zz+12,rg,-3-rg.uniform(0,6))
    for i in range(10): x=rg.uniform(60,218); weed(s,*A(x,-54),rg.uniform(7,18),zz+6,rg,-2)
    barn(s,[A(rg.uniform(6,294),rg.uniform(4,18)) for _ in range(34)]+[A(rg.uniform(66,126),rg.uniform(-16,-3)) for _ in range(8)],zz+3,rg)
    for (x,y) in ((30,2),(114,14),(272,4),(214,-58)): anem(s,*A(x,y),zz+14,3)
def scene2():
    s=S(); horse2(s,424,108,-60,1.9,.62,5,.75); wagon2(s,58,176); horse2(s,446,170,60,0.,.74,2,1.)
    for (a,b,z) in (((356,170),(436,178),58),((356,164),(410,112),-30)): s.tube([a,((a[0]+b[0])/2,(a[1]+b[1])/2+5),b],[2,1.8,1.6],z,'wood',lambda u,L:.6 if int(L/9)%3==0 else -.4)
    for (b,z,m) in (((566,131),92,140),((520,72),0,116)): s.tube([(330,151),(430,m),b],[.7]*3,z,'rope',lambda u,L:.5)
    im=s.paint(sea()); r=np.random.default_rng(3)
    for i in range(60): x,y,q=int(r.integers(10,W-10)),int(r.integers(8,H-50)),int(r.integers(1,3)); im[y:y+q,x:x+q]=np.minimum(255,im[y:y+q,x:x+q]+55)
    return Image.fromarray(im.astype(np.uint8))
if __name__=='__main__': scene2().resize((W*3,H*3),0).save('/tmp/wagon2.png')
