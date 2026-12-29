# © 2026 Isaac Flake. All Rights Reserved.
# the people of the town, new (Caleb 2026-12-29, box 93: strange creatures nobody has seen, real materials, no big cartoon eyes, many pictures). Every body is built from limbs with height, so the light falls on it like on a real thing.
# 52 pictures each, 64x60, feet at (32,54): 0-7 breathing, 8-19 walking, 20-35 at work, 36 looks at you, 37-40 raises a hand, 41-43 nods, 44-51 sitting. python3 folk6.py <v4folkpics.js> [preview.png]
import numpy as np, math, sys, io, base64, json
from PIL import Image
FW,FH,NF=64,60,52; hx=lambda s:np.array([[int(q[i:i+2],16) for i in (0,2,4)] for q in s.split()],float)
# colours of real things, dull; six steps
M=dict(rock=hx('17171a 2c2b2d 454342 625e59 837d74 a9a297'),basalt=hx('0e0e11 1b1b1f 2c2c31 414146 5b5a5c 7d7a76'),sand=hx('241c15 41342a 625142 86715b a99176 cbb596'),
 wool=hx('16130f 2b251d 443a2d 615340 806f56 a29072'),coat=hx('10141a 1e262e 303b43 475359 636e70 868d89'),moss=hx('0e130b 1c2614 2e3c1f 45562c 62713f 85905a'),brown=hx('150e0a 2a1c13 442e1e 61442d 82603f a38158'),leather=hx('130b08 28180f 432a1a 603e27 7f583a a17a55'),
 rust=hx('1a0d09 35190f 542a19 744028 965b3d b57f5c'),dusk=hx('151019 28202e 3f3444 5a4b5d 776677 988795'),iron=hx('0f1114 1f2327 34393e 50575c 757c7f a6aba9'),brass=hx('1c1408 372911 58421d 7d602d a28348 c8ae74'),
 bone=hx('28221a 4a4032 6e614c 938469 b7a88a d8ccb0'),wood=hx('150d08 2b1c12 463020 644830 846444 a4845f'),cap=hx('1f0d0b 40191 '.replace('40191 ','401914 ')+'65291d 884331 a5654c c49076'),flesh=hx('2a1f1b 4b3a32 70594c 957b69 b79e88 d6c3ab'),wet=hx('0d1416 1a292b 2b4143 435e5e 65817d 98aea6'),paper=hx('2c261d 51483a 7b6f5b a39680 c6bba4 e2dac6'),water=hx('0a1214 13211f 1f3532 304c45 4a6a5c 789182'))
for k_ in M: g_=M[k_]@np.array([.3,.59,.11]); M[k_]=np.clip((g_[:,None]+(M[k_]-g_[:,None])*dict(dusk=.55,moss=.62,wet=.6,water=.7,coat=.7,cap=.72,rust=.75).get(k_,.85))*np.array([1.03,.99,.92]),0,255)
rn=np.random.default_rng(11); NT=rn.random((128,128))
def nz(u,v,s=0):   # soft noise that sticks to the limb
    u=u+s*17.3; v=v+s*9.7; a=np.floor(u).astype(int); b=np.floor(v).astype(int); f=u-a; g=v-b; f=f*f*(3-2*f); g=g*g*(3-2*g); q=lambda i,j:NT[(a+i)%128,(b+j)%128]; return (q(0,0)*(1-f)+q(1,0)*f)*(1-g)+(q(0,1)*(1-f)+q(1,1)*f)*g-.5
def tex(m,u,v,s):   # what each material looks like from close by: [bump, stain]
    if m in('rock','basalt','sand'): c=nz(u*.42,v*2.1,s); e=np.abs(nz(u*.3,v*1.4,s+3)); return c*1.9+nz(u*1.1,v*5,s)*.9-(e<.035)*1.5
    if m in('wool','coat','moss','brown','rust','dusk'): return np.sin(v*5.2+nz(u*.2,v*1.2,s)*7)*.62*(1 if m!='moss' else .3)+nz(u*1.2,v*6,s)*(.7 if m!='moss' else 2.2)
    if m=='leather': return nz(u*.5,v*2,s)*1.1+nz(u*1.3,v*6,s)*.4
    if m in('iron','brass'): return nz(u*.35,v*1.6,s)*1.2+(nz(u*1.7,v*7,s)>.36)*-.9
    if m=='wood': return nz(u*.16,v*7,s)*1.7
    if m=='bone': return nz(u*.4,v*2,s)*.8-(np.abs(nz(u*.2,v*3,s+1))<.02)*1.1
    if m=='cap': return nz(u*.45,v*2.2,s)*1.2+(nz(u*.6,v*3,s+5)>.27)*1.5
    if m=='flesh': return nz(u*.5,v*2,s)*.7+np.sin(v*9)*.15
    if m in('wet','water'): return nz(u*.4,v*2,s)*.8
    return nz(u*.6,v*2.4,s)*.7
