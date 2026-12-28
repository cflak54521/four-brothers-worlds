# © 2026 Isaac Flake. All Rights Reserved.
# second sketch of the new town, cleaner and more pixelated (Caleb 2026-12-28): a hanging bridge town between stalactites, the guild hall round a huge stalagmite, the quest board and Captain Pip
import os, sys, math, numpy as np
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__)); src=open(os.path.join(here,'wagon5.py')).read(); src=src[:src.index('GR=(70,255,205)')]
for A,B in (('(N3-.5)*1.3+(N7-.5)*.9+BY*.55','(N3-.5)*.3+(N7-.5)*.35+BY*.1'),('a=np.round(a*9)/9','a=np.floor(a*5+BY*.95+.5)/5')):
    assert A in src; src=src.replace(A,B)
def engine(w,h):
    g={'__name__':'e'}; exec(src.replace('W,H=540,390','W,H=%d,%d'%(w,h)),g); return g
WARM=(255,170,80); COLD=(110,200,255); rnd=np.random.default_rng(12)
def spr(n): return np.array(Image.open('/tmp/spr/'+n+'.png').convert('RGBA'))
def put(out,im,x,y,flip=False,lit=1.0):
    if flip: im=im[:,::-1]
    h,w=im.shape[:2]; x=int(x-w/2); y=int(y-h+1)
    for j in range(h):
        for i in range(w):
            if im[j,i,3]>100 and 0<=y+j<out.shape[0] and 0<=x+i<out.shape[1]: out[y+j,x+i]=np.minimum(255,im[j,i,:3]*lit)
W,H=640,360; e=engine(W,H); S=e['S']; hexs=e['hexs']; N3,N7,N20,BY=e['N3'],e['N7'],e['N20'],e['BY']
def back():
    y,x=np.mgrid[0:H,0:W]; C=np.array(hexs('#040407 #08080d #0d0d14 #14131c #1d1a25 #282330 #362d38'),float); d=np.hypot((x-320)/300,(y-190)/180); v=4.6-3.6*d+BY*.5; out=C[np.clip(np.round(v),0,6).astype(int)]
    for lay,(col,num,lo,hi,sd) in enumerate((('#0c0b12 #12111a',22,40,160,3),('#08080d #0d0c14',14,60,210,5))):
        L=np.array(hexs(col),float); r=np.random.default_rng(sd); top=np.zeros(W); bot=np.full(W,float(H))
        for i in range(num):
            c=r.integers(0,W); w=r.integers(12,40); h=r.integers(lo,hi); k=np.clip(1-abs(np.arange(W)-c)/w,0,1); top=np.maximum(top,h*k**1.6+8)
            if i%2: c=r.integers(0,W); w=r.integers(14,60); h=r.integers(30,130); k=np.clip(1-abs(np.arange(W)-c)/w,0,1); bot=np.minimum(bot,H-h*k**1.5)
        q=(y<top[None,:])|(y>bot[None,:]); lit=((np.roll(top,-3)>top+2)[None,:]&(y<top[None,:])).astype(int); out[q]=L[lit][q]
    return out
s=S()
def stalac(x,w,l,z,sd,mat='rock'):
    r=np.random.default_rng(sd); s.k+=1
    P=[(x,-30),(x+r.normal(0,3),l*.3),(x+r.normal(0,4),l*.65),(x+r.normal(0,5),l)]; s.tube(P,[w,w*.78,w*.42,2],z,mat,lambda u,L:-.5+.5*math.sin(L*.22)*.5,step=1.6)
    for i in range(6):
        o=(i-2.5)/2.6*w; ll=l*r.uniform(.35,.8)*(1-abs(i-2.5)/6); s.tube([(x+o,-30),(x+o*.9,ll*.5),(x+o*.62,ll)],[w*.34,w*.24,1.5],z+w*.6,mat,lambda u,L:-.2+.6*math.sin(L*.19+i)*.5,step=1.5)
def stalag(x,w,top,z):
    s.k+=1; s.tube([(x-6,H+60),(x+3,H*.72),(x-2,H*.42),(x+4,top+40),(x+2,top)],[w*1.25,w*.8,w*.5,w*.2,2],z,'rock',lambda u,L:-.3+.35*math.sin(L*.17),step=1.8)
    r=np.random.default_rng(8)
    for i in range(9):
        o=(i-4)/4.2*w; t=top+70+abs(i-4)*34+r.uniform(-14,20); s.tube([(x+o*1.25,H+50),(x+o*.86,(H+t)/2+30),(x+o*.55,t)],[w*.3,w*.2,1.6],z+w*.7,'rock',lambda u,L:.1+.5*math.sin(L*.15+i)*.6,step=1.7)
