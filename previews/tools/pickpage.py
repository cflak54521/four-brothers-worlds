# © 2026 Isaac Flake. All Rights Reserved.
# a page to listen and choose: python3 -I pickpage.py <package>/public/sounds OUT.html
import sys, subprocess, base64, json, importlib.util, io, contextlib, os
import numpy as np
D, OUT = sys.argv[1], sys.argv[2]; SR = 32000
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mksounds.py')).read().split("I, G = ")[0].replace('D, OUT = sys.argv[1], sys.argv[2]; ', ''); exec(src)
I, G = 'impact-sounds/', 'opengameart/'
def seq(L, gap):
    n = int(gap * SR); o = np.zeros(n * (len(L) - 1) + max(len(x) for x in L) + 10)
    for i, x in enumerate(L): x = x * .85; e = min(len(x), len(o) - i * n); o[i * n:i * n + e] += x[:e]
    return np.clip(o, -1, 1)
nm = lambda s, r=1: rate(load(s), r)
def fam(a, r=1, n=4, d=3): return [nm(I + f'{a}_{i:0{d}d}', r) for i in range(n)]
def low(L, f): return [lp(x, f) for x in L]
def add(A, B, v): return [mixl((a, 1, 0), (b, v, 0)) for a, b in zip(A, B)]
def rat(x, hz):
    t = np.arange(len(x)) / SR; return x * (.4 + .6 * np.abs(np.sin(np.pi * hz * t + 1.5 * np.sin(5 * t))) ** 1.4)
def cut(x, s): x = x[:int(s * SR)].copy(); m = int(.3 * SR); x[-m:] *= np.linspace(1, 0, m); return x
W = [
 ('Wood breaks', .9, [('Twig, deep', [nm(G + f'twig_snap-{i}', r) for i, r in [(1, .5), (2, .45), (1, .4)]]), ('Ice, cracking', [nm(G + f'ice-{i}', .7) for i in (1, 2, 3, 4)]), ('Slow creak and snap', [mixl((nm('rpg-audio/creak1', .5), .8, 0), (nm(G + 'twig_snap-2', .5), 1, .9), (nm(G + 'wood_chop-3', .7), .6, .92))]), ('Splintering', [mixl(*[(nm(G + f'twig_snap-{q % 2 + 1}', .45 + q * .09), 1 - q * .12, q * .055) for q in range(6)]), mixl(*[(nm(G + f'twig_snap-{q % 2 + 1}', .85 - q * .07), .5 + q * .08, q * .07) for q in range(6)])]), ('Ice and heavy wood', [mixl((nm(G + f'ice-{i}', .55), 1, 0), (nm(I + f'impactWood_heavy_00{i}', .7), .9, 0)) for i in (1, 2, 3)]), ('Saw and snap', [mixl((cut(nm(G + 'sawing-1', .5), .8), .5, 0), (nm(G + 'twig_snap-1', .4), 1, .55), (nm(G + 'ice-3', .6), .7, .56))])]),
 ('Big Nokkit roars', 1.8, [('Pig, very deep', [nm(G + 'pig-2', .33)]), ('Pig squeal, deep', [nm(G + 'pig-4', .42)]), ('Cow, deep and rattling', [rat(nm(G + 'cow-1', .4), 27)]), ('Horse, deep', [rat(nm(G + 'horse-1', .42), 33)]), ('Undead', [nm(G + 'zombie-1', .6)]), ('Undead, giant', [rat(nm(G + 'zombie-2', .42), 21)]), ('Thunder and pig', [mixl((nm(G + 'pig-3', .36), 1, .1), (cut(nm(G + 'thunder-1', .8), 3.4), .8, 0))]), ('Hiss and growl', [mixl((nm(G + 'hiss-1', .45), .6, 0), (rat(nm(G + 'zombie-4', .4), 25), 1, .2))]), ('Scream, deep', [rat(nm(G + 'scream-1', .4), 30)])]),
]
data = []; k = 30
for t, gap, L in W:
    row = []
    for n, xs in L:
        k += 1; x = seq([y / (abs(y).max() + 1e-9) for y in xs], gap or 1); m = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', '-f', 'mp3', '-'], input=(x * 32000).astype('<i2').tobytes(), capture_output=True).stdout; row.append([k, n, base64.b64encode(m).decode()])
    data.append([t, row])
open(OUT, 'w').write('''<!DOCTYPE html>
<!-- © 2026 Isaac Flake. All Rights Reserved. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stalagmere: pick the sounds</title>
<style>body{margin:0;background:#0d0d0f;color:#cfc6b8;font:17px/1.45 "Courier Prime",Courier,monospace;color-scheme:dark}main{max-width:860px;margin:0 auto;padding:28px 18px 60px}h1{font-size:24px;margin:0 0 6px;color:#d9ab62}h2{font-size:18px;margin:30px 0 10px;border-top:2px solid #2c2925;padding-top:18px}p{margin:0;color:#a79c8c}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}button{font:inherit;color:inherit;background:#17161a;border:2px solid #3b362f;min-height:58px;padding:8px 12px;text-align:left;cursor:pointer;display:flex;gap:12px;align-items:center}button b{font-size:24px;color:#d9ab62;min-width:34px}button:hover{border-color:#92743a}button.on{border-color:#d9ab62;background:#26211a}button:focus-visible{outline:2px solid #c99a4a;outline-offset:2px}</style></head><body><main><h1>Pick the sounds</h1><p>Click a box to hear it. Tell me the number you like best in each group.</p><div id="r"></div></main>
<script>const D = ''' + json.dumps(data) + ''';let A = null, a = null, on = null;for (const [t, L] of D) { const h = document.createElement('h2'), g = document.createElement('div'); h.textContent = t; g.className = 'g'; for (const [k, n, b] of L) { const q = document.createElement('button'), e = document.createElement('b'), s = document.createElement('span'); e.textContent = k; s.textContent = n; q.append(e, s); q.onclick = async () => { if (!A) A = new (window.AudioContext || window.webkitAudioContext)(); A.resume(); if (a) { a.onended = null; a.stop(); a = null; } if (on) on.classList.remove('on'); if (on === q) { on = null; return; } on = q; q.classList.add('on'); const t0 = atob(b), u = new Uint8Array(t0.length); for (let i = 0; i < u.length; i++) u[i] = t0.charCodeAt(i); A.decodeAudioData(u.buffer, (w) => { if (on !== q) return; a = A.createBufferSource(); a.buffer = w; a.connect(A.destination); a.onended = () => { q.classList.remove('on'); if (on === q) on = null; }; a.start(); }, () => { q.classList.remove('on'); s.textContent = n + ' (cannot play here)'; }); }; g.append(q); } document.getElementById('r').append(h, g); }</script></body></html>
''')
print(k, 'sounds', os.path.getsize(OUT) // 1024, 'KB'); [print(r[0], r[1]) for _, L in data for r in L]