YY,XX=np.mgrid[0:FH,0:FW]+.5
class Fig:
    def __init__(s): s.P=[]; s.E=np.zeros((FH,FW,4)); s.eyes=[]; s.n=0; s.gl=[]
    def limb(s,pts,rr,z,m,rough=.5,flat=1.,tone=0):   # through several points, thickness rr along it
        s.n+=1
        for i in range(len(pts)-1): s.P.append((pts[i],pts[i+1],rr[i],rr[i+1],z,m,s.n,rough,flat,tone,i*6.))
    def lump(s,x,y,rx,ry,z,m,rough=.6,tone=0,ang=0.): s.n+=1; s.P.append(((x,y),(rx,ry),ang,None,z,m,s.n,rough,1.,tone,0))
    def plate(s,P,z,m,tone=0,rough=0): s.n+=1; s.P.append((P,None,None,None,z,m,s.n,rough,1.,tone,0))
    def glow(s,pts,c=(255,140,60),a=1.):   # a crack that glows
        for i in range(len(pts)-1):
            (x0,y0),(x1,y1)=pts[i],pts[i+1]; n=int(max(abs(x1-x0),abs(y1-y0)))+1
            for k in range(n+1): s.gl.append((x0+(x1-x0)*k/n,y0+(y1-y0)*k/n,c,a))
    def eye(s,x,y,c='#c8a868',w=1): s.eyes.append([round(x,1),round(y,1),c,w])
    def render(s):
        H=np.full((FH,FW),-99.); N=np.zeros((FH,FW,3)); T=np.zeros((FH,FW)); MM=np.zeros((FH,FW),int); names=list(M); Q=np.zeros((FH,FW),int)
        for (a,b,ra,rb,z,m,sd,rough,flat,tone,uo) in s.P:
            if b is None:   # a flat piece with an outline of its own
                ins=np.zeros((FH,FW),bool); n=len(a)
                for i in range(n):
                    (x0,y0),(x1,y1)=a[i],a[(i+1)%n]
                    if y0!=y1: ins^=((YY>=min(y0,y1))&(YY<max(y0,y1))&(XX<(x1-x0)*(YY-y0)/(y1-y0)+x0))
                u,v=XX*.9,YY*.25; h=np.where(ins,z+1.,-99); nx=nz(u*.5,v*2,sd)*.5; ny=np.full_like(nx,-.12); w=np.full_like(nx,.95)
            elif rb is None:   # an uneven lump
                ca,sa=math.cos(ra),math.sin(ra); dx,dy=XX-a[0],YY-a[1]; px,py=(dx*ca+dy*sa)/b[0],(-dx*sa+dy*ca)/b[1]; an=np.arctan2(py,px); r=1+nz(an*1.3+20,an*0+3,sd)*rough*.55+nz(an*3.1+20,an*0+7,sd)*rough*.25; d=np.hypot(px,py)/r; ins=d<1; w=np.sqrt(np.clip(1-d*d,0,1)); h=np.where(ins,z+w*min(b),-99); nx=(px*ca-py*sa)/r; ny=(px*sa+py*ca)/r; u,v=px*b[0]*1.2+30,py*1.3+5
            else:
                dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1e-6; t=np.clip(((XX-a[0])*dx+(YY-a[1])*dy)/(L*L),0,1); ox,oy=XX-a[0]-dx*t,YY-a[1]-dy*t; d=np.hypot(ox,oy); sg=np.sign(ox*dy-oy*dx); u,v=t*L+uo+20,sg*d/np.maximum(.8,ra+(rb-ra)*t)+3; r=ra+(rb-ra)*t+nz(u*.55,sg*2+4,sd)*rough*1.5; ins=d<r; w=np.sqrt(np.clip(1-(d/np.maximum(r,.3))**2,0,1)); h=np.where(ins,z+w*r*flat,-99); nx=ox/np.maximum(r,.3); ny=oy/np.maximum(r,.3)
            k=ins&(h>H); H[k]=h[k]; N[k,0]=nx[k]; N[k,1]=ny[k]; N[k,2]=w[k]; T[k]=(tex(m,u,v,sd)+tone)[k]; MM[k]=names.index(m); Q[k]=sd
        A=H>-50; bx=np.zeros((FH,FW)); by=np.zeros((FH,FW)); same=lambda ax,q:(np.roll(Q,q,ax)==Q)&A
        bx=np.where(same(1,-1),np.roll(T,-1,1)-T,0)+np.where(same(1,1),T-np.roll(T,1,1),0); by=np.where(same(0,-1),np.roll(T,-1,0)-T,0)+np.where(same(0,1),T-np.roll(T,1,0),0)
        nx,ny,w=N[...,0]-bx*.16,N[...,1]-by*.16,N[...,2]+.12; q=np.sqrt(nx*nx+ny*ny+w*w)+1e-6; nx,ny,w=nx/q,ny/q,w/q; dif=np.clip(nx*-.50+ny*-.66+w*.56,0,1); sh=np.ones((FH,FW))
        for i in range(1,8):   # shadows of one part on the other
            r=np.roll(np.roll(H,int(round(i*.75)),1),i,0); sh=np.minimum(sh,np.clip(1-(r-H-i*.95)*.35,.35,1))
        ao=np.zeros((FH,FW)); 
        for ax,g in ((0,1),(0,-1),(1,1),(1,-1),): ao+=np.clip((np.roll(H,g,ax)-H)*(np.roll(H,g,ax)>-50),0,5)*.05
        lum=.55+3.9*dif*sh+T*.42-ao*4+np.clip(ny,0,1)*-.25; out=np.zeros((FH,FW,4)); lum=np.clip(np.round(lum*2)/2,0,5); lo=np.minimum(4,lum.astype(int)); f=(lum-lo)[...,None]
        for i,n in enumerate(names):
            k=A&(MM==i)
            if k.any(): out[k,:3]=M[n][lo[k]]*(1-f[k])+M[n][lo[k]+1]*f[k]
            if k.any() and n in('iron','wet','brass'): sp=k&(dif*sh>.90); out[sp,:3]=out[sp,:3]*.45+np.array([215,212,200])*.55
        out[A,3]=255; e=np.zeros((FH,FW,4))
        for x,y,c,a in s.gl:
            X,Y=int(round(x)),int(round(y))
            if 0<=X<FW and 0<=Y<FH and A[Y,X]: e[Y,X]=(*c,255*a); out[Y,X,:3]=np.array(c)*.8
        return out,e
# ---------------------------------------------------------------- how a body stands, walks, works
def pose(fr,job,hip=13,tall=13,lean=2.):
    X,Y=32.,54.; p=dict(X=X,Y=Y,fr=fr/2.,walk=8<=fr<=19,work=20<=fr<=35,sit=fr>=44,look=36<=fr<=43,i=0.); br=0.
    if fr<8: p['i']=fr; br=.5-.5*math.cos(fr/8*6.283)
    if p['walk']: p['i']=fr-8
    if p['work']: p['i']=(fr-20)/2.; br=.25-.25*math.cos((fr-20)/16*6.283)
    if p['sit']: p['i']=fr-44; br=.45-.45*math.cos((fr-44)/8*6.283)
    a=p['i']/12*6.283 if p['walk'] else 0; p['ph']=a; sw=math.sin(a) if p['walk'] else 0; p['sw']=sw; bob=abs(math.cos(a))*1.2 if p['walk'] else 0; hy=Y-hip+bob+(3 if p['sit'] else 0)
    ln=lean*(.5 if p['look'] else 1)+(1 if p['walk'] else 0); p['hip']=(X,hy); p['chest']=(X+ln+(br*.3 if not p['walk'] else 0),hy-tall-br*.9); p['br']=br; p['bob']=bob
    # feet
    if p['walk']: 
        for n,q in (('fN',1),('fF',-1)): c=math.sin(a)*q; up=max(0,math.cos(a)*q)*2.6; p[n]=(X+c*5,Y-1-up)
    elif p['sit']: p['fN']=(X+8,Y-1); p['fF']=(X+6.4,Y-1)
    else: p['fN']=(X+2.6,Y-1); p['fF']=(X-2.6,Y-1)
    cx,cy=p['chest']; k=p['i']; w=p['work']
    def c8(*v):   # soft from one stage of the work to the next, all 16 pictures different
        i=int(k)%len(v); f=k-int(k); f=f*f*(3-2*f); return v[i]*(1-f)+v[(i+1)%len(v)]*f
    N,F=(cx+3.5+sw*4,cy+10),(cx+2-sw*4,cy+10); tool=None
    if p['walk']: pass
    elif job=='sweep': t=math.sin(k/8*6.283)*3.4 if w else 0; N=(cx+5+t*.5,cy+6); F=(cx+7+t*.8,cy+10); tool=('broom',t)
    elif job=='swing': A=c8(-2.1,-2.4,-2.5,-1.2,.1,.5,.2,-.9) if w else -1.8; N=(cx+math.cos(A)*8+1,cy+3+math.sin(A)*7); tool=('blade',A)
    elif job=='pole': u=c8(0,-1,-2.4,-3,-3,-2.2,-1,0) if w else 0; N=(cx+6,cy+3+u); tool=('pole',u)
    elif job=='read': u=c8(0,0,.6,.3,0,0,-.4,0) if w else 0; N=(cx+7,cy+6+u); F=(cx+8,cy+7); tool=('book',int(k) if w else 0)
    elif job in('hammer','forge'): A=c8(-1.2,-1.8,-2.2,-2.4,-1.0,.30,.36,-.2) if w else 1.0; R_=10 if job=='forge' else 8; N=(cx+2+math.cos(A)*R_,cy+3+math.sin(A)*R_); tool=(job,A)
    elif job=='knit': t=math.sin(k/8*6.283)*2 if w else 0; N=(cx+6+t,cy+7-t*.6); F=(cx+9-t,cy+8+t*.4); tool=('net',t)
    elif job=='drink': u=c8(0,.3,.8,1,1,.9,.5,.1) if w else 0; N=(cx+7.4-u*1.6,cy+8-u*7); tool=('mug',u)
    elif job=='stir': t=k/8*6.283; N=(cx+9+(math.cos(t)*2 if w else 0),cy+6+(math.sin(t)*1. if w else 0)); F=(cx+8,cy+9); tool=('ladle',t)
    elif job=='cards': u=c8(0,0,1,1.6,1,0,0,0) if w else 0; N=(cx+8,cy+6-u); F=(cx+9,cy+8); tool=('cards',int(k))
    elif job=='wipe': t=math.sin(k/8*6.283)*2.4 if w else 0; N=(cx+7+t,cy+6); F=(cx+6,cy+9); tool=('rag',t)
    elif job=='jump': p['jump']=c8(0,1,3.4,5,5,3.2,1,0) if w else 0
    elif job=='carry': N=(cx+5,cy+4); F=(cx+6,cy+8)
    if 37<=fr<=40: q=(fr-37)/4*6.283; N=(cx+6+math.sin(q)*1.8,cy-7.5-abs(math.cos(q))*.8); tool=None if job not in('carry','pole') else tool
    if p['sit'] and job in('drink','read','cards'): pass
    elif p['sit']: N,F=(cx+7,cy+8),(cx+6,cy+9); tool=None
    p['N'],p['F'],p['tool']=N,F,tool; p['nod']={41:1.1,42:2.4,43:1.2}.get(fr,0); p['up']=1.2 if p['look'] and fr<41 else 0; return p
def bend(a,b,L,q=1):   # the elbow or knee between two joints
    dx,dy=b[0]-a[0],b[1]-a[1]; d=math.hypot(dx,dy) or 1e-3; h=math.sqrt(max(0,(L/2)**2-(d/2)**2)); return ((a[0]+b[0])/2-dy/d*h*q,(a[1]+b[1])/2+dx/d*h*q)
def legs(f,p,m,r=(3,2.4,1.7),L=15,boot='leather',far='basalt',q=-1,w=2.2,claws=0):
    for n,z,o in (('fF',2,-1),('fN',12,1)):
        h=(p['hip'][0]+o*w*.6,p['hip'][1]); t=p[n]; k=bend(h,t,L,q); f.limb([h,k,t],r,z,m,tone=-.7 if o<0 else 0)
        if claws: [f.limb([t,(t[0]+3.5+c*.3,t[1]+c*.9)],(1.3,.5),z+2,'bone',.2,tone=-.7 if o<0 else 0) for c in (-1,0,1)]
        elif boot: f.limb([(t[0]-1,t[1]-.8),(t[0]+3.2,t[1]-.2)],(2.1,1.5),z+2,boot,.3,tone=-.7 if o<0 else 0)
def armN(f,p,m,r=(2.6,2.1,1.5),L=15,hand='rock',hr=1.9,q=1,sx=0): s=(p['chest'][0]+sx,p['chest'][1]+2); e=bend(s,p['N'],L,q); f.limb([s,e,p['N']],r,22,m); f.lump(*p['N'],hr,hr*.9,25,hand,.7)
def armF(f,p,m,r=(2.4,2.,1.4),L=15,hand='rock',hr=1.7,q=1): s=(p['chest'][0]+1.4,p['chest'][1]+2.4); e=bend(s,p['F'],L,q); f.limb([s,e,p['F']],r,0,m,tone=-.8); f.lump(*p['F'],hr,hr*.9,1,hand,.7,tone=-.8)
def tools(f,p):
    if not p['tool']: return
    k,v=p['tool']; x,y=p['N']
    if k=='broom': q=(p['X']+11+v*1.6,p['Y']-5); f.limb([(x-2,y-7),(x,y),q],(.9,.9,.9),20,'wood',.1); [f.limb([q,(q[0]+c*1.3-v*.3,p['Y'])],(1.1,.7),21,'brown',.5) for c in (-2,-1,0,1,2)]
    if k=='blade': f.limb([(x-math.cos(v)*3,y-math.sin(v)*3),(x,y)],(1.1,1.1),20,'leather',.2); f.limb([(x+math.cos(v)*2,y+math.sin(v)*2),(x+math.cos(v)*17,y+math.sin(v)*17)],(1.7,.8),19,'iron',.5,.5)
    if k=='pole': f.limb([(x-1,p['Y']-1+min(0,v)),(x+1,y-14)],(.9,.8),20,'wood',.2)
    if k=='book': f.plate([(x-3,y-1),(x+1,y-5),(x+7,y-6),(x+4,y-1),(x-1,y+2)],24,'leather',1.); f.plate([(x-2,y-2),(x+1,y-5.6),(x+6.4,y-6.4),(x+4,y-2)],25,'paper',2.4+(.6 if 2<=p['i']<4 and p['work'] else 0)); [f.limb([(x+.6+c,y-3.2-c*.3),(x+3+c*.6,y-4-c*.3)],(.35,.3),27,'wool',0,tone=-1) for c in (0,1.6)]
    if k in('hammer','forge'): b=k=='forge'; L=12 if b else 9; h=(x+math.cos(v)*L,y+math.sin(v)*L); f.limb([(x-math.cos(v)*3,y-math.sin(v)*3),h],(1.1,1.1),20,'wood',.2); n=(-math.sin(v),math.cos(v)); w=4.6 if b else 2.8; f.limb([(h[0]-n[0]*w,h[1]-n[1]*w),(h[0]+n[0]*w,h[1]+n[1]*w)],(3.1 if b else 1.8,)*2,23,'iron',.4)
    if k=='net': fx,fy=p['F']; [f.limb([(x-1+c*2,y+1),(x+c*2+(c%2)*2-1,p['Y']-5),(x+c*2+1,p['Y']-1)],(.4,.4,.4),18,'wool',.6,tone=1.) for c in range(5)]; [f.limb([(x-1,y+r),(x+8,y+r+1)],(.35,.35),18,'wool',.6,tone=1) for r in (5,9,13)]
    if k=='mug': f.limb([(x+2,y-2.6),(x+2,y+1.6)],(2.3,2.2),24,'wood',.2); f.limb([(x+.2,y-3),(x+3.8,y-3)],(.9,.9),26,'paper',.5)
    if k=='ladle': f.limb([(x-1,y-5),(x+3,y+8)],(.8,.8),20,'wood',.1); f.lump(x+3.4,y+9,2.2,1.6,22,'iron')
    if k=='cards': [f.plate([(x+c*2-1,y-1),(x+c*2.7,y-6),(x+c*2.7+2.8,y-5.6),(x+c*2+1.8,y-.6)],24+c,'paper',1.5) for c in (0,1,2)]
    if k=='rag': f.limb([(x-2,y+1),(x+3,y+2)],(1.6,1.2),24,'paper',1.)
K={}
def folk(name,job,**kw):
    def d(fn): K[name]=(fn,job,kw); return fn
    return d
# ================================================================ the creatures. None of them has a name in any book
@folk('smith','forge',hip=14,tall=14,lean=2.4)
def ann(f,p):   # a woman of broken stone, hot inside; hair of basalt columns; a leather apron, burnt
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'rock',(4.4,3.8,3.2),15,'basalt',w=3.4); armF(f,p,'basalt',(3.6,3.2,2.8),17,'basalt',2.9)
    f.lump(h[0],h[1]-1,7.4,5.4,8,'rock',.7); f.limb([(h[0]+.4,h[1]-3),(cx,cy+3)],(6.2,7.2),9,'rock',.9); f.lump(cx-1,cy+1,8.6,6,10,'rock',.8); f.lump(cx+3,cy+5,4.6,3.8,12,'rock',.6,tone=.3); f.lump(cx-5,cy-1,4.2,3.6,13,'basalt',.9)
    f.limb([(cx+3,cy+6),(h[0]+4,h[1]+2),(h[0]+4,h[1]+8)],(4.8,5.6,5.2),11.5,'leather',.5,.5); f.limb([(cx-3,cy-3),(cx+4,cy+4)],(1.1,1.1),19,'leather',.2)
    x,y=cx+3.4,cy-7+p['nod']-p['up']; f.limb([(cx+1,cy-1),(x,y+3)],(3.2,3),10,'rock',.5); f.lump(x,y,4.8,5.4,14,'rock',.7); f.lump(x+3.4,y+2.6,2.4,1.9,16,'rock',.5,tone=.3); f.lump(x+2.8,y-1.6,2.6,1.1,18,'rock',.4,tone=.6)
    for i,(a,l) in enumerate(((-2.7,8),(-2.95,11),(-3.2,12),(-3.45,10),(-3.75,7))): f.limb([(x-1.5,y-2+i*.7),(x-1.5+math.cos(a)*l,y-2+i*.9+math.sin(a)*l*.7+i*1.1)],(2,1.3),15-i*.5,'basalt',.5)
    armN(f,p,'rock',(4,3.6,3.2),17,'rock',3.2,sx=-1); tools(f,p); hot=(255,150,64); f.glow([(cx-3,cy+1),(cx-1,cy+4),(cx-3,cy+8)],hot); f.glow([(cx-1,cy+4),(cx+2,cy+3)],hot,.8); f.glow([(x-1,y+1),(x+1,y+4)],hot,.9); f.glow([(p['N'][0]-4,p['N'][1]-4),(p['N'][0]-2,p['N'][1]-1)],hot,.9); f.eye(x+3,y-.2,'#ffb060')
@folk('cook','stir',hip=9,tall=12,lean=1.)
def tuff(f,p):   # a fat mushroom: gills under the cap, a skirt of flesh, an apron full of soup
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'flesh',(4,3.4,2.8),11,None,w=4); [f.lump(p[n][0]+.6,p[n][1]-.6,3.4,1.9,z,'flesh',.5,tone=o) for n,z,o in (('fF',4,-.8),('fN',14,0))]; armF(f,p,'flesh',(2.4,2.2,1.8),13,'flesh',1.9)
    b=p['br']; f.lump(h[0]+.6,h[1]-4,11+b*.5,9.4,8,'flesh',.35); f.limb([(h[0],h[1]-9),(cx+1,cy-1)],(8,5.4),9,'flesh',.4); [f.limb([(cx-6+i*2.6,cy+1),(cx-7.4+i*3.2,cy+6+(i%2)*1.6)],(1.5,.9),17,'paper',.5) for i in range(6)]
    f.plate([(h[0]-1,h[1]-7),(h[0]+9,h[1]-8),(h[0]+10.6,h[1]-1),(h[0]+8,h[1]+5),(h[0]+1,h[1]+4)],19,'paper',.7); f.lump(h[0]+5,h[1]-2,1.6,1.2,21,'rust',.9); f.lump(h[0]+7.4,h[1]+1.6,1,.8,21,'rust',.9)
    x,y=cx+1.4,cy-7+p['nod']-p['up']; f.limb([(cx+.6,cy),(x,y+2)],(4.8,4.4),10,'flesh',.4); [f.limb([(x+i*1.9,y-1),(x+i*2.5,y-3.4)],(.7,.7),12,'cap',.2,tone=-1.4) for i in range(-4,5)]; f.lump(x-.6,y-6,13.4,6.4,13,'cap',.4,ang=-.08+.02*b); f.lump(x-3,y-9.4,6.6,3.6,15.6,'cap',.4,tone=.4); f.limb([(x-13,y-3.4),(x-2,y-1.4),(x+12,y-3.6)],(1.2,1.4,1.1),17,'flesh',.7)
    f.lump(x+3.6,y+3.8,2.2,1.4,15,'flesh',.5,tone=.4); armN(f,p,'flesh',(2.8,2.4,2.),13,'flesh',2.1); tools(f,p); f.eye(x+2.4,y+1,'#1a0e0a',1); f.eye(x+4.6,y+1.2,'#1a0e0a',1)
@folk('keeper','wipe',hip=11,tall=15,lean=1.6)
def brine(f,p):   # surprise: an old coat with a jar of sea water for a head, and something pale and long lives in it
    cx,cy=p['chest']; h=p['hip']; armF(f,p,'coat',(2.8,2.4,2),15,'wet',1.5); f.limb([(h[0]-1,p['Y']-2),(h[0],h[1]-2),(cx,cy+3)],(7.4,6.6,6.4),8,'coat',.8); [f.limb([(h[0]-6+i*3,h[1]-1),(h[0]-7+i*3.4,p['Y']-(i%2))],(1.7,1.2),15,'coat',.8,tone=-.3+(i%2)*.4) for i in range(5)]
    [f.limb([(h[0]-3+i*3.4,p['Y']-2),(h[0]-4+i*4.4+p['sw']*(i-1)*2,p['Y'])],(1.3,.6),6,'wet',.5) for i in range(4)]; f.lump(cx-1,cy+1.4,7.6,4.4,11,'coat',.6,tone=.3); [f.lump(cx+4.4,cy+5+i*4,.8,.8,18,'brass',.1,tone=1) for i in range(3)]; f.limb([(cx-5,cy-1),(cx+1,cy+1.6),(cx+5,cy-1)],(1.7,2,1.5),18,'rust',.6)
    x,y=cx+1,cy-9.4+p['nod']-p['up']; f.limb([(x-4.6,y+7),(x+4.6,y+7)],(1.5,1.5),15,'brass',.2); f.plate([(x-6.4,y-6),(x-5,y-7.6),(x+5,y-7.6),(x+6.4,y-6),(x+6.6,y+6),(x-6.6,y+6)],12,'water',.9); f.limb([(x-4.8,y-8.4),(x+4.8,y-8.4)],(1.6,1.6),15,'iron',.2)
    a=p['fr']*1.5708; W=[(x+math.sin(a+i*.9)*3.1,y+4-i*1.7) for i in range(6)]; f.limb(W,(.9,1.4,1.7,1.6,1.3,1.8),16,'flesh',.4,.6,tone=.6); f.limb([(x-5,y-5),(x-5,y+3)],(.5,.5),21,'paper',.1,tone=1.4); f.limb([(x+5.4,y-4),(x+5.4,y+4)],(.4,.4),21,'water',.1,tone=1); armN(f,p,'coat',(3,2.6,2.2),15,'wet',1.6); tools(f,p); f.eye(W[-1][0]+.6,W[-1][1],'#1a1210',1)
@folk('hunta','drink',hip=11,tall=13,lean=2.6)
def shell(f,p):   # carries its own ribs outside, like armour; the head sits low between the shoulders, two feelers
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'brown',(3.6,2.8,2),13,None,claws=1); armF(f,p,'brown',(2.6,2.2,1.6),15,'bone',1.7); f.limb([(h[0],h[1]),(cx,cy+3)],(5.6,6.6),8,'brown',.7); [f.limb([(cx-7,cy-3+i*4.4),(cx+1,cy-1.6+i*4.2),(cx+6,cy+2.4+i*3.4)],(1.6,1.9,1.),15+i*.2,'bone',.5,tone=-.5) for i in range(4)]
    f.lump(cx-3.4,cy-2.4,7,5.4,12,'bone',.8,tone=-.6,ang=-.4); [f.limb([(cx-6-i*.6,cy-4+i*4),(cx-10-i*.4,cy-8+i*4.6)],(1.4,.5),13,'bone',.3) for i in range(3)]; x,y=cx+5.4,cy-1.6+p['nod']-p['up']; f.lump(x,y,4.2,3.6,16,'basalt',.6); f.lump(x+3,y+1.4,2,1.4,17,'bone',.4,tone=-.2); [f.limb([(x+1,y-2.6),(x+3+q,y-7-q),(x+7+q,y-8+q*2+p['br'])],(.7,.5,.4),18,'basalt',.2,tone=1) for q in (0,2)]
    f.limb([(h[0]-5,h[1]-1),(h[0]+5,h[1])],(1.5,1.5),17,'leather',.3); armN(f,p,'brown',(3,2.5,1.8),15,'bone',1.9); tools(f,p); f.eye(x+2,y-.6,'#b8904c')
@folk('huntb','drink',hip=17,tall=14,lean=1.4)
def root(f,p):   # tall and thin like a root that walked away, a hood of moth wings
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'wood',(2.4,1.8,1.2),19,None,w=1.6); [f.limb([p[n],(p[n][0]+3.6+c,p[n][1]+.6)],(1.1,.4),z,'wood',.6,tone=o) for n,z,o in (('fF',3,-.8),('fN',13,0)) for c in (-1.4,1)]; armF(f,p,'wood',(1.7,1.4,1.),17,'wood',1.2); f.limb([(h[0],h[1]),(cx,cy+2)],(3.4,3.6),8,'wood',.8)
    f.limb([(cx-1,cy+1),(cx-4,h[1]-3),(cx-5-p['sw'],h[1]+7)],(5.4,5,3),7,'dusk',.9,.6); f.limb([(cx,cy),(cx+1,h[1]-4),(cx+.6,h[1]+3)],(4.8,4.2,3.2),12,'dusk',.8,.5); x,y=cx+2.4,cy-6+p['nod']-p['up']; f.lump(x-.6,y,5,5.6,13,'dusk',.7,ang=.2); f.lump(x+2,y+.8,3.2,4,16,'basalt',.3,tone=-1.3); [f.limb([(x-1,y-4),(x-4-q*2,y-10-q),(x-9-q*3,y-12+q*3+p['br'])],(1.6,1.3,.5),12-q,'dusk',.8,.4,tone=.5) for q in (0,1)]
    [f.limb([(x+3,y+3+q),(x+6,y+5+q*1.6)],(.6,.4),18,'bone',.1) for q in (0,1)]; armN(f,p,'wood',(1.9,1.5,1.1),17,'wood',1.4); tools(f,p); f.eye(x+3,y,'#9aa878'); f.eye(x+1.4,y+1.4,'#9aa878')
@folk('huntc','cards',hip=10,tall=9,lean=1.)
def neck(f,p):   # a barrel of a body in a coat, and a long wet neck that looks round corners
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'coat',(3.4,2.8,2.2),12); armF(f,p,'coat',(2.4,2,1.6),14,'wet',1.6); f.limb([(h[0],h[1]+1),(cx,cy+3)],(6.4,6.8),8,'coat',.7); f.limb([(cx-6,cy+1),(cx,cy+3.4),(cx+6,cy+1)],(2,2.4,1.8),16,'moss',1.1); s=math.sin(p['fr']*1.57)*.8; x,y=cx+5+s,cy-14+p['nod']*1.6-p['up']
    f.limb([(cx,cy+1),(cx-3.4-s,cy-5),(cx+.6,cy-11),(x,y)],(3.4,2.9,2.5,2.8),13,'wet',.4); [f.limb([(cx-4+i*1.2,cy-3-i*3),(cx-7+i*1.4,cy-4-i*3.4)],(.8,.3),12,'wet',.2,tone=.6) for i in range(3)]; f.limb([(x-1,y),(x+6,y+1.4)],(3.2,1.7),15,'wet',.4); f.limb([(x+1,y+2.6),(x+5.4,y+2.8)],(1,.7),14,'wet',.2,tone=-1.4)
    f.lump(x-1,y-3,5.4,1.6,18,'leather',.4); f.limb([(x-1.6,y-4),(x-1.4,y-6.6)],(3,2.4),17,'leather',.4); f.limb([(x-3,y-5),(x-8,y-9),(x-11,y-8)],(.7,.9,.4),19,'rust',.5,tone=.8); armN(f,p,'coat',(2.7,2.2,1.8),14,'wet',1.8); tools(f,p); f.eye(x+2,y-.6,'#d0c060')
@folk('trainer','swing',hip=12,tall=13,lean=1.6)
def four(f,p):   # four arms, one old sword; plates of iron grown into its hide
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'leather',(3.8,3,2.4),14,'iron'); armF(f,p,'leather',(2.8,2.4,1.8),16,'leather',2); f.limb([(h[0],h[1]),(cx,cy+3)],(5.4,6.6),8,'leather',.6); f.limb([(cx-4,cy+7),(cx+2,cy+13),(cx+7,cy+9+p['br'])],(2.2,1.9,1.5),18,'leather',.4); f.lump(cx+1,cy+4,6,5.4,13,'iron',.5,ang=.2); f.lump(cx-5,cy-.6,4.4,3.4,15,'iron',.6); f.limb([(h[0]-5,h[1]),(h[0]+5,h[1])],(1.6,1.6),17,'rust',.6)
    x,y=cx+3,cy-6+p['nod']-p['up']; f.limb([(cx,cy),(x,y+2)],(3.4,3),10,'leather',.4); f.lump(x,y,4.6,4.8,14,'leather',.6); f.lump(x-.4,y-2.4,5.2,3.2,16,'iron',.4); f.limb([(x+1,y-.4),(x+4.8,y-.2)],(1,.9),19,'iron',.2); f.limb([(x+2,y+3),(x+5,y+5),(x+4,y+7)],(1.1,.8,.4),17,'bone',.2); f.limb([(x-3,y-5),(x-5,y-9),(x-3,y-12)],(1.4,1,.4),15,'bone',.3); armN(f,p,'leather',(3.2,2.7,2),16,'leather',2.2,sx=-1); tools(f,p); f.eye(x+3.6,y+1.2,'#c05030')
@folk('lamp','pole',hip=12,tall=9,lean=2.2)
def lantern(f,p):   # small and grey, carries its own light in front of its face on a stalk
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'wool',(2.6,2,1.5),14); armF(f,p,'wool',(2,1.7,1.3),13,'flesh',1.4); f.limb([(h[0]-.6,h[1]+3),(cx,cy+2)],(5.2,4.6),8,'brown',.9); f.limb([(cx-5,cy),(cx,cy+2),(cx+4,cy)],(1.8,2,1.5),16,'rust',.8); f.limb([(cx-4,cy+1),(cx-8,cy+7+p['sw'])],(1.4,.8),7,'rust',.8); x,y=cx+2.6,cy-5+p['nod']-p['up']; f.lump(x,y,4.6,4.2,13,'flesh',.6,tone=-.6); f.limb([(x+1,y+2.4),(x+5,y+2.8)],(1.2,.8),15,'flesh',.4,tone=-1.4)
    [f.limb([(x+2+q*1.4,y+2),(x+2+q*1.4,y+4)],(.4,.2),18,'bone',0) for q in (0,1,2)]; s=(x+7,y-6+p['br']); f.limb([(x-1,y-3.4),(x+1,y-9),(x+5,y-10),s],(1,.8,.6,.5),15,'flesh',.3,tone=-.6); f.lump(*s,1.7,2,18,'brass',.2,tone=2); f.glow([(s[0],s[1]-1),(s[0],s[1]+1)],(255,214,130)); f.glow([(s[0]-1,s[1]),(s[0]+1,s[1])],(255,214,130)); f.lump(x-1.6,y-2.6,4.6,2.2,17,'brown',.6); armN(f,p,'wool',(2.2,1.8,1.4),13,'flesh',1.5); tools(f,p); f.eye(x+3.4,y-.2,'#d8d0b0')
@folk('scholar','read',hip=8,tall=20,lean=2.)
def moth(f,p):   # a long robe with nothing below it, a face of folded paper
    cx,cy=p['chest']; h=p['hip']; armF(f,p,'dusk',(2.4,2.2,1.9),14,'paper',1.2); f.limb([(h[0]-1-p['sw'],p['Y']-1),(h[0],h[1]-4),(cx-.6,cy+8),(cx,cy+2)],(6.6,5.4,4.8,4.6),8,'dusk',.7); [f.limb([(cx-3+i*2.2,cy+8),(h[0]-5+i*3.2-p['sw'],p['Y']-(i%2))],(1.3,1.1),13,'dusk',.7,tone=-.4+(i%2)*.5) for i in range(4)]; f.limb([(cx-4,cy),(cx+.6,cy+3),(cx+4,cy)],(1.7,2,1.5),17,'paper',.6,tone=-.8)
    x,y=cx+2.6,cy-6+p['nod']-p['up']; f.limb([(cx,cy),(x,y+3)],(2.2,2),10,'paper',.3,tone=-1.4); f.lump(x-1,y,4.6,5.6,12,'dusk',.7); f.plate([(x-2,y-5),(x+3,y-4),(x+4.6,y),(x+3,y+5),(x-.6,y+6.4),(x-2.4,y+1)],16,'paper',1.2); f.plate([(x+.6,y-4.6),(x+3,y-4),(x+4.6,y),(x+3,y+5),(x+.8,y+1)],17,'paper',.1); [f.limb([(x-1,y-4),(x-3-q*3,y-11-q),(x-8-q*4,y-13+q*4+p['br'])],(.7,1.5,.5),15,'paper',.9,.4,tone=-.9) for q in (0,1)]; armN(f,p,'dusk',(2.6,2.4,2.1),14,'paper',1.3); tools(f,p); f.eye(x+1.8,y,'#140e10',1)
@folk('mender','hammer',hip=9,tall=11,lean=2.4)
def digger(f,p):   # wide hands made for digging, a nose like a flower, wool all over
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'brown',(3.4,2.8,2),11,None,claws=1); armF(f,p,'brown',(2.8,2.6,2),13,'flesh',2.4); f.limb([(h[0],h[1]),(cx,cy+3)],(7,6.8),8,'brown',1.2); f.limb([(cx-4,cy+3),(h[0]-1,h[1]-1),(h[0]+4,h[1]+3)],(3.4,5.4,4.6),12,'leather',.5,.5); f.limb([(cx-3,cy-1),(h[0]-1,h[1]-2)],(1.1,1.1),18,'leather',.2); x,y=cx+4,cy-3.6+p['nod']-p['up']; f.limb([(cx,cy+1),(x,y)],(5.4,4.6),11,'brown',1.1); f.limb([(x,y),(x+5,y+1.6)],(3.8,2),13,'brown',.8)
    [f.limb([(x+6,y+1.8),(x+6+math.cos(a)*3.2,y+1.8+math.sin(a)*3.2)],(1.,.5),18,'cap',.2,tone=1.4) for a in np.linspace(0,6.283,8)[:-1]+math.sin(p['fr']*1.5708)*.22]; [f.limb([(p['F'][0],p['F'][1]),(p['F'][0]+3,p['F'][1]+q)],(.8,.3),3,'bone',.1) for q in (-1.5,1)]; f.lump(x-2,y-4,4.4,2.2,17,'wool',.8); armN(f,p,'brown',(3.2,2.8,2.2),13,'flesh',2.7); [f.limb([p['N'],(p['N'][0]+2.6,p['N'][1]+q)],(.8,.3),27,'bone',.1) for q in (-2,0,2)]; tools(f,p); f.eye(x+2,y-1.2,'#0e0808',1)
