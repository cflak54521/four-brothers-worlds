# © 2026 Isaac Flake. All Rights Reserved.
# the new town as it is in the game: makes four-brothers-world-v4/v4townpics.js (pictures) from the approved sketch (town2.py). python3 town3.py <out.js> [preview.png]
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
    class M(S):
        ox=oy=0
        def ball(s,x,y,*a,**k): S.ball(s,x+s.ox,y+s.oy,*a,**k)
        def flat(s,f,box,z,mat,tilt=(0,-.25,1),new=True): ox,oy=s.ox,s.oy; S.flat(s,lambda x,y:f(x-ox,y-oy),(box[0]+ox,box[1]+oy,box[2]+ox,box[3]+oy),z,mat,tilt,new)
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
# ---------------------------------------------------------------- the town: the floor is at y 400
G=400; g=world(1216,528); s=g['s']
R="""
stalac(330,46,470,0,1); stalac(862,46,480,0,2); stalac(112,36,392,-2,3); stalac(1112,40,420,-2,4); stalac(446,30,262,-14,6); stalac(752,34,250,-14,7); stalac(566,18,120,-20,8); stalac(672,20,128,-20,9); stalac(980,30,236,-14,12); stalac(222,28,220,-14,13); stalac(20,34,300,-14,14); stalac(1196,30,330,-14,15); s.k+=1; s.tube([(592,600),(604,480),(597,380),(605,250),(602,150),(604,84)],[150,104,70,37,13,1.5],10,'rock',lambda u,L:-.3+.35*math.sin(L*.17),step=1.8)
for i,(o,t,w) in enumerate(((-92,430,26),(-66,380,22),(-44,270,17),(-26,190,12),(28,170,12),(46,262,17),(70,372,22),(96,424,26),(-10,470,24),(20,486,22))): s.tube([(600+o*1.5,600),(600+o*1.12,(600+t)/2),(600+o*.86,t)],[w*1.5,w,1.6],70,'rock',lambda u,L:.05+.4*math.sin(L*.15+i)*.6,step=1.7)
"""
at(g,R,0,0)
hall=[k for k in sec if k.startswith('the guild hall')][0]; sec[hall]=sec[hall].replace('(238,184),(238,196)','(404,184),(404,196)').replace('anchor(238,198','anchor(404,198'); at(g,sec[hall],280,154); QB=sec['the quest board']; QB=QB[:QB.index('for i,(a,b) in enumerate')]+QB[QB.index('lantern(bx-25'):]; at(g,QB,280,154)
mk=[k for k in sec if k.startswith('market')][0]; MK=sec[mk].replace("bridge(188,240,208,246,2,64)","bridge(188,240,278,240,2,64,1)")
for a,b in (("deck(96,150,132","deck(96,150,128"),("rail(96,150,132","rail(96,150,128"),("deck(94,154,186","deck(94,154,176"),("rail(94,154,186","rail(94,154,176"),("((132,186,144),(186,204,98))","((128,176,144),(176,239,98))"),("(112,152),(134,150)","(112,150),(132,152)")): assert a in MK,a; MK=MK.replace(a,b)
at(g,MK,208,160)
at(g,sec['shrine of the legendary weapons'].replace("bridge(434,246,462,240,2,64)","bridge(364,240,462,240,2,64,1)"),350,160)
at(g,sec['the chain lift'][:sec['the chain lift'].index("def chain")].replace("deck(580,644,246,60,624)","deck(580,710,246,60,662)").replace("bridge(562,240,580,246,2,64)","bridge(462,246,580,246,2,64,2)").replace("rail(580,586,246,86)","rail(580,584,246,86); rail(650,710,246,86)"),450,154)
tr=sec['training place'][sec['training place'].index("def dummy"):sec['training place'].index("dummy(12")]
at(g,"deck(38,212,400,60,112); collar(112,24,412,70); bridge(212,400,274,400,2,64,1); rail(38,50,400,86); rail(200,212,400,86)\n"+tr+"""
s.rect(150,372,168,374,84,'wood'); [s.rect(x,374,x+1,399,83,'wood') for x in (152,166)]; [beam(x,372,x+(i-2)*1.5,356,.7,85,m) for i,(x,m) in enumerate(((154,'iron'),(157,'wood'),(160,'iron'),(163,'wood'),(166,'iron')))]
s.poly([(60,352),(166,352),(158,340),(68,340)],82,'cloth',lambda X,Y:(1.3 if ((X-60)//8)%2 else -.8)); [s.rect(x,350,x+1,399,81,'wood') for x in (63,162)]; lantern(113,356,88,34,.8); lantern(206,382,88,28,.7)
""",0,0)
at(g,"""
for a,b,y,z,sd in ((486,714,404,152,1),(274,396,404,82,2),(812,912,404,82,3),(38,212,404,82,4),(1030,1160,404,82,5),(538,662,324,174,6),(304,358,296,80,7),(302,362,350,80,8)): moss(a,b,y,z,sd,8,.42)
for a,b,y,sd in ((516,580,344,9),(630,684,344,10),(542,564,285,11),(632,660,285,12),(566,580,227,13)): moss(a,b,y,176,sd,5,.55)
for i,(x,y) in enumerate(((296,190),(362,236),(826,180),(884,240),(86,190),(127,260),(1090,170),(1129,240),(446,120),(752,110),(222,90),(980,110))): moss(x-9,x+9,y,60,i+20,14,.8)
for x,y0,y1 in ((300,194,286),(362,240,284),(828,186,300),(886,244,310),(88,196,300),(1131,244,330),(1086,176,280),(440,124,190),(760,116,180),(540,416,460),(664,416,452),(980,114,190),(222,96,170)): vine(x,y0,y1,72,3)
cluster(540,462,170,1); cluster(668,478,170,2,'coral',(255,140,100)); cluster(580,498,172,3,'coral',(255,140,100)); cluster(634,490,172,4); cluster(506,496,168,5); mush(350,206,74,.8,'teal',(90,255,220)); mush(304,240,74,.8,'coral'); mush(890,276,74,.9,'teal',(90,255,220)); mush(832,238,74,.7,'coral'); mush(1096,250,40,.9,'teal',(90,255,220)); mush(1124,300,60,.7,'coral'); mush(100,300,60,.8,'teal',(90,255,220)); mush(656,319,176,.6,'coral'); mush(544,319,176,.5,'teal',(90,255,220))
for x,y,z in ((528,454,168),(680,462,168),(606,502,174),(278,399,92),(392,399,92),(906,399,92),(816,399,92),(206,399,92),(46,399,92),(1154,399,92)): fern(x,y,z,.8)
[window(x,y,8,12,70) for x,y in ((106,180),(114,228),(110,268),(1106,190),(1120,232),(854,150),(874,196))]
for a in (0,9): s.rect(657+a,312,658+a,399,178,'rope',lambda X,Y:.6)
[s.rect(657,y,667,y+1,179,'wood',lambda X,Y:.7) for y in range(324,398,7)]
for x in (542,646): s.rect(x-3,391,x+3,399,166,'iron',lambda X,Y:.3)
glow(600,350,110,.3); glow(330,386,80,.3); glow(1062,380,70,.3)
for (x0,y0,x1,y1,sg,n) in ((396,360,530,344,13,5),(670,344,812,356,14,5),(912,356,1030,330,12,4),(212,360,274,350,8,2)):
    f=rope(x0,y0,x1,y1,sg,122,.6)
    for i in range(n): a,b=f((i+1)/(n+1)); lantern(a,b+3,124,24,.6)
""",0,0)
town=save('town',picture(g)); META['lamps']=g['LAMPS']; META['fires']=[[542,388],[646,388]]
# ---------------------------------------------------------------- far behind: nothing but dark rock
b=world(560,300); bk=b['back'](); save('back',Image.fromarray(np.dstack([np.clip(bk,0,255),np.full(bk.shape[:2],255)]).astype('uint8'),'RGBA'),24)
# ---------------------------------------------------------------- the houses that come with the stars, the cage of the lift, the wheel
h0=sec['ship houses, tied to the rock']; h0=h0[:h0.index("hull(202")]; h0=h0.replace("for a in (-26,24): beam(x+a,y-12,x+a*.6,-10,.8,z-2,'rope'); s.k+=1; s.ball(x+a,y-12,z+4,2,'iron',.4)","[s.ball(x+a,y-12,z+4,2,'iron',.4) for a in (-26,24)]")
for i,(f,sd,ex) in enumerate(((1,3,"anchor(20,52,99,.8); moss(22,76,58,99,4,8,.6)"),(-1,9,"vine(30,60,78,99); lantern(80,40,99,24,.7)"),(1,15,"mush(66,20,99,.7,'teal',(90,255,220)); moss(24,60,58,99,8,10,.7); lantern(12,40,99,24,.7)"))):
    q=world(92,84); at(q,h0+"\nhull(46,48,96,%d,%d)\n%s"%(f,sd,ex),0,0); save('hull%d'%i,picture(q),64); META['hull%dl'%i]=q['LAMPS']
q=world(56,44); at(q,"s.rect(4,32,48,36,104,'wood',lambda X,Y:.8 if Y<34 else -.6); rail(6,46,32,106); [beam(x,32,26+(x-26)*.7,6,.8,105,'rope') for x in (6,46)]; lantern(26,14,108,38,.9)",0,0); save('cage',picture(q),48)
# ---------------------------------------------------------------- inside the hall: floor at y 256
q=world(672,288); y,x=np.mgrid[0:288,0:672]; C=np.array(q['hexs']('#090605 #110b09 #19110d #231812 #2e2018 #3a291e #493526'),float); v=2.9+np.where(y%14==0,-1.9,np.where(y%14==1,.7,0))+np.where((x+(y//14)*57)%118==0,-1.5,0)+((((x+(y//14)*57)//118)*7+(y//14)*3)%5-2)*.22-np.clip((60-y)/40,0,1.6); bg=C[np.clip(np.round(v),0,6).astype(int)]
F=np.array(q['hexs']('#120c09 #20140f #33221a #483124 #5e4231 #785640 #93704f'),float); v2=np.where(y<259,5,3.4-(y-259)/9)+np.where((x)%38==0,-2,0); bg=np.where((y>=256)[...,None],F[np.clip(np.round(v2),0,6).astype(int)],bg)
pb=cl[cl.index("# Captain Pip, very small"):cl.index("for lv,")]
INS="""
stalag(336,62,-60,10)
for x in (14,150,214,458,522,654): s.rect(x-5,0,x+5,255,20,'wood',lambda X,Y:(.7 if X<x-2 else -.8 if X>x+2 else 0)+(-.8 if (Y*5+X)%67==0 else 0))
s.rect(0,40,671,48,22,'wood',lambda X,Y:.9 if Y<42 else (-.8 if Y>46 else 0)); s.rect(0,4,671,9,22,'dwood',lambda X,Y:.6 if Y<6 else -.4)
for x in (44,102,246,426,560,622): beam(x-24,46,x,20,2,21,'dwood')
# the big door
s.flat(lambda X,Y:None if Y<204 and math.hypot(X-82,Y-204)>31 else (('iron',.5) if (math.hypot(X-82,Y-204)>28 and Y<204) or abs(X-82)>28 else (('wood',-.4 if (X-54)%8 else -2.2))),(51,172,113,255),Z0,'wood'); [s.rect(82+a,y,82+a+14,y+1,Z0+2,'iron',lambda X,Y:.6) for a in (-26,12) for y in (208,238)]; s.rect(82,176,82,255,Z0+1,'dwood',lambda X,Y:-2.6); s.k+=1; [s.ball(82+a,226,Z0+4,1.8,'gold',1.) for a in (-5,5)]
# trophies: empty boards for now
for i in range(9):
    x=172+i*17 if i<3 else 0
for i,(x,y) in enumerate(PLAQ): s.k+=1; s.ball(x,y,40,9.5,'wood',-.2,1.15); s.k+=1; s.ball(x,y,44,7.6,'dwood',-.6,1.15); s.rect(x-5,y+12,x+5,y+15,50,'gold',lambda X,Y:.6 if Y<y+13 else -.6)
# lamps
for x,y in ((40,60),(182,60),(270,72),(404,72),(490,60),(588,60)): s.tube([(x,48),(x,y-6)],[.7,.7],60,'iron'); lantern(x,y,62,64,.95)
# the pile of stones of Captain Pip
rr=np.random.default_rng(3)
for lv,(n,wd,yy) in enumerate(((7,34,252),(6,26,245),(4,18,238),(3,11,232),(2,5,227))):
    for i in range(n): s.k+=1; X=214+(i-(n-1)/2)*wd*2/n+rr.normal(0,.8); s.ball(X,yy+rr.normal(0,.6),70+lv*3+rr.random(),rr.uniform(4.6,6.4),'rock',rr.uniform(-.7,.7),.74)
moss(186,242,251,90,5,3,.4); mush(182,256,92,.9,'coral'); mush(176,256,92,.6,'coral')
# his table for the stamp
s.rect(252,238,284,240,80,'wood',lambda X,Y:1 if Y<239 else -.4); [s.rect(x,241,x+1,255,79,'dwood') for x in (255,280)]; s.k+=1; s.ball(279,235,84,2.6,'glass',-1.4,.9)
# the hunters' table: a ship's hatch on barrels
[(s.rect(x-7,236,x+7,255,78,'dwood',lambda X,Y,x=x:(-1.2 if (X-x)%4==0 else .3)), s.rect(x-8,239,x+8,240,79,'iron',lambda X,Y:.4), s.rect(x-8,250,x+8,251,79,'iron',lambda X,Y:.4)) for x in (396,442)]; s.rect(382,232,456,235,80,'wood',lambda X,Y:1 if Y<233 else (-1.4 if (X-382)%12==0 else -.2)); [s.rect(x,226,x+3,231,84,'iron',lambda X,Y:.6) for x in (398,420,436)]; lantern(410,226,86,40,.7)
for x in (374,464): s.rect(x-6,244,x+6,246,80,'wood'); [s.rect(x+a,247,x+a+1,255,79,'dwood') for a in (-5,4)]
# the smith
s.flat(lambda X,Y:None if abs(X-600)>26-(max(0,214-Y))*.45 else (('rock',(-1.6 if (Y-150)%9==0 or (X+((Y-150)//9)*7)%15==0 else .5)) if not (abs(X-600)<13 and 222<Y<246) else ('gold',1.8-(abs(X-600)/13)*1.8-(Y-222)*-.03)),(574,150,626,255),70,'rock'); glow(600,236,70,1.1); s.rect(566,150,634,154,72,'rock',lambda X,Y:.8) if False else None
s.rect(544,240,556,243,80,'iron',lambda X,Y:.9 if Y<241 else 0); s.rect(541,238,561,239,81,'iron',lambda X,Y:1.); s.rect(546,244,554,250,79,'iron'); s.rect(542,251,558,255,79,'dwood'); [beam(x,198,x,212,.8,60,'wood') for x in (552,560,568)]; s.rect(550,209,555,214,61,'iron',lambda X,Y:.6); s.rect(558,208,562,215,61,'iron',lambda X,Y:.2); s.rect(546,196,574,197,60,'wood')
# your own room up there: a loft with bed and chest, and the ladder to it
s.rect(470,144,671,148,90,'wood',lambda X,Y:(.9 if Y<146 else -.3)+(-1.4 if (X-470)%13==0 else 0)); s.rect(470,149,671,152,88,'dwood'); rail(474,510,144,96); rail(530,668,144,96)
s.rect(586,126,632,143,80,'dwood',lambda X,Y:.4 if Y<129 else -.4); s.rect(588,122,630,130,82,'cloth',lambda X,Y:.8 if Y<124 else (.2 if (X//6)%2 else -.5)); s.k+=1; s.ball(626,121,84,5,'bone',.8,.6); s.rect(632,112,635,143,84,'wood'); s.rect(584,118,586,143,84,'wood')
s.rect(644,128,664,143,80,'wood',lambda X,Y:(-1.4 if Y in (133,) else .2)+(.7 if Y<130 else 0)); s.rect(644,127,664,128,81,'iron',lambda X,Y:.7); s.rect(652,131,656,136,83,'gold',lambda X,Y:1.); lantern(560,118,92,44,.8); window(604,84,14,22,30)
for x in (514,525): beam(x,136,x,256,1.,94,'wood')
[s.rect(514,y,525,y+1,95,'wood',lambda X,Y:.7) for y in range(154,254,8)]
moss(280,392,40,24,7,10,.35); vine(300,48,120,40); vine(372,48,104,40); cluster(300,200,60,4); mush(368,176,60,.8,'coral'); fern(292,256,60,.9); fern(486,256,60,.9)
for x in (128,): s.flat(lambda X,Y,x=x:None if Y>150-abs(X-x)*.8 else (('gold',1.) if (abs(X-x)<(Y-84)*.3 and 84<Y<106) else ('cloth',.6 if (X-x+12)%6 else -.5)),(x-10,56,x+10,152),30,'cloth'); s.rect(x-12,54,x+12,56,32,'gold')
"""
PL=[[176,96],[204,84],[238,96],[430,96],[458,84],[490,96],[176,138],[238,138],[430,138]]
q['PLAQ']=PL; q['Z0']=30; at(q,INS,0,0); hallp=save('hall',picture(q,False,bg),160); META['hallLamps']=q['LAMPS']; META['plaques']=PL
# ---------------------------------------------------------------- Captain Pip, as small as he is in the game (half the size of the sketch)
def pip(open_,arm,blink):
    e=world(64,64); c=pb[pb.index("\n")+1:].replace("px,py=470,118","px,py=32,48"); src=cl[cl.index("s.k+=1; s.poly([(px-6,py-9)"):cl.index("s.glow.append((px,py-4,16")]
    src=re.sub(r"px,py=[^;]*;","",src); src=re.sub(r"for g,q in \(\(-1,18\),\(1,14\)\).*","",src); e['px'],e['py']=32,52
    if blink: src=src.replace("s.k+=1; s.ball(px+g*4.6,py-1.4,90,2.1,'gold',3.6); s.k+=1; s.ball(px+g*4.6,py-1.2,93,.9,'iron',-3)","s.rect(px+g*4.6-1,py-1,px+g*4.6+1,py-1,90,'gold',lambda X,Y:-1)")
    # everything but the eyes half as big
    ss=e['s']; ob=ss.ball; px,py=32,52
    class K: pass
    def ball(x,y,z,r,mat,a=0.,sq=1.): ob(px+(x-px)*.62,py+(y-py)*.62,z,max(.75,r*.62),mat,a,sq)
    ss.ball=ball; of=ss.flat
    def flat(f,box,z,mat,tilt=(0,-.25,1),new=True): of(lambda X,Y:f(round(px+(X-px)/.62),round(py+(Y-py)/.62)),(px+(box[0]-px)*.62,py+(box[1]-py)*.62,px+(box[2]-px)*.62,py+(box[3]-py)*.62),z,mat,tilt,new)
    ss.flat=flat; up=-6 if open_ else 0
    exec(src,e)
    if open_: ss.k+=1; ss.ball(px,py+8,120,3.4,'cloth',-2.2)
    return picture(e)
sheet=Image.new('RGBA',(192,64)); [sheet.paste(pip(*a),(i*64,0)) for i,a in enumerate(((0,0,0),(1,0,0),(0,0,1)))]; save('pip',sheet,64)
js="// © 2026 Isaac Flake. All Rights Reserved.\n// v4townpics (this site): the pictures of the new town, made by previews/tools/town3.py. Do not change them here.\n(function (RW) { RW.v4townPics = "+json.dumps({'img':OUT,'meta':META},separators=(',',':'))+"; })(window.RW = window.RW || {});\n"
open(sys.argv[1],'w').write(js); print(len(js)//1024,'KB in all')
if len(sys.argv)>2:
    W0=Image.new('RGBA',(1216,528),(8,8,12,255)); W0.alpha_composite(town); im=Image.new('RGB',(1216,528+296+70)); im.paste(W0,(0,0)); im.paste(hallp,(0,536)); im.paste(sheet,(690,540),sheet); im.resize((1824,1341),0).save(sys.argv[2])
