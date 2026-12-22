// © 2026 Isaac Flake. All Rights Reserved.
// builds hills in the arena and films the blood waves and the sword's ground split going up and down them
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 await p.evaluate(() => { const P = RW.player, WD = RW.world; const bu = RW.fx.drawUnder; RW.fx.drawUnder = function (g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(7,9,20,.75)'; g.fillRect(0, 0, 480, 270); g.restore(); return bu.apply(this, arguments); };
  __zone(0, 14); __step(60, 25); const tx = Math.floor(P.x / 16), ty = Math.floor((P.y + P.h + 2) / 16), id = WD.get(tx, ty + 2); window.__hill = () => { const h = [0, 0, 0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 4, 3, 3, 2, 1, 1, 0, 0]; for (let s = -1; s <= 1; s += 2) h.forEach((n, i) => { const x = tx + s * (i + 2) + (s > 0 ? 0 : 0); for (let k = 1; k <= n; k++) WD.setTile(x, ty - k, id); }); }; __hill(); __step(30, 25); });
 await p.evaluate(() => { const P = RW.player; P.inv[0] = { id: 'v4_heartrender', n: 1 }; P.sel = 0; __setAim(150, -30); __step(100, 25); RW.cam.x = P.x - 240; });
 await F.film(p, 'out/slope-blood.mp4', 8, [[0.2, '__btn(2,true)'], [2.4, '__btn(2,false)']], 30, 'scale=1440:810:flags=neighbor');
 await p.evaluate(() => { const P = RW.player; P.inv[0] = { id: 'v4_heirloom', n: 1 }; P.sel = 0; __zone(0, 14); __hill(); __setAim(150, -6); __step(200, 25); });
 await F.film(p, 'out/slope-sword.mp4', 4.5, [[0.1, '__btn(0,true)'], [2.2, '__btn(0,false)']], 30, 'scale=1440:810:flags=neighbor'); console.log(G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });
