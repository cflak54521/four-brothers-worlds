// © 2026 Isaac Flake. All Rights Reserved.
// the black hole staff (held, charging, let go), the king's helm (standing, running) and their bag pictures, in the real game
const F = require('./film.js'), fs = require('fs');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 await p.evaluate(() => { const P = RW.player; P.inv[0] = { id: 'v4_runestaff', n: 1 }; P.sel = 0; P.armor.head = null; const bu = RW.fx.drawUnder; RW.fx.drawUnder = function (g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(7,9,20,.8)'; g.fillRect(0, 0, 480, 270); g.restore(); return bu.apply(this, arguments); }; });
 const what = process.argv[2] || 'staff,helm'; const cr = 'crop=300:170:90:50,scale=1500:850:flags=neighbor';
 if (what.includes('staff')) { await p.evaluate(() => { __zone(0, 5); __setAim(150, -14); __step(80, 25); RW.player.mana = 999; }); await F.film(p, 'out/staff-game.mp4', 15.5, [[2.5, '__btn(2,true)'], [11.8, '__btn(2,false)']], 30, cr); await p.evaluate(() => __step(300, 25)); }
 if (what.includes('helm')) { await p.evaluate(() => { const P = RW.player; P.inv[0] = null; P.armor.head = 'v4_crownhelm'; __zone(0, 9); __setAim(100, -10); __step(60, 25); });
  await F.film(p, 'out/helm-game.mp4', 6, [[1.2, 'window.__run = 1'], [3, 'window.__run = 0'], [3.4, 'window.__run = -1'], [5, 'window.__run = 0']].map(([t, c]) => [t, c + "; if (!window.__rh) { window.__rh = 1; const u = RW.ent.updateShots; RW.ent.updateShots = function (dt) { if (window.__run) { RW.player.vx = window.__run * 210; RW.player.x += window.__run * 210 * (dt || 0.016); RW.player.face = window.__run; } return u.apply(this, arguments); }; }"]), 30, 'crop=300:120:90:90,scale=1500:600:flags=neighbor'); }
 console.log(G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });
