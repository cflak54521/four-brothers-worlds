# © 2026 Isaac Flake. All Rights Reserved.
# the new town, third version (Caleb 2026-12-28, box 73): the world stays blocky (ledges, stairs and roof of the cave out of 16 pixel blocks), the houses tower, are all different, grown out of the rock with parts of ships in them;
# grey and brown like old stone, darker, one strong evening beam. People with clothes and tools (folk5.py). python3 town5.py <out.js> [preview.png]
import os, sys
__file__=os.path.abspath(__file__); sys.path.insert(0,os.path.dirname(__file__)); exec(open(os.path.join(os.path.dirname(__file__),'town5head.py')).read()); import folk5
TWD,THT=1824,640; T=16
WIN=WIN.replace("('gold',1.4 if (X+Y)%5 else 1.9)","(('gold',1.4) if ((2*(Y-y<h//2)+(X<x))*5+int(x)//7+int(y)//5)%3 else ('teal',-1.6))").replace("glow(x,y+h/2+3,w*1.2+6,.42)","glow(x,y+h/2+3,w*1.1+5,.3)")
def GR(x): return 33 if x<18 else 50-x if x<21 else 30 if x<43 else 72-x if x<45 else 28 if x<79 else 106-x if x<81 else 26 if x<95 else 120-x if x<97 else 24
rg=np.random.default_rng(77); hsh=rg.random((60,130)); h2=rg.random((60,130)); h3=rg.random((60,130))
# the town hangs in the air on chains (Caleb 2026-12-28, box 77): a long deck, pieces of ships, and two big pieces of rock, all with their own chains
PLAT=[(2,17,'deck'),(18,20,'stair'),(21,30,'ship'),(33,42,'ship'),(43,44,'stair'),(45,73,'rock'),(79,80,'stair'),(81,94,'ship'),(95,96,'stair'),(97,111,'rock2')]
def roof(x):
    n=2+int(2.4*hsh[7,x//2]+1.5*hsh[8,x]); n=0 if 47<=x<=61 else 1 if x in (45,46,62,63) else n
    for c,l,w in ((3,13,2),(9,7,1.6),(19,11,2),(27,7,1.7),(40,9,2),(69,13,2.4),(75,8,1.7),(83,6,1.5),(93,11,2.2),(100,6,1.5),(109,12,2.3)):
        d=abs(x-c)/w
        if d<1.6: n=max(n,int(round(l*max(0,1-d*.62)**1.5)))
    return n
CELL=np.zeros((THT//T,TWD//T),int)
for x in range(TWD//T):
    for y in range(roof(x)): CELL[y,x]=1
    for a,b,m in PLAT:
        if a<=x<=b:
            u=(x-a+.5)/(b-a+1); d=1 if m in ('deck','ship','stair') else max(1,int(round((6.4 if m=='rock' else 3.4)*math.sin(u*3.1416)**.7*(.78+.4*hsh[3,x])))); k=2 if m in ('rock','rock2') else 3
            for y in range(GR(x),min(THT//T,GR(x)+d)): CELL[y,x]=k
MOSSY=0
def blocks(g):
    s=g['s']; F=g['S'].flat; N3,N7=g['N3'],g['N7']; h,w=CELL.shape
    for y in range(h):
        for x in range(w):
            k=CELL[y,x]
            if not k: continue
            at_=lambda a,b:0<=a<h and 0<=b<w and CELL[a,b]>0
            up,dn,lf,rt=at_(y-1,x) or y==0,at_(y+1,x) or y==h-1,at_(y,x-1),at_(y,x+1); q=hsh[y,x]; q2=h2[y,x]; base=(q-.5)*1.1+(-.35 if k==1 else .1)-(.1*max(0,y-GR(x)) if k==2 else 0); mat='rock' if k!=3 and (q2>.13 or k==1) else 'dwood'
            big=h3[y,x]>.86   # two smaller stones in one block
            J=lambda a,b,c:(a*31+b*17+c*7+a*b)%10; rt_=J(x,y,1)<6; dn_=J(x,y,2)<6; lf_=J(x-1,y,1)<6; up_=J(x,y-1,2)<6   # some stones run on into the next block
            cr=None   # a crack in one of nine
            if hsh[y,x]>.9 and mat=='rock':
                cr=set(); rk=np.random.default_rng(x*131+y); a,b=rk.integers(3,12),0 if rk.random()<.6 else 4; sl=rk.uniform(-.8,.8); c=float(a)
                for i in range(rk.integers(6,14)): cr.add((int(round(c)),int(b))); b+=1 if rk.random()<.8 else 0; c+=sl+rk.uniform(-.7,.7)
            def f(X,Y,x0=x*T,y0=y*T):
                a,b=X-x0,Y-y0; v=base*.7
                if mat=='dwood': v+=(-1.5 if b%5==0 else .3)+(.5 if b<2 else 0)
                if k==3 and x%4==1 and 5<a<10: return ('iron',.5 if a==6 else -.5 if a==9 else 1.4 if b in (4,11) and a in (7,8) else 0)
                if a==0 and (lf_ or not lf): v+=.45
                if b==0 and (up_ or not up): v+=.45
                if a==15 and rt_: v-=1.1
                if b==15 and dn_: v-=1.1
                if big and mat=='rock':
                    if b==7: v-=1.
                    if b==8: v+=.45
                if cr and (a,b) in cr: v-=1.5
                if not up and b<2: v+=.9
                if not dn and b>13: v-=.7
                if not lf and a<2: v+=.35
                if not rt and a>13: v-=.5
                if (not up and not lf and a+b<2) or (not up and not rt and 15-a+b<2) or (not dn and not lf and a+15-b<2) or (not dn and not rt and 30-a-b<2): return None
                if MOSSY and mat=='rock' and not up and b<MOSSY-((X*7)%5==0)-((X*3)%7==0): return ('kelp',.4 if b==0 else -.6)
                return v
            F(s,f,(x*T,y*T,x*T+15,y*T+15),30 if k==1 else 93,mat,((q2-.5)*.5,-.3+(q-.5)*.4,1),False)
g=world(TWD,THT); ground(g,lambda x:GR(x//16)*16); s=g['s']; exec(WIN,g); g['blocks']=blocks; g['g_']=g; s.k+=1; blocks(g); s.k+=1
STO="lambda X,Y:(-1.4 if (Y)%16==0 or (X+(Y//16)*8)%16==0 else .5 if Y%16==1 or (X+(Y//16)*8)%16==1 else 0)+(((X+(Y//16)*8)//16*7+(Y//16)*5)%5-2)*.22"
g['STO']=eval(STO)
exec("""
def slab(x0,y0,x1,y1,z,d=0.): s.rect(x0,y0,x1,y1,z,'rock',lambda X,Y:STO(X,Y)+d)
def pile(P,z):   # blocks of stone leaning on a house, always on the grid
    for bx,by,n in P:
        for i in range(n):
            q=(bx*7+(by-i)*3)%5-2; S.flat(s,lambda X,Y,x0=bx*16,y0=(by-i-1)*16,q=q:(-1.3 if X-x0==15 or Y-y0==15 else .9 if X==x0 or Y==y0 else 0)+q*.22+(N3[Y,X]-.5)*1.4,(bx*16,(by-i-1)*16,bx*16+15,(by-i-1)*16+15),z,'rock',(.1*q,-.3,1))
def boarddoor(x,y,w,h,z,lit=False):
    s.flat(lambda X,Y:None if Y<y-h+w and math.hypot(X-x,Y-(y-h+w))>w else (('iron',.1) if (math.hypot(X-x,Y-(y-h+w))>w-1.8 and Y<y-h+w) or abs(X-x)>w-1.8 else ('dwood',-.2 if (X-x+40)%4 else -1.9)),(x-w,y-h,x+w,y-1),z,'dwood')
""",g)
L4=_T4.split('\n'); exec('\n'.join(q for q in L4 if q.startswith(('hall=[k for k','tr=sec[','lf=sec['))))
SH=sec['shrine of the legendary weapons']; SH=SH[SH.index("s.flat("):].replace("[window(x,y,8,12,70) for x,y in ((500,84),(524,108),(504,132))]","")
exec('''
def bigchain(x0,y0,x1,y1,z,k=1.):   # one link seen from the front, the next one from the side
    L=math.hypot(x1-x0,y1-y0); n=int(L/(9.5*k)); ux,uy=(x1-x0)/L,(y1-y0)/L
    for i in range(n+1):
        cx,cy=x0+ux*(i+.5)*L/(n+1),y0+uy*(i+.5)*L/(n+1); s.k+=1
        if i%2: s.tube([(cx-uy*4*k*math.cos(q)+ux*7*k*math.sin(q),cy+ux*4*k*math.cos(q)+uy*7*k*math.sin(q)) for q in np.linspace(0,6.283,13)],[1.7*k]*13,z,'iron',lambda u,L:.35)
        else: s.tube([(cx-ux*6*k,cy-uy*6*k),(cx+ux*6*k,cy+uy*6*k)],[1.9*k,1.9*k],z+3,'iron',lambda u,L:-.1)
def hold(x,y,z=96): s.rect(x-6,y,x+6,y+13,z,'iron',lambda X,Y:.6 if Y==y or X==x-6 else -.7 if Y==y+13 or X==x+6 else (1.2 if (abs(X-x)==4 and Y in (y+2,y+11)) else -.1)); s.k+=1; s.ball(x,y-1,z+1,4,'iron',.2)
def keel(x0,x1,y,dp,f,z=94):   # the bottom of a ship under a platform. f: which end is the bow
    a,b=(x0,x1) if f>0 else (x1,x0); P=[(a-4*f,y),(b+18*f,y-3),(b+10*f,y+dp*.35),(b-14*f,y+dp*.78),(b-46*f,y+dp),(a+30*f,y+dp*.95),(a+6*f,y+dp*.6)]
    s.poly(P,z,'dwood',lambda X,Y:(-1.6 if (Y-y+int(X)//40)%8==0 else .15)+(-1.1 if (int(X)*5+(Y//8)*31)%67==0 else 0)-.7*(Y-y)/dp); s.tube([(b+18*f,y-3),(b+10*f,y+dp*.35),(b-14*f,y+dp*.8),(b-46*f,y+dp+1),(a+30*f,y+dp*.95+1)],[2,2,2.2,2.2,1.6],z+20,'wood',lambda u,L:-.4)
    n=int(abs(x1-x0)/44)
    for i in range(n): port(min(x0,x1)+30+i*42,y+dp*.3,z+8,3.4)
''',g)
TOPY=lambda x:roof(int(x)//16)*16-6
at(g,"""
for x,y in ((44,528),(130,528),(284,528),(340,480),(494,480),(534,480),(688,480),(1300,416),(1512,416),(1560,384),(1784,384)): bigchain(x,TOPY_(x),x,y,-46,1.3); hold(x,y)
for x0,x,y in ((640,734,448),(700,752,448),(1200,1152,448),(1250,1168,448)): bigchain(x0,TOPY_(x0),x,y,-48,1.75); hold(x,y,97)
bigchain(1010,TOPY_(1010),1080,448,-49,1.5)
keel(338,494,496,52,1); keel(530,688,496,44,-1); keel(1298,1518,432,58,1)
for a,b in ((40,206),): [beam(x,544,x+22,556,1.6,60,'dwood') for x in range(a,b-20,34)]; s.rect(a,555,b,559,62,'dwood',lambda X,Y:.4 if Y==555 else -.6)
""".replace('TOPY_','TOPY__'),0,0) if g.__setitem__('TOPY__',TOPY) is None else None
# ---- planks over the gaps, training place, lift
at(g,"""
for a,b in ((31,32),(74,78)):
    y=GRY(a); s.rect(a*16-3,y,b*16+2,y+3,95,'wood',lambda X,Y:(.8 if Y==y else -.3)+(-1.7 if X%9==0 else 0)); s.rect(a*16-3,y+4,b*16+2,y+7,93,'dwood')
rope(74*16-4,434,78*16+4,434,7,40,1.); rope(74*16-4,456,78*16+4,456,14,60,1.1); [beam(x,436+5*math.sin((x-1184)/64*3.14),x,449,.5,40,'rope') for x in range(1188,1248,9)]
for x in (1180,1250): s.rect(x-2,424,x+2,448,98,'wood',lambda X,Y:.3)
""".replace("GRY(a)","(30 if a<40 else 28)*16"),0,0)
at(g,tr+"""
s.rect(44,420,62,422,84,'wood'); [s.rect(x,422,x+1,447,83,'wood') for x in (46,60)]; [beam(x,420,x+(i-2)*1.5,404,.7,85,m) for i,(x,m) in enumerate(((48,'iron'),(51,'wood'),(54,'iron'),(57,'wood'),(60,'iron')))]
lantern(38,424,88,30,.8); lantern(166,424,88,34,.8); s.rect(166,418,167,447,60,'wood'); s.rect(38,418,39,447,60,'wood')
""",0,80)
at(g,LF,-380,282)
# ---- your own house: a big round boulder, hollow inside, with the bow of a ship as a roof over the door and its mast as a chimney
at(g,"""
s.k+=1; s.tube([(412,486),(410,450),(415,412),(408,372),(414,352)],[66,64,57,36,14],20,'rock',lambda u,L:-.5+.35*math.sin(L*.31),step=2.); s.tube([(372,484),(366,452),(376,428)],[24,19,8],54,'rock',lambda u,L:-.2+.3*math.sin(L*.4),step=1.5); s.tube([(462,484),(458,458),(448,436)],[18,13,5],56,'rock',lambda u,L:-.2,step=1.5)
pile([(21,30,3),(22,30,2),(29,30,2),(30,30,1)],86)
beam(424,372,424,290,2.4,88,'wood'); beam(404,316,444,316,1.2,89,'wood'); s.rect(415,300,433,309,92,'dwood',lambda X,Y:.6 if Y<302 else (-1.4 if (X-415)%4==0 else 0)); [rope(424+a*.15,298,424+a,372-abs(a)*.2,3,87,.6) for a in (-38,-20,22,40)]; s.poly([(407,318),(441,318),(437,334),(431,329),(425,338),(418,331),(411,340)],90,'bone',lambda X,Y:-1.7+(.5 if (X//4)%2 else 0)); lantern(424,303,95,24,.6)
s.poly([(362,418),(458,424),(484,404),(480,424),(462,440),(444,446),(384,446),(366,434)],98,'dwood',lambda x,y:(-1.7 if (y+x//16)%7==0 else .3)+(.4 if (x//13+y//7)%4==0 else 0)); s.tube([(360,417),(410,421),(460,423),(486,402)],[1.8,1.8,2,1.4],130,'wood',lambda u,L:.3); [port(x,433,104,2.6) for x in (386,404,440)]; beam(482,406,500,392,1.3,99,'wood')
boarddoor(404,480,11,33,112); s.rect(410,464,411,466,116,'gold',lambda X,Y:.6); window(438,452,12,14,112); s.rect(428,468,448,470,116,'dwood'); lantern(424,450,118,34,.8); [mush(x,468,117,.55,m,c) for x,m,c in ((432,'coral',(255,140,100)),(444,'teal',(90,255,220)))]
moss(366,460,417,128,41,7,.35); vine(372,436,478,100); window(398,384,10,12,86)
""",0,0)
# ---- the item shop: a whole ship that came down with its nose up and stands in the rock
at(g,"""
def hullup(X,Y):
    t=(480-Y)/214.; 
    if t<0 or t>1: return None
    c=590+10*t*t+3*math.sin(t*4); w=47*max(0,1-t**2.3)**.62; d=X-c
    if abs(d)>w: return None
    if abs(d)>w-2.6: return ('wood',.5 if d<0 else -.8)
    if abs(d)<2.2: return ('wood',.7 if d<0 else -.5)
    u=d/w*5.5; e=(Y+int(u+6)*23)%61
    return ('old' if N7[Y,X]>.74 else 'dwood',(-1.7 if abs(u-round(u))*w/5.5<.7 else .25)+(-1.5 if e==0 else 0)-.9*max(0,d/w)+.5*max(0,-d/w)-.2)
s.flat(hullup,(536,262,652,480),92,'dwood'); [s.tube([(590+10*t*t+3*math.sin(t*4)+a*47*(1-t**2.3)**.62*math.sin(q) ,480-214*t+3*math.cos(q)) for q in np.linspace(-1.5,1.5,9)],[1.1]*9,104,'iron',lambda u,L:-.3) for t in (.27,.55,.78) for a in (1,)]
[port(x,y,106,z) for x,y,z in ((570,404,5),(612,408,5),(574,352,4.4),(612,350,4.4),(596,312,3.6))]; [glow(x,y,16,.35) for x,y in ((570,404),(612,350))]
boarddoor(590,480,12,36,112); s.rect(596,462,597,464,116,'gold',lambda X,Y:.6)
s.poly([(548,436),(632,436),(642,450),(538,450)],120,'cloth',lambda x,y:(.2 if ((x-538)//9)%2 else -1.1)+(-.8 if y>447 else 0)); [s.rect(x,450,x+1,479,110,'wood') for x in (541,638)]
s.rect(536,464,570,479,114,'dwood',lambda X,Y:-1.5 if (X-536)%7==0 else 0); s.rect(534,461,572,464,118,'wood',lambda X,Y:.6 if Y<463 else -.4); [(s.k.__add__(1),s.ball(x,458,119,2.6,m,-.1,1.2)) for x,m in ((540,'copper'),(546,'coral'),(553,'bone'),(560,'kelp'),(567,'copper'))]
s.rect(612,464,640,479,114,'dwood',lambda X,Y:-1.5 if (X-612)%9==0 else -.2); [s.tube([(x,450),(x,455)],[.5,.5],122,'rope') or s.ball(x,457,123,1.9,m,.1,1.5) for x,m in ((618,'copper'),(625,'coral'),(632,'bone'))]
s.tube([(536,410),(536,424)],[.7]*2,96,'iron'); beam(552,410,532,408,1.2,96,'wood'); anchor(536,426,98,1.1); lantern(646,444,118,34,.8); beam(636,440,646,438,1.,117,'wood')
pile([(33,30,2),(34,30,1),(39,30,1),(40,30,3),(41,30,1)],88); moss(546,636,435,124,43,6,.3); moss(566,612,300,110,45,8,.5); vine(556,392,436,111); lantern(500,456,90,30,.7); s.rect(500,450,501,479,70,'wood')
# the town's open kitchen: a pot over a small fire between the houses
""",0,0)
# ---- the guild hall, on its own stalagmite. The board in front of it
at(g,"""
s.tube([(944,446),(946,380),(937,280),(945,180),(941,100),(946,34)],[96,70,40,22,14,2],-28,'rock',lambda u,L:-.55+.5*math.sin(L*.17)+.35*math.sin(L*.61),step=2.)
for i,(o,t,w) in enumerate(((-78,330,22),(-52,250,17),(-28,180,12),(30,150,12),(50,236,17),(80,336,22))): s.tube([(940+o*1.3,470),(940+o*1.05,(470+t)/2),(940+o*.86,t)],[w*1.4,w,1.6],22,'rock',lambda u,L:-.05+.4*math.sin(L*.15+i)*.6,step=1.8)
""",0,0)
H1=H0.replace("deck(206,434,246,Z,320); [beam(x,254,320+(x-320)*.55,316,3,Z-2) for x in (220,264,376,420)]; collar(320,60,262,Z+1)","").replace("('gold',2.1) if 2<k<9","(('gold',1.5) if (X-290)//10 in (1,4) else ('teal',-1.7)) if 2<k<9").replace("('gold',.6 if (Y//3)%2 else -.6)","('wood',.4 if (Y//3)%2 else -.8)").replace("('gold',.9 if Y%2==0 else -.5)","('wood',.5 if Y%2==0 else -.8)").replace("(320,117),(313,112)],Z+28,'gold',lambda X,Y:.6","(320,117),(313,112)],Z+28,'copper',lambda X,Y:.2").replace("(428,152)],[2.4,3,1.6],Z+26,'gold'","(428,152)],[2.4,3,1.6],Z+26,'wood'").replace("Z+27,3,'gold',.8","Z+27,3,'wood',.6").replace("glow(320,94,56,.7)","glow(320,94,40,.35)").replace("('gold',1.4) if abs(X-320)<3","('gold',.7) if abs(X-320)<2")
at(g,H1,620,202); at(g,QB.replace("rail(388,434,246,Z+36)","rail(392,428,246,Z-60)").replace("lantern(424,226","lantern(425,226"),620,202)
at(g,"""
pile([(45,28,4),(46,28,2),(66,28,2),(67,28,5),(68,28,3),(69,28,1)],150)
beam(1068,382,1090,330,3,140,'dwood'); beam(1096,384,1074,336,2.6,141,'dwood')
for x in (882,986): s.rect(x-6,433,x+6,434,168,'iron',lambda X,Y:.7); s.rect(x-5,435,x+5,437,168,'iron',lambda X,Y:-.1); s.rect(x-3,438,x+3,438,168,'iron',lambda X,Y:-.6); [beam(x+a*.4,438,x+a,447,.8,167,'iron') for a in (-5,0,5)]; glow(x,430,46,1.)
moss(862,1010,446,178,1,6,.3); moss(850,900,392,176,9,6,.5); moss(970,1030,392,176,10,6,.5); vine(1088,340,440,152)
""",0,0)
# ---- the smith: a cone of rock with fire in it, a ship's boiler on its side and a cannon for a chimney
at(g,"""
s.k+=1; s.tube([(1402,424),(1398,372),(1408,320),(1402,262),(1410,206),(1408,182)],[72,60,44,30,20,17],20,'rock',lambda u,L:-.55+.45*math.sin(L*.23)+.3*math.sin(L*.7),step=2.)
[s.tube([(1402+o,420),(1402+o*.8,370),(1402+o*.62,t)],[17,11,2],62,'rock',lambda u,L:-.25+.3*math.sin(L*.3+o),step=1.6) for o,t in ((-62,318),(-34,268),(42,276),(66,330))]
s.poly([(1392,188),(1426,186),(1422,178),(1396,179)],80,'coral',lambda X,Y:.9); s.poly([(1396,186),(1422,185),(1419,181),(1399,182)],82,'gold',lambda X,Y:1.4); glow(1408,176,46,.9,(255,130,60))
[s.flat(lambda X,Y,a=a,b=b,k=k:None if abs(X-(a+(Y-b)*.4*math.sin((Y-b)*.3+k)))>1 else ('gold',1.35 if (X+Y)%3 else .4),(a-9,b,a+9,b+n),118,'gold') for a,b,n,k in ((1404,196,26,1),(1412,196,15,2))]
pile([(81,26,2),(82,26,1),(91,26,4),(92,26,2),(93,26,1)],88)
boarddoor(1364,416,13,38,120); s.rect(1370,398,1371,400,124,'gold',lambda X,Y:.6); s.flat(lambda X,Y:None if not 13<math.hypot(X-1364,Y-391)<19 or Y>391 else ('iron',-.3 if int(math.atan2(Y-391,X-1364)*6)%2 else .5),(1344,370,1384,392),118,'iron')
s.flat(lambda X,Y:None if math.hypot(X-1420,(Y-398)*1.1)>21 and Y<398 or abs(X-1420)>21 else (('rock',.5 if int((math.atan2(Y-398,X-1420)*5))%2 else -.6) if (math.hypot(X-1420,(Y-398)*1.1)>16 and Y<398) or abs(X-1420)>16 else ('gold',1.9-(410-Y)*.09) if Y>395 else ('dwood',-2.3)),(1396,374,1444,411),119,'rock'); s.rect(1398,411,1444,415,121,'rock',lambda X,Y:.5 if Y<413 else -.6); glow(1420,400,66,1.25)
s.tube([(1446,360),(1472,362),(1494,360)],[17,18,17],70,'iron',lambda u,L:(-1. if int(L)%13==0 else -.1)); s.flat(lambda X,Y:None if math.hypot(X-1494,Y-360)>16 else ('iron',-1.3 if math.hypot(X-1494,Y-360)>13 else (.7 if (int(X)+int(Y))%6==0 else -.2)),(1477,343,1511,377),100,'iron'); [s.rect(x,376,x+4,415,72,'iron',lambda X,Y:-.4) for x in (1458,1486)]
s.tube([(1470,346),(1472,316),(1484,300),(1484,250)],[6,6,6,7],74,'iron',lambda u,L:(.6 if int(L)%17<2 else -.4)); s.tube([(1484,252),(1484,246)],[8.4,8.4],78,'iron',lambda u,L:.3); s.tube([(1446,368),(1438,376),(1440,396)],[2.4]*3,90,'copper',lambda u,L:-.2)
s.rect(1454,400,1476,403,126,'iron',lambda X,Y:.9 if Y<402 else .1); s.rect(1460,404,1470,409,125,'iron'); s.rect(1455,410,1475,415,125,'dwood')
slab(1476,378,1500,415,90,-.2); s.rect(1473,375,1503,378,92,'rock',lambda X,Y:.5); s.rect(1378,362,1380,372,116,'iron'); lantern(1340,376,124,34,.8); beam(1346,372,1338,370,1.,123,'wood'); [port(x,y,80,3.4) for x,y in ((1390,340),(1414,300))]; glow(1390,340,16,.35); vine(1346,320,380,112); moss(1336,1392,416,124,44,5,.3)
""",0,0)
# ---- the empty house nobody talks about: the high end of a ship, crooked, everything nailed shut. No light
at(g,"""
def crook(X,Y):
    t=(384-Y)/150.; c=1578+13*t*t; w=25-5*t+(5 if 262<Y<270 else 0); d=X-c
    if t<0 or t>1 or abs(d)>w: return None
    if abs(d)>w-3: return ('dwood',.4 if d<0 else -.9)
    if N7[Y,X]>.86: return ('dwood',-3)
    return ('dwood',(-1.7 if (Y+int(d)//14)%7==0 else -.35)+(-1.2 if (int(d)*5+(Y//7)*17)%37==0 else 0))
s.flat(crook,(1540,232,1626,384),100,'dwood'); oldroof([(1560,238),(1630,232),(1612,214),(1590,206),(1572,220)],112,31)
s.flat(lambda X,Y:None if abs(X-1580)>10 or Y<349 else ('dwood',-2.6 if abs(X-1580)<9 else -.6),(1569,348,1591,383),108,'dwood'); [beam(1580-12,y,1580+12,y+k,1.7,112,'wood') for y,k in ((354,5),(364,-6),(375,3))]
[s.rect(x-5,y,x+5,y+13,108,'dwood',lambda X,Y:-3) or beam(x-7,y+3,x+7,y+9,1.4,112,'wood') or beam(x-7,y+10,x+7,y+4,1.4,113,'wood') for x,y in ((1574,318),(1593,284),)]; s.rect(1586,240,1596,252,108,'dwood',lambda X,Y:-3 if X not in (1586,1596,1591) else -.8)
s.tube([(1612,384),(1609,366),(1615,350)],[3,2.2,.8],96,'dwood'); vine(1560,240,372,113); vine(1604,250,330,113); vine(1610,248,300,113); pile([(96,24,2),(97,24,1),(100,24,1)],90)
""",0,0)
# ---- the wall with the names of those who did not come back
NAMES=[]
at(g,"""
for by in range(6):
    for bx in range(4 if by<5 else 3):
        x0=1632+bx*16; y0=368-by*16; q=(bx*3+by*5)%5-2; S.flat(s,lambda X,Y,x0=x0,y0=y0,q=q:(-1.1 if X-x0==15 or Y-y0==15 else .6 if X==x0 or Y==y0 else 0)+q*.16-.2+(N3[Y,X]-.5)*1.1,(x0,y0,x0+15,y0+15),92,'rock',(.05*q,-.28,1))
r=np.random.default_rng(5); s.k+=1
for row in range(21):
    x=1636
    while x<1690:
        n=int(r.integers(5,13)); y=296+row*4
        if x+n<1692 and (y>=305 or x<1676): S.flat(s,lambda X,Y,y=y,n=n:-2.3 if (X*7+Y*3)%5 else None,(x,y,x+n,y+1),93,'rock',(0,-.25,1)); (r.random()<.14) and S.flat(s,lambda X,Y:-2.8,(x-1,y+1,x+n+1,y+1),94,'iron',(0,-.25,1))
        x+=n+int(r.integers(2,5))
S.flat(s,lambda X,Y:1.5 if (X*5+Y*3)%4 else None,(1668,376,1682,378),95,'rock',(0,-.25,1))
[(s.rect(x,383-k,x+1,383,120,'bone',lambda X,Y:-.2), s.rect(x,381-k,x,382-k,121,'gold',lambda X,Y:1.5), glow(x,381-k,15,.6)) for x,k in ((1634,4),(1641,3),(1647,5),(1689,4),(1693,3))]; s.k+=1; s.ball(1654,382,120,2.4,'iron',-.3,.7); s.tube([(1662,383),(1666,379),(1663,377)],[.7,.6,1.2],120,'coral')
moss(1630,1680,288,96,47,8,.5); vine(1692,300,362,97)
""",0,0)
at(g,SH,1218,144)
# ---- hanging things, lamps between the houses, moss on the edges of the blocks
at(g,"""
for a,b,y,z,sd in ((32,205,532,97,1),(338,420,484,97,2),(480,540,484,97,3),(728,800,452,97,4),(1050,1160,452,97,5),(1270,1330,420,97,6),(1450,1510,420,97,7),(1640,1784,388,97,8)): moss(a,b,y,z,sd,8,.32)
cluster(330,482,99,1); cluster(700,464,99,2,'coral',(255,140,100)); cluster(1130,447,99,3); cluster(1512,415,99,4,'coral',(255,140,100)); cluster(1782,383,99,5); cluster(60,527,99,6)
for x,y,z in ((44,527,99),(196,527,99),(486,479,99),(660,479,99),(742,447,99),(1140,447,99),(1300,415,99),(1620,383,99),(1774,383,99)): fern(x,y,z,.8)
for (x0,y0,x1,y1,sg,n) in ((250,440,350,420,12,1),(486,402,540,412,8,1),(640,404,822,384,18,2),(1084,356,1186,424,8,1),(1250,424,1340,370,12,1),(1500,350,1556,300,10,0)):
    f=rope(x0,y0,x1,y1,sg,132,.6)
    for i in range(n): a,b=f((i+1)/(n+1)); lantern(a,b+3,134,22,.55)
""",0,0)
LAMPNEW=[[1216,436]]
HC=860
def sun(x,y):   # the last light of the day, through a hole far above: one strong slanting beam that ends on the hall
    c=HC+(y+60)*.17; w=70+y*.13; e=np.clip(1.25-np.abs(x-c)/w,0,1); return 1.05*np.clip(e*2.4,0,1)*np.clip(1.2-y/760,0,1)
AMB5=np.array((.165,.175,.205)); town=store('town',shade(g,amb=AMB5,sun=sun)); META['lamps']=g['LAMPS']; META['fires']=[[882,429],[986,429]]; META['smoke']=[[1408,176],[1484,244],[424,288]]; META['ghost']=[1586,240,10,12]
for k in folk5.KIND: q=folk5.sheet(plain,lambda gg:shade(gg)[0],k); save('f_'+k,q,40)
save('marl',folk5.marlsheet(plain,lambda gg:shade(gg)[0]),40)
def small(n,w,h,code,c=24): q=plain(w,h); exec(code,q); save(n,shade(q)[0],c)
small('plank',16,8,"s.rect(0,0,15,2,20,'wood',lambda X,Y:.8 if Y==0 else -.2); s.rect(0,3,15,5,18,'dwood',lambda X,Y:-.4); s.rect(3,1,3,1,30,'iron',lambda X,Y:1); s.rect(12,1,12,1,30,'iron',lambda X,Y:1)")
small('rot',16,8,"s.flat(lambda X,Y:None if (X in (4,5) and Y<2) or (X==10 and Y>1) or (X>13 and Y<1) else ('wood',(.2 if Y==0 else -1.)+(-1.4 if X in (3,6,9,11) else 0)),(0,0,15,3),20,'wood'); s.rect(1,4,3,5,18,'kelp',lambda X,Y:0)")
small('wheel',112,112,"[beam(56,56,56+50*math.cos(a),56+50*math.sin(a),1.6,10,'wood') for a in np.linspace(0,6.283,9)[:-1]]; s.tube([(56+46*math.cos(a),56+46*math.sin(a)) for a in np.linspace(0,6.4,40)],[2.4]*40,14,'iron',lambda u,L:.5 if int(L)%9<5 else -.6); s.tube([(56+22*math.cos(a),56+22*math.sin(a)) for a in np.linspace(0,6.4,24)],[1.4]*24,12,'wood'); s.k+=1; s.ball(56,56,30,6,'iron',.2); [(s.k.__add__(1),s.ball(56+50*math.cos(a),56+50*math.sin(a),32,3.2,'rope',.4)) for a in np.linspace(0,6.283,5)[:-1]]",32)
small('jar',12,14,"s.k+=1; s.ball(6,8,10,4.6,'copper',.1,1.1); s.rect(4,1,7,4,14,'wood',lambda X,Y:.3 if Y==1 else -.4)")
rest=_T4[_far:].replace("(1408,560+288+10+186)","(TWD,THT+288+10+186)").replace("Image.new('RGBA',(1408,560),(12,13,18,255))","Image.new('RGBA',(TWD,THT),(9,10,13,255))").replace("im.paste(hallp,(0,566))","im.paste(hallp,(0,THT+6))").replace("(X,858)","(X,THT+298)").replace("(700,560)","(700,THT)").replace("town4.py","town5.py").replace("AMB=","AMB=")
GH="""pg=room('ghost',256,\"\"\"
s.rect(20,60,48,90,24,'dwood',lambda X,Y:-2.6); [beam(18,y,52,y+k,2.4,60,'wood') for y,k in ((98,6),(112,-7),(126,5),(138,-3))]
for y in (44,66,88):
    s.rect(70,y,250,y+2,50,'wood',lambda X,Y:.4 if Y==y else -.6)
r=np.random.default_rng(12)
for y in (44,66,88):
    x=76
    while x<246:
        if not (y==88 and 120<x<206): lantern(x,y-6,56,15,.42); s.rect(x-1,y+3,x+2,y+6,58,'bone',lambda X,Y:-.3)
        x+=int(r.integers(10,15))
s.rect(140,128,206,143,60,'dwood',lambda X,Y:.2 if Y<130 else -.5); s.rect(142,122,204,130,62,'cloth',lambda X,Y:.2 if Y<124 else (-.3 if (X//7)%2 else -.9)); s.k+=1; s.ball(198,121,64,6,'bone',-.2,.6); s.rect(206,108,210,143,64,'wood'); s.rect(136,118,140,143,64,'wood')
s.rect(222,126,244,128,60,'wood'); [s.rect(x,129,x+1,143,60,'wood') for x in (224,241)]; lantern(233,121,66,60,.8); s.rect(84,140,122,143,40,'cloth',lambda X,Y:-.7); vine(60,26,70,40)
\"\"\")
"""
rest=rest.replace("pp=IT[",GH+"pp=IT[",1); assert "room('ghost'" in rest
rest=rest.replace("lantern(166,102,64,46,.8)","lantern(150,113,64,46,.8)").replace("lantern(112,106,78,46,.9)","lantern(112,109,78,46,.9)"); assert 'lantern(150,113' in rest
rest=rest.replace("RA=np.array((.12,.125,.17))",'''_w5=world
def world(w,h):
    g=_w5(w,h)
    if h in (288,176) and w>=256: ground(g,lambda x,f=256 if h==288 else 144:f,24)
    return g
_bo=boards
def boards(*a):   # the inside too: greyer and browner
    r=_bo(*a); l=(r*np.array((.3,.59,.11))).sum(2,keepdims=True); return ((r-l)*.6+l)*.9
RA=np.array((.09,.095,.125))'''); assert '_bo=' in rest
exec(rest)
