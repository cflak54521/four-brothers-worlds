# © 2026 Isaac Flake. All Rights Reserved.
# idea B of the health crystal, redder and with real stone details: python3 crystal2.py OUT.png
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crystal1.py'), encoding='utf8').read().split('S = 4; CW')[0]
OUT = sys.argv[1]; sys.argv = ['', '', OUT]; exec(src)
RED = [(26,7,9),(70,13,16),(122,24,24),(172,40,34),(206,74,56),(226,122,94)]
H, W = 30., 21.
P = diamond(W, H, 7, .1, 11, [((-.3,.2,.9),12.8),((.7,-.42,.55),14.6),((-.55,-.5,.6),15.6),((.25,.55,.75),14.2)])
X, Y = xx-L/2, yy-L/2-.5; M, ID, N, Z = solid(P, X, Y); lit = np.clip((N*SUN).sum(-1), 0, 1)
def vor(s, n, sx=1., sy=1.):                       # broken stone: many small flat splinters; gives the splinter and how near its border is
    px = np.array([h2(k, 1., s) for k in range(n)])*50-25; py = np.array([h2(k, 2., s) for k in range(n)])*70-35
    d = np.stack([np.hypot((X-px[k])*sx, (Y-py[k])*sy) for k in range(n)]); o = np.sort(d, 0); return d.argmin(0), o[1]-o[0]
SP, SE = vor(3, 26, 1.25, .8); TP, TE = vor(8, 60)
def crystal(hp, rind):
    img = back(); ring(img, .75); low = 1-hp; lvl = L/2 + H - hp*2*H
    brk = lvl + (h2(TP*1., 4.)-.5)*11*min(1, 4*low*hp+.25) + (noise(xx*.5, xx*0+4, 8)-.5)*3; brk = np.where(hp > .99, -99, brk); keep = M & (yy >= brk)
    # the hollow it leaves in the rock: dark, with a faint lit lower edge, so you see how much is gone
    lost = M & ~keep; img[lost] = img[lost]*.40; img[lost & ~np.roll(M,-1,1)] += 13; img[lost & ~np.roll(M,1,1)] *= .5
    v = .20 + lit*.60 + (h2(SP*1., 7.)-.5)*.17 + (fbm(xx*.11, yy*.11, 2)-.5)*.34 + (noise((xx+yy*.3)*.15, (yy-xx*.35)*.8, 5)-.5)*.12 - np.clip(Y/H, 0, 1)*.06
    col = ramp(v, RED)
    veil = fbm(xx*.16+3, yy*.07, 61); m = (veil > .60); col[m] = col[m]*.72 + np.array([150,92,78])*.28*(.5+lit[m][:,None])      # milky veils inside
    old = (SE < .55) & (h2(SP*1., 9.) > .45); col[old] *= .60                                                     # old healed cracks, always there
    new = (SE < .5+1.0*low) & (h2(SP*1., 3.) < low*1.25) | cracks(X, Y, low*1.5, 21); col[new] *= .30             # fresh ones, more the more you are hurt
    lip = np.roll(new, 1, 0) & np.roll(new, 1, 1) & ~new; col[lip] = np.minimum(255, col[lip]*1.22+6)
    pit = h2(np.floor(xx), np.floor(yy), 12) > .975; col[pit] *= .55
    if rind:                                                                                                    # raw rock still grown onto it
        rk = (fbm(xx*.13, yy*.13, 77) + np.clip((Y-6)/H, -.4, 1)*.34 - np.clip(-X, 0, 30)*.004 > .70) | ((SP % 9 == 4) & (Y > -4))
        rc = ramp(.18+lit*.45+(fbm(xx*.3, yy*.3, 70)-.5)*.6, [(16,14,15),(40,36,35),(70,63,58),(104,94,84)]); e = rk & ~np.roll(rk,1,0); rc[e] *= 1.2; col = np.where(rk[...,None], rc, col); g = ~rk & np.roll(rk,1,0); col[g] *= .55
    face = keep & (yy < brk + 3.5 + 4*h2(TP*1., 6.)) & (hp < .99)                                               # the fresh break: splintered, brightest red = how much is left
    col[face] = ramp(.50+h2(TP*1., 5.)*.42 - (TE < .7)*.28, RED)[face]; top = keep & ~np.roll(keep,1,0) & (hp < .99); col[top] = np.array([232,132,102])
    img[keep] = col[keep]
    for k in range(int(low*16)):
        cx = L/2+(h2(k,1.)-.5)*46; cy = L/2+27.5-abs(cx-L/2)*.18-h2(k,2.)*3; s = 1.2+h2(k,3.)*2; m = (np.abs(xx-cx)+np.abs(yy-cy)*1.4 < s) & ~M; img[m] = ramp(.38+.2*((yy-cy) < 0)+.2*h2(k,4.)*np.ones((L,L)), RED)[m]
    dn = keep & ~(np.roll(keep,-1,0) & np.roll(keep,-1,1)); up = M & keep & ~np.roll(M,1,1); img[dn] *= .60; img[up] = np.minimum(255, img[up]*1.12)
    return Image.fromarray(np.clip(img, 0, 255).astype('uint8'))
S = 4; C = L*S; G = 14; LW = 130; T = 36; F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
HP = [1., .75, .5, .25, .1]; im = Image.new('RGB', (LW+5*(C+G)+G, 2*(C+G)+T+G+130), (17,16,18)); d = ImageDraw.Draw(im)
for k, hp in enumerate(HP): d.text((LW+k*(C+G)+C/2, 22), f'{round(hp*100)} health', (190,184,176), F(20), anchor='mm')
for r, t in enumerate(['1\nred stone,\ncracked', '2\nthe same,\nraw rock still\ngrown on it']):
    y = T+G//2+r*(C+G); d.multiline_text((14, y+C/2), t, (190,184,176), F(17), anchor='lm', spacing=6)
    for k, hp in enumerate(HP): im.paste(crystal(hp, r).resize((C,C), Image.NEAREST), (LW+k*(C+G), y))
y = T+G//2+2*(C+G)-2; d.multiline_text((14, y+66), 'as small\nas in the\ngame', (190,184,176), F(17), anchor='lm', spacing=6)
for k, hp in enumerate(HP):
    for r in (0, 1): im.paste(crystal(hp, r).resize((132,132), Image.NEAREST), (LW+k*(C+G)+16+r*148, y))
im.save(OUT)
