# © 2026 Isaac Flake. All Rights Reserved.
# sketch of the beast wagon: round shapes as rows of balls, lit from the top left, then put into a few flat colours (pixels as fine as the hero's)
import numpy as np, math, sys
from PIL import Image
W,H=760,330; rng=np.random.default_rng(4)
hexs=lambda s:[tuple(int(h[i:i+2],16) for i in (1,3,5)) for h in s.split()]
RAMP=dict(
 hide=hexs('#0a1418 #12242a #1c363c #2a4c50 #3d6666 #5a8580 #86a99c'), belly=hexs('#1c2a2a #2e4442 #48625a #6a8574 #92a88e #b8c8a8 #dce4c4'),
 copper=hexs('#0c1f1c #173a34 #25584c #3a7a66 #5a9c80 #86bf9c #c0e4c0'), gold=hexs('#2c1a08 #5a3610 #8c5c1c #c08a30 #e6b850 #ffe08c #fff6c8'),
 fin=hexs('#0c1c26 #14323e #1f4c58 #2f6c74 #4a9090 #74b4a8 #a8d8c4'), wood=hexs('#140c08 #2a1a10 #442c1a #624226 #845c36 #a87c4c #cca06a'),
 iron=hexs('#0a0d10 #181e23 #2a333a #414d55 #5e6c74 #84939a #b4c2c6'), rust=hexs('#1c0c06 #3a1a0c #5c2c14 #82421e #a85e2c #c88044 #e6a868'),
 glass=hexs('#0c2a2c #164a4a #246e68 #3c968a #68beaa #a4e2cc #e8fff0'), rope=hexs('#1c1610 #3a2e20 #5c4a34 #80694a #a48a64 #c8ae84 #e8d4ac'),
 kelp=hexs('#0a1c10 #14341c #20502a #34703a #528f4c #7cb064 #b0d088'), rock=hexs('#15161a #26282d #3a3c42 #54565c #72747a #96989c #c0c2c4'), cloth=hexs('#1c0608 #3c0e12 #621a1c #8a2a28 #b04438 #d06a50 #eca080'), bone=hexs('#2a261e #4c4636 #746c54 #9c9276 #c0b698 #dcd4b8 #f4f0dc'))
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
        v=1.75+l*2.95+rim*.9+s.add+(N3-.5)*1.3+(N7-.5)*.9+BY*.55; out=bg.copy(); m=s.m>=0; ed=np.zeros((H,W),bool); dk=np.zeros((H,W),bool)
        for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)):
            o=np.roll(s.o,(dy,dx),(0,1)); mm=np.roll(m,(dy,dx),(0,1)); zz=np.roll(s.z,(dy,dx),(0,1)); ed|=m&~mm; dk|=m&mm&(o!=s.o)&(zz>s.z+2.5)
        idx=np.clip(np.round(v),0,6).astype(int); 
        for i,p in enumerate(PAL):
            q=m&(s.m==i); out[q]=np.array(p,float)[idx[q]]
        out[ed]*=.28; out[dk]*=.42; 
        y,x=np.mgrid[0:H,0:W]
        for (gx,gy,r,c,k) in s.glow: d=np.hypot(x-gx,y-gy)/r; a=np.clip(1-d,0,1)**2*k; a=np.round(a*9)/9; out+=np.array(c)[None,None]*a[...,None]*(.35+out/255*.9)
        return np.clip(out,0,255)
def sea():
    y,x=np.mgrid[0:H,0:W]; C=np.array(hexs('#02080c #040f15 #07181f #0b232c #10313b #17424c #21565e'),float); v=4.6-y/H*3.6+(N20-.5)*1.6+BY*.9
    for a,w,k in ((150,40,1.0),(330,26,.7),(560,54,1.1)): u=(x-a+y*.42)/w; v+=k*np.clip(1-abs(u),0,1)*np.clip(1-y/H*1.1,0,1)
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
def horse(s,ox,oy,z,kind,ph=0.,sc=1.0):
    A=lambda x,y:(ox+x*sc,oy+y*sc); st=kind=='statue'; body='copper' if st else 'hide'; fin='copper' if st else 'fin'
    sca=lambda u,L:(-.7 if (int(L/3.2)%2 and u>.35) else 0)+(.2 if u<.35 else 0) if not st else (-1.6 if int(L/19)%1==0 and (L%19)<1.2 else 0)
    w=lambda a:math.sin(ph+a)
    # body into the tail
    s.tube([A(112,4),A(84,-2),A(48,0),A(14,6+2*w(1)),A(-24,12+5*w(.4)),A(-62,6+8*w(0)),A(-98,-6+10*w(-.6))],[r*sc for r in (17,24,23,20,14,8.5,4)],z,body,sca)
    if not st: s.tube([A(108,13),A(84,13),A(48,14),A(14,17+2*w(1)),A(-22,18+5*w(.4))],[r*sc for r in (9,13,13,11,6)],z+13*sc,'belly',lambda u,L:-1.2+(-.6 if int(L/4)%2 else 0),new=False)
    # tail fin: two great webs with ribs
    tx,ty=-98,-6+10*w(-.6)
    for up in (-1,1):
        tip=(tx-58,ty+up*(40 if up<0 else 30)); 
        P=[A(tx+4,ty),A(tx-14,ty+up*17),A(*tip),A(tx-44,ty+up*14),A(tx-32,ty+up*2)]; s.poly(P,z-3,fin,lambda x,y,up=up:(-.2+(-1.3 if int(math.degrees(math.atan2(y-A(tx,ty)[1],x-A(tx,ty)[0])))%9<3 else .5)+.018*math.hypot(x-A(tx,ty)[0],y-A(tx,ty)[1])))
    # back fin, torn
    P=[A(70,-20),A(52,-44),A(40,-34),A(30,-46),A(16,-30),A(4,-34),A(-10,-8)]; s.poly(P,z-2,fin,lambda x,y:(-1.0 if (x+y//3)%7<2 else .3)+(y-A(0,-40)[1])*-.012)
    # legs: hooves with fins, swimming
    for (hx,hy,kx,ky,fx,fy,dz) in ((100,14,122,34+3*w(2),108,56+4*w(2),14),(92,14,96,40+3*w(3.4),70,54+5*w(3.4),-12)):
        s.tube([A(hx,hy),A((hx+kx)/2+3,(hy+ky)/2),A(kx,ky)],[r*sc for r in (12,9,6)],z+dz,body); s.tube([A(kx,ky),A((kx+fx)/2+1,(ky+fy)/2),A(fx,fy)],[r*sc for r in (5.6,3.8,3.8)],z+dz,body,new=False); s.tube([A(fx,fy),A(fx-4,fy+5)],[4.6*sc,6*sc],z+dz+1,'iron' if not st else 'copper')
        s.poly([A(fx+1,fy-10),A(fx-22,fy-4),A(fx-15,fy+2),A(fx-24,fy+8),A(fx-3,fy+4)],z+dz-1,fin,lambda x,y:-.9 if (y+x//4)%4==0 else .2)
    # neck, head
    s.tube([A(104,-4),A(124,-26),A(136,-48),A(142,-64)],[r*sc for r in (22,17.5,13.5,11)],z+2,body,lambda u,L:.15); s.tube([A(139,-67),A(150,-64),A(163,-55),A(174,-45),A(179,-40)],[r*sc for r in (11,11,8.6,7.6,6.8)],z+4,body); s.tube([A(145,-55),A(154,-51)],[r*sc for r in (9.5,7)],z+3,body,lambda u,L:-.4,new=False); s.k+=1; s.ball(*A(181,-42),z+14,1.5,'iron',-3); s.tube([A(182,-36),A(174,-37),A(168,-41)],[.8]*3,z+14,'iron',lambda u,L:-3)
    for e in (0,7): s.tube([A(137+e,-73),A(136+e,-82),A(139+e,-90)],[3.6*sc,2.8*sc,.7],z+6-e,body)
    # mane: long weed and fins
    for i in range(15):
        u=i/14; bx,by=140-34*u-6*u*u,-76+66*u; l=26+9*math.sin(i*2.1); s.tube([A(bx,by),A(bx-l*.5,by-7+3*w(i*.5)),A(bx-l,by+2+5*w(i*.5+.8))],[3.0*sc,2.2*sc,.6],z+4-(i%3)*3,'copper' if st else ('kelp' if i%3 else 'fin'),lambda u,L:.3)
    # armour: face plate, neck plates, chest, saddle cloth and harness
    arm='gold' if st else 'copper'
    s.tube([A(145,-75),A(157,-69),A(169,-58),A(175,-52)],[4.4*sc,4.2*sc,3.4*sc,2.4*sc],z+11,arm,lambda u,L:.4); s.tube([A(149,-76),A(153,-90)],[2.4*sc,.6],z+10,'gold')
    for i in range(5): u=i/4; bx,by=108+30*u,-16-44*u; s.tube([A(bx-13+4*u,by-8),A(bx-2,by-1),A(bx+10-3*u,by+8)],[4.6*sc,5.4*sc,3.6*sc],z+17-3*u,arm,lambda u2,L:-.2+(1.4 if abs(L%7-3)<.6 else 0))
    s.tube([A(116,-8),A(123,6),A(116,20)],[7*sc,9*sc,6*sc],z+17,arm,lambda u,L:.1)
    s.poly([A(76,-25),A(40,-23),A(34,12),A(44,8),A(50,17),A(58,10),A(66,18),A(78,8)],z+26*sc,'cloth',lambda x,y:(.6 if (x-int(A(34,0)[0]))%14<2 else -.6)+(1.3 if abs(y-A(0,-19)[1])<1.5 else 0))
    s.tube([A(80,-27),A(56,-28),A(34,-23)],[4.4*sc]*3,z+20*sc,arm); s.tube([A(113,-14),A(92,4),A(60,17),A(20,12),A(-18,8)],[1.9]*5,z+28*sc,'rope',lambda u,L:-1 if int(L/2)%2 else .6)
    s.tube([A(179,-40),A(150,-34),A(118,-24),A(70,-26)],[1.0]*4,z+24,'rope',lambda u,L:.6)
    # the lamp that never goes out, on its chest
    lx,ly=A(131,10); s.tube([(lx-3,ly-10),(lx,ly-4)],[1,1],z+30,'iron'); s.rect(lx-4,ly-4,lx+4,ly+7,z+30,'iron',lambda x,y:('gold',3.) if abs(x-lx)<3 and ly-2<y<ly+5 else .5); s.glow.append((lx,ly+1,58*sc,(255,176,80),.62))
    ex,ey=A(155,-61); s.k+=1; s.ball(ex-1,ey,z+20,3.0,'iron',-3); s.ball(ex-.6,ey-.2,z+23,2.0,'gold' if not st else 'glass',2.6); s.ball(ex-.2,ey,z+26,.9,'iron',-4); s.glow.append((ex,ey,13,(255,190,90) if not st else (90,255,210),.6))
    if st:   # the runes that move it
        for (a,b) in ((66,2),(52,-6),(30,10),(8,8),(-18,12),(-44,8),(96,4),(120,-38)): 
            x,y=A(a,b+(2*w(1) if a<20 else 0)); s.k+=1
            for (i,j) in ((0,-3),(0,-2),(0,-1),(0,0),(0,1),(0,2),(1,-2),(2,-1),(1,1),(2,2),(-1,0)): s.ball(x+i,y+j,z+40,.75,'glass',4)
            s.glow.append((x,y,17,(70,255,205),.75))
    else:
        for (a,b) in ((60,16),(20,2),(-6,10),(100,-6),(86,-14),(36,-12)): x,y=A(a,b); s.k+=1; s.ball(x,y,z+25,2.6,'bone',-.6); s.ball(x+.3,y-.2,z+27,1.1,'iron',-3)
def wagon(s,ox,oy):
    A=lambda x,y:(ox+x,oy+y); L=286; zz=40
    board=lambda x,y:( -1.9 if (y-int(oy))%9==0 else 0)+(-1.6 if (x+((y-int(oy))//9)*37)%61==0 else 0)+(.9 if (y-int(oy))%9==1 else 0)+(-1.0 if N7[y%H,x%W]>.72 else 0)
    # glass floats in nets hang along it: they carry it
    for i,x in enumerate((26,74,122,168,214,260)):
        r=13+(i%2)*2; cx,cy=A(x,46); s.k+=1; s.ball(cx,cy,zz-6,r,'glass',.3); s.glow.append((cx,cy,26,(60,190,170),.35))
        for a in range(-3,4):
            for sg in (-1,1): s.tube([(cx+a*4.2-sg*r*.62,cy-r*.78),(cx+a*1.2,cy),(cx+a*4.2+sg*r*.62,cy+r*.78)],[.55]*3,zz+r-6,'rope',lambda u,L:.2) if abs(a)<2 else None
    # the body: long, a little bent up at both ends, iron bands
    bend=lambda x:5*((x-L/2)/(L/2))**2
    s.flat(lambda x,y:(None if not(0<=x-ox<=L and -4-bend(x-ox)<=y-oy<=30-bend(x-ox)*.6-(3 if (x-ox<8 or x-ox>L-8) else 0)) else (('iron',.4+(2.2 if (x-int(ox))%46 in (3,) and (y-int(oy))%8==4 else 0)) if (x-int(ox))%46<6 else ('wood',board(x,y+int(bend(x-ox)))+(1.6 if y-oy<-2-bend(x-ox) else 0)))),(ox,oy-12,ox+L,oy+32),zz,'wood')
    s.flat(lambda x,y:(None if not(-3<=x-ox<=L+3 and -9-bend(x-ox)<=y-oy<=-4-bend(x-ox)) else (1.5 if y-oy<-7.6-bend(x-ox) else (-1 if (x-int(ox))%23==0 else .2))),(ox-3,oy-20,ox+L+3,oy),zz+3,'wood')
    # iron wheels
    for x in (50,236):
        cx,cy=A(x,34); R=27
        for k in range(150): a=k/150*math.tau; s.k+=(k==0); s.ball(cx+R*math.cos(a),cy+R*math.sin(a),zz+14,3.6,'iron' if (k//11)%4 else 'rust',(.9 if k%19==0 else 0))
        for k in range(8): a=k/8*math.tau+.2; s.tube([(cx,cy),(cx+R*math.cos(a),cy+R*math.sin(a))],[2.3,1.7],zz+12,'iron')
        s.k+=1; s.ball(cx,cy,zz+16,6.4,'rust'); s.ball(cx-1,cy-1,zz+22,2.6,'iron',1.5)
    # the secret cargo: an iron box in chains, light in its cracks
    bx0,by0,bx1,by1=104,-66,184,-5
    r=np.random.default_rng(12); cr=set()
    for (x,y,dx) in ((118,-60,.5),(150,-50,-.7),(171,-34,.4),(126,-26,.9),(160,-64,-.3)):
        X,Y=float(x),float(y)
        for i in range(30): cr.add((int(X),int(Y))); X+=dx+r.normal(0,.9); Y+=.9 if i%2 else r.normal(.3,.5); 
    def box(x,y):
        X,Y=int(x-ox),int(y-oy)
        if (X,Y) in cr and bx0+3<X<bx1-3 and by0+4<Y<by1-3: return ('gold',4.)
        if any((X+a,Y+b) in cr for a,b in ((1,0),(-1,0),(0,1))) and bx0+3<X<bx1-3: return ('rust',2.2)
        e=min(X-bx0,bx1-X,Y-by0,by1-Y); 
        if e<6: return ('iron',1.1 if e in (0,5) else (2.4 if (X+Y)%12==0 and e==3 else .1))
        return ('rust' if N7[y,x]>.62 else 'iron',-1.1+(-.9 if (X-bx0)%27==0 else 0))
    s.rect(ox+bx0,oy+by0,ox+bx1,oy+by1,zz-4,'iron',box); s.poly([A(bx0,by0),A(bx0+9,by0-9),A(bx1+9,by0-9),A(bx1,by0)],zz-5,'iron',lambda x,y:1.6); s.poly([A(bx1,by0),A(bx1+9,by0-9),A(bx1+9,by1-7),A(bx1,by1)],zz-5,'iron',lambda x,y:-1.7)
    for (x,y,R) in ((134,-38,70),(160,-30,52),(144,-52,46)): s.glow.append((*A(x,y),R,(255,140,50),.3))
    def chain(P):
        P=[np.array(A(*p)) for p in P]
        for a,b in zip(P,P[1:]):
            n=int(np.linalg.norm(b-a)/4.6); d=(b-a)/max(1,np.linalg.norm(b-a))
            for i in range(n+1):
                c=a+(b-a)*i/max(1,n); s.k+=1
                if i%2: s.tube([c-d*2.2,c+d*2.2],[1.5,1.5],zz+16,'iron',lambda u,L:1.2,new=False)
                else:
                    for k in range(12): t=k/12*math.tau; q=np.array([math.cos(t)*3.2,math.sin(t)*2.1]); s.ball(c[0]+q[0]*d[0]-q[1]*d[1],c[1]+q[0]*d[1]+q[1]*d[0],zz+15,1.1,'iron',.7)
    chain([(92,-6),(110,-48),(150,-34),(182,-58),(200,-6)]); chain([(98,-6),(124,-22),(160,-54),(190,-20),(206,-6)]); s.rect(*A(141,-43),*A(153,-29),zz+22,'gold',lambda x,y:-.4 if abs(x-ox-147)>1 or not -38<y-oy<-33 else -5); s.tube([A(143,-44),A(147,-51),A(151,-44)],[1.5]*3,zz+22,'iron')
    # the driver's seat at the front, with the hero in a helmet from the city
    s.poly([A(246,-6),A(246,-24),A(270,-24),A(274,-6)],zz-2,'wood',lambda x,y:-1.4 if (x-int(ox))%7==0 else .2); s.poly([A(238,-8),A(232,-46),A(238,-48),A(246,-24),A(248,-8)],zz-3,'wood',lambda x,y:.4 if (y//5)%2 else -.4)
    hx,hy=A(259,-37); s.k+=1; s.ball(hx,hy,zz+4,11,'rock'); s.ball(hx-5,hy+7,zz+4,6,'rock',-.4); s.ball(hx+6,hy+7,zz+5,6,'rock',-.2); s.k+=1; s.ball(hx+2,hy-9,zz+8,9,'gold',-.2); s.k+=1; s.ball(hx+6,hy-9,zz+15,5,'glass',.6); s.tube([(hx-5,hy-6),(hx-14,hy-2),(hx-13,hy+9)],[1.8]*3,zz+3,'cloth'); s.tube([(hx+4,hy+2),(hx+14,hy)],[3,2.4],zz+14,'rock')
    # harpoon with its rope, up front; a cannon and balls at the back; barrels, lamps on posts, weed
    s.tube([A(222,-8),A(222,-30)],[5,3.4],zz+2,'iron'); s.tube([A(204,-32),A(228,-40),A(250,-60) if False else A(246,-47)],[4.4,4,2.8],zz+8,'iron',lambda u,L:.9 if int(L/7)%2 else 0); s.tube([A(246,-47),A(284,-60)],[1.5,1.3],zz+8,'wood',lambda u,L:1); s.poly([A(282,-65),A(300,-66),A(286,-54),A(287,-60)],zz+9,'iron',lambda x,y:2.)
    for k in range(5): s.tube([A(205+k*2.4,-24),A(205+k*2.4,-9)],[1.5,1.5],zz+9,'rope',lambda u,L:-.9 if int(L/2)%2 else .6)
    s.tube([A(212,-20),A(232,-14),A(252,-34),A(284,-58)],[.9]*4,zz+20,'rope',lambda u,L:.7)
    s.tube([A(62,-19),A(40,-24),A(10,-32)],[8,7,5.6],zz+2,'iron',lambda u,L:1.4 if (L%17)<2.4 else 0); s.tube([A(9,-32),A(4,-33.5)],[6.8,6.8],zz+3,'rust'); s.k+=1; s.ball(*A(44,-12),zz+6,8,'wood'); s.ball(*A(44,-12),zz+12,3,'iron',1)
    for x,y in ((74,-12),(86,-12),(80,-22)): s.k+=1; s.ball(*A(x,y),zz+4,5.6,'iron',.2)
    for x in (20,212-24): 
        pass
    for x,h in ((-2,66),(L-88,84)):
        s.tube([A(x+4,-6),A(x+4,-h)],[2,1.7],zz-6,'iron'); s.tube([A(x+4,-h),A(x-6,-h-3)],[1.4,1.2],zz-6,'iron'); lx,ly=A(x-7,-h+7); s.rect(lx-4,ly-6,lx+4,ly+6,zz-4,'iron',lambda X,Y,lx=lx,ly=ly:('gold',3.) if abs(X-lx)<3 and abs(Y-ly)<4 else .6); s.glow.append((lx,ly,54,(255,176,80),.55))
    for i,x in enumerate((14,66,98,150,196,224,270)):
        l=16+(i*7)%13; s.tube([A(x,24),A(x-5,24+l*.5),A(x-12-i%3*3,26+l)],[2.2,1.7,.6],zz+8,'kelp')
    rb=np.random.default_rng(21)
    for i in range(30): x=int(rb.integers(8,278)); y=int(rb.integers(10,28)); s.k+=1; s.ball(*A(x,y),zz+2,1.7+(i%3)*.4,'bone',-.8)
def scene(kind):
    s=S(); horse(s,472,118,-60,kind,1.9,.86); wagon(s,64,206); horse(s,508,178,60,kind,0.,1.0)
    # reins and shafts
    for (a,b,z) in (((348,196),(500,192),58),((348,190),(470,124),-30)): s.tube([a,((a[0]+b[0])/2,(a[1]+b[1])/2+7),b],[2.6,2.4,2.2],z,'wood',lambda u,L:.8 if int(L/12)%3==0 else 0)
    for (b,z) in (((626,154),90),((586,96),0)): s.tube([(336,168),(440,150 if z else 128),b],[.9]*3,z,'rope',lambda u,L:.7)
    im=s.paint(sea()); r=np.random.default_rng(3)
    for i in range(70):
        x,y,q=int(r.integers(10,W-10)),int(r.integers(8,H-60)),int(r.integers(1,3)); im[y:y+q,x:x+q]=np.minimum(255,im[y:y+q,x:x+q]+60)
    return Image.fromarray(im.astype(np.uint8))
if __name__=='__main__':
    for k in sys.argv[1:] or ('horse','statue'): scene(k).resize((W*2,H*2),0).save(f'/tmp/wagon-{k}.png')
