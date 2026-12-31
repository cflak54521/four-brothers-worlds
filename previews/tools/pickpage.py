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
W = [
 ('Your steps', .5, [('Short stone', fam('footstep_concrete')), ('Deep and dull', fam('impactSoft_heavy', .9)), ('Crunching', fam('footstep_snow', .62)), ('Heavy boots', [nm(f'rpg-audio/footstep0{i}', .7) for i in range(4)]), ('Stone and crunch', add(fam('footstep_concrete', .6), fam('footstep_snow', .55), .5)), ('Very heavy thump', add(fam('impactSoft_heavy', .6), fam('footstep_concrete', .5), .5))]),
 ('Your punch hits a monster', .8, [('Plain punch', fam('impactPunch_heavy')), ('Pickaxe on rock', fam('impactMining')), ('Slam', [nm(G + f'ground_slam-{i}') for i in (1, 2, 3, 4)]), ('Slam and pickaxe', add([nm(G + f'ground_slam-{i}', .8) for i in (1, 2, 3, 4)], fam('impactMining', .9), .8)), ('Dull and heavy', add(fam('impactPunch_heavy', .65), fam('impactSoft_heavy', .7), .9)), ('Hard clack', add(fam('impactPlate_heavy', .7), fam('footstep_concrete', .7), .8))]),
 ('Walking through water', .6, [('Swim stroke', [nm(G + 'swim-1', r) for r in (1, .9, 1.1)]), ('Small splash', [nm(G + 'splash-1', r) for r in (1, .85, 1.1)]), ('Wet splash', [nm(G + 'splash-2', r) for r in (1, .85, .75)]), ('Deep splash', [nm(G + 'splash-4', r) for r in (1, .8, .7)]), ('Sharp splash', [nm(G + 'splash-5', r) for r in (1, .85, 1.1)])]),
 ('Water shooting out of the hole', 0, [('Stream', [nm(G + 'water_flow-1')]), ('River', [nm(G + 'water_flow-2')[:SR * 5]]), ('Strong river', [nm(G + 'water_flow-3')[:SR * 5]]), ('Deep and roaring', [lp(nm(G + 'water_flow-3', .5), 1400)[:SR * 5]])]),
 ('Wood breaks', .9, [('Chop', [nm(G + f'wood_chop-{i}') for i in (2, 3, 4, 5)]), ('Plank', fam('impactPlank_medium')), ('Heavy wood', fam('impactWood_heavy')), ('Chop and plank', add([nm(G + f'wood_chop-{i}', .8) for i in (2, 3, 4, 5)], fam('impactPlank_medium', .9), .8))]),
 ('Big Nokkit roars', 1.6, [('Roar 1, deep', [nm(G + 'roar-1', .7)]), ('Roar 2, deep', [nm(G + 'roar-2', .65)]), ('Roar 3, deep', [nm(G + 'roar-3', .7)]), ('Growl', [nm(G + 'roar-4', .5), nm(G + 'roar-5', .45)]), ('Roar 1, very deep', [nm(G + 'roar-1', .45)])]),
]
data = []; k = 0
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
