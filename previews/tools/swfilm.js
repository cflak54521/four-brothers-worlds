// © 2026 Isaac Flake. All Rights Reserved.
// films the giant sword: 1 rising cut, 2 wide spin, 3 the X, 4 the throw, then round again
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 await p.evaluate(() => { const P = RW.player; P.inv[0] = { id: 'v4_heirloom', n: 1 }; P.sel = 0; const bu = RW.fx.drawUnder; RW.fx.drawUnder = function (g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(7,9,20,.86)'; g.fillRect(0, 0, 480, 270); g.restore(); return bu.apply(this, arguments); }; });
 for (const n of (process.argv[2] || '1,2,3,4').split(',').map(Number)) { await p.evaluate((n) => { __btn(0, false); RW.v4sw.pick(n); __zone(0, 10); __setAim(120, -6); __step(120, 25); }, n);
  await F.film(p, 'out/sword-' + n + '.mp4', 9, [[1.2, '__btn(0,true)'], [7.4, '__btn(0,false)']], 30, 'scale=1440:810:flags=neighbor'); console.log('film', n); }
 console.log(G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });
