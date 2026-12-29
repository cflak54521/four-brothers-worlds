# © 2026 Isaac Flake. All Rights Reserved.
# the rooms of the town in blocks and simple pictures (Caleb 2026-12-28, box 87: less AI looking, like Terraria: few things, few shades, clear colours, nothing perfectly even). python3 rooms8.py <v4homepics.js> [preview.png]
import numpy as np, math, sys, io, base64, json
from PIL import Image
hx=lambda s:np.array([[int(q[i:i+2],16) for i in (0,2,4)] for q in s.split()],float)
R=dict(stone=hx('3b404c 575e6c 767e8c 9aa2ac'),wst=hx('1f222c 282c38 313644 3b4150'),wood=hx('4a3022 6e4a30 946843 b98c5c'),wwd=hx('241b1c 2f2425 3a2d2c 463734'),bone=hx('7d745e aca284 d6cdac f4eed6'),iron=hx('343b48 566072 8290a2 b8c4d0'),red=hx('571d2c 8c2f3a bd4a48 dd7a68'),green=hx('24452f 3a6c3e 5c9850 90c470'),blue=hx('223a5c 34598a 5286b4 8cbcd8'),hide=hx('594a3a 82705a ab977a cdbd9e'),grey=hx('45434a 68666c 8e8c90 b8b6b6'),gold=hx('7a5220 b0822e dcb44a f8e08c'),dark=hx('0e0f16 171922 20232e 2a2e3a'),scale=hx('1f4a4c 2f6e68 4c9886 86c4a4'),wax=hx('b0a890 d8d2ba f0ecd8 ffffff'),skull=hx('57565a 858279 b3ac99 d9d2ba'),purple=hx('3a2850 5a4078 8260a4 b48ccc'))
class Room:
    def __init__(s,w,h,fl): s.w,s.h,s.fl=w,h,fl; s.C=np.zeros((h,w,4)); s.E=np.zeros((h,w,4)); s.lamps=[]; s.rnd=np.random.default_rng(w*3+h); s.src=[]
    def put(s,m,ram,t,x0=0,y0=0,bev=1,out=True,tone=None):   # one shape: light on its upper left edge, dark on its lower right one, and a dark line of its own colour around it
        H,W=m.shape; p=np.pad(m,3); ul=~(p[2:-4,3:-3]&p[3:-3,2:-4]) if bev else np.zeros_like(m); lr=~(p[4:-2,3:-3]&p[3:-3,4:-2]) if bev else np.zeros_like(m)
        T=np.full((H,W),float(t)) if tone is None else tone.astype(float); T=T+(ul&m)*1.-(lr&m)*1.; T=np.clip(np.round(T),0,3).astype(int); c=R[ram][T]
        if out:
            q=p[3:-3,3:-3]; o=(p[2:-4,3:-3]|p[4:-2,3:-3]|p[3:-3,2:-4]|p[3:-3,4:-2])&~q; s.blit(o,np.broadcast_to(R[ram][0]*.38,(H,W,3)),x0,y0)
        s.blit(m,c,x0,y0)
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
    def lit(s,amb=(.36,.38,.46)):   # one light for every half block, like a game made of blocks; soft in between, in steps
        n=8; h,w=s.h//n+1,s.w//n+1; Y,X=np.mgrid[0:h,0:w]*n+n/2.; L=np.zeros((h,w,3))+np.array(amb)
        for x,y,r,a,c in s.src: d=np.hypot(X-x,Y-y)/r; L=L+(np.clip(1-d,0,1)**1.25*a)[...,None]*np.array(c)
        L=L/np.maximum(1,L.max(2))[...,None]; L=np.stack([np.array(Image.fromarray((L[...,i]*255).astype('uint8')).resize((w*n,h*n),Image.BILINEAR)) for i in range(3)],2)[:s.h,:s.w].astype(float)/255; q=L.max(2); L=L*(np.ceil(q*14)/14/np.maximum(q,1e-3))[...,None]; return np.clip(L,0,1)*255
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
    s.door(18,50,86); s.tube([(14,143),(9,118),(14,92),(27,79)],4,1.4,'bone',2); s.tube([(54,143),(59,118),(54,92),(41,79)],4,1.4,'bone',2); [s.rect(a,120,a+8,122,'hide',1) for a in (7,53)]
    # skull with horns over the door
    s.tube([(28,70),(20,66),(17,57),(20,50)],2.4,.8,'bone',1); s.tube([(40,70),(48,66),(51,57),(47,48)],2.4,.8,'bone',1); s.poly([(27,66),(30,62),(38,62),(41,66),(40,73),(37,76),(37,81),(31,81),(31,76),(28,73)],'bone',2); s.rect(30,69,33,72,'dark',0,bev=0,out=False); s.rect(36,69,39,72,'dark',0,bev=0,out=False)
    # one shelf: three things
    s.rect(60,65,88,68,'wood',2); s.rect(64,68,66,72,'wood',1); s.rect(83,68,85,72,'wood',1); s.rect(63,54,70,65,'blue',2); s.rect(64,52,69,54,'wood',2); s.dot(65,58,'green',3,4,6); s.ell(79,60,4,5,'scale',2)
    # the nest for the pets
    s.poly([(56,143),(54,136),(59,131),(87,131),(93,137),(90,143)],'wood',1); [s.tube([(a,141),(b,133+(i%2)*3)],.8,.8,'wood',2+(i%2),out=False) for i,(a,b) in enumerate(((57,68),(66,80),(76,91),(88,74),(72,58)))]; s.poly([(60,133),(64,129),(83,128),(88,133),(82,136),(66,136)],'hide',3)
    # fireplace: rough stones, not two alike; wide board over it
    X0,X1=90,132; s.poly([(93,16),(94,60),(91,88),(131,88),(129,56),(130,16)],'stone',1)
    for x,y,w,h in ((96,20,12,8),(111,24,15,9),(98,36,9,7),(97,72,14,9),(115,74,12,8),(120,42,8,8)): s.rect(x,y,x+w,y+h,'stone',2,out=False)
    s.poly([(89,144),(89,92),(133,92),(133,144)],'stone',2); [s.rect(x,y,x+w,y+1,'stone',0,bev=0,out=False) for x,y,w in ((90,104,8),(90,119,7),(90,132,8),(124,101,9),(125,115,8),(124,130,9))]; s.poly([(98,144),(98,112),(102,105),(111,102),(120,105),(124,112),(124,144)],'dark',0,bev=0); s.poly([(86,93),(86,88),(136,88),(136,94)],'wood',2); s.rect(88,140,134,144,'stone',3)
    s.tube([(103,139),(118,138)],2,2,'wood',1); s.tube([(105,136),(119,139)],1.8,1.8,'wood',2)
    s.poly([(101,46),(121,45),(122,69),(100,70)],'wood',1); s.rect(103,48,120,67,'wood',0,out=False,bev=0)   # the board for the trophy
    s.rect(92,81,94,88,'wax',2); m=np.zeros((s.h,s.w),bool); m[78:81,92:94]=1; s.glow(m,(255,220,120)); s.tube([(125,87),(127,82),(131,79)],2.2,.7,'bone',2); s.lamps.append([93,79,20,0]); s.light(93,78,34,.5)
    # the window: only a frame, a hide pulled aside
    wx,wy,ww,wh=142,37,38,38; s.rect(wx-4,wy-4,wx+ww+4,wy+wh+4,'wood',2); s.C[wy:wy+wh,wx:wx+ww]=0; s.rect(wx+18,wy,wx+20,wy+wh,'wood',1,bev=0,out=False); s.rect(wx,wy+17,wx+ww,wy+19,'wood',1,bev=0,out=False); s.rect(wx-7,wy+wh+3,wx+ww+7,wy+wh+6,'wood',3); s.tube([(wx-8,wy-7),(wx+ww+8,wy-6)],1.5,1.5,'bone',2); s.poly([(wx-5,wy-6),(wx+9,wy-6),(wx+7,wy+8),(wx+1,wy+20),(wx+2,wy+34),(wx-2,wy+31),(wx-6,wy+36)],'red',2); s.poly([(wx+ww+5,wy-6),(wx+ww-5,wy-6),(wx+ww-3,wy+6),(wx+ww,wy+19),(wx+ww+1,wy+35),(wx+ww+3,wy+32),(wx+ww+6,wy+37)],'red',2)
    s.rect(wx+22,wy+wh-6,wx+30,wy+wh+3,'wood',2); [s.tube([(wx+26,wy+wh-6),(wx+26+d,wy+wh-13+abs(d))],1,.7,'green',2) for d in (-5,0,4)]
    # chest
    s.poly([(133,144),(133,130),(136,125),(157,125),(160,130),(160,144)],'wood',2); s.rect(133,132,160,133,'wood',0,bev=0,out=False); s.rect(137,125,141,144,'iron',2); s.rect(152,125,156,144,'iron',2); s.rect(144,130,149,136,'gold',2)
    # the stand
    s.rect(172,102,175,142,'wood',2); s.rect(166,141,181,144,'wood',2); s.tube([(163,109),(168,112),(179,112),(184,108)],1.4,1.4,'bone',2); s.ell(173,100,3,4,'wood',2)
    # the bed: legs, a mattress with a hide on it, three ribs over the head
    s.rect(189,134,243,140,'wood',2); s.rect(188,124,192,144,'wood',2); s.rect(240,112,244,144,'wood',2); s.rect(192,126,240,134,'wax',1); s.poly([(192,122),(224,122),(226,126),(224,138),(219,135),(214,139),(208,136),(203,139),(198,135),(193,138)],'hide',2); s.poly([(204,124),(214,123),(214,131),(205,132)],'red',2,out=False); s.poly([(225,120),(230,117),(238,118),(239,125),(226,126)],'wax',2)
    for k in (2,1,0): s.tube([(242,118+k),(240-k*2,98+k*4),(229-k,90+k*6),(219+k*2,96+k*5)],2,.8,'bone',2-(k>1))
    # the flag with three scratches
    s.tube([(196,69),(222,68)],1.3,1.3,'wood',2); s.poly([(198,70),(220,70),(220,87),(216,92),(212,87),(207,93),(203,88),(198,91)],'blue',1); [s.tube([(206+i*5,74),(203+i*5,83)],.9,.4,'wax',2,out=False) for i in range(3)]
    # a second shelf with books, two of them lying
    s.rect(200,52,236,55,'wood',2); s.rect(204,55,206,59,'wood',1); s.rect(230,55,232,59,'wood',1); [s.rect(x,52-h,x+w,52,r,2) for x,w,h,r in ((203,4,11,'red'),(207,3,9,'green'),(210,4,12,'purple'))]; s.rect(217,49,229,52,'blue',2); s.rect(218,46,227,49,'gold',2)
    s.lantern(186,30); s.lantern(74,28)
    furhide(s,[(80,146),(84,143),(141,143),(146,147),(140,149),(136,152),(128,149),(112,152),(98,149),(90,152),(86,149)],'hide',2); s.light(111,122,130,1.0,(1,.84,.62)); s.light(161,56,44,.32,(.6,.8,1)); s.light(222,118,60,.25)
    return s,dict(lamps=s.lamps+[[111,131,58,0]],win=[wx,wy,ww,wh],fire=[111,137],board=[222,114],stand=[347,198])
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
    s.poly([(238,60),(264,57),(268,66),(260,76),(248,76),(241,69)],'dark',0,bev=0); s.poly([(222,57),(236,46),(256,43),(276,52),(272,60),(254,57),(238,61),(226,64)],'skull',3)   # the eye, and the heavy brow over it
    s.poly([(175,76),(187,70),(189,75),(181,82)],'dark',0,bev=0); s.poly([(266,84),(278,80),(285,90),(279,104),(270,100)],'dark',1,bev=0); s.poly([(204,66),(222,68),(216,73),(200,72)],'skull',3,out=False,bev=0)
    [s.tube(q,.6,.4,'skull',0,out=False,bev=0) for q in ([(232,72),(228,79),(232,86)],[(252,38),(250,42),(253,47)],[(212,58),(210,63)])]
    for x,l,w,c in ((174,20,3.4,2),(185,9,2,1),(195,15,2.8,2),(206,9,2,1),(216,12,2.4,1),(227,8,1.8,0),(237,10,2,-1)): s.tooth(x,94+(x>210)*2-(x in(185,195))*3,l,w,bend=c)
    # piles of what is left over
    s.poly([(156,144),(160,137),(166,133),(172,136),(178,144)],'scale',1); [s.ell(x,y,3,2,'scale',t) for x,y,t in ((162,140,2),(169,137,3),(172,141,2),(165,136,2))]; s.tube([(158,143),(161,136),(167,130)],1.8,.7,'bone',2); s.tube([(174,143),(177,137),(176,131)],1.6,.6,'bone',3)
    s.lantern(108,26,r=88); s.light(214,118,140,1.1,(1,.80,.55)); s.light(140,110,70,.25)
    return s,dict(smithLamps=s.lamps+[[214,116,70,0]],jaw=[172,110],eye=[253,67],nose=[180,76],mouth=[214,128])