def planks(x0,y0,x1,y1,z,mat='wood',v=8,d=0.): s.rect(x0,y0,x1,y1,z,mat,lambda x,y:d+(-2.1 if (x-x0)%v==0 else .5 if (x-x0)%v==1 else 0)+(.35 if ((x-x0)//v)%3==1 else 0)+(-.8 if ((y*7+((x-x0)//v)*31)%53)<1 else 0))
def logs(x0,y0,x1,y1,z,mat='dwood',v=6): s.rect(x0,y0,x1,y1,z,mat,lambda x,y:(1.1 if (y-y0)%v==1 else .4 if (y-y0)%v==2 else -2 if (y-y0)%v==0 else -.3)+(-.7 if ((x*3+((y-y0)//v)*17)%41)<1 else 0))
def beam(x0,y0,x1,y1,r,z,mat='dwood'): s.tube([(x0,y0),((x0+x1)/2,(y0+y1)/2),(x1,y1)],[r,r,r],z,mat,step=.8)
def glow(x,y,r=34,k=.75,c=WARM): s.glow.append((x,y,r,c,k))
def lantern(x,y,z=90,r=30,k=.75): beam(x,y-5,x,y-1,.6,z,'iron'); s.rect(x-2,y,x+2,y+4,z+1,'gold',lambda X,Y:3 if abs(X-x)<2 and Y<y+4 else -1); s.rect(x-2,y-1,x+2,y-1,z+2,'iron'); glow(x,y+2,r,k)
def window(x,y,w,h,z,arch=True): s.flat(lambda X,Y:None if arch and Y-y<w/2 and math.hypot(X-x,Y-y-w/2)>w/2+.4 else (('dwood',-1) if (abs(X-x)>w/2-1 or Y-y>h-1.5) else (('dwood',-1.) if X==x or (Y-y)==h//2 else ('gold',1.6+.8*math.sin(X*2+Y)))),(x-w/2,y,x+w/2,y+h),z,'gold'); glow(x,y+h/2,w*1.9+8,.55)
def rope(x0,y0,x1,y1,sag,z,r=.7,mat='rope'):
    P=[(x0+(x1-x0)*t,y0+(y1-y0)*t+sag*4*t*(1-t)) for t in np.linspace(0,1,9)]; s.tube(P,[r]*9,z,mat,step=.6); return lambda t:(x0+(x1-x0)*t,y0+(y1-y0)*t+sag*4*t*(1-t))
def bridge(x0,y0,x1,y1,sag,z=60,lamps=0):
    f=rope(x0,y0,x1,y1,sag,z,1.); g=rope(x0,y0-15,x1,y1-15,sag*.9,z+3,.8); n=int(abs(x1-x0)/5)
    for i in range(n+1):
        t=i/max(1,n); a,b=f(t); s.rect(int(a)-2,int(b)-1,int(a)+1,int(b)+1,z+2,'wood',lambda X,Y:.4 if Y<b else -.8)
        if i%3==0: c,d=g(t); beam(a,b,c,d,.5,z+1,'rope')
    for i in range(lamps): a,b=g((i+1)/(lamps+1)); lantern(a,b+4,z+6,26,.6)
def deck(x0,x1,y,z,cx,sup=True):
    s.rect(x0,y,x1,y+2,z+20,'wood',lambda X,Y:(.9 if Y==y else -.2)+(-1.6 if (X-x0)%9==0 else 0)); s.rect(x0+1,y+3,x1-1,y+7,z+18,'dwood',lambda X,Y:(.5 if Y==y+3 else -.5)+(-1 if (X-x0)%23==0 else 0))
    for x in np.arange(x0+4,x1,18): s.rect(x,y+8,x+3,y+11,z+17,'dwood')
    if sup:
        for a in (x0+6,x1-6): beam(a,y+7,cx+(a-cx)*.38,y+44,2.1,z+10)
def rail(x0,x1,y,z):
    for x in np.arange(x0,x1+1,12): s.rect(x,y-11,x+1,y,z,'dwood',lambda X,Y:.4)
    rope(x0,y-10,x1,y-10,1.,z+1,.7); rope(x0,y-5,x1,y-5,1.,z+1,.6)
def shingle(P,z,mat='dwood'): s.poly(P,z,mat,lambda x,y:(1.1 if (y//5)%2==0 and y%5==0 else -1.6 if y%5==4 else .1)+(-1.1 if (x+(y//5)*4)%8==0 else 0)+(.5 if ((x//8)*7+(y//5)*5)%11==0 else 0))

def moss(x0,x1,y,z,sd=1,long=9,d=.6):   # a cushion of moss with strands that hang down
    r=np.random.default_rng(sd); x=x0
    while x<x1:
        if r.random()<d:
            s.k+=1; s.ball(x,y,z,r.uniform(1.6,2.8),'kelp',r.uniform(0,.9),.7)
            if r.random()<.5: l=r.uniform(2,long); s.tube([(x,y),(x+r.normal(0,.6),y+l*.5),(x+r.normal(0,1),y+l)],[1,.9,.5],z,'kelp',lambda u,L:.6-u,step=.7)
        x+=r.uniform(1.6,3.4)
def mush(x,y,z,k=1.,mat='coral',c=(255,120,90),lean=0.):
    s.k+=1; s.tube([(x,y),(x+lean,y-5*k)],[1.5*k,1.1*k],z,'bone',lambda u,L:-.3); s.k+=1; s.ball(x+lean,y-6*k,z+3,4.4*k,mat,.8,.62); s.rect(x+lean-4*k,y-5*k+1,x+lean+4*k,y-5*k+1,z+9,'bone',lambda X,Y:.9); s.glow.append((x+lean,y-5*k,13*k+5,c,.5))
def cluster(x,y,z,sd,mat='teal',c=(90,255,220)):
    r=np.random.default_rng(sd)
    for i,(a,k) in enumerate(((-5,.7),(0,1.15),(6,.8))): mush(x+a+r.normal(0,.6),y,z+i,k,mat,c,a*.15)
def fern(x,y,z,k=1.):
    for a in (-1.25,-.7,-.15,.4,.95): s.k+=1; s.tube([(x,y),(x+math.sin(a)*6*k,y-math.cos(a)*8*k),(x+math.sin(a)*13*k,y-math.cos(a)*7*k+3*k)],[.9,1.2,.4],z,'kelp',lambda u,L:.8*(int(L)%2),step=.7)
def vine(x,y0,y1,z,sd=0):
    r=np.random.default_rng(int(x)*7+sd); s.tube([(x,y0),(x+r.normal(0,2.),(y0+y1)/2),(x+r.normal(0,2.),y1)],[.7,.7,.4],z,'kelp',lambda u,L:-.4,step=.8)
    for y in np.arange(y0+3,y1,3.6): s.k+=1; s.ball(x+(1.8 if int(y)%2 else -1.8),y,z+1,1.5,'kelp',.8,.8)
def collar(x,w,y,z): s.k+=1; s.tube([(x-w,y),(x,y+3),(x+w,y)],[1.6]*3,z,'rope',lambda u,L:.7 if int(L)%4<2 else -.7); s.tube([(x-w,y+4),(x,y+7),(x+w,y+4)],[1.4]*3,z,'rope',lambda u,L:.7 if int(L)%4<2 else -.7)
def anchor(x,y,z,k=1.): s.k+=1; s.tube([(x,y),(x,y+14*k)],[1.2*k]*2,z,'iron',lambda u,L:.6); s.tube([(x-7*k,y+9*k),(x-4*k,y+14*k),(x,y+15.5*k),(x+4*k,y+14*k),(x+7*k,y+9*k)],[.6,1.3*k,1.5*k,1.3*k,.6],z,'iron',lambda u,L:.4); s.rect(x-4*k,y+2*k,x+4*k,y+3*k,z+1,'wood'); s.k+=1; s.ball(x,y-1,z,1.8*k,'iron',.5)
def port(x,y,z,r=3.2): s.flat(lambda X,Y:None if math.hypot(X-x,Y-y)>r+.3 else (('iron',1.) if math.hypot(X-x,Y-y)>r-1 else ('gold',2.2)),(x-r-1,y-r-1,x+r+1,y+r+1),z,'iron'); glow(x,y,16,.45)
def oldlogs(x0,y0,x1,y1,z,mat='dwood',v=6,sd=1):   # old boards: some grey, some patched, some gone
    r=np.random.default_rng(sd); rows=int((y1-y0)//v)+1; cut=[sorted(r.integers(int(x0),int(x1),3)) for _ in range(rows)]; tone=[[r.choice([-.5,0,0,.35,.8]) for _ in range(4)] for _ in range(rows)]; ms=[[('old' if r.random()<.13 else 'wood' if r.random()<.3 else mat) for _ in range(4)] for _ in range(rows)]
    def f(x,y):
        j=int((y-y0)//v); k=sum(x>=c for c in cut[j]); 
        if (y-y0)%v==0 or x in cut[j]: return (mat,-2.2)
        return (ms[j][k],tone[j][k]+(.7 if (y-y0)%v==1 else -.5 if (y-y0)%v==v-1 else 0))
    s.rect(x0,y0,x1,y1,z,mat,f)
def oldroof(P,z,sd=1,mat='wood'):   # shingles: rows, a few missing, some of green moss
    r=np.random.default_rng(sd); T={}
    def f(x,y):
        j=y//5; i=(x+(j%2)*4)//8; t=T.setdefault((i,j),(r.choice([-.6,0,0,.5]),r.random()))
        if t[1]<.05: return ('dwood',-2.4)
        if (x+(j%2)*4)%8==0 or y%5==4: return (mat,-1.9)
        return ('kelp' if t[1]>.93 else mat,t[0]+(.9 if y%5==0 else 0))
    s.poly(P,z,mat,f)
# ---- rock
stalac(122,42,300,0,1); stalac(512,44,306,0,2); stalac(16,30,214,-6,3); stalac(624,40,270,-4,4); stalac(206,30,150,-14,6); stalac(438,32,170,-14,7); stalac(284,16,52,-20,8); stalac(384,20,66,-20,9); stalag(320,104,22,10)
# ---- the guild hall: four floors round the stalagmite, the third one is the stern of an old ship
Z=130; deck(206,434,246,Z,320); [beam(x,254,320+(x-320)*.55,316,3,Z-2) for x in (220,264,376,420)]; collar(320,60,262,Z+1)
oldlogs(254,190,386,245,Z+4,sd=2)
for x in (254,286,350,382): s.rect(x,188,x+4,245,Z+8,'wood',lambda X,Y:.6 if (X-x)<2 else -.7)
s.flat(lambda X,Y:None if Y<210 and math.hypot(X-320,Y-210)>19 else (('iron',.5) if (math.hypot(X-320,Y-210)>16.5 and Y<210) or abs(X-320)>16 else (('gold',1.4) if abs(X-320)<3 else ('wood',-.5 if (X-302)%6 else -2.2))),(301,191,339,245),Z+9,'wood'); [s.rect(320+a,y,320+a+8,y+1,Z+11,'iron',lambda X,Y:.6) for a in (-14,6) for y in (212,232)]; glow(320,232,56,.8)
for x in (271,369): window(x,204,11,17,Z+9)
oldroof([(232,192),(408,192),(396,180),(368,166),(272,166),(244,180)],Z+14,3)
deck(258,382,166,Z+16,320,False); rail(260,380,166,Z+40)
oldlogs(272,130,368,165,Z+12,sd=5); [s.rect(x,130,x+3,165,Z+15,'wood',lambda X,Y:.5 if X==x else -.5) for x in (272,303,334,365)]
for x in (288,319,351): window(x,140,10,14,Z+16)
oldroof([(256,132),(384,132),(372,122),(352,116),(288,116),(268,122)],Z+20,7)
# the stern: curved sides, a row of windows, carved gold, two lamps
def stern(X,Y):
    t=(Y-74)/42; w=33+7*(1-abs(t-.35)*1.1); 
    if abs(X-320)>w: return None
    if abs(X-320)>w-2.2: return ('gold',.6 if (Y//3)%2 else -.6)
    if 86<=Y<=101: 
        k=(X-320+100)%10
        if abs(X-320)<30: return ('gold',2.1) if 2<k<9 and 88<=Y<=99 and Y!=94 else ('wood',.2)
    if Y in (84,85,102,103): return ('gold',.9 if Y%2==0 else -.5)
    return ('dwood',(-1.6 if (Y-74)%6==0 else .5)+(.6 if (X//9+Y//6)%4==0 else 0))
s.flat(stern,(276,74,364,117),Z+24,'dwood'); glow(320,94,56,.7); [lantern(x,82,Z+30,28,.8) for x in (283,357)]
s.poly([(316,104),(324,104),(327,112),(320,117),(313,112)],Z+28,'gold',lambda X,Y:.6)
oldroof([(280,76),(360,76),(350,66),(334,60),(306,60),(290,66)],Z+28,11)
# the mast with crow's nest, sail and shrouds
beam(346,64,346,-4,2.2,Z+22,'wood'); s.rect(326,20,368,22,Z+24,'wood',lambda X,Y:.6); s.poly([(328,23),(366,23),(360,30),(352,27),(346,32),(340,27),(333,31)],Z+25,'bone',lambda X,Y:-.6+(.7 if (X//4)%2 else 0)); s.rect(338,42,354,50,Z+26,'dwood',lambda X,Y:.7 if Y<44 else (-1.4 if (X-338)%4==0 else 0)); lantern(346,34,Z+28,30,.8); [rope(346+a*.2,24,346+a,66,2,Z+21,.6) for a in (-34,-22,24,36)]
# bow with figurehead as a balcony on the right, an anchor on the left
s.poly([(382,152),(420,148),(434,138),(438,141),(428,160),(406,172),(382,174)],Z+22,'dwood',lambda x,y:(-1.7 if (y+x//12)%6==0 else .5)); beam(433,142,452,128,1.4,Z+23,'wood'); port(394,162,Z+26); port(410,159,Z+26); s.k+=1; s.ball(436,134,Z+27,3,'gold',.8); s.tube([(436,136),(434,144),(428,152)],[2.4,3,1.6],Z+26,'gold',lambda u,L:.3)
s.tube([(238,184),(238,196)],[.8,.8],Z+30,'iron'); anchor(238,198,Z+30,1.25)
for x in (295,345): s.flat(lambda X,Y,x=x:None if Y>224-abs(X-x)*.8 or (Y>216 and (X*7)%5==0) else (('gold',1.) if (abs(X-x)<(Y-199)*.28 and 199<Y<213) else ('cloth',.8 if (X-x+9)%5 else -.4)),(x-6,192,x+6,226),Z+18,'cloth'); s.rect(x-8,191,x+8,192,Z+20,'gold',lambda X,Y:.4)
# ---- the quest board
bx=228
for a in (-22,19): s.rect(bx+a,184,bx+a+3,246,Z+26,'wood',lambda X,Y:.4)
s.rect(bx-20,190,bx+20,234,Z+27,'dwood',lambda X,Y:(-1.6 if (Y-190)%8==0 else .6)); oldroof([(bx-27,191),(bx+27,191),(bx+20,182),(bx-20,182)],Z+30,4)
for i,(a,b) in enumerate([(-18,193),(-8,192),(2,194),(11,192),(-18,205),(-7,207),(3,206),(12,205),(-17,219),(-6,220),(4,218),(12,220)]):
    w,h=(7,10) if i%3 else (8,11); s.k+=1; s.rect(bx+a,b,bx+a+w-1,b+h-1,Z+31+i*.1,'bone',lambda X,Y,a=a,b=b,w=w,i=i:('cloth',2.2) if Y-b==2 and (X-bx-a)%2==1 and X-bx-a<2+(i%4)*2 else ('bone',-2.2) if Y-b in (5,7) and 1<=X-bx-a<w-1 else ('bone',1.2 if i%4==0 else .3))
lantern(bx-25,194,Z+34,36,.9); lantern(bx+24,194,Z+34,36,.9); rail(388,434,246,Z+36); lantern(424,226,Z+38,30,.7)
# ---- market: a ship cut in half is the shop, sails are the awnings
deck(66,188,240,60,122); collar(122,24,250,70); bridge(188,240,208,246,2,64); rail(66,72,240,86); rail(178,188,240,86)
def stall(x,y,c,z):
    for a in (-14,13): s.rect(x+a,y-25,x+a+1,y,z,'wood')
    s.rect(x-15,y-8,x+15,y-1,z+3,'wood',lambda X,Y:1 if Y<y-6 else (-1.6 if (X-x)%6==0 else -.2)); s.poly([(x-19,y-22),(x+19,y-22),(x+14,y-33),(x-14,y-33)],z+4,c,lambda X,Y:(1.5 if ((X-x+60)//6)%2 else -.8)); s.k+=1
    for i in range(6): s.k+=1; s.ball(x-11+i*4.6,y-10,z+6,1.9,('coral','kelp','gold','copper','bone','teal')[(i+int(x))%6],.7)
    lantern(x+10,y-20,z+7,26,.7)
stall(88,240,'cloth',84); stall(160,240,'teal',84)
s.poly([(102,214),(146,214),(143,202),(132,195),(116,195),(105,202)],86,'dwood',lambda x,y:(-1.7 if (y-195)%5==0 else .6)); s.rect(106,214,142,239,85,'wood',lambda X,Y:-1.6 if (X-106)%6==0 else 0); port(115,224,88,4); s.rect(127,218,137,239,88,'dwood',lambda X,Y:-1.5 if X in (127,137) or Y==218 else .3); s.rect(123,193,125,196,87,'wood')
deck(96,150,132,62,122,False); rail(96,150,132,76); deck(94,154,186,62,122,False); rail(94,154,186,76); [window(x,y,8,12,70) for x,y in ((112,92),(134,108),(112,152),(134,150))]
for y0,y1,x in ((132,186,144),(186,204,98)): [beam(x+a,y0-8,x+a,y1,.7,90,'rope') for a in (0,6)]; [s.rect(x,y,x+6,y,91,'wood',lambda X,Y:.6) for y in range(y0-6,y1,5)]
# ---- training place
deck(-4,44,250,60,18); bridge(44,250,66,240,2,64); rail(-4,4,250,86); rail(34,44,250,86)
def dummy(x,y,z): s.rect(x-1,y-22,x+1,y,z,'wood'); s.rect(x-7,y-16,x+7,y-14,z+1,'wood'); s.k+=1; s.ball(x,y-12,z+2,4.8,'rope',.3,1.4); s.k+=1; s.ball(x,y-23,z+2,3.6,'rope',.8); s.rect(x-1,y-14,x+1,y-12,z+9,'cloth',lambda X,Y:2)
dummy(12,250,84); dummy(30,250,84); lantern(44,232,88,28,.7)
# ---- shrine of the legendary weapons
deck(462,562,240,60,512); collar(512,25,250,70); bridge(434,246,462,240,2,64); rail(462,470,240,86); rail(554,562,240,86)
s.flat(lambda X,Y:None if Y<200 and math.hypot(X-512,Y-200)>37 else (('teal',-1.4 if (X//6+Y//6)%2 else -1.9) if (Y>=200 and abs(X-512)<29) or (Y<200 and math.hypot(X-512,Y-200)<29) else ('rock',(-1.6 if abs((math.atan2(Y-200,X-512)*5.1)%1)<.1 else .7) if Y<200 else (-1.6 if (Y-200)%9==0 else .7))),(475,163,549,239),84,'rock')
for i,(x,h,c) in enumerate(((491,18,(120,200,255)),(501,23,(190,130,255)),(512,29,(255,214,120)),(523,23,(255,90,90)),(533,18,(140,255,190)))):
    y=239-h*.45; s.rect(x-4,y,x+3,239,90,'rock',lambda X,Y,y=y:1.4 if Y<y+2 else (-1. if X in (x-4,x+3) else .2))
    if i==2: s.rect(x-1,y-22,x,y-1,94,'glass',lambda X,Y:1.6 if X==x-1 else 0); s.rect(x-4,y-7,x+3,y-6,96,'gold',lambda X,Y:1.6)
    elif i==1: s.rect(x-1,y-16,x-1,y-1,94,'wood',lambda X,Y:.6); s.k+=1; s.ball(x-.5,y-17,95,2.8,'iron',-2)
    elif i==0: s.tube([(x-2,y-2),(x+4,y-10),(x-2,y-18)],[.9]*3,94,'glass',lambda u,L:1.4); s.rect(x-2,y-18,x-2,y-2,93,'bone')
    elif i==3: [beam(x-.5,y-8,x-.5+5.4*math.cos(a),y-8+5.4*math.sin(a),1.1,94,'cloth') for a in (.78,2.36,3.93,5.5)]
    else: s.k+=1; s.ball(x-.5,y-7,94,5.4,'copper',.7)
    glow(x,y-9,20,.85,c)
lantern(481,218,96,24,.6); lantern(543,218,96,24,.6); [window(x,y,8,12,70) for x,y in ((500,84),(524,108),(504,132))]
# ---- the chain lift
deck(580,644,246,60,624); bridge(562,240,580,246,2,64); rail(580,586,246,86)
for x in (590,634): s.rect(x-5,170,x+4,245,88,'rock',lambda X,Y:(-1.6 if (Y-170)%11==0 else .7)+(.4 if X<x-2 else -.5)); s.rect(x-7,165,x+6,170,90,'rock',lambda X,Y:.9 if Y<167 else 0)
s.rect(582,154,642,165,92,'dwood',lambda X,Y:.9 if Y<157 else (-1.6 if (X-582)%10==0 else .2)); [s.tube([(x,165),(x+sg*3,178),(x+sg,188)],[2.4,1.7,.6],93,'bone',lambda u,L:.5) for x,sg in ((600,1),(624,-1))]
for a in np.linspace(0,6.283,9)[:-1]: beam(612,141,612+13*math.cos(a),141+13*math.sin(a),.9,96,'wood')
s.tube([(612+14*math.cos(a),141+14*math.sin(a)) for a in np.linspace(0,6.4,18)],[1.9]*18,97,'iron',lambda u,L:.8 if int(L)%5<3 else -.9); s.k+=1; s.ball(612,141,99,3.2,'gold',.6)
def chain(x,y0,y1,z):
    s.k+=1
    for i,y in enumerate(np.arange(y0,y1,3)): s.ball(x,y,z,1.7 if i%2 else 1.1,'iron',1. if i%2 else -.4,1.3)
chain(598,146,306,100); chain(626,146,306,100); s.rect(590,306,634,309,104,'wood',lambda X,Y:.8 if Y<308 else -.6); rail(592,632,306,106); [beam(x,306,612+(x-612)*.7,282,.8,105,'rope') for x in (592,632)]; lantern(612,290,108,38,.9)
# ---- ship houses, tied to the rock
def hull(x,y,z,f=1,sd=1):
    s.poly([(x-32*f,y-12),(x+28*f,y-12),(x+37*f,y-20),(x+35*f,y-6),(x+21*f,y+8),(x-20*f,y+9),(x-30*f,y)],z,'dwood',lambda X,Y:(-1.7 if (Y-y+40)%6==0 else .5)); oldlogs(x-18,y-32,x+15,y-13,z-1,'wood',5,sd); oldroof([(x-24,y-30),(x+21,y-30),(x+13,y-42),(x-16,y-42)],z+2,sd); window(x-8,y-28,8,11,z+3); window(x+7,y-28,8,11,z+3); [port(x+a,y-3,z+3,2.4) for a in (-17,-3,11)]
    for a in (-26,24): beam(x+a,y-12,x+a*.6,-10,.8,z-2,'rope'); s.k+=1; s.ball(x+a,y-12,z+4,2,'iron',.4)
hull(202,142,96,1,3); hull(442,104,96,-1,9); bridge(150,132,172,134,1,98); bridge(232,134,260,166,2,Z+18); bridge(380,166,414,98,3,100); bridge(470,96,490,112,2,70)
anchor(180,150,99,.8); vine(430,113,140,98); vine(214,151,172,98); vine(196,151,164,98)
for (x0,y0,x1,y1,sg,n) in ((178,182,250,190,11,3),(390,190,472,180,14,4),(150,170,204,152,7,2)):
    f=rope(x0,y0,x1,y1,sg,122,.6)
    for i in range(n): a,b=f((i+1)/(n+1)); lantern(a,b+3,124,24,.6)
for x in (262,378): s.rect(x-3,237,x+3,245,Z+36,'iron',lambda X,Y:.3); s.k+=1; [s.ball(x+q,234-abs(q),Z+38,2.5-abs(q)*.3,'gold',2.6,1.5) for q in (-2,0,2)]; glow(x,232,46,1.)
# ---- moss, mushrooms, ferns, vines
for a,b,y,z,sd in ((206,434,250,Z+22,1),(66,188,244,82,2),(462,562,244,82,3),(-4,44,254,82,4),(580,640,250,82,5),(258,382,170,Z+44,6),(96,150,136,80,7),(94,154,190,80,8)): moss(a,b,y,z,sd,8,.42)
for a,b,y,sd in ((236,300,190,9),(350,404,190,10),(262,284,131,11),(352,380,131,12),(286,300,73,13)): moss(a,b,y,Z+46,sd,5,.55)
for x,y,sd in ((88,60,1),(150,72,2),(478,66,3),(546,80,4),(10,120,5),(604,60,6),(214,70,7),(446,40,8)): moss(x-9,x+9,y,60,sd+20,14,.8)
for x,y0,y1 in ((92,64,120),(152,76,112),(480,70,150),(550,84,150),(590,64,118),(8,122,170),(30,90,150),(262,262,300),(384,262,292)): vine(x,y0,y1,72,3)
cluster(262,306,170,1); cluster(388,322,170,2,'coral',(255,140,100)); cluster(300,342,172,3,'coral',(255,140,100)); cluster(352,336,172,4); cluster(232,340,168,5); mush(142,86,74,.8,'teal',(90,255,220)); mush(98,112,74,.8,'coral'); mush(538,126,74,.9,'teal',(90,255,220)); mush(484,96,74,.7,'coral'); mush(600,110,40,.9,'teal',(90,255,220)); mush(376,165,Z+46,.6,'coral'); mush(264,165,Z+46,.5,'teal',(90,255,220))
for x,y,z in ((248,300,168),(400,306,168),(326,346,174),(70,239,92),(184,239,92),(556,239,92),(466,239,92),(40,249,92)): fern(x,y,z,.8)
glow(320,196,110,.3); glow(122,226,80,.3); glow(612,226,70,.3)
out=s.paint(back()); y,x=np.mgrid[0:H,0:W]
for (n,X,Y,f,l) in (('golem_0',284,245,0,1.05),('jagged_29',198,243,0,1),('knight_0',360,245,1,1.),('wizard_29',482,239,0,1.),('beast_29',116,239,1,1),('cute_0',148,239,0,1),('float_0',572,241,0,1.),('jagged_110',20,249,1,1),('golem_0',612,305,0,1),('cute_29',300,165,1,.9),('wizard_0',122,131,1,.9)): put(out,spr(n),X,Y,f,l)
v=np.clip(1.12-np.hypot((x-320)/430,(y-180)/265)**3*.5,.5,1); out=out*(np.floor(v*8+BY*.9+.5)/8)[...,None]
town=Image.fromarray(np.clip(out,0,255).astype('uint8')).resize((1920,1080),0)
# ------------------------------------------------------------------ close up: the board and Captain Pip (twice as big)
W,H=640,190; e=engine(W,H); S=e['S']; N3,N7,N20,BY=e['N3'],e['N7'],e['N20'],e['BY']; s=S()
def back2():
    y,x=np.mgrid[0:H,0:W]; C=np.array(hexs('#0a0706 #140d0a #1f1510 #2c1d15 #3b281c #4c3525 #5f4431'),float); v=2.7+BY*.35+np.where(y%22==0,-1.8,np.where(y%22==1,.8,0))-abs(y-90)/90+np.where((x+(y//22)*57)%140==0,-1.4,0); out=C[np.clip(np.round(v),0,6).astype(int)]; q=y>184; F=np.array(hexs('#120c09 #221610 #34231a #483124 #5e4231 #785640 #93704f'),float); v2=3.6-(y-184)/9+np.where((x+int(0))%44<1,-2,0)+np.where(y<187,1.4,0); out[q]=F[np.clip(np.round(v2),0,6).astype(int)][q]; return out
bx=126
for a in (-78,70): s.rect(bx+a,2,bx+a+8,186,20,'wood',lambda X,Y:.8 if (X-bx-a)<2 else (-.9 if (X-bx-a)>6 else 0)+(-.8 if (Y*5+X)%61==0 else 0))
s.rect(bx-70,22,bx+70,156,21,'dwood',lambda X,Y:(-2 if (Y-22)%19==0 else 1. if (Y-22)%19==1 else .1)+(-1 if False else 0)); oldroof([(bx-96,24),(bx+96,24),(bx+74,2),(bx-74,2)],24,5)
def note(x,y,w,h,t,st,z,big=False,mat='bone'):
    s.k+=1
    def f(X,Y):
        dx,dy=X-x,Y-y; u=dx*math.cos(t)+dy*math.sin(t); v=-dx*math.sin(t)+dy*math.cos(t)
        if not(0<=u<w and 0<=v<h) or (v>h-2 and int(u*1.7)%5==0) or (u+v<2.5): return None
        if 0<v-5<4 and 4<=u<4+st*5 and (u-4)%5<4 and abs((u-4)%5-1.5)+abs(v-7)<2.6: return ('cloth',2.6)
        for l,(ln) in enumerate((.8,.62)): 
            if int(v)==13+l*4 and 4<u<w*ln: return ('bone',-2.6)
        return (mat,.9+(.5 if u<1.2 or v<1.2 else 0)+(-.9 if u>w-1.5 or v>h-1.5 else 0)+(-.5 if abs(u-w*.55)<.5 else 0))
    s.flat(f,(x-14,y-8,x+w+10,y+h+16),z,'bone'); s.k+=1; s.ball(x+w/2*math.cos(t),y+2.5+w/2*math.sin(t),z+2,1.9,'iron',1.4)
for (x,y,w,h,t,st) in ((-64,30,26,25,-.05,1),(-34,28,28,27,.06,2),(-1,31,25,24,-.03,1),(29,28,30,27,.05,3),(-66,62,28,27,.07,2),(-33,64,27,24,-.06,4),(33,64,28,27,-.04,2),(-62,97,30,26,-.05,5),(-28,96,26,27,.04,1),(3,98,29,25,-.06,3),(38,97,26,27,.06,1),(-40,126,30,25,.03,2),(12,128,27,24,-.05,1)): note(bx+x,y,w,h,t,st,30+rnd.random()*4)
s.ball(bx+12,68,33,1.9,'iron',1.4)   # the nail where the torn note hung
s.flat(lambda X,Y:('bone',.8) if (Y-66)<(3+((X*5)%4)) and abs(X-bx-12)<9-abs(Y-66) else None,(bx+2,66,bx+22,72),32,'bone')
for x in (bx-90,bx+90): s.rect(x-1,30,x+1,40,40,'iron'); s.rect(x-5,40,x+5,52,41,'gold',lambda X,Y,x=x:3 if abs(X-x)<4 and 41<Y<51 else -1.4); s.rect(x-6,39,x+6,40,42,'iron'); s.rect(x-6,52,x+6,53,42,'iron'); s.glow.append((x,46,90,WARM,.85))
# Captain Pip, very small, in a helmet for somebody else, on his pile of stones
px,py=470,118; rr=np.random.default_rng(3)
for lv,(n,wd,yy) in enumerate(((8,92,178),(7,72,167),(6,52,156),(4,32,146),(2,12,137))):
    for i in range(n): s.k+=1; X=px+(i-(n-1)/2)*wd*2/n+rr.normal(0,1.6); s.ball(X,yy+rr.normal(0,1.2),20+lv*3+rr.random(),rr.uniform(8,12),'rock',rr.uniform(-.7,.6),.72)
s.k+=1; s.poly([(px-6,py-9),(px-11,py+2),(px-14,py+6),(px-9,py+5),(px-6,py+7),(px-2,py+3)],36,'cloth',lambda x,y:1. if (x+y//3)%5<4 else -.6)
for a in (-3.5,3.5): s.k+=1; s.ball(px+a,py+3,40,2.8,'rock',.2,.7)
s.k+=1; s.ball(px,py-2,42,9,'rock',.8,.95)
s.k+=1; s.ball(px,py-21,50,21,'iron',.5,.92); s.k+=1; s.tube([(px-22,py-12),(px,py-7),(px+22,py-12)],[2.6]*3,64,'gold',lambda u,L:.8 if int(L)%6<4 else -.8); s.tube([(px,py-40),(px+1,py-24),(px,py-9)],[1.6,2.2,2.2],72,'gold',lambda u,L:.6)
for a in (-14,-7,7,14): s.k+=1; s.ball(px+a,py-10+abs(a)*-.1,67,1.2,'iron',2.)
for g in (-1,1): s.tube([(px+g*17,py-30),(px+g*29,py-34),(px+g*35,py-49)],[4.6,3.4,.8],60,'bone',lambda u,L:.8*u)
s.k+=1; s.ball(px,py-42,74,3.6,'cloth',1.2); s.tube([(px,py-43),(px-8,py-55),(px-23,py-53)],[2.8,4.4,1],73,'cloth',lambda u,L:1.)
for g in (-1,1): s.k+=1; s.ball(px+g*4.6,py-1.4,90,2.1,'gold',3.6); s.k+=1; s.ball(px+g*4.6,py-1.2,93,.9,'iron',-3)
for g in (-1,1):
    for q in range(6): s.tube([(px+g*.6,py+4),(px+g*(13+q*1.2),py+3+q*1.6),(px+g*(27-q*1.6),py+6+q*2.7),(px+g*(31-q*2.4),py+1+q*4.2)],[2.2,3.,2.2,.6],76+q*.3,'kelp',lambda u,L,q=q:(.9 if int(L)%3 else -.5)+(.3 if q%2 else 0))
for g,q in ((-1,18),(1,14)): s.k+=1; s.ball(px+g*q,py+5,84,1.3,'coral',1.6)   # tiny flowers in the moss
s.glow.append((px,py-4,16,WARM,.5))
beam(px+13,py-6,px+23,py-20,1.7,80,'wood'); s.rect(px+15,py-33,px+33,py-23,81,'dwood',lambda X,Y:.8 if Y<py-31 else 0); s.rect(px+14,py-35,px+34,py-33,82,'cloth',lambda X,Y:1.6)
# a table with a stamped note and ink
s.rect(px+92,150,px+150,155,50,'wood',lambda X,Y:1 if Y<152 else -.5); [s.rect(px+a,156,px+a+5,186,49,'dwood') for a in (97,141)]; note(px+108,118,34,31,-.08,3,60); s.k+=1; s.flat(lambda X,Y:('cloth',2.) if 8.2<math.hypot(X-px-128,Y-140)<10.6 or (abs(X-px-128)<(Y-133)*.5 and 133<Y<146) else None,(px+114,126,px+142,154),66,'cloth'); s.k+=1; s.ball(px+142,145,56,6,'glass',-1.4,.9); s.rect(px+139,137,px+145,140,57,'iron')
moss(bx-92,bx+92,24,44,31,7,.6); moss(px-40,px+44,172,60,32,5,.35); mush(px-62,182,62,1.6,'coral'); mush(px-74,184,62,1.1,'coral'); mush(px+66,183,62,1.4,'teal',(90,255,220)); fern(px+80,184,60,1.3); fern(bx+104,185,60,1.5); fern(bx-100,185,60,1.3); vine(20,0,60,40); vine(34,0,34,40); vine(610,0,70,40); vine(598,0,40,40)
s.glow.append((px,60,150,WARM,.5)); s.glow.append((px+130,120,70,WARM,.35))
out=s.paint(back2())
big=spr('jagged_29b'); 
def put2(im,x,y,f=False):
    im=np.array(Image.fromarray(im).resize((im.shape[1]*2//1*1,im.shape[0]*2//1*1),0)) if False else im; put(out,im,x,y,f,1.05)
put2(spr('golem_110b'),240,185,True); put2(spr('knight_0b'),330,185); 
# the torn note in his hand
for j in range(20):
    for i in range(18):
        X,Y=216+i+int(j*.15),118+j-int(i*.1)
        if j==0 and i%3==0 or j==19 and i%2: continue
        out[Y,X]=(226,214,176) if not(j in(9,12,15) and 3<i<14) else (120,104,76)
        if j in (3,4,5) and i in (4,5,6,9,10,11): out[Y,X]=(170,44,44)
y,x=np.mgrid[0:H,0:W]; out*=np.clip(1.15-np.hypot((x-320)/470,(y-90)/210)**3*.5,.5,1)[...,None]
close=Image.fromarray(np.clip(out,0,255).astype('uint8')).resize((1920,570),0)
im=Image.new('RGB',(1920,1662),(6,6,8)); im.paste(town,(0,0)); im.paste(close,(0,1092)); im.save(sys.argv[1] if len(sys.argv)>1 else '/tmp/town2.png')
