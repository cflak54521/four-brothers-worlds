# © 2026 Isaac Flake. All Rights Reserved.
# builds 3d/sounds.js out of free recordings (CC0): python3 -I mksounds.py <package>/public/sounds OUT.js
# source: npm game-sound-effects 0.2.6 (CC0: Kenney "Impact Sounds"/"RPG Audio", OpenGameArt, Freesound). Only stone, wood, water, steps
import sys, subprocess, base64, json, os
import numpy as np
D, OUT = sys.argv[1], sys.argv[2]; SR = 32000
def load(n):
    if not os.path.exists(f'{D}/{n}.mp3'): n = 'freesound/' + n.split('/')[1]
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(b, dtype='<i2').astype(float) / 32768; return x / (abs(x).max() + 1e-9)
def rate(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def lp(x, f):
    s = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(s / (1 + (q / f) ** 4) ** .5, len(x))
def mixl(*L):   # (sound, loudness, starts at)
    n = max(len(x) + int(a * SR) for x, v, a in L); o = np.zeros(n)
    for x, v, a in L: i = int(a * SR); o[i:i + len(x)] += x * v
    o = np.tanh(o * 1.25); k = min(len(o), int(.03 * SR)); o[-k:] *= np.linspace(1, 0, k); return o / abs(o).max() * .92
def fade2(x): x = x.copy() / (abs(x).max() + 1e-9); n = min(len(x) // 3, int(.12 * SR)); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
I, G = 'impact-sounds/', 'opengameart/'; S = {}
S['step'] = [mixl((rate(load(I + f'footstep_concrete_00{i}'), .72), .75, 0), (rate(load(I + f'impactSoft_heavy_00{i}'), .95), .8, 0), (rate(load(I + f'footstep_concrete_00{(i + 2) % 5}'), 1.1), .22, .045)) for i in range(5)]
S['wstep'] = [mixl((rate(load(I + f'footstep_wood_00{i}'), .78), 1, 0), (lp(rate(load(I + f'impactPlank_medium_00{i}'), .8), 1800), .30, .01), (rate(load(I + f'footstep_concrete_00{i}'), .7), .28, 0)) for i in range(5)]
S['hit'] = [mixl((rate(load(I + f'impactPunch_heavy_00{i}'), .82), .9, 0), (rate(load(I + f'impactMining_00{i}'), .85), .9, 0), (rate(load(I + f'footstep_concrete_00{i}'), .55), .8, 0), (rate(load(I + f'footstep_concrete_00{(i + 1) % 5}'), .9), .25, .13), (rate(load(I + f'footstep_concrete_00{(i + 3) % 5}'), 1.2), .14, .24)) for i in range(5)]
S['boom'] = [mixl((rate(load(G + f'ground_slam-{i + 1}'), .55), .9, 0), (rate(load(I + f'impactMining_00{i}'), .5), 1, 0), (rate(load(I + f'impactSoft_heavy_00{i}'), .55), .9, .02), (rate(load(I + f'footstep_concrete_00{i}'), .6), .35, .22), (rate(load(I + f'footstep_concrete_00{(i + 2) % 5}'), .8), .22, .39), (rate(load(I + f'footstep_concrete_00{(i + 4) % 5}'), 1.0), .12, .6)) for i in range(5)]
S['crack'] = [mixl((rate(load(I + f'impactMining_00{i}'), 1.2), .8, 0), (rate(load(I + f'footstep_concrete_00{i}'), .8), .9, 0), (rate(load(I + f'footstep_concrete_00{(i + 1) % 5}'), 1.2), .3, .09), (rate(load(I + f'footstep_concrete_00{(i + 2) % 5}'), 1.5), .2, .17)) for i in range(5)]
S['crackw'] = [mixl((rate(load(G + f'wood_chop-{i + 2}'), .72), 1, 0), (rate(load(I + f'impactPlank_medium_00{i}'), .85), .8, .01), (rate(load(I + f'impactWood_heavy_00{i}'), .8), .7, 0), (rate(load(G + f'wood_chop-{(i + 1) % 4 + 2}'), 1.1), .35, .07), (rate(load(I + f'impactPlank_medium_00{(i + 2) % 5}'), 1.2), .25, .26)) for i in range(4)]
dr = []
for i in range(1, 4):
    x = load(f'freesound/drip-{i + 1}'); p = int(np.argmax(abs(x))); y = x[max(0, p - 160):p + int(.55 * SR)] * 1.0; y = y * np.exp(-np.arange(len(y)) / SR / .22); y[:120] *= np.linspace(0, 1, 120)[:len(y)]; dr.append(mixl((y, 1, 0)))
S['drip'] = dr
S['creak'] = [mixl((lp(rate(load(f'rpg-audio/creak{i}'), r), 1500), 1, 0), (lp(rate(load(f'rpg-audio/creak{i % 3 + 1}'), r * .8), 900), .5, .1)) for i, r in [(1, .42), (2, .45), (3, .30), (2, .34)]]
S['splash'] = [mixl((rate(load(G + f'splash-{i}'), r), 1, 0)) for i, r in [(1, .8), (2, .8), (5, .75), (3, .85)]]
S['wade'] = [mixl((lp(rate(load(G + n), r), 3500), 1, 0)) for n, r in [('swim-1', .8), ('swim-1', .68), ('splash-4', .7), ('splash-1', .62)]]
S['bub'] = [mixl((rate(load(G + f'bubbles-{i}'), .75), 1, 0)) for i in (2, 3, 5)]
def rattle(x, hz):
    t = np.arange(len(x)) / SR; return x * (.35 + .65 * np.abs(np.sin(np.pi * hz * t + 1.5 * np.sin(5 * t))) ** 1.5)
S['growl'] = [mixl((rattle(rate(load(G + f'roar-{i}'), r), 24), 1, 0), (lp(rate(load(I + f'impactMining_00{i % 5}'), .5), 700), .3, .15)) for i, r in [(2, .62), (4, .45), (5, .42)]]
S['scream'] = [mixl((rattle(rate(load(G + f'roar-{i}'), r), 31), 1, 0), (rate(load(G + f'roar-{i}'), r * .7), .5, .05)) for i, r in [(1, .72), (3, .68)]]
a, b = load(G + 'water_flow-3'), load(G + 'water_flow-2'); n = int(5.5 * SR); y = a[:n + SR] * .8 + rate(b, .7)[:n + SR] * .7; f = np.linspace(0, 1, SR); y[:SR] = y[:SR] * f ** .5 + y[n:n + SR] * (1 - f) ** .5; y = y[:n]; S['rush'] = [y / abs(y).max() * .9]
# ---- his choices (box 121): steps 1, hits 11, walking in water 16, shooting out 21; wood and roars: none yet
S['step'] = [mixl((load(I + f'footstep_concrete_00{i}'), .8, 0)) for i in range(5)]
S['wstep'] = [mixl((load(I + f'footstep_concrete_00{i}'), .75, 0), (lp(rate(load(I + f'footstep_wood_00{i}'), .9), 900), .35, 0)) for i in range(5)]
S['hit'] = [mixl((rate(load(I + f'impactPunch_heavy_00{i}'), .65), .9, 0), (rate(load(I + f'impactSoft_heavy_00{i}'), .7), .85, 0)) for i in range(5)]
S['wade'] = [mixl((rate(load(G + 'splash-4'), r), .9, 0)) for r in (1, .85, .72, .92)]
S['wrun'] = [mixl((rate(load(G + 'splash-4'), r), .8, 0), (rate(load(G + n), q), .55, .04)) for r, n, q in [(.8, 'splash-2', .85), (.7, 'splash-5', .8), (.9, 'splash-1', .75)]]
S['wturn'] = [mixl((lp(rate(load(G + 'swim-1'), r), 3000), .8, 0)) for r in (.75, .62, .9)]
S['wfist'] = [mixl((rate(load(G + 'splash-5'), r), .9, 0), (rate(load(G + 'splash-4'), .6), .6, .02)) for r in (.75, .65)]
S['wjump'] = [mixl((rate(load(G + 'splash-3'), .8), .9, 0), (rate(load(G + 'splash-4'), .5), .8, 0))]
S['wdive'] = [mixl((lp(rate(load(G + 'splash-4'), .5), 1200), 1, 0), (rate(load(G + 'bubbles-2'), .6), .7, .15), (rate(load(G + 'bubbles-5'), .5), .5, .5))]
S['splash'] = S['wfist']
y = lp(rate(load(G + 'water_flow-3'), .5), 1400); n = int(5.5 * SR); y = y[:n + SR].copy(); f = np.linspace(0, 1, SR); y[:SR] = y[:SR] * f ** .5 + y[n:n + SR] * (1 - f) ** .5; y = y[:n]; S['rush'] = [y / abs(y).max() * .9]
# box 122: wood 35, roars 42
def rat(x, hz):
    t = np.arange(len(x)) / SR; return x * (.4 + .6 * np.abs(np.sin(np.pi * hz * t + 1.5 * np.sin(5 * t))) ** 1.4)
S['crackw'] = [mixl((rate(load(G + f'ice-{i}'), .55 * q), 1, 0), (rate(load(I + f'impactWood_heavy_00{i}'), .7), .9, 0)) for i, q in [(1, 1), (2, 1), (3, 1), (4, 1.1)]]
S['scream'] = [mixl((rat(rate(load(G + 'zombie-2'), .42 * q), 21), 1, 0)) for q in (1, .9)]
S['growl'] = [mixl((rat(rate(load(G + f'zombie-{i}'), .42), 21), 1, 0)) for i in (4, 5, 3)]
# stone rubbing on stone: only soft dull knocks (the old worked-out sound was far too loud and harsh)
S['grind'] = [mixl(*[(lp(rate(load(I + f'footstep_concrete_00{(i + q) % 5}'), .55 + .06 * q), 650), .8 - .12 * q, q * .11) for q in range(4)]) * .45 for i in range(3)]
S['chain'] = [mixl((lp(rate(load(G + f'chain-{i}'), .55), 4200), .8, 0), (rate(load(I + f'impactSoft_heavy_00{i}'), .7), .5, .02)) * .7 for i in (2, 3, 4)]
# his own breath: not a human one. Air that moves through hollow stone, with a little grit in it
def puffs(n, r, f, d, up):
    x = load(G + n); x = lp(rate(x, r), f); x = x[int(.3 * SR):int((.3 + d) * SR)].copy(); k = np.linspace(0, 1, len(x)); x *= (np.sin(np.pi * k ** (1.5 if up else .7)) ** 1.3); g = np.random.RandomState(7).rand(len(x)) ** 60 * 2.2; x = x / (abs(x).max() + 1e-9) + lp(g * np.sin(np.pi * k), 1500) * .5; return x / abs(x).max()
S['inh'] = [puffs('wind-1', r, 620, 1.3, True) * .6 for r in (.9, .8)]
S['exh'] = [puffs('wind-2', r, 430, 1.5, False) * .6 for r in (.7, .62)]
S['gasp'] = [puffs('wind-3', r, 900, .9, True) * .7 for r in (1.0, .9)]
S['pant'] = [puffs('wind-1', r, 700, .55, False) * .6 for r in (1.1, 1.0)]
# the caves: something very big that breathes, wind over the hole
def fade(x, a, b): x = x.copy(); n, m = int(a * SR), int(b * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
S['breath'] = [fade(lp(rate(load(G + 'snore-1'), .42), 700)[:int(5.6 * SR)], .5, .8), fade(lp(rate(load(G + 'snore-2'), .36), 600)[:int(5.6 * SR)], .5, .8)]; S['breath'] = [x / abs(x).max() * .9 for x in S['breath']]
S['gust'] = [fade(mixl((rate(load(G + 'wind-3'), .6), 1, .2), (rate(load(G + 'wind-1'), .8)[:int(3 * SR)], .7, 0)), .7, .9)]
S['wind'] = [fade(lp(rate(load(G + 'wind-4'), .7), 900)[:int(9 * SR)], 2, 3) * .9]
out, tot = {}, 0
for k, L in S.items():
    out[k] = []
    for x in L:
        m = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', '-f', 'mp3', '-'], input=(x * 32767).astype('<i2').tobytes(), capture_output=True).stdout; tot += len(m); out[k].append(base64.b64encode(m).decode())
    print(k, len(L), [round(len(x) / SR, 2) for x in L])
open(OUT, 'w').write('// © 2026 Isaac Flake. All Rights Reserved.\n// recorded sounds (CC0, see tools/mksounds.py), as text\nwindow.SND = ' + json.dumps(out) + ';\n'); print(tot // 1024, 'KB')
