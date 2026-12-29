# © 2026 Isaac Flake. All Rights Reserved.
# the rooms of the town (Caleb 2026-12-29, box 91: rooms8.py was "too cartoony": no dark lines around things, real wood, stone and iron, worn edges, dull colours, strong shadows; the guild hall is an old tavern). python3 rooms9.py <v4homepics.js> [preview.png]
import numpy as np, math, sys, io, base64, json
from PIL import Image
hx=lambda s:np.array([[int(q[i:i+2],16) for i in (0,2,4)] for q in s.split()],float)
R=dict(stone=hx('3b404c 575e6c 767e8c 9aa2ac'),wst=hx('1f222c 282c38 313644 3b4150'),wood=hx('4a3022 6e4a30 946843 b98c5c'),wwd=hx('241b1c 2f2425 3a2d2c 463734'),bone=hx('7d745e aca284 d6cdac f4eed6'),iron=hx('343b48 566072 8290a2 b8c4d0'),red=hx('571d2c 8c2f3a bd4a48 dd7a68'),green=hx('24452f 3a6c3e 5c9850 90c470'),blue=hx('223a5c 34598a 5286b4 8cbcd8'),hide=hx('594a3a 82705a ab977a cdbd9e'),grey=hx('45434a 68666c 8e8c90 b8b6b6'),gold=hx('7a5220 b0822e dcb44a f8e08c'),dark=hx('0e0f16 171922 20232e 2a2e3a'),scale=hx('1f4a4c 2f6e68 4c9886 86c4a4'),wax=hx('b0a890 d8d2ba f0ecd8 ffffff'),skull=hx('57565a 858279 b3ac99 d9d2ba'),purple=hx('3a2850 5a4078 8260a4 b48ccc'))
DULL=dict(red=.62,green=.5,blue=.5,purple=.45,gold=.6,scale=.5,wood=.72,hide=.7,bone=.7,skull=.7,wax=.6)
for k_ in R:   # dull, old colours, brown in the shadows; and more steps between dark and light
    g_=R[k_]@np.array([.3,.59,.11]); R[k_]=np.clip((g_[:,None]+(R[k_]-g_[:,None])*DULL.get(k_,.8))*np.array([1.,.965,.90])*.86,0,255)
