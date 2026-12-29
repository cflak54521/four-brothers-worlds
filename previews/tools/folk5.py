# © 2026 Isaac Flake. All Rights Reserved.
# the people of the new town (Caleb 2026-12-28: clothes, hats and tools, so you know who is who; they do jobs; less like the hero). Used by town5.py.
# every person: 13 frames of 64x60 (feet at 32,54): 0-1 standing, 2-5 walking, 6-9 at work, 10 looks at you, 11 waves, 12 nods
import math, numpy as np
from PIL import Image
FW,FH=64,60
# name: body width, body height, how bent, head size, face, shirt, trousers, job
KIND=dict(
 sweep=(6.6,13,3.2,5.2,'rock','cloth','dwood','sweep'), trainer=(7.6,15,0,5.4,'iron','dwood','iron','swing'), lamp=(5,11,0,4.8,'rope','rope','dwood','pole'), scholar=(6.4,17,1.6,5,'bone','teal','teal','read'),
 mender=(7.4,13,1,5.4,'rope','wood','dwood','hammer'), carrier=(8,14,3.6,5,'rock','kelp','dwood','carry'), netter=(6.4,14,1,5,'bone','iron','dwood','knit'), hunta=(9.4,14,1,5.6,'iron','rust','iron','drink'), huntb=(6.2,17,.6,5,'rock','dwood','iron','drink'),
 cook=(9,13,.4,5.4,'rope','bone','dwood','stir'), huntc=(7.4,15,2.4,5.2,'bone','iron','dwood','cards'), kid=(4.6,8,0,4.8,'rope','cloth','dwood','jump'), keeper=(8.2,12,1.4,5.6,'rock','rope','dwood','wipe'), smith=(10.4,16,1.2,5.8,'iron','dwood','iron','forge'), hood=(6,12,2,4.9,'rope','iron','dwood','carry'))
