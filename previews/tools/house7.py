# © 2026 Isaac Flake. All Rights Reserved.
# your house inside (Caleb 2026-12-28, boxes 84 and 85: nothing slanted, much more detail, warm and safe; more pixelated, like a monster hunter's home: hides, horns, bones). Drawn on 512 x 352 and then made half as big, one dot for one dot of the game. python3 house7.py <v4homepics.js> [preview.png]
import numpy as np, math, sys, io, base64, json
from PIL import Image
W,H,FL=512,352,288
C=np.zeros((H,W,4),float); E=np.zeros((H,W,4),float); HI=np.zeros((H,W)); rnd=np.random.default_rng(7)
hx=lambda s:[tuple(int(q[i:i+2],16) for i in (0,2,4)) for q in s.split()]
R=dict(stone=hx('1e1a1a 332d2b 4a423e 5f554f 776b62 92857a'),dstone=hx('151213 252022 383134 4a4244 5f5556 786d6b'),wood=hx('1f130c 3a2417 573722 714a2d 8d623c ac7f52'),dwood=hx('140c08 25170f 382317 4a3020 5f402b 78553a'),iron=hx('0f1114 22272d 38414a 525e69 748391 a3b2be'),red=hx('260c10 471820 6c2830 8e3c3e ad5a50 c98270'),wool=hx('3a3226 5e5340 83765c a7997a c8bb9a e6dcc0'),bone=hx('2c2619 584d36 857757 ae9f78 d0c29a ece2c0'),brass=hx('241808 4c3512 7c5a20 ad8434 d6b058 f4dc94'),leaf=hx('0c160d 1a2d1a 2a4728 40663a 5e8850 86ac6c'),blue=hx('0d141c 1a2a38 2a4254 3e5f74 5b8296 88acba'),clay=hx('26140e 48261a 6d3c28 90543a b07252 cc9874'),wax=hx('6a5a3c 9a8860 c8b68a e4d6ae f4ecd0 fffaea'))
def px(x,y,c,a=1):
    x=int(round(x)); y=int(round(y))
    if 0<=x<W and 0<=y<H: C[y,x,:3]=np.array(c)*a+C[y,x,:3]*(1-a); C[y,x,3]=255
def rc(x0,y0,x1,y1,c):
    x0,y0,x1,y1=map(lambda v:int(round(v)),(x0,y0,x1,y1)); C[max(0,y0):max(0,y1),max(0,x0):max(0,x1),:3]=c; C[max(0,y0):max(0,y1),max(0,x0):max(0,x1),3]=255
def dark(x0,y0,x1,y1,a): C[max(0,y0):y1,max(0,x0):x1,:3]*=(1-a)
OUT=(11,7,7)
def block(x0,y0,x1,y1,r,t=3,edge=1,out=1):   # a straight block with a light upper left and a dark lower right edge
    r=R[r]; rc(x0,y0,x1,y1,OUT if out else r[t]); o=1 if out else 0; rc(x0+o,y0+o,x1-o,y1-o,r[t])
    if edge: rc(x0+o,y0+o,x1-o,y0+o+1,r[min(5,t+1)]); rc(x0+o,y0+o,x0+o+1,y1-o,r[min(5,t+1)]); rc(x0+o,y1-o-1,x1-o,y1-o,r[max(0,t-1)]); rc(x1-o-1,y0+o,x1-o,y1-o,r[max(0,t-1)])
def grain(x0,y0,x1,y1,r,t,vert=False,n=1.):   # quiet lines in the wood, straight
    r=R[r]; L=(y1-y0) if vert else (x1-x0); D=(x1-x0) if vert else (y1-y0)
    for i in range(int(D*n/3.2)):
        d=rnd.integers(2,max(3,D-2)); a=rnd.integers(0,max(1,L-6)); l=rnd.integers(8,max(9,int(L*.6)+9)); c=r[max(0,t-1)] if rnd.random()<.7 else r[min(5,t+1)]
        for k in range(a,min(L-1,a+l)): px(x0+d if vert else x0+k,y0+k if vert else y0+d,c,.6)
def beam(x0,y0,x1,y1,r='wood',t=3,vert=False): block(x0,y0,x1,y1,r,t); grain(x0+1,y0+1,x1-1,y1-1,r,t,vert)
def knot(x,y,r,t): [px(x+a,y+b,R[r][max(0,t-2)] if abs(a)+abs(b)<2 else R[r][max(0,t-1)]) for a in range(-2,3) for b in range(-1,2) if abs(a)+abs(b)<3]
def disc(x,y,rx,ry,r,t=3,out=1,k=1.6):   # something round, lit from the upper left
    r_=R[r]
    for v in range(int(-ry-1),int(ry+2)):
        for u in range(int(-rx-1),int(rx+2)):
            d=math.hypot(u/(rx+.45),v/(ry+.45))
            if d>1 or abs(u)>rx or abs(v)>ry: continue
            if out and (max(math.hypot((abs(u)+1)/(rx+.45),v/(ry+.45)),math.hypot(u/(rx+.45),(abs(v)+1)/(ry+.45)))>1 or abs(u)>=rx or abs(v)>=ry): px(x+u,y+v,OUT); continue
            px(x+u,y+v,r_[int(np.clip(round(t-(u/rx+v/ry)*k*.8),0,5))])
def nail(x,y): px(x,y,R['iron'][4]); px(x+1,y,R['iron'][2]); px(x,y+1,R['iron'][2]); px(x+1,y+1,R['iron'][0])
def shadow(x0,x1,y=FL,h=5,a=.5): 
    for i in range(h): dark(int(x0-i),y+i,int(x1+i),y+i+1,a*(1-i/h))
R.update(fur=hx('1c100a 382214 5a3a22 7e5634 a47a4e c8a274'),fur2=hx('191514 332c2a 524845 74675f 978a7e bcb0a2'),scale=hx('10181a 1e3032 2e4a4a 446866 64908a 92bab0'),meat=hx('2c0f0a 5a2214 8a3a20 b45a30 d4844c eeb27c'))
def tube(P,rad,ram,t=3):   # a horn, a bone or a rope along a line; light from above
    P=[np.array(p,float) for p in P]; S=[]; n=len(P)-1
    def q(u):
        i=min(n-1,int(u*n)); f=u*n-i; a,b=P[i],P[i+1]; p0=P[i-1] if i else 2*a-b; p3=P[i+2] if i+2<=n else 2*b-a; return .5*((2*a)+(-p0+b)*f+(2*p0-5*a+4*b-p3)*f*f+(-p0+3*a-3*b+p3)*f**3)
    ln=sum(np.hypot(*(P[i+1]-P[i])) for i in range(n)); N=int(ln*1.6)+2; S=[(q(k/(N-1)),rad[0]+(rad[1]-rad[0])*k/(N-1)) for k in range(N)]
    for (x,y),w in S:
        for v in range(int(-w-2),int(w+3)):
            for u in range(int(-w-2),int(w+3)):
                if math.hypot(u,v)<=w+1.1: px(x+u,y+v,OUT)
    for k,((x,y),w) in enumerate(S):
        for v in range(int(-w-1),int(w+2)):
            for u in range(int(-w-1),int(w+2)):
                if math.hypot(u,v)<=w: px(x+u,y+v,R[ram][int(np.clip(round(t-(v*.8+u*.4)/max(1,w)*1.5),0,5))])
def fur(x0,y0,x1,y1,ram,t=3,rag=6,hang=1):   # a hide: tufts in rows, ragged at the lower edge
    sd=np.random.default_rng(int(x0*7+y0))
    for x in range(int(x0),int(x1)):
        e=sd.integers(0,rag+1)*hang; k=((x-int(x0))//5)
        for y in range(int(y0),int(y1+e-rag*hang)):
            a=(y-int(y0)+k*3)%8; edge=x in(int(x0),int(x1)-1) or y==int(y0) or y>=y1+e-rag*hang-1; px(x,y,OUT if edge else R[ram][int(np.clip(t+(1 if a==0 else -1 if a>5 else 0)-(1 if (x-int(x0))%5==4 else 0),0,5))])
def lash(x0,x1,y): [rc(x0-1,y+i*4,x1+1,y+i*4+3,OUT) or rc(x0-1,y+i*4,x1+1,y+i*4+2,R['wool'][3-(i%2)]) for i in range(4)]
def tooth(x,y,l,w=3): [rc(x-w*(1-k/l),y+k,x+w*(1-k/l)+1,y+k+1,R['bone'][4 if k<l*.6 else 5]) for k in range(int(l))]; [px(x-w*(1-k/l)-1,y+k,OUT) or px(x+w*(1-k/l)+1,y+k,OUT) for k in range(int(l)+1)]
# ---------------------------------------------------------------- the wall: fitted stones, straight rows, few cracks
rc(0,0,W,FL,(20,16,16)); y=40; row=0
while y<FL:
    h=(20,17,22,18,21,16)[row%6]; x=-int(rnd.integers(0,26)); y1=min(FL,y+h)
    while x<W:
        w=int(rnd.integers(22,46)); t=2+(rnd.random()>.6)-(rnd.random()>.86); r=R['stone']; rc(x+1,y+1,x+w,y1,r[t]); rc(x+2,y+1,x+w-1,y+2,r[t+1]); rc(x+1,y+2,x+2,y1-1,r[t+1]); rc(x+2,y1-1,x+w,y1,r[t-1]); rc(x+w-1,y+2,x+w,y1,r[t-1])
        for cx,cy in ((x+1,y+1),(x+w-1,y+1),(x+1,y1-1),(x+w-1,y1-1)): px(cx,cy,(20,16,16))
        if rnd.random()<.12:
            a,b=x+w*.4,y+3
            for k in range(h-8): px(a,b+k,r[t-1]); a+=rnd.integers(-1,2)
        if rnd.random()<.2: [px(x+rnd.integers(4,w-3),y+rnd.integers(4,h-3),r[t+1]) for _ in range(3)]
        x+=w
    y=y1; row+=1
dark(0,40,W,56,.35)
# ---------------------------------------------------------------- ceiling: boards, the long beam, cross beams, posts
for i in range(0,W,32): beam(i,0,i+32,22,'dwood',2+(i//32)%2)
beam(0,20,W,40,'wood',3); [knot(x,30,'wood',3) for x in (70,214,330,452)]
for x in (0,488): beam(x,40,x+24,FL,'wood',3,True); block(x-4,40,x+28,48,'wood',4); [nail(x+10,y) for y in (54,276)]
for x in (106,264,372): block(x,14,x+16,46,'wood',4); grain(x+1,15,x+15,45,'wood',4,True); nail(x+7,34)
[lash(x+1,x+23,y) for x in (0,488) for y in (78,216)]
rc(24,FL-10,W-24,FL,R['dwood'][3]); rc(24,FL-10,W-24,FL-9,R['dwood'][5]); rc(24,FL-1,W-24,FL,OUT)
# ---------------------------------------------------------------- floor: warm boards, and the stone they lie on
x=-10
while x<W: w=int(rnd.integers(44,74)); t=3+(rnd.random()>.5); r=R['wood']; rc(x,FL,x+w,FL+16,r[t]); rc(x,FL,x+w,FL+2,r[5]); rc(x,FL+14,x+w,FL+16,r[1]); grain(x+1,FL+3,x+w-1,FL+14,'wood',t); rc(x,FL,x+1,FL+16,r[0]); nail(x+4,FL+5); nail(x+w-6,FL+5); x+=w
rc(0,FL+16,W,FL+18,OUT)
for k in range(2):
    x=-20*k; y=FL+18+k*23
    while x<W: w=int(rnd.integers(40,66)); block(x,y,x+w,y+23,'dstone',2+(rnd.random()>.6)); x+=w
# ---------------------------------------------------------------- the door (34*2)
def door(x0,x1,y0):
    cx=(x0+x1)/2; rad=(x1-x0)/2
    for y in range(y0-12,FL):
        for x in range(x0-12,x1+12):
            d=math.hypot(x+.5-cx,min(0,y-(y0+rad)))if y<y0+rad else abs(x+.5-cx)
            if d>rad+11: continue
            if d>rad:
                an=math.atan2(y-(y0+rad),x-cx) if y<y0+rad else 0; j=(int((an+4)*7.2)%2) if y<y0+rad else (int((y-y0-rad)//17)%2); seam=(abs((an+4)*7.2%1)<.09) if y<y0+rad else (int(y-y0-rad)%17==0); t=3+j; c=R['stone'][min(5,t+(1 if d>rad+9 else 0)-(1 if d<rad+2 else 0))]; px(x,y,OUT if seam or d>rad+10 else c); continue
            if d>rad-1.2: px(x,y,OUT); continue
            i=int((x-x0)//12); u=(x-x0)%12; t=3-(i%2); px(x,y,OUT if u==0 else R['wood'][min(5,t+(u==1)-(u==11))])
    for i in range(6): grain(x0+i*12+2,y0+22,x0+i*12+11,FL-2,'wood',3,True,.8)
    for y in (y0+30,FL-26): block(x0+1,y,x0+52,y+8,'iron',2); [nail(x0+6+k*14,y+3) for k in range(4)]; disc(x0+54,y+4,5,5,'iron',2)
    disc(cx,y0+22,11,11,'iron',2); [px(cx+u,y0+22+v,(250,190,96) if (u-1)*(v-1)>0 else (214,146,70)) for u in range(-7,8) for v in range(-7,8) if math.hypot(u,v)<7.4 and abs(u)>0 and abs(v)>0]; disc(x1-11,FL-56,4,4,'brass',3); block(x1-13,FL-50,x1-9,FL-40,'brass',2)
    block(x0-14,FL-6,x1+14,FL,'stone',4)
door(32,104,166)
tube([(22,286),(12,236),(14,190),(34,158),(60,146)],[7,2.6],'bone',4); tube([(114,286),(124,236),(122,190),(102,158),(76,146)],[7,2.6],'bone',4); [lash(a,a+14,240) for a in (8,112)]
tube([(56,134),(40,128),(30,114),(31,98)],[5,1.6],'bone',3); tube([(80,134),(96,128),(106,114),(105,98)],[5,1.6],'bone',3); disc(68,134,16,13,'bone',4); block(60,143,77,157,'bone',4); [disc(x,136,4,4,'dstone',0) for x in (61,75)]; rc(66,144,70,149,OUT); [tooth(x,156,7,2) for x in (62,68,74)]
# a mat, boots and a hook with a cloak by the door
rc(38,FL-2,98,FL+1,R['red'][2]); [rc(38+i*6,FL-2,40+i*6,FL+1,R['wool'][3]) for i in range(10)]
# ---------------------------------------------------------------- over the pets' corner: a shelf with jars, a picture, herbs
def shelf(x0,x1,y): beam(x0,y,x1,y+7,'wood',4); [ (rc(x,y+7,x+4,y+15,R['dwood'][3]),rc(x,y+7,x+1,y+15,R['dwood'][5]),rc(x,y+15,x+2,y+17,R['dwood'][2])) for x in (x0+7,x1-11)]; dark(x0+2,y+8,x1-2,y+13,.4)
def jar(x,y,w,h,r,lid='dwood',fill=None):
    block(x,y-h,x+w,y,r,3); rc(x+2,y-h+3,x+3,y-3,R[r][5]); rc(x+w-3,y-h+2,x+w-1,y-1,R[r][1]); block(x+1,y-h-4,x+w-1,y-h+1,lid,3)
    if fill: rc(x+2,y-h//2,x+w-3,y-2,R[fill][3]); rc(x+2,y-h//2,x+w-3,y-h//2+1,R[fill][5])
shelf(118,174,130); jar(122,130,13,17,'blue','wool','leaf'); jar(138,130,10,12,'clay'); jar(151,130,14,19,'blue','wool','brass'); disc(128,121,4,4,'wax',4); rc(127,120,130,123,OUT); disc(168,124,5,7,'scale',4)
def herbs(x,y,n,r): rc(x,y,x+1,y+8,R['wool'][2]); block(x-3,y+7,x+4,y+11,'red',3); [[px(x+(k-n/2)*(j/11)*1.6+math.sin(j)*.4,y+11+j,R[r][2+(j+k)%3]) for j in range(14+(k*5)%6)] for k in range(n)]
herbs(134,41,9,'leaf'); herbs(404,41,8,'leaf')
def string(x0,x1,y,n): [px(x,y+7*math.sin((x-x0)/(x1-x0)*3.1416),R['wool'][3]) for x in range(x0,x1)]; [tooth(x0+(i+.5)*(x1-x0)/n,y+1+int(7*math.sin((i+.5)/n*3.1416)),(9,6,11,7,8)[i%5],2.4) for i in range(n)]
string(426,484,42,6); string(26,104,42,7)
tube([(154,46),(154,62)],[1,1],'wool',3); disc(154,72,7,12,'meat',3); rc(153,82,156,90,R['bone'][4]); disc(154,91,3,2,'bone',4)
# a drawing of the lift, framed, straight
block(126,156,166,186,'brass',2); rc(130,160,162,182,R['wool'][4]); [rc(146-i,164+i,147+i,165+i,R['dstone'][2]) for i in range(8)]; rc(134,172,158,173,R['dstone'][3]); rc(140,173,152,179,R['dstone'][3]); rc(138,160,139,172,R['iron'][2]); rc(154,160,155,172,R['iron'][2])
# ---- the pets' basket (74*2)
shadow(114,178,a=.4); rr=np.random.default_rng(3)
for i in range(46): x=118+rr.integers(0,44); y=FL-4-rr.integers(0,15); l=rr.integers(10,22); tube([(x,y),(min(178,x+l),y-rr.integers(-3,4))],[1.2,1],('wood','dwood','brass')[i%3],3)
tube([(118,FL-4),(112,FL-16),(116,FL-30)],[4,1.4],'bone',4); tube([(174,FL-4),(180,FL-16),(176,FL-30)],[4,1.4],'bone',4); fur(119,FL-30,174,FL-10,'fur2',4,6); disc(146,FL-31,17,4,'fur',2)
# ---------------------------------------------------------------- the fireplace (110*2 = 220)
X0,X1=182,262; rc(X0-1,40,X1+1,FL,OUT)
y=40; row=0
while y<FL:
    h=15; x=X0-(row%2)*11
    while x<X1:
        w=22; a,b=max(X0,x),min(X1,x+w); t=3+(rnd.random()>.55)-(y<120)*1
        if b-a>2: r=R['stone']; rc(a+1,y+1,b,min(FL,y+h),r[t]); rc(a+1,y+1,b,y+2,r[min(5,t+1)]); rc(a+1,min(FL,y+h)-1,b,min(FL,y+h),r[t-1])
        x+=w
    y+=h; row+=1
for y in range(206,FL-6):   # the opening, round at the top
    for x in range(X0+13,X1-13):
        cx=(X0+X1)/2; rr=27; d=math.hypot(x+.5-cx,min(0,y-(206+rr)))
        if d>rr: continue
        px(x,y,OUT if d>rr-1.5 else (22,12,10) if y<240 else (34,17,12))
for i in range(11):   # its arch stones
    a=math.pi+i*math.pi/11; [px((X0+X1)/2+math.cos(a+q)*r2,233+math.sin(a+q)*r2,OUT if q<.03 or r2>36.4 else R['stone'][4+(r2>34.5)-(i%2)]) for q in np.arange(0,math.pi/11,.012) for r2 in np.arange(27.5,37.5,.6)]
block(X0-8,FL-8,X1+8,FL,'stone',4); beam(X0-10,176,X1+10,190,'wood',4); rc(X0-10,190,X1+10,194,OUT); dark(X0,194,X1,202,.45); [block(x,190,x+9,202,'wood',3) for x in (X0-4,X1-5)]
for (x0,x1,y,r) in ((204,242,FL-14,3.6),(202,240,FL-10,3.2),(208,238,FL-19,3)): [disc(x,y,2,r,'dwood',2+(x%5==0),0) for x in range(x0,x1)]; disc(x1,y,3,r,'wood',4); px(x1,y,R['wood'][1])
[tube([(x,FL-8),(x,FL-44)],[1.6,1.6],'iron',3) for x in (198,246)]; tube([(192,FL-46),(252,FL-46)],[1.2,1.2],'iron',4); disc(222,FL-46,15,11,'meat',3); disc(214,FL-50,5,4,'meat',4,0); tube([(236,FL-46),(244,FL-46)],[2.4,2.4],'bone',4); disc(246,FL-49,3,3,'bone',4); disc(246,FL-43,3,3,'bone',4)
# on the mantel: candles, a small ship, a clock that is right
def candle(x,y,h): block(x-4,y-3,x+5,y,'brass',3); rc(x-1,y-3-h,x+2,y-3,R['wax'][3]); rc(x-1,y-3-h,x,y-3,R['wax'][5]); [E.__setitem__((slice(y-9-h,y-3-h),slice(x-1+k,x+k+1)),(255,226-k*30,140,255)) for k in (0,1)]; E[y-4-h,x-1:x+2]=(255,160,60,255); LMP.append([x,y-6-h,26])
LMP=[]; candle(184,176,12); candle(258,176,8); tube([(238,174),(240,164),(248,156)],[5,1.2],'bone',4); tube([(200,174),(202,166),(208,161)],[4,1.2],'scale',4)
tube([(202,132),(188,126),(180,112),(182,94)],[4,1.4],'bone',3); tube([(242,132),(256,126),(264,112),(262,94)],[4,1.4],'bone',3)
# the board for the first trophy
block(202,86,242,136,'dwood',4); block(205,89,239,133,'dwood',3); grain(206,90,238,132,'dwood',3,True); [nail(x,y) for x in (208,234) for y in (92,128)]; block(210,140,234,149,'brass',2); [rc(213+i*5,144,216+i*5,145,R['brass'][0]) for i in range(4)]
# ---------------------------------------------------------------- the window: open to the deep (nothing is painted in the panes), with a seat of chests below
WX0,WX1,WY0,WY1=284,360,74,150
block(WX0-9,WY0-9,WX1+9,WY1+6,'wood',4); grain(WX0-8,WY0-8,WX1+8,WY0-1,'wood',4); block(WX0-14,WY1+4,WX1+14,WY1+13,'wood',4); dark(WX0-8,WY1+14,WX1+8,WY1+20,.4); rc(WX0-1,WY0-1,WX1+1,WY1+1,OUT)
C[WY0:WY1,WX0:WX1]=0
for x in (WX0+24,WX0+50): rc(x-1,WY0,x+4,WY1,OUT); rc(x,WY0,x+3,WY1,R['wood'][3]); rc(x,WY0,x+1,WY1,R['wood'][5])
rc(WX0,WY0+36,WX1,WY0+41,OUT); rc(WX0,WY0+37,WX1,WY0+40,R['wood'][3]); rc(WX0,WY0+37,WX1,WY0+38,R['wood'][5])
for s,x0 in ((1,WX0-18),(-1,WX1+1)): fur(x0,WY0-14,x0+17,WY1+9,'fur',3,12); yy=WY0+34; rc(x0,yy,x0+17,yy+5,OUT); rc(x0,yy+1,x0+17,yy+4,R['wool'][3]); tooth(x0+8,yy+4,9,2.6)
tube([(WX0-22,WY0-15),(WX1+22,WY0-15)],[2.6,2.6],'bone',4); [disc(x,WY0-15+q,4,4,'bone',4) for x in (WX0-24,WX1+24) for q in (-3,3)]
def plant(x,y): block(x-7,y-10,x+8,y,'clay',3); block(x-9,y-13,x+10,y-9,'clay',4); [[px(x+math.cos(a)*l*k/10+ (k*k/40.)*math.copysign(1,math.cos(a))*.3,y-13-math.sin(a)*l*k/10+k*k*.05,R['leaf'][2+(k%3)+(k>7)*0]) or px(x+math.cos(a)*l*k/10+1,y-13-math.sin(a)*l*k/10+k*k*.05,R['leaf'][2]) for k in range(11)] for a,l in ((.35,13),(.8,17),(1.25,20),(1.8,19),(2.3,16),(2.8,12))]
plant(WX0+12,WY1+4); jar(WX1-14,WY1+4,11,12,'clay')
# ---- your chest (146*2 = 292)
def chest(x0,x1,h):
    shadow(x0,x1); y0=FL-h; block(x0,y0+14,x1,FL,'wood',3); [grain(x0+1,y0+15+i*9,x1-1,y0+23+i*9,'wood',3) for i in range(3)]; [rc(x0+1,y0+22+i*9,x1-1,y0+23+i*9,R['wood'][1]) for i in range(2)]
    for v in range(15): e=int(5*(1-math.sin(min(1,(v+1)/11)*1.57))); rc(x0-1+e,y0+v,x1+1-e,y0+v+1,OUT if v in (0,14) else R['wood'][4 if v<5 else 3 if v<10 else 2]); px(x0-1+e,y0+v,OUT); px(x1-e,y0+v,OUT)
    for x in (x0+5,x1-12): block(x,y0+1,x+7,FL,'iron',3); [nail(x+2,y) for y in (y0+5,y0+18,FL-8)]
    [[(rc(x0+13+i*6+(j%2)*3,y0+2+j*4,x0+18+i*6+(j%2)*3,y0+6+j*4,OUT),rc(x0+13+i*6+(j%2)*3,y0+2+j*4,x0+17+i*6+(j%2)*3,y0+5+j*4,R['scale'][4-j//1 if j<3 else 2])) for i in range(4 if j%2 else 4)] for j in range(3)]
    m=(x0+x1)//2; block(m-6,y0+11,m+6,y0+17,'brass',3); tooth(m,y0+16,13,4)
chest(268,318,34)
# ---- the stand for armor and weapons (173*2 = 346)
shadow(326,368,a=.4); block(330,FL-5,364,FL,'wood',4); beam(344,FL-88,350,FL-4,'wood',3,True); tube([(326,FL-70),(336,FL-63),(347,FL-62),(358,FL-63),(368,FL-70)],[2.4,2.4],'bone',4); tube([(334,FL-42),(360,FL-42)],[2,2],'bone',3); disc(347,FL-90,7,8,'wood',4)
# ---------------------------------------------------------------- your bed (215*2 = 430): carved, thick mattress, quilt, two pillows
def bed(x0,x1):
    shadow(x0,x1,a=.55); rc(x0+4,FL-14,x1-4,FL,(14,9,8)); beam(x0+2,FL-24,x1-2,FL-9,'wood',4); [ (block(x,FL-20,x+18,FL-13,'wood',3)) for x in range(x0+14,x1-24,23)]
    rc(x0+6,FL-37,x1-6,FL-24,OUT); rc(x0+6,FL-36,x1-7,FL-24,R['wool'][4]); rc(x0+6,FL-36,x1-7,FL-35,R['wool'][5]); rc(x0+6,FL-27,x1-7,FL-24,R['wool'][2])
    q1=x1-32; rp=('fur','fur2','scale','fur','red','fur2')
    for y in range(FL-46,FL-17):
        for x in range(x0+5,q1):
            v=y-(FL-46); i,j=(x-x0-5)//19,v//15; a=(x-x0-5)%19; b=v%15; ram=rp[(i*2+j*3)%6]; c=R[ram][int(np.clip(3+(1 if v<5 else 0)+((1 if (a//3+b//3)%2 else -1) if ram=='scale' else (1 if (a+b*3)%7==0 else 0)),0,5))]
            if a==0 or b==0: c=OUT if (a+b)%3 else R['wool'][4]
            px(x,y,OUT if x in (x0+5,q1-1) or v==0 else c)
    fur(x0+3,FL-22,q1+2,FL-8,'fur',4,6); fur(q1-10,FL-49,q1+3,FL-14,'fur2',4,5)
    for v in range(15):
        for u in range(28):
            d=(abs(u-13.5)/14)**4+(abs(v-7)/7.5)**4
            if d<1: px(q1+1+u,FL-51+v,OUT if d>.78 else R['wool'][int(np.clip(round(4-(v-7)*.2),1,5))])
    # posts with balls, a high board at the head
    beam(x0,FL-46,x0+8,FL,'wood',4,True); tube([(x0+4,FL-46),(x0+1,FL-60),(x0-4,FL-68)],[4,1.4],'bone',4); beam(x1-9,FL-60,x1,FL,'wood',4,True)
    [tube([(x1-4,FL-52+k*3),(x1-10-k*3,FL-92+k*6),(x1-34-k*3,FL-104+k*9),(x1-54+k,FL-92+k*9)],[3.6,1.3],'bone',4-(k%2)) for k in (2,1,0)]
bed(376,486)
# over the bed: a long shelf with books, a lantern, a shell; a warm hanging behind it
tube([(388,150),(446,150)],[2,2],'bone',4)
for y in range(152,196):
    for x in range(394,440):
        u,v=x-394,y-152
        if v>34 and (abs(u-23)<(v-34)*1.6): continue
        c=R['red'][3 if (u//6)%2 else 2]
        for k in (0,1,2):
            if abs(u-(13+k*10-(v-16)*.22))<2.6*math.sin(min(1,max(0,(v-5)/24))*3.1416): c=R['wool'][4]
        px(x,y,OUT if u in(0,45) or v==0 else R['brass'][4] if u in (2,43) or v==2 else c)
shelf(386,480,132); bx=392
for w,h,r in ((8,24,'fur'),(6,20,'red'),(9,26,'scale'),(6,21,'fur2')): block(bx,132-h,bx+w,132,r,3); rc(bx+1,132-h+5,bx+w-1,132-h+7,R['bone'][4]); bx+=w
tube([(428,130),(432,118),(442,110)],[5,1.2],'bone',4); disc(452,122,7,10,'scale',4); [px(452+a,122+b,R['bone'][4]) for a,b in ((-3,-4),(2,-2),(-1,3),(3,4),(-4,1))]; candle(470,132,9)
# the lantern on the beam
rc(346,40,347,52,R['iron'][3]); 
def lantern(x,y): block(x-7,y,x+8,y+4,'iron',3); block(x-4,y-4,x+5,y+1,'iron',2); rc(x-6,y+4,x+7,y+20,OUT); E[y+5:y+19,x-5:x+6]=(255,206,120,255); E[y+8:y+16,x-2:x+3]=(255,244,206,255); rc(x-6,y+4,x-5,y+20,R['iron'][3]); rc(x+6,y+4,x+7,y+20,R['iron'][3]); block(x-8,y+19,x+9,y+23,'iron',3); E[y+5:y+19,x]=(120,70,30,255); LMP.append([x,y+12,54])
C[40:70,340:354]=C[40:70,320:334]; rc(116-1,40,116,52,R['iron'][3]); lantern(115,56); rc(379,40,380,50,R['iron'][3]); lantern(379,54)
# in front of the fire: a whole hide, it hangs over the edge of the boards
fur(160,FL-2,286,FL+15,'fur',4,7); fur(176,FL-2,270,FL+9,'fur2',4,5); [tube([(x,FL+8),(x+s*5,FL+13)],[1.6,.7],'bone',5) for x,s in ((160,-1),(166,-1),(280,1),(286,1))]
# scratches in the wall. Nobody says what made them
[[rc(302+i*8-k//5,172+k+i*2,304+i*8-k//5,174+k+i*2,R['dstone'][0 if 3<k<28 else 1]) for k in range(0,32,2)] for i in range(3)]
# ---------------------------------------------------------------- the light: the fire, lanterns, candles; a little cold from the window. In steps, warm
YY,XX=np.mgrid[0:H,0:W].astype(float); L=np.zeros((H,W,3))+np.array((.30,.25,.255)); BA=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.
def light(x,y,r,c,a): 
    global L; d=np.hypot(XX-x,(YY-y)*1.05)/r; k=a/(1+3.2*d*d)*np.clip(1.35-d*.55,0,1); L=L+k[...,None]*np.array(c)
light(222,262,150,(1,.60,.30),1.15); light(222,250,330,(1,.66,.40),.34)
for x,y,r in LMP: light(x,y,r*1.9,(1,.72,.42),.62 if r>40 else .42)
light(322,112,92,(.42,.58,.74),.28); L[FL+16:]*=.62; L[FL+40:]*=.7; L[:22]*=.8
q=L.max(2); q=q[::2,::2].repeat(2,0).repeat(2,1); L=L[::2,::2].repeat(2,0).repeat(2,1); n=np.floor(q*8+np.tile(BA,(H//4+1,W//4+1))[:H//2,:W//2].repeat(2,0).repeat(2,1)*.45+.3)/8; L=L*(n/np.maximum(q,1e-3))[...,None]; L=L/np.maximum(1,L.max(2))[...,None]
L[WY0:WY1,WX0:WX1]=np.where(C[WY0:WY1,WX0:WX1,3:]==0,1,L[WY0:WY1,WX0:WX1])
OUTP={}; META=dict(lamps=[[x/2,y/2,r*.62,0] for x,y,r in LMP]+[[111,131,58,0]],win=[WX0/2,WY0/2,(WX1-WX0)/2,(WY1-WY0)/2],fire=[111,136],board=[222,111],stand=[347,FL-90])
def save(n,a,cols=200):
    a=np.clip(a,0,255).astype('uint8'); im=Image.fromarray(a,'RGBA' if a.shape[2]==4 else 'RGB'); im=im.quantize(cols,method=Image.Quantize.FASTOCTREE if a.shape[2]==4 else Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE); b=io.BytesIO(); im.save(b,'PNG',optimize=True); OUTP[n]=base64.b64encode(b.getvalue()).decode(); print(n,len(OUTP[n])//1024,'KB'); return im.convert('RGBA')
def small(a):   # the same picture with one dot for one dot of the game (resolution Medium): a dark line stays a dark line, the rest is mixed
    q=np.stack([a[0::2,0::2],a[0::2,1::2],a[1::2,0::2],a[1::2,1::2]]).astype(float); al=q[...,3:4]>127; lum=q[...,:3].sum(3,keepdims=True); dk=(lum<34)&al; nd=dk.sum(0); ok=al&~dk; mean=(q[...,:3]*ok).sum(0)/np.maximum(1,ok.sum(0)); o=np.zeros(q.shape[1:]); o[...,:3]=np.where(nd>=2,OUT,mean); o[...,3]=np.where(al.sum(0)[...,0]>=2,255,0); return o
save('home',small(C),72); l=save('home_l',(L*255)[::2,::2],72); save('home_e',small(E),8); c=Image.fromarray(np.clip(C,0,255).astype('uint8'),'RGBA')
if len(sys.argv)>1: open(sys.argv[1],'w').write("// © 2026 Isaac Flake. All Rights Reserved.\n// v4homepics (this site): your house inside, made by previews/tools/house7.py. Do not change it here.\n(function (RW) { RW.v4homePics = "+json.dumps({'img':OUTP,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n")
if len(sys.argv)>2:
    f=lambda n:np.array(Image.open(io.BytesIO(base64.b64decode(OUTP[n]))).convert('RGBA')).astype(float)
    s,ls,es=f('home'),f('home_l')[...,:3],f('home_e'); b2=np.zeros((H//2,W//2,3))+np.array((22,34,48)); o=(s[...,:3]*(s[...,3:]/255)+b2*(1-s[...,3:]/255))*ls/255; o=o*(1-es[...,3:]/255)+es[...,:3]*(es[...,3:]/255); Image.fromarray(o.astype('uint8')).resize((W*3,H*3),0).save(sys.argv[2])
