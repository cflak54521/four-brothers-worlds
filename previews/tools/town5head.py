# © 2026 Isaac Flake. All Rights Reserved.
# the first half of town5.py: the helpers of town4.py with greyer, browner colours, and a plain canvas without bending for small figures
# (whoever uses this sets __file__ to a file in this folder first)
import os as _o
_T4=open(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'town4.py')).read(); _cut=_T4.index("# ---------------------------------------------------------------- the town on five steps")
_T4=_T4.replace("g['s']=M();","g['s']=M(); g['WX'],g['WY']=WX,WY;"); assert "g['WY']=WX,WY" in _T4
_T4=_T4.replace("+(N3-.5)*.4+(N7-.5)*.5+BY*.12","+(N3-.5)*.22+(N7-.5)*.34+BY*.1")   # calmer stone (Caleb 2026-12-28)
_T4=_T4.replace("q=np.floor(lum*13+b*.9+.05)/13","q=np.floor(lum*LV[0]+b*LV[1]+.05)/LV[0]"); assert "LV[0]" in _T4; LV=[13,.9]
_cut=_T4.index("# ---------------------------------------------------------------- the town on five steps")
_far=_T4.index("# ---------------------------------------------------------------- far behind")
exec(_T4[:_cut])
def _mute(g):   # greyer and browner, like old stone (Caleb 2026-12-28)
    e=g['e']; N,PAL=e['N'],e['PAL']
    for n,sat,dim,tint in (('wood',.5,.86,(1.02,1,.97)),('dwood',.5,.9,(1.02,1,.98)),('old',.5,.9,(1,1,1)),('copper',.55,.85,(1,1,1)),('rust',.6,.85,(1,1,1)),('kelp',.55,.74,(1.03,1,.94)),('cloth',.62,.82,(1,1,1)),('teal',.6,.82,(1,1,1)),('coral',.62,.8,(1,1,1)),('rock',1,.92,(1.04,1,.94)),('iron',.8,.92,(1,1,1)),('rope',.7,.9,(1,1,1)),('bone',.8,.84,(1,1,1)),('gold',.8,.9,(1,1,1))):
        if n not in N: continue
        i=N[n]; PAL[i]=[tuple(min(255,max(0,((c-l)*sat+l)*dim*t)) for c,t in zip(p,tint)) for p in PAL[i] for l in (p[0]*.3+p[1]*.59+p[2]*.11,)]
    return g
_w4=world
def world(w,h): return _mute(_w4(w,h))
def ground(g,floor,soft=30):   # near the floor nothing is bent up or down, so that everything really stands on it
    h,w=g['WY'].shape; y=np.arange(h)[:,None]; f=np.array([floor(x) for x in range(w)])[None,:]; k=np.clip((f-y-4)/soft,0,1); g['WY'][:]=np.round(g['WY']*k,2)
def plain(w,h):
    g={'__name__':'t','HERE':here}; exec(helpers.replace("W,H=640,360","W,H=%d,%d"%(w,h)),g); g['s']=g['S'](); g['LAMPS']=[]; return _mute(g)

def plainly(g):   # no random spots in the stone (Caleb 2026-12-28, box 77: "only edges and a few cracks")
    for k in ('N3','N7','BY'): g[k][:]=.5 if k!='BY' else 0
    LV[:]=[30,0.]