@folk('carrier','carry',hip=8,tall=11,lean=4.4)
def snail(f,p):   # one wide foot, and a house of sacks and pots tied on its back
    cx,cy=p['chest']; h=p['hip']; w=math.sin(p['ph']*2)*1.4 if p['walk'] else p['br']*.5; f.limb([(h[0]-11-w,p['Y']-1),(h[0]-3,p['Y']-2.6),(h[0]+8+w,p['Y']-1.4)],(1.2,3.4,2.2),9,'wet',.5,tone=-.2); f.limb([(h[0]-2,h[1]+4),(cx-1,cy+4),(cx+2,cy-1)],(5,4.4,3.4),10,'wet',.5); armF(f,p,'wet',(1.8,1.5,1.1),12,'wet',1.3)
    f.lump(cx-8,cy+2,9,8.6,12,'sand',.7); f.lump(cx-7,cy-7,6.6,5.2,11,'moss',.9); f.lump(cx-12.6,cy+8,4.2,4.4,14,'rust',.6); f.limb([(cx-14,cy-2),(cx-5,cy-1),(cx+2,cy+4)],(.8,.8,.8),22,'wool',.3,tone=1); f.limb([(cx-9,cy-10),(cx-8,cy+10)],(.8,.8),22,'wool',.3,tone=1); f.limb([(cx-3,cy-11),(cx-3,cy-14)],(2.2,1.6),13,'iron',.3); f.limb([(cx-15,cy-8),(cx-1,cy-13)],(.9,.9),10,'wood',.2)
    x,y=cx+5,cy-5+p['nod']-p['up']; f.limb([(cx+2,cy),(x,y)],(3.2,2.8),14,'wet',.4); f.lump(x+1,y,3.8,3,15,'wet',.4); [f.limb([(x+1+q,y-2),(x+2.4+q*2,y-6.4-q+p['br'])],(.8,.7),16,'wet',.2,tone=.5) for q in (0,1.6)]; f.lump(x-.6,y-2.2,3.6,1.5,18,'moss',.7); armN(f,p,'wet',(2,1.7,1.3),12,'wet',1.5); [f.eye(x+2.4+q*2,y-6.6-q+p['br'],'#e0d8a0') for q in (0,1.6)]
@folk('netter','knit',hip=13,tall=11,lean=1.8)
def spinner(f,p):   # thin legs like a harvestman, six of them under a skirt; ties nets
    cx,cy=p['chest']; h=p['hip']
    for i in range(6): a=(-1.25+i*.5); o=math.sin(p['ph']+i*2.1)*1.6 if p['walk'] else 0; k=(h[0]+math.sin(a)*11+o*.5,h[1]-3+abs(i-2.5)*.6); f.limb([(h[0]+math.sin(a)*2,h[1]),k,(h[0]+math.sin(a)*14+o,p['Y']-max(0,o)*.8)],(1.4,1.,.5),4+(i%2)*9,'basalt',.3,tone=-.7 if i%2==0 else .3)
    armF(f,p,'coat',(2,1.7,1.2),14,'basalt',1.3); f.lump(h[0]-2,h[1]-1,6.4,5,9,'coat',.7); f.limb([(h[0]-.6,h[1]-2),(cx,cy+2)],(4.4,4.6),10,'coat',.8); f.limb([(cx-4,cy),(cx,cy+2),(cx+4,cy)],(1.5,1.7,1.3),16,'wool',.8,tone=.4); x,y=cx+2.2,cy-5+p['nod']-p['up']; f.lump(x,y,4.4,4.2,13,'basalt',.5); f.lump(x-.8,y-2.8,5,2.4,16,'wool',.7); [f.limb([(x+3,y+2),(x+4.6+q,y+5)],(.8,.4),16,'basalt',.1,tone=1) for q in (0,1.6)]; armN(f,p,'coat',(2.2,1.8,1.3),14,'basalt',1.5); tools(f,p); [f.eye(x+a,y+b,'#b8b8a0') for a,b in ((3.2,-.6),(1.6,.2),(3.,1.2))]
@folk('sweep','sweep',hip=9,tall=12,lean=2.8)
def mop(f,p):   # hair and moss from top to bottom; nobody knows where its face is
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'brown',(2.8,2.4,1.8),11,'leather'); armF(f,p,'moss',(2.2,1.8,1.3),14,'brown',1.5); f.limb([(h[0],h[1]+1),(cx,cy+2),(cx+2,cy-7+p['nod'])],(6.4,6.6,5.4),8,'moss',1.3); rr=np.random.default_rng(3)
    for i in range(26): a=rr.random(); x0=cx+2-a*2+(rr.random()-.5)*9; y0=cy-9+a*17; f.limb([(x0,y0),(x0+(rr.random()-.5)*2-p['sw'],y0+4),(x0+(rr.random()-.6)*3-p['sw']*2,y0+8+rr.random()*2)],(1.3,1.1,.4),14+rr.random()*4,'moss' if i%4 else 'brown',.5,tone=rr.random()*1.6-.6)
    f.limb([(cx-3,cy-9+p['nod']),(cx+7,cy-7.4+p['nod'])],(1.6,1.3),20,'rust',.5); f.limb([(cx+1,cy-11+p['nod']),(cx+3,cy-9+p['nod'])],(3.6,3.4),19,'rust',.5); armN(f,p,'moss',(2.6,2.1,1.5),14,'brown',1.7); tools(f,p); f.eye(cx+6,cy-4+p['nod'],'#c8b060')
@folk('kid','jump',hip=6,tall=6,lean=.6)
def small(f,p):   # a little one in a coat for somebody much bigger, on three legs
    j=p.get('jump',0); p=dict(p); mv=lambda q:(q[0],q[1]-j); p['hip'],p['chest'],p['N'],p['F']=map(mv,(p['hip'],p['chest'],p['N'],p['F'])); cx,cy=p['chest']; h=p['hip']; Y=p['Y']-j
    [f.limb([(h[0]+q*2.4,h[1]+2),(h[0]+q*3.4+math.sin(p['ph']+q*2)*2*(1 if p['walk'] else 0),Y-1+(1.2 if j else 0))],(1.2,.9),6+q,'basalt',.3) for q in (-1,0,1)]; f.limb([(h[0],h[1]+3),(cx,cy+1)],(5,4),8,'brown',.7); [f.limb([(cx-4+i*2.6,cy+2),(h[0]-5+i*3,h[1]+4)],(1.2,1),13,'brown',.6,tone=(i%2)*.5-.2) for i in range(4)]; up=-5 if j>1 else 3; [f.limb([(cx+q*3,cy+1),(cx+q*7,cy+up)],(1.9,1.8),12,'brown',.6) for q in (-1,1)]
    x,y=cx+1,cy-4+p['nod']-p['up']; f.lump(x,y,4,3.8,14,'sand',.6); f.lump(x-.6,y-2.6,3.8,1.8,16,'moss',.8); f.limb([(x-1,y-4),(x-1.6,y-8)],(.6,.4),16,'moss',.2); f.lump(x-1.8,y-8.6,1.2,1.2,17,'moss',.6,tone=1); f.eye(x+1.4,y,'#120c0a',1); f.eye(x+3.2,y+.2,'#120c0a',1)
