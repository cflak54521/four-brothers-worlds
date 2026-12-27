# © 2026 Isaac Flake. All Rights Reserved.
# the wagon and its metal horse for the game (makes four-brothers-world-v4/v4wagonpics.js): round shapes as rows of balls, lit from the top left, then put into a few flat colours (pixels as fine as the hero's)
import numpy as np, math, sys
from PIL import Image
W,H=540,390; rng=np.random.default_rng(4)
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
        pat=(m&(s.m==N['old'])&((N7*.55+N20*.6+(N3-.5)*.25)>.76)); s.m[pat]=N['copper']; idx[pat]=np.clip(idx[pat]-1,0,5)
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

def rot(p,a,o=(0,0)): c,q=math.cos(a),math.sin(a); return (o[0]+p[0]*c-p[1]*q,o[1]+p[0]*q+p[1]*c)
LGT=np.array([-.55,-.83])
def plate(s,P,z,mat='old',tone=0.,bev=2.2,riv=6.5,rin=3.6,grad=.012,rrad=1.05):
    s.k+=1; n=len(P); xs=[p[0] for p in P]; ys=[p[1] for p in P]; x0,x1,y0,y1=max(0,int(min(xs))-1),min(W,int(max(xs))+2),max(0,int(min(ys))-1),min(H,int(max(ys))+2)
    if x0>=x1 or y0>=y1: return
    Y,X=np.mgrid[y0:y1,x0:x1]; X=X+.5; Y=Y+.5; ins=np.zeros(X.shape,bool); D=np.full(X.shape,1e9); B=np.zeros(X.shape); area=sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n)); sg=1 if area>0 else -1
    for i in range(n):
        (ax,ay),(bx,by)=P[i],P[(i+1)%n]; ins^=((ay>Y)!=(by>Y))&(X<(bx-ax)*(Y-ay)/((by-ay) or 1e-9)+ax); L=math.hypot(bx-ax,by-ay) or 1; t=np.clip(((X-ax)*(bx-ax)+(Y-ay)*(by-ay))/L/L,0,1); d=np.hypot(X-ax-t*(bx-ax),Y-ay-t*(by-ay)); nx,ny=(by-ay)/L*sg,-(bx-ax)/L*sg; q=d<D; D=np.where(q,d,D); B=np.where(q,nx*LGT[0]+ny*LGT[1],B)
    cy=sum(ys)/n; bev=bev or 1.; v=tone-(Y-cy)*grad*2+np.where(D<bev,B*1.9*(1-D/bev*.45),0); q=ins&(z>s.z[y0:y1,x0:x1])
    for A2,val in ((s.z,z),(s.m,N[mat]),(s.add,v),(s.o,s.k)): A2[y0:y1,x0:x1]=np.where(q,val,A2[y0:y1,x0:x1])
    s.n[y0:y1,x0:x1]=np.where(q[...,None],np.array([-.1,-.25,.96]),s.n[y0:y1,x0:x1])
    if riv:
        c=(sum(xs)/n,cy)
        for i in range(n):
            (ax,ay),(bx,by)=P[i],P[(i+1)%n]; L=math.hypot(bx-ax,by-ay); m=int((L-4)/riv)
            for k in range(m): t=(k+.5)/m; x,y=ax+(bx-ax)*t,ay+(by-ay)*t; nx,ny=-(by-ay)/L*sg,(bx-ax)/L*sg; rivet(s,x+nx*rin,y+ny*rin,z+.6,rrad)
def rivet(s,x,y,z,r=1.05): s.ball(x+.5,y+.6,z-.2,r,'old',-3.2); s.ball(x,y,z,r,'old',1.5)
def disc(s,x,y,r,z,mat='old',tone=0.,bolt=True,nr=0):
    plate(s,[(x+r*math.cos(i/16*math.tau),y+r*math.sin(i/16*math.tau)) for i in range(16)],z,mat,tone,min(2.4,r*.35),0)
    if nr: [rivet(s,x+(r-3)*math.cos(i/nr*math.tau+.2),y+(r-3)*math.sin(i/nr*math.tau+.2),z+.6,.95) for i in range(nr)]
    if bolt: s.k+=1; s.ball(x,y,z+.6,max(1.6,r*.28),'iron',.6)
def horse5(s,ox,oy,ph,lit=1.,arm=False):
    """a statue put together from plates: big simple shapes. ph: where it is in its stride, 0..1"""
    a0=ph*math.tau; sn=math.sin; A=lambda p:(ox+p[0],oy+p[1]+1.6*sn(a0*2+.6)); T=lambda P,a=0,o=(0,0):[A(rot(p,a,o)) for p in P]; rg=np.random.default_rng(3)
    # ---- legs: a round shoulder, a thick upper leg, a knee with a bolt, a shin, a cuff and a heavy square hoof
    def leg(o,ph2,z,t,sc=1.):
        a=-.22+.62*sn(ph2); kn=.35+.85*max(0.,sn(ph2+1.9)); up=T([(-13,-8),(12,-8),(10,22),(8,36),(-7,36),(-11,20)],a,o); k=rot((0,37),a,o); b=a+kn
        sh=T([(-7.5,0),(7.5,0),(5.8,18),(6.6,29),(-6.6,29),(-5.4,18)],b,k); f=rot((0,31),b,k); c=b+.25-.45*kn*.4
        plate(s,T([(-10,-1),(-24,3),(-17,7),(-25,13),(-8,9)],b,f),z-1,'copper',-.9,1.2,0); plate(s,T([(-7,-3),(7,-3),(8,4),(-8,4)],b,f),z+2,'iron',.1,1.4,0); hf=T([(-7.5,3),(7.5,3),(13,17),(-10,17)],c,f); plate(s,hf,z+3,'old',t-.1,2,0); plate(s,T([(-9.4,13.4),(11.8,13.4),(13.4,18),(-10.6,18)],c,f),z+4,'iron',.6,1.2,0)
        plate(s,sh,z,'old',t,2,7,2.8,.01,.9); plate(s,up,z+5,'old',t+.1,2.4,7); disc(s,*A(k),9.6,z+7,'old',t+.4,True,6)
        return k
    leg((70,8),a0+2.3,-20,-.9)
    # ---- the tail: rings that get smaller, and a great fan at the end
    pts=[]; 
    for i in range(9): u=i/8; pts.append((-6-82*u,3+4*sn(a0-u*2.6)*u*2.2-30*u*u*u+8*sn(u*3.1)))
    dirs=[math.atan2(pts[max(0,i-1)][1]-pts[min(8,i+1)][1],pts[max(0,i-1)][0]-pts[min(8,i+1)][0]) for i in range(9)]
    e,d=pts[8],dirs[8]; 
    for i,(an,l) in enumerate(((-.95,46),(-.55,52),(-.12,40),(.3,48),(.72,42))):
        b=d+an*.92+.10*sn(a0-3.4); plate(s,T([(6,-3),(-l*.55,-7.5),(-l,-1.5),(-l*.86,2),(-l*.94,5),(-l*.5,6.5),(6,3)],b,e),-9+(i%2)*2-abs(i-2)*.1,'copper',-.8-(i%2)*.35,1.3,0,3,.006); s.tube([A(rot((3,-1),b,e)),A(rot((-l*.9,-2),b,e))],[1.5,.7],-5,'old',lambda u,L:.6)
    for i in range(8,-1,-1):
        r=24-2.35*i; w=10.4; plate(s,T([(-w,-r*.86),(w*.6,-r),(w*1.05,-r*.4),(w*1.1,r*.45),(w*.5,r),(-w,r*.86),(-w*.7,0)],dirs[i],pts[i]),6-i*.8+1,'old',.05-(i%2)*.4,2,6.5 if i<6 else 0,3,.02)
    # ---- the body: three broad plates and the chest
    for i,(x,r) in enumerate(((12,27),(34,30),(56,32))): plate(s,T([(x-16,-r+2.4),(x+12,-r),(x+16,-r*.35),(x+16,r*.4),(x+11,r),(x-13,r-2),(x-10,0)]),9+i,'old',(-.1,.15,.0)[i],2.4,7)
    plate(s,T([(58,-31),(88,-33),(104,-20),(110,2),(102,22),(84,33),(62,31),(70,2)]),14,'old',.1,2.8,7); plate(s,T([(90,-20),(103,-13),(107,3),(100,18),(90,22),(94,0)]),16,'old',.55,2,6.5,2.8)
    # ---- the neck: five plates, one over the other, arched like a chess knight
    for i in range(5):
        u=i/4; c=(82+30*u+6*sn(u*3.1),-26-58*u); w=25-10*u; an=.42-.1*u+.03*sn(a0+u); plate(s,T([(-w,-11),(-w*.2,-14),(w*.8,-10),(w,5),(w*.5,13),(-w*.4,12),(-w*1.03,6)],an,c),17+i,'old',(.0,-.35)[i%2]+.1*u,2.4,6.5)
    # ---- the head: a long box, a jaw on a hinge, a grille of teeth
    hd=.60+.05*sn(a0-.7); o=(115,-95); J=(7,8)
    ja=hd+.16+.05*sn(a0*1.0-.4); jo=rot(J,hd,o); plate(s,T([(-4,-3),(12,2),(47,3),(52,8),(48,13),(22,13),(6,17),(-6,8)],ja,jo),24,'old',-.35,2,7,2.8)
    plate(s,T([(6,2),(56,3),(54,12),(14,14)],hd,o),22,'iron',-4,0,0); 
    for i in range(7): x=17+i*5.4; plate(s,T([(x,3),(x+3.8,3),(x+3.6,9.2),(x+.3,9.2)],hd,o),25,'bone',-.9,1,0)
    plate(s,T([(-12,-15),(10,-19),(36,-12),(58,-9),(65,-3),(63,6),(40,5),(16,7),(2,13),(-12,9)],hd,o),27,'old',.1,2.8,8,3.4); plate(s,T([(6,-17.4),(36,-11),(58,-8),(56,-4.4),(34,-6.6),(6,-11.5)],hd,o),29,'gold',-1.5,1.4,0)
    disc(s,*A(rot((1,-1),hd,o)),12.5,30,'old',.35,False,8); disc(s,*A(rot(J,hd,o)),4.6,31,'iron',.4)
    s.k+=1; ex,ey=A(rot((21,-7.4),hd,o)); plate(s,T([(12,-12),(27,-10.4),(30,-6),(25,-2.6),(14,-3.6)],hd,o),30,'iron',-4,0,0); s.k+=1; s.ball(ex,ey+.2,31,2.8,'glass',4); s.ball(ex+.4,ey+.2,34,1.1,'bone',4); plate(s,T([(9,-15),(29,-12.4),(31,-9),(10,-10.6)],hd,o),32,'old',.7,1.2,0)
    s.k+=1; s.ball(*A(rot((59.5,-2.5),hd,o)),30,1.7,'iron',-4)
    for x,z,t in ((-1,26,-.5),(-9,31,.3)): plate(s,T([(x-4,-13),(x+5,-15),(x+4,-26),(x-1.5,-36),(x-6,-25)],hd*.35,o),z,'old',t,1.6,0)
    # ---- the near leg over the chest
    leg((86,10),a0,34,.1); disc(s,*A((86,8)),17,44,'old',.25,True,10)
    if arm:   # plates of iron and gold over its face, its neck, its chest and its knees, with spikes
        plate(s,T([(31,-19),(60,-12.5),(68,-4),(64,2),(50,-1),(34,-2)],hd,o),40,'iron',.5,2.6,6,3.); plate(s,T([(31,-19),(60,-12.5),(68,-4),(65,-3.2),(58,-9.6),(31,-15.6)],hd,o),41,'gold',-.3,1,0); plate(s,T([(30,-18),(38,-16.4),(50,-37)],hd,o),39,'bone',-.4,1.6,0)
        for i in range(4):
            u=.12+i*.25; c=(82+30*u+6*sn(u*3.1),-26-58*u); w=27-10*u; an=.42-.1*u+.03*sn(a0+u); plate(s,T([(-w*.1,-5),(w*.95,-3),(w*1.16,3),(w*.8,8),(-w*.2,6)],an,c),33+i,'iron',.4,1.8,5,2.4); plate(s,T([(w*.95,-3),(w*1.16,3),(w*1.75,-3.6)],an,c),32,'bone',-.4,1.2,0)
        plate(s,T([(88,-26),(103,-20),(114,-4),(112,16),(98,34),(90,20),(94,2)]),43,'iron',.5,2.8,7); plate(s,T([(103,-20),(114,-4),(112,16),(108,14),(110,-2),(100,-17)]),45,'gold',-.3,1,0)
        for q in ((112,-8),(114,4),(110,16)): plate(s,T([(q[0]-3,q[1]-4),(q[0]-3,q[1]+4),(q[0]+13,q[1]+1)]),42,'bone',-.4,1.4,0)
        for i,x in enumerate((8,30,52)): plate(s,T([(x-12,-31),(x+12,-34),(x+14,-24),(x-11,-21)]),24,'iron',.3,1.8,6,2.6); plate(s,T([(x-3,-32),(x+4,-33),(x-3,-46)]),23,'bone',-.4,1.4,0)
    # ---- light in the cracks
    F=lambda P,a=0,o2=(0,0):T(P,a,o2)
    for P,z in ((F([(36,-9),(41,-4),(47,-6),(53,-1)],hd,o),36),(F([(-6,-12),(-3,-6),(-7,-1),(-3,5)],hd,o),36),(F([(100,-78),(95,-68),(101,-60),(94,-50)]),30),(F([(96,-40),(88,-34),(92,-26)]),30),(F([(22,-14),(17,-4),(24,3),(18,14)]),20),(F([(44,8),(50,14),(46,22)]),20)): rune(s,P,z,8,.4)
    # ---- what it wears: the torn cloth with the bell, a wooden collar, chains
    fl=lambda x:1.6*sn(a0*2-x*.09); P=[(26,-31),(66,-34),(71,-18),(71,4),(66,15),(62,8),(57,22),(52,13),(46,25),(41,15),(35,19),(31,8),(26,11)]; P=[(x,y+(fl(x) if y>0 else 0)) for x,y in P]; bx,by=A((48,-11))
    def cl(x,y):
        X,Y=x-bx,y-by; e=y-(oy-33)+(x-ox-66)*-.08
        if N3[y%H,x%W]>.94 and Y>3: return ('iron',-4)
        if (abs(X)<1.8 and -12<Y<-8) or (abs(X)<3+max(0,Y+9)*.18 and -9<Y<3) or (abs(X)<8.4 and 3<=Y<5.6) or math.hypot(X,Y-7.6)<2.1: return ('gold',.3 if X<-.5 else -.8)
        return ('gold',-1.1) if e<3.4 else ('cloth',-.5+(-1. if (int(x-ox)+int(fl(x-ox)))%9<2 else .3 if (int(x-ox)+int(fl(x-ox)))%9==5 else 0)-max(0,Y)*.03)
    s.poly([A(p) for p in P],40 if False else 26,'cloth',cl); s.tube([A((74,-34)),A((82,-22)),A((87,-4)),A((84,16)),A((76,28))],(3.4,4.8,5.4,4.8,3.4),27,'dwood',lambda u,L:.6+(1.4 if L%8<1.4 else 0)); s.tube([A((84,6)),A((50,16)),A((10,20)),A((-30,18))],[1.2]*4,33,'iron',lambda u,L:1.2 if int(L/2)%2 else -.8)
    # ---- grown over it: weed for a mane, small coral antlers, moss, barnacles
    for i in range(17):
        u=i/16; x,y=110-42*u,-109+76*u; l=17+8*sn(i*2.3); w=lambda q:sn(a0+q); s.tube([A((x,y)),A((x-l*.5,y-1+2.4*w(i*.5))),A((x-l*.95,y+8+3.4*w(i*.5+.8))),A((x-l*1.1,y+18+3.4*w(i*.4)))],(2.6,2.2,1.6,.7),24-(i%3)*3,'kelp',lambda u2,L:-.9+(.7 if i%4==0 else 0))
    c1,c2=rot((-3,-20),hd*.35,o),rot((7,-19),hd*.35,o); coral(s,*A(c1),25,-1.95,8,1.8,4,rg); coral(s,*A(c2),26,-1.2,7,1.7,3,rg)
    for x,y in ((8,-27),(30,-31),(-26,-14+3*sn(a0-1))): s.k+=1; [s.ball(*A((x+rg.normal(0,5),y+rg.normal(0,1.5))),28,rg.uniform(1.3,2.8),'kelp',-1.) for _ in range(8)]
    coral(s,*A((18,-28)),22,-1.7,6,1.6,3,rg); barn(s,[A((x+rg.normal(0,3.4),y+rg.normal(0,2.4))) for x,y in ((20,24),(20,24),(58,25),(58,25),(100,-55),(100,-55),(98,16),(-10,20))],46,rg)

# ================= the wagon, on the measures the game uses: deck at y = 280, from x = 58 to 394, the roof at 226.67 =================
OX,DK,LN,RF,R0,R1=58,280,336,226.67,128,300
def rgba(s):
    im=s.paint(np.zeros((H,W,3))); a=np.where(s.m>=0,255,0); return Image.fromarray(np.dstack([im,a]).astype(np.uint8),'RGBA')
bend=lambda X:0 if 0<=X<=LN else 0
def nz(a,x,y): return a[min(H-1,max(0,y)),min(W-1,max(0,x))]
def brd(x,y,h=5,ln=41): r=(y-DK)//h; return (-1.8 if (y-DK)%h==0 else .5 if (y-DK)%h==1 else 0)+(-1.6 if (x+r*29)%ln==0 else 0)+(-.9 if nz(N7,x,y)>.68 else 0)+((r*37%7)-3)*.16
def upr(x,y,b=0.): c=(x-OX)//5; return (-1.8 if (x-OX)%5==0 else .3 if (x-OX)%5==1 else 0)+((c*31%9)-4)*.2+b+(-.7 if nz(N7,x,y)>.66 else 0)+(1.4 if (y-int(RF))%22==4 and (x-OX)%5==3 else 0)
def pole(s,P,R,z,v=.6): s.tube(P,R,z,'dwood',lambda u,L:v+(-1 if L%13<1 else 0))
def crate(s,x,y,w,h,z,t=0.): s.rect(x,y,x+w-1,y+h-1,z,'dwood',lambda X,Y:(2.6 if Y<y+1.6 else 1.6 if min(X-x,x+w-1-X,y+h-1-Y)<2 else (.9 if abs((X-x)/w-(Y-y)/h)<.09 else -.4+(-1 if int(Y-y)%4==0 else 0)))+t); [rivet(s,x+a,y+b,z+1,.8) for a in (1.4,w-1.6) for b in (3.4,h-2)]
def fin(s,P,c,z): s.poly(P,z,'fin',lambda x,y:(-1.8 if int(math.degrees(math.atan2(y-c[1],x-c[0])))%12<3 else -.5)+(-3 if nz(N3,x,y)>.9 else 0))
def chain(s,P,z):
    P=[np.array(p,float) for p in P]
    for p,q in zip(P,P[1:]):
        n=int(np.linalg.norm(q-p)/2.8)
        for i in range(n+1): c=p+(q-p)*i/max(1,n); s.k+=1; s.ball(c[0],c[1],z,1.6 if i%2 else 1.05,'iron',1.1 if i%2 else -.2)
