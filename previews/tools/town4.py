# © 2026 Isaac Flake. All Rights Reserved.
# the new town, second version: on five steps of one path, dim evening light from a hole far above, warm lamps, blue-grey shadows (Caleb 2026-12-28). Pictures for the game: makes four-brothers-world-v4/v4townpics.js (pictures) from the approved sketch (town2.py). python3 town4.py <out.js> [preview.png]
import os, sys, math, io, base64, json, re, numpy as np
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__)); T2=open(os.path.join(here,'town2.py')).read()
helpers=T2[T2.index("import os, sys"):T2.index("# ---- rock\n")].replace("os.path.dirname(os.path.abspath(__file__))","HERE"); body=T2[T2.index("# ---- rock\n"):T2.index("out=s.paint(back())")]
sec={}; 
for p in re.split(r"(?m)^# ---- ",body)[1:]: n,_,c=p.partition("\n"); sec[n.split(':')[0].strip()]=c
cl=T2[T2.index("# ------------------------------------------------------------------ close up"):]
OUT={}; META={}
def world(w,h):   # the helpers of the sketch on a canvas of any size, everything can be moved by (s.ox, s.oy)
    g={'__name__':'t','HERE':here}; exec(helpers.replace("W,H=640,360","W,H=%d,%d"%(w,h)),g); S=g['S']
    def nz(sd,c):
        rr=np.random.default_rng(sd); q=rr.random((h//c+3,w//c+3))*2-1; yy,xx=np.mgrid[0:h,0:w]/c; i=yy.astype(int); j=xx.astype(int); fy=yy-i; fx=xx-j; fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx); return (q[i,j]*(1-fx)+q[i,j+1]*fx)*(1-fy)+(q[i+1,j]*(1-fx)+q[i+1,j+1]*fx)*fy
    WX=nz(21,46)*3.6+nz(22,15)*2.1+nz(23,6)*.8; WY=nz(31,54)*2.6+nz(32,17)*1.7+nz(33,6)*.7; WR=nz(41,11)
    class M(S):
        ox=oy=0
        # nothing is quite straight (Caleb 2026-12-28: "more organic, less sharp edges and perfect shapes"): the whole place is bent a little, all pieces together, so they still fit
        def ball(s,x,y,z,r,mat,a=0.,sq=1.):
            x+=s.ox; y+=s.oy; i,j=int(min(max(y,0),h-1)),int(min(max(x,0),w-1)); S.ball(s,x-WX[i,j],y-WY[i,j],z,r*(1+.2*(WR[i,j]) if r>5 else 1+.12*WR[i,j]),mat,a,sq)
        def flat(s,f,box,z,mat,tilt=(0,-.25,1),new=True):
            ox,oy=s.ox,s.oy; b0,b1,b2,b3=box; bw,bh=b2-b0+1,b3-b1+1; rc=1.6 if min(bw,bh)>=6 else .9 if min(bw,bh)>=4 else 0
            def q(x,y):
                u=x-ox+WX[y,x]; v=y-oy+WY[y,x]; a=u-b0+.5; c=v-b1+.5
                if a<0 or c<0 or a>=bw or c>=bh: return None
                if rc:
                    e=min(a,bw-a); g_=min(c,bh-c)
                    if e<rc and g_<rc and (rc-e)**2+(rc-g_)**2>rc*rc: return None
                return f(int(round(u)),int(round(v)))
            S.flat(s,q,(b0+ox-6,b1+oy-6,b2+ox+6,b3+oy+6),z,mat,tilt,new)
    g['s']=M(); g['glow']=lambda x,y,r=34,k=.75,c=(255,170,80):g['s'].glow.append((x+g['s'].ox,y+g['s'].oy,r,c,k)); g['LAMPS']=[]; s=g['s']
    ol=g['lantern']
    def lantern(x,y,z=90,r=30,k=.75): ol(x,y,z,r,k); g['LAMPS'].append([round(x+s.ox),round(y+2+s.oy),round(r),0])
    g['lantern']=lantern; om=g['mush']
    def mush(x,y,z,k=1.,mat='coral',c=(255,120,90),lean=0.):
        om(x,y,z,k,mat,(0,0,0),lean); s.glow.pop(); s.glow.append((x+lean+s.ox,y-5*k+s.oy,13*k+5,c,.5)); g['LAMPS'].append([round(x+lean+s.ox),round(y-5*k+s.oy),round(13*k+4),1 if mat=='teal' else 2])
    g['mush']=mush; exec("def cluster(x,y,z,sd,mat='teal',c=(90,255,220)):\n    r=np.random.default_rng(sd)\n    for i,(a,k) in enumerate(((-5,.7),(0,1.15),(6,.8))): mush(x+a+r.normal(0,.6),y,z+i,k,mat,c,a*.15)",g); return g
def at(g,code,ox,oy): g['s'].ox,g['s'].oy=ox,oy; exec(code,g); g['s'].ox=g['s'].oy=0
def picture(g,clear=True,bg=None):
    s=g['s']; h,w=s.m.shape; out=s.paint(np.zeros((h,w,3)) if bg is None else bg); a=np.where((s.m>=0)|(not clear),255,0); return Image.fromarray(np.dstack([np.clip(out,0,255),a]).astype('uint8'),'RGBA')
def save(n,im,cols=160):
    a=np.array(im); a[a[...,3]==0]=0; im=Image.fromarray(a); q=im.quantize(cols,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE); b=io.BytesIO(); q.save(b,'PNG',optimize=True); OUT[n]=base64.b64encode(b.getvalue()).decode(); META[n]=[im.width,im.height]; print(n,im.size,len(OUT[n])//1024,'KB'); return q.convert('RGBA')

AMB=np.array((.27,.31,.42)); FIRE=np.array((1.,.63,.30)); DUSK=np.array((.95,.74,.62)); BA=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16
def shade(g,amb=AMB,bg=None,sun=None,key=(-.35,-.8,.5),reach=2.5):   # -> colours without light, the light (half size), what shines by itself
    s=g['s']; h,w=s.m.shape; N,PAL=g['e']['N'],g['e']['PAL']; y,x=np.mgrid[0:h,0:w].astype(np.float32); D=np.zeros((h,w,3),np.float32)+np.array(key)*.32; L=np.zeros((h,w,3),np.float32)+amb
    for gx,gy,r,c,k in s.glow:
        c=np.array(c)/255.; c=FIRE if c[0]>.9 and c[1]>.6 and c[2]<.5 else c; R=r*reach+16; x0,x1,y0,y1=int(max(0,gx-R)),int(min(w,gx+R)),int(max(0,gy-R)),int(min(h,gy+R))
        if x0>=x1 or y0>=y1: continue
        dx=gx-x[y0:y1,x0:x1]; dy=gy-y[y0:y1,x0:x1]; d2=dx*dx+dy*dy; d=np.sqrt(d2); r0=r*.62; a=k*np.clip(1-d/R,0,1)**1.3/(1+d2/(r0*r0)); n=np.sqrt(d2+26*26); D[y0:y1,x0:x1]+=np.dstack([dx/n,dy/n,26/n])*a[...,None]*1.7; L[y0:y1,x0:x1]+=c[None,None]*a[...,None]*1.25
    if sun is not None: L+=DUSK[None,None]*sun(x,y)[...,None]; D+=np.array((.25,-.85,.45))*sun(x,y)[...,None]*1.6
    D/=np.linalg.norm(D,axis=2,keepdims=True)+1e-6; l=(s.n*D).sum(2); N3,N7,BY=g['N3'],g['N7'],g['BY']; v=2.1+l*2.2+s.add*.85+(N3-.5)*.4+(N7-.5)*.5+BY*.12; m=s.m>=0; ed=np.zeros((h,w),bool); dk=np.zeros((h,w),bool)
    for a,b in ((0,1),(1,0),(0,-1),(-1,0)):
        o=np.roll(s.o,(a,b),(0,1)); mm=np.roll(m,(a,b),(0,1)); zz=np.roll(s.z,(a,b),(0,1)); ed|=m&~mm; dk|=m&mm&(o!=s.o)&(zz>s.z+2.5)
    out=np.zeros((h,w,3),np.float32) if bg is None else bg.astype(np.float32).copy(); idx=np.clip(np.round(v),0,6).astype(int)
    pat=(m&(s.m==N['old'])&((N7*.55+g['N20']*.6+(N3-.5)*.25)>.76)); s.m[pat]=N['copper']
    for i,p in enumerate(PAL): q=m&(s.m==i); out[q]=np.array(p,float)[idx[q]]
    out[ed]*=.34; out[dk]*=.48
    occ=np.zeros((h,w),np.float32)   # things that stand out throw a soft shadow on what is under them
    for k in range(2,16,2):
        zz=np.roll(s.z,(k,-k//3),(0,1)); zz[:k]=-1e9; occ=np.maximum(occ,np.where(zz>s.z+5,1-k/18,0))
    if bg is not None: occ=np.where(m,occ,occ*.8)
    L*=(1-.5*occ)[...,None]
    G=1.12*L/(L+.42)*1.42; H2=G[::2,::2]; b=np.tile(BA,(H2.shape[0]//4+1,H2.shape[1]//4+1))[:H2.shape[0],:H2.shape[1]]; lum=H2.max(2); q=np.floor(lum*13+b*.9+.05)/13; H2=np.clip(H2*(q/np.maximum(lum,1e-3))[...,None],0,1)
    em=m&(s.m==N['gold'])&(s.add>=1.35)|m&((s.m==N['teal'])|(s.m==N['coral']))&(s.add>=.75)|m&(s.m==N['glass'])&(s.add>1.3)
    a=np.where(m if bg is None else np.ones_like(m),255,0); A=Image.fromarray(np.dstack([np.clip(out,0,255),a]).astype('uint8'),'RGBA'); lit=np.zeros((h,w,4)); lit[em,:3]=np.clip(out[em]*np.array((.98,.86,.62) if True else 1),0,255); te=em&((s.m==N['teal'])|(s.m==N['coral'])|(s.m==N['glass'])); lit[te,:3]=np.clip(out[te]*.9,0,255); lit[em,3]=255
    return A,Image.fromarray((H2*255).astype('uint8'),'RGB'),Image.fromarray(lit.astype('uint8'),'RGBA')
def store(n,t,c=200):
    A,L,E=t; a=save(n,A,c); b=io.BytesIO(); L.quantize(48,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(b,'PNG',optimize=True); OUT[n+'_l']=base64.b64encode(b.getvalue()).decode(); print(n+'_l',len(OUT[n+'_l'])//1024,'KB'); e=save(n+'_e',E,40); h,w=a.height,a.width
    im=np.array(a).astype(float); l=np.array(L.resize((w,h),0)).astype(float)/255; o=im[...,:3]*l; ea=np.array(e); o=np.where((ea[...,3]>0)[...,None],ea[...,:3],o); return Image.fromarray(np.dstack([o,im[...,3]]).astype('uint8'),'RGBA')
WIN="""
def window(x,y,w,h,z,arch=True): s.flat(lambda X,Y:None if arch and Y-y<w/2 and math.hypot(X-x,Y-y-w/2)>w/2+.4 else (('dwood',-1) if (abs(X-x)>w/2-1 or Y-y>h-1.5) else (('dwood',-1.) if X==x or (Y-y)==h//2 else ('gold',1.4 if (X+Y)%5 else 1.9))),(x-w/2,y,x+w/2,y+h),z,'gold'); glow(x,y+h/2+3,w*1.2+6,.42)
def steps(tx,n,y,up,z=150):   # n steps of one block, from y up (up=1: to the right it goes up)
    for i in range(n):
        x=tx+i*16; yy=y-(i+1)*16; s.rect(x-1,yy,x+16,yy+3,z+3,'wood',lambda X,Y:(1. if Y==yy else -.4)+(-1 if (X-x)%9==0 else 0)); s.rect(x,yy+4,x+15,yy+15,z,'dwood',lambda X,Y:(-1.4 if (X-x)%5==0 else -.1))
        s.rect(x+6,yy-14,x+7,yy,z-40,'dwood',lambda X,Y:.4)
    beam(tx-4,y+6,tx+n*16+2,y-n*16+10,2.2,z+4); rope(tx-6,y-13,tx+n*16+6,y-n*16-14,1.5,z-39,.8)
"""
# ---------------------------------------------------------------- the town on five steps: y 448, 400, 368, 336, 304
g=world(1408,560); s=g['s']; exec(WIN,g)
at(g,"""
stalac(92,40,404,0,1); stalac(300,40,330,-14,2); stalac(420,44,452,0,3); stalac(560,34,290,-14,4); stalac(664,18,120,-20,5); stalac(930,30,170,-20,6); stalac(1030,42,390,0,7); stalac(1130,28,220,-14,8); stalac(1236,46,372,0,9); stalac(1366,40,330,-2,10); stalac(18,34,260,-14,11); stalac(200,26,210,-14,12)
s.k+=1; s.tube([(772,640),(784,470),(777,350),(785,226),(782,140),(784,76)],[156,110,72,37,13,1.5],10,'rock',lambda u,L:-.3+.35*math.sin(L*.17),step=1.8)
for i,(o,t,w) in enumerate(((-96,404,26),(-70,350,22),(-46,240,17),(-26,176,12),(28,150,12),(46,236,17),(72,344,22),(98,398,26),(-10,450,24),(20,470,22))): s.tube([(780+o*1.5,640),(780+o*1.12,(640+t)/2),(780+o*.86,t)],[w*1.6,w,1.6],70,'rock',lambda u,L:.05+.4*math.sin(L*.15+i)*.6,step=1.7)
""",0,0)
hall=[k for k in sec if k.startswith('the guild hall')][0]; H0=sec[hall].replace('(238,184),(238,196)','(404,184),(404,196)').replace('anchor(238,198','anchor(404,198'); QB=sec['the quest board']; QB=QB[:QB.index('for i,(a,b) in enumerate')]+QB[QB.index('lantern(bx-25'):]
at(g,H0,460,122); at(g,QB.replace("rail(388,434,246,Z+36)","rail(392,428,246,Z-60)"),460,122)
tr=sec['training place'][sec['training place'].index("def dummy"):sec['training place'].index("dummy(12")]; mk=[k for k in sec if k.startswith('market')][0]; ST=sec[mk][sec[mk].index("def stall"):sec[mk].index("stall(88")]
lf=sec['the chain lift']; LF=lf[lf.index("for x in (590,634)"):lf.index("def chain")]
at(g,"deck(32,290,448,60,110); collar(92,24,460,70); rail(34,70,448,50); rail(268,288,448,50)\n"+tr+"""
s.rect(44,420,62,422,84,'wood'); [s.rect(x,422,x+1,447,83,'wood') for x in (46,60)]; [beam(x,420,x+(i-2)*1.5,404,.7,85,m) for i,(x,m) in enumerate(((48,'iron'),(51,'wood'),(54,'iron'),(57,'wood'),(60,'iron')))]
lantern(38,424,88,30,.8); lantern(166,424,88,34,.8); s.rect(166,418,167,447,60,'wood'); s.rect(38,418,39,447,60,'wood'); lantern(274,420,88,30,.8)
""",0,0); at(g,LF.replace("(590,634)","(590,634)"),-380,202)
at(g,"steps(288,3,448,1); deck(334,594,400,60,420); collar(420,26,412,70)\n"+ST+"""
# your own house: a ship's cabin with half a hull as its roof
oldlogs(350,360,424,399,84,'dwood',6,4); [s.rect(x,358,x+3,399,87,'wood',lambda X,Y,x=x:.5 if X==x else -.5) for x in (350,386,422)]; s.poly([(338,360),(436,360),(430,342),(414,331),(364,331),(346,342)],92,'dwood',lambda x,y:(-1.6 if (y-331)%6==0 else .4)+(.5 if (x//11+y//6)%4==0 else 0)); s.poly([(384,331),(392,331),(390,322),(386,322)],91,'wood')
s.flat(lambda X,Y:None if Y<376 and math.hypot(X-404,Y-376)>9 else (('iron',.2) if (math.hypot(X-404,Y-376)>7.6 and Y<376) or abs(X-404)>7.6 else ('wood',-.4 if (X-396)%4 else -1.8)),(394,366,414,399),90,'wood'); s.rect(409,384,410,386,93,'gold',lambda X,Y:.8); window(368,370,12,14,90); port(402,350,96,4); lantern(424,372,98,34,.85); s.rect(356,390,376,392,95,'wood'); [mush(x,390,96,.6,m,c) for x,m,c in ((360,'coral',(255,140,100)),(367,'teal',(90,255,220)),(373,'coral',(255,140,100)))]; s.rect(356,331,362,318,88,'rock') if False else s.rect(356,316,363,340,86,'rock',lambda X,Y:-1 if Y%5==0 else .3); moss(342,432,360,97,41,6,.45); moss(364,414,331,97,42,4,.4)
# the item shop: sails over the counter, everything hangs outside
s.poly([(478,376),(562,376),(556,352),(540,342),(500,342),(484,352)],86,'dwood',lambda x,y:(-1.6 if (y-342)%6==0 else .4)+(.5 if (x//9+y//6)%5==0 else 0)); oldlogs(484,370,556,399,84,'wood',5,8); s.flat(lambda X,Y:None if Y<382 and math.hypot(X-520,Y-382)>8 else (('dwood',-1.8 if (X-512)%4==0 else .2) if abs(X-520)<7 else ('iron',.3)),(511,374,529,399),88,'dwood'); port(500,384,90,4); port(541,384,90,4); s.rect(516,330,524,342,85,'dwood',lambda X,Y:-1.2 if (X-516)%4==0 else 0); window(520,352,10,14,92)
stall(466,400,'cloth',94); stall(574,400,'teal',94); [s.tube([(x,376),(x,381)],[.5,.5],98,'rope') or s.ball(x,383,99,2,m,.4,1.4) for x,m in ((486,'copper'),(493,'coral'),(548,'bone'),(555,'kelp'))]; moss(480,560,376,99,43,6,.4)
""",0,0)
at(g,"deck(620,914,368,Z-20 if False else 90,780,False); steps(592,2,400,1); steps(912,2,368,1); steps(1104,2,336,1); deck(942,1106,336,60,1030); collar(1030,24,348,70); deck(1134,1376,304,60,1236); collar(1236,26,316,70); rail(1300,1374,304,50); rail(944,960,336,50)\n"+"""
# the smith: stone below, wood above, a chimney that never goes out
s.rect(966,284,1072,335,84,'rock',lambda X,Y:(-1.6 if (Y-284)%9==0 or (X+((Y-284)//9)*7)%15==0 else .3+.4*(((X+((Y-284)//9)*7)//15*5+(Y-284)//9*3)%4-1.5)*.5)); oldlogs(972,262,1066,284,85,'dwood',6,12); oldroof([(956,266),(1082,266),(1070,250),(1050,236),(990,236),(968,250)],92,21); s.poly([(1040,240),(1066,240),(1060,196),(1046,196)],82,'rock',lambda X,Y:-1.5 if (Y%9==0 or (X+(Y//9)*7)%13==0) else .3); s.rect(1043,192,1063,197,83,'rock',lambda X,Y:.8); [s.rect(x,262,x+3,335,90,'wood',lambda X,Y,x=x:.5 if X==x else -.6) for x in (964,1072)]
s.flat(lambda X,Y:None if Y<302 and math.hypot(X-992,Y-302)>12 else (('iron',.3) if (math.hypot(X-992,Y-302)>10.4 and Y<302) or abs(X-992)>10.4 else ('wood',-.4 if (X-980)%5 else -2.)),(979,289,1005,335),92,'wood'); s.rect(998,316,999,318,95,'iron',lambda X,Y:1.5)
s.flat(lambda X,Y:None if math.hypot(X-1042,(Y-318)*1.15)>17 and Y<318 or abs(X-1042)>17 else (('dwood',-2.2) if Y<308 else ('gold',2.1-(328-Y)*.09) if abs(X-1042)<13 and Y>314 else ('dwood',-2.)),(1024,300,1060,330),91,'dwood'); s.rect(1022,330,1062,335,93,'rock',lambda X,Y:.6 if Y<332 else -.6); glow(1042,320,64,1.2); s.rect(1078,319,1094,322,96,'iron',lambda X,Y:1. if Y<320 else .2); s.rect(1082,323,1090,328,95,'iron'); s.rect(1077,329,1095,335,95,'dwood'); s.rect(1064,276,1066,284,97,'iron'); s.rect(1056,284,1074,294,97,'iron',lambda X,Y:.6 if abs(X-1065)<(Y-283) and Y<290 else -.3); lantern(976,276,99,34,.8); window(1020,268,9,12,90) 
moss(958,1080,266,99,44,7,.4); vine(960,268,316,98)
""",0,0)
SH=sec['shrine of the legendary weapons']; SH=SH[SH.index("s.flat("):]; at(g,SH.replace("[window(x,y,8,12,70) for x,y in ((500,84),(524,108),(504,132))]",""),724,64)
at(g,"""
for a,b,y,z,sd in ((32,290,452,82,1),(334,594,404,82,2),(666,894,372,152,3),(942,1106,340,82,4),(1134,1376,308,82,5),(718,842,292,174,6)): moss(a,b,y,z,sd,8,.42)
for a,b,y,sd in ((696,760,312,9),(810,864,312,10),(722,744,253,11),(812,840,253,12),(746,760,195,13)): moss(a,b,y,176,sd,5,.55)
for i,(x,y) in enumerate(((74,170),(110,236),(398,170),(440,230),(1012,150),(1050,210),(1216,130),(1258,190),(300,160),(560,110),(1130,100),(1350,140))): moss(x-9,x+9,y,60,i+20,14,.8)
for x,y0,y1 in ((76,174,300),(112,240,330),(400,174,310),(442,234,320),(1014,154,226),(1218,134,214),(1260,194,250),(560,116,180),(1130,106,170),(720,404,450),(846,404,446)): vine(x,y0,y1,72,3)
cluster(720,452,170,1); cluster(852,462,170,2,'coral',(255,140,100)); cluster(762,490,172,3,'coral',(255,140,100)); cluster(816,482,172,4); cluster(690,500,168,5); mush(410,250,74,.8,'teal',(90,255,220)); mush(1024,224,74,.8,'coral'); mush(1250,150,74,.9,'teal',(90,255,220)); mush(92,290,74,.8,'coral'); mush(1360,220,60,.9,'teal',(90,255,220)); mush(836,287,176,.6,'coral'); mush(724,287,176,.5,'teal',(90,255,220))
for x,y,z in ((708,446,168),(862,452,168),(786,496,174),(44,447,92),(284,447,92),(342,399,92),(590,399,92),(948,335,92),(1100,335,92),(1142,303,92),(1330,303,92),(1368,303,92)): fern(x,y,z,.8)
[window(x,y,8,12,70) for x,y in ((86,200),(100,262),(410,216),(417,264),(1022,176),(1040,214) if False else (1036,206),(1228,172),(1246,212))]
for x in (722,826): s.rect(x-3,359,x+3,367,166,'iron',lambda X,Y:.3); glow(x,354,46,1.)
glow(780,330,50,.35)
for (x0,y0,x1,y1,sg,n) in ((300,396,350,346,10,1),(434,352,482,350,8,2),(566,352,680,316,14,5),(850,312,966,268,14,5),(1080,268,1196,240,12,4),(1276,240,1370,252,10,3)):
    f=rope(x0,y0,x1,y1,sg,122,.6)
    for i in range(n): a,b=f((i+1)/(n+1)); lantern(a,b+3,124,22,.6)
""",0,0)
def sun(x,y):   # the last light of the day, through a hole far above: a wide slanting beam that ends on the hall
    c=700+(y+120)*.17; w=84+y*.16; e=np.clip(1.25-np.abs(x-c)/w,0,1); return .62*np.clip(e*2.2,0,1)*np.clip(1.12-y/620,0,1)*np.where(y<560,1,0)
town=store('town',shade(g,sun=sun)); META['lamps']=g['LAMPS']; META['fires']=[[722,355],[826,355]]; META['smoke']=[[1053,192],[359,315],[872,206]]
# ---------------------------------------------------------------- far behind: a deep cave, and the hole with the evening sky in it
b=world(640,340); h0,w0=340,640; y,x=np.mgrid[0:h0,0:w0].astype(float); C=np.array(b['hexs']('#0a0b11 #0f1119 #161923 #1f2330 #2b303f #3b4051 #52546a'),float); cx,cy=312,14; d=np.hypot((x-cx-(y*.16))/210,(y-10)/330); v=5.4-5.6*d+BA[y.astype(int)%4,x.astype(int)%4]*1.0-.5; bk=C[np.clip(np.round(v),0,6).astype(int)]
r=np.random.default_rng(4); sky=np.array(b['hexs']('#3c4a6a #5a5a78 #86677c #b87c76 #dd9a72 #f2bd86'),float); ang=np.arctan2(y-cy,x-cx); rad=np.hypot((x-cx)/1.7,(y-cy)); edge=30+5*np.sin(ang*3+1)+4*np.sin(ang*7)+3*np.sin(ang*13+2); hole=rad<edge; q=np.clip((y+18)/62*6+BA[y.astype(int)%4,x.astype(int)%4]-.5,0,5).round().astype(int); bk[hole]=sky[q][hole]; rim=(rad>=edge)&(rad<edge+5)&(y>cy-4); bk[rim]=np.array((118,96,98))*np.where((x+y)%2,.95,.8)[rim][...,None]
for lay,(col,num,lo,hi,sd) in enumerate((('#1a1d28 #262a37',20,30,120,3),('#11131b #1a1d27',16,50,170,5))):
    LL=np.array(b['hexs'](col),float); rr=np.random.default_rng(sd); top=np.zeros(w0); bot=np.full(w0,float(h0)); X=np.arange(w0)
    for i in range(num):
        c=rr.integers(0,w0); w=rr.integers(12,36); hh=rr.integers(lo,hi)*(0 if abs(c-cx)<78 else 1); k=np.clip(1-abs(X-c)/w,0,1); top=np.maximum(top,hh*k**1.6+(6 if abs(c-cx)>=78 else 0)*(k>0))
        c=rr.integers(0,w0); w=rr.integers(16,60); hh=rr.integers(40,150); k=np.clip(1-abs(X-c)/w,0,1); bot=np.minimum(bot,h0-hh*k**1.5-16)
    q=(y<top[None,:])|(y>bot[None,:]); lit=(((np.roll(top,-3)>top+2)[None,:]&(y<top[None,:]))|((np.roll(bot,3)>bot+1.5)[None,:]&(y>bot[None,:])&(y<bot[None,:]+26))).astype(int); bk[q&~hole]=LL[lit][q&~hole]
save('back',Image.fromarray(np.dstack([np.clip(bk,0,255),np.full(bk.shape[:2],255)]).astype('uint8'),'RGBA'),48)
# ---------------------------------------------------------------- hanging houses, cage
h1=sec['ship houses, tied to the rock']; h1=h1[:h1.index("hull(202")].replace("for a in (-26,24): beam(x+a,y-12,x+a*.6,-10,.8,z-2,'rope'); s.k+=1; s.ball(x+a,y-12,z+4,2,'iron',.4)","[s.ball(x+a,y-12,z+4,2,'iron',.4) for a in (-26,24)]")
for i,(f,sd,ex) in enumerate(((1,3,"anchor(20,52,99,.8); moss(22,76,58,99,4,8,.6)"),(-1,9,"vine(30,60,78,99); lantern(80,40,99,24,.7)"),(1,15,"mush(66,20,99,.7,'teal',(90,255,220)); moss(24,60,58,99,8,10,.7); lantern(12,40,99,24,.7)"))):
    q=world(92,84); exec(WIN,q); at(q,h1+"\nhull(46,48,96,%d,%d)\n%s"%(f,sd,ex),0,0); store('hull%d'%i,shade(q),64); META['hull%dl'%i]=q['LAMPS']
q=world(56,44); at(q,"s.rect(4,32,48,36,104,'wood',lambda X,Y:.8 if Y<34 else -.6); rail(6,46,32,106); [beam(x,32,26+(x-26)*.7,6,.8,105,'rope') for x in (6,46)]; lantern(26,14,108,38,.9)",0,0); store('cage',shade(q),48)
# ---------------------------------------------------------------- rooms: the walls and the floor of any of them
def boards(q,w,h,fl,ro=14):
    y,x=np.mgrid[0:h,0:w]; C=np.array(q['hexs']('#1c120d #2a1b13 #3a271b #4b3323 #5e412c #745238 #8d6847'),float); v=3.2+np.where(y%ro==0,-2.2,np.where(y%ro==1,.8,0))+np.where((x+(y//ro)*57)%118==0,-1.8,0)+((((x+(y//ro)*57)//118)*7+(y//ro)*3)%5-2)*.3; bg=C[np.clip(np.round(v),0,6).astype(int)]
    F=np.array(q['hexs']('#20150f #35231a #4c3425 #664731 #825e41 #a07a56 #bd976e'),float); v2=np.where(y<fl+3,5.4,3.8-(y-fl-3)/9)+np.where((x)%38==0,-2.2,0); return np.where((y>=fl)[...,None],F[np.clip(np.round(v2),0,6).astype(int)],bg)
RA=np.array((.12,.125,.17))
# the loud hall: fl 256. no smith and no bed in here any more: more tables, a big fire, a counter
q=world(672,288); exec(WIN,q); PL=[[176,96],[204,84],[238,96],[430,96],[458,84],[490,96],[176,138],[238,138],[430,138]]; q['PLAQ']=PL; q['Z0']=30
IT=s3=open(os.path.join(HERE if 'HERE' in globals() else here,'town3.py')).read(); INS=IT[IT.index('INS="""')+7:IT.index('"""\nPL=')]
i=INS.index("# the smith"); INS=INS[:i]+"""
# a big fire place with a pot, and a second table
s.flat(lambda X,Y:None if abs(X-606)>34-(max(0,200-Y))*.3 else (('rock',(-1.6 if (Y-120)%9==0 or (X+((Y-120)//9)*7)%15==0 else .4)) if not (abs(X-606)<20 and 212<Y<250 and (Y>222 or math.hypot(X-606,Y-222)<20)) else ('dwood',-2.4)),(570,60,642,255),70,'rock'); s.rect(568,204,644,209,74,'wood',lambda X,Y:.8 if Y<206 else -.4); [s.tube([(596+k*5,250),(604+k*3,244),(612+k*2,249)],[2.2]*3,76,'dwood',lambda u,L:-.4) for k in range(3)]; glow(606,238,84,1.3); s.k+=1; s.ball(606,226,80,8,'iron',-.6,.8); s.rect(597,219,615,220,82,'iron',lambda X,Y:.8); s.tube([(606,204),(606,218)],[.7]*2,79,'iron')
[(s.rect(x-7,236,x+7,255,78,'dwood',lambda X,Y,x=x:(-1.2 if (X-x)%4==0 else .3)), s.rect(x-8,239,x+8,240,79,'iron',lambda X,Y:.4), s.rect(x-8,250,x+8,251,79,'iron',lambda X,Y:.4)) for x in (500,540)]; s.rect(488,232,552,235,80,'wood',lambda X,Y:1 if Y<233 else (-1.4 if (X-488)%12==0 else -.2)); [s.rect(x,226,x+3,231,84,'iron',lambda X,Y:.6) for x in (498,530,540)]; lantern(516,226,86,44,.8)
# the upper floor: a long gallery with barrels, nets and lamps
s.rect(470,144,671,148,90,'wood',lambda X,Y:(.9 if Y<146 else -.3)+(-1.4 if (X-470)%13==0 else 0)); s.rect(470,149,671,152,88,'dwood'); rail(486,668,144,96); [(s.k.__add__(0), s.ball(x,134,60,8,'dwood',.2,1.15), s.rect(x-8,129,x+8,130,72,'iron',lambda X,Y:.4), s.rect(x-8,138,x+8,139,72,'iron',lambda X,Y:.4)) for x in (584,602,652)]; lantern(560,112,92,44,.8); lantern(630,112,92,44,.8); window(604,84,14,22,30)
"""+INS[INS.index("moss(280,392"):]
INS=INS.replace("fern(486,256,60,.9)","steps(424,7,256,1,60)") if False else INS.replace("fern(486,256,60,.9)","")
at(q,INS,0,0); hallp=store('hall',shade(q,RA,boards(q,672,288,256),reach=2.05),200); META['hallLamps']=q['LAMPS']; META['plaques']=PL
# your own house: 256 wide, floor at 144
def room(n,w,code):
    q=world(w,176); exec(WIN,q); at(q,"""
for x in (6,W-7): s.rect(x-6,0,x+6,143,20,'wood',lambda X,Y:(.7 if X<x-3 else -.8 if X>x+3 else 0))
s.rect(0,18,W-1,25,22,'wood',lambda X,Y:.9 if Y<20 else (-.8 if Y>23 else 0)); s.rect(0,0,W-1,3,22,'dwood')
s.flat(lambda X,Y:None if Y<106 and math.hypot(X-34,Y-106)>14 else (('iron',.4) if (math.hypot(X-34,Y-106)>12 and Y<106) or abs(X-34)>12 else ('wood',-.4 if (X-22)%6 else -2.2)),(19,91,49,143),30,'wood'); s.k+=1; s.ball(42,122,34,1.5,'gold',.8)
""",0,0); at(q,code,0,0); p=store(n,shade(q,RA,boards(q,w,176,144),reach=1.75),128); META[n+'Lamps']=q['LAMPS']; return p
pa=room('home',256,"""
s.poly([(0,17),(255,17),(255,0),(0,0)],25,'dwood',lambda x,y:(-1.6 if y%6==0 else .3)); [s.rect(x,0,x+3,17,26,'wood') for x in range(24,250,42)]
s.rect(176,126,232,143,60,'dwood',lambda X,Y:.4 if Y<129 else -.4); s.rect(178,120,230,129,62,'cloth',lambda X,Y:.8 if Y<122 else (.2 if (X//7)%2 else -.5)); s.k+=1; s.ball(224,119,64,6,'bone',.8,.6); s.rect(232,106,236,143,64,'wood'); s.rect(173,116,176,143,64,'wood')
s.rect(118,120,158,143,60,'wood',lambda X,Y:(-1.6 if Y in (127,) or (X-118)%10==0 else .1)+(.7 if Y<123 else 0)); s.rect(118,118,158,120,62,'iron',lambda X,Y:.7); [s.rect(x,118,x+2,143,63,'iron',lambda X,Y:.4) for x in (122,152)]; s.rect(135,125,141,131,65,'gold',lambda X,Y:.9)
s.rect(66,96,104,98,60,'wood',lambda X,Y:.6); [s.rect(x,99,x+1,112,59,'wood') for x in (70,100)]; [beam(x,96,x+dx,78,.9,62,m) for x,dx,m in ((74,2,'iron'),(84,-1,'wood'),(94,1,'iron'))]
port(200,64,40,12); window(140,52,16,24,40); lantern(84,46,62,60,.95); s.tube([(84,26),(84,40)],[.6,.6],60,'iron'); lantern(166,102,64,46,.8)
s.k+=1; s.ball(74,140,60,11,'cloth',-.2,.38); s.k+=1; s.ball(74,138,62,8,'cloth',-1.6,.3)   # the bed of the pet
s.rect(108,142,232,143,40,'cloth',lambda X,Y:.6 if (X//5)%2 else -.4); moss(60,120,24,40,51,8,.3); vine(150,26,60,40); fern(246,143,70,.9); mush(60,143,70,.8,'teal',(90,255,220))
""")
pb2=room('shop',256,"""
for y in (52,80,106): s.rect(112,y,240,y+2,50,'wood',lambda X,Y:.8 if Y==y else -.4)
r=np.random.default_rng(6)
for y in (52,80,106):
    x=117
    while x<236:
        k=r.integers(0,6); m=('copper','coral','kelp','gold','bone','teal','glass')[r.integers(0,7)]; s.k+=1
        if k<2: s.ball(x,y-6,54,5,m,-.3,1.1); s.rect(x-1,y-14,x+1,y-11,55,'wood')
        elif k==2: s.rect(x-4,y-10,x+4,y-1,54,'dwood',lambda X,Y:-1 if (X-x)%3==0 else .4)
        elif k==3: s.tube([(x,y-1),(x+1,y-9),(x-1,y-17)],[1.6,2.4,.6],54,m,lambda u,L:-.2)
        elif k==4: [s.ball(x+q*4-4,y-4,54+q,3.4,m,-.2) for q in range(3)]
        else: s.rect(x-3,y-14,x+3,y-1,54,m,lambda X,Y:.6 if X<x else -.6)
        x+=r.integers(11,16)
s.rect(100,118,216,143,70,'dwood',lambda X,Y:(-1.6 if (X-100)%12==0 else .1)); s.rect(96,114,220,118,74,'wood',lambda X,Y:.9 if Y<116 else -.3); lantern(112,106,78,46,.9); s.rect(180,106,200,113,76,'iron',lambda X,Y:.4 if (X-180)%5 else 1.); s.k+=1; s.ball(150,109,76,5,'glass',.2)
for x in (70,150,226): s.tube([(x,26),(x,38)],[.6,.6],60,'iron'); lantern(x,44,62,56,.85)
[s.tube([(x,26),(x+1,26+l)],[.5,.5],60,'rope') or s.ball(x+1,30+l,61,3.4,m,.1,1.5) for x,l,m in ((92,14,'coral'),(104,20,'bone'),(128,12,'copper'),(186,18,'kelp'),(204,12,'gold'))]; moss(100,216,118,79,61,4,.25)
""")
pc=room('smith',288,"""
s.flat(lambda X,Y:None if abs(X-216)>46-(max(0,86-Y))*.5 else (('rock',(-1.6 if (Y-10)%9==0 or (X+((Y-10)//9)*7)%15==0 else .3)) if not (abs(X-216)<26 and 92<Y<128 and (Y>104 or math.hypot(X-216,Y-110)<26)) else (('gold',1.9-(126-Y)*.05) if Y>112 else ('dwood',-2.4))),(168,0,264,143),50,'rock'); s.rect(182,128,250,133,54,'rock',lambda X,Y:.9 if Y<130 else 0); glow(216,114,90,1.4)
s.rect(126,116,156,120,70,'iron',lambda X,Y:1.1 if Y<117 else .2); s.rect(120,115,128,117,70,'iron',lambda X,Y:.8); s.rect(134,121,148,130,69,'iron'); s.rect(128,131,154,143,69,'dwood',lambda X,Y:-1 if (X-128)%5==0 else .2)
s.rect(64,62,112,64,40,'wood'); [beam(x,65,x+dx,88+k,.9,42,'iron') for x,dx,k in ((70,0,0),(80,1,6),(90,-1,2),(100,0,8))]; s.rect(66,86,75,92,43,'iron',lambda X,Y:.6); s.rect(86,88,94,95,43,'iron'); s.k+=1; s.ball(76,128,60,13,'dwood',.1,1.1); s.rect(63,121,89,122,75,'iron',lambda X,Y:.5); s.rect(63,133,89,134,75,'iron',lambda X,Y:.5); s.k+=1; s.ball(76,116,76,10,'teal',-.6,.3)
lantern(96,40,62,54,.8); s.tube([(96,26),(96,34)],[.6,.6],60,'iron'); [s.rect(x,24,x+4,30+k,60,'bone',lambda X,Y:.2) for x,k in ((150,14),(158,8),(166,12))]; s.rect(262,96,282,143,60,'dwood',lambda X,Y:(-1.6 if (Y-96)%15==0 else 0)); [s.rect(x,y,x+13,y+3,64,'iron',lambda X,Y:.6 if X%2 else -.2) for x,y in ((265,104),(266,119),(265,134))]
""")
pp=IT[IT.index("def pip(open_,arm,blink):"):IT.index("sheet=Image.new")]; pb=cl[cl.index("# Captain Pip, very small"):cl.index("for lv,")]; exec(pp)
sheet=Image.new('RGBA',(64,64)); sheet.paste(pip(0,0,0),(0,0)); save('pip',sheet,64)
js="// © 2026 Isaac Flake. All Rights Reserved.\n// v4townpics (this site): the pictures of the new town, made by previews/tools/town4.py. Do not change them here.\n(function (RW) { RW.v4townPics = "+json.dumps({'img':OUT,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n"
open(sys.argv[1],'w').write(js); print(len(js)//1024,'KB in all')
if len(sys.argv)>2:
    im=Image.new('RGB',(1408,560+288+10+186)); W0=Image.new('RGBA',(1408,560),(12,13,18,255)); W0.alpha_composite(town); im.paste(W0,(0,0)); im.paste(hallp,(0,566)); X=0
    for p in (pa,pb2,pc): im.paste(p,(X,858)); X+=p.width+8
    im.paste(Image.fromarray(np.clip(bk,0,255).astype('uint8')),(700,560)); im.save(sys.argv[2])