@folk('hood','none',hip=12,tall=9,lean=3.)
def hooded(f,p):   # somebody in a dark cloak who does not want to be seen
    cx,cy=p['chest']; h=p['hip']; legs(f,p,'basalt',(2.4,1.9,1.4),14,'basalt'); f.limb([(h[0]-2-p['sw']*1.6,h[1]+6),(h[0]-1,h[1]-2),(cx,cy+2)],(4.6,5.4,4.8),8,'dusk',.9,tone=-1.); [f.limb([(cx-3+i*2,cy+3),(h[0]-5+i*2.6-p['sw']*1.8,h[1]+7+(i%2))],(1.3,.9),13,'dusk',.7,tone=-1.4+(i%2)*.5) for i in range(4)]
    x,y=cx+2.6,cy-5+p['nod']-p['up']; f.lump(x,y,5.2,5.2,14,'dusk',.6,tone=-.8,ang=.2); f.lump(x+2.4,y+.8,3,3.6,17,'basalt',.2,tone=-2); f.limb([(x-3,y-3),(x-7,y+1)],(2.2,.7),13,'dusk',.6,tone=-1); f.lump(cx-5,cy+4,3.8,4.4,12,'sand',.6,tone=-1); armN(f,p,'dusk',(2.2,1.8,1.4),13,'basalt',1.3); f.eye(x+3,y+.4,'#8a8468')
def pal(a,c):   # few colours, but the right ones; number 0 is see-through
    al=a[...,3]>127; px=np.clip(a[al][:,:3],0,255).astype('uint8'); q=Image.fromarray(px[None]).quantize(c,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE); ix=np.array(q)[0]+1; o=np.zeros(al.shape,'uint8'); o[al]=ix; im=Image.fromarray(o,'P'); im.putpalette([0,0,0]+q.getpalette()[:c*3]); return im
def pip(fr):   # 64 x 64, feet at (32,57): fr 0 quiet, 1 shouting
    f=Fig(); global FH,YY,XX; X=32
    f.lump(X,54,6.4,5,8,'rock',.7); [f.limb([(X+q*5,53),(X+q*8.4,50+(-4 if fr else 1))],(1.6,1.3),10,'rock',.5) for q in (-1,1)]; [f.lump(X+q*2.8,57.6,2.2,1.4,12,'basalt',.5) for q in (-1,1)]
    f.lump(X,40,14.6,11.4,14,'iron',.12); f.limb([(X-14.4,46),(X,48.6),(X+14.4,46)],(1.7,2,1.7),24,'brass',.3); f.limb([(X,29),(X+1,38),(X+1,49)],(1.6,1.7,1.4),27,'brass',.3); [f.lump(X+q*7,46.4,.9,.9,28,'iron',0,tone=1.4) for q in (-1.3,-.7,.7,1.3)]
    [f.limb([(X+q*12,40),(X+q*19,37),(X+q*23.6,29),(X+q*21.6,20)],(3.4,3,2.2,.6),18,'bone',.35) for q in (-1,1)]; [f.limb([(X+q*11.4,42),(X+q*12.6,37)],(2.2,2.2),22,'leather',.3) for q in (-1,1)]
    f.limb([(X,30),(X-3,20),(X-11,12),(X-20,11)],(1.2,2.2,2,.5),12,'rust',.9,.5); f.limb([(X-10,34),(X-5,38),(X-7,43)],(.35,.35,.3),30,'basalt',.1); f.limb([(X+6,33),(X+9,36)],(.35,.3),30,'basalt',.1); f.limb([(X-5,51),(X+5,51)],(1.2,1.2),14,'basalt',.2,tone=-1.4); fr and f.limb([(X-1.6,54.6),(X+1.6,54.6)],(1.1,1.1),16,'basalt',.1,tone=-2); return f
if __name__=='__main__':
    OUT={}; META={}; prev=[]
    for n,(fn,job,kw) in K.items():
        S=np.zeros((FH,FW*NF,4)); Ee=np.zeros((FH,FW*NF,4)); ey=[]
        for fr in range(NF): f=Fig(); fn(f,pose(fr,job,**kw)); o,e=f.render(); S[:,fr*FW:(fr+1)*FW]=o; Ee[:,fr*FW:(fr+1)*FW]=e; ey.append(f.eyes)
        for k,a,c in ((n,S,48),(n+'_e',Ee,12)):
            if a[...,3].max()==0: continue
            im=pal(a,c); b=io.BytesIO(); im.save(b,'PNG',optimize=True,transparency=0); OUT[k]=base64.b64encode(b.getvalue()).decode()
        META[n]=ey; prev.append((n,S,ey)); print(n,len(OUT[n])//1024,'KB')
    FH=64; YY,XX=np.mgrid[0:FH,0:FW]+.5; S=np.concatenate([pip(k).render()[0] for k in (0,1)],1); b=io.BytesIO(); pal(S,56).save(b,'PNG',optimize=True,transparency=0); OUT['pip']=base64.b64encode(b.getvalue()).decode(); Image.fromarray(S.astype('uint8'),'RGBA').resize((1024,512),0).save('/tmp/pip.png'); FH=60
    if len(sys.argv)>1: open(sys.argv[1],'w').write("// © 2026 Isaac Flake. All Rights Reserved.\n// v4folkpics (this site): the people of the town, made by previews/tools/folk6.py. Do not change it here.\n(function (RW) { RW.v4folkPics = "+json.dumps({'img':OUT,'eyes':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n")
    if len(sys.argv)>2:
        o=Image.new('RGB',(64*7*4,60*2*4+8),(52,42,34)); 
        for i,(n,S,ey) in enumerate(prev):
            fr=0 if i!=0 else 0; a=S[:,fr*FW:(fr+1)*FW].copy()
            for x,y,c,w in ey[fr]: a[int(y),int(x)]=(*[int(c[j:j+2],16) for j in (1,3,5)],255)
            im=Image.fromarray(np.clip(a,0,255).astype('uint8'),'RGBA').resize((256,240),0); o.paste(im,((i%7)*256,(i//7)*244),im)
        o.save(sys.argv[2])
