// © 2026 Isaac Flake. All Rights Reserved.
// films the shield as it is now: held, bash (left click), slam (right click)
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p);
 await p.evaluate(() => { const P = RW.player; P.inv[0] = { id: 'v4_aegis', n: 1 }; P.sel = 0; const bu = RW.fx.drawUnder; RW.fx.drawUnder = function (g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(7,9,20,.75)'; g.fillRect(0, 0, 480, 270); g.restore(); return bu.apply(this, arguments); }; __zone(0, 8); __setAim(150, -6); __step(300, 25); RW.cam.x = P.x - 240;
  window.__tot = 0; const D = RW.ent.damage; RW.ent.damage = function (e, n) { __tot += n; return D.apply(this, arguments); }; });
 await F.film(p, 'out/shield-now.mp4', 8, [[1, '__btn(0,true)'], [1.15, '__btn(0,false)'], [3, '__tot=0;__btn(2,true)'], [3.2, '__btn(2,false)']], 30, 'scale=1440:810:flags=neighbor'); console.log('slam total', await p.evaluate(() => Math.round(__tot)), G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });
