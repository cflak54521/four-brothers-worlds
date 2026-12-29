# © 2026 Isaac Flake. All Rights Reserved.
# your house inside, new (Caleb 2026-12-28, box 84: nothing slanted or bent, much more detail, warm and safe). 512 x 352, two dots for one dot of the game, as fine as the heroes. python3 house6.py <v4homepics.js> [preview.png]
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
# a mat, boots and a hook with a cloak by the door
rc(38,FL-2,98,FL+1,R['red'][2]); [rc(38+i*6,FL-2,40+i*6,FL+1,R['wool'][3]) for i in range(10)]
# ---------------------------------------------------------------- over the pets' corner: a shelf with jars, a picture, herbs
def shelf(x0,x1,y): beam(x0,y,x1,y+7,'wood',4); [ (rc(x,y+7,x+4,y+15,R['dwood'][3]),rc(x,y+7,x+1,y+15,R['dwood'][5]),rc(x,y+15,x+2,y+17,R['dwood'][2])) for x in (x0+7,x1-11)]; dark(x0+2,y+8,x1-2,y+13,.4)
def jar(x,y,w,h,r,lid='dwood',fill=None):
    block(x,y-h,x+w,y,r,3); rc(x+2,y-h+3,x+3,y-3,R[r][5]); rc(x+w-3,y-h+2,x+w-1,y-1,R[r][1]); block(x+1,y-h-4,x+w-1,y-h+1,lid,3)
    if fill: rc(x+2,y-h//2,x+w-3,y-2,R[fill][3]); rc(x+2,y-h//2,x+w-3,y-h//2+1,R[fill][5])
shelf(118,174,130); jar(122,130,13,17,'blue','wool','leaf'); jar(138,130,10,12,'clay'); jar(151,130,14,19,'blue','wool','brass'); disc(168,125,4,5,'bone',3)
def herbs(x,y,n,r): rc(x,y,x+1,y+8,R['wool'][2]); block(x-3,y+7,x+4,y+11,'red',3); [[px(x+(k-n/2)*(j/11)*1.6+math.sin(j)*.4,y+11+j,R[r][2+(j+k)%3]) for j in range(14+(k*5)%6)] for k in range(n)]
herbs(134,41,9,'leaf'); herbs(152,41,7,'brass'); herbs(400,41,8,'leaf')
# a drawing of the lift, framed, straight
block(126,156,166,186,'brass',2); rc(130,160,162,182,R['wool'][4]); [rc(146-i,164+i,147+i,165+i,R['dstone'][2]) for i in range(8)]; rc(134,172,158,173,R['dstone'][3]); rc(140,173,152,179,R['dstone'][3]); rc(138,160,139,172,R['iron'][2]); rc(154,160,155,172,R['iron'][2])
# ---- the pets' basket (74*2)
shadow(114,178,a=.4)
for v in range(24):
    for x in range(114,178):
        u=(x-146)/32; top=5*(1-u*u)**.5 if abs(u)<1 else 0; y=FL-24+v; e=abs(x-146)-(26+6*math.sin(min(1,v/18)*1.57)) 
        if e>0: continue
        px(x,y,OUT if e>-1 or v==0 or v==23 else R['brass'][int(np.clip(2+((x//4+v//3)%2)+(v%3==0)-(x>160)-(v>18),0,5))])
disc(146,FL-25,25,7,'red',3); disc(146,FL-28,19,5,'wool',4); [px(146+u,FL-28+v,R['wool'][2]) for u,v in ((-8,0),(-2,1),(5,0),(10,1))]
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
rc(221,206,223,232,R['iron'][1]); rc(222,206,223,232,R['iron'][3]); disc(222,241,11,9,'iron',2); rc(211,232,234,235,OUT); rc(212,233,233,234,R['iron'][4])
# on the mantel: candles, a small ship, a clock that is right
def candle(x,y,h): block(x-4,y-3,x+5,y,'brass',3); rc(x-1,y-3-h,x+2,y-3,R['wax'][3]); rc(x-1,y-3-h,x,y-3,R['wax'][5]); [E.__setitem__((slice(y-9-h,y-3-h),slice(x-1+k,x+k+1)),(255,226-k*30,140,255)) for k in (0,1)]; E[y-4-h,x-1:x+2]=(255,160,60,255); LMP.append([x,y-6-h,26])
LMP=[]; candle(184,176,12); candle(258,176,8); disc(243,167,8,8,'brass',3); disc(243,167,5,5,'wax',4,0); rc(243,163,244,168,OUT); rc(243,167,247,168,OUT); block(238,173,249,176,'brass',2)
# the board for the first trophy
block(202,86,242,136,'dwood',4); block(205,89,239,133,'dwood',3); grain(206,90,238,132,'dwood',3,True); [nail(x,y) for x in (208,234) for y in (92,128)]; block(210,140,234,149,'brass',2); [rc(213+i*5,144,216+i*5,145,R['brass'][0]) for i in range(4)]
# ---------------------------------------------------------------- the window: open to the deep (nothing is painted in the panes), with a seat of chests below
WX0,WX1,WY0,WY1=284,360,74,150
block(WX0-9,WY0-9,WX1+9,WY1+6,'wood',4); grain(WX0-8,WY0-8,WX1+8,WY0-1,'wood',4); block(WX0-14,WY1+4,WX1+14,WY1+13,'wood',4); dark(WX0-8,WY1+14,WX1+8,WY1+20,.4); rc(WX0-1,WY0-1,WX1+1,WY1+1,OUT)
C[WY0:WY1,WX0:WX1]=0
for x in (WX0+24,WX0+50): rc(x-1,WY0,x+4,WY1,OUT); rc(x,WY0,x+3,WY1,R['wood'][3]); rc(x,WY0,x+1,WY1,R['wood'][5])
rc(WX0,WY0+36,WX1,WY0+41,OUT); rc(WX0,WY0+37,WX1,WY0+40,R['wood'][3]); rc(WX0,WY0+37,WX1,WY0+38,R['wood'][5])
rc(WX0-20,WY0-17,WX1+20,WY0-14,OUT); rc(WX0-20,WY0-16,WX1+20,WY0-15,R['brass'][4]); [disc(x,WY0-15,3,3,'brass',4) for x in (WX0-21,WX1+21)]
for s,x0 in ((1,WX0-17),(-1,WX1+1)):   # curtains, hanging straight, tied at the side
    for y in range(WY0-13,WY1+2):
        q=(y-WY0+13)/(WY1-WY0+15); w=16-5*math.exp(-((q-.62)/.13)**2)
        for i in range(16):
            k=i if s>0 else 15-i
            if k>=w: continue
            px(x0+i,y,OUT if k>=w-1 or k==0 else R['red'][int(np.clip(3+(i%5==1)-(i%5==4)-(q>.55)*(q<.66)*0,0,5))])
    yy=int(WY0-13+.62*(WY1-WY0+15)); block(x0+(0 if s>0 else 5),yy-2,x0+(11 if s>0 else 16),yy+2,'brass',4)
def plant(x,y): block(x-7,y-10,x+8,y,'clay',3); block(x-9,y-13,x+10,y-9,'clay',4); [[px(x+math.cos(a)*l*k/10+ (k*k/40.)*math.copysign(1,math.cos(a))*.3,y-13-math.sin(a)*l*k/10+k*k*.05,R['leaf'][2+(k%3)+(k>7)*0]) or px(x+math.cos(a)*l*k/10+1,y-13-math.sin(a)*l*k/10+k*k*.05,R['leaf'][2]) for k in range(11)] for a,l in ((.35,13),(.8,17),(1.25,20),(1.8,19),(2.3,16),(2.8,12))]
plant(WX0+12,WY1+4); jar(WX1-14,WY1+4,11,12,'clay')
# ---- your chest (146*2 = 292)
def chest(x0,x1,h):
    shadow(x0,x1); y0=FL-h; block(x0,y0+14,x1,FL,'wood',3); [grain(x0+1,y0+15+i*9,x1-1,y0+23+i*9,'wood',3) for i in range(3)]; [rc(x0+1,y0+22+i*9,x1-1,y0+23+i*9,R['wood'][1]) for i in range(2)]
    for v in range(15): e=int(5*(1-math.sin(min(1,(v+1)/11)*1.57))); rc(x0-1+e,y0+v,x1+1-e,y0+v+1,OUT if v in (0,14) else R['wood'][4 if v<5 else 3 if v<10 else 2]); px(x0-1+e,y0+v,OUT); px(x1-e,y0+v,OUT)
    for x in (x0+5,x1-12): block(x,y0+1,x+7,FL,'iron',3); [nail(x+2,y) for y in (y0+5,y0+18,FL-8)]
    m=(x0+x1)//2; block(m-6,y0+10,m+6,y0+23,'brass',3); rc(m-1,y0+15,m+1,y0+19,OUT)
chest(268,318,34)
# ---- the stand for armor and weapons (173*2 = 346)
shadow(326,368,a=.4); block(330,FL-5,364,FL,'wood',4); beam(344,FL-88,350,FL-4,'wood',3,True); beam(332,FL-66,362,FL-61,'wood',4); beam(338,FL-40,356,FL-36,'wood',4); disc(347,FL-90,7,8,'wood',4)
# ---------------------------------------------------------------- your bed (215*2 = 430): carved, thick mattress, quilt, two pillows
def bed(x0,x1):
    shadow(x0,x1,a=.55); rc(x0+4,FL-14,x1-4,FL,(14,9,8)); beam(x0+2,FL-24,x1-2,FL-9,'wood',4); [ (block(x,FL-20,x+18,FL-13,'wood',3)) for x in range(x0+14,x1-24,23)]
    rc(x0+6,FL-37,x1-6,FL-24,OUT); rc(x0+6,FL-36,x1-7,FL-24,R['wool'][4]); rc(x0+6,FL-36,x1-7,FL-35,R['wool'][5]); rc(x0+6,FL-27,x1-7,FL-24,R['wool'][2])
    q1=x1-36
    for y in range(FL-46,FL-15):   # the quilt hangs over the side in patches
        for x in range(x0+5,q1):
            v=y-(FL-46); 
            if v==0 and (x<x0+8 or x>q1-4): continue
            i,j=(x-x0-5)//11,v//10; a=(x-x0-5)%11; b=v%10; r=('red','blue','wool','brass','leaf')[(i*2+j*3)%5]; t=(3 if v>9 else 4)+(((a//3+b//3)%2) if (i+j)%2 else 0)*(-1 if r=='wool' else 1)*.6
            c=R[r][int(np.clip(round(t-(v>26)),0,5))]
            if a in(0,) or b==0: c=R['wool'][2]
            px(x,y,OUT if v in (0,30) or x in (x0+5,q1-1) else c)
    for x in range(x0+6,q1,4): rc(x,FL-15,x+2,FL-12,R['wool'][3])
    for x,y,w in ((q1-3,FL-50,32),):
        for v in range(15):
            for u in range(w):
                d=max(abs(u-w/2+.5)/(w/2),0)**4+(abs(v-7)/7.5)**4
                if d<1: px(x+u,y+v,OUT if d>.8 else R['wax'][int(np.clip(round(3.6-(v-7)*.2-(u-w/2)*.03),1,5))])
    # posts with balls, a high board at the head
    beam(x0,FL-50,x0+8,FL,'wood',4,True); disc(x0+4,FL-54,5,5,'wood',4); beam(x1-9,FL-82,x1,FL,'wood',4,True); disc(x1-5,FL-86,6,6,'wood',4); beam(x1-7,FL-76,x1-1,FL-44,'wood',3,True)
bed(376,486)
# over the bed: a long shelf with books, a lantern, a shell; a warm hanging behind it
rc(394,168,474,170,OUT); rc(394,166,474,168,R['brass'][4])
for y in range(169,214):
    for x in range(400,468):
        u,v=x-400,y-169
        if v>40 and (u//4)%2: continue
        d=abs((u-34))+abs((v-20)); c=R['red'][2] if v<40 else R['wool'][3]
        if v in (3,36) or u in (3,64): c=R['brass'][4]
        elif d<14: c=R['wool'][4] if d>10 else R['blue'][3] if d>5 else R['brass'][4]
        elif (u+v)%16==0 or (u-v)%16==0: c=R['red'][3]
        px(x,y,OUT if u in(0,67) or v==0 else c)
shelf(386,480,132); bx=392
for w,h,r in ((7,24,'red'),(5,20,'blue'),(8,26,'leaf'),(6,22,'brass'),(5,19,'clay'),(9,25,'dstone'),(6,21,'red')): block(bx,132-h,bx+w,132,r,3); rc(bx+1,132-h+4,bx+w-1,132-h+5,R['brass'][4]); rc(bx+1,126,bx+w-1,127,R['brass'][3]); bx+=w
disc(452,124,8,7,'bone',4); [px(452+math.cos(a)*r2,124+math.sin(a)*r2*.85,R['bone'][2]) for a,r2 in zip(np.arange(0,12,.12),np.linspace(1,7,100))]; candle(470,132,9)
# the lantern on the beam
rc(346,40,347,52,R['iron'][3]); 
def lantern(x,y): block(x-7,y,x+8,y+4,'iron',3); block(x-4,y-4,x+5,y+1,'iron',2); rc(x-6,y+4,x+7,y+20,OUT); E[y+5:y+19,x-5:x+6]=(255,206,120,255); E[y+8:y+16,x-2:x+3]=(255,244,206,255); rc(x-6,y+4,x-5,y+20,R['iron'][3]); rc(x+6,y+4,x+7,y+20,R['iron'][3]); block(x-8,y+19,x+9,y+23,'iron',3); E[y+5:y+19,x]=(120,70,30,255); LMP.append([x,y+12,54])
C[40:70,340:354]=C[40:70,320:334]; rc(116-1,40,116,52,R['iron'][3]); lantern(115,56); rc(379,40,380,50,R['iron'][3]); lantern(379,54)
# a rug in front of the fire
for v in range(5):
    w=66-abs(v-1)*3; rc(222-w,FL-1+v,222+w,FL+v,R['red'][3 if v<2 else 2]); [rc(222-w+6+i*12,FL-1+v,222-w+10+i*12,FL+v,R['brass'][3]) for i in range(int(w/6)-1)]; rc(222-w-4,FL-1+v,222-w,FL+v,R['wool'][3+(v%2)]); rc(222+w,FL-1+v,222+w+4,FL+v,R['wool'][3+(v%2)])
# ---------------------------------------------------------------- the light: the fire, lanterns, candles; a little cold from the window. In steps, warm
YY,XX=np.mgrid[0:H,0:W].astype(float); L=np.zeros((H,W,3))+np.array((.30,.25,.255)); BA=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.
def light(x,y,r,c,a): 
    global L; d=np.hypot(XX-x,(YY-y)*1.05)/r; k=a/(1+3.2*d*d)*np.clip(1.35-d*.55,0,1); L=L+k[...,None]*np.array(c)
light(222,262,150,(1,.60,.30),1.15); light(222,250,330,(1,.66,.40),.34)
for x,y,r in LMP: light(x,y,r*1.9,(1,.72,.42),.62 if r>40 else .42)
light(322,112,92,(.42,.58,.74),.28); L[FL+16:]*=.62; L[FL+40:]*=.7; L[:22]*=.8
q=L.max(2); n=np.floor(q*11+np.tile(BA,(H//4+1,W//4+1))[:H,:W]*.7+.15)/11; L=L*(n/np.maximum(q,1e-3))[...,None]; L=L/np.maximum(1,L.max(2))[...,None]
L[WY0:WY1,WX0:WX1]=np.where(C[WY0:WY1,WX0:WX1,3:]==0,1,L[WY0:WY1,WX0:WX1])
OUTP={}; META=dict(lamps=[[x/2,y/2,r*.62,0] for x,y,r in LMP]+[[111,131,58,0]],win=[WX0/2,WY0/2,(WX1-WX0)/2,(WY1-WY0)/2],fire=[111,136],board=[222,111],stand=[347,FL-90])
def save(n,a,cols=200):
    a=np.clip(a,0,255).astype('uint8'); im=Image.fromarray(a,'RGBA' if a.shape[2]==4 else 'RGB'); im=im.quantize(cols,method=Image.Quantize.FASTOCTREE if a.shape[2]==4 else Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE); b=io.BytesIO(); im.save(b,'PNG',optimize=True); OUTP[n]=base64.b64encode(b.getvalue()).decode(); print(n,len(OUTP[n])//1024,'KB'); return im.convert('RGBA')
def small(a):   # the same picture with one dot for one dot of the game (resolution Medium): a dark line stays a dark line, the rest is mixed
    q=np.stack([a[0::2,0::2],a[0::2,1::2],a[1::2,0::2],a[1::2,1::2]]).astype(float); al=q[...,3:4]>127; lum=q[...,:3].sum(3,keepdims=True); dk=(lum<34)&al; nd=dk.sum(0); ok=al&~dk; mean=(q[...,:3]*ok).sum(0)/np.maximum(1,ok.sum(0)); o=np.zeros(q.shape[1:]); o[...,:3]=np.where(nd>=2,OUT,mean); o[...,3]=np.where(al.sum(0)[...,0]>=2,255,0); return o
save('home1',small(C)); save('home1_e',small(E),24)
c=save('home',C); l=save('home_l',L*255,200); e=save('home_e',E,24)
if len(sys.argv)>1: open(sys.argv[1],'w').write("// © 2026 Isaac Flake. All Rights Reserved.\n// v4homepics (this site): your house inside, made by previews/tools/house6.py. Do not change it here.\n(function (RW) { RW.v4homePics = "+json.dumps({'img':OUTP,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n")
if len(sys.argv)>2:
    A=np.array(c).astype(float); bg=np.zeros((H,W,3))+np.array((22,34,48)); o=A[...,:3]*(A[...,3:]/255)+bg*(1-A[...,3:]/255); o=o*np.array(l.convert('RGB'))/255; ea=np.array(e).astype(float); o=o*(1-ea[...,3:]/255)+ea[...,:3]*(ea[...,3:]/255); Image.fromarray(o.astype('uint8')).resize((W*3,H*3),0).save(sys.argv[2]); s=small(C); ls=np.array(l.convert('RGB').resize((W//2,H//2),Image.BOX)); b2=bg[::2,::2]; o=(s[...,:3]*(s[...,3:]/255)+b2*(1-s[...,3:]/255))*ls/255; es=small(E); o=o*(1-es[...,3:]/255)+es[...,:3]*(es[...,3:]/255); Image.fromarray(o.astype('uint8')).resize((W*3,H*3),0).save(sys.argv[2].replace('.png','1.png'))
