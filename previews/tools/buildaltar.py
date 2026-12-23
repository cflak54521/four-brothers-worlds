# © 2026 Isaac Flake. All Rights Reserved.
# builds the game's two altar files out of the preview painters, so the game and the films always show the same thing
import re,sys
D='/home/claude/four-brothers-worlds/four-brothers-world-v4/'; W='/home/claude/work/'
def body(f):
    s=open(W+f).read(); i=s.index("  'use strict';\n"); j=s.rindex('})('); return s[i+len("  'use strict';\n"):j]
C='// © 2026 Isaac Flake. All Rights Reserved.\n'
g=open(W+'gearlook.js').read(); a=g.index('  const cl ='); b=g.index('  const G = {}, sym'); lite=g[a:b]
art=C+'''// Stalagmere (this site, Caleb 2026-12-22 21:27): paints the secret altar room, seen from the side: a closed room of black void rock you walk into by a doorway,
//  with everything on the far wall: six kings carved in it, the horned skull on its chains, and the split altar with six round holes for its parts.
//  Built by previews/tools/buildaltar.py from the approved pictures (flatroom.js); change it there.
//  RW.v4altarArt.view(have, fixed) -> the whole room, 960 x 270; king(n, lit, bow) -> one carved king with its head bowed 0-6; work(have, fixed) paints it bit by bit ahead of time
(function (RW) {
  'use strict';
  const root = RW.v4al = RW.v4al || {};
  // ---- a painter of solid pieces, lit from the upper left
  (function () {
'''+lite+'''  root.GEARLOOK = { mk, RAMP };
  })();
  // ---- the room
  (function () {
'''+body('flatroom.js')+'''  })();
  const F = root.FLATROOM, IDS = ['v4_lastconst', 'v4_aegis', 'v4_runestaff', 'v4_crownhelm', 'v4_heirloom', 'v4_heartrender'], DX = [-172, 172, -274, 274, -376, 376]; let PC = null, PP = null; const RM = {};
  const pics = () => { if (PC) return PC; PC = {}; IDS.forEach((id) => { try { PC[id] = id === 'v4_crownhelm' && RW.v4regalia ? RW.v4regalia.helm(1, true) : id === 'v4_runestaff' && RW.v4regalia ? RW.v4regalia.staffPic() : RW.v4legend.picOf(id); } catch (e) { /* that king's hands stay empty */ } }); return PC; }, parts = () => PP || (PP = [1, 2, 3, 4, 5, 6].map((n) => RW.v4altarfix.pic(n)));
  const key = (h, f, o) => (f ? 'F' : h.slice().sort().join('')) + '|' + (o || ''), make = (h, f, o) => { const k = key(h, f, JSON.stringify(o || '')); if (!RM[k]) { const ks = Object.keys(RM); if (ks.length > 14) delete RM[ks[0]]; RM[k] = F.room(Object.assign({ have: h, fixed: f, pics: pics(), partPics: parts() }, o || {})); } return RM[k]; };
  const view = (h, f) => make(h, f, { nokings: true }), JOBS = [() => F.skull(), ...[0, 1, 2, 3, 4, 5].map((n) => () => F.king(n, false, pics(), 0))]; let jb = 0;
  // a little each frame while you walk up to the wall, so that nothing stops when you fall in
  const work = (h, f) => { if (jb < JOBS.length) { JOBS[jb++](); return false; } const n = (f ? 1 : 0) + h.length * 2; if (work.n !== n) { work.n = n; view(h, f); return false; } return true; };
  RW.v4altarArt = { view, make, work, F, W: 960, H: 270, FLOOR: F.FL, CX: F.CX, king: (n, lit, bow) => F.king(n, lit, pics(), bow), parts, pics, STAT: DX.map((dx, n) => ({ n, id: IDS[n], x: F.CX + dx, y: F.FB - 60, k: 1, face: true })), ready: (h, f) => !!RM[key(h, f, JSON.stringify({ nokings: true }))] };
})(window.RW);
'''
sc=C+'''// Stalagmere (this site, Caleb 2026-12-22 21:27): the scenes of the altar's six parts going in, each about ten seconds, each its own:
//  coral grows over everything and breaks; kelp grows out of the skull and feeds it; the wall tears open to the lava; a giant skeleton drags it in; the dead kings chant a hammer into being;
//  and for the Leviathan's, time stops, and it swims by behind the wall. Built by previews/tools/buildaltar.py; change them there.
//  RW.v4al.SC[n] = { start(pictures), step(t, dt), draw(g, t), LEN, HIT }
(function (RW) {
  'use strict';
  const root = RW.v4al = RW.v4al || {}; if (!root.FLATROOM) return;
'''
for f in ['lavaflow.js','brush.js','scenekit.js','scenecoral.js','scenekelp.js','scenelava.js','scenebone.js','scenekings.js','scenelev.js','scenemend.js']:
    top=[l[3:] for l in open(W+f).read().split('\n')[1:4] if l.startswith('// ')]
    sc+='  // ---- '+' '.join(x.replace('Stalagmere previews ','') for x in top)[:230].strip()+'\n  (function () {\n'+body(f)+'  })();\n'
sc+="  root.SC = [null, root.SCCORAL, root.SCKELP, root.SCLAVA, root.SCBONE, root.SCKINGS, root.SCLEV, root.SCMEND];\n})(window.RW);\n"
open(D+'v4altarart.js','w').write(art); open(D+'v4altarscenes.js','w').write(sc); print(len(art),len(sc))