R['wood']=R['wood']*np.array([.80,.80,.84]); R['wst']=np.array([[23,22,23],[36,34,33],[47,44,42],[60,56,52]],float); R['stone']=R['stone']*np.array([1.06,1.,.93])
NR=np.random.default_rng(5)
def noise(h,w,sy,sx):   # soft spots, sy x sx dots big
    a=NR.random((h//sy+3,w//sx+3)); Y=np.arange(h)/sy; X=np.arange(w)/sx; y=Y.astype(int); x=X.astype(int); fy=(Y-y)[:,None]; fx=(X-x)[None]; fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx); return (a[y][:,x]*(1-fx)+a[y][:,x+1]*fx)*(1-fy)+(a[y+1][:,x]*(1-fx)+a[y+1][:,x+1]*fx)*fy-.5
class Room:
    def tex(s,m,ram):   # how the material looks close by
        if not hasattr(s,'n1'): s.n1=noise(s.h,s.w,5,5); s.n2=noise(s.h,s.w,2,2); s.gh=noise(s.h,s.w,1,13)*.8+noise(s.h,s.w,2,30)*.7; s.gv=noise(s.h,s.w,13,1)*.8+noise(s.h,s.w,30,2)*.7; s.k=0
        s.k+=37; ys,xs=np.where(m)
        if len(ys)==0: return 0
        wide=(xs.max()-xs.min())>=(ys.max()-ys.min()); q=lambda n:np.roll(n,(s.k*3,s.k*7),(0,1))
        if ram in ('wood','wwd'): return q(s.gh if wide else s.gv)*1.5+q(s.n1)*.4
        if ram in ('stone','wst','skull','grey'): return q(s.n1)*1.0+q(s.n2)*.7
        if ram in ('iron','gold'): return q(s.n1)*.8+q(s.n2)*.4
        if ram in ('bone','hide'): return q(s.n1)*.9+q(s.n2)*.4
        if ram=='dark': return 0
        return q(s.n1)*.6
    def shade(s,ram,T):   # tones between the four of a colour, in half steps
        T=np.clip(np.round(T*2)/2,-.5,3.); lo=np.clip(np.floor(T),0,2).astype(int); f=(T-lo)[...,None]; return R[ram][lo]*(1-f)+R[ram][lo+1]*f if True else 0
    def __init__(s,w,h,fl): s.w,s.h,s.fl=w,h,fl; s.C=np.zeros((h,w,4)); s.E=np.zeros((h,w,4)); s.lamps=[]; s.Z=np.zeros((h,w)); s.z=5.; s.NX=np.zeros((h,w)); s.NY=np.zeros((h,w)); s.rnd=np.random.default_rng(w*3+h); s.src=[]
    def put(s,m,ram,t,x0=0,y0=0,bev=1,out=True,tone=None):   # one shape: light on its upper left edge, dark on its lower right one, and a dark line of its own colour around it
        H,W=m.shape; p=np.pad(m,3); ul=~(p[2:-4,3:-3]&p[3:-3,2:-4]) if bev else np.zeros_like(m); lr=~(p[4:-2,3:-3]&p[3:-3,4:-2]) if bev else np.zeros_like(m)
        T=np.full((H,W),float(t)) if tone is None else tone.astype(float); full=x0==0 and y0==0 and m.shape==s.Z.shape; T=T+(ul&m)*.6-(lr&m)*.9; T=T+(s.tex(m,ram) if full else 0); c=s.shade(ram,T)
        if out:
            q=p[3:-3,3:-3]; o=(p[2:-4,3:-3]|p[3:-3,2:-4]|p[2:-4,2:-4])&~q
            if full: s.C[o,:3]*=.42   # only a thin shadow below and to the right, no line all around
            elif 1: s.blit(o,np.broadcast_to(R[ram][0]*.3,(H,W,3)),x0,y0)
        s.blit(m,c,x0,y0)
        if x0==0 and y0==0 and m.shape==s.Z.shape and out:   # it is round at its edges: the side that looks at the light is lit
            s.Z[m]=np.maximum(s.Z[m]*0+s.z,s.Z[m]*.0+s.z); d=np.zeros(m.shape); e=m.copy(); nx=np.zeros(m.shape); ny=np.zeros(m.shape)
            for q in (1,2,3): L_=np.roll(m,q,1); R_=np.roll(m,-q,1); U_=np.roll(m,q,0); D_=np.roll(m,-q,0); nx+=(R_*1.-L_*1.)*-1; ny+=(D_*1.-U_*1.)*-1
            s.NX[m]=nx[m]/3; s.NY[m]=ny[m]/3
    def blit(s,m,c,x0,y0):
        H,W=m.shape; a,b=max(0,y0),min(s.h,y0+H); d,e=max(0,x0),min(s.w,x0+W)
        if a>=b or d>=e: return
        k=m[a-y0:b-y0,d-x0:e-x0]; s.C[a:b,d:e,:3][k]=c[a-y0:b-y0,d-x0:e-x0][k]; s.C[a:b,d:e,3][k]=255
    def grid(s): return np.mgrid[0:s.h,0:s.w].astype(float)
    def poly(s,P,ram,t=2,**k):
        Y,X=s.grid(); X+=.5; Y+=.5; m=np.zeros((s.h,s.w),bool); n=len(P)
        for i in range(n):
            (x0,y0),(x1,y1)=P[i],P[(i+1)%n]
            if y0==y1: continue
            m^=((Y>=min(y0,y1))&(Y<max(y0,y1))&(X<(x1-x0)*(Y-y0)/(y1-y0)+x0))
        s.put(m,ram,t,**k); return m
    def rect(s,x0,y0,x1,y1,ram,t=2,**k): m=np.zeros((s.h,s.w),bool); m[max(0,y0):y1,max(0,x0):x1]=1; s.put(m,ram,t,**k); return m
    def ell(s,x,y,rx,ry,ram,t=2,**k): Y,X=s.grid(); m=((X-x)/(rx+.3))**2+((Y-y)/(ry+.3))**2<=1; s.put(m,ram,t,**k); return m
    def tube(s,P,r0,r1,ram,t=2,**k):
        Y,X=s.grid(); P=[np.array(p,float) for p in P]; n=len(P)-1; m=np.zeros((s.h,s.w),bool); N=90
        for j in range(N):
            u=j/(N-1)*n; i=min(n-1,int(u)); f=u-i; a,b=P[i],P[i+1]; p0=P[i-1] if i else 2*a-b; p3=P[i+2] if i+2<=n else 2*b-a; q=.5*((2*a)+(-p0+b)*f+(2*p0-5*a+4*b-p3)*f*f+(-p0+3*a-3*b+p3)*f**3); r=r0+(r1-r0)*j/(N-1); m|=(X-q[0])**2+(Y-q[1])**2<=r*r+.2
        s.put(m,ram,t,**k); return m
    def dot(s,x,y,ram,t,w=1,h=1): s.C[y:y+h,x:x+w,:3]=R[ram][t]; s.C[y:y+h,x:x+w,3]=255
    def dk(s,x0,y0,x1,y1,a=.35): s.C[y0:y1,x0:x1,:3]*=1-a
    def tooth(s,x,y,l,w=2,ram='bone',up=1,bend=0): s.tube([(x,y),(x+bend*.4,y+l*up*.5),(x+bend,y+l*up)],w,.3,ram,2)
    # the blocks the room is made of, 16 x 16 with worn corners, and the darker wall behind
    def masonry(s,x0,y0,x1,y1,ram='stone',t=1.6,hs=(9,12,10,14,11)):   # rough stones that fit, none like the other
        y=y0; row=0; s.C[y0:y1,x0:x1,:3]=R[ram][0]*.45; s.C[y0:y1,x0:x1,3]=255
        while y<y1:
            h=hs[row%len(hs)]; x=x0-int(s.rnd.integers(0,14))
            while x<x1:
                w=int(s.rnd.integers(11,26)); a,b,c,d=max(x0,x),min(x1,x+w-1),y,min(y1,y+h-1)
                if b-a>1 and d-c>1:
                    m=np.zeros((s.h,s.w),bool); m[c:d,a:b]=1
                    for q in ((c,a),(c,b-1),(d-1,a),(d-1,b-1)): m[q]=0
                    if s.rnd.random()<.3: m[c,a:a+int(s.rnd.integers(1,5))]=0
                    s.put(m,ram,t+s.rnd.uniform(-.45,.45),out=False)
                x+=w
            y+=h; row+=1
    def planks(s,x0,y0,x1,y1,ram='wood',t=1.2,vert=False,wd=(9,12,8,11)):   # boards, some lower, some darker, gaps between them
        i=0; p=x0 if vert else y0; e=x1 if vert else y1
        while p<e:
            w=wd[(i*3+x0)%len(wd)]; q=min(e,p+w); s.C[(y0 if vert else p):(y1 if vert else q),(p if vert else x0):(q if vert else x1),:3]=R[ram][0]*.35; m=np.zeros((s.h,s.w),bool); m[(y0 if vert else p):(y1 if vert else q-1),(p if vert else x0):(q-1 if vert else x1)]=1; s.put(m,ram,t+s.rnd.uniform(-.4,.4),out=False); p=q; i+=1
    def plaster(s,x0,y0,x1,y1):   # smoke-stained plaster, broken off in places so that the stones show
        s.masonry(x0,y0,x1,y1,'wst',2.2); m=np.zeros((s.h,s.w),bool); n=noise(s.h,s.w,13,17)+noise(s.h,s.w,5,6)*.5; m[y0:y1,x0:x1]=n[y0:y1,x0:x1]<.24; R.setdefault('plas',np.array([[44,37,29],[66,56,43],[86,73,56],[104,90,70]],float)); s.put(m,'plas',1.5+n*1.2,out=True,tone=1.45+n*1.3)
    def wall(s,wood,style='stone'):
        s.C[:,:,3]=255; z=s.z; s.z=0.
        if style=='plank': s.planks(0,0,s.w,s.fl,'wwd',1.6,True,(13,10,15,12))
        elif style=='plaster': s.plaster(0,0,s.w,s.fl)
        else: s.masonry(0,0,s.w,s.fl,'wst',1.6,(11,14,12,16,13))
        for x0,y0,x1,y1 in wood: s.planks(x0,y0,x1,y1,'wwd',2.,False,(9,8,10,9))
        s.z=z; s.Z[:]=0
    def frame(s,ram='stone'):
        s.z=9.; s.masonry(0,0,10,s.fl); s.masonry(s.w-10,0,s.w,s.fl); s.planks(0,0,s.w,9,'wood',1.); s.rect(0,8,s.w,16,'wood',1.6)
        for x in range(22,s.w-10,58): s.poly([(x,5),(x+9,5),(x+9,20),(x+1,21)],'wood',1.3)
        s.planks(0,s.fl,s.w,s.fl+8,'wood',2.,False,(8,)); [s.C.__setitem__((slice(s.fl+1,s.fl+8),x,slice(0,3)),R['wood'][0]*.4) for x in np.cumsum(s.rnd.integers(22,47,60)) if x<s.w]; s.masonry(0,s.fl+8,s.w,s.h,'stone',1.); s.Z[s.fl:]=9.; s.z=5.; s.NY[s.fl:s.fl+3]=-1
    def light(s,x,y,r,a=1.,c=(1,.93,.80)): s.src.append((x,y,r,a,c))
    def lit(s,amb=(.20,.21,.27),gain=2.):   # real light: weaker with the distance, things throw shadows on the wall and on each other, and only the side that looks at a lamp is bright. In steps, 2 x 2 dots
        k=2; h,w=s.h//k,s.w//k; Z=s.Z[::k,::k]; NX,NY=s.NX[::k,::k],s.NY[::k,::k]; Y,X=np.mgrid[0:h,0:w].astype(float); L=np.zeros((h,w,3)); fl=s.fl//k
        for x,y,r_,a,c in s.src:
            lx,ly,lz=x/k,y/k,(13. if r_<90 else 17.); dx,dy=lx-X,ly-Y; dz=lz-Z; D=np.sqrt(dx*dx+dy*dy+dz*dz); f=1/(1+(np.hypot(dx,dy)/(r_/k*.36))**2)*np.clip(1.25-np.hypot(dx,dy)/(r_/k)*1.05,0,1); sh=np.ones((h,w))
            for u in np.linspace(.06,.86,26):
                sx=np.clip((X+dx*u).round().astype(int),0,w-1); sy=np.clip((Y+dy*u).round().astype(int),0,h-1); sh=np.minimum(sh,np.clip(1-(Z[sy,sx]-(Z+dz*u)-.4)*1.2,.05,1))
            ndl=np.clip((dz+NX*dx*.55+NY*dy*.55)/np.maximum(D,1)*.9+.32,.12,1.25); L+=(f*sh*ndl*a*gain)[...,None]*np.array(c)
        ao=np.zeros((h,w))   # corners and the wall just beside things are darker
        for q,v in ((1,.10),(2,.08),(4,.06)): 
            for ax,sg in ((0,1),(1,1),(1,-1)): ao+=np.clip(np.roll(Z,q*sg,ax)-Z,0,6)/6*v
        ao[:14//k+6]+=np.linspace(.35,0,14//k+6)[:,None]; L=(L+np.array(amb))*(1-np.clip(ao,0,.6))[...,None]; L[fl+8:]*=.72; L=L/np.maximum(1,L.max(2))[...,None]
        q=L.max(2); q2=np.floor(q*13+.5)/13; L=L*(q2/np.maximum(q,1e-3))[...,None]; return np.clip(L.repeat(k,0).repeat(k,1)[:s.h,:s.w],0,1)*255
    def glow(s,m,col): s.E[m]=tuple(col)+(255,)
    def lantern(s,x,y,l=8,r=74): s.rect(x,16,x+1,y,'iron',1,out=False,bev=0); s.rect(x-3,y,x+4,y+2,'iron',2); s.rect(x-2,y+2,x+3,y+9,'gold',3,bev=0); s.rect(x-3,y+9,x+4,y+11,'iron',1); m=np.zeros((s.h,s.w),bool); m[y+2:y+9,x-2:x+3]=1; s.glow(m,(255,224,150)); m[:]=0; m[y+4:y+8,x-1:x+2]=1; s.glow(m,(255,250,220)); s.lamps.append([x,y+5,30,0]); s.light(x,y+6,r,.85)
    def door(s,x0,x1,y0):
        f=s.fl; cx=(x0+x1)/2; s.poly([(x0-4,f),(x0-4,y0+9),(x0+4,y0-2),(cx,y0-6),(x1-4,y0-2),(x1+4,y0+9),(x1+4,f)],'stone',1); s.poly([(x0,f),(x0,y0+10),(x0+6,y0+2),(cx,y0-1),(x1-6,y0+2),(x1,y0+10),(x1,f)],'wood',2)
        for i in range(1,4): x=x0+i*(x1-x0)//4; s.rect(x,y0+3,x+1,f,'wood',0,bev=0,out=False)
        for y in (y0+17,f-13): s.rect(x0,y,x1-7,y+3,'iron',1); s.dot(x0+3,y+1,'iron',3); s.dot(x1-12,y+1,'iron',3)
        s.ell(x1-5,f-26,1.6,1.6,'gold',2)
def furhide(s,P,ram='hide',t=2,step=3):   # a hide: calm, only its edge is ragged
    m=s.poly(P,ram,t); return m
# ================================================================ your house
def home():
    s=Room(256,176,144); s.wall([(118,16,172,34),(196,88,244,124)]); s.frame()
    s.door(18,50,86)
    # a small skull with horns over the door, nailed on a bit crooked
    s.tube([(28,70),(21,67),(18,59),(21,53)],2,.7,'bone',1); s.tube([(39,71),(46,69),(50,61),(48,54)],2,.7,'bone',1); s.poly([(27,67),(30,63),(38,64),(41,68),(39,74),(37,76),(36,81),(31,80),(31,76),(28,73)],'bone',2); s.rect(30,70,33,73,'dark',0,bev=0,out=False); s.rect(35,71,38,74,'dark',0,bev=0,out=False)
    # by the door, where you need it: the stand, a coil of rope on a peg
    s.rect(63,102,66,142,'wood',2); s.rect(56,141,73,144,'wood',2); s.tube([(54,109),(59,112),(70,112),(75,108)],1.4,1.4,'bone',2); s.ell(64,100,3,4,'wood',2); s.rect(74,70,77,72,'wood',3); s.ell(75,79,5,7,'hide',2); s.ell(75,79,2.4,4.2,'wst',1,bev=0); s.tube([(78,84),(80,92)],.7,.7,'hide',2)
    # the fireplace. The wood for it is stacked against its side, a shelf is built onto the chimney
    X0,X1=90,132; s.poly([(93,16),(94,60),(91,88),(131,88),(129,56),(130,16)],'stone',1)
    for x,y,w,h in ((96,20,12,8),(111,24,15,9),(98,36,9,7),(97,72,14,9),(115,74,12,8),(120,42,8,8)): s.rect(x,y,x+w,y+h,'stone',2,out=False)
    s.poly([(89,144),(89,92),(133,92),(133,144)],'stone',2); [s.rect(x,y,x+w,y+1,'stone',0,bev=0,out=False) for x,y,w in ((90,104,8),(90,119,7),(90,132,8),(124,101,9),(125,115,8),(124,130,9))]; s.poly([(98,144),(98,112),(102,105),(111,102),(120,105),(124,112),(124,144)],'dark',0,bev=0); s.rect(88,140,134,144,'stone',3)
    s.tube([(103,139),(118,138)],2,2,'wood',1); s.tube([(105,136),(119,139)],1.8,1.8,'wood',2)
    s.poly([(86,93),(86,88),(136,88),(136,94)],'wood',2); s.poly([(101,46),(121,45),(122,69),(100,70)],'wood',1); s.rect(103,48,120,67,'wood',0,out=False,bev=0)
    for x,y in ((80,141),(86,141),(77,136),(83,136),(89,136),(81,131),(87,131)): s.ell(x,y,2.7,2.7,'wood',2); s.dot(x-1,y-1,'wood',3,2,2); s.dot(x,y,'wood',1)
    s.rect(92,81,94,88,'wax',2); m=np.zeros((s.h,s.w),bool); m[78:81,92:94]=1; s.glow(m,(255,220,120)); s.rect(97,84,102,88,'blue',2); s.tube([(124,87),(127,82),(132,80)],2.2,.7,'bone',2); s.lamps.append([93,79,20,0]); s.light(93,78,34,.5); s.tube([(134,143),(138,112)],.8,.8,'iron',2); s.rect(136,109,141,112,'iron',2)   # a candle, a mug, a horn, the poker
    # the window, with what is needed at the sill
    wx,wy,ww,wh=144,37,36,38; s.rect(wx-4,wy-4,wx+ww+4,wy+wh+4,'wood',2); s.C[wy:wy+wh,wx:wx+ww]=0; s.rect(wx+17,wy,wx+19,wy+wh,'wood',1,bev=0,out=False); s.rect(wx,wy+17,wx+ww,wy+19,'wood',1,bev=0,out=False); s.rect(wx-7,wy+wh+3,wx+ww+6,wy+wh+6,'wood',3); s.tube([(wx-8,wy-7),(wx+ww+7,wy-6)],1.5,1.5,'wood',2); s.poly([(wx-5,wy-6),(wx+10,wy-6),(wx+8,wy+8),(wx+1,wy+20),(wx+2,wy+34),(wx-2,wy+31),(wx-6,wy+36)],'red',2); s.rect(wx-5,wy+18,wx+3,wy+21,'gold',2)
    s.poly([(wx+21,wy+wh+3),(wx+20,wy+wh-5),(wx+30,wy+wh-5),(wx+29,wy+wh+3)],'red',1); [s.tube([(wx+25,wy+wh-6),(wx+25+d*.6,wy+wh-12),(wx+25+d,wy+wh-13+abs(d))],1,.6,'green',2) for d in (-7,-2,3,7)]
    # the bed is a cupboard in the corner: roof, back wall, a board with books, drawers below, one curtain
    s.rect(193,86,243,132,'wwd',2,bev=0); [s.rect(x,88,x+1,130,'wwd',0,bev=0,out=False) for x in (203,214,226,235)]; s.rect(196,103,241,106,'wood',1); [s.rect(x,103-h,x+w,103,r,2) for x,w,h,r in ((214,4,9,'red'),(218,3,8,'green'),(221,4,10,'purple'))]; s.poly([(226,103),(228,94),(231,95),(229,103)],'blue',2); s.ell(236,99,3,4,'scale',2)
    s.poly([(192,133),(192,126),(240,126),(240,133)],'wax',1); s.poly([(228,127),(227,121),(231,117),(238,117),(240,120),(240,127)],'wax',2)
    s.poly([(192,134),(191,125),(195,120),(203,118),(211,120),(219,118),(227,120),(230,125),(229,134),(225,137),(219,134),(211,137),(203,134),(197,137)],'blue',2); s.tube([(192,127),(204,124),(216,126),(229,124)],.6,.6,'blue',1,out=False,bev=0); s.poly([(200,127),(207,126),(208,132),(201,133)],'red',2,out=False)
    s.rect(188,133,244,144,'wood',2); s.rect(194,136,214,142,'wood',1); s.rect(218,136,238,142,'wood',1); s.dot(203,138,'gold',2,3,1); s.dot(227,138,'gold',2,3,1); s.rect(188,82,193,144,'wood',2); s.rect(241,82,245,144,'wood',1); s.poly([(184,84),(187,77),(246,77),(248,84)],'wood',2); s.rect(190,72,212,77,'wood',1); s.rect(195,67,208,72,'hide',2); s.rect(200,67,202,72,'wood',1,bev=0,out=False)   # a box and a roll on the roof
    s.poly([(193,84),(205,84),(204,94),(199,104),(200,118),(196,122),(193,119)],'red',2); s.rect(193,103,200,106,'gold',2)
    # the chest at its foot, with a shirt thrown over it, and boots
    s.poly([(161,144),(161,130),(164,125),(184,125),(187,130),(187,144)],'wood',2); s.rect(161,132,187,133,'wood',0,bev=0,out=False); s.rect(164,125,168,144,'iron',2); s.rect(180,125,184,144,'iron',2); s.rect(171,130,176,136,'gold',2); s.poly([(176,123),(189,122),(190,131),(186,138),(184,132),(180,134),(177,129)],'green',2)
    # the pets' basket stands where it is warm
    s.poly([(136,144),(134,136),(137,132),(156,132),(159,136),(157,144)],'gold',1); [s.rect(135+(i%2)*2+i*0,135+i*3,158-(i%2)*2,136+i*3,'gold',0,bev=0,out=False) for i in range(3)]; s.ell(146.5,132,11.5,3,'gold',2); s.ell(146.5,131.5,9,2.4,'red',2,out=False); s.tube([(152,147),(159,148)],1.1,1.1,'bone',3); s.ell(152,146,1.2,1.2,'bone',3); s.ell(159,149,1.2,1.2,'bone',3)
    s.lantern(178,28); s.lantern(82,30)
    furhide(s,[(80,146),(84,143),(141,143),(146,147),(140,149),(136,152),(128,149),(112,152),(98,149),(90,152),(86,149)],'hide',2) if 0 else s.poly([(92,146),(95,144),(130,144),(134,147),(131,151),(122,150),(113,152),(103,150),(95,151)],'hide',2); s.light(111,122,130,1.0,(1,.84,.62)); s.light(161,56,44,.32,(.6,.8,1)); s.light(222,112,60,.3)
    return s,dict(lamps=s.lamps+[[111,131,58,0]],win=[wx,wy,ww,wh],fire=[111,137],board=[222,114],stand=[129,198],spots=dict(bed=216,chest=172,nest=146,fire=112,stand=64))
# ================================================================ the smith
def smith():
    s=Room(288,176,144); s.wall([(98,34,166,106)]); s.frame(); s.door(18,50,86)
    # a giant weapon nobody has finished: as high as the room
    s.poly([(62,144),(60,58),(66,34),(73,48),(78,60),(77,144)],'stone',2); s.poly([(72,144),(72,56),(78,61),(77,144)],'iron',2,out=False); [s.poly([(77,y),(83,y+4),(77,y+8)],'bone',2) for y in (66,79,92)]; [s.rect(58,y,81,y+2,'hide',2) for y in (106,111,128)]; s.poly([(60,58),(60,74),(66,70),(65,62)],'dark',1,out=False,bev=0)
    # the barrel, always steaming a little
    s.poly([(80,144),(78,133),(80,122),(98,122),(100,133),(98,144)],'wood',2); s.rect(79,126,99,128,'iron',2); s.rect(79,138,99,140,'iron',2); s.ell(89,122,9,2,'blue',2)
    # the wall for the weapons stays empty here; they hang there in the game. The anvil on its stump
    s.poly([(128,144),(130,132),(152,132),(154,144)],'wood',1); s.poly([(122,117),(158,117),(157,121),(150,124),(149,129),(153,132),(131,132),(134,129),(133,124),(126,122)],'iron',2)
    # the head of something like a dragon, up to the ceiling. The fire burns in its mouth
    s.poly([(178,144),(182,116),(262,104),(288,96),(288,144)],'dark',0,bev=0)
    s.tube([(276,46),(280,34),(292,28)],7,5,'skull',1); s.tube([(258,42),(262,28),(274,17),(292,13)],7,2,'skull',2); s.tube([(240,46),(240,34),(247,24)],4,.8,'skull',1); s.tube([(192,64),(186,52),(190,41)],5,.7,'skull',2)
    s.poly([(290,42),(272,36),(252,38),(238,45),(228,54),(212,57),(196,61),(182,66),(173,73),(169,84),(171,97),(178,96),(190,91),(206,93),(221,97),(236,95),(246,102),(255,114),(270,120),(290,120)],'skull',2)
    s.poly([(170,86),(182,82),(200,82),(222,86),(240,84),(252,92),(262,106),(290,108),(290,120),(270,120),(255,114),(246,102),(236,95),(221,97),(206,93),(190,91),(178,96),(171,97)],'skull',1,out=False,bev=0)
    s.poly([(238,60),(264,57),(268,66),(260,76),(248,76),(241,69)],'dark',0,bev=0); s.poly([(219,62),(233,49),(254,43),(279,47),(276,58),(258,59),(240,66),(228,69)],'skull',3)   # the eye, and the heavy brow over it
    s.poly([(175,76),(187,70),(189,75),(181,82)],'dark',0,bev=0); s.poly([(266,84),(278,80),(285,90),(279,104),(270,100)],'dark',1,bev=0); s.poly([(204,66),(222,68),(216,73),(200,72)],'skull',3,out=False,bev=0)
    [s.tube(q,.6,.4,'skull',0,out=False,bev=0) for q in ([(232,72),(228,79),(232,86)],[(252,38),(250,42),(253,47)],[(212,58),(210,63)])]
    [s.tube([(x,y),(x+4,y-h*.6),(x+9,y-h)],2.6,.5,'skull',1) for x,y,h in ((214,57,9),(226,52,12),(204,60,7))]; s.poly([(170,92),(190,88),(214,91),(240,92),(256,108),(252,110),(236,99),(206,97),(178,99)],'dark',2,out=False,bev=0)
    s.poly([(241,63),(268,60),(266,69),(256,74),(246,70)],'dark',0,bev=0); s.tube([(262,78),(256,86),(258,94)],.6,.4,'skull',0,out=False,bev=0); s.tube([(246,78),(241,86)],.6,.4,'skull',0,out=False,bev=0)
    for x,l,w,c in ((173,25,3.8,3),(182,8,1.8,0),(189,17,2.8,2),(197,7,1.7,0),(203,20,3,2),(211,8,1.7,1),(217,14,2.4,1),(224,5,1.8,0),(230,12,2.2,-1),(237,7,1.7,-1),(243,9,1.8,-2)): s.tooth(x,94+(x>210)*2-(x in(185,195))*3,l,w,bend=c)
    # what is left over lies in a heap before the jaw, handles stick out of it; tongs lean on the stump; a claw hangs on a chain
    s.tube([(170,140),(176,122)],1.1,1.1,'wood',2); s.rect(172,117,181,122,'iron',2); s.poly([(154,144),(158,137),(165,132),(173,134),(181,139),(184,144)],'scale',1); [s.ell(x,y,3,2,'scale',q) for x,y,q in ((161,140,2),(168,136,3),(173,140,2),(164,143,3),(178,142,2))]; s.tube([(156,143),(159,135),(166,129)],1.8,.7,'bone',2); s.tube([(176,142),(180,136),(179,129)],1.6,.6,'bone',3)
    s.tube([(124,143),(131,123)],.8,.8,'iron',2); s.tube([(127,143),(130,123)],.8,.8,'iron',1); s.tube([(102,143),(104,126)],.9,.9,'wood',2); s.rect(99,121,110,127,'iron',2)
    [s.rect(170+(y//3)%2,y,172+(y//3)%2,y+2,'iron',2,out=False,bev=0) for y in range(16,38,3)]; s.tube([(171,38),(167,46),(171,55),(178,60)],3,.7,'bone',2)
    s.rect(24,60,52,63,'wood',2); s.rect(28,63,30,67,'wood',1); s.rect(47,63,49,67,'wood',1); s.poly([(26,60),(28,55),(38,55),(40,60)],'iron',2); s.poly([(30,55),(32,51),(38,51),(39,55)],'gold',2); s.rect(43,51,49,60,'red',2)   # bars and a jar over the door
    s.lantern(108,26,r=88); s.light(214,118,140,1.1,(1,.80,.55)); s.light(140,110,70,.25)
    return s,dict(smithLamps=s.lamps+[[214,116,70,0]],jaw=[172,110],eye=[253,67],nose=[180,76],mouth=[214,128])
# ================================================================ things for the shelves: (what, left, standing on y). They stand close together
def thing(s,k,x,y,c='blue',w=7,h=11):
    if k=='jar': s.rect(x,y-h,x+w,y,c,2); s.rect(x+1,y-h-2,x+w-1,y-h,'wood',2); s.dot(x+1,y-h+2,c,3,1,h-5); return x+w+1
    if k=='live': s.rect(x,y-h,x+w,y,'wst',3); s.rect(x+1,y-h+2,x+w-1,y-1,c,0,bev=0,out=False); s.rect(x,y-h-2,x+w,y-h,'iron',2); s.dot(x+1,y-h+2,'iron',3,1,h-4); s.jars.append([x+1,y-h+3,w-2,h-4]); s.dot(x+w-2,y-h+3,'iron',2,1,3); return x+w+1
    if k=='skull': s.poly([(x,y-6),(x+2,y-10),(x+8,y-10),(x+10,y-6),(x+9,y-3),(x+7,y),(x+3,y),(x+2,y-3)],'bone',2); s.dot(x+2,y-7,'dark',0,2,2); s.dot(x+6,y-7,'dark',0,2,2); return x+12
    if k=='horn': s.tube([(x+3,y-2),(x+4,y-9),(x+9,y-14)],2.6,.6,'bone',2); return x+10
    if k=='books': [s.rect(x+i*4,y-9-(i*5%4),x+3+i*4,y,('red','green','purple','blue')[(i+w)%4],2) for i in range(3)]; return x+13
    if k=='box': s.rect(x,y-h,x+w,y,'wood',2); s.rect(x+1,y-h+3,x+w-1,y-h+4,'wood',0,bev=0,out=False); return x+w+1
    if k=='sack': s.poly([(x,y),(x+1,y-7),(x+4,y-10),(x+9,y-9),(x+11,y-5),(x+11,y)],'hide',2); s.rect(x+4,y-12,x+8,y-10,'hide',1); return x+13
    if k=='rope': s.ell(x+6,y-6,6,6,'hide',2); s.ell(x+6,y-6,2.5,2.5,'wst',0,bev=0); return x+13
    if k=='wheel': s.ell(x+9,y-9,8,8,'wood',2); s.ell(x+9,y-9,5,5,'wst',1,bev=0); s.rect(x+8,y-18,x+10,y,'wood',2,out=False); s.rect(x,y-10,x+18,y-8,'wood',2,out=False); s.ell(x+9,y-9,2,2,'gold',2,out=False); return x+19
    if k=='shell': s.ell(x+5,y-5,5,5,'purple',2); s.ell(x+4,y-5,2,2,'purple',3,out=False,bev=0); return x+12
    if k=='egg': s.ell(x+4,y-6,4,6,'scale',2); return x+10
    if k=='claw': s.tube([(x+1,y-1),(x+6,y-3),(x+12,y-9)],2.6,.5,'skull',2); s.tube([(x+4,y-1),(x+9,y-2),(x+14,y-5)],2,.5,'skull',1); return x+15
    if k=='helm': s.ell(x+7,y-7,7,7,'gold',1); s.ell(x+8,y-7,3.4,3.4,'blue',0); s.rect(x+1,y-2,x+13,y,'gold',2); return x+15
    if k=='tube': s.poly([(x,y-5),(x+14,y-7),(x+14,y),(x,y-1)],'gold',2); s.rect(x+5,y-6,x+7,y,'gold',1,out=False); return x+16
    if k=='maps': [s.ell(x+3+i*5,y-2.6,2.4,2.4,'wax',1+i%2) for i in range(3)]; s.ell(x+5.6,y-7,2.4,2.4,'wax',2); return x+17
    if k=='bottle': s.rect(x,y-7,x+5,y,c,2); s.rect(x+1,y-11,x+4,y-7,c,2); return x+6
    return x
def shop():
    s=Room(256,176,144); s.jars=[]; s.wall([]); s.frame(); s.door(18,50,86)
    s.rect(64,24,244,144,'wwd',1,bev=0); rows=[(46,[('box',0,10,9),('jar','red',7,12),('skull',),('wheel',),('live','green',15,18),('sack',),('bottle','blue'),('bottle','purple'),('live','red',13,16),('claw',),('books',0,2,0),('horn',),('rope',)]),
      (70,[('live','blue',16,19),('books',0,1,0),('egg',),('egg',),('helm',),('jar','gold',8,11),('live','purple',12,17),('maps',),('skull',),('jar','blue',6,13),('live','green',16,18),('tube',)]),
      (94,[('sack',),('sack',),('bottle','green'),('live','red',14,18),('horn',),('jar','green',7,14),('jar','purple',6,10),('claw',),('box',0,12,10),('live','blue',13,17),('books',0,3,0),('jar','blue',8,12),('egg',)]),
      (118,[('box',0,15,12),('rope',),('jar','gold',7,10),('skull',),('box',0,11,14)])]
    for y,L in rows:
        s.dk(65,y-20,243,y-14,.3); x=68
        for q in L:
            k=q[0]; c=q[1] if len(q)>1 and q[1] else 'blue'; w,h=(q[2],q[3]) if len(q)>3 else (7,11)
            if x>228: break
            x=thing(s,k,x,y,c,w,h) if len(q)>3 else thing(s,k,x,y,c)
        s.rect(64,y,244,y+3,'wood',2)
    for x in (63,151,241): s.rect(x,22,x+4,144,'wood',2)
    s.rect(60,18,248,23,'wood',3)
    s.lantern(56,34,r=80); s.lantern(150,29,r=100); s.light(222,110,70,.5); s.light(158,108,70,1.0)
    return s,dict(shopLamps=s.lamps,jars=s.jars)
def shopfront():   # in front of Old Brine: the counter with a scale and a bell; and beside it something under a cloth
    s=Room(256,176,144); s.poly([(120,117),(203,116),(203,122),(120,122)],'wood',3); s.poly([(123,122),(200,122),(200,144),(123,144)],'wood',2); [s.rect(x,123,x+1,143,'wood',0,bev=0,out=False) for x in (138,155,170,186)]; s.poly([(126,122),(152,122),(151,134),(145,138),(140,133),(133,137),(127,133)],'red',2); [s.tube([(133+i*5,125),(131+i*5,131)],.7,.4,'wax',2,out=False) for i in range(3)]
    s.rect(180,106,182,116,'gold',2); s.rect(173,106,190,108,'gold',2); s.poly([(170,111),(178,111),(176,114),(172,114)],'gold',2); s.poly([(185,112),(193,112),(191,115),(187,115)],'gold',2); s.rect(176,114,187,117,'gold',1); s.poly([(128,117),(129,112),(132,110),(135,112),(136,117)],'gold',3); s.rect(160,112,168,117,'blue',2); s.rect(159,110,169,112,'blue',3); return s
def cloth():
    s=Room(40,56,56); s.poly([(4,56),(5,34),(9,20),(14,10),(21,6),(28,9),(33,19),(36,33),(37,56),(33,53),(28,56),(22,53),(16,56),(10,53)],'purple',1); s.tube([(14,14),(11,30),(12,50)],.7,.5,'purple',0,out=False,bev=0); s.tube([(27,14),(29,30),(26,52)],.7,.5,'purple',0,out=False,bev=0); s.tube([(20,10),(19,24),(21,38)],.9,.5,'purple',2,out=False,bev=0); return s
def ladder():
    s=Room(24,130,130); s.rect(3,0,6,122,'wood',2); s.rect(17,0,20,122,'wood',2); [s.rect(5,y,18,y+3,'wood',3) for y in range(8,120,13)]; [s.ell(x,125,3.4,3.4,'iron',2) for x in (4,18)]; s.rect(1,0,8,3,'iron',2); s.rect(15,0,22,3,'iron',2); return s
# ================================================================ the guild hall
def hall():   # an old tavern that hunters have used for a hundred years: smoky plaster between crooked timbers, kegs, a hearth, candles on wagon wheels
    W=672; s=Room(W,288,256); s.wall([],'plaster'); s.frame(); s.z=1.5
    s.planks(10,204,W-10,256,'wwd',1.9,True,(9,12,10,8,11)); s.rect(10,200,W-10,205,'wood',1.2)   # boards up to the hip
    s.z=5.
    for x in (150,274,440,650): s.poly([(x,16),(x+13,16),(x+12,120),(x+13,256),(x+1,256),(x,150)],'wood',1.3); s.poly([(x+12,58),(x+12,44),(x+34,20),(x+45,20)],'wood',1.); s.poly([(x+1,58),(x+1,44),(x-21,20),(x-32,20)],'wood',1.)
    s.rect(10,112,150,119,'wood',1.); s.poly([(12,200),(18,200),(72,119),(64,119)],'wood',.8); s.rect(163,140,274,146,'wood',1.); s.poly([(452,200),(446,200),(520,151),(530,151)],'wood',.8)
    s.rect(10,24,W-10,33,'wood',1.4); s.rect(10,40,W-10,44,'wood',.9)
    f=256
    # a small window by the door, dusty, with evening behind it
    s.rect(22,130,60,178,'wood',1.2); s.rect(26,134,56,174,'dark',1,bev=0); m=np.zeros((s.h,s.w),bool); [m.__setitem__((slice(135+j*13,146+j*13),slice(27+i*10,35+i*10)),True) for i in range(3) for j in range(3)]; s.C[m,:3]=np.array([92,104,118]); s.C[137:143,28:30,:3]=[130,140,146]; s.C[150:154,48:50,:3]=[120,130,138]; s.light(41,154,60,.35,(.7,.85,1))
    # the double door, black iron, worn at the bottom
    s.poly([(46,f),(46,192),(54,178),(82,171),(110,178),(118,192),(118,f)],'stone',1.); s.poly([(53,f),(53,194),(60,184),(82,178),(104,184),(111,194),(111,f)],'wood',1.4); s.rect(81,179,83,f,'wood',-.4,bev=0,out=False); [s.rect(x,187,x+1,f,'wood',.2,bev=0,out=False) for x in (62,71,92,101)]; [(s.rect(a_,y,b_,y+4,'iron',.6),s.dot(a_+3,y+1,'iron',2),s.dot(b_-4,y+1,'iron',2)) for y in (200,238) for a_,b_ in ((53,76),(88,111))]; s.ell(77,220,2,2.6,'iron',2); s.ell(87,220,2,2.6,'iron',2); [s.rect(x,y,x+5,y+2,'wood',2.4,out=False,bev=0) for x,y in ((56,251),(90,252),(102,250))]
    # three spears lean in the corner, cloaks hang on pegs
    [(s.tube([(x,254),(x+d,128+d)],1,1,'wood',1.6),s.poly([(x+d-2,131+d),(x+d+1,116+d),(x+d+4,131+d)],'iron',1.6)) for x,d in ((14,3),(20,5),(24,2))]
    s.rect(122,146,148,149,'wood',1.4); [(s.rect(x,149,x+2,153,'iron',1),s.poly([(x-4,152),(x+5,152),(x+7,170),(x+6,h),(x+1,h-3),(x-3,h+1),(x-6,h-4),(x-5,170)],c,1.)) for x,h,c in ((127,196,'green'),(140,189,'red'))]
    # barrels
    [(s.poly([(x,256),(x-2,246),(x,234),(x+17,234),(x+19,246),(x+17,256)],'wood',1.4),s.rect(x-1,238,x+18,240,'iron',.8),s.rect(x-1,250,x+18,252,'iron',.8)) for x in (121,)]
    # a map drawn by many hands, notes pinned over each other
    s.poly([(170,152),(214,150),(216,192),(206,197),(198,194),(171,196)],'hide',1.6); [s.tube(q,.7,.5,'hide',-.3,out=False,bev=0) for q in ([(175,186),(184,174),(192,178),(200,166),(210,162)],[(184,174),(182,162),(190,156)],[(192,178),(196,188),(206,190)])]; [s.poly([(x,y),(x+10,y+dy),(x+10-dy,y+13),(x-dy,y+13-dy)],'wax',q) for x,y,dy,q in ((219,151,1,1),(227,156,-1,1.6),(218,166,1,.8),(229,172,1,1.3))]
    # the bar: three kegs on a rack behind it, mugs on hooks, the counter black from a hundred years of elbows
    s.rect(236,212,300,216,'wood',1.4)
    for x in (247,267,287): s.ell(x,202,9.5,9.5,'wood',1.4); s.ell(x,202,7,7,'wood',.7,out=False); s.rect(x-1,193,x+1,211,'wood',.2,out=False,bev=0); s.rect(x-1,207,x+2,212,'gold',1.6)
    s.rect(238,176,298,179,'wood',1.4); xx=240
    for q in (('bottle','green'),('bottle','blue'),('jar','gold',6,9),('bottle','green'),('skull',),('bottle','red'),('jar','red',6,8)): xx=thing(s,q[0],xx,176,q[1] if len(q)>1 else 'blue',*(q[2:] if len(q)>2 else (7,11)))
    s.poly([(234,226),(304,226),(304,231),(234,231)],'wood',2.); s.planks(237,231,301,256,'wood',.9,True,(9,8,10,9)); [(s.rect(x,219,x+5,226,'wood',1.8),s.dot(x+1,218,'wax',2,3,1)) for x in (242,262,291)]; s.poly([(272,226),(273,221),(280,221),(281,226)],'iron',1.6)
    # what the captain sits on: an old barrel, not a throne
    s.poly([(194,256),(190,243),(194,227),(234,227),(238,243),(234,256)],'wood',1.5); [s.rect(191,y,237,y+3,'iron',.9) for y in (232,248)]; [s.rect(x,228,x+1,256,'wood',.1,out=False,bev=0) for x in (203,213,224)]
    # the rock that carries the roof. They built the house around it. There is a crack in it, and it is warm
    s.z=7.; s.poly([(300,256),(306,238),(312,214),(317,182),(316,150),(320,112),(314,78),(306,48),(300,22),(384,22),(376,50),(367,82),(365,118),(370,152),(369,186),(376,216),(384,240),(392,256)],'stone',1.5); s.poly([(312,256),(320,214),(325,172),(324,120),(318,60),(324,40),(336,90),(338,150),(332,206),(330,256)],'stone',2.,out=False); s.poly([(360,256),(356,200),(358,140),(354,90),(362,44),(372,44),(364,90),(362,130),(367,180),(376,232),(382,256)],'stone',.7,out=False)
    s.poly([(336,196),(342,178),(349,192),(352,212),(343,226),(334,212)],'dark',0,bev=0); [s.tube(q,.8,.4,'stone',-.5,out=False,bev=0) for q in ([(342,178),(338,150),(344,122),(340,98)],[(351,210),(360,224),(362,244)],[(334,212),(324,228),(322,248)])]; [s.rect(296,y,392,y+5,'iron',.6) for y in (60,)]; s.z=5.
    # boards for what you have hunted: empty at first
    for x,y in ((168,62),(196,54),(244,70),(400,60),(404,104),(470,58),(498,52),(238,108)): s.poly([(x+2,y),(x+14,y),(x+16,y+9),(x+13,y+18),(x+8,y+21),(x+3,y+18),(x,y+9)],'wood',1.2); s.rect(x+4,y+22,x+12,y+24,'gold',.8)
    # one old flag, moth-eaten
    s.rect(78,46,116,49,'wood',1.3); s.poly([(81,49),(113,49),(112,88),(108,98),(104,90),(99,106),(94,95),(89,101),(86,90),(82,94)],'red',1.); [s.tube([(92+i*6,60),(88+i*6,80)],1.2,.5,'wax',1,out=False) for i in range(3)]; s.ell(106,76,1.5,2.4,'plas',1,bev=0,out=False)
    # the gallery with its railing, stairs up to it at the end of the hall; hams, pots and a shelf under it
    s.z=10.; s.planks(464,144,656,151,'wood',1.7,False,(7,)); s.z=6.; [s.rect(x,151,x+7,160,'wood',1.) for x in (468,520,566,640)]; [s.rect(x,127,x+3,144,'wood',1.4) for x in range(466,656,15)]; s.rect(464,123,656,128,'wood',1.8); s.z=4.
    s.rect(640,130,653,144,'wood',1.4); s.rect(624,133,638,144,'wood',1.); s.poly([(536,123),(554,123),(555,143),(548,138),(542,144),(535,139)],'hide',1.5)
    [(s.rect(x,151,x+1,158,'iron',.6,out=False,bev=0),s.ell(x,164,4,6.4,'red',.8),s.rect(x-1,170,x+2,174,'bone',1.6)) for x in (482,494,556)]; [(s.rect(x,151,x+1,159,'iron',.6,out=False,bev=0),s.ell(x,163,w,4.4,'iron',.9)) for x,w in ((508,5),(530,6.4),(544,4))]
    s.rect(470,190,550,193,'wood',1.4); [s.rect(x,193,x+3,199,'wood',.8) for x in (478,538)]; xx=472
    for q in (('jar','red',7,10),('sack',),('box',0,10,9),('jar','gold',7,12),('skull',),('bottle','green'),('bottle','blue'),('jar','purple',6,9)): xx=thing(s,q[0],xx,190,q[1] if len(q)>1 and q[1] else 'blue',*(q[2:] if len(q)>2 else (7,11)))
    # the hearth: big enough to roast half a monster in it. Black with soot above
    s.z=9.; s.masonry(570,160,660,256,'stone',1.4,(12,15,11,14)); s.masonry(590,16,640,144,'stone',1.1,(13,11,15,12)); s.z=0.; s.poly([(584,256),(584,206),(590,192),(602,184),(628,184),(640,192),(646,206),(646,256)],'dark',0,bev=0,out=False); s.z=10.; s.poly([(566,178),(566,170),(664,169),(664,178)],'wood',1.5); s.poly([(578,256),(580,247),(650,247),(652,256)],'stone',1.8); s.z=5.
    s.C[179:186,580:650,:3]*=.5; s.C[150:170,596:634,:3]*=.7; [s.poly([(x-1,250),(x-1,212),(x+2,212),(x+2,250)],'iron',1.) for x in (588,641)]
    s.rect(582,212,648,214,'iron',1.4); s.poly([(596,213),(601,204),(612,200),(624,202),(632,208),(634,216),(626,224),(610,225),(600,221)],'red',1.6); s.poly([(603,208),(613,203),(623,205),(615,210),(606,212)],'hide',2.2,out=False); s.tube([(633,211),(641,208)],2,2,'bone',1.8); s.tube([(597,216),(591,219)],1.8,1.8,'bone',1.6)
    s.rect(572,163,578,170,'iron',1.4); s.tube([(640,169),(644,162),(651,158)],3,1,'bone',1.7); [(s.ell(x,y,3.4,3.4,'wood',1.4),s.dot(x-1,y-1,'wood',2,2,1)) for x,y in ((566,252),(559,252),(563,246))]
    s.lamps.append([615,238,70,0]); s.light(615,240,230,1.25,(1,.76,.48))
    # the skeleton of a sea snake hangs on chains under the roof, through the whole hall
    P=[(112,70),(160,96),(215,92),(275,60),(330,54),(385,72),(435,92),(480,84),(520,64)]; SN=np.array(P,float); pts=[]
    for i in range(len(P)-1):
        a,b=SN[i],SN[i+1]; p0=SN[i-1] if i else 2*a-b; p3=SN[i+2] if i+2<len(P) else 2*b-a
        for f_ in np.linspace(0,1,24,endpoint=False): pts.append(.5*((2*a)+(-p0+b)*f_+(2*p0-5*a+4*b-p3)*f_*f_+(-p0+3*a-3*b+p3)*f_**3))
    for x in (186,300,420,520):
        q=min(pts,key=lambda v:abs(v[0]-x)); [s.rect(x+(y//3)%2,y,x+2+(y//3)%2,y+2,'iron',2,out=False,bev=0) for y in range(30,int(q[1]),3)]
    for i in range(8,len(pts),9):
        q=pts[i]; u=i/len(pts); r=8+27*math.sin(min(1,u*1.25)*2.6); s.tube([(q[0],q[1]),(q[0]-6,q[1]+r*.6),(q[0]+1,q[1]+r)],1.8,.6,'skull',1); s.tube([(q[0]+4,q[1]),(q[0]+4,q[1]+r*.6),(q[0]+11,q[1]+r)],1.8,.6,'skull',2)
    for i in range(0,len(pts),5): q=pts[i]; u=i/len(pts); s.ell(q[0],q[1],2.4+3.6*u,2+3.4*u,'skull',2); u>.2 and s.poly([(q[0]-1,q[1]-2-3*u),(q[0]+2,q[1]-2-3*u),(q[0]-2,q[1]-6-5*u)],'skull',2)
    K=lambda L:[(514+(x-528)*1.75,58+(y-70)*1.75) for x,y in L]; s.poly(K([(530,84),(550,87),(570,86),(584,82),(577,92),(552,96),(534,93)]),'skull',1); [s.tooth(K([(x,0)])[0][0],K([(0,86)])[0][1],l,2,up=-1) for x,l in ((578,9),(570,6),(562,8),(553,5))]
    s.poly(K([(526,62),(536,54),(548,52),(560,56),(576,64),(590,74),(588,80),(570,80),(552,82),(536,83),(527,75)]),'skull',2); s.poly(K([(541,64),(551,61),(556,67),(548,73),(540,71)]),'dark',0,bev=0); s.poly(K([(580,72),(585,74),(583,76)]),'dark',0,bev=0); s.poly(K([(534,57),(548,54),(560,59),(554,61),(544,60)]),'skull',3)
    [s.tooth(K([(x,0)])[0][0],K([(0,79)])[0][1],l,2.4) for x,l in ((587,17),(580,9),(573,14),(566,8),(559,12),(552,7))]; s.tube(K([(532,56),(526,48),(516,46)]),4,.8,'skull',2); s.tube(K([(540,53),(536,44),(527,40)]),3,.7,'skull',1)
    # wagon wheels with candles, hanging low; torches on the posts
    for x,y,r_ in ((232,128,150),(414,124,150)):
        s.rect(x,44,x+1,y-12,'iron',.8,out=False,bev=0); [s.tube([(x,y-13),(x+d,y)],.6,.6,'iron',.8,out=False) for d in (-20,20)]; s.poly([(x-24,y),(x+25,y),(x+24,y+4),(x-23,y+4)],'wood',1.5); s.rect(x-4,y-2,x+5,y+6,'wood',1.)
        for d in (-22,-11,0,11,21): m=np.zeros((s.h,s.w),bool); s.rect(x+d-1,y-5,x+d+2,y,'wax',1.6); m[y-9:y-5,x+d]=1; m[y-7:y-5,x+d-1:x+d+2]=1; s.glow(m,(255,206,120)); m[:]=0; m[y-7:y-5,x+d]=1; s.glow(m,(255,244,206))
        s.lamps.append([x,y-6,48,0]); s.light(x-12,y-7,r_,.62,(1,.80,.55)); s.light(x+12,y-7,r_,.62,(1,.80,.55))
    for x in (155,445): s.poly([(x-3,186),(x+4,186),(x+2,197),(x-1,197)],'iron',1.); m=np.zeros((s.h,s.w),bool); m[179:186,x-1:x+3]=1; m[176:179,x:x+2]=1; s.glow(m,(255,176,80)); m[:]=0; m[182:186,x:x+2]=1; s.glow(m,(255,236,180)); s.lamps.append([x,180,44,0]); s.light(x,176,130,.95,(1,.76,.48))
    s.light(560,118,90,.4,(1,.8,.55)); s.light(341,206,46,.5,(1,.42,.34)); return s,dict(hallLamps=s.lamps,heart=[342,204],pit=[615,247])
def hallfront():   # the two long tables stand in front of whoever sits at them
    s=Room(672,288,256)
    for x0,x1,z in ((374,462,0),(476,564,1)):
        s.poly([(x0-1,232),(x1+1,231+z),(x1,236+z),(x0,237)],'wood',2.); [s.poly([(x,237),(x+6,237),(x+8*q,256),(x+8*q-5,256)],'wood',1.2) for x,q in ((x0+6,.4),(x1-12,1.))]; s.rect(x0+12,247,x1-10,249,'wood',.8)
        for i,(k,dx) in enumerate((('mug',8),('plate',20),('mug',37),('candle',46),('bone',56),('mug',72)) if not z else (('plate',6),('mug',24),('skull',34),('mug',50),('plate',60),('mug',79))):
            x=x0+dx
            if k=='mug': s.rect(x,225,x+5,232,'wood',2); s.dot(x+1,224,'wax',2,3,1); s.rect(x+5,227,x+7,230,'wood',1,out=False)
            elif k=='plate': s.rect(x,230,x+13,232,'iron',2); s.poly([(x+3,230),(x+4,226),(x+9,226),(x+11,230)],'red',2)
            elif k=='bone': s.tube([(x,230),(x+10,229)],1.1,1.1,'bone',2)
            elif k=='skull': thing(s,'skull',x,232)
            else: s.rect(x,224,x+3,232,'wax',2); m=np.zeros((s.h,s.w),bool); m[220:224,x+1:x+3]=1; s.glow(m,(255,220,120))
    [(s.rect(a,249,b,252,'wood',2),[s.rect(x,252,x+3,256,'wood',1) for x in (a+3,b-6)]) for a,b in ((386,450),(488,552))]; return s
OUTP={}; META={}
import os
def big(a):   # two dots of the game for one dot of the picture (BIG=1): the colour that is there most often wins, a dark line stays
    h,w=a.shape[0]//2,a.shape[1]//2; q=np.stack([a[0:2*h:2,0:2*w:2],a[0:2*h:2,1:2*w:2],a[1:2*h:2,0:2*w:2],a[1:2*h:2,1:2*w:2]]).astype(float); n=(np.abs(q[:,None]-q[None]).sum(4)<9).sum(0)+np.where(q[...,:3].sum(3)<90,.45,0)*(q[...,3]>0); i=n.argmax(0); o=q[i,np.arange(h)[:,None],np.arange(w)[None]]; return o.repeat(2,0).repeat(2,1)
def save(n,a,cols=64):
    a=np.clip(a,0,255).astype('uint8'); im=Image.fromarray(a,'RGBA' if a.shape[2]==4 else 'RGB').quantize(cols,method=Image.Quantize.FASTOCTREE if a.shape[2]==4 else Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE); b=io.BytesIO(); im.save(b,'PNG',optimize=True); OUTP[n]=base64.b64encode(b.getvalue()).decode(); return im.convert('RGBA')
PV={}
for n,f in (('home',home),('smith',smith),('shop',shop),('hall',hall)):
    s,m=f(); s.C=big(s.C) if os.environ.get('BIG') else s.C; META.update(m); save(n,s.C,96); L=s.lit({'hall':(.30,.25,.21),'shop':(.25,.22,.20)}.get(n,(.23,.21,.21)),{'hall':2.5}.get(n,2.)); save(n+'_l',L,96); save(n+'_e',s.E,8); PV[n]=(s,L)
def jawpic():
    j=Room(112,44,44)
    for x,l,w,c in ((12,17,3.2,-2),(20,7,1.7,0),(27,13,2.5,-1),(35,6,1.8,0),(42,11,2.2,1),(50,7,1.7,0),(57,10,2,1),(65,6,1.6,1)): j.tooth(x,19,l,w,up=-1,bend=c)
    j.tube([(18,30),(12,36),(4,38)],3,.6,'skull',2); j.poly([(4,14),(9,11),(17,17),(40,21),(64,19),(80,10),(94,3),(106,4),(108,16),(98,28),(76,34),(40,35),(16,31),(7,24)],'skull',2); j.poly([(7,24),(20,27),(44,30),(74,28),(94,18),(108,12),(108,16),(98,28),(76,34),(40,35),(16,31)],'skull',1,out=False,bev=0); return j.C
JAW=jawpic(); save('sjaw',JAW,24)
FR={}
for n,f in (('shop_f',shopfront),('hall_f',hallfront),('cloth',cloth),('ladder',ladder)): FR[n]=f(); save(n,FR[n].C,40)
save('hall_fe',FR['hall_f'].E,8)
if len(sys.argv)>1: open(sys.argv[1],'w').write("// © 2026 Isaac Flake. All Rights Reserved.\n// v4homepics (this site): the rooms of the town, made by previews/tools/rooms9.py. Do not change it here.\n(function (RW) { RW.v4homePics = "+json.dumps({'img':OUTP,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n")
if len(sys.argv)>2:
    ims=[]; Z=4; only=sys.argv[3].split(',') if len(sys.argv)>3 else list(PV)
    for n,(s,L) in PV.items():
        if n not in only: continue
        Z=2 if n=='hall' else 4
        c=s.C.copy()
        if n=='smith': x,y=META['jaw']; k=JAW[...,3]>0; h=min(44,176-y); c[y:y+h,x:x+112][k[:h]]=JAW[:h][k[:h]]
        if n+'_f' in FR: k=FR[n+'_f'].C[...,3]>0; c[k]=FR[n+'_f'].C[k]
        if n=='shop': k=FR['cloth'].C; q=k[...,3]>0; c[88:144,206:246][q]=k[q]; k=FR['ladder'].C[:122]; q=k[...,3]>0; c[22:144,88:112][q]=k[q]
        bg=np.zeros((s.h,s.w,3))+np.array((22,38,58)); o=np.where(c[...,3:]>0,c[...,:3]*L/255,bg); o=np.where(s.E[...,3:]>0,s.E[...,:3],o); ims.append(Image.fromarray(o.astype('uint8')).resize((s.w*Z,s.h*Z),0))
    o=Image.new('RGB',(max(i.width for i in ims),sum(i.height+10 for i in ims))); y=0
    for i in ims: o.paste(i,(0,y)); y+=i.height+10
    o.save(sys.argv[2])