def frame(mk,kind,fr):
    g=mk(FW,FH); s=g['s']; w,h,hn,hr,skin,top,leg,job=KIND[kind]; front=fr>=10; walk=2<=fr<=5; work=6<=fr<=9; i=fr-2 if walk else fr-6 if work else fr
    X,Y=32,54; bob=(1 if fr==1 else 0)+(1 if walk and i%2 else 0); robe=kind in ('scholar',); beam=g['beam']; hn=hn*(.35 if front else 1)
    if work and job=='jump': Y-= (0,3,5,2)[i]
    # legs and boots
    sw=(4.2,1.2,-4.2,-1.2)[i] if walk else 0; lf=(0,1.4,0,1.4)[i] if walk else 0
    if not robe:
        for a,z in ((-1,28),(1,32)):
            fx=X+a*(w*.42)+a*sw*.9; up=lf if a*sw>0 else 0; s.tube([(X+a*w*.36,Y-8),(X+a*w*.4+a*sw*.45,Y-5),(fx,Y-2-up)],[2.7,2.4,2.2],z,leg); s.k+=1; s.ball(fx+(0 if front else 1.1),Y-1.7-up,z+2,2.7,'dwood',-.4,.72)
    hipx,hipy=X,Y-8+bob; sx,sy=X+hn,Y-8-h+bob+3   # the shoulders
    if robe: s.tube([(X+sw*.2,Y-1),(X,Y-8),((X+sx)/2,(hipy+sy)/2),(sx,sy)],[w*1.05,w*.95,w*.86,w*.6],40,top,lambda u,L:-.2 if int(u*22)%5 else -.7)
    else: s.tube([(hipx,hipy),((hipx+sx)/2+(.8 if hn else 0),(hipy+sy)/2),(sx,sy)],[w*.86,w,w*.72],40,top,lambda u,L:-.1); s.rect(hipx-w*.8,hipy-1,hipx+w*.8,hipy,40+w+1,'dwood',lambda a,b:-1.); s.rect(hipx+(-1 if front else 1),hipy-1,hipx+(0 if front else 2),hipy,42+w+1,'iron',lambda a,b:1)
    # head
    nod=2 if fr==12 else 0; hx,hy=sx+hn*.55+(0 if front else 1.2),sy-hr*.92+nod; s.k+=1; s.ball(hx,hy,52,hr,skin,.15,.96); s.k+=1
    def dot(x,y,m,a,ww=1,hh=1,z=70): s.rect(int(round(x)),int(round(y)),int(round(x))+ww-1,int(round(y))+hh-1,z,m,lambda p,q:a)
    ex=[hx-2.6,hx+1.6] if front else [hx+2.6]
    for e in ex: dot(e,hy-1.4,'bone',.6,2,2); dot(e+(.5 if front else 1),hy-1.4,'dwood',-3,1,2,71); dot(e-.4,hy-2.6,skin,-1.6,3,1,71)
    s.k+=1; s.ball(hx+(0 if front else hr*.98),hy+.9,60,1.5,skin,.7); dot(hx-(1.4 if front else -1.6),hy+3.1,'dwood',-2.4,3 if front else 2,1)
    # arms: the far one behind, the near one before the body
    def arm(ax,ay,z,m=top,far=False):   # to the hand, with a bent elbow
        q=-1 if far else 1; bx,by=(sx+(w*.62 if front and far else -w*.62 if front else (-.4 if not far else 1.4)),sy+2.6); dx,dy=ax-bx,ay-by; d=math.hypot(dx,dy) or 1; k=max(0,(11.5-d))*.45; mx,my=(bx+ax)/2-dy/d*k*(1 if front and not far else -1 if front else -1)*.8,(by+ay)/2+abs(dx/d)*k*.9+.6
        s.tube([(bx,by),(mx,my),(ax,ay)],[2.7,2.3,1.9],z,m,lambda u,L:(.25 if not far else -.5)); s.k+=1; s.ball(ax,ay,z+2,2.1,skin,.3 if not far else -.4); return ax,ay
    def stick(x0,y0,x1,y1,r,z,m='wood'): beam(x0,y0,x1,y1,r,z,m)
    rest=(sx+(w*.95 if not front else -w*1.15),sy+11.5); farrest=(sx+(w*.35 if not front else w*1.15),sy+11.5)
    if walk: rest=(sx+1+sw*1.1,sy+11); farrest=(sx+1-sw*1.1,sy+11)
    if front and fr==11: arm(sx-w*1.25,sy-6,64); arm(*farrest,36,far=True)
    elif job=='sweep':
        t=(-3.4,0,3.4,0)[i] if work else (1 if walk else 2); a=arm(sx+6+t*.5,sy+7,64); stick(sx+3+t*.2,sy-3,X+11+t*1.7,Y-5,.8,62); q=X+11+t*1.7
        for k in range(-2,3): stick(q,Y-6,q+k*1.5-(t*.35),Y-1,.8,63,'rope')
        arm(sx+8+t*.8,sy+10,37,far=True)
    elif job=='swing':
        A=(-2.3,-1.2,.35,-.2)[i] if work else -1.9 if not walk else -1.7; a=arm(sx+math.cos(A if work else .9)*9+1,sy+3+math.sin(A if work else .9)*8,64); stick(a[0],a[1],a[0]+math.cos(A)*17,a[1]+math.sin(A)*17,1.4,63); arm(*farrest,36,far=True)
    elif job=='pole':
        u=(0,-2,-3,-1)[i] if work else 0; a=arm(sx+6,sy+4+u,64); stick(a[0]-1,Y-2+min(0,u),a[0]+2,a[1]-27,.8,62); s.rect(a[0]+1,a[1]-31,a[0]+4,a[1]-27,66,'gold',lambda p,q:1.5); s.rect(a[0],a[1]-32,a[0]+5,a[1]-32,67,'iron'); arm(*farrest,36,far=True)
    elif job=='read':
        a=arm(sx+7,sy+6+(1 if work and i==2 else 0),64); s.poly([(a[0]-3,a[1]-3),(a[0]+5,a[1]-6),(a[0]+6,a[1]-1),(a[0]-1,a[1]+2)],70,'cloth',lambda p,q:.2); s.poly([(a[0]-2,a[1]-5),(a[0]+4,a[1]-7),(a[0]+5,a[1]-5),(a[0]-2,a[1]-3)],71,'bone',lambda p,q:.8 if not (work and i==1) else 0); arm(sx+8,sy+8,37,far=True)
    elif job in ('hammer','forge'):
        big=job=='forge'; A=(-2.1,-2.5,-.1,.25)[i] if work else 1.1; R=10.5 if big else 9; a=arm(sx+2+math.cos(A if work else 1.2)*R*.9,sy+2+math.sin(A if work else 1.2)*R,64); L=12 if big else 9; ex2,ey2=a[0]+math.cos(A-.15)*L,a[1]+math.sin(A-.15)*L; stick(a[0]-math.cos(A)*2,a[1]-math.sin(A)*2,ex2,ey2,.9,63); s.tube([(ex2-math.sin(A)*-(4 if big else 3),ey2+math.cos(A)*-(4 if big else 3)),(ex2-math.sin(A)*(4 if big else 3),ey2+math.cos(A)*(4 if big else 3))],[2.6 if big else 2]*2,66,'iron',lambda u,L:.6); arm(sx+w*.9+3,sy+9,37,far=True)
    elif job=='carry':
        arm(sx+4,sy+3,64); arm(sx+6,sy+8+(1 if work and i%2 else 0),37,far=True)
    elif job=='knit':
        t=(0,1.5,3,1.5)[i] if work else 0; a=arm(sx+6+t*.6,sy+7-t,64); arm(sx+9-t*.5,sy+8+t*.4,37,far=True)
        s.flat(lambda p,q:None if (p-q)%4 and (p+q)%4 else .4,(a[0]-3,a[1]+1,a[0]+7,Y-3),61,'rope')
    elif job=='drink':
        u=(0,.5,1,.5)[i] if work else 0; a=arm(sx+w*.8+2-u*1.5,sy+8-u*7,64); s.rect(a[0]+1,a[1]-3,a[0]+5,a[1]+2,66,'wood',lambda p,q:-1.2 if q%3==0 else .3); s.rect(a[0]+1,a[1]-4,a[0]+5,a[1]-4,67,'bone',lambda p,q:.8); arm(*farrest,36,far=True)
    elif job=='stir':
        t=(-2.5,0,2.5,0)[i] if work else 1; a=arm(sx+w*.9+t,sy+7,64); stick(a[0]-1,a[1]-5,a[0]+3,a[1]+9,.8,62); s.k+=1; s.ball(a[0]+3,a[1]+10,64,1.8,'iron',.4); arm(sx+w*.9,sy+9,37,far=True)
    elif job=='cards':
        a=arm(sx+8,sy+6-(1.5 if work and i==1 else 0),64); [s.poly([(a[0]+k*2-1,a[1]-2),(a[0]+k*2.6,a[1]-7),(a[0]+k*2.6+2.6,a[1]-7),(a[0]+k*2+1.6,a[1]-2)],68+k,'bone',lambda p,q:.7) for k in range(3)]; arm(sx+9,sy+8,37,far=True)
    elif job=='jump':
        u=(0,-7,-9,-4)[i] if work else 6; arm(sx-1 if work else sx+3,sy+u if work else sy+7,64); arm(sx+6 if work else sx+4,sy+u if work else sy+7,37,far=True)
    elif job=='wipe':
        t=(-3,0,3,0)[i] if work else 0; a=arm(sx+9+t,sy+8,64); s.rect(a[0]-2,a[1]+1,a[0]+4,a[1]+3,66,'bone',lambda p,q:-.2 if (p+q)%3 else -.8); arm(sx+7,sy+10,37,far=True)
    # clothes and hats
    if kind=='sweep':   # headscarf, apron, grey braid
        s.k+=1; s.ball(hx-.6,hy-1.6,53,hr*1.08,'cloth',-.2,.86); [dot(e,hy-1.4,'dwood',-3,1,2,75) for e in ([hx-2,hx+2] if front else [hx+3.6])]; s.rect(hx-(2.8 if front else -1),hy-.6,hx+(2.8 if front else 4.6),hy+3.4,64,skin,lambda p,q:.3); [dot(e,hy-.2,'dwood',-3,1,2,76) for e in ([hx-2,hx+2] if front else [hx+3.2])]; s.k+=1; s.ball(hx+(0 if front else 5.2),hy+1.4,66,1.4,skin,.8)
        s.poly([(sx+(-4 if front else 1),sy+6),(sx+5,sy+6),(X+6,Y-5),(X+(-5 if front else 1),Y-5)],56,'bone',lambda p,q:-1.4 if p%4==0 else -.7)
    if kind=='trainer':   # eye patch, shoulder plate, helmet with a crest
        s.k+=1; s.ball(hx,hy-2.4,53,hr*1.05,'iron',.2,.62); s.rect(hx-hr-1,hy-2.6,hx+hr+1,hy-2,72,'iron',lambda p,q:.9); s.tube([(hx-5,hy-4),(hx-1,hy-7.5),(hx+4,hy-6)],[1.2,1.7,1],74,'cloth',lambda u,L:.2); dot((hx+1.4) if front else hx+2.4,hy-1.2,'dwood',-2.6,3,3,76); s.k+=1; s.ball(sx-(w*.6 if front else 1),sy+1.4,68,3.6,'iron',.4,.8)
    if kind=='lamp':   # a big soft cap, scarf
        s.k+=1; s.ball(hx-1.5,hy-3.4,58,hr*1.15,'dwood',.3,.6); s.rect(hx-1,hy-2.8,hx+hr+2,hy-2.2,72,'dwood',lambda p,q:.8); s.tube([(sx-4,sy),(sx+1,sy+2),(sx+5,sy)],[1.7]*3,62,'cloth',lambda u,L:.2); s.tube([(sx-3,sy+1),(sx-7,sy+4),(sx-9,sy+8)],[1.4,1.4,1],61,'cloth',lambda u,L:0)
    if kind=='scholar':   # tall pointed hood, round glasses, long beard
        s.tube([(hx-1,hy-1),(hx-2.4,hy-7),(hx-5.4,hy-11)],[hr*1.02,3.4,1],54,'teal',lambda u,L:-.3); s.rect(hx-(3 if front else -.6),hy-2.6,hx+(3 if front else 5),hy+2.4,62,skin,lambda p,q:.3); [s.flat(lambda p,q,e=e:('gold',-.4) if 1.4<math.hypot(p+.5-e,q+.5-hy+.6)<2.7 else ('bone',.3) if math.hypot(p+.5-e,q+.5-hy+.6)<=1.4 else None,(e-4,hy-5,e+4,hy+4),74,'gold') for e in ([hx-2.6,hx+2.8] if front else [hx+3.4])]; s.tube([(hx+(0 if front else 2.6),hy+3),(hx+(0 if front else 3),hy+7),(hx+(0 if front else 2),hy+12)],[2.6,2.1,.8],72,'bone',lambda u,L:-.2)
    if kind=='mender':   # bandana, tool belt, rolled rope
        s.k+=1; s.ball(hx-.4,hy-2.2,54,hr*1.06,'cloth',.2,.66); s.tube([(hx-hr,hy-1.4),(hx-hr-3,hy+.6)],[1.4,.8],54,'cloth'); [stick(hipx+k,hipy,hipx+k+.6,hipy+4,.8,58,m) for k,m in ((-4,'iron'),(-1,'wood'),(3,'iron'))]; s.tube([(sx+4*math.cos(q)-1,sy+6+5*math.sin(q)) for q in np.linspace(0,6.3,10)],[1.1]*10,60,'rope')
    if kind=='carrier':   # a basket on the back, straps, straw hat
        s.tube([(X-9+hn*.2,Y-9+bob),(X-9+hn*.5,sy-6)],[6.4,7.4],24,'rope',lambda u,L:-1. if int(L)%5==0 else -.1); [(s.ball(X-10+k*4+hn*.5,sy-10-(k%2),26,3.4,m,-.1)) for k,m in enumerate(('copper','bone','kelp'))]; s.tube([(sx-4,sy),(sx+1,sy+4),(hipx-2,hipy-3)],[.9]*3,58,'dwood'); s.k+=1; s.ball(hx,hy-2.6,56,hr*1.7,'rope',.5,.26); s.k+=1; s.ball(hx,hy-4,56,hr*.8,'rope',.3,.8)
    if kind=='netter':   # knitted cap, net over the shoulder
        s.k+=1; s.ball(hx-.3,hy-2.4,54,hr*1.08,'iron',.6,.7); s.rect(hx-hr,hy-2.6,hx+hr+.6,hy-1.6,72,'bone',lambda p,q:-.4 if p%2 else .3); s.k+=1; s.ball(hx-1,hy-6.4,60,1.7,'bone',.4)
    if kind=='hunta':   # fur collar, broken horn helmet
        s.k+=1; [s.ball(sx+q*2.7,sy+1+abs(q)*.3,60-abs(q),2.8,'bone',-.8+.3*(q%2)) for q in range(-3,4)]; s.k+=1; s.ball(hx,hy-2.6,54,hr*1.06,'iron',-.3,.6); s.tube([(hx-4,hy-4),(hx-8,hy-6),(hx-8,hy-10)],[1.8,1.5,.6],56,'bone'); s.tube([(hx+4,hy-4),(hx+7,hy-5.4)],[1.8,1.4],56,'bone')
    if kind=='huntb':   # hood and long cape
        s.tube([(sx-1.5,sy+1),(X-4,Y-16),(X-6,Y-4)],[w*.8,w*.95,w*.9],36,'cloth',lambda u,L:-1.1); s.k+=1; s.ball(hx-1,hy-.8,53,hr*1.24,'cloth',-1.1,1.02); s.rect(hx-(2.8 if front else -1),hy-2.4,hx+(2.8 if front else 4.4),hy+3,66,'dwood',lambda p,q:-2); [dot(e,hy-.8,'gold',.6,2,1,76) for e in ([hx-2.6,hx+1.4] if front else [hx+2.4])]
    if kind=='hood':   # somebody in a dark cloak with a small lamp and a sack
        s.tube([(sx-1.5,sy+1),(X-3.4-sw*.4,Y-13),(X-6-sw*.8,Y-3)],[w*.9,w*1.05,w*.85],36,'dwood',lambda u,L:-.7); s.k+=1; s.ball(hx-.8,hy-.8,53,hr*1.26,'dwood',-.4,1.04); s.rect(hx-(2.8 if front else -1),hy-2.4,hx+(2.8 if front else 4.4),hy+3,66,'dwood',lambda p,q:-3); s.k+=1; s.ball(X-8,sy+7,30,5.4,'cloth',-1.2,1.1); s.rect(sx+7,sy+8,sx+9,sy+11,80,'gold',lambda p,q:1.5); beam(sx+8,sy+5,sx+8,sy+8,.5,79,'iron')
    if kind=='cook':   # tall white hat, apron, moustache
        s.k+=1; [s.ball(hx-3+q*2.6,hy-9.6-(q==1),56,3.3,'bone',.2) for q in range(3)]; s.rect(hx-4,hy-8,hx+4,hy-3,60,'bone',lambda p,q:-.7 if p%3==0 else .1); s.poly([(sx+(-4 if front else 0),sy+4),(sx+6,sy+4),(X+8,Y-6),(X+(-7 if front else 0),Y-6)],56,'bone',lambda p,q:.2 if (p+q)%7 else -1.2); s.tube([(hx-(4 if front else -1.4),hy+3.4),(hx+(0 if front else 3.6),hy+2.4),(hx+(4 if front else 5.8),hy+3.6)],[.8,1.4,.8],76,'dwood',lambda u,L:.6)
    if kind=='huntc':   # wide hat with a feather, bandage
        s.k+=1; s.ball(hx,hy-2.8,56,hr*1.8,'dwood',.1,.24); s.k+=1; s.ball(hx,hy-4.4,56,hr*.85,'dwood',.2,.9); s.tube([(hx-3,hy-5),(hx-8,hy-9),(hx-12,hy-9)],[.8,1.3,.6],58,'cloth',lambda u,L:.6); s.rect(sx-w*.7,sy+6,sx+w*.7,sy+8,58,'bone',lambda p,q:-.3)
    if kind=='kid':   # a pot as a helmet
        s.k+=1; s.ball(hx,hy-2.6,56,hr*1.16,'iron',.1,.7); s.rect(hx-hr-1,hy-2.4,hx+hr+1,hy-1.8,72,'iron',lambda p,q:1.); stick(hx-hr,hy-3,hx-hr-5,hy-4,.8,60,'iron')
    if kind=='keeper':   # captain's cap, big white beard, pipe
        s.k+=1; s.ball(hx,hy-4,56,hr*1.14,'iron',-.5,.5); s.rect(hx-3,hy-2.8,hx+hr+2.4,hy-2,72,'dwood',lambda p,q:.4); s.rect(hx+(0 if front else 3),hy-5,hx+(1 if front else 4),hy-4,74,'gold',lambda p,q:.7); s.k+=1; [s.ball(hx+(0 if front else 2)+q*1.8,hy+4+(2-abs(q))*.9,72,2.4,'bone',-.1) for q in range(-2,3)]
        if not front: stick(hx+5,hy+2.4,hx+9,hy+2,.6,78); s.rect(hx+8,hy,hx+10,hy+2,79,'wood')
    if kind=='smith':   # leather apron, goggles, bun, thick gloves
        s.poly([(sx+(-6 if front else 0),sy+3),(sx+7,sy+3),(X+9,Y-4),(X+(-8 if front else 0),Y-4)],58,'rust',lambda p,q:-1.2 if p%5==0 else -.7); s.k+=1; s.ball(hx-3.4,hy-5.4,54,2.8,'dwood',.2); s.k+=1; s.ball(hx-.8,hy-2,53,hr*1.05,'dwood',.1,.72); [(s.k.__add__(1), s.ball(e,hy-3,74,1.8,'glass',-.8)) for e in ([hx-2.4,hx+2.4] if front else [hx+2.8])]
    return g
def sheet(mk,pic,kind):
    im=Image.new('RGBA',(FW*13,FH))
    for f in range(13): im.paste(pic(frame(mk,kind,f)),(f*FW,0))
    return im

def marl(mk,fr):   # she was a helmswoman once. One half of her still is. 0-1 rocks, 2 holds a stone, 3 looks up, 4 smiles
    g=mk(64,60); s=g['s']; X,Y=32,54; q=(0,1,0,0,0)[fr]; up=fr>=3; sx,sy=X+1+q,Y-27+q*.5; hx,hy=sx+(2 if not up else .5),sy-6+(1.6 if not up else -1)
    s.tube([(X-9,Y-4),(X-17,Y-3),(X-22,Y-8),(X-25,Y-5)],[2.6,2,1.4,.8],10,'rock',lambda u,L:-.2+.3*(int(L/2)%2))
    s.tube([(X-4,Y-10),(X+6,Y-11),(X+10,Y-3)],[4.6,4,2.6],30,'bone',lambda u,L:-.8); s.k+=1; s.ball(X+12,Y-2,34,2.8,'rock',-.1,.6); [s.tube([(X+12+i*1.6,Y-2),(X+14+i*2,Y-.6)],[.8,.6],40,'bone') for i in range(3)]
    s.tube([(X-2,Y-8),(X-1,Y-18),(sx,sy)],[9,8,5.6],26,'bone',lambda u,L:-.9+(.3 if int(L/5)%2 else 0))
    [s.tube([(sx+a,sy+b),(sx+a+1.4,sy+b+5)],[1.2,.6],44,'rock',lambda u,L:.1) for a,b in ((-6,3),(-4,9),(-7,7))]
    s.tube([(sx+3,sy+3),(sx+10,sy+9),(sx+7,sy+13)],[3,2.6,2.2],50,'bone',lambda u,L:-.4); s.k+=1; s.ball(sx+7,sy+13,54,2.2,'rope',.2); s.tube([(sx-3,sy+3),(sx-2,sy+12),(sx+4,sy+14)],[3.2,2.4,1.8],52,'rock',lambda u,L:0); [s.tube([(sx+4+i,sy+14),(sx+6+i*1.2,sy+16)],[.8,.5],58,'bone') for i in range(3)]
    if fr in (2,4): s.k+=1; s.ball(sx+6,sy+11.6,70,3.2,'coral',.9)
    s.k+=1; s.ball(hx,hy,60,5.6,'rope',.05); s.tube([(hx+2,hy+1),(hx+6.4,hy+2)],[4,2.2],62,'rock',lambda u,L:.05); s.k+=1; s.ball(hx-3.4,hy-5,58,3.9,'rock',.1); s.k+=1; s.ball(hx-3,hy-4.6,61.4,2.2,'coral',-1.1)
    s.tube([(hx+1,hy-5),(hx-4,hy-2),(hx-6,hy+5),(hx-5,hy+11)],[2.6,2.6,2.2,1],57,'dwood',lambda u,L:.5 if int(L)%3==0 else 0)
    e=hx+2.4; s.rect(int(e),int(hy-1),int(e)+1,int(hy-(0 if up else 1)),80,'bone',lambda p,q:1.2); s.rect(int(e)+1,int(hy-1),int(e)+1,int(hy),82,'dwood',lambda p,q:-3); s.rect(int(hx+6),int(hy+3),int(hx+7),int(hy+5),80,'bone',lambda p,q:.4)
    return g
def marlsheet(mk,pic):
    im=Image.new('RGBA',(64*5,60)); [im.paste(pic(marl(mk,f)),(f*64,0)) for f in range(5)]; return im
