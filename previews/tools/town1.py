# © 2026 Isaac Flake. All Rights Reserved.
# sketch of the new town (Caleb 2026-12-28): a hanging bridge town between stalactites, the guild hall round a huge stalagmite, the quest board and Captain Pip
import os, sys, math, numpy as np
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__)); src=open(os.path.join(here,'wagon5.py')).read(); src=src[:src.index('GR=(70,255,205)')]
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
# ------------------------------------------------------------------ the town
W,H=720,400; e=engine(W,H); S=e['S']; hexs=e['hexs']; N3,N7,N20,BY=e['N3'],e['N7'],e['N20'],e['BY']
def back():
    y,x=np.mgrid[0:H,0:W]; C=np.array(hexs('#030305 #07070b #0c0c12 #13121a #1b1922 #26212a #342b30'),float); d=np.hypot((x-360)/330,(y-215)/190); v=4.2-3.4*d+(N20-.5)*1.4+(N7-.5)*.6+BY*.9; out=C[np.clip(np.round(v),0,6).astype(int)]
    for lay,(col,num,lo,hi,sd) in enumerate((('#0b0a10 #100f16 #16141c',26,40,170,3),('#08080c #0d0c12 #131118',18,60,230,5))):
        L=np.array(hexs(col),float); r=np.random.default_rng(sd); top=np.zeros(W); bot=np.full(W,float(H))
        for i in range(num):
            c=r.integers(0,W); w=r.integers(12,46); h=r.integers(lo,hi); k=np.clip(1-abs(np.arange(W)-c)/w,0,1); top=np.maximum(top,h*k**1.6+8); 
            if i%2: c=r.integers(0,W); w=r.integers(14,60); h=r.integers(30,150); k=np.clip(1-abs(np.arange(W)-c)/w,0,1); bot=np.minimum(bot,H-h*k**1.5)
        q=(y<top[None,:])|(y>bot[None,:]); sh=np.clip(np.round(1+(N7-.5)*2+BY*.8+np.clip(1-d,0,1)),0,2).astype(int); out[q]=L[sh][q]
    for i in range(60):
        X,Y=int(rnd.integers(0,W)),int(rnd.integers(60,H)); out[Y,X]=np.minimum(255,out[Y,X]+np.array((60,40,16))*rnd.random())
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
# rock that hangs and rises
stalac(140,48,330,0,1); stalac(584,50,336,0,2); stalac(26,34,250,-6,3); stalac(700,46,300,-4,4); stalac(232,34,170,-14,6); stalac(494,36,184,-14,7); stalac(320,20,60,-20,8); stalac(430,24,74,-20,9)
stalag(360,112,34,10)
# ---- the guild hall round the stalagmite
Z=130; deck(236,486,262,Z,360); 
for x in (250,300,420,470): beam(x,270,360+(x-360)*.55,338,3,Z-2)
logs(284,202,436,261,Z+4); 
for x in (284,318,400,433): s.rect(x,200,x+4,261,Z+8,'wood',lambda X,Y:.5 if (X-x)<2 else -.6)
s.flat(lambda X,Y:None if Y<224 and math.hypot(X-360,(Y-224)*1.0)>20 else (('iron',.4) if (math.hypot(X-360,Y-224)>17.5 and Y<224) or abs(X-360)>17 else (('gold',1.2) if abs(X-360)<4 else (('wood',-.6 if (X-340)%6 else -2)))),(340,204,380,261),Z+9,'wood'); glow(360,246,60,.75)   # the big door, a gap of light
for x in (301,418): window(x,218,11,17,Z+9)
shingle([(262,206),(458,206),(440,190),(404,160),(316,160),(280,190)],Z+14,'wood'); 
logs(320,128,400,160,Z+6); 
for x in (338,360,382): window(x,136,9,13,Z+9)
shingle([(302,134),(418,134),(400,120),(378,98),(342,98),(320,120)],Z+16,'wood')
deck(306,414,160,Z+2,360,False); rail(308,412,160,Z+34)
# the bow of an old ship as a balcony
s.poly([(414,152),(466,146),(478,137),(481,140),(470,160),(446,174),(416,176)],Z+22,'dwood',lambda x,y:(-1.7 if (y-int((x-414)*-.1))%6==0 else .4)); beam(474,140,500,122,1.6,Z+23,'wood'); s.rect(436,155,441,160,Z+24,'gold',lambda X,Y:2.4); s.rect(450,153,455,158,Z+24,'gold',lambda X,Y:2.4); glow(446,158,24,.5)
beam(478,138,486,130,2,Z+24,'gold')
# banners with the town's sign
for x in (326,394): s.flat(lambda X,Y:None if Y>240-abs(X-x)*.8 else (('gold',1.) if (abs(X-x)<(Y-212)*.28 and 212<Y<228) else ('cloth',.9 if (X-x+9)%5 else -.3)),(x-7,204,x+7,240),Z+18,'cloth'); s.rect(x-9,203,x+9,205,Z+20,'gold',lambda X,Y:.4)
# chimney
s.rect(404,96,412,124,Z+12,'rock',lambda X,Y:-1 if Y%5==0 or (X+(Y//5)*3)%6==0 else .3)
# ---- the quest board: twice as tall as a hero
bx=262; [s.rect(bx+a,196,bx+a+3,262,Z+26,'wood',lambda X,Y:.3) for a in (-24,21)]; s.rect(bx-22,204,bx+22,250,Z+27,'dwood',lambda X,Y:(-1.4 if (Y-204)%8==0 else .7)); shingle([(bx-29,204),(bx+29,204),(bx+21,194),(bx-21,194)],Z+30,'wood')
r=np.random.default_rng(5)
for i,(a,b) in enumerate([(-19,207),(-8,206),(4,208),(14,206),(-20,219),(-9,221),(2,220),(12,219),(-18,233),(-6,234),(5,232),(14,234)]):
    w,h=(8,10) if i%3 else (9,11); t=r.uniform(-.12,.12); s.flat(lambda X,Y,a=a,b=b,w=w,h=h,t=t,i=i:(lambda u,v:None if not(0<=u<w and 0<=v<h) else (('cloth',2.) if v<2.2 and 1<u<w-1 and int(u)%2 else (('bone',-2.3) if int(v) in (4,6,8) and 1<=u<w-2 else ('bone',1.1+(.6 if i%4==0 else -.3)))))(X-bx-a+(Y-b)*t,Y-b-(X-bx-a)*t),(bx+a-3,b-3,bx+a+12,b+14),Z+31+i*.1,'bone')
lantern(bx-27,206,Z+34,40,.9); lantern(bx+26,206,Z+34,40,.9)
rail(424,484,262,Z+36); lantern(476,240,Z+38,30,.7)
# ---- market (left)
deck(84,206,254,60,140); bridge(206,254,238,262,3,64)
def stall(x,y,c,z):
    for a in (-15,14): s.rect(x+a,y-26,x+a+1,y,z,'wood')
    s.rect(x-16,y-9,x+16,y-1,z+3,'wood',lambda X,Y:1 if Y<y-7 else (-1.4 if (X-x)%7==0 else -.3)); s.poly([(x-20,y-24),(x+20,y-24),(x+15,y-35),(x-15,y-35)],z+4,c,lambda X,Y:(1.4 if ((X-x+60)//6)%2 else -.9)+(.6 if Y>y-26 else 0))
    for i in range(6): s.ball(x-12+i*5,y-11,z+6,2.2,('coral','kelp','gold','copper','bone','teal')[(i+int(x))%6],.6)
    lantern(x+11,y-22,z+7,28,.7)
stall(108,254,'cloth',84); stall(178,254,'teal',84)
# an old ship's hull turned over as a roof over the middle
s.poly([(118,226),(166,226),(160,212),(148,204),(134,204),(123,213)],86,'dwood',lambda x,y:(-1.6 if (y-204)%5==0 else .6)+(-.8 if (x*3+y)%37==0 else 0)); s.rect(124,226,160,253,85,'wood',lambda X,Y:-1.5 if (X-124)%7==0 else -.2); window(134,233,9,11,88); s.flat(lambda X,Y:('dwood',-.6 if (X-146)%4 else -1.6),(146,234,155,253),88,'dwood')
# carved windows and balconies in the stalactite above
for (x,y) in ((128,96),(150,122),(130,156),(154,178)): window(x,y,8,12,70)
deck(112,170,138,62,140,False); rail(114,168,138,76); deck(110,172,196,62,140,False); rail(112,170,196,76)
for y0,y1,x in ((138,196,163),(196,212,120)):
    beam(x,y0,x,y1,.6,79,'rope'); beam(x+6,y0,x+6,y1,.6,79,'rope'); [s.rect(x,y,x+6,y,80,'wood',lambda X,Y:.5) for y in range(y0+3,y1,5)]
# ---- training place (far left)
deck(-4,58,266,60,24); bridge(58,266,86,254,3,64,0)
def dummy(x,y,z): s.rect(x-1,y-24,x+1,y,z,'wood'); s.rect(x-8,y-17,x+8,y-15,z+1,'wood'); s.k+=1; s.ball(x,y-14,z+2,5.2,'rope',.2,1.4); s.k+=1; s.ball(x,y-25,z+2,4,'rope',.7); s.rect(x-1,y-15,x+1,y-13,z+9,'cloth',lambda X,Y:2)
dummy(14,266,84); dummy(38,266,84); lantern(56,248,88,28,.7); rail(-4,4,266,86)
# ---- shrine of the legendary weapons (right)
deck(526,640,250,60,584); bridge(486,262,528,250,3,64,0)
s.flat(lambda X,Y:None if Y<206 and math.hypot(X-584,(Y-206)*1.05)>40 else (('teal',-1.6+.6*math.sin(X*.3)) if (Y>=206 and abs(X-584)<31) or (Y<206 and math.hypot(X-584,(Y-206)*1.05)<31) else ('rock',(.9 if int(math.atan2(Y-206,X-584)*7)%2 else -.2) if Y<206 else (.8 if (Y//9)%2 else -.3))),(544,164,624,249),84,'rock')
for i,(x,h,c) in enumerate(((562,20,(120,200,255)),(573,26,(190,130,255)),(584,32,(255,214,120)),(595,26,(255,90,90)),(606,20,(140,255,190)))):
    s.rect(x-4,249-h*.45,x+4,249,90,'rock',lambda X,Y,h=h:1.3 if Y<251-h*.45 else (-.9 if abs(X-x)>2 else .2)); y=249-h*.45
    if i==2: beam(x,y-2,x,y-24,1.3,94,'glass'); s.rect(x-4,y-8,x+4,y-7,96,'gold',lambda X,Y:1.5)
    elif i==1: beam(x,y-1,x,y-18,1,94,'dwood'); s.k+=1; s.ball(x,y-19,95,3,'iron',-2)
    elif i==0: rope(x-1,y-2,x-1,y-20,0,94,.8,'glass'); s.tube([(x,y-2),(x+6,y-11),(x,y-20)],[.9]*3,94,'glass',lambda u,L:1.4)
    elif i==3: [beam(x,y-9,x+6*math.cos(a),y-9+6*math.sin(a),1.1,94,'cloth') for a in (0,1.57,3.14,4.71)]
    else: s.k+=1; s.ball(x,y-9,94,6.5,'copper',.6)
    glow(x,y-10,22,.8,c)
lantern(550,226,96,24,.6); lantern(618,226,96,24,.6)
for (x,y) in ((572,92),(596,118),(576,140)): window(x,y,8,12,70)
# ---- the big gate and the chain lift (far right)
deck(656,724,258,60,700); bridge(640,250,658,258,2,64)
for x in (662,712): s.rect(x-5,176,x+5,257,88,'rock',lambda X,Y:(-1.3 if (Y-176)%12==0 else .6)+(.5 if X<x-2 else -.5)); s.rect(x-7,170,x+7,177,90,'rock',lambda X,Y:.9 if Y<172 else 0)
s.rect(654,158,720,171,92,'dwood',lambda X,Y:.9 if Y<161 else (-1.4 if (X-654)%11==0 else 0)); [s.tube([(x,171),(x+sg*3,186),(x+sg*1,198)],[2.6,1.8,.6],93,'bone',lambda u,L:.4) for x,sg in ((672,1),(687,0),(702,-1))]
for (a) in np.linspace(0,6.283,13)[:-1]: beam(687,146,687+15*math.cos(a),146+15*math.sin(a),.9,96,'wood')
s.tube([(687+15*math.cos(a),146+15*math.sin(a)) for a in np.linspace(0,6.4,18)],[2]*18,97,'iron',lambda u,L:.6 if int(L)%5<3 else -.8); s.k+=1; s.ball(687,146,99,3.4,'gold',.5)
def chain(x,y0,y1,z):
    s.k+=1
    for i,y in enumerate(np.arange(y0,y1,3)): s.ball(x,y,z,1.7 if i%2 else 1.1,'iron',.9 if i%2 else -.4,1.3)
chain(673,150,330,100); chain(701,150,330,100); s.rect(664,330,710,334,104,'wood',lambda X,Y:.8 if Y<332 else -.6); rail(666,708,330,106); [beam(x,330,687+(x-687)*.7,304,.8,105,'rope') for x in (666,708)]; lantern(687,312,108,40,.9)
# ---- houses high up, hung with ropes
def hull(x,y,z,f=1):
    s.poly([(x-34*f,y-12),(x+30*f,y-12),(x+38*f,y-20),(x+36*f,y-6),(x+22*f,y+8),(x-22*f,y+9),(x-32*f,y)],z,'dwood',lambda X,Y:(-1.6 if (Y-y+40)%6==0 else .5)+(-.7 if (X*5+Y*3)%47==0 else 0)); s.rect(x-20,y-32,x+16,y-12,z-1,'wood',lambda X,Y:-1.5 if (X-x)%6==0 else 0); shingle([(x-26,y-30),(x+22,y-30),(x+14,y-42),(x-18,y-42)],z+2,'wood'); window(x-8,y-28,8,11,z+3); window(x+8,y-28,8,11,z+3); [s.rect(x+a,y-5,x+a+3,y-2,z+3,'gold',lambda X,Y:2.2) for a in (-18,-4,10)]; glow(x,y-3,30,.4)
    for a in (-28,26): beam(x+a,y-12,x+a*.5,-10,.8,z-2,'rope')
hull(238,146,96); hull(496,96,96,-1); bridge(268,140,310,158,4,100,1); bridge(414,160,470,96,6,100,1); bridge(170,138,206,142,3,98,0); bridge(530,92,560,110,3,70,0)
rope(60,232,96,206,8,120); rope(206,212,240,196,8,120)
for (x0,y0,x1,y1,sg,n) in ((206,196,284,204,14,4),(436,204,540,190,18,5),(170,196,232,160,10,3)):
    f=rope(x0,y0,x1,y1,sg,122,.6)
    for i in range(n): a,b=f((i+1)/(n+1)); lantern(a,b+3,124,24,.6)
for x in (300,452): s.rect(x-3,252,x+3,261,Z+36,'iron',lambda X,Y:.2); [s.ball(x+q,249-abs(q),Z+38,2.6-abs(q)*.3,'gold',2.6,1.5) for q in (-2,0,2)]; glow(x,246,52,1.)
glow(360,210,120,.35); glow(140,240,90,.35); glow(687,240,80,.35); glow(238,130,70,.25)
out=s.paint(back())
y,x=np.mgrid[0:H,0:W]
for i in range(26):   # smoke of the chimney
    a=i/26; X=408+10*math.sin(a*7)+a*16; Y=94-a*80; q=np.hypot(x-X,(y-Y)*1.2)<2+a*7; out[q&(BY>-.1-.3*a+.2)]=out[q&(BY>-.1-.3*a+.2)]*.7+np.array((70,64,68))*.3
for (n,X,Y,f,l) in (('golem_0',312,261,0,.95),('jagged_29',226,261,0,1),('knight_0',404,261,1,.9),('wizard_29',560,249,0,.95),('beast_29',118,253,1,.9),('cute_0',158,253,0,1),('float_0',640,249,0,.95),('jagged_110',26,265,1,1),('golem_0',687,329,0,1),('cute_29',290,157,1,.8),('wizard_0',146,137,1,.8)): put(out,spr(n),X,Y,f,l)
v=np.clip(1.12-np.hypot((x-360)/470,(y-200)/290)**3*.55,.45,1); out=out*v[...,None]
town=Image.fromarray(np.clip(out,0,255).astype('uint8')).resize((1440,800),0)
# ------------------------------------------------------------------ close up: the board and Captain Pip (twice as big)
W,H=720,210; e=engine(W,H); S=e['S']; N3,N7,N20,BY=e['N3'],e['N7'],e['N20'],e['BY']; s=S()
def back2():
    y,x=np.mgrid[0:H,0:W]; C=np.array(hexs('#0a0706 #140d0a #1f1510 #2c1d15 #3b281c #4c3525 #5f4431'),float); v=2.7+(N7-.5)*.9+BY*.5+np.where(y%22==0,-1.8,np.where(y%22==1,.8,0))-abs(y-90)/90+np.where((x+(y//22)*57)%140==0,-1.4,0); out=C[np.clip(np.round(v),0,6).astype(int)]; q=y>184; F=np.array(hexs('#120c09 #221610 #34231a #483124 #5e4231 #785640 #93704f'),float); v2=3.6-(y-184)/9+np.where((x+int(0))%44<1,-2,0)+(N3-.5)*.8+np.where(y<187,1.4,0); out[q]=F[np.clip(np.round(v2),0,6).astype(int)][q]; return out
bx=150
for a in (-78,70): s.rect(bx+a,2,bx+a+8,186,20,'wood',lambda X,Y:.8 if (X-bx-a)<2 else (-.9 if (X-bx-a)>6 else 0)+(-.8 if (Y*5+X)%61==0 else 0))
s.rect(bx-70,22,bx+70,156,21,'dwood',lambda X,Y:(-2 if (Y-22)%19==0 else 1. if (Y-22)%19==1 else .1)+(-1 if (X*3+(Y//19)*71)%97==0 else 0)); shingle([(bx-96,24),(bx+96,24),(bx+74,2),(bx-74,2)],24,'wood')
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
# Captain Pip on his pile of stones
px,py=520,132; rr=np.random.default_rng(3)
for lv,(n,wd,yy) in enumerate(((7,88,178),(6,66,166),(5,46,154),(3,24,143))):
    for i in range(n): s.k+=1; X=px+(i-(n-1)/2)*wd*2/n+rr.normal(0,2); s.ball(X,yy+rr.normal(0,1.5),20+lv*3+rr.random(),rr.uniform(9,13),'rock',rr.uniform(-.8,.5),.72)
s.k+=1; s.poly([(px-14,py-26),(px-24,py+2),(px-30,py+9),(px-20,py+7),(px-15,py+11),(px-8,py+5)],36,'cloth',lambda x,y:.9 if (x+y//3)%6<4 else -.6)   # the tiny cape
for a in (-8,8): s.k+=1; s.ball(px+a,py+4,40,6,'rock',-.2,.7)
s.k+=1; s.ball(px,py-11,42,17,'rock',.4,.95); s.k+=1; [s.ball(px+q,py-8+w,57,.9,'rock',-2.4) for q,w in ((-10,8),(-9,9),(-8,9),(9,7),(10,8))]
for a,b,c in ((-19,-10,1),(20,-20,1)): s.k+=1; s.ball(px+a,py+b,46,6,'rock',.5)
s.k+=1; s.ball(px,py-25,50,24,'iron',.3,.86); s.k+=1; s.tube([(px-24,py-15),(px,py-9),(px+24,py-15)],[2.8]*3,64,'gold',lambda u,L:.6 if int(L)%6<4 else -.7); s.tube([(px,py-47),(px+1,py-30),(px,py-12)],[1.8,2.4,2.4],72,'gold',lambda u,L:.5)
for g in (-1,1): s.tube([(px+g*19,py-34),(px+g*31,py-38),(px+g*36,py-52)],[5,3.6,.8],60,'bone',lambda u,L:.8*u-.2)
s.k+=1; s.ball(px,py-50,74,4,'cloth',1.); s.tube([(px,py-51),(px-8,py-62),(px-22,py-60)],[3,4.4,1],73,'cloth',lambda u,L:.8)
for g in (-1,1): s.k+=1; s.ball(px+g*6.5,py-7,63,2.5,'gold',3.4); s.ball(px+g*6.5+.6,py-7,66,1.,'iron',-3)
for g in (-1,1):
    for q in range(5): s.tube([(px+g*1,py-1),(px+g*(11+q*1.5),py+1+q*1.6),(px+g*(23-q*2.),py+7+q*2.6)],[2.6,3.,.7],68+q*.3,'kelp',lambda u,L:.6*math.sin(L*.9)+.3)
s.glow.append((px,py-7,20,WARM,.4)); s.k+=1; s.ball(px,py+3.5,72,2.1,'cloth',-1.2)
# the stamp in his hand
beam(px+22,py-22,px+30,py-38,2.4,80,'wood'); s.rect(px+21,py-54,px+43,py-42,81,'dwood',lambda X,Y:.7 if Y<py-51 else 0); s.rect(px+20,py-57,px+44,py-54,82,'cloth',lambda X,Y:1.5)
# a table with a stamped note and ink
s.rect(px+92,150,px+168,155,50,'wood',lambda X,Y:1 if Y<152 else -.5); [s.rect(px+a,156,px+a+5,186,49,'dwood') for a in (97,158)]; note(px+108,118,34,31,-.08,3,60); s.k+=1; s.flat(lambda X,Y:('cloth',2.) if 8.2<math.hypot(X-px-128,Y-140)<10.6 or (abs(X-px-128)<(Y-133)*.5 and 133<Y<146) else None,(px+114,126,px+142,154),66,'cloth'); s.k+=1; s.ball(px+156,145,56,6,'glass',-1.4,.9); s.rect(px+153,137,px+159,140,57,'iron')
s.glow.append((px,60,150,WARM,.5)); s.glow.append((px+130,120,70,WARM,.35))
out=s.paint(back2())
big=spr('jagged_29b'); 
def put2(im,x,y,f=False):
    im=np.array(Image.fromarray(im).resize((im.shape[1]*2//1*1,im.shape[0]*2//1*1),0)) if False else im; put(out,im,x,y,f,1.05)
put2(spr('golem_110b'),272,185,True); put2(spr('knight_0b'),380,185); 
# the torn note in his hand
for j in range(20):
    for i in range(18):
        X,Y=248+i+int(j*.15),118+j-int(i*.1)
        if j==0 and i%3==0 or j==19 and i%2: continue
        out[Y,X]=(226,214,176) if not(j in(9,12,15) and 3<i<14) else (120,104,76)
        if j in (3,4,5) and i in (4,5,6,9,10,11): out[Y,X]=(170,44,44)
y,x=np.mgrid[0:H,0:W]; out*=np.clip(1.15-np.hypot((x-360)/520,(y-90)/220)**3*.5,.5,1)[...,None]
close=Image.fromarray(np.clip(out,0,255).astype('uint8')).resize((1440,420),0)
im=Image.new('RGB',(1440,1232),(6,6,8)); im.paste(town,(0,0)); im.paste(close,(0,812)); im.save(sys.argv[1] if len(sys.argv)>1 else '/tmp/town1.png')
