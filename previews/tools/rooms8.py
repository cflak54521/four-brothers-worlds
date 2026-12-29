# © 2026 Isaac Flake. All Rights Reserved.
# the rooms of the town in blocks and simple pictures (Caleb 2026-12-28, box 87: less AI looking, like Terraria: few things, few shades, clear colours, nothing perfectly even). python3 rooms8.py <v4homepics.js> [preview.png]
import numpy as np, math, sys, io, base64, json
from PIL import Image
hx=lambda s:np.array([[int(q[i:i+2],16) for i in (0,2,4)] for q in s.split()],float)
R=dict(stone=hx('3b404c 575e6c 767e8c 9aa2ac'),wst=hx('1f222c 282c38 313644 3b4150'),wood=hx('4a3022 6e4a30 946843 b98c5c'),wwd=hx('241b1c 2f2425 3a2d2c 463734'),bone=hx('7d745e aca284 d6cdac f4eed6'),iron=hx('343b48 566072 8290a2 b8c4d0'),red=hx('571d2c 8c2f3a bd4a48 dd7a68'),green=hx('24452f 3a6c3e 5c9850 90c470'),blue=hx('223a5c 34598a 5286b4 8cbcd8'),hide=hx('594a3a 82705a ab977a cdbd9e'),grey=hx('45434a 68666c 8e8c90 b8b6b6'),gold=hx('7a5220 b0822e dcb44a f8e08c'),dark=hx('0e0f16 171922 20232e 2a2e3a'),scale=hx('1f4a4c 2f6e68 4c9886 86c4a4'),wax=hx('b0a890 d8d2ba f0ecd8 ffffff'),skull=hx('57565a 858279 b3ac99 d9d2ba'),purple=hx('3a2850 5a4078 8260a4 b48ccc'))
for k_ in R:   # a little darker and greyer (box 90: less bright)
    g_=R[k_]@np.array([.3,.59,.11]); R[k_]=np.clip((g_[:,None]+(R[k_]-g_[:,None])*.80)*np.array([1,.985,.95])*.93,0,255)
class Room:
    def __init__(s,w,h,fl): s.w,s.h,s.fl=w,h,fl; s.C=np.zeros((h,w,4)); s.E=np.zeros((h,w,4)); s.lamps=[]; s.Z=np.zeros((h,w)); s.z=5.; s.NX=np.zeros((h,w)); s.NY=np.zeros((h,w)); s.rnd=np.random.default_rng(w*3+h); s.src=[]
    def put(s,m,ram,t,x0=0,y0=0,bev=1,out=True,tone=None):   # one shape: light on its upper left edge, dark on its lower right one, and a dark line of its own colour around it
        H,W=m.shape; p=np.pad(m,3); ul=~(p[2:-4,3:-3]&p[3:-3,2:-4]) if bev else np.zeros_like(m); lr=~(p[4:-2,3:-3]&p[3:-3,4:-2]) if bev else np.zeros_like(m)
        T=np.full((H,W),float(t)) if tone is None else tone.astype(float); T=T+(ul&m)*1.-(lr&m)*1.; T=np.clip(np.round(T),0,3).astype(int); c=R[ram][T]
        if out:
            q=p[3:-3,3:-3]; o=(p[2:-4,3:-3]|p[4:-2,3:-3]|p[3:-3,2:-4]|p[3:-3,4:-2])&~q; s.blit(o,np.broadcast_to(R[ram][0]*.38,(H,W,3)),x0,y0)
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
    def block(s,x,y,ram,k):
        n=16; m=np.ones((n,n),bool); c=int(k*97)%5
        for q in range(4):
            if (c>>q)&1: i=[(0,0),(0,15),(15,0),(15,15)][q]; m[i]=0
        T=np.full((n,n),2.); T[0]=3; T[:,0]=np.maximum(T[:,0],2.5); T[-1]=1; T[-2,4+c:12+c%3]=1; T[:,-1]=1
        if ram=='wood': T[5:6,1:-1]=1; T[10:11,1:-1]=1; T[6,2+c:6+c]=3
        else:
            z=np.random.default_rng(int(k*997)+x*3+y)
            for _ in range(int(z.integers(0,3))): a,b_,w,h=int(z.integers(2,11)),int(z.integers(2,11)),int(z.integers(2,5)),int(z.integers(1,3)); T[a:a+h,b_:b_+w]=1; T[a+h:a+h+1,b_:b_+w]=2 if a+h>13 else 3 if z.random()<.4 else 2
            if z.random()<.22: q=int(z.integers(4,12)); [T.__setitem__((i,min(14,q+(i//3)%2)),0.6) for i in range(int(z.integers(7,12)))]
        s.blit(np.ones((n,n),bool),np.broadcast_to(R[ram][0]*.45,(n,n,3)),x,y); s.blit(m,R[ram][np.clip(np.round(T),0,3).astype(int)],x,y)
    def wall(s,wood):   # big calm stones, a few boards where somebody mended it
        Y,X=s.grid(); s.C[:,:,:3]=R['wst'][1]; s.C[:,:,3]=255; y=0; row=0
        while y<s.fl:
            h=(10,13,11,15,12)[row%5]; x=-(row*7%13)
            while x<s.w:
                w=int(s.rnd.integers(15,31)); t=1+(s.rnd.random()<.42); a=R['wst'][t]; s.C[y+1:y+h,max(0,x+1):max(0,x+w),:3]=a
                if t==2: s.C[y+1:y+2,max(0,x+2):max(0,x+w-2),:3]=R['wst'][3]
                s.C[y+h-1:y+h,max(0,x+1):max(0,x+w),:3]=R['wst'][1]*.9; s.C[y:y+h,max(0,x):max(0,x+1),:3]=R['wst'][0]; x+=w
            s.C[y:y+1,:,:3]=R['wst'][0]; y+=h; row+=1
        for x0,y0,x1,y1 in wood:
            for i,yy in enumerate(range(y0,y1,9)): a=(i*5)%7-3; e=(i*3)%5; s.C[yy:yy+9,x0+a:x1+e,:3]=R['wwd'][2 if i%2 else 1]; s.C[yy:yy+1,x0+a:x1+e,:3]=R['wwd'][3]; s.C[yy+8:yy+9,x0+a:x1+e,:3]=R['wwd'][0]; s.C[yy:yy+9,x0+a:x0+a+1,:3]=R['wwd'][0]; s.C[yy:yy+9,x1+e-1:x1+e,:3]=R['wwd'][0]; s.C[yy+3:yy+5,x0+a+3:x0+a+4,:3]=R['iron'][1]; s.C[yy+3:yy+5,x1+e-4:x1+e-3,:3]=R['iron'][1]
    def frame(s,ram='stone'):
        k=0
        for x in range(0,s.w,16):
            for y in (s.fl,s.fl+16): k+=1; s.block(x,y,'wood' if y==s.fl else ram,(k*37%23)/23)
            k+=1; s.block(x,0,ram,(k*37%23)/23)
            if (x//16)%5 in (1,): s.block(x,16,ram,(k*31%17)/17)
        for y in range(0,s.fl,16):
            for x in (0,s.w-16): k+=1; s.block(x-(0 if x else 4),y,ram,(k*37%23)/23) if x==0 else s.block(x+4,y,ram,(k*41%19)/19)
        s.dk(12,16,s.w-12,20,.4)
    def light(s,x,y,r,a=1.,c=(1,.93,.80)): s.src.append((x,y,r,a,c))
    def lit(s,amb=(.20,.21,.27)):   # real light: weaker with the distance, things throw shadows on the wall and on each other, and only the side that looks at a lamp is bright. In steps, 2 x 2 dots
        k=2; h,w=s.h//k,s.w//k; Z=s.Z[::k,::k]; NX,NY=s.NX[::k,::k],s.NY[::k,::k]; Y,X=np.mgrid[0:h,0:w].astype(float); L=np.zeros((h,w,3)); fl=s.fl//k
        for x,y,r_,a,c in s.src:
            lx,ly,lz=x/k,y/k,(13. if r_<90 else 17.); dx,dy=lx-X,ly-Y; dz=lz-Z; D=np.sqrt(dx*dx+dy*dy+dz*dz); f=1/(1+(np.hypot(dx,dy)/(r_/k*.36))**2)*np.clip(1.25-np.hypot(dx,dy)/(r_/k)*1.05,0,1); sh=np.ones((h,w))
            for u in np.linspace(.06,.86,26):
                sx=np.clip((X+dx*u).round().astype(int),0,w-1); sy=np.clip((Y+dy*u).round().astype(int),0,h-1); sh=np.minimum(sh,np.clip(1-(Z[sy,sx]-(Z+dz*u)-.4)*.9,.22,1))
            ndl=np.clip((dz+NX*dx*.55+NY*dy*.55)/np.maximum(D,1)*.9+.32,.12,1.25); L+=(f*sh*ndl*a*1.5)[...,None]*np.array(c)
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
def hall():
    W=672; s=Room(W,288,256); s.wall([(24,170,128,240),(440,40,560,110)]); s.frame()
    for x in (150,276,440,654): s.rect(x,16,x+12,256,'wood',1); s.rect(x-3,16,x+15,24,'wood',2); s.rect(x-2,248,x+14,256,'stone',2); s.poly([(x+12,50),(x+12,38),(x+30,24),(x+38,24)],'wood',1)
    s.rect(16,24,656,31,'wood',2)
    # the double door
    f=256; s.poly([(48,f),(48,188),(56,176),(82,170),(108,176),(116,188),(116,f)],'stone',1); s.poly([(53,f),(53,191),(60,181),(82,176),(104,181),(111,191),(111,f)],'wood',2); s.rect(81,177,83,f,'wood',0,bev=0,out=False); [s.rect(x,184,x+1,f,'wood',1,bev=0,out=False) for x in (63,72,92,101)]; [s.rect(a,y,b,y+4,'iron',1) for y in (198,236) for a,b in ((53,74),(90,111))]; s.ell(78,218,2,3,'gold',2); s.ell(86,218,2,3,'gold',2)
    # flags between the posts, a long hide on the wall, spears, shields
    [(s.rect(x-2,34,x+22,37,'wood',2),s.poly([(x,37),(x+20,37),(x+20,72),(x+15,66),(x+10,76),(x+5,66),(x,72)],c,2),s.poly([(x+10,44),(x+14,52),(x+10,60),(x+6,52)],'wax',2,out=False)) for x,c in ((24,'green'),(118,'blue'),(408,'red'),(626,'green'))]
    s.rect(18,150,44,153,'wood',2); s.rect(18,222,44,225,'wood',2); [(s.tube([(x,254),(x+1,140)],1,1,'wood',2),s.poly([(x-2,142),(x+1,130),(x+4,142)],'iron',2)) for x in (22,30,38)]
    [(s.ell(x,y,11,12,'wood',2),s.ell(x,y,7,8,c,2,out=False),s.ell(x,y,2.4,2.4,'iron',3)) for x,y,c in ((134,196,'red'),(262,186,'blue'))]
    s.poly([(160,150),(204,148),(206,192),(198,196),(162,194)],'hide',2); [s.tube(q,.7,.5,'hide',0,out=False,bev=0) for q in ([(166,184),(174,172),(182,176),(190,164),(200,160)],[(174,172),(172,160),(180,154)],[(182,176),(186,186),(196,188)])]; s.poly([(188,158),(191,161),(188,164),(185,161)],'red',2,out=False); [s.rect(x,y,x+11,y+13,'wax',1+(x%2)) for x,y in ((209,150),(212,166),(208,180))]   # a map of the caves, drawn by many hands, and notes
    # barrels by the door, sacks, a crate
    [(s.poly([(x,256),(x-2,246),(x,234),(x+17,234),(x+19,246),(x+17,256)],'wood',2),s.rect(x-1,239,x+18,241,'iron',2),s.rect(x-1,249,x+18,251,'iron',2)) for x in (118,139)]; s.poly([(129,234),(127,224),(129,213),(146,213),(148,224),(146,234)],'wood',2); s.rect(128,218,147,220,'iron',2); s.rect(128,228,147,230,'iron',2)
    s.poly([(16,256),(17,245),(22,240),(30,241),(35,247),(36,256)],'hide',2); s.poly([(28,256),(30,248),(36,244),(43,246),(46,256)],'hide',1)
    # the big stone with the heartbeat, the hall was built around it
    s.poly([(292,256),(298,226),(306,196),(312,160),(322,124),(334,100),(344,96),(352,112),(360,146),(368,180),(378,214),(388,256)],'stone',1); s.poly([(306,200),(314,160),(324,126),(334,104),(340,102),(334,140),(326,180),(320,214)],'stone',2,out=False); s.poly([(334,200),(341,184),(349,198),(351,214),(341,226),(332,214)],'dark',0,bev=0); [s.tube(q,.8,.5,'stone',0,out=False,bev=0) for q in ([(341,184),(338,160),(343,138)],[(350,212),(362,226),(364,244)],[(333,214),(320,230),(318,246)])]
    # the notice wall and the flag beside the captain
    s.poly([(222,60),(252,60),(252,126),(244,120),(237,130),(230,120),(222,126)],'red',2); [s.tube([(231+i*6,78),(227+i*6,98)],1.2,.5,'wax',2,out=False) for i in range(3)]; s.rect(217,56,257,60,'wood',2)
    # what the captain stands on
    s.poly([(186,256),(188,244),(196,236),(204,226),(226,226),(234,236),(243,244),(246,256)],'stone',2); [s.rect(x,y,x+w,y+1,'stone',0,bev=0,out=False) for x,y,w in ((196,240,14),(218,236,12),(206,248,20),(232,246,10))]; s.poly([(256,256),(258,238),(280,238),(282,256)],'wood',2); s.rect(254,234,284,238,'wood',3); s.rect(262,229,268,234,'red',2); s.rect(270,231,279,234,'wax',2)
    # boards for what you have hunted: empty at first
    for x,y in ((168,72),(190,58),(256,140),(170,108),(400,60),(402,100),(470,56),(500,60)): s.ell(x+8,y+9,8,9,'wood',1); s.ell(x+8,y+9,5.4,6.4,'wood',0,out=False,bev=0); s.rect(x+3,y+21,x+13,y+23,'gold',1)
    # the gallery
    s.rect(464,144,656,151,'wood',2); [s.rect(x,151,x+6,158,'wood',1) for x in (470,520,570,640)]; [s.rect(x,126,x+3,144,'wood',1) for x in range(466,656,27)]; s.rect(464,124,656,128,'wood',2)
    # up on the gallery: crates, a keg, a hide over the rail. Under it hang hams, pots and pans
    s.rect(640,130,653,144,'wood',2); s.rect(638,118,650,130,'wood',1); s.poly([(536,124),(552,124),(553,142),(546,138),(541,143),(535,139)],'hide',2)
    [(s.rect(x,151,x+1,157,'iron',1,out=False,bev=0),s.ell(x,163,4,6,'red',1),s.rect(x-1,168,x+2,172,'bone',2)) for x in (484,497,553)]; [(s.rect(x,151,x+1,158,'iron',1,out=False,bev=0),s.ell(x,162,w,4,'iron',1+(x%2))) for x,w in ((510,5),(532,6),(566,4))]
    s.rect(470,186,556,189,'wood',2); xx=472
    for q in (('jar','red',7,10),('sack',),('jar','green',6,9),('box',0,10,9),('jar','gold',7,12),('skull',),('bottle','blue'),('bottle','green'),('jar','purple',6,9)): xx=thing(s,*(q if len(q)>1 else (q[0],))[:1],xx,186,q[1] if len(q)>1 and q[1] else 'blue',*(q[2:] if len(q)>2 else (7,11)))
    [(s.ell(x,y,3.4,3.4,'wood',2),s.dot(x-1,y-1,'wood',3,2,2)) for x,y in ((568,252),(561,252),(565,246),(571,246),(558,246),(568,240),(562,240))]
    # the fire pit: a ring of stones, a spit with half a monster on it, a hood above
    s.poly([(578,256),(580,244),(588,240),(642,240),(650,244),(652,256)],'stone',2); [s.rect(x,245,x+1,255,'stone',0,bev=0,out=False) for x in (592,606,622,638)]; s.poly([(588,242),(642,242),(636,246),(594,246)],'dark',0,bev=0); s.poly([(584,176),(604,158),(628,158),(646,176)],'iron',1); s.rect(609,150,623,158,'iron',1); [s.poly([(x-2,246),(x-1,206),(x+2,206),(x+3,246)],'iron',2) for x in (582,646)]
    s.rect(574,207,658,210,'iron',2); s.poly([(592,208),(598,197),(612,193),(626,195),(636,203),(638,212),(628,221),(610,222),(597,217)],'red',2); s.poly([(600,202),(612,197),(624,199),(616,205),(604,207)],'red',3,out=False); s.tube([(636,206),(646,202)],2.4,2.4,'bone',2); s.tube([(594,212),(588,216)],2.2,2.2,'bone',2); s.lamps.append([615,236,70,0]); s.light(615,232,190,1.0,(1,.84,.62))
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
    # a great wheel with candles, and torches on the posts
    s.rect(236,31,238,120,'iron',1,out=False,bev=0) if 0 else None
    for x,y in ((60,70),(196,46),(398,52),(596,108)): s.lantern(x,y,r=190)
    for x in (156,282,446): s.poly([(x-3,186),(x+4,186),(x+2,196),(x-1,196)],'iron',2); m=np.zeros((s.h,s.w),bool); m[179:186,x-1:x+3]=1; m[176:179,x:x+2]=1; s.glow(m,(255,190,90)); m[:]=0; m[182:186,x:x+2]=1; s.glow(m,(255,240,190)); s.lamps.append([x,180,44,0]); s.light(x,178,150,.9,(1,.82,.58))
    s.light(340,190,70,.45,(1,.5,.42)); s.light(460,220,150,.45); s.light(82,220,90,.35); s.light(214,220,80,.35); return s,dict(hallLamps=s.lamps,heart=[341,206],pit=[615,242])
def hallfront():   # the two long tables stand in front of whoever sits at them
    s=Room(672,288,256)
    for x0,x1,z in ((374,462,0),(476,564,1)):
        s.rect(x0,232,x1,237,'wood',3); [s.poly([(x,237),(x+7,237),(x+6,256),(x+1,256)],'wood',2) for x in (x0+5,x1-13)]; s.rect(x0+10,246,x1-10,249,'wood',1)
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
    s,m=f(); s.C=big(s.C) if os.environ.get('BIG') else s.C; META.update(m); save(n,s.C,96); L=s.lit({'hall':(.36,.32,.30),'shop':(.32,.30,.31)}.get(n,{'smith':(.33,.31,.33)}.get(n,(.27,.25,.27)))); save(n+'_l',L,96); save(n+'_e',s.E,8); PV[n]=(s,L)
def jawpic():
    j=Room(112,44,44)
    for x,l,w,c in ((12,17,3.2,-2),(20,7,1.7,0),(27,13,2.5,-1),(35,6,1.8,0),(42,11,2.2,1),(50,7,1.7,0),(57,10,2,1),(65,6,1.6,1)): j.tooth(x,19,l,w,up=-1,bend=c)
    j.tube([(18,30),(12,36),(4,38)],3,.6,'skull',2); j.poly([(4,14),(9,11),(17,17),(40,21),(64,19),(80,10),(94,3),(106,4),(108,16),(98,28),(76,34),(40,35),(16,31),(7,24)],'skull',2); j.poly([(7,24),(20,27),(44,30),(74,28),(94,18),(108,12),(108,16),(98,28),(76,34),(40,35),(16,31)],'skull',1,out=False,bev=0); return j.C
JAW=jawpic(); save('sjaw',JAW,24)
FR={}
for n,f in (('shop_f',shopfront),('hall_f',hallfront),('cloth',cloth),('ladder',ladder)): FR[n]=f(); save(n,FR[n].C,40)
save('hall_fe',FR['hall_f'].E,8)
if len(sys.argv)>1: open(sys.argv[1],'w').write("// © 2026 Isaac Flake. All Rights Reserved.\n// v4homepics (this site): the rooms of the town, made by previews/tools/rooms8.py. Do not change it here.\n(function (RW) { RW.v4homePics = "+json.dumps({'img':OUTP,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n")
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