def lantern(s,x,y,z): s.k+=1; s.rect(x-3,y-4,x+3,y+4,z,'iron',lambda X,Y:('gold',3.) if abs(X-x)<2.2 and abs(Y-y)<2.6 else .5)
def ropeladder(s,x,y0,y1,z):
    for d in (-3.5,3.5): s.tube([(x+d,y0),(x+d,y1)],[1.05]*2,z,'bone',lambda u,L:.6+(-.9 if int(L/2)%3==0 else 0))
    y=y0+3
    while y<y1-1: s.tube([(x-3.5,y),(x+3.5,y)],[1.]*2,z+1,'bone',lambda u,L:.2); y+=6
def back():
    s=S(); zz=40; rg=np.random.default_rng(8)
    # ---- the hull: dark boards with iron bands, a carved band, two old holes with new edges. What you walk on is its bright top
    old=[(206,293,8,4.4),(96,297,6,4)]
    def hull(x,y):
        X=x-OX
        if not(0<=X<=LN): return None
        e=min(X,LN-X); bot=309-(8 if e<4 else 4 if e<12 else 2 if e<24 else 0)-7*((X-LN/2)/(LN/2))**6
        if not(DK<=y<=bot): return None
        for (a,b,c,d) in old:
            q=((x-a)/c)**2+((y-b)/d)**2+(nz(N3,x,y)-.5)*.9
            if q<1: return ('iron',-4)
            if q<1.6: return ('dwood',1.6)
        if y<DK+2: return ('wood',1.5+(-1.7 if (x+(y%2)*3)%23==0 else 0)+(.5 if y<DK+1 else -.6))
        if y<DK+5: return ('iron',.3+(1.8 if x%7==3 and y==DK+3 else 0)+(-.8 if nz(N7,x,y)>.62 else 0))
        if y<DK+7: return ('iron',-3.4)
        if X%48<4: return ('iron',.0+(2. if (y-DK)%6==3 and X%48 in (1,2) else 0)+(-.8 if nz(N7,x,y)>.6 else 0))
        if DK+13<y<DK+17: return ('rust',.2 if X%12<6 else -.9)
        return ('dwood',.6+brd(x,y))
    s.flat(hull,(OX,DK,OX+LN,312),zz,'dwood'); s.tube([(68,306),(120,310),(226,311),(330,310),(384,305)],[2.4,3,3,3,2.4],zz-1,'dwood',lambda u,L:.3)
    # ---- the room from inside: a dark wall of upright boards behind you, beams, shelves, the box
    def inner(x,y):
        if y<RF+5 or y>DK-1: return None
        if x<R0+4 or x>R1-4: return None if RF+14<y else ('dwood',.6)
        if abs(x-222)<2: return ('dwood',-.2)
        if RF+5<=y<RF+9: return ('iron',-3.4+(y-RF-5)*.4)
        return ('dwood',upr(x,y,-1.45))
    s.flat(inner,(R0,RF,R1,DK),zz-30,'dwood')
    for x0,x1,y in ((138,176,244),(138,176,258),(186,216,250)):
        s.rect(x0,y,x1,y+1,zz-26,'dwood',lambda X,Y:.6 if Y<y+1 else -1)
        x=x0+3; i=0
        while x<x1-4: m,r=(('glass',2.4),('rust',3),('bone',2.4),('copper',2.8),('gold',2.),('cloth',2.8))[(i*5+y)%6]; s.k+=1; s.ball(x,y-r,zz-25,r,m,-1.5); s.ball(x,y-r*2-.4,zz-25,r*.45,m,-1.); x+=r*2+2.4; i+=1
    for i in range(4): s.tube([(140,276-i*3.2),(178,276.4-i*3.2)],[1.7,1.7],zz-22,'wood',lambda u,L,i=i:-1.+(i%2)*.5+(-1.4 if L>25 and L<26 else 0))   # boards for repairs
    s.k+=1; s.ball(212,273,zz-22,6.2,'rope',-1.6); s.ball(212,267,zz-22,2,'rope',-.8); s.tube([(196,267),(196,276)],[5,5.4],zz-24,'dwood',lambda u,L:-.6+(1.4 if L%4<1 else 0))
    # ---- the roof you stand on: thin and light, beams below it
    s.flat(lambda x,y:(('wood',1.4+(-1.6 if x%21==0 else 0)) if y<RF+1.6 else ('dwood',-1.2 if y<RF+3 else (1. if x%14<4 else -2.2))) if R0-6<=x<=R1+15 else None,(R0-6,RF,R1+15,RF+5),zz+4,'dwood')
    for i,x in enumerate(range(R0-2,R1+6,15)):
        if i in (3,7): continue
        t=rg.normal(0,1.2); pole(s,[(x,RF),(x+t,RF-11)],[1.3,1.1],zz-8,-.4); s.k+=1; s.ball(x+t,RF-12,zz-8,1.7,'copper',-.4)
    s.tube([(126,216),(150,218),(168,216)],[.9]*3,zz-8,'rope',lambda u,L:-.6); s.tube([(200,216),(222,218),(228,216)],[.9]*3,zz-8,'rope',lambda u,L:-.6); s.tube([(260,216),(280,218.5),(302,215)],[.9]*3,zz-8,'rope',lambda u,L:-.6)
    for i,(m,x,y) in enumerate((('cloth',196,223.4),('teal',204,223.6),('rust',199,218.4))): s.tube([(x-9,y),(x+13,y-.4)],[3,3],zz-6,m,lambda u,L:-.7+(1.2 if L%6<1 else 0)); s.k+=1; s.ball(x+14,y-.4,zz-4,2.4,m,-1.8)
    s.tube([(228,RF),(228,203)],[2.8,2.6],zz-9,'iron',lambda u,L:-.6+(1.3 if L%9<1.4 else 0)); s.poly([(223,202),(233,202),(228,196)],zz-8,'iron',lambda x,y:.3)
    # ---- the high pole with the fish and the flags: it can be climbed (white rope with steps)
    pole(s,[(288,RF),(288,150)],[2.,1.4],zz-7,.4); s.poly([(277,150),(283,146),(293,146),(299,150),(293,154),(284,154),(277,158),(279,152)],zz-6,'gold',lambda x,y:-.7)
    y=RF-3
    while y>158: s.tube([(284.6,y),(291.4,y)],[1.05]*2,zz-5,'bone',lambda u,L:.4); y-=6
    s.tube([(288,RF),(288,158)],[.9]*2,zz-5,'bone',lambda u,L:.4+(-1 if int(L/2)%3==0 else 0))
    pole(s,[(68,DK),(66,226),(69,176)],[2.4,2,1.4],zz-9,.6); pole(s,[(69,186),(46,195),(37,199)],[1.9,1.7,1.4],zz-8,.6); pole(s,[(67,206),(48,195)],[1.2,1.2],zz-9,.2); pass
    # ---- the back deck: crates to stand on, a net, a barrel. The front deck: the bell, the driver's seat under a little roof
    crate(s,72,DK-10.67,18,11,zz-2); crate(s,75,DK-21.33,12,11,zz-3)
    for i in range(3): s.tube([(71+i*6,DK-1),(76+i*3,DK-21)],[.5]*2,zz+1,'rope',lambda u,L:-.4)
    f=[(318,DK),(318,250),(338,250),(338,DK)]; [pole(s,[a,b2],[1.7,1.5],zz-10,-.1) for a,b2 in ((f[0],f[1]),(f[3],f[2]),((314,250),(342,250)))]
    s.poly([(326,252),(330,252),(333,256),(334,263),(336.5,268),(338,271),(318,271),(319.5,268),(322,263),(323,256)],zz-6,'gold',lambda x,y:-.9+(1.7 if x<325 else .5 if x<329 else -.7)+(1. if y>=269 else 0)); s.k+=1; s.ball(328,272.5,zz-7,1.9,'iron',.4)
    s.poly([(350,DK),(350,267),(368,266),(373,276),(372,DK)],zz-9,'dwood',lambda x,y:-1.3 if x%5==0 else .2); s.poly([(345,DK),(340,249),(345,248),(351,267),(353,DK)],zz-10,'dwood',lambda x,y:.6 if (y//4)%2 else -.5)
    for x in (341,384): pole(s,[(x,DK),(x+1,222)],[1.6,1.4],zz-12,.0)
    s.poly([(332,226),(340,214),(385,213),(395,226),(390,230),(383,226),(376,230),(368,226),(361,230),(353,226),(346,230),(339,226)],zz-11,'cloth',lambda x,y:('teal',-.2) if x//8%2 else ('bone',-1.6))
    ropeladder(s,307,RF,DK,zz+6)
    # ---- overgrown
    for (x,y,a,l,r2) in ((58,278,-2.2,8,2),(393,277,-.9,9,2.1),(300,279,-1.5,5,1.5),(124,279,-1.7,6,1.6),(122,226,-2.0,8,1.9),(314,226,-1.0,7,1.8)): coral(s,x,y,zz-13,a,l,r2,4,rg,'coral' if rg.random()<.6 else 'bone')
    for i in range(34): x=rg.uniform(62,390); weed(s,x,rg.uniform(299,307),rg.uniform(8,24),zz+7,rg,-3-rg.uniform(0,6))
    barn(s,[(x,rg.uniform(290,304)) for x in rg.uniform(64,388,44)],zz+3,rg)
    for (x,y) in ((80,291),(182,297),(352,292)): anem(s,x,y,zz+14,2.8)
    return s
def cargo():   # the chained iron box, alone, and the light in its cracks
    s=S(); zz=40
    b=(236,241,284,279); cr=set(); r=np.random.default_rng(12)
    for (x,y,d) in ((245,245,.5),(264,250,-.6),(276,260,.4),(251,262,.8)):
        X,Y=float(x),float(y)
        for i in range(18): cr.add((int(X),int(Y))); X+=d+r.normal(0,.8); Y+=.9 if i%2 else r.normal(.3,.4)
    def box(x,y):
        e=min(x-b[0],b[2]-x,y-b[1],b[3]-y)
        if (x,y) in cr and e>3: return CR.append((x,y)) or ('rust',-1.)
        if any((x+i,y+j) in cr for i,j in ((1,0),(-1,0),(0,1))) and e>3: return ('rust',1.8)
        if e<4: return ('iron',.8 if e in (0,3) else (1.8 if (x+y)%8==0 else -.3))
        return ('rust' if nz(N7,x,y)>.66 else 'iron',-1.3)
    s.rect(*b,zz-12,'iron',box); chain(s,[(230,279),(246,252),(260,259),(274,246),(290,279)],zz-6); chain(s,[(234,242),(250,266),(260,259),(278,270),(288,242)],zz-6); s.rect(256,255,264,264,zz-3,'gold',lambda x,y:-5 if abs(x-260)<1.2 and 257<y<262 else -.4)
    return s
CR=[]
def front():
    s=S(); zz=60; rg=np.random.default_rng(5); ob=(230,238,290,287)
    def wall(x,y):
        if not(R0<=x<=R1 and RF+5<=y<DK): return None
        e=min(x-ob[0],ob[2]-x,y-ob[1],ob[3]-y)+(nz(N3,x,y)-.5)*7
        if e>0: return None
        if e>-1.6: return ('dwood',2.)
        if x-R0<4 or R1-x<4 or abs(x-222)<2.2: return ('dwood',1.5+(-1.2 if (y-DK)%9==0 else 0))
        if y<RF+8: return ('iron',-3.2)
        if y<RF+12 or DK-4<y: return ('dwood',1.2+(-2 if (x-OX)%8==0 else 0))
        for wx in (146,204):   # round windows of old copper
            q=math.hypot(x-wx,y-250)
            if q<8.6: return ('copper',.5+(1.4 if int(math.degrees(math.atan2(y-250,x-wx)))%45<8 else 0)) if q>6 else (('iron',.4) if abs(x-wx)<.8 or abs(y-250)<.8 else ('gold',1.1-abs(y-247)*.12))
        if 164<=x<=186 and y>246:   # the door
            if x<166 or x>184 or y<248: return ('iron',.3)
            if math.hypot(x-181,y-264)<1.4: return ('gold',1.4)
            return ('dwood',.7+(-1.7 if x%5==0 else 0)+(('iron',0)[1])) if not 252<y<255 and not 272<y<275 else ('iron',.2+(1.6 if x%5==2 else 0))
        if nz(N7,x,y)>.885: return ('iron',-4)
        return ('dwood',upr(x,y,-.2))
    s.flat(wall,(R0,RF,R1,DK),zz,'dwood')
    s.tube([(196,DK-24),(200,DK-29),(214,DK-28)],[.7]*3,zz+3,'rope'); s.rect(134,264,156,276,zz+2,'dwood',lambda x,y:2. if min(x-134,156-x,y-264,276-y)<1.4 else (.8 if (x+y)%7 else -.6))   # a shutter, nailed on
    for x,y in ((190,240),(218,262)): s.tube([(x,y),(x+1,y+5)],[.7]*2,zz+4,'iron'); s.k+=1; s.ball(x+1,y+8,zz+4,3,'iron' if x<200 else 'copper',-.2)
    for i in range(13): x=rg.uniform(132,298); weed(s,x,RF+5,rg.uniform(6,16),zz+3,rg,-2)
    for (x,y,a,l) in ((226,279,-1.6,6),(130,279,-1.5,6)): coral(s,x,y,zz+3,a,l,1.6,4,rg)
    barn(s,[(rg.uniform(132,226),rg.uniform(266,277)) for _ in range(12)],zz+2,rg); return s
def ledge():   # what you stand on and climb, alone (it stays clear while the rest above the roof is see-through)
    s=S(); ropeladder(s,307,RF,DK,50); return s
# ---- things on it: a cannon on its mount, balls, the harpoon, a board
def small(w,h,f): s=S(); f(s); return rgba(s).crop((0,0,w,h))
def things():
    r={}
    r['mount']=small(24,16,lambda s:(s.rect(3,4,20,8,10,'dwood',lambda x,y:1.4 if y<5 else .2),[(setattr(s,'k',s.k+1),s.ball(x,11,12,3.8,'dwood',.6),s.ball(x,11,16,1.3,'iron',1.2)) for x in (6,17)]))
    zz=40
    def finA(s):
        fin(s,[(62,284),(42,260),(22,242),(29,262),(17,269),(28,282),(19,297),(31,299),(27,318),(46,308),(62,298)],(66,290),zz-3); pole(s,[(64,289),(44,270),(23,244)],[2.4,1.8,1],zz+1,.9); pole(s,[(64,292),(44,298),(28,316)],[2.4,1.8,1],zz+1,.9)
    def finB(s):
        fin(s,[(262,298),(290,302),(273,326),(263,345),(254,337),(242,349),(240,333),(228,335),(241,315)],(272,294),zz+17); pole(s,[(274,298),(262,318),(244,345)],[2.8,2,1],zz+20,.9); pole(s,[(280,300),(272,316),(264,341)],[2.6,1.8,1],zz+20,.9)
    def at(f,x0,y0,x1,y1): q=S(); f(q); return rgba(q).crop((x0,y0,x1,y1))
    r['finA']=at(finA,14,236,76,326); r['finB']=at(finB,220,288,300,354)
    r['lantern']=small(10,16,lambda s:(s.tube([(5,0),(5,5)],[.6]*2,5,'iron'),lantern(s,5,9,8)))
    r['cage']=small(20,30,lambda s:(s.tube([(10,0),(10,9)],[.7]*2,8,'iron'),s.rect(2,9,18,26,6,'iron',lambda X,Y:.6 if (X-2)%4==0 or Y<11 or Y>24 else ('iron',-4)),setattr(s,'k',9),s.ball(10,20,8,3.4,'glass',0.)))
    r['pots']=small(80,10,lambda s:[(setattr(s,'k',s.k+1),s.ball(5+i*10,5,5,r0,m,-.3),s.ball(4.4+i*10,4.2,9,r0*.45,m,.9)) for i,(m,r0) in enumerate((('iron',3.4),('rust',2.8),('copper',3.2),('iron',2.6),('gold',2.4),('copper',3),('iron',3)))])
    r['keg']=small(18,18,lambda s:(disc(s,9,9,7.6,5,'dwood',.6,False),[s.tube([(9-6.4*math.cos(q),9-6.4*math.sin(q)),(9+6.4*math.cos(q),9+6.4*math.sin(q))],[.6]*2,7,'dwood',lambda u,L:-1.4) for q in (.2,1.25,2.3)],[s.ball(9+6.9*math.cos(q/40*math.tau),9+6.9*math.sin(q/40*math.tau),7,1.1,'iron',.6) for q in range(40)],disc(s,9,9,2,8,'iron',.8,False)))
    def bar(s,m): s.tube([(3,8),(12,8),(29,8)],[6,5.4,4],10,m,lambda u,L:-.4+(1.5 if L%9<1.8 else 0)); s.tube([(28,8),(30,8)],[5,5],11,'rust'); s.k+=1; s.ball(2,8,10,2.4,m,.6)
    r['barrel0']=small(32,16,lambda s:bar(s,'iron')); r['barrel1']=small(32,16,lambda s:bar(s,'copper'))
    r['ball']=small(16,16,lambda s:(setattr(s,'k',1),s.ball(8,8,5,6.2,'iron',-.2)))
    r['gunFoot']=small(24,20,lambda s:(s.poly([(9,3),(15,3),(21,18),(3,18)],8,'dwood',lambda x,y:.6 if (x+y)%6 else -.8),s.tube([(12,0),(12,9)],[2.6,3],12,'iron'),s.rect(2,17,22,19,12,'iron',lambda x,y:.6)))
    def gun(s,l):
        s.tube([(6,30),(24,21),(38,13)],[3.4,3.2,2.2],20,'dwood',lambda u,L:.8+(-1.6 if L%7<1 else 0)); s.tube([(20,8),(23,15),(26,20),(33,26),(38,28)],[1.1,1.5,2.,1.5,1.1],18,'iron',lambda u,L:.5); s.tube([(20,8),(14,24) if l else (28,20),(38,28)],[.6]*3,24,'rope'); s.k+=1; [s.tube([(13+k*1.6,24-k*.8),(15+k*1.6,29-k*.8)],[1.]*2,26,'rope',lambda u,L:.3) for k in range(4)]
        if l: s.tube([(14,24),(46,7)],[1.1,1.],28,'wood',lambda u,L:.9); s.poly([(44,4),(55,1),(48,11),(47,7)],30,'iron',lambda x,y:2.); s.tube([(44,5),(40,3)],[.8,.5],30,'iron',lambda u,L:1.6)
    r['gun1']=small(56,34,lambda s:gun(s,1)); r['gun0']=small(56,34,lambda s:gun(s,0))
    r['plank']=small(40,12,lambda s:s.rect(3,3,36,8,8,'wood',lambda x,y:1.6 if y<4.4 else (-1.4 if (x*3+y)%31==0 else .2)+(('iron',0)[1])))
    return r
HO=(130,128); HWH=(330,236); HF=8
def horse_sheet():
    o=Image.new('RGBA',(HWH[0]*4,HWH[1]*2))
    for k in range(HF): s=S(); horse5(s,HO[0],HO[1],k/HF); o.paste(rgba(s).crop((0,0)+HWH),((k%4)*HWH[0],(k//4)*HWH[1]))
    return o
def data(im,n=0):
    import io,base64
    if n: im=im.quantize(n,method=Image.Quantize.FASTOCTREE)
    f=io.BytesIO(); im.save(f,'PNG'); return 'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode()
if __name__=='__main__':
    p=sys.argv[1]; T=things(); D={'back':data(rgba(back()),255),'front':data(rgba(front()),255),'horse':data(horse_sheet(),160)}; D.update({k:data(v) for k,v in T.items()})
    open(p,'w').write('// © 2026 Isaac Flake. All Rights Reserved.\n// The pictures of the beast wagon and its metal horse (made by previews/tools/wagon5.py; used by v4wagonart.js).\n(window.RW = window.RW || {}).v4wagonpics = {\n'+',\n'.join("  %s: '%s'"%(k,v) for k,v in D.items())+'\n};\n')