OUTP={}; META={}
def save(n,a,cols=64):
    a=np.clip(a,0,255).astype('uint8'); im=Image.fromarray(a,'RGBA' if a.shape[2]==4 else 'RGB').quantize(cols,method=Image.Quantize.FASTOCTREE if a.shape[2]==4 else Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE); b=io.BytesIO(); im.save(b,'PNG',optimize=True); OUTP[n]=base64.b64encode(b.getvalue()).decode(); return im.convert('RGBA')
PV={}
for n,f in (('home',home),('smith',smith)): s,m=f(); META.update(m); save(n,s.C,96); L=s.lit(); save(n+'_l',L,96); save(n+'_e',s.E,8); PV[n]=(s,L)
def jawpic():
    j=Room(112,44,44)
    for x,l,w,c in ((13,16,3,-1),(23,9,2,-1),(33,12,2.4,0),(44,8,2,0),(54,10,2,1),(64,7,1.6,1)): j.tooth(x,19,l,w,up=-1,bend=c)
    j.tube([(18,30),(12,36),(4,38)],3,.6,'skull',2); j.poly([(4,14),(9,11),(17,17),(40,21),(64,19),(80,10),(94,3),(106,4),(108,16),(98,28),(76,34),(40,35),(16,31),(7,24)],'skull',2); j.poly([(7,24),(20,27),(44,30),(74,28),(94,18),(108,12),(108,16),(98,28),(76,34),(40,35),(16,31)],'skull',1,out=False,bev=0); return j.C
JAW=jawpic(); save('sjaw',JAW,24)
if len(sys.argv)>1: open(sys.argv[1],'w').write("// © 2026 Isaac Flake. All Rights Reserved.\n// v4homepics (this site): the rooms of the town, made by previews/tools/rooms8.py. Do not change it here.\n(function (RW) { RW.v4homePics = "+json.dumps({'img':OUTP,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n")
if len(sys.argv)>2:
    ims=[]
    for n,(s,L) in PV.items():
        c=s.C.copy()
        if n=='smith': x,y=META['jaw']; k=JAW[...,3]>0; h=min(44,176-y); c[y:y+h,x:x+112][k[:h]]=JAW[:h][k[:h]]
        bg=np.zeros((s.h,s.w,3))+np.array((22,38,58)); o=np.where(c[...,3:]>0,c[...,:3]*L/255,bg); o=np.where(s.E[...,3:]>0,s.E[...,:3],o); ims.append(Image.fromarray(o.astype('uint8')).resize((s.w*4,s.h*4),0))
    o=Image.new('RGB',(max(i.width for i in ims),sum(i.height+10 for i in ims))); y=0
    for i in ims: o.paste(i,(0,y)); y+=i.height+10
    o.save(sys.argv[2])
