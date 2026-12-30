# © 2026 Isaac Flake. All Rights Reserved.
# three ideas for the new health crystal beside the old one: python3 crystal1.py DIR_OF_crystalnow OUT.png
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
D, OUT = sys.argv[1], sys.argv[2]
L = 78                                  # dots of one picture; one dot = 2 dots of the screen, as big as in the game
yy, xx = np.mgrid[0:L, 0:L] + 0.5
def h2(a, b, s=0): v = np.sin(a*127.1 + b*311.7 + s*74.7)*43758.5453; return v - np.floor(v)
def noise(x, y, s=0):
    i, j = np.floor(x), np.floor(y); f, g = x-i, y-j; f = f*f*(3-2*f); g = g*g*(3-2*g)
    return (h2(i,j,s)*(1-f)+h2(i+1,j,s)*f)*(1-g) + (h2(i,j+1,s)*(1-f)+h2(i+1,j+1,s)*f)*g
def fbm(x, y, s=0): return noise(x,y,s)*.55 + noise(x*2.1,y*2.1,s+1)*.3 + noise(x*4.3,y*4.3,s+2)*.15
def solid(planes, X, Y):
    """front of a body cut out of flat planes: which face, its direction, inside or not"""
    zf = np.full((L,L), 1e9); zb = np.full((L,L), -1e9); ID = np.zeros((L,L), int)
    for k, (n, d) in enumerate(planes):
        if abs(n[2]) < 1e-3: continue
        z = (d - n[0]*X - n[1]*Y)/n[2]
        if n[2] > 0: m = z < zf; ID[m] = k; zf = np.minimum(zf, z)
        else: zb = np.maximum(zb, z)
    N = np.array([p[0] for p in planes]); return zf > zb, ID, N[ID], zf
def diamond(W, H, sides, rot, seed, cuts=()):
    P = []; R = np.random.RandomState(seed)
    for up in (-1, 1):
        for k in range(sides):
            a = rot + (k + R.uniform(-.22,.22) + (.5 if up > 0 else 0))*2*np.pi/sides
            n = np.array([np.cos(a)/W, up/H*R.uniform(.92,1.06), np.sin(a)/W]); s = np.linalg.norm(n); P.append((n/s, R.uniform(.95,1.05)/s))
    for n, d in cuts: n = np.array(n, float); n /= np.linalg.norm(n); P.append((n, d))
    return P
SUN = np.array([-.55,-.62,.56]); SUN /= np.linalg.norm(SUN)
def ramp(v, C):
    v = np.clip(v, 0, .999)*(len(C)-1); i = v.astype(int); f = np.round((v-i)[...,None]*3)/3; C = np.array(C, float); return C[i]*(1-f) + C[i+1]*f
BLOOD = [(20,8,10),(48,14,17),(84,24,25),(118,38,34),(150,66,54)]
DEAD = [(16,15,17),(31,29,31),(48,45,46),(66,62,61),(84,79,76)]
ROCK = [(12,11,13),(26,24,26),(43,40,40),(62,58,55),(84,78,72)]
def cracks(X, Y, amount, s):
    a = np.abs(fbm(X*.085, Y*.06, s)-.5); return a < .016*amount
def back():
    n = fbm(xx*.12, yy*.12, 9); r = np.hypot(xx-L/2, yy-L/2); v = .16 + n*.30 - np.clip((r-28)/60, 0, .3) - (r < 31)*.09
    return ramp(v, ROCK)
def ring(img, f):
    r = np.hypot(xx-L/2, yy-L/2); a = (np.arctan2(xx-L/2, -(yy-L/2))/(2*np.pi)) % 1; m = (r > 33) & (r < 35.6); on = m & (a <= f)
    img[m] = (24,22,21); n = noise(xx*.6, yy*.6, 3)[...,None]; img[on] = (np.array([146,116,58])*(.75+.4*n))[on]
def draw(kind, hp):
    img = back(); ring(img, .75); X, Y = xx-L/2, yy-L/2-.5; H, W = 29.5, 20.; low = 1-hp
    cuts = {'A': [((-.5,-.35,.8),13.4),((.62,.3,.72),13.2)], 'B': [((-.3,.2,.9),12.6),((.7,-.42,.55),14.4)], 'C': [((-.1,-.1,1),14.6)]}[kind]
    P = diamond(W, H, {'A':6,'B':7,'C':5}[kind], {'A':.35,'B':.1,'C':.62}[kind], {'A':4,'B':11,'C':7}[kind], cuts)
    M, ID, N, Z = solid(P, X, Y); lit = np.clip((N*SUN).sum(-1), 0, 1)
    g = fbm(xx*.10+ID*3.1, yy*.10, 2); st = noise(xx*.12+ID*5, (yy+xx*.25)*.75, 5)               # clouds and growth lines in the stone
    v = .10 + lit*.62 + (g-.5)*.38 + (st-.5)*.13 - np.clip(Y/H, 0, 1)*.10
    lvl = L/2 + H - hp*2*H; wav = lvl + (noise(xx*.16, yy*0+2, 6)-.5)*3
    sh = ((X-2)/19)**2 + ((Y-H*.72)/12)**2 < 1; img[sh & ~M] *= .72
    if kind == 'A':                                                                                # dull garnet; the empty part is dead grey stone
        full = yy >= wav; col = np.where(full[...,None], ramp(v+.04, BLOOD), ramp(v*.72, DEAD))
        e = M & (np.abs(yy-wav) < .8) & (hp < .99); col[e] = (176,84,62)
        c = cracks(X, Y, .55+low*1.9, 14) & (low > .1); col[c] *= .42
        img[M] = col[M]
    if kind == 'B':                                                                                # it breaks from the top: what is lost is gone, only its hollow stays
        brk = lvl + (fbm(xx*.17, xx*0+4, 8)-.5)*13; brk = np.where(hp > .99, -99, brk); keep = M & (yy >= brk)
        img[M & ~keep] = img[M & ~keep]*.42; b0 = M & ~keep & (np.roll(M,1,0)==0); img[b0] *= .5
        col = ramp(v+.05, BLOOD); face = keep & (yy < brk+4+3*noise(xx*.3, yy*.3, 7)) & (hp < .99)
        col[face] = ramp(.62+(noise(xx*.45, yy*.45, 8)-.5)*.75, BLOOD)[face]; c = cracks(X, Y, low*1.7, 21); col[c] *= .45; img[keep] = col[keep]
        for k in range(int(low*11)):                                                               # broken pieces lie at the foot
            cx, cy, s = L/2+(h2(k,1.)-.5)*40, L/2+24+h2(k,2.)*4, 1.2+h2(k,3.)*1.7; m = (np.abs(xx-cx)+np.abs(yy-cy)*1.3 < s) & ~keep; img[m] = ramp(np.full((L,L), .35+.35*h2(k,4.)), BLOOD)[m]
    if kind == 'C':                                                                                # a clouded dark crystal, the blood moves inside it
        shell = ramp(v*.80, [(13,12,15),(30,27,32),(52,46,52),(80,70,74),(112,100,100)]); full = yy >= wav
        depth = np.clip((Z/15), 0, 1); q = fbm(xx*.13, yy*.09, 31)*.9 + .1; core = ramp(.12+depth*.42*q*1.7+lit*.2, BLOOD)
        col = np.where(full[...,None], core*.86+shell*.22, shell*.75); e = M & (np.abs(yy-wav) < .8) & (hp < .99); col[e] = (168,62,48)
        c = cracks(X, Y, low*1.8, 40); col[c] = col[c]*.4+np.array([20,16,16]); img[M] = col[M]
        for k in range(4):                                                                         # rough stone holds it like a claw
            a = [-2.5,-.65,.62,2.55][k]; t = X*np.cos(a)+Y*np.sin(a); u = np.abs(-X*np.sin(a)+Y*np.cos(a)); w = (t-15.5)*.42+(noise(xx*.4, yy*.4, k)-.5)*2.4; m = (t > 16.5) & (t < 32) & (u < w); img[m] = ramp(.32+(fbm(xx*.22, yy*.22, 50)-.5)*.9+(-X-Y)[...]*.006, ROCK)[m]
    # a worn edge, no black line: only darker on the side away from the light
    dn = M & ~(np.roll(M,-1,0) & np.roll(M,-1,1)); up = M & ~(np.roll(M,1,0) & np.roll(M,1,1)); img[dn] *= .62; img[up] = np.minimum(255, img[up]*1.14)
    return Image.fromarray(np.clip(img, 0, 255).astype('uint8'))
S = 4; CW, RH = L*S, L*S; T = 34; G = 18; LW = 150
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
im = Image.new('RGB', (LW+3*(CW+G)+G, 4*(RH+G)+T+G), (17,16,18)); d = ImageDraw.Draw(im)
for k, t in enumerate(['full', 'half', 'almost dead']): d.text((LW+k*(CW+G)+CW/2, 24), t, (190,184,176), F(20), anchor='mm')
for r, (n, t) in enumerate([('now','NOW'),('A','A\nold garnet,\nempty part\nis dead stone'),('B','B\nbreaks from\nthe top,\npieces fall'),('C','C\ndark crystal,\nblood inside,\nheld by rock')]):
    y = T+G/2+r*(RH+G); d.multiline_text((16, y+RH/2), t, (190,184,176), F(18), anchor='lm', spacing=6)
    for k, hp in enumerate([1., .55, .15]):
        p = Image.open(f'{D}/now{round(hp*100)}.png').convert('RGB') if n == 'now' else draw(n, hp); im.paste(p.resize((CW,RH), Image.NEAREST), (int(LW+k*(CW+G)), int(y)))
im.save(OUT)
